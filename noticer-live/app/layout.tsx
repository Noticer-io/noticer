import type { Metadata } from "next";
import { Instrument_Serif, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });
const display = Instrument_Serif({ variable: "--font-display", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: "Noticer · Find the n8n runs that never reached HubSpot",
  description:
    "Noticer checks each n8n run against the real HubSpot record and signs a receipt for every miss. Free scan for one client.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrains.variable} ${display.variable} antialiased`}>
      <body className="min-h-screen bg-stage font-sans text-white selection:bg-gold/25 selection:text-white">{children}</body>
    </html>
  );
}
