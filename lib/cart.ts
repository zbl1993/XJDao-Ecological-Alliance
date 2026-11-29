"use client";

export type CartLine = { productId: string; qty: number };

const KEY = "eco_cart_v1";
const EVENT = "eco-cart-changed";

export function getCart(): CartLine[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((x) => ({ productId: String((x as CartLine)?.productId ?? ""), qty: Math.floor(Number((x as CartLine)?.qty ?? 0)) }))
      .filter((x) => x.productId && x.qty > 0);
  } catch {
    return [];
  }
}

export function setCart(lines: CartLine[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(lines.filter((l) => l.qty > 0)));
  window.dispatchEvent(new CustomEvent(EVENT));
}

export function addToCart(productId: string, qty = 1): void {
  const lines = getCart();
  const found = lines.find((l) => l.productId === productId);
  if (found) found.qty = Math.min(99, found.qty + qty);
  else lines.push({ productId, qty: Math.min(99, Math.max(1, qty)) });
  setCart(lines);
}

export function updateQty(productId: string, qty: number): void {
  const lines = getCart();
  const found = lines.find((l) => l.productId === productId);
  if (!found) return;
  found.qty = Math.max(0, Math.min(99, Math.floor(qty)));
  setCart(lines);
}

export function removeFromCart(productId: string): void {
  setCart(getCart().filter((l) => l.productId !== productId));
}

export function clearCart(): void {
  setCart([]);
}

export function cartCount(): number {
  return getCart().reduce((sum, l) => sum + l.qty, 0);
}

export function onCartChanged(cb: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function yuan(cents: number): string {
  return (cents / 100).toFixed(2);
}

export function riceOf(cents: number): number {
  return Math.floor(cents / 10);
}
