import { kvSlot } from '../store/device';
import { colorsFor, parseVision, type Vision } from './palette';

const visionSlot = kvSlot('color_vision', { parse: parseVision, serialize: (v) => v });

// Read once at startup: every StyleSheet bakes C in at import, so a new palette needs a JS reload.
export const VISION: Vision = visionSlot.load();
export const saveVision = (v: Vision) => visionSlot.save(v);

export const C = colorsFor(VISION);

export const TILE = ['#E8F1FF', '#FFE4E1', '#E4F7F1', '#FFF3D6', '#F3E8FF', '#FDE7F0'] as const;
