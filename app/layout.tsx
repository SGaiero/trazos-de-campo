import type { Metadata } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import { brand } from "@/lib/brand";
import { siteConfig } from "@/lib/config";
import "./globals.css";

const sans = DM_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
});

const display = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s · ${siteConfig.name}`,
  },
  description: siteConfig.description,
  icons: {
    icon: brand.favicon,
    apple: brand.appleIcon,
  },
  openGraph: {
    title: siteConfig.name,
    description: siteConfig.description,
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
<html
  lang={siteConfig.locale}
  data-scroll-behavior="smooth"
  className={`${sans.variable} ${display.variable} h-full`}
>
  <body className="flex min-h-full flex-col">{children}</body>
</html>  );
}
