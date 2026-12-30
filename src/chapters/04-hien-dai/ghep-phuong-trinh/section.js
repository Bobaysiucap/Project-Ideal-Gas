import { intro, outro } from './story.js';
import { createExperiment } from './Experiment.js';

export default {
  id: 'ghep-phuong-trinh',
  card: { kicker: 'CHƯƠNG IV · MẢNH GHÉP CUỐI', title: 'Đến lượt bạn', subtitle: 'Tự viết phương trình khí lý tưởng' },
  scene: 'final-answer',
  objective: 'Làm ba thí nghiệm, rồi ghép thành phương trình.',
  intro,
  experiment: createExperiment,
  achievement: {
    title: 'pV = nRT',
    name: 'Người ghép mảnh cuối cùng',
    text: 'Bạn đã tự rút ra phương trình khí lý tưởng, đích đến của hơn 200 năm khám phá.',
  },
  outro,
  notes: [{
    id: 'ideal-gas-law',
    title: 'Phương trình khí lý tưởng',
    text: 'pV = nRT. p: áp suất, V: thể tích, n: số mol, T = t + 273,15 (K), R ≈ 8,314 J/(mol·K). Do chính bạn ghép từ V ∝ 1/p, V ∝ T, V ∝ n.',
  }],
};
