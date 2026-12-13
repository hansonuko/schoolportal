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
    hostelManagement: boolean;
    transportTracking: boolean;
  };
}

export const brandingConfig: BrandingConfig = {
  schoolName: process.env.NEXT_PUBLIC_SCHOOL_SLUG ?? "Demo School",
  schoolSlug: process.env.NEXT_PUBLIC_SCHOOL_SLUG ?? "demo-school",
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
    hostelManagement: false,
    transportTracking: false,
  },
};
