import { useCallback, useEffect } from 'react';
import { AppState } from 'react-native';
import { useIAP, type Purchase } from 'expo-iap';
import { IAP_PRODUCT_ID } from './runtime';

export type IapBridgeProps = {
  grant: () => Promise<void>;
  setPriceLabel: (label: string) => void;
  register: (actions: { purchase: () => Promise<void>; restore: () => Promise<void> }) => void;
};

const owned = (p: Purchase) => p.productId === IAP_PRODUCT_ID && p.purchaseState === 'purchased';

export function IapBridge({ grant, setPriceLabel, register }: IapBridgeProps) {
  const {
    connected,
    products,
    availablePurchases,
    fetchProducts,
    requestPurchase,
    finishTransaction,
    restorePurchases,
    getAvailablePurchases,
  } = useIAP({ onPurchaseSuccess: (p) => void settle(p) });

  // Google refunds a purchase left unacknowledged for 3 days, so a purchase
  // found by the query is finished here too, not only in the purchase callback.
  const settle = useCallback(
    async (p: Purchase) => {
      if (!owned(p)) return;
      if (!('isAcknowledgedAndroid' in p && p.isAcknowledgedAndroid)) {
        await finishTransaction({ purchase: p, isConsumable: false });
      }
      await grant();
    },
    [finishTransaction, grant],
  );

  useEffect(() => {
    if (!connected) return;
    void fetchProducts({ skus: [IAP_PRODUCT_ID], type: 'in-app' });
    void getAvailablePurchases();
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') void getAvailablePurchases();
    });
    return () => sub.remove();
  }, [connected, fetchProducts, getAvailablePurchases]);

  useEffect(() => {
    const p = products.find((x) => x.id === IAP_PRODUCT_ID) ?? products[0];
    if (p?.displayPrice) setPriceLabel(p.displayPrice);
  }, [products, setPriceLabel]);

  useEffect(() => {
    const p = availablePurchases.find(owned);
    if (p) void settle(p);
  }, [availablePurchases, settle]);

  useEffect(() => {
    register({
      purchase: async () => {
        await requestPurchase({
          request: {
            apple: { sku: IAP_PRODUCT_ID },
            google: { skus: [IAP_PRODUCT_ID] },
          },
          type: 'in-app',
        });
      },
      restore: restorePurchases,
    });
  }, [register, requestPurchase, restorePurchases]);

  return null;
}
