// Shell for text pages (FAQ, privacy): heading + readable prose styles.
export function SitePage({
    title,
    intro,
    children,
}: {
    title: string
    intro?: React.ReactNode
    children: React.ReactNode
}) {
    return (
        <article className="mx-auto max-w-3xl px-4 py-12 sm:py-16">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
            {intro && <p className="mt-3 text-brand-ink/70">{intro}</p>}
            <div className="mt-8 leading-relaxed text-brand-ink/85 [&_a]:text-brand-accent [&_a]:underline [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-brand-ink [&_li]:mt-1.5 [&_p]:mt-3 [&_strong]:text-brand-ink [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
                {children}
            </div>
        </article>
    )
}
