import { Container, Graphics, Rectangle } from 'pixi.js';
import { C } from '../art/theme.js';
import { createPanel, label } from '../art/draw.js';
import { createButton } from './Button.js';
import { W, H } from '../core/layout.js';

/**
 * Hộp hỏi lại trước khi xóa tiến trình. Khi đang mở thì game tạm dừng.
 *   const dialog = createConfirmReset(ticker, onConfirm); dialog.open();
 */
export function createConfirmReset(ticker, onConfirm) {
  const view = new Container();
  view.visible = false;
  view.eventMode = 'static';
  view.hitArea = new Rectangle(0, 0, W, H); // chặn mọi cú bấm xuống phía dưới

  const dim = new Graphics().rect(0, 0, W, H).fill({ color: C.ink, alpha: 0.7 });
  const panel = createPanel(620, 280);
  panel.position.set((W - 620) / 2, 200);
  const title = label('Chơi lại từ đầu?', 34, C.rust, { fontWeight: 'bold' });
  title.position.set(310, 55);
  const body = label('Toàn bộ tiến trình và sổ tay sẽ bị xóa. Không thể hoàn tác.', 20, C.ink, { wordWrap: true, wordWrapWidth: 540, lineHeight: 30 });
  body.position.set(310, 125);
  panel.addChild(title, body);

  // Chặn Enter / Space / Esc trước khi hộp thoại hay màn đầu nhận được
  const onKey = (e) => {
    e.stopImmediatePropagation();
    if (e.key === 'Escape') close();
  };
  function open() {
    if (view.visible) return;
    view.visible = true;
    ticker.speed = 0;
    window.addEventListener('keydown', onKey, true);
  }
  function close() {
    view.visible = false;
    ticker.speed = 1;
    window.removeEventListener('keydown', onKey, true);
  }

  const no = createButton('Không, chơi tiếp', close, { width: 250, fontSize: 21 });
  no.position.set(170, 215);
  const yes = createButton('Xóa và chơi lại', () => { close(); onConfirm(); }, { width: 250, fontSize: 21 });
  yes.position.set(450, 215);
  panel.addChild(no, yes);

  view.addChild(dim, panel);
  return { view, open };
}
