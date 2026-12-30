import { Container, Graphics } from 'pixi.js';
import { C, INK } from '../../../art/theme.js';
import { label } from '../../../art/draw.js';
import { createButton } from '../../../ui/Button.js';
import { createSlider } from '../../../lab/Slider.js';
import { createDataTable } from '../../../lab/DataTable.js';
import { wait } from '../../../core/tween.js';
import { GASES, TARGET, TOLERANCE, volumeOf, Rs, Rm, vnSig } from './model.js';

const X = 80;
const W = 170;
const BASE = 550;
const PX = 6; // px cho mỗi lít
const MAX_L = 50;

export function createExperiment({ ticker, complete }) {
  const view = new Container();
  const g = new Graphics();
  view.addChild(g);

  let gas = GASES[0];
  let m = 10;
  const readout = label('', 21, C.goldLight);
  readout.position.set(X + W / 2, BASE + 30);
  const draw = () => {
    const v = volumeOf(gas, m);
    const h = Math.min(v, MAX_L) * PX;
    const mark = BASE - TARGET * PX;
    g.clear();
    g.rect(X, BASE - h, W, h).fill({ color: gas.color, alpha: 0.9 });
    g.roundRect(X, BASE - h - 18, W, 18, 4).fill(C.mercury).roundRect(X, BASE - h - 18, W, 18, 4).stroke(INK(4));
    g.moveTo(X, BASE - MAX_L * PX - 20).lineTo(X, BASE).lineTo(X + W, BASE).lineTo(X + W, BASE - MAX_L * PX - 20).stroke(INK(5));
    for (let x = X - 24; x < X + W + 24; x += 22) g.moveTo(x, mark).lineTo(x + 12, mark).stroke({ width: 4, color: C.goldLight });
    readout.text = v > MAX_L ? 'V > 50 lít' : `V = ${vnSig(v, 3)} lít`;
  };
  const target = label('22,4 lít', 17, C.goldLight);
  target.position.set(X + W + 62, BASE - TARGET * PX);

  const table = createDataTable({ columns: ['Khí', 'm (g)', 'R riêng', 'R riêng × m'], width: 600, maxRows: 3 });
  table.view.position.set(640, 100);
  const msg = label('Chỉnh khối lượng để pít-tông chạm vạch 22,4 lít, rồi ghi số liệu.', 19, C.parchment,
    { align: 'left', wordWrap: true, wordWrapWidth: 600, lineHeight: 28 }, 0);
  msg.position.set(640, 285);
  const unit = label('R riêng: J/(kg·K), lấy từ thí nghiệm Clausius.   R riêng × m: J/K (m đổi ra kg).', 16, C.goldLight,
    { align: 'left', wordWrap: true, wordWrapWidth: 600 }, 0);
  unit.position.set(640, 250);

  const done = new Set();
  const buttons = GASES.map((x, i) => {
    const b = createButton(x.name, () => { gas = x; draw(); buttons.forEach((o) => o.setEnabled(o !== b)); }, { width: 220, height: 48, fontSize: 20 });
    b.position.set(450, 150 + i * 62);
    return b;
  });
  buttons[0].setEnabled(false);

  const slider = createSlider({ min: 0.5, max: 50, step: 0.5, value: m, width: 420, text: 'Khối lượng khí', unit: 'g', onChange: (v) => { m = v; draw(); } });
  slider.view.position.set(80, 660);
  const minus = createButton('−', () => slider.set(m - 0.5), { width: 60, height: 46, fontSize: 28 });
  minus.position.set(560, 655);
  const plus = createButton('+', () => slider.set(m + 0.5), { width: 60, height: 46, fontSize: 28 });
  plus.position.set(635, 655);

  const question = new Container();
  question.visible = false;
  const ask = () => {
    record.setEnabled(false);
    msg.text = 'Nhìn cột cuối: bạn thấy gì?';
    question.visible = true;
  };
  [
    ['Khí càng nặng thì tích càng lớn', 'Hãy so lại cột cuối: hydro nhẹ hơn carbon dioxide hơn 20 lần, mà hai con số có chênh nhau như vậy không?'],
    ['Cả ba gần bằng nhau, khoảng 8,3', null],
    ['Cả ba bằng 22,4', '22,4 là thể tích tính bằng lít. Hãy đọc cột cuối cùng của bảng.'],
  ].forEach(([text, wrong], i) => {
    const b = createButton(text, async () => {
      if (wrong) { msg.text = wrong; return; }
      question.children.forEach((c) => c.setEnabled(false));
      msg.text = 'Đúng! 1 mol khí nào cũng có chung hằng số, khoảng 8,3.';
      await wait(ticker, 3.5, view);
      complete();
    }, { width: 460, height: 52, fontSize: 20 });
    b.position.set(940, 390 + i * 66);
    question.addChild(b);
  });

  const record = createButton('Ghi số liệu', () => {
    if (done.has(gas.id)) { msg.text = 'Khí này đã ghi rồi. Hãy chọn khí khác.'; return; }
    const v = volumeOf(gas, m);
    if (Math.abs(v - TARGET) > TOLERANCE) {
      msg.text = v < TARGET ? 'Pít-tông còn dưới vạch 22,4 lít. Thêm khí.' : 'Pít-tông đã vượt vạch 22,4 lít. Bớt khí.';
      return;
    }
    done.add(gas.id);
    table.addRow([gas.name, vnSig(m, 3), Math.round(Rs(gas)), vnSig(Rm(gas, m), 3)]);
    msg.text = `Đã ghi ${gas.name}: ${done.size}/3 khí.`;
    if (done.size === GASES.length) ask();
  }, { width: 220, height: 50, fontSize: 21 });
  record.position.set(450, 360);

  view.addChild(table.view, unit, msg, target, ...buttons, slider.view, minus, plus, record, readout, question);
  draw();
  return { view };
}
