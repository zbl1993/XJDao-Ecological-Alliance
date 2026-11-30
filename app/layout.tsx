import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./home.css";
import "./home-responsive.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_BASE_URL || "http://127.0.0.1:3000"),
  title: {
    default: "生态联盟 · 演示站",
    template: "%s · 生态联盟",
  },
  description: "生态联盟消费者端演示站：生态农产品、CSA 份额农园、稻米支付与联盟动态。",
  applicationName: "生态联盟",
};

export const viewport: Viewport = {
  themeColor: "#2F7D4F",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
