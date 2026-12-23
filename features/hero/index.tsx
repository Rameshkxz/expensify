
import Link from "next/link"
import { ArrowRight, TrendingDown } from "lucide-react"
import { Button } from "@/components/ui/button"

export function Hero() {
    return (
        <section className="relative overflow-hidden bg-brand-bg px-6 py-20 sm:py-28 lg:py-36">
            <div className="mx-auto grid max-w-6xl gap-16 lg:grid-cols-2 lg:items-center">
                {/* Left: copy */}
                <div className="flex flex-col gap-6 text-center lg:text-left">
                    <span className="mx-auto inline-flex w-fit items-center gap-2 rounded-full border border-brand-line bg-brand-card px-3 py-1 text-xs font-mono uppercase tracking-widest text-brand-accent lg:mx-0">
                        Track every rupee
                    </span>

                    <h1 className="text-4xl font-bold leading-[1.05] tracking-tight text-brand-ink sm:text-5xl lg:text-6xl">
                        Know where your money
                        <span className="text-brand-accent"> actually</span> goes.
                    </h1>

                    <p className="mx-auto max-w-md text-base text-brand-ink/70 sm:text-lg lg:mx-0">
                        Log what you spend and earn, set budgets, and see a clear
                        running ledger, so every rupee is categorized and
                        accounted for.
                    </p>

                    <div className="flex flex-col items-center gap-3 sm:flex-row lg:justify-start">
                        <Button
                            size="lg"
                            className="w-full bg-[#2F6F4E] text-white hover:bg-[#2F6F4E]/90 sm:w-auto"
                            nativeButton={false}
                            render={<Link href="/dashboard" />}
                        >
                            Get started
                            <ArrowRight className="ml-1 h-4 w-4" />
                        </Button>
                    </div>
                </div>

                {/* Right: ledger snippet card */}
                <div className="relative mx-auto w-full max-w-sm hidden md:block">
                    <div className="rounded-2xl border border-brand-line bg-brand-card p-6 shadow-[0_20px_60px_-25px_rgba(0,0,0,0.35)]">
                        <div className="flex items-center justify-between border-b border-dashed border-brand-line pb-4">
                            <span className="font-mono text-xs uppercase tracking-wider text-brand-ink/50">
                                This month
                            </span>
                            <TrendingDown className="h-4 w-4 text-brand-accent" />
                        </div>

                        <p className="mt-4 font-mono text-3xl font-semibold text-brand-ink">
                            Rs. 18,240
                            <span className="text-base text-brand-ink/40">
                                .00
                            </span>
                        </p>

                        <ul className="mt-6 space-y-3">
                            {[
                                { label: "Groceries", amount: "Rs. 2,150" },
                                { label: "Rent", amount: "Rs. 9,000" },
                                { label: "Transport", amount: "Rs. 640" },
                            ].map((row) => (
                                <li
                                    key={row.label}
                                    className="flex items-center justify-between text-sm"
                                >
                                    <span className="text-brand-ink/70">
                                        {row.label}
                                    </span>
                                    <span className="font-mono text-brand-ink">
                                        {row.amount}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="absolute -right-4 -top-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#C9A227] text-sm font-bold text-white shadow-lg sm:-right-6 sm:-top-6">
                        +12%
                    </div>
                </div>
            </div>
        </section>
    )
}
