// Public pages (home, FAQ, privacy): shared navbar + footer, brand colors
// that follow the light/dark theme (see --brand-* in globals.css).
import Navbar from "@/features/Navbar"
import { SiteFooter } from "@/features/site-footer"

export default function SiteLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex min-h-screen flex-col bg-brand-bg text-brand-ink">
            <Navbar />
            <main className="flex-1">{children}</main>
            <SiteFooter />
        </div>
    )
}
