"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Loader2, MailCheck } from "lucide-react"
import {
    createUserWithEmailAndPassword,
    GoogleAuthProvider,
    sendEmailVerification,
    sendPasswordResetEmail,
    signInWithEmailAndPassword,
    signInWithPopup,
} from "firebase/auth"

import { cn } from "@/lib/utils"
import { auth } from "@/lib/firebase"
import { useAuth } from "@/context/AuthContext"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export type AuthMode = "login" | "signup" | "reset"

const COPY: Record<AuthMode, { title: string; description: string; submit: string; google: string }> = {
    login: {
        title: "Log in",
        description: "Welcome back. Log in to continue studying.",
        submit: "Log in",
        google: "Continue with Google",
    },
    signup: {
        title: "Create your account",
        description: "Free to start. Save words, review daily and practise for IELTS.",
        submit: "Create account",
        google: "Sign up with Google",
    },
    reset: {
        title: "Reset your password",
        description: "Enter your email and we'll send you a link to set a new password.",
        submit: "Send reset link",
        google: "",
    },
}

/** Firebase error codes → short, friendly messages. Never echo raw SDK text. */
function friendlyError(err: unknown): string {
    const code = (err as { code?: string })?.code ?? ""
    switch (code) {
        case "auth/invalid-email":
            return "That email address doesn't look right."
        case "auth/invalid-credential":
        case "auth/wrong-password":
        case "auth/user-not-found":
            return "Email or password is incorrect."
        case "auth/email-already-in-use":
            return "An account with this email already exists. Try logging in."
        case "auth/weak-password":
            return "Use at least 8 characters for your password."
        case "auth/user-disabled":
            return "This account has been banned. Contact support if you think this is a mistake."
        case "auth/too-many-requests":
            return "Too many attempts. Please wait a few minutes and try again."
        case "auth/popup-closed-by-user":
        case "auth/cancelled-popup-request":
            return ""
        case "auth/popup-blocked":
            return "Your browser blocked the Google window. Allow pop-ups and try again."
        case "auth/unauthorized-domain":
        case "auth/operation-not-allowed":
            return "Google sign-in isn't switched on for this site yet. Please use email for now."
        case "auth/account-exists-with-different-credential":
            return "This email already has an account. Log in with email and password."
        case "auth/network-request-failed":
            return "No connection. Check your internet and try again."
        default:
            return "Something went wrong. Please try again."
    }
}

/** Only allow redirects back into the app, never to another site. */
function safeNext(raw: string | null): string {
    if (!raw) return "/dashboard"
    if (!raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) return "/dashboard"
    return raw
}

export function LoginForm({
    mode = "login",
    className,
    ...props
}: React.ComponentPropsWithoutRef<"div"> & { mode?: AuthMode }) {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [notice, setNotice] = useState("")
    const [loading, setLoading] = useState(false)
    const router = useRouter()
    const searchParams = useSearchParams()
    const next = safeNext(searchParams.get("next"))
    const { user, loading: authLoading } = useAuth()
    const copy = COPY[mode]

    // Already signed in → straight to the app (not on the reset page).
    useEffect(() => {
        if (mode !== "reset" && !authLoading && user) router.replace(next)
    }, [mode, authLoading, user, next, router])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError("")
        setNotice("")
        if (mode === "signup" && password.length < 8) {
            setError("Use at least 8 characters for your password.")
            return
        }
        setLoading(true)
        try {
            if (mode === "login") {
                await signInWithEmailAndPassword(auth, email.trim(), password)
                router.push(next)
            } else if (mode === "signup") {
                const cred = await createUserWithEmailAndPassword(auth, email.trim(), password)
                await sendEmailVerification(cred.user).catch(() => undefined)
                try { localStorage.setItem(`vt_verify_once_${cred.user.uid}`, "1") } catch {}
                router.push(`/dashboard?welcome=1`)
            } else {
                await sendPasswordResetEmail(auth, email.trim()).catch((err) => {
                    // Don't reveal whether an account exists for this email.
                    const code = (err as { code?: string })?.code ?? ""
                    if (code !== "auth/user-not-found") throw err
                })
                setNotice("If an account exists for that email, a reset link is on its way. Check your inbox and spam folder.")
            }
        } catch (err: unknown) {
            setError(friendlyError(err))
        } finally {
            setLoading(false)
        }
    }

    const handleGoogle = async () => {
        setError("")
        setLoading(true)
        try {
            const provider = new GoogleAuthProvider()
            provider.setCustomParameters({ prompt: "select_account" })
            await signInWithPopup(auth, provider)
            router.push(next)
        } catch (err: unknown) {
            setError(friendlyError(err))
        } finally {
            setLoading(false)
        }
    }

    const nextQuery = next !== "/dashboard" ? `?next=${encodeURIComponent(next)}` : ""

    return (
        <div className={cn("flex flex-col gap-6", className)} {...props}>
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl">{copy.title}</CardTitle>
                    <CardDescription>{copy.description}</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-6">
                        {mode !== "reset" && (
                            <>
                                <Button type="button" variant="outline" className="w-full" onClick={handleGoogle} disabled={loading}>
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="mr-2 h-4 w-4" aria-hidden>
                                        <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z" fill="currentColor" />
                                    </svg>
                                    {copy.google}
                                </Button>
                                <div className="relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t after:border-border">
                                    <span className="relative z-10 bg-card px-2 text-muted-foreground">or use email</span>
                                </div>
                            </>
                        )}
                        <form onSubmit={handleSubmit} noValidate={false}>
                            <div className="flex flex-col gap-5">
                                <div className="grid gap-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        autoComplete="email"
                                        placeholder="you@example.com"
                                        required
                                        maxLength={254}
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                    />
                                </div>
                                {mode !== "reset" && (
                                    <div className="grid gap-2">
                                        <div className="flex items-center">
                                            <Label htmlFor="password">Password</Label>
                                            {mode === "login" && (
                                                <Link href="/forgot-password" className="ml-auto inline-block text-sm underline-offset-4 hover:underline">
                                                    Forgot your password?
                                                </Link>
                                            )}
                                        </div>
                                        <Input
                                            id="password"
                                            type="password"
                                            autoComplete={mode === "signup" ? "new-password" : "current-password"}
                                            required
                                            minLength={mode === "signup" ? 8 : undefined}
                                            maxLength={128}
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                        />
                                        {mode === "signup" && <p className="text-xs text-muted-foreground">At least 8 characters.</p>}
                                    </div>
                                )}
                                {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
                                {notice && (
                                    <p role="status" className="flex gap-2 rounded-md bg-emerald-50 p-3 text-sm text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
                                        <MailCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
                                        {notice}
                                    </p>
                                )}
                                <Button type="submit" className="w-full" disabled={loading}>
                                    {loading ? <Loader2 className="animate-spin" aria-label="Working" /> : copy.submit}
                                </Button>
                            </div>
                            <div className="mt-4 text-center text-sm">
                                {mode === "login" && (
                                    <>Don&apos;t have an account?{" "}
                                        <Link href={`/signup${nextQuery}`} className="underline underline-offset-4">Sign up</Link></>
                                )}
                                {mode === "signup" && (
                                    <>Already have an account?{" "}
                                        <Link href={`/login${nextQuery}`} className="underline underline-offset-4">Log in</Link></>
                                )}
                                {mode === "reset" && (
                                    <>Remembered it?{" "}
                                        <Link href="/login" className="underline underline-offset-4">Back to log in</Link></>
                                )}
                            </div>
                        </form>
                    </div>
                </CardContent>
            </Card>
            {mode !== "reset" && (
                <p className="text-balance text-center text-xs text-muted-foreground [&_a]:underline [&_a]:underline-offset-4 [&_a]:hover:text-primary">
                    By continuing, you agree to our <Link href="/terms">Terms of Service</Link> and{" "}
                    <Link href="/privacy">Privacy Policy</Link>.
                </p>
            )}
        </div>
    )
}
