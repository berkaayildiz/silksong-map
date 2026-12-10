import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hollow Knight: Silksong Map",
  description:
    "Hollow Knight: Silksong interactive map of Pharloom: benches, bellway stations, mask shards, spool fragments, bosses, NPCs and every collectible.",
  icons: { icon: "/map/images/favicon.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#020308",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
