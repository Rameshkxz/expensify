// Sign-in on our own domain, not Clerk's hosted page: the session cookie is
// set first-party, so an installed (home-screen) app keeps it across launches.
import { SignIn } from "@clerk/nextjs"

export default function SignInPage() {
    return (
        <div className="flex justify-center px-4 py-12">
            <SignIn />
        </div>
    )
}

export const metadata = { title: "Sign in" }
