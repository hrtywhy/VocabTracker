import type { Metadata } from "next"
import { CONTACT_EMAIL, StaticPageShell, SUPPORT_URL } from "@/components/static-page-shell"

export const metadata: Metadata = {
    title: "Terms of Service | VocabTracker",
    description: "The rules for using VocabTracker.",
}

export default function TermsPage() {
    return (
        <StaticPageShell>
            <article className="max-w-none space-y-5 text-slate-700 dark:text-slate-300 [&_h2]:mt-8 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-slate-900 dark:[&_h2]:text-white [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5">
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Terms of Service</h1>
                <p className="text-sm text-slate-500">Last updated: 20 December 2026</p>
                <p>By creating an account or using VocabTracker, you agree to these terms.</p>

                <h2>The service</h2>
                <p>
                    VocabTracker is a study tool for English vocabulary and IELTS practice. It is free to start. We may add, change or remove features, and we may offer paid plans in the future; we will tell you before anything you use starts to cost money.
                </p>

                <h2>Not affiliated with IELTS</h2>
                <p>
                    VocabTracker is independent. It is not connected to or endorsed by IELTS, the British Council, IDP or Cambridge University Press &amp; Assessment.
                    Band estimates from our AI are practice guidance only, not official scores.
                </p>

                <h2>Your account</h2>
                <ul>
                    <li>Keep your password private. You are responsible for activity on your account.</li>
                    <li>One person per account.</li>
                    <li>You can delete your account at any time in Settings.</li>
                </ul>

                <h2>Fair use</h2>
                <ul>
                    <li>AI features have usage limits per account so the service stays available to everyone.</li>
                    <li>Don&apos;t try to break, overload, scrape or get around the security of the service.</li>
                    <li>Don&apos;t upload content that is illegal, or that you don&apos;t have the right to share.</li>
                </ul>

                <h2>Your content</h2>
                <p>Words, notes, essays and recordings you add stay yours. You let us store and process them only to run the features you use.</p>

                <h2>External links</h2>
                <p>The Resources list links to other websites. We don&apos;t control them and aren&apos;t responsible for their content.</p>

                <h2>No guarantee</h2>
                <p>
                    We work to keep VocabTracker accurate and available, but it is provided &quot;as is&quot;. We can&apos;t promise any particular test result, and we aren&apos;t liable for losses from using the service, as far as the law allows.
                </p>

                <h2>Contact</h2>
                <p>
                    Questions about these terms:{" "}
                    {CONTACT_EMAIL ? <a className="underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> : <a className="underline" href={SUPPORT_URL}>our support page</a>}.
                </p>
            </article>
        </StaticPageShell>
    )
}
