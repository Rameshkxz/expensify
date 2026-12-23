"use client"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"

export function ThemeToggle() {
    const { resolvedTheme, setTheme } = useTheme()
    return (
        <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        >
            {/* CSS picks the icon, so SSR and client markup match */}
            <Moon className="h-4.5 w-4.5 dark:hidden" />
            <Sun className="hidden h-4.5 w-4.5 dark:block" />
            <span className="sr-only">Toggle dark mode</span>
        </Button>
    )
}
