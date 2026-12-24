const configuredSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://rima.com.np";

export const siteUrl = new URL(configuredSiteUrl);
