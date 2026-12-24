/**
 * Per-client branding + feature-flag config. This is the ONLY place a new
 * install's identity lives in code — logo, color tokens, fonts, copy, and
 * which optional modules are on. Never fork component code per client;
 * change this file instead. See docs/BLUEPRINT.md §4.
 *
 * Color values here override the --brand-* custom properties defined in
 * src/styles/design-tokens.css — they do not replace the token system itself.
 */

export type OperatingMode = "nursery_primary" | "secondary" | "dual";

export interface BrandingConfig {
  schoolName: string;
  schoolMotto?: string;
  schoolSlug: string;
  /** For printed-document letterheads (report card, receipt, acceptance form, etc.) — optional, blank lines are simply omitted. */
  schoolAddress?: string;
  schoolPhone?: string;
  schoolEmail?: string;
  operatingMode: OperatingMode;
  logo: {
    light: string;
    dark: string;
    favicon: string;
  };
  brandColors: {
    /** HSL triplet, e.g. "243 75% 59%" — matches the format used in design-tokens.css */
    primary: string;
    primaryForeground: string;
    accent: string;
  };
  fonts: {
    display: string;
    body: string;
  };
  featureFlags: {
    cbtModule: boolean;
    admissionsModule: boolean;
    hostelManagement: boolean;
    transportTracking: boolean;
  };
}

// Dark mode needs a *lighter, more saturated* reading of the same brand hue
// to stay legible as body/link text against a dark background — reusing the
// light-mode value as-is (as the root layout used to do, unconditionally)
// reads as a muddy, low-contrast purple on dark backgrounds. The deltas here
// mirror design-tokens.css's own default --brand-primary light→dark tuning
// (59%→72% lightness, 75%→85% saturation), so any client's configured hue
// gets the same legibility treatment, not just the default demo color.
// Foreground flips to near-black because a lightened brand color is pastel
// enough that dark text reads far better on it than white does.
function deriveDarkBrandColor(hsl: string): string {
  const match = hsl.trim().match(/^(-?[\d.]+)\s+([\d.]+)%\s+([\d.]+)%$/);
  if (!match) return hsl;
  const [, h, s, l] = match;
  const darkSaturation = Math.min(100, parseFloat(s) + 10);
  const darkLightness = Math.min(88, parseFloat(l) + 13);
  return `${h} ${darkSaturation}% ${darkLightness}%`;
}

export const brandingConfig: BrandingConfig = {
  schoolName: process.env.NEXT_PUBLIC_SCHOOL_SLUG ?? "Demo School",
  schoolSlug: process.env.NEXT_PUBLIC_SCHOOL_SLUG ?? "demo-school",
  schoolAddress: "1 Demo School Road, Lagos, Nigeria",
  schoolPhone: "+234 800 000 0000",
  schoolEmail: "info@demoschool.ng",
  operatingMode:
    (process.env.NEXT_PUBLIC_OPERATING_MODE as OperatingMode) ?? "dual",
  logo: {
    light: "/branding/logo-light.svg",
    dark: "/branding/logo-dark.svg",
    favicon: "/branding/favicon.ico",
  },
  brandColors: {
    primary: "243 75% 59%",
    primaryForeground: "0 0% 100%",
    accent: "189 94% 43%",
  },
  fonts: {
    display: "Fraunces",
    body: "Inter",
  },
  featureFlags: {
    cbtModule: true,
    admissionsModule: true,
    hostelManagement: false,
    transportTracking: false,
  },
};

// Derived, not configured per-client — see deriveDarkBrandColor above.
export const darkBrandColors = {
  primary: deriveDarkBrandColor(brandingConfig.brandColors.primary),
  primaryForeground: "240 14% 6%",
  accent: deriveDarkBrandColor(brandingConfig.brandColors.accent),
};
