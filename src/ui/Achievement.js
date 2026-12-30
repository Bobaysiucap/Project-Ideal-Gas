import { Container, Graphics, Rectangle } from 'pixi.js';
import { C, INK } from '../art/theme.js';
import { createPanel, label } from '../art/draw.js';
import { createButton } from './Button.js';
import { tween, ease } from '../core/tween.js';
import { W, H } from '../core/layout.js';

/** Vài nốt nhạc ngắn, tạo bằng WebAudio nên không cần file âm thanh */
function chime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const start = ctx.currentTime + i * 0.14;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.18, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.9);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 1);
    });
    setTimeout(() => ctx.close(), 2500);
  } catch { /* trình duyệt không cho phát âm thanh */ }
}

/**
 * Màn “mở khóa thành tựu” toàn màn hình.
 * await showAchievement(view, game.ticker, { title, name, text });
 */
export function showAchievement(parent, ticker, { title, name, text }) {
  return new Promise((resolve) => {
    const root = new Container();
    root.eventMode = 'static';
    root.hitArea = new Rectangle(0, 0, W, H);
    root.addChild(new Graphics().rect(0, 0, W, H).fill({ color: C.night, alpha: 0.96 }));

    const rays = new Graphics();
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      rays.poly([0, 0, Math.cos(a - 0.07) * 800, Math.sin(a - 0.07) * 800, Math.cos(a + 0.07) * 800, Math.sin(a + 0.07) * 800])
        .fill({ color: C.goldLight, alpha: 0.1 });
    }
    rays.position.set(W / 2, 300);

    const card = createPanel(720, 420);
    card.pivot.set(360, 210);
    card.position.set(W / 2, 320);
    const seal = new Graphics().star(360, 0, 16, 66, 54).fill(C.gold).star(360, 0, 16, 66, 54).stroke(INK(4))
      .circle(360, 0, 40).fill(C.goldLight).circle(360, 0, 40).stroke(INK(3))
      .star(360, 0, 5, 26, 12).fill(C.rust).star(360, 0, 5, 26, 12).stroke(INK(3));
    const kicker = label('THÀNH TỰU MỞ KHÓA', 22, C.rust, { fontWeight: 'bold', letterSpacing: 4 });
    kicker.position.set(360, 98);
    const big = label(title, 96, C.tealDark, { fontWeight: 'bold', fontStyle: 'italic' });
    big.position.set(360, 190);
    const who = label(`“${name}”`, 30, C.woodDark, { fontWeight: 'bold' });
    who.position.set(360, 278);
    const body = label(text, 20, C.ink, { wordWrap: true, wordWrapWidth: 620, lineHeight: 30 });
    body.position.set(360, 355);
    card.addChild(seal, kicker, big, who, body);

    const next = createButton('Tiếp tục', () => {
      ticker.remove(animate);
      root.destroy({ children: true });
      resolve();
    }, { width: 260, height: 60, fontSize: 24 });
    next.position.set(W / 2, 625);
    next.setEnabled(false); // tránh bấm lỡ tay làm mất khoảnh khắc này

    const colors = [C.goldLight, C.gold, C.tealLight, C.rust, C.parchment];
    const confetti = Array.from({ length: 140 }, (_, i) => {
      const c = new Graphics().rect(-5, -8, 10, 16).fill(colors[i % colors.length]);
      c.position.set(Math.random() * W, -Math.random() * H);
      c.speed = 1.5 + Math.random() * 3;
      c.spin = (Math.random() - 0.5) * 0.2;
      return c;
    });

    root.addChild(rays, card, ...confetti, next);
    parent.addChild(root);

    let time = 0;
    const animate = (tk) => {
      const dt = tk.deltaTime;
      time += dt / 60;
      rays.rotation += 0.002 * dt;
      for (const c of confetti) {
        c.y += c.speed * dt;
        c.x += Math.sin(time * 2 + c.speed) * 0.6 * dt;
        c.rotation += c.spin * dt;
      }
      if (time > 1.5 && next.eventMode === 'none') next.setEnabled(true);
    };
    ticker.add(animate);
    root.on('destroyed', () => ticker.remove(animate));

    card.scale.set(0.3);
    tween(ticker, {
      duration: 0.8, ease: ease.linear, owner: card,
      // phóng to rồi nảy nhẹ về đúng cỡ
      update: (t) => card.scale.set(0.3 + 0.7 * (1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2)),
    });
    chime();
  });
}
