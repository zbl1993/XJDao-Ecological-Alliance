"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Toast from "@/components/Toast";
import { cartCount, onCartChanged } from "@/lib/cart";

const ICONS: Record<string, React.ReactNode> = {
  cart: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="9" cy="20" r="1.5" />
      <circle cx="18" cy="20" r="1.5" />
      <path d="M2.5 3h2.2l2.4 11.2a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 2-1.6L21 7H6" />
    </svg>
  ),
  message: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m3.5 7 8.5 6 8.5-6" />
    </svg>
  ),
  support: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
      <rect x="3" y="14" width="4" height="6" rx="1.6" />
      <rect x="17" y="14" width="4" height="6" rx="1.6" />
      <path d="M19 20a4 4 0 0 1-4 2h-2" />
    </svg>
  ),
  feedback: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12a8 8 0 0 1-8 8H7l-4 2 1.2-4A8 8 0 1 1 21 12Z" />
      <path d="M8.5 11h.01M12 11h.01M15.5 11h.01" />
    </svg>
  ),
};

const ITEMS = [
  { key: "cart", label: "购物车", href: "/cart" },
  { key: "message", label: "消息", href: "/messages" },
  { key: "support", label: "联盟客服", href: "/support" },
  { key: "feedback", label: "反馈", href: "/feedback" },
];

export default function FloatingBar() {
  const [toast, setToast] = useState<string | null>(null);
  const [unread, setUnread] = useState(0);
  const [cartItems, setCartItems] = useState(0);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 420);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setCartItems(cartCount());
    return onCartChanged(() => setCartItems(cartCount()));
  }, []);

  useEffect(() => {
    fetch("/api/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        const orders = j?.data?.orders ?? [];
        setUnread(orders.filter((o: { status: string }) => o.status === "paid").length);
      })
      .catch(() => setUnread(0));
  }, []);

  return (
    <>
      <div className="fixed right-3 top-1/2 z-40 flex w-[76px] -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-[#e5dfd2] bg-white shadow-[0_12px_28px_rgba(35,39,46,0.10)]">
        {ITEMS.map((item) => (
          <Link
            key={item.key}
            href={item.href}
            className="group relative flex flex-col items-center gap-1.5 border-b border-[#f0ece2] py-4 text-[11px] text-[#767C85] transition last:border-b-0 hover:bg-[#F3F8F4] hover:text-[#2F7D4F]"
          >
            <span className="relative text-[#8C6A48] transition group-hover:text-[#2F7D4F]">
              {ICONS[item.key]}
              {item.key === "message" && unread > 0 ? (
                <span className="absolute -right-2 -top-1 h-2 w-2 rounded-full bg-[#E08A2E]" title={unread + " 条未读消息"} />
              ) : null}
              {item.key === "cart" && cartItems > 0 ? (
                <span className="absolute -right-2.5 -top-1.5 rounded-full bg-[#E08A2E] px-1 text-[10px] leading-4 text-white">{cartItems}</span>
              ) : null}
            </span>
            <span>{item.label}</span>
          </Link>
        ))}
        {showTop ? (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex flex-col items-center gap-1.5 border-t border-[#f0ece2] py-4 text-[11px] text-[#767C85] transition hover:bg-[#F3F8F4] hover:text-[#2F7D4F]"
            title="回到顶部"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 19V5" />
              <path d="m5 12 7-7 7 7" />
            </svg>
            <span>回到顶部</span>
          </button>
        ) : null}
      </div>
      <Toast message={toast} onDone={() => setToast(null)} />
    </>
  );
}
