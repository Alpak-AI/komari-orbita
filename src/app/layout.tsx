import type { Metadata } from "next";
import "@/global.css";
import "@/orbita.css";
import { Providers } from "@/components/providers";
import NavBar from "@/components/NavBar";
import FlowParticles from "@/components/FlowParticles";
import Footer from "@/components/Footer";
import RemainingValueCalculator from "@/components/RemainingValueCalculator";

export const metadata: Metadata = {
  title: "Komari Monitor",
  description: "A simple server monitor tool.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased bg-background text-foreground min-h-screen isolate flex flex-col transition-colors duration-300">
        <FlowParticles />
        <Providers>
          <NavBar />
          <main className="flex-1 py-3 md:py-5">
            {children}
          </main>
          <Footer />
          <RemainingValueCalculator />
        </Providers>
      </body>
    </html>
  );
}
