import { intro, outro } from './story.js';
import { createExperiment } from './Experiment.js';

export default {
  id: 'horstmann',
  card: { kicker: 'HEIDELBERG, ĐỨC · 1873', title: 'August Horstmann', subtitle: 'Một hằng số chung cho mọi khí' },
  scene: 'horstmann-study',
  objective: 'Cân 3 khí để cùng chiếm 22,4 lít.',
  intro,
  experiment: createExperiment,
  outro,
  notes: [{
    id: 'universal-r',
    title: 'Hằng số khí chung (1873–1874)',
    text: 'Tính cho 1 mol (cùng số phân tử), mọi khí lý tưởng có chung R ≈ 8,314 J/(mol·K). Số mol n = m / M. Horstmann (1873), Mendeleev (1874).',
  }],
};
