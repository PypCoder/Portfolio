import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "./globals.css";
import Flight from "@/components/Flight";
import { profile } from "@/lib/content";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

export const metadata: Metadata = {
  title: `${profile.name} | ${profile.role}`,
  description:
    "AI/ML engineer in Lahore. Models built from first principles and shipped as products.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {children}
        <Flight />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
