/**
 * Nhạc nền. Mọi bản đều lặp lại đến khi được đổi.
 *   music.play('unresolved'); music.play('resolved'); music.play(null) để tắt
 */
const FILES = {
  unresolved: 'The Unresolved Problem.mp3',
  resolved: 'Problem Resolved.mp3',
};

export function createMusic({ volume = 0.45 } = {}) {
  // Chỉ dùng một thẻ audio: iOS chỉ cho tự đổi bài trên thẻ đã từng được người chơi “mở khóa”
  const audio = new Audio();
  audio.loop = true;
  audio.volume = volume;
  let wanted = null;

  // Trình duyệt chặn tự phát khi người chơi chưa chạm gì: thử lại ở lần chạm / bấm phím kế tiếp
  const resume = () => {
    if (wanted && audio.paused && !document.hidden) audio.play().catch(() => {});
  };
  for (const type of ['pointerdown', 'pointerup', 'click', 'keydown']) window.addEventListener(type, resume, true);
  // Chuyển tab hoặc tắt màn hình điện thoại thì tạm dừng
  document.addEventListener('visibilitychange', () => { if (document.hidden) audio.pause(); else resume(); });

  return {
    play(name) {
      if (name === wanted) return resume();
      wanted = name;
      audio.pause();
      if (!name) return;
      audio.src = `${import.meta.env.BASE_URL}asset/bgm/${encodeURIComponent(FILES[name])}`;
      resume();
    },
  };
}
