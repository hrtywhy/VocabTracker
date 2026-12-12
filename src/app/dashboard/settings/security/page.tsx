"use client"

import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useState } from "react"
import { updatePassword, EmailAuthProvider, reauthenticateWithCredential, signOut } from "firebase/auth"
import { auth } from "@/lib/firebase"
import { useAuth } from "@/context/AuthContext"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { LogOut } from "lucide-react"

export default function SecuritySettingsPage() {
    const { user } = useAuth();
    const router = useRouter();

    // Password state
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogout = async () => {
        await signOut(auth);
        router.push("/login");
    };

    const handleUpdatePassword = async () => {
        if (!user || !user.email) return;
        if (newPassword !== confirmPassword) {
            toast.error("New passwords do not match.");
            return;
        }

        if (newPassword.length < 6) {
            toast.error("Password should be at least 6 characters.");
            return;
        }

        setLoading(true);
        try {
            // Re-authenticate user
            const credential = EmailAuthProvider.credential(user.email, currentPassword);
            await reauthenticateWithCredential(user, credential);

            // Update password
            await updatePassword(user, newPassword);

            toast.success("Your password has been updated securely.");

            // Allow user to reset logic
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
        } catch (error: unknown) {
            console.error("Password Update Error:", error);
            // Handle specific errors like wrong password
            const errorMessage = (error as { code?: string; message?: string }).code === 'auth/invalid-credential'
                ? "Incorrect current password."
                : (error as { message?: string }).message || "Failed to update password.";

            toast.error(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const displayName = user?.displayName || user?.email?.split("@")[0] || "User";
    const email = user?.email || "user@example.com";

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-medium">Security</h3>
                <p className="text-sm text-muted-foreground">
                    Manage your account security and authentication preferences.
                </p>
            </div>
            <Separator />

            <div className="grid gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Account</CardTitle>
                        <CardDescription>
                            Your signed-in account and session.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3">
                            <Avatar className="h-10 w-10 rounded-lg">
                                <AvatarImage src="https://github.com/shadcn.png" alt={displayName} />
                                <AvatarFallback className="rounded-lg">{displayName.slice(0, 2).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <div className="space-y-0.5">
                                <p className="text-sm font-medium leading-none">{displayName}</p>
                                <p className="text-xs text-muted-foreground">{email}</p>
                            </div>
                        </div>
                        <Button variant="outline" onClick={handleLogout} className="w-full sm:w-auto">
                            <LogOut className="mr-2 h-4 w-4" />
                            Log out
                        </Button>
                    </CardContent>
                </Card>

                {/* Account Password */}
                <Card>
                    <CardHeader>
                        <CardTitle>Password</CardTitle>
                        <CardDescription>
                            Change your password to keep your account secure.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid gap-2">
                            <Label htmlFor="current">Current Password</Label>
                            <Input
                                id="current"
                                type="password"
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="new">New Password</Label>
                            <Input
                                id="new"
                                type="password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="confirm">Confirm Password</Label>
                            <Input
                                id="confirm"
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                            />
                        </div>
                        <Button
                            className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700"
                            onClick={handleUpdatePassword}
                            disabled={loading}
                        >
                            {loading ? "Updating..." : "Update Password"}
                        </Button>
                    </CardContent>
                </Card>

                {/* 2-Factor Auth */}
                <Card>
                    <CardHeader>
                        <CardTitle>Two-Factor Authentication</CardTitle>
                        <CardDescription>
                            Add an extra layer of security to your account.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex items-center justify-between space-x-2">
                        <div className="space-y-0.5">
                            <Label className="text-base">Two-factor authentication</Label>
                            <CardDescription>
                                Secure your account with 2FA.
                            </CardDescription>
                        </div>
                        <Switch />
                    </CardContent>
                </Card>

                {/* Device Sessions */}
                <Card>
                    <CardHeader>
                        <CardTitle>Sessions</CardTitle>
                        <CardDescription>
                            Manage your active sessions on other devices.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center justify-between space-x-4">
                            <div className="space-y-1">
                                <p className="text-sm font-medium leading-none">Windows 11 - Chrome</p>
                                <p className="text-xs text-muted-foreground">Jakarta, Indonesia • Active now</p>
                            </div>
                            <Button variant="outline" size="sm" className="text-red-500 hover:text-red-600 hover:bg-red-50 border-red-200">
                                Revoke
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
