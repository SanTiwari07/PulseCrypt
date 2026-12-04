import type { Metadata } from "next";
import "@fontsource/berkshire-swash/400.css";
import "@fontsource/montserrat/500.css";
import "@fontsource/montserrat/600.css";
import "@fontsource/montserrat/700.css";
import "@fontsource/raleway/400.css";
import "@fontsource/raleway/500.css";
import "@fontsource/raleway/600.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "@/styles/globals.css";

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
    <html lang="en">
      <body className="min-h-screen antialiased bg-[var(--bg-primary)] text-[var(--text-primary)]">
        {children}
      </body>
    </html>
  );
}
