import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { adsCopy } from '../ui/copy';
import { IapBridge } from './IapBridge';
import { adsRemovedSlot } from './entitlement';

type Monetization = {
  adsRemoved: boolean;
  priceLabel: string;
  busy: boolean;
  removeAds: () => Promise<void>;
};

const Ctx = createContext<Monetization | null>(null);

export function useMonetization(): Monetization {
  const v = useContext(Ctx);
  if (!v) {
    return {
      adsRemoved: false,
      priceLabel: adsCopy.defaultPrice,
      busy: false,
      removeAds: async () => {},
    };
  }
  return v;
}

export function MonetizationProvider({ children }: { children: ReactNode }) {
  const [adsRemoved, setAdsRemoved] = useState(adsRemovedSlot.load);
  const [priceLabel, setPriceLabel] = useState(adsCopy.defaultPrice);
  const [busy, setBusy] = useState(false);
  const purchase = useRef(async () => {});

  const grant = useCallback(async () => {
    setAdsRemoved(true);
    adsRemovedSlot.save(true);
  }, []);

  const register = useCallback((next: () => Promise<void>) => {
    purchase.current = next;
  }, []);

  const removeAds = useCallback(async () => {
    if (adsRemoved) return;
    setBusy(true);
    try {
      await purchase.current();
    } finally {
      setBusy(false);
    }
  }, [adsRemoved]);

  const value = useMemo(
    () => ({ adsRemoved, priceLabel, busy, removeAds }),
    [adsRemoved, priceLabel, busy, removeAds],
  );

  return (
    <Ctx.Provider value={value}>
      <IapBridge grant={grant} setPriceLabel={setPriceLabel} register={register} />
      {children}
    </Ctx.Provider>
  );
}
