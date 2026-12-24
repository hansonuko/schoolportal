import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import { brandingConfig, darkBrandColors } from "@/lib/branding.config";
import { cn } from "@/lib/utils";
import { ThemeProvider } from "@/components/portal/theme-provider";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: brandingConfig.schoolName,
  description:
    brandingConfig.schoolMotto ?? `${brandingConfig.schoolName} management portal`,
};

// Overrides design-tokens.css's --brand-* defaults with this install's
// configured values — the only place branding.config.ts's brandColors
// actually reaches the page; components only ever reference --brand-*
// via Tailwind's brand-primary/brand-accent utilities, never this file.
//
// Scoped per theme (`:root:not(.dark)` / `.dark`) rather than one blanket
// `:root` rule: a single unscoped rule has the same specificity as
// design-tokens.css's own `.dark` block and, being injected later in the
// document, used to win regardless of theme — silently overwriting the
// lighter, dark-mode-tuned brand color with the light-mode one and leaving
// brand-colored text low-contrast in dark mode.
const brandStyle = `:root:not(.dark) {
  --brand-primary: ${brandingConfig.brandColors.primary};
  --brand-primary-foreground: ${brandingConfig.brandColors.primaryForeground};
  --brand-accent: ${brandingConfig.brandColors.accent};
}
.dark {
  --brand-primary: ${darkBrandColors.primary};
  --brand-primary-foreground: ${darkBrandColors.primaryForeground};
  --brand-accent: ${darkBrandColors.accent};
}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("h-full", "antialiased", "font-sans", fraunces.variable, inter.variable)}
    >
      <body className="min-h-full flex flex-col">
        <style>{brandStyle}</style>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
