import type { Metadata } from "next";
import {
  Berkshire_Swash,
  JetBrains_Mono,
  Montserrat,
  Raleway,
} from "next/font/google";
import "@/styles/globals.css";

const berkshireSwash = Berkshire_Swash({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-berkshire",
  display: "swap",
});

const montserrat = Montserrat({
  weight: ["500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-montserrat",
  display: "swap",
});

const raleway = Raleway({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-raleway",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "PulseCrypt | Supply-Chain Necromancy & Dependency Risk Radar",
  description:
    "Detect abandoned dependencies, bot-masked stagnation, and pre-CVE maintainer shifts inside an interactive Haunted Storybook Crypt.",
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${berkshireSwash.variable} ${montserrat.variable} ${raleway.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen antialiased bg-[var(--bg-primary)] text-[var(--text-primary)]">
        {children}
      </body>
    </html>
  );
}
