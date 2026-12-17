import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getScooterById, SHARED_ACCESSORIES } from '../data/scooters';
import { scrollToSection } from '../lib/scroll';

export interface CartConfigurationItem {
  cartItemId: string;
  signature: string;
  modelId: string;
  modelName: string;
  variantId: string;
  variantName: string;
  batteryId: string;
  batteryLabel: string;
  idcRangeKm: number;
  trueRangeKm: number;
  colourId: string;
  colourName: string;
  colourHex: string;
  accessoryIds: string[];
  basePriceInr: number;
  variantDeltaInr: number;
  batteryDeltaInr: number;
  accessoriesTotalInr: number;
  totalPriceInr: number;
  savedAtIso: string;
}

interface CartStoreContextValue {
  items: CartConfigurationItem[];
  totalAmountInr: number;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  isTestRideOpen: boolean;
  testRideDefaultModelId: string;
  openTestRide: (modelId?: string) => void;
  closeTestRide: () => void;
  activeScooterId: string | null;
  setActiveScooterId: (id: string | null) => void;
  editingCartItemId: string | null;
  editDraft: CartConfigurationItem | null;
  startEditingCartItem: (item: CartConfigurationItem) => void;
  clearEditingCartItem: () => void;
  openModelInConfigurator: (modelId: string) => void;
  addOrUpdateConfiguration: (
    config: Omit<CartConfigurationItem, 'cartItemId' | 'signature' | 'savedAtIso'>
  ) => { status: 'added' | 'updated' | 'duplicate'; item: CartConfigurationItem };
  removeConfiguration: (cartItemId: string) => void;
  clearCart: () => void;
  preloaderDone: boolean;
  setPreloaderDone: (done: boolean) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const STORAGE_KEY = 'ather_eville_saved_configs_v1';

const CartStoreContext = createContext<CartStoreContextValue | null>(null);

export function buildConfigSignature(params: {
  modelId: string;
  variantId: string;
  batteryId: string;
  colourId: string;
  accessoryIds: string[];
}): string {
  const sortedAcc = [...params.accessoryIds].sort().join(',');
  return `${params.modelId}::${params.variantId}::${params.batteryId}::${params.colourId}::${sortedAcc}`;
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartConfigurationItem[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isTestRideOpen, setIsTestRideOpen] = useState(false);
  const [testRideDefaultModelId, setTestRideDefaultModelId] = useState('450x');
  const [activeScooterId, setActiveScooterId] = useState<string | null>(null);
  const [editingCartItemId, setEditingCartItemId] = useState<string | null>(null);
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 3400);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  const totalAmountInr = useMemo(
    () => items.reduce((acc, item) => acc + item.totalPriceInr, 0),
    [items]
  );

  const editDraft = useMemo(
    () => items.find((i) => i.cartItemId === editingCartItemId) ?? null,
    [items, editingCartItemId]
  );

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const openTestRide = useCallback((modelId?: string) => {
    if (modelId) setTestRideDefaultModelId(modelId);
    setIsTestRideOpen(true);
  }, []);

  const closeTestRide = useCallback(() => setIsTestRideOpen(false), []);

  const openModelInConfigurator = useCallback((modelId: string) => {
    setEditingCartItemId(null);
    setActiveScooterId(modelId);
    scrollToSection('scooters');
  }, []);

  const startEditingCartItem = useCallback((item: CartConfigurationItem) => {
    setEditingCartItemId(item.cartItemId);
    setActiveScooterId(item.modelId);
    setIsCartOpen(false);
    scrollToSection('scooters');
  }, []);

  const clearEditingCartItem = useCallback(() => {
    setEditingCartItemId(null);
  }, []);

  const addOrUpdateConfiguration = useCallback(
    (config: Omit<CartConfigurationItem, 'cartItemId' | 'signature' | 'savedAtIso'>) => {
      const signature = buildConfigSignature(config);
      const nowIso = new Date().toISOString();

      // Editing an existing saved configuration
      if (editingCartItemId) {
        const duplicateOther = items.find(
          (i) => i.signature === signature && i.cartItemId !== editingCartItemId
        );
        if (duplicateOther) {
          showToast('An identical configuration is already saved.');
          return { status: 'duplicate' as const, item: duplicateOther };
        }
        const updatedItem: CartConfigurationItem = {
          ...config,
          cartItemId: editingCartItemId,
          signature,
          savedAtIso: nowIso,
        };
        setItems((prev) =>
          prev.map((i) => (i.cartItemId === editingCartItemId ? updatedItem : i))
        );
        setEditingCartItemId(null);
        showToast(`Updated ${config.modelName} configuration.`);
        return { status: 'updated' as const, item: updatedItem };
      }

      // Prevent duplicate identical configurations
      const existing = items.find((i) => i.signature === signature);
      if (existing) {
        showToast('Identical configuration already saved in your shortlist.');
        setIsCartOpen(true);
        return { status: 'duplicate' as const, item: existing };
      }

      const newItem: CartConfigurationItem = {
        ...config,
        cartItemId: `cfg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        signature,
        savedAtIso: nowIso,
      };
      setItems((prev) => [newItem, ...prev]);
      showToast(`Saved ${config.modelName} (${config.colourName}) to configurations.`);
      return { status: 'added' as const, item: newItem };
    },
    [editingCartItemId, items, showToast]
  );

  const removeConfiguration = useCallback(
    (cartItemId: string) => {
      setItems((prev) => prev.filter((i) => i.cartItemId !== cartItemId));
      if (editingCartItemId === cartItemId) {
        setEditingCartItemId(null);
      }
      showToast('Configuration removed.');
    },
    [editingCartItemId, showToast]
  );

  const clearCart = useCallback(() => {
    setItems([]);
    setEditingCartItemId(null);
    showToast('Cleared all saved configurations.');
  }, [showToast]);

  const value: CartStoreContextValue = {
    items,
    totalAmountInr,
    isCartOpen,
    openCart,
    closeCart,
    isTestRideOpen,
    testRideDefaultModelId,
    openTestRide,
    closeTestRide,
    activeScooterId,
    setActiveScooterId,
    editingCartItemId,
    editDraft,
    startEditingCartItem,
    clearEditingCartItem,
    openModelInConfigurator,
    addOrUpdateConfiguration,
    removeConfiguration,
    clearCart,
    preloaderDone,
    setPreloaderDone,
    toastMessage,
    showToast,
  };

  return <CartStoreContext.Provider value={value}>{children}</CartStoreContext.Provider>;
};

export function useCart(): CartStoreContextValue {
  const ctx = useContext(CartStoreContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}

export function computeConfigTotals(params: {
  modelId: string;
  variantId: string;
  batteryId: string;
  colourId: string;
  accessoryIds: string[];
}) {
  const model = getScooterById(params.modelId);
  const variant = model.variants.find((v) => v.id === params.variantId) ?? model.variants[0];
  const battery =
    model.batteryOptions.find((b) => b.id === params.batteryId) ?? model.batteryOptions[0];
  const colour = model.colours.find((c) => c.id === params.colourId) ?? model.colours[0];

  const validAccIds = params.accessoryIds.filter((id) => {
    const acc = SHARED_ACCESSORIES.find((a) => a.id === id);
    return acc ? acc.compatibleModels.includes(model.id) : false;
  });

  const accessoriesTotalInr = validAccIds.reduce((sum, id) => {
    const acc = SHARED_ACCESSORIES.find((a) => a.id === id);
    return sum + (acc?.priceInr ?? 0);
  }, 0);

  const totalPriceInr =
    model.startingPriceInr +
    variant.priceDelta +
    battery.priceDelta +
    colour.priceDelta +
    accessoriesTotalInr;

  return {
    model,
    variant,
    battery,
    colour,
    validAccIds,
    accessoriesTotalInr,
    totalPriceInr,
  };
}
