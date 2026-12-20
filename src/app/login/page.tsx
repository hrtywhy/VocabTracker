import type { Metadata } from "next"
import { AuthShell } from "@/components/auth-shell"

export const metadata: Metadata = {
    title: "Log in | VocabTracker",
    description: "Log in to VocabTracker to review your words and practise for IELTS.",
}

export default function LoginPage() {
    return <AuthShell mode="login" />
}
