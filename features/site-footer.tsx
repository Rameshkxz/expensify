import Link from "next/link"

export const SITE_LINKS = [
    { label: "FAQ", href: "/faq" },
    { label: "Privacy", href: "/privacy" },
]

export function SiteFooter() {
    return (
        <footer className="border-t border-brand-line">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-brand-ink/60">
                <span>© {new Date().getFullYear()} Expensify</span>
                <nav className="flex gap-4">
                    {SITE_LINKS.map((l) => (
                        <Link key={l.href} href={l.href} className="hover:text-brand-ink">
                            {l.label}
                        </Link>
                    ))}
                </nav>
            </div>
        </footer>
    )
}
