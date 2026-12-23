import { Card, CardContent } from "@/components/ui/card"

export function StatCard({
    label,
    value = "—",
}: {
    label: string
    value?: React.ReactNode
}) {
    return (
        <Card size="sm">
            <CardContent>
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="text-2xl font-semibold tracking-tight mt-1 text-muted-foreground/50">
                    {value}
                </p>
            </CardContent>
        </Card>
    )
}
