import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "生态联盟 · 演示站",
  description: "生态联盟消费者端演示站：生态农产品、CSA 份额农园、稻米支付与联盟动态。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
