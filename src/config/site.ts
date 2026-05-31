// ============================================================================
// Site Configuration
// ============================================================================
// Central configuration for site metadata, branding, and navigation.
// ============================================================================

export const siteConfig = {
  name: "AffiliatePro",
  description:
    "India's smartest affiliate product comparison platform. Compare prices across Amazon, Flipkart, Myntra, Ajio, Croma and more.",
  url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  ogImage: "/og-image.jpg",
  currency: "INR",
  currencySymbol: "₹",
  locale: "en-IN",
  links: {
    twitter: "https://twitter.com/affiliatepro",
    github: "https://github.com/affiliatepro",
  },
  creator: "AffiliatePro Team",
  keywords: [
    "affiliate marketing",
    "price comparison",
    "best deals",
    "product comparison",
    "online shopping",
    "Amazon deals",
    "Flipkart offers",
    "best price India",
  ],
} as const;

export type SiteConfig = typeof siteConfig;
