// desktop only: on small screens the navbar's greeting takes its place
export function DashboardHeader({ now }: { now: Date }) {
    return (
        <div className="hidden flex-col gap-1 lg:flex">
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
                Dashboard
            </h1>
            <p className="text-sm text-muted-foreground">
                {now.toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                })}
                {" · "}Here&apos;s where your money went this week
            </p>
        </div>
    )
}
