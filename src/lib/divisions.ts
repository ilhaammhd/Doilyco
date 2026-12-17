export type StoreDivisionSlug = "homes" | "daily";

export interface StoreDivisionConfig {
  slug: StoreDivisionSlug;
  name: string;
  shortLabel: string;
  logoDark: string;
  logoLight: string;
  comingSoon: boolean;
  eyebrow: string;
  tagline: string;
  description: string;
  accentColor: string;
  softBg: string;
  borderColor: string;
  heroGradient: string;
  categorySlugs: string[];
}

export const STORE_DIVISIONS: Record<StoreDivisionSlug, StoreDivisionConfig> = {
  homes: {
    slug: "homes",
    name: "Doilyco Home",
    shortLabel: "Home",
    logoDark: "/logos/doilyco-home.png",
    logoLight: "/logos/doilyco-home-light.png",
    comingSoon: false,
    eyebrow: "KITCHEN UTENSILS SPECIALIST",
    tagline: "Chef-Grade Kitchen Utensils Built for Everyday Cooking.",
    description:
      "Scratch-safe platinum silicone spatulas, forged chef knives, stainless tongs, ladles, whisks, and heirloom wooden prep tools.",
    accentColor: "#1D2A49",
    softBg: "#F9F6EF",
    borderColor: "#E8E1D5",
    heroGradient: "from-[#121B30] via-[#1D2A49] to-[#2B3E6B]",
    categorySlugs: [
      "utensil-sets-holders",
      "spatulas-turners",
      "knives-chopping",
      "tongs-grabbers",
      "ladles-serving-spoons",
      "whisks-baking-tools",
      "strainers-skimmers",
      "measuring-prep-tools",
    ],
  },
  daily: {
    slug: "daily",
    name: "Doilyco Daily",
    shortLabel: "Daily",
    logoDark: "/logos/doilyco-daily.png",
    logoLight: "/logos/doilyco-daily-light.png",
    comingSoon: true,
    eyebrow: "COMING SOON",
    tagline: "Clean Beauty, Botanical Skincare & Everyday Personal Care.",
    description:
      "We are crafting our clean beauty, skincare serums, and daily self-care line. Join early access to get notified first on launch day.",
    accentColor: "#1D2A49",
    softBg: "#F9F6EF",
    borderColor: "#E8E1D5",
    heroGradient: "from-[#141E36] via-[#1F2E52] to-[#324673]",
    categorySlugs: [],
  },
};

export function getDivisionForCategorySlug(
  _categorySlug?: string
): StoreDivisionSlug {
  return "homes";
}
