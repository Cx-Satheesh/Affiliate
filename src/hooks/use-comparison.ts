// ============================================================================
// Product Comparison Hook
// ============================================================================
// Manages comparison list using localStorage. Max 4 products.
// ============================================================================

"use client";

import { useState, useEffect, useCallback } from "react";
import { MAX_COMPARE_PRODUCTS } from "@/lib/constants";

const STORAGE_KEY = "affiliate-pro-compare";

interface CompareItem {
  id: string;
  name: string;
  slug: string;
  image?: string;
  price?: number;
}

export function useComparison() {
  const [items, setItems] = useState<CompareItem[]>([]);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setItems(JSON.parse(stored));
      }
    } catch {
      // Ignore parse errors
    }
  }, []);

  // Persist to localStorage
  const persist = useCallback((newItems: CompareItem[]) => {
    setItems(newItems);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newItems));
  }, []);

  const addItem = useCallback(
    (item: CompareItem) => {
      setItems((prev) => {
        if (prev.length >= MAX_COMPARE_PRODUCTS) return prev;
        if (prev.find((i) => i.id === item.id)) return prev;
        const newItems = [...prev, item];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newItems));
        return newItems;
      });
    },
    []
  );

  const removeItem = useCallback(
    (id: string) => {
      setItems((prev) => {
        const newItems = prev.filter((i) => i.id !== id);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newItems));
        return newItems;
      });
    },
    []
  );

  const clearAll = useCallback(() => {
    persist([]);
  }, [persist]);

  const isInComparison = useCallback(
    (id: string) => items.some((i) => i.id === id),
    [items]
  );

  const isFull = items.length >= MAX_COMPARE_PRODUCTS;

  return {
    items,
    addItem,
    removeItem,
    clearAll,
    isInComparison,
    isFull,
    count: items.length,
  };
}
