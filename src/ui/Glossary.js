import { Container, Graphics, Rectangle, CanvasTextMetrics } from 'pixi.js';
import { C } from '../art/theme.js';
import { createPanel, label } from '../art/draw.js';
import { createButton } from './Button.js';
import { glossary } from './glossaryData.js';
import { W, H } from '../core/layout.js';

const lookup = new Map();
for (const entry of glossary) for (const name of entry.names) lookup.set(name.toLowerCase(), entry);
// Tên dài xét trước ("William Thomson" trước "Thomson"); không bắt giữa một từ khác
const pattern = [...lookup.keys()].sort((a, b) => b.length - a.length).join('|');
const finder = new RegExp(`(?<![\\p{L}\\p{N}])(?:${pattern})(?![\\p{L}\\p{N}])`, 'giu');

let openEntry = null;

/**
 * Gạch chân nét đứt các thuật ngữ trong một Text và cho bấm để xem chú thích.
 * Lớp gạch chân là "anh em" của Text trong cùng container, nên gọi SAU khi đã đặt vị trí và nội dung.
 * Trả về lớp đó (hoặc null) để tự huỷ khi đổi chữ.
 */
export function linkTerms(node, { color = C.rust } = {}) {
  const text = node.text;
  if (!text || !node.parent) return null;
  const style = node.style;
  const metrics = CanvasTextMetrics.measureText(text, style);
  const width = (s) => (s ? CanvasTextMetrics.measureText(s, style, undefined, false).width : 0);

  // Ghép các dòng đã xuống hàng lại để bắt được cả cụm từ bị ngắt đôi
  let joined = '';
  const lines = metrics.lines.map((line, i) => {
    const start = joined.length;
    joined += `${line} `;
    return { line, start, i };
  });

  const layer = new Container();
  const left = node.x - node.anchor.x * metrics.width;
  const top = node.y - node.anchor.y * metrics.height;
  const seen = new Set();
  for (const match of joined.matchAll(finder)) {
    const entry = lookup.get(match[0].toLowerCase());
    if (!entry || seen.has(entry)) continue; // mỗi đoạn chỉ gạch lần xuất hiện đầu
    seen.add(entry);
    const end = match.index + match[0].length;
    for (const { line, start, i } of lines) {
      const from = Math.max(0, match.index - start);
      const to = Math.min(line.length, end - start);
      if (from >= to) continue;
      const offset = style.align === 'center' ? (metrics.width - metrics.lineWidths[i]) / 2
        : style.align === 'right' ? metrics.width - metrics.lineWidths[i] : 0;
      const x = left + offset + width(line.slice(0, from));
      const w = width(line.slice(from, to));
      const y = top + i * metrics.lineHeight;
      // Pixi đẩy chữ xuống nửa khoảng dư khi lineHeight lớn hơn cỡ chữ
      const shift = Math.max(0, (metrics.lineHeight - metrics.fontProperties.fontSize) / 2);
      const base = y + shift + metrics.fontProperties.ascent + 4;

      const link = new Graphics();
      for (let dx = 0; dx < w; dx += 9) link.moveTo(x + dx, base).lineTo(x + Math.min(w, dx + 5), base);
      link.stroke({ width: 2, color });
      link.eventMode = 'static';
      link.cursor = 'help';
      link.hitArea = new Rectangle(x - 4, y - 4, w + 8, metrics.lineHeight + 8);
      tapOnly(link, () => openEntry?.(entry));
      layer.addChild(link);
    }
  }
  if (!layer.children.length) { layer.destroy(); return null; }
  node.parent.addChild(layer);
  return layer;
}

/** Bấm thật sự (không phải đang vuốt để cuộn), và không cho cú bấm lan xuống hộp thoại phía sau */
function tapOnly(target, onTap) {
  let down = null;
  target.on('pointerdown', (e) => { down = { x: e.global.x, y: e.global.y }; });
  target.on('pointertap', (e) => {
    e.stopPropagation();
    if (down && Math.hypot(e.global.x - down.x, e.global.y - down.y) > 8) return;
    onTap();
  });
}

/** Bảng chú thích đè lên trên cùng. Khi đang mở thì game tạm dừng. */
export function createGlossary(ticker) {
  const view = new Container();
  view.visible = false;
  view.eventMode = 'static';
  view.hitArea = new Rectangle(0, 0, W, H);

  const content = new Container();
  view.addChild(new Graphics().rect(0, 0, W, H).fill({ color: C.ink, alpha: 0.6 }), content);

  const onKey = (e) => {
    e.stopImmediatePropagation();
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); close(); }
  };
  function close() {
    if (!view.visible) return;
    view.visible = false;
    ticker.speed = 1;
    window.removeEventListener('keydown', onKey, true);
  }
  function open(entry) {
    content.removeChildren().forEach((c) => c.destroy({ children: true }));
    const wrap = { wordWrap: true, wordWrapWidth: 640 };
    const title = label(entry.title, 32, C.woodDark, { ...wrap, fontWeight: 'bold' });
    const meta = label(entry.meta, 20, C.tealDark, { ...wrap, fontStyle: 'italic' });
    const body = label(entry.text, 23, C.ink, { ...wrap, align: 'left', lineHeight: 36 });
    const height = title.height + meta.height + body.height + 140;
    const panel = createPanel(720, height);
    panel.position.set((W - 720) / 2, (H - height) / 2);
    let y = 14;
    for (const t of [title, meta, body]) {
      t.position.set(360, y + t.height / 2);
      y += t.height + 4;
      panel.addChild(t);
    }
    const ok = createButton('Đóng', close, { width: 180, height: 52 });
    ok.position.set(360, height - 46);
    panel.addChild(ok);
    panel.eventMode = 'static';
    panel.on('pointertap', (e) => e.stopPropagation()); // chỉ bấm ra ngoài mới đóng
    content.addChild(panel);

    if (!view.visible) window.addEventListener('keydown', onKey, true);
    view.visible = true;
    ticker.speed = 0;
  }
  view.on('pointertap', close);
  openEntry = open;
  return { view, close };
}
