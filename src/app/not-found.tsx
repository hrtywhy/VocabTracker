import Image from "next/image"
import Link from "next/link"
import type { Metadata } from "next"

export const metadata: Metadata = {
    title: "Page not found | VocabTracker",
    robots: { index: false },
}

export default function NotFound() {
    return (
        <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-[#fbfaf7] p-6 text-center dark:bg-slate-950">
            <Image src="/logo-transparent.png" alt="" width={96} height={96} className="size-24" priority />
            <div className="space-y-2">
                <p className="text-sm font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">404</p>
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">This page wandered off</h1>
                <p className="max-w-sm text-slate-600 dark:text-slate-300">The link may be old or mistyped. Your words are safe.</p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
                <Link href="/" className="inline-flex h-10 items-center rounded-full border border-slate-300 px-5 font-semibold hover:bg-white dark:border-slate-700 dark:hover:bg-slate-900">Home</Link>
                <Link href="/dashboard" className="inline-flex h-10 items-center rounded-full bg-indigo-600 px-5 font-semibold text-white hover:bg-indigo-700">Go to dashboard</Link>
            </div>
        </div>
    )
}
