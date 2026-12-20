// Public base URL. Set NEXT_PUBLIC_SITE_URL in Cloudflare when you move to a custom domain.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://vocabtracker.pages.dev").replace(/\/$/, "");
