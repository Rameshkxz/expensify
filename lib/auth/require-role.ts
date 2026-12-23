// Role guards. Server-side only: import from Server Components and Server
// Actions, never from client components.
import { redirect } from "next/navigation"
import requireUser from "@/lib/auth/getCurrentUser"
import { hasRole, type Role } from "@/lib/auth/roles"

/**
 * For pages/layouts: returns the user, or silently redirects to /dashboard
 * when they lack the role (so the admin area isn't advertised).
 */
export async function requireRole(minimum: Role) {
    const user = await requireUser()
    if (!hasRole(user.role, minimum)) redirect("/dashboard")
    return user
}

/**
 * For admin server actions: returns the user, or — when the role was revoked
 * while their admin page was still open — sends them back to /dashboard/admin,
 * which re-renders with their current role (or redirects a non-admin on to
 * /dashboard), so the stale screen doesn't linger. Call it outside any `try`:
 * redirect() works by throwing.
 */
export async function authorizeRole(minimum: Role) {
    const user = await requireUser()
    if (!hasRole(user.role, minimum)) redirect("/dashboard/admin")
    return user
}
