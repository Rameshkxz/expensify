import type { MetadataRoute } from "next"

// only the landing page is public; the dashboard is per-user
export default function robots(): MetadataRoute.Robots {
    return { rules: { userAgent: "*", allow: "/", disallow: "/dashboard" } }
}
