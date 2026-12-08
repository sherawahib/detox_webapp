import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import type { RankedProductRecommendation } from "./product-recommendations";

const CART_KEY = "acuactiv_cart";

export type CartItem = {
  productId: string;
  name: string;
  price: number;
  categoryId: string;
  categoryName: string;
  categoryPercent: number;
  rank: number;
  imageUrl: string;
  quantity: number;
};

interface CartState {
  items: CartItem[];
  assessmentId: string | null;
  hydrated: boolean;
  addItem: (rec: RankedProductRecommendation) => void;
  removeItem: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  addAll: (recs: RankedProductRecommendation[]) => void;
  clear: () => void;
  setAssessmentId: (id: string | null) => void;
  restore: () => Promise<void>;
  total: () => number;
  count: () => number;
}

async function saveCart(items: CartItem[], assessmentId: string | null) {
  await AsyncStorage.setItem(CART_KEY, JSON.stringify({ items, assessmentId }));
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  assessmentId: null,
  hydrated: false,

  addItem: (rec) => {
    set((state) => {
      const existing = state.items.find((i) => i.productId === rec.product.id);
      const items = existing
        ? state.items.map((i) =>
            i.productId === rec.product.id ? { ...i, quantity: i.quantity + 1 } : i,
          )
        : [
            ...state.items,
            {
              productId: rec.product.id,
              name: rec.product.name,
              price: rec.product.price,
              categoryId: rec.categoryId,
              categoryName: rec.categoryName,
              categoryPercent: rec.categoryPercent,
              rank: rec.rank,
              imageUrl: rec.product.imageUrl,
              quantity: 1,
            },
          ];
      void saveCart(items, state.assessmentId);
      return { items };
    });
  },

  removeItem: (productId) => {
    set((state) => {
      const items = state.items.filter((i) => i.productId !== productId);
      void saveCart(items, state.assessmentId);
      return { items };
    });
  },

  setQuantity: (productId, quantity) => {
    set((state) => {
      const items =
        quantity <= 0
          ? state.items.filter((i) => i.productId !== productId)
          : state.items.map((i) =>
              i.productId === productId ? { ...i, quantity } : i,
            );
      void saveCart(items, state.assessmentId);
      return { items };
    });
  },

  addAll: (recs) => {
    set((state) => {
      const map = new Map(state.items.map((i) => [i.productId, i]));
      for (const rec of recs) {
        const existing = map.get(rec.product.id);
        if (existing) {
          map.set(rec.product.id, { ...existing, quantity: existing.quantity + 1 });
        } else {
          map.set(rec.product.id, {
            productId: rec.product.id,
            name: rec.product.name,
            price: rec.product.price,
            categoryId: rec.categoryId,
            categoryName: rec.categoryName,
            categoryPercent: rec.categoryPercent,
            rank: rec.rank,
            imageUrl: rec.product.imageUrl,
            quantity: 1,
          });
        }
      }
      const items = [...map.values()];
      void saveCart(items, state.assessmentId);
      return { items };
    });
  },

  clear: () => {
    void saveCart([], null);
    set({ items: [], assessmentId: null });
  },

  setAssessmentId: (id) => {
    set({ assessmentId: id });
    void saveCart(get().items, id);
  },

  restore: async () => {
    try {
      const raw = await AsyncStorage.getItem(CART_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { items?: CartItem[]; assessmentId?: string | null };
        set({
          items: parsed.items ?? [],
          assessmentId: parsed.assessmentId ?? null,
          hydrated: true,
        });
      } else {
        set({ hydrated: true });
      }
    } catch {
      set({ hydrated: true });
    }
  },

  total: () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),

  count: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
}));
