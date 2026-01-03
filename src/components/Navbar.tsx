"use client"
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { BookOpen, Plus, Activity } from "lucide-react";

export function Navbar() {
    const { user, loading } = useAuth();
    const router = useRouter();

    const handleLogout = async () => {
        await signOut(auth);
        router.push("/login");
    };

    if (loading) return null;

    return (
        <nav className="border-b bg-white/80 backdrop-blur-md sticky top-0 z-50 shadow-sm">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                <Link href="/" className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                    <BookOpen className="h-6 w-6 text-indigo-600" />
                    VocabTracker
                </Link>
                {user ? (
                    <div className="flex items-center gap-2 md:gap-4">
                        <Link href="/practice">
                            <Button variant="default" className="bg-indigo-600 hover:bg-indigo-700 shadow-md px-3 md:px-4">
                                <Activity className="md:mr-2 h-4 w-4" /> <span className="hidden md:inline">Practice</span>
                            </Button>
                        </Link>
                        <Link href="/vocab/add">
                            <Button variant="ghost" className="text-slate-600 px-3 md:px-4">
                                <Plus className="md:mr-2 h-4 w-4" /> <span className="hidden md:inline">Add Word</span>
                            </Button>
                        </Link>
                        <Button variant="outline" onClick={handleLogout} className="border-slate-200 px-3 md:px-4">
                            <span className="hidden md:inline">Logout</span>
                            <span className="md:hidden">Log out</span>
                        </Button>
                    </div>
                ) : (
                    <Link href="/login"><Button>Login</Button></Link>
                )}
            </div>
        </nav>
    );
}
