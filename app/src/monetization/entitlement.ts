import { kvSlot } from '../store/device';

export const adsRemovedSlot = kvSlot<boolean>('ads_removed', {
  parse: (raw) => raw === '1',
  serialize: (removed) => (removed ? '1' : '0'),
});
