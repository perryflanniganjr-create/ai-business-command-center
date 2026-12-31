import type { Metadata, Viewport } from "next";
import { Orbitron, Outfit } from "next/font/google";
import { AppShell } from "@/components/AppShell";
import "./globals.css";

const display = Orbitron({ subsets: ["latin"], variable: "--font-display" });
const sans = Outfit({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "S.O.V.E.R.E.I.G.N.",
  description: "Private executive intelligence operating system.",
  applicationName: "S.O.V.E.R.E.I.G.N.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "SOVEREIGN",
  },
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#030303",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${sans.variable}`}>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
