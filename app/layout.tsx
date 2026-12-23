import type { Metadata } from "next"
import { Space_Grotesk, JetBrains_Mono } from "next/font/google"
import "./globals.css"
import { cn } from "@/lib/utils"
import { ThemeProvider } from "next-themes"
import { ServiceWorker } from "@/components/shared/service-worker"

import {
    ClerkProvider,
    Show,
    SignInButton,
    SignUpButton,
    UserButton,
} from "@clerk/nextjs"

const spaceGrotesk = Space_Grotesk({
    variable: "--font-space-grotesk",
    subsets: ["latin"],
})

export const metadata: Metadata = {
    title: { template: "%s · Expensify", default: "Expensify" },
    description:
        "Track expenses, income, budgets and debts in one clear ledger.",
}

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode
}>) {
    return (
        // next-themes sets the class on <html> before hydration
        <html lang="en" suppressHydrationWarning>
            <body className={`${spaceGrotesk.variable} antialiased`}>
                <ThemeProvider
                    attribute="class"
                    defaultTheme="system"
                    enableSystem
                    disableTransitionOnChange
                >
                    {/* auth pages live in the app (app/(site)/sign-in, sign-up) */}
                    <ClerkProvider
                        signInUrl="/sign-in"
                        signUpUrl="/sign-up"
                        signInFallbackRedirectUrl="/dashboard"
                        signUpFallbackRedirectUrl="/dashboard"
                        appearance={{ variables: { colorPrimary: "#2F6F4E" } }}
                    >
                        {children}
                    </ClerkProvider>
                </ThemeProvider>
                <ServiceWorker />
            </body>
        </html>
    )
}
