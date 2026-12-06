import { kvSlot } from '../store/device';
import { colorsFor, parseVision, type Vision } from './palette';

const visionSlot = kvSlot('color_vision', { parse: parseVision, serialize: (v) => v });

export const VISION_AT_LAUNCH: Vision = visionSlot.load();
export const saveVision = (v: Vision) => visionSlot.save(v);

export const C = colorsFor(VISION_AT_LAUNCH);

export const TILE = ['#E8F1FF', '#FFE4E1', '#E4F7F1', '#FFF3D6', '#F3E8FF', '#FDE7F0'] as const;
