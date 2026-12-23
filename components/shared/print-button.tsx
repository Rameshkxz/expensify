"use client"
import { Printer } from "lucide-react"
import { Button } from "@/components/ui/button"

// the browser's print dialog also offers "Save as PDF"
export function PrintButton() {
    return (
        <Button size="sm" onClick={() => window.print()}>
            <Printer className="mr-1 h-4 w-4" />
            Print
        </Button>
    )
}
