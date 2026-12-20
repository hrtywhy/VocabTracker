import type { Metadata } from "next"
import { AuthShell } from "@/components/auth-shell"

export const metadata: Metadata = {
    title: "Create a free account | VocabTracker",
    description: "Sign up free to save English words, review them daily and practise for IELTS.",
}

export default function SignupPage() {
    return <AuthShell mode="signup" />
}
