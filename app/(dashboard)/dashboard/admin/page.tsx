// Admin panel (server component). The role check lives here, in the page,
// rather than in a layout: layouts don't re-run on every client navigation.
import { requireRole } from "@/lib/auth/require-role"
import { getAdminUsers } from "@/lib/admin/users"
import { getAdminStats } from "@/lib/admin/stats"
import { getAuditLogs } from "@/lib/admin/audit"
import { getDefaultCategories } from "@/lib/admin/default-categories"
import { AdminTabs } from "@/features/admin/components/admin-tabs"
import { AuditLogTable } from "@/features/admin/components/audit-log-table"
import { DefaultCategoriesPanel } from "@/features/admin/components/default-categories-panel"
import { StatCard } from "@/components/dashboard/stat-card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default async function AdminPage() {
    // non-admins are redirected to /dashboard
    const viewer = await requireRole("ADMIN")
    const isSuperAdmin = viewer.role === "SUPER_ADMIN"
    const [users, stats, defaultCategories, audit] = await Promise.all([
        getAdminUsers(),
        getAdminStats(),
        getDefaultCategories(),
        isSuperAdmin ? getAuditLogs() : null,
    ])

    return (
        <div className="space-y-4">
            <div>
                <h2 className="text-xl font-bold">Admin</h2>
                <p className="text-sm text-muted-foreground">
                    {isSuperAdmin
                        ? "Manage users, default categories and review the audit log."
                        : "You have view-only admin access."}
                </p>
            </div>

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
                <StatCard label="Users" value={String(stats.totalUsers)} />
                <StatCard
                    label="New (30 days)"
                    value={String(stats.newUsers30d)}
                />
                <StatCard
                    label="Active (30 days)"
                    value={String(stats.activeUsers30d)}
                />
                <StatCard
                    label="Expenses logged (30 days)"
                    value={String(stats.expenses30d)}
                />
                <StatCard label="Banned" value={String(stats.bannedUsers)} />
            </div>

            <Tabs defaultValue="users" className="space-y-3">
                <TabsList>
                    <TabsTrigger value="users">Users</TabsTrigger>
                    <TabsTrigger value="categories">
                        Default categories
                    </TabsTrigger>
                    {isSuperAdmin && (
                        <TabsTrigger value="audit">Audit log</TabsTrigger>
                    )}
                </TabsList>

                <TabsContent value="users">
                    <AdminTabs
                        users={users}
                        viewer={{ id: viewer.id, role: viewer.role }}
                    />
                </TabsContent>

                <TabsContent value="categories">
                    <DefaultCategoriesPanel
                        categories={defaultCategories}
                        canEdit={isSuperAdmin}
                    />
                </TabsContent>

                {audit && (
                    <TabsContent value="audit">
                        <AuditLogTable logs={audit} />
                    </TabsContent>
                )}
            </Tabs>
        </div>
    )
}

export const metadata = { title: "Admin" }
