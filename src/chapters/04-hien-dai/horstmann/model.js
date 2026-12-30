/**
 * Từ R riêng của từng khí (Chương III) đến R chung.
 * Dùng khối lượng riêng hiện đại giống thí nghiệm Clausius. Khối lượng đo bằng gam.
 */
import { GASES as BASE, specificVolume, R as specificR, vnSig } from '../../03-phuong-trinh/clausius/model.js';

export { vnSig };
export const TARGET = 22.4; // lít, ở 0 °C và 1 atm
export const TOLERANCE = 0.3; // lít
export const GASES = BASE;
/** Thể tích (lít) của m gam khí ở 0 °C, 1 atm. v (m³/kg) cũng chính là lít/gam. */
export const volumeOf = (gas, m) => m * specificVolume(gas, 0);
/** R riêng, J/(kg·K) */
export const Rs = (gas) => specificR(gas, 0);
/** R riêng × khối lượng (đổi ra kg), J/K */
export const Rm = (gas, m) => (Rs(gas) * m) / 1000;
