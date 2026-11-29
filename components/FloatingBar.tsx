"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Toast from "@/components/Toast";
import { cartCount, onCartChanged } from "@/lib/cart";

const ITEMS = [
  { key: "cart", label: "购物车", icon: "🛒", href: "/cart" },
  { key: "message", label: "消息", icon: "✉️", href: "/messages" },
  { key: "support", label: "联盟客服", icon: "🎧", href: "/support" },
  { key: "feedback", label: "反馈", icon: "💬", href: "/feedback" },
];

export default function FloatingBar() {
  const [toast, setToast] = useState<string | null>(null);
  const [unread, setUnread] = useState(0);
  const [cartItems, setCartItems] = useState(0);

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
      <div className="fixed right-3 top-[240px] z-40 flex w-[72px] flex-col overflow-hidden rounded-lg border border-[#e5dfd2] bg-white shadow-card">
        {ITEMS.map((item) =>
          item.href ? (
            <Link
              key={item.key}
              href={item.href}
              className="flex flex-col items-center gap-1 border-b border-[#f0ece2] py-4 text-xs text-[#5F6672] last:border-b-0 hover:bg-[#EAF3EE] hover:text-[#2F7D4F]"
            >
              <span className="relative text-lg leading-none">
                {item.icon}
                {item.key === "message" && unread > 0 ? (
                  <span className="absolute -right-2 -top-1 h-2 w-2 rounded-full bg-[#E08A2E]" title={unread + " 条未读消息"} />
                ) : null}
                {item.key === "cart" && cartItems > 0 ? (
                  <span className="absolute -right-2 -top-1 rounded-full bg-[#E08A2E] px-1 text-[10px] leading-4 text-white">{cartItems}</span>
                ) : null}
              </span>
              <span>{item.label}</span>
            </Link>
          ) : (
            <button
              key={item.key}
              type="button"
              onClick={() => setToast("演示中：该功能暂未开放")}
              className="flex flex-col items-center gap-1 border-b border-[#f0ece2] py-4 text-xs text-[#5F6672] last:border-b-0 hover:bg-[#EAF3EE] hover:text-[#2F7D4F]"
            >
              <span className="text-lg leading-none">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ),
        )}
      </div>
      <Toast message={toast} onDone={() => setToast(null)} />
    </>
  );
}
