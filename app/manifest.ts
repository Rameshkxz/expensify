import type { MetadataRoute } from "next"

// all icons are the same logo (receipt + coin on a purple tile), also in app/
export default function manifest(): MetadataRoute.Manifest {
    return {
        name: "Expensify",
        short_name: "Expensify",
        description: "Track expenses, income, budgets and debts.",
        // stable app identity (Chrome ties the installed app to this)
        id: "/",
        start_url: "/dashboard",
        scope: "/",
        display: "standalone",
        background_color: "#FAF9F6",
        theme_color: "#2F6F4E",
        icons: [
            { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
            { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
            {
                src: "/icon-maskable-512.png",
                sizes: "512x512",
                type: "image/png",
                // full-bleed, artwork inside the safe zone for Android masks
                purpose: "maskable",
            },
        ],
    }
}
