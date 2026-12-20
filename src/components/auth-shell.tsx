import Image from "next/image"
import Link from "next/link"
import { Suspense } from "react"
import { LoginForm, type AuthMode } from "@/components/login-form"

export function AuthShell({ mode }: { mode: AuthMode }) {
    return (
        <div className="bg-muted flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
            <div className="flex w-full max-w-sm flex-col gap-6">
                <Link href="/" className="flex items-center gap-2 self-center font-semibold">
                    <Image src="/logo-transparent.png" alt="" width={32} height={32} className="size-8 rounded-lg" priority />
                    VocabTracker
                </Link>
                <Suspense fallback={<div className="h-96 rounded-xl border bg-card" aria-hidden />}>
                    <LoginForm mode={mode} />
                </Suspense>
            </div>
        </div>
    )
}
