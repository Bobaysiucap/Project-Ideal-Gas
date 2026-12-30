import { Container, Graphics, Rectangle } from 'pixi.js';
import { C, INK } from '../art/theme.js';
import { createPanel, label } from '../art/draw.js';
import { createButton } from '../ui/Button.js';
import { linkTerms } from '../ui/Glossary.js';
import { createIllustrationLayer } from '../ui/IllustrationLayer.js';
import { W, H } from '../core/layout.js';
import { tween } from '../core/tween.js';
import { createStartScene } from './StartScene.js';
import { createCreditScene } from './CreditScene.js';

const TIMELINE = [
  ['1643', 'Torricelli', 'Không khí có áp suất.'],
  ['1662', 'Boyle (và Mariotte, 1676)', 'Nén khí thì áp suất tăng: pV không đổi.'],
  ['~1702', 'Amontons', 'Đun nóng khí giữ kín thì áp suất tăng.'],
  ['~1787', 'Charles', 'Khí nóng lên thì nở ra.'],
  ['1802', 'Gay-Lussac', 'Nhiều loại khí nở gần như nhau.'],
  ['1811', 'Avogadro', 'Thể tích bằng nhau chứa số phân tử bằng nhau.'],
  ['1834', 'Clapeyron', 'Ghép các định luật: pV = R(267 + t).'],
  ['1848', 'Thomson (Kelvin)', 'Thang nhiệt độ tuyệt đối.'],
  ['1850', 'Clausius', 'R(273 + t), mỗi khí một R.'],
  ['1873–74', 'Horstmann, Mendeleev', 'Một R chung cho mọi khí.'],
];

/** Đoạn kết: dòng thời gian hiện dần → lời kết và pV = nRT. Bấm để hiện nhanh. */
export function createEndingScene(game) {
  const view = new Container();
  const art = createIllustrationLayer(game.ticker);
  art.show('final-answer');
  const shade = new Graphics().rect(0, 0, W, H).fill({ color: C.night, alpha: 0.55 });
  const veil = new Graphics().rect(0, 0, W, H).fill({ color: C.night, alpha: 0.7 });
  veil.visible = false;

  /* ---------- Dòng thời gian ---------- */
  const timeline = new Container();
  timeline.eventMode = 'static';
  timeline.hitArea = new Rectangle(0, 0, W, H);
  const panel = createPanel(1000, 590);
  panel.position.set(140, 30);
  const head = label('Một phương trình, nhiều thế hệ', 36, C.woodDark, { fontWeight: 'bold' });
  head.position.set(500, 42);
  const spine = new Graphics().moveTo(150, 92).lineTo(150, 560).stroke(INK(4));
  panel.addChild(head, spine);
  const rows = TIMELINE.map(([year, name, what], i) => {
    const row = new Container();
    row.y = 100 + i * 49;
    const dot = new Graphics().circle(150, 0, 10).fill(C.gold).circle(150, 0, 10).stroke(INK(3));
    const y = label(year, 21, C.rust, { fontWeight: 'bold' }, 0);
    y.position.set(30, -14);
    const n = label(name, 21, C.tealDark, { fontWeight: 'bold' }, 0);
    n.position.set(180, -14);
    const w = label(what, 19, C.ink, {}, 0);
    w.position.set(500, -13);
    row.addChild(dot, y, n, w);
    row.alpha = 0;
    panel.addChild(row);
    linkTerms(n);
    row.interactiveChildren = false; // chưa hiện thì chưa bấm được
    return row;
  });
  timeline.addChild(panel);

  /* ---------- Lời kết ---------- */
  const finale = new Container();
  finale.visible = false;
  const lines = [
    [label('pV = nRT', 130, C.goldLight, { fontWeight: 'bold', fontStyle: 'italic', stroke: { color: C.ink, width: 10, join: 'round' } }), 150],
    [label('Phương trình này không được tìm ra trong một khoảnh khắc.\nNó là kết tinh của hơn hai trăm năm quan sát, tranh luận, đo đạc và sửa sai.\nMaxwell và thuyết động học rồi sẽ giải thích nó từ chuyển động của phân tử.', 24, C.parchment, { lineHeight: 40 }), 320],
    [label('Và đó là hành trình con người học cách hiểu\nmột thứ tưởng như vô hình: không khí.', 30, C.goldLight, { fontStyle: 'italic', fontWeight: 'bold', lineHeight: 44 }), 455],
    [label('— HẾT —\nCảm ơn bạn đã đồng hành.', 24, C.parchment, { letterSpacing: 2, lineHeight: 36 }), 560],
  ];
  for (const [t, y] of lines) {
    t.position.set(W / 2, y);
    t.alpha = 0;
    finale.addChild(t);
    const links = linkTerms(t, { color: C.goldLight });
    if (links) { links.alpha = 0; t.links = links; }
  }
  const home = createButton('Về màn đầu', () => game.goTo(createStartScene), { width: 240, height: 58, fontSize: 23 });
  home.position.set(W / 2 - 140, 655);
  const credit = createButton('Credit', () => game.goTo(createCreditScene), { width: 240, height: 58, fontSize: 23 });
  credit.position.set(W / 2 + 140, 655);
  finale.addChild(home, credit);

  const next = createButton('Tiếp ▶', () => showFinale(), { width: 220, height: 56, fontSize: 23 });
  next.position.set(W / 2, 665);
  next.visible = false;

  let time = 0;
  let step = 0;
  const reveal = (node, seconds = 0.6) => tween(game.ticker, { duration: seconds, owner: node, update: (e) => {
    node.alpha = e;
    if (node.links) node.links.alpha = e;
    node.interactiveChildren = true;
  } });
  let shown = 0;
  const revealRow = () => {
    reveal(rows[shown++]);
    if (shown === rows.length) next.visible = true;
  };
  const showFinale = () => {
    timeline.visible = false;
    next.visible = false;
    finale.visible = true;
    veil.visible = true; // tối thêm để lời kết dễ đọc
    time = 0;
    step = 0;
  };
  timeline.on('pointertap', () => { while (shown < rows.length) revealRow(); });

  const update = (tk) => {
    time += tk.deltaTime / 60;
    if (!finale.visible) {
      if (shown < rows.length && time > shown * 0.8 + 0.5) revealRow();
      return;
    }
    if (step < lines.length && time > step * 1.8) reveal(lines[step++][0], 1.2);
  };
  game.ticker.add(update);

  view.addChild(art.view, shade, veil, timeline, finale, next);
  return { view, notebook: false, music: 'resolved', destroy: () => game.ticker.remove(update) };
}
