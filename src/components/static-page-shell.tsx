import Image from "next/image"
import Link from "next/link"

/** Simple shell for public text pages: Terms, Privacy, Contact, 404. */
export function StaticPageShell({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen bg-[#fbfaf7] text-slate-900 dark:bg-slate-950 dark:text-slate-100">
            <header className="border-b border-slate-200/70 dark:border-slate-800">
                <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4 sm:px-6">
                    <Link href="/" className="flex items-center gap-2 font-bold">
                        <Image src="/logo-transparent.png" alt="" width={32} height={32} className="size-8 rounded-lg" />
                        VocabTracker
                    </Link>
                    <nav className="flex gap-4 text-sm font-semibold">
                        <Link href="/login" className="hover:text-indigo-700 dark:hover:text-indigo-300">Log in</Link>
                        <Link href="/signup" className="text-indigo-700 hover:underline dark:text-indigo-300">Sign up</Link>
                    </nav>
                </div>
            </header>
            <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">{children}</main>
            <footer className="border-t border-slate-200 py-6 text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <nav aria-label="Footer" className="mx-auto flex max-w-3xl gap-4 px-4 sm:px-6">
                    <Link href="/">Home</Link>
                    <Link href="/terms">Terms</Link>
                    <Link href="/privacy">Privacy</Link>
                    <Link href="/contact">Contact</Link>
                </nav>
            </footer>
        </div>
    )
}

export const SUPPORT_URL = "https://github.com/hrtywhy/VocabTracker/issues"
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || ""
