import type { Metadata } from "next"
import { Github, Mail } from "lucide-react"
import { CONTACT_EMAIL, StaticPageShell, SUPPORT_URL } from "@/components/static-page-shell"

export const metadata: Metadata = {
    title: "Contact | VocabTracker",
    description: "Questions, bugs or ideas for VocabTracker.",
}

// The old page had a form that only pretended to send. This page points to
// channels that actually reach the maintainer.
export default function ContactPage() {
    return (
        <StaticPageShell>
            <h1 className="text-3xl font-extrabold tracking-tight">Contact</h1>
            <p className="mt-3 text-slate-600 dark:text-slate-300">
                Questions, a bug, or an idea for VocabTracker? Here is how to reach us.
            </p>
            <div className="mt-8 grid gap-4">
                {CONTACT_EMAIL && (
                    <a href={`mailto:${CONTACT_EMAIL}`} className="flex items-start gap-3 rounded-2xl border bg-white p-5 hover:border-indigo-300 dark:bg-slate-900">
                        <Mail className="mt-0.5 size-5 text-indigo-600" aria-hidden />
                        <span>
                            <span className="block font-semibold">Email</span>
                            <span className="text-sm text-slate-600 dark:text-slate-300">{CONTACT_EMAIL}</span>
                        </span>
                    </a>
                )}
                <a href={SUPPORT_URL} target="_blank" rel="noopener noreferrer" className="flex items-start gap-3 rounded-2xl border bg-white p-5 hover:border-indigo-300 dark:bg-slate-900">
                    <Github className="mt-0.5 size-5 text-indigo-600" aria-hidden />
                    <span>
                        <span className="block font-semibold">Report a bug or suggest a feature</span>
                        <span className="text-sm text-slate-600 dark:text-slate-300">Open an issue on GitHub. Please don&apos;t include passwords or personal details.</span>
                    </span>
                </a>
            </div>
        </StaticPageShell>
    )
}
