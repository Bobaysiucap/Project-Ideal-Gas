/** Khí lý tưởng: p (kPa), V (lít), n (mol), T (K). kPa·lít = J nên R ≈ 8,31. */
export const R = 8.314;
export const volume = (n, T, p) => (n * R * T) / p;
export const vn = (x, digits = 1) => x.toFixed(digits).replace('.', ',');

/** Ba thí nghiệm: mỗi bước chỉ đại lượng `vary` được đổi, hai đại lượng còn lại bị khóa */
export const STAGES = [
  { vary: 'p', title: '1/3 · Đẳng nhiệt: giữ n, T. Chỉ đổi p.', found: 'V tỉ lệ nghịch với p   (V ∝ 1/p)' },
  { vary: 'T', title: '2/3 · Đẳng áp: giữ n, p. Chỉ đổi T.', found: 'V tỉ lệ thuận với T   (V ∝ T)' },
  { vary: 'n', title: '3/3 · Giữ T, p. Chỉ đổi n.', found: 'V tỉ lệ thuận với n   (V ∝ n)' },
];
/** Trạng thái đầu của mỗi bước */
export const START = { n: 1, T: 300, p: 100 };

/** Kiểm tra phương trình người chơi ghép. Trả về null nếu đúng, ngược lại là lời gợi ý. */
export function check(left, right) {
  const all = [...left, ...right];
  if (all.includes('t')) return 't là độ Celsius: ở 0 °C vế phải sẽ bằng 0, khí mất hết thể tích? Cần nhiệt độ tuyệt đối.';
  if (all.includes('M')) return 'M là khối lượng mol, khác nhau giữa các khí. Phương trình chung chỉ cần số mol.';
  if (all.includes('m')) return 'm là khối lượng: cùng khối lượng thì mỗi khí lại có số phân tử khác nhau. Hãy dùng đại lượng đếm lượng chất.';
  const same = (a, b) => [...a].sort().join() === [...b].sort().join();
  if (same(left, ['p', 'V']) && same(right, ['n', 'R', 'T'])) return null;
  if (right.includes('p')) return 'V tỉ lệ nghịch với p, nên p không thể nằm cùng phía tử số với n và T.';
  if (left.includes('T') || left.includes('n')) return 'V tỉ lệ thuận với n và T: chúng phải ở phía đối diện với V.';
  return 'Chưa đúng. Nhớ rằng V ∝ n·T / p, và cần một hằng số để đổi dấu ∝ thành dấu =.';
}
