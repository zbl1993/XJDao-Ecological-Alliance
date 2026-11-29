import AppHeader from "@/components/AppHeader";
import FloatingBar from "@/components/FloatingBar";
import Footer from "@/components/Footer";
import MarketBar from "@/components/MarketBar";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader />
      <MarketBar />
      <main className="eco-main flex-1">{children}</main>
      <Footer />
      <FloatingBar />
    </div>
  );
}
