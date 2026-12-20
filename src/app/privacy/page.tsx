import type { Metadata } from "next"
import Link from "next/link"
import { CONTACT_EMAIL, StaticPageShell, SUPPORT_URL } from "@/components/static-page-shell"

export const metadata: Metadata = {
    title: "Privacy Policy | VocabTracker",
    description: "What VocabTracker stores, why, and how to delete it.",
}

export default function PrivacyPage() {
    return (
        <StaticPageShell>
            <article className="prose-sm max-w-none space-y-5 text-slate-700 dark:text-slate-300 [&_h2]:mt-8 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-slate-900 dark:[&_h2]:text-white [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5">
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Privacy Policy</h1>
                <p className="text-sm text-slate-500">Last updated: 20 December 2026</p>
                <p>
                    VocabTracker helps you learn English vocabulary and prepare for IELTS. This page explains what we store, why, and how you can remove it.
                    We follow the principles of Indonesia&apos;s Personal Data Protection Law (UU No. 27 Tahun 2022).
                </p>

                <h2>What we store</h2>
                <ul>
                    <li><strong>Account:</strong> your email address, and your name and photo if you sign in with Google. Managed by Firebase Authentication (Google).</li>
                    <li><strong>Study data:</strong> the words you save, review history, practice scores, study plan and profile settings. Stored in Google Cloud Firestore and only readable by your own account.</li>
                    <li><strong>On your device:</strong> preferences such as language and theme, and a local copy of your study data, in your browser&apos;s storage.</li>
                </ul>

                <h2>AI features</h2>
                <p>
                    When you ask for word details, a writing check or a speaking check, the text or audio you submit is sent to Google&apos;s Gemini API to generate feedback.
                    We do not use your essays or recordings for anything else. Band estimates are AI guesses, not official IELTS scores.
                </p>

                <h2>Email reminders</h2>
                <p>If you ask for a study reminder by email, your email address is sent to our email provider (Resend) to deliver it.</p>

                <h2>What we don&apos;t do</h2>
                <ul>
                    <li>We don&apos;t sell your data.</li>
                    <li>We don&apos;t show ads.</li>
                    <li>We only share data with the services listed above, which we need to run the app.</li>
                </ul>

                <h2>Your rights and deleting your data</h2>
                <p>
                    You can delete your account and your study data at any time from{" "}
                    <Link href="/dashboard/settings/account" className="underline">Settings → Account &amp; Profile</Link>.
                    You can also ask us to access, correct or delete your data
                    {CONTACT_EMAIL ? <> by emailing <a className="underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></> : <> through our <a className="underline" href={SUPPORT_URL}>support page</a></>}.
                </p>

                <h2>Hosting and security</h2>
                <p>
                    The site is served by Cloudflare over HTTPS. Access to your stored data is limited to your signed-in account by database security rules.
                </p>

                <h2>Changes</h2>
                <p>If this policy changes in a way that matters, we will update the date above and tell you in the app.</p>
            </article>
        </StaticPageShell>
    )
}
