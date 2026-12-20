import type { Metadata } from "next"
import { AuthShell } from "@/components/auth-shell"

export const metadata: Metadata = {
    title: "Reset your password | VocabTracker",
    robots: { index: false },
}

export default function ForgotPasswordPage() {
    return <AuthShell mode="reset" />
}
