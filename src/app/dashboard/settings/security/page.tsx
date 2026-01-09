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

export default function SecuritySettingsPage() {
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
                            <Input id="current" type="password" />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="new">New Password</Label>
                            <Input id="new" type="password" />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="confirm">Confirm Password</Label>
                            <Input id="confirm" type="password" />
                        </div>
                        <Button className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700">Update Password</Button>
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
