import { themeScript } from "@countersign/meniscus/theme-script";
import { Store } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { SHOP_NOTICE } from "../src/shop-props";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kikapu Studio",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: a static script that sets the theme before first paint (DESIGN.md) */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <div className="cs-shop">
          <header data-meniscus="bar" className="mn-bar cs-shop__bar">
            <Link
              href="/"
              className="flex h-11 items-center gap-2.5 rounded-full pr-3 font-semibold"
            >
              <span className="cs-dot">
                <Store strokeWidth={2.1} aria-hidden="true" />
              </span>
              <span className="mn-title">Kikapu Studio</span>
            </Link>
          </header>
          <div className="cs-shop__in flex-1 pt-5 pb-14">{children}</div>
          <footer className="cs-shop__in pb-10">
            <p className="text-support text-ink-muted">{SHOP_NOTICE}</p>
          </footer>
        </div>
      </body>
    </html>
  );
}
