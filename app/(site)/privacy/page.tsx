// Written from what the app actually does; update it when data handling
// changes (new provider, analytics, bank sync...).
import Link from "next/link"
import { SitePage } from "@/features/site-page"

// ponytail: placeholder until there's a real support inbox
const CONTACT_EMAIL = "privacy@example.com"
const UPDATED = "September 25, 2026"

export const metadata = {
    title: "Privacy policy",
    description: "What Expensify collects, why, who can see it, and how to delete it.",
}

export default function PrivacyPage() {
    return (
        <SitePage title="Privacy policy" intro={`Last updated ${UPDATED}`}>
            <p>
                Expensify is a personal finance tracker. This policy explains
                what we collect when you use it, why, who can see it, and how
                you can take it with you or delete it. In short: your financial
                records are yours, we use them only to run the app, and we
                never sell them or show you ads.
            </p>

            <h2>What we collect</h2>
            <ul>
                <li>
                    <strong>Account details.</strong> Your name or username,
                    email address and profile picture, provided when you sign
                    up. Sign-in is handled by our authentication provider,
                    Clerk; we never see or store your password.
                </li>
                <li>
                    <strong>What you enter.</strong> Expenses, income, budgets,
                    recurring expenses, debts and their payments, and your
                    categories. You type these in yourself: Expensify does not
                    connect to your bank or read your receipts.
                </li>
                <li>
                    <strong>Your timezone.</strong> Detected from your browser
                    the first time you sign in, so that &quot;today&quot; and
                    &quot;this month&quot; match your calendar. You can change
                    it in Settings.
                </li>
                <li>
                    <strong>Security records.</strong> A log of sensitive
                    actions: restoring or permanently deleting expenses, and
                    changes an administrator makes to an account (role, email,
                    password reset). Passwords are never recorded.
                </li>
            </ul>

            <h2>Cookies and local storage</h2>
            <p>
                We use only what the app needs to work: Clerk&apos;s session
                cookies keep you signed in, and your browser&apos;s local
                storage remembers your light/dark theme choice. There are no
                analytics, advertising or tracking cookies.
            </p>

            <h2>How we use it</h2>
            <ul>
                <li>
                    To run the features you use: totals, charts, reports and
                    exports, budget alerts, and adding your recurring expenses
                    on their due dates.
                </li>
                <li>To keep accounts secure and investigate misuse.</li>
                <li>To help you if you contact us for support.</li>
            </ul>
            <p>
                We do not sell your data, use it for advertising, or share it
                with anyone for their own purposes.
            </p>

            <h2>Who can see it</h2>
            <ul>
                <li>
                    <strong>You.</strong> Every request is checked against your
                    account, so other users cannot see your records.
                </li>
                <li>
                    <strong>Administrators</strong> can see your username,
                    email, role and when you joined, and can change your email
                    or reset your password for support. They cannot see your
                    expenses, income, budgets or debts in the app. Their
                    changes to your account are recorded in the security log.
                </li>
                <li>
                    <strong>Service providers</strong> that run the app for us:
                    Clerk (sign-in), our database provider (Supabase), and our
                    hosting provider. They process data only to provide their
                    service to us.
                </li>
            </ul>

            <h2>How long we keep it</h2>
            <p>
                We keep your data for as long as you have an account. Expenses
                you delete go to <strong>Recently deleted</strong>, where you
                can restore them or delete them forever.
            </p>
            <p>
                When you delete your account, your records are removed right
                away. Two things may remain for a limited time: security-log
                entries about administrator changes to your account (which can
                include a previous email address), kept to protect against
                abuse; and copies in our providers&apos; routine backups until
                those backups expire.
            </p>

            <h2>Your choices</h2>
            <ul>
                <li>
                    <strong>Access and export:</strong> download everything as
                    JSON from Settings → Your data; reports are available as
                    PDF/CSV and income as CSV.
                </li>
                <li>
                    <strong>Correct:</strong> edit or delete any record at any
                    time.
                </li>
                <li>
                    <strong>Delete:</strong> Settings → Your data → Delete
                    account removes your account and records.
                </li>
            </ul>

            <h2>Security</h2>
            <p>
                Connections are encrypted (HTTPS), passwords are handled only
                by Clerk, and every database query is scoped to your own
                account. No system is perfectly secure, so please use a strong,
                unique password.
            </p>

            <h2>Children</h2>
            <p>Expensify is not intended for children under 13.</p>

            <h2>Changes to this policy</h2>
            <p>
                If we change how we handle your data, we will update this page
                and the date at the top.
            </p>

            <h2>Contact</h2>
            <p>
                Questions or requests:{" "}
                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. See
                also the <Link href="/faq">FAQ</Link>.
            </p>
        </SitePage>
    )
}
