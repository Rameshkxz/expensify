// First-run setup, shown once after sign-up (the dashboard layout redirects
// here while onboarded_at is null). Reuses the Settings cards, which save
// on change.
import { redirect } from "next/navigation"
import { Toaster } from "sonner"
import requireUser from "@/lib/auth/getCurrentUser"
import { userTimeZone } from "@/lib/auth/timezone"
import { CurrencyProvider } from "@/components/shared/currency-provider"
import { TimezoneSync } from "@/features/dashboard/components/timezone-sync"
import { ManageCurrency } from "@/features/setting/components/manage-currency"
import { ManageTimezone } from "@/features/setting/components/manage-timezone"
import { FinishStep } from "@/features/onboarding/finish-step"

export default async function WelcomePage() {
    const user = await requireUser()
    if (user.onboarded_at !== null) redirect("/dashboard")
    const timeZone = userTimeZone(user)

    return (
        <CurrencyProvider currency={user.currency}>
            <main className="mx-auto max-w-lg space-y-4 px-4 py-10">
                <Toaster richColors />
                {/* saves the browser's timezone, so the card below shows it */}
                {user.timezone === null && <TimezoneSync />}
                <div>
                    <h1 className="text-2xl font-bold">Welcome!</h1>
                    <p className="text-sm text-muted-foreground">
                        Two quick settings before your first expense. Both
                        can be changed later in Settings.
                    </p>
                </div>
                <ManageCurrency />
                {/* key: remount when the detected timezone arrives */}
                <ManageTimezone key={timeZone} current={timeZone} />
                <FinishStep />
            </main>
        </CurrencyProvider>
    )
}

export const metadata = { title: "Welcome" }
