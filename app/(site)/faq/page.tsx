// FAQ. Native <details> for the accordion: keyboard and screen-reader
// friendly, no JS. Keep answers in sync with how the features behave.
import Link from "next/link"
import { ChevronDown } from "lucide-react"
import { SitePage } from "@/features/site-page"

export const metadata = {
    title: "FAQ",
    description: "Answers about budgets, recurring expenses, exports, privacy and more.",
}

const FAQS: { q: string; a: React.ReactNode }[] = [
    {
        q: "What is Expensify?",
        a: "A personal finance tracker: log your expenses and income, set monthly budgets, track money you've borrowed or lent, and see where your money goes with charts and reports.",
    },
    {
        q: "Does it connect to my bank?",
        a: "No. You add expenses and income yourself, so nothing reaches your bank account and you decide exactly what's recorded.",
    },
    {
        q: "Which currency does it use?",
        a: "Nepalese rupees (Rs.) or Japanese yen (¥): pick one in Settings. All your amounts use that one currency; it doesn't convert between them.",
    },
    {
        q: "How do budgets and alerts work?",
        a: "Set a monthly limit overall, per category, or both on the Budgets page. When you've used 80% of a budget, or gone over it, it shows up under the bell icon at the top of the dashboard.",
    },
    {
        q: "How do recurring expenses work?",
        a: "Add a rule on the Recurring page (e.g. rent, monthly) with a start date. On each due date a normal expense is added for you automatically. A rule that starts today is added straight away. Pausing skips the dates you miss; deleting a rule keeps the expenses it already added.",
    },
    {
        q: "I deleted an expense by mistake. Can I get it back?",
        a: "Yes. On the Transactions page, open Recently deleted and choose Restore. Expenses stay there until you choose Delete forever.",
    },
    {
        q: "Can I hide a category I no longer use?",
        a: "Yes. In Settings → Categories, deactivate it. It disappears from the pickers, but expenses that already use it keep it. You can reactivate it any time.",
    },
    {
        q: "Why does “today” or “this month” look off?",
        a: "Totals use your timezone, which is detected from your browser the first time you sign in. If it's wrong (for example after moving), change it in Settings → Timezone.",
    },
    {
        q: "How is interest on debts calculated?",
        a: "Simple monthly interest on the outstanding principal, at the rate you enter. Each payment goes towards interest that has built up first, then towards the principal.",
    },
    {
        q: "Can I export my data?",
        a: "Yes: reports as PDF or CSV from the Reports page, a month of income as CSV from the Income page, and everything at once as JSON from Settings → Your data.",
    },
    {
        q: "How do I delete my account?",
        a: "Settings → Your data → Delete account, then type DELETE to confirm. Your records and login are removed. Admin accounts need their role removed first.",
    },
    {
        q: "Can I use it on my phone?",
        a: "Yes. It works in any mobile browser, and you can install it with your browser's “Add to Home Screen” option for an app-like icon.",
    },
    {
        q: "Who can see my expenses?",
        a: (
            <>
                Only you. Administrators can see account details like your
                email, but not your financial records. Read the{" "}
                <Link href="/privacy">privacy policy</Link> for details.
            </>
        ),
    },
]

export default function FaqPage() {
    return (
        <SitePage
            title="Frequently asked questions"
            intro="Quick answers about how Expensify works."
        >
            <div className="divide-y divide-brand-line rounded-xl border border-brand-line bg-brand-card">
                {FAQS.map(({ q, a }) => (
                    <details key={q} className="group px-5 py-4">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-brand-ink [&::-webkit-details-marker]:hidden">
                            {q}
                            <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" />
                        </summary>
                        <div className="mt-3 text-brand-ink/75">{a}</div>
                    </details>
                ))}
            </div>
            <p>
                Still stuck? Check the <Link href="/privacy">privacy policy</Link>{" "}
                or get in touch using the contact address there.
            </p>
        </SitePage>
    )
}
