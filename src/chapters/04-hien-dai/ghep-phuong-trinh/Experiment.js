import { Container, Graphics } from 'pixi.js';
import { C, INK } from '../../../art/theme.js';
import { createPanel, label } from '../../../art/draw.js';
import { createButton } from '../../../ui/Button.js';
import { linkTerms } from '../../../ui/Glossary.js';
import { createSlider } from '../../../lab/Slider.js';
import { createDataTable } from '../../../lab/DataTable.js';
import { wait } from '../../../core/tween.js';
import { R, volume, vn, STAGES, START, check } from './model.js';

const X = 80;
const W = 170;
const BASE = 560;
const PX = 1.9; // px cho mỗi lít (tối đa khoảng 133 lít)

export function createExperiment({ ticker, complete }) {
  const view = new Container();
  const lab = new Container();
  const puzzle = new Container();
  puzzle.visible = false;
  view.addChild(lab, puzzle);

  /* ---------- Phần 1: ba thí nghiệm, mỗi lần chỉ một đại lượng được đổi ---------- */
  const g = new Graphics();
  let { n, T, p } = START;
  const readout = label('', 21, C.goldLight);
  readout.position.set(X + W / 2, BASE + 30);
  const draw = () => {
    const h = volume(n, T, p) * PX;
    g.clear();
    g.rect(X, BASE - h, W, h).fill({ color: C.tealLight, alpha: 0.9 });
    g.roundRect(X, BASE - h - 18, W, 18, 4).fill(C.mercury).roundRect(X, BASE - h - 18, W, 18, 4).stroke(INK(4));
    g.moveTo(X, BASE - 280).lineTo(X, BASE).lineTo(X + W, BASE).lineTo(X + W, BASE - 280).stroke(INK(5));
    readout.text = `V = ${vn(volume(n, T, p))} lít`;
  };

  const sliders = {
    n: createSlider({ min: 1, max: 4, step: 1, value: START.n, width: 260, text: 'Số mol n', unit: 'mol', onChange: (v) => { n = v; draw(); } }),
    T: createSlider({ min: 200, max: 400, step: 50, value: START.T, width: 260, text: 'Nhiệt độ T', unit: 'K', onChange: (v) => { T = v; draw(); } }),
    p: createSlider({ min: 100, max: 400, step: 50, value: START.p, width: 260, text: 'Áp suất p', unit: 'kPa', onChange: (v) => { p = v; draw(); } }),
  };
  Object.values(sliders).forEach((s, i) => s.view.position.set(340, 190 + i * 100));

  const heading = label('', 22, C.goldLight, { fontWeight: 'bold' }, 0);
  heading.position.set(670, 100);
  const table = createDataTable({ columns: ['n (mol)', 'T (K)', 'p (kPa)', 'V (lít)'], width: 560, maxRows: 5 });
  table.view.position.set(670, 145);
  const msg = label('', 20, C.parchment, { align: 'left', wordWrap: true, wordWrapWidth: 560, lineHeight: 30 }, 0);
  msg.position.set(670, 350);

  let stage = 0;
  const done = () => stage === STAGES.length - 1;
  const next = createButton('', () => {
    if (done()) { lab.visible = false; puzzle.visible = true; return; }
    stage += 1;
    startStage();
  }, { width: 300, fontSize: 21 });
  next.position.set(950, 500);

  const startStage = () => {
    const { vary, title } = STAGES[stage];
    for (const [key, slider] of Object.entries(sliders)) {
      slider.set(START[key]);
      slider.setEnabled(key === vary); // đại lượng giữ nguyên bị khóa
    }
    table.clear();
    heading.text = title;
    msg.text = `Ghi một số liệu, đổi ${vary}, rồi ghi tiếp. V thay đổi thế nào?`;
    next.visible = false;
  };

  const record = createButton('Ghi số liệu', () => {
    const { vary, found } = STAGES[stage];
    const value = { n, T, p }[vary];
    const column = ['n', 'T', 'p'].indexOf(vary);
    if (table.rows.some((row) => row[column] === value)) { msg.text = `Giá trị này đã ghi. Hãy đổi ${vary}.`; return; }
    table.addRow([n, T, p, vn(volume(n, T, p))]);
    if (table.rows.length < 2) { msg.text = `Đã ghi. Giờ đổi ${vary} rồi ghi tiếp.`; return; }
    msg.text = `Kết luận: ${found}`;
    next.setText(done() ? 'Ghép phương trình ▶' : 'Thí nghiệm tiếp ▶');
    next.visible = true;
  }, { width: 220, fontSize: 21 });
  record.position.set(470, 500);

  lab.addChild(g, readout, heading, table.view, msg, record, next, ...Object.values(sliders).map((s) => s.view));
  startStage();

  /* ---------- Phần 2: tự ghép phương trình ---------- */
  const board = createPanel(1040, 560);
  board.position.set(120, 110);
  puzzle.addChild(board);

  const clues = label('V ∝ 1/p   (Boyle)          V ∝ T   (Charles, Gay-Lussac)          V ∝ n   (Avogadro)', 21, C.tealDark, { fontWeight: 'bold' });
  clues.position.set(520, 40);
  const clue2 = label('Hằng số chung cho mọi khí: R ≈ 8,31', 19, C.woodDark, { fontStyle: 'italic' });
  clue2.position.set(520, 80);
  const task = label('Chạm các mảnh để ghép thành một phương trình. Chạm ô đã điền để gỡ.', 19, C.ink);
  task.position.set(520, 135);
  board.addChild(clues, clue2, task);
  linkTerms(clues);

  const slotX = [250, 350, 560, 660, 760];
  const slots = [null, null, null, null, null];
  const slotViews = slotX.map((x, i) => {
    const s = new Container();
    s.position.set(x, 240);
    const bg = new Graphics().roundRect(-44, -50, 88, 100, 10).fill(C.parchmentDark).roundRect(-44, -50, 88, 100, 10).stroke(INK(4));
    const t = label('', 52, C.woodDark, { fontWeight: 'bold' });
    s.addChild(bg, t);
    s.eventMode = 'static';
    s.cursor = 'pointer';
    s.on('pointertap', () => { slots[i] = null; paint(); });
    board.addChild(s);
    return t;
  });
  const equal = label('=', 56, C.ink, { fontWeight: 'bold' });
  equal.position.set(455, 240);
  board.addChild(equal);

  const feedback = label('', 20, C.rust, { fontWeight: 'bold', wordWrap: true, wordWrapWidth: 900, lineHeight: 28 });
  feedback.position.set(520, 425);
  board.addChild(feedback);

  const tiles = ['T', 'm', 'p', 'R', 't', 'n', 'M', 'V'].map((sym, i) => {
    const b = createButton(sym, () => {
      const free = slots.indexOf(null);
      if (free < 0) return;
      slots[free] = sym;
      paint();
    }, { width: 80, height: 70, fontSize: 36 });
    b.position.set(198 + i * 92, 345);
    board.addChild(b);
    return { sym, b };
  });

  let tries = 0;
  const submit = createButton('Kiểm tra phương trình', async () => {
    const hint = check(slots.slice(0, 2), slots.slice(2));
    if (hint) {
      tries += 1;
      feedback.text = tries >= 3 ? `${hint}\nGợi ý: bắt đầu từ V = R·n·T / p, rồi nhân cả hai vế với p.` : hint;
      return;
    }
    submit.setEnabled(false);
    tiles.forEach(({ b }) => b.setEnabled(false));
    slotViews.forEach((t) => { t.parent.eventMode = 'none'; });
    const last = { n, T, p }; // trạng thái của phép đo cuối đang hiện trên xi-lanh
    const v = volume(n, T, p);
    feedback.style.fill = C.tealDark;
    const about = (x) => Number(x.toPrecision(3)); // làm tròn 3 chữ số như số đọc
    feedback.text = `Thử với phép đo cuối: pV = ${last.p} × ${vn(v)} ≈ ${about(last.p * v)} J;  nRT = ${last.n} × ${vn(R, 3)} × ${last.T} ≈ ${about(last.n * R * last.T)} J. Khớp!`;
    await wait(ticker, 3, view);
    complete();
  }, { width: 320, height: 58, fontSize: 22 });
  submit.position.set(520, 505);
  board.addChild(submit);

  function paint() {
    slots.forEach((s, i) => { slotViews[i].text = s ?? ''; });
    tiles.forEach(({ sym, b }) => b.setEnabled(!slots.includes(sym)));
    submit.setEnabled(!slots.includes(null));
  }
  paint();
  draw();
  return { view };
}
