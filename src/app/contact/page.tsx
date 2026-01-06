"use client"
import { useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Mail, MessageSquare, Send } from "lucide-react";

export default function ContactPage() {
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // Simulate form submission
        setTimeout(() => {
            setSubmitted(true);
        }, 1000);
    };

    return (
        <div className="min-h-screen bg-[#f0f4f8] font-sans selection:bg-indigo-200">
            {/* Navigation */}
            <nav className="fixed w-full z-50 bg-[#f0f4f8]/80 backdrop-blur-md border-b border-indigo-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Link href="/" className="flex items-center gap-2">
                            <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-200">
                                <MessageSquare className="h-6 w-6" />
                            </div>
                            <span className="text-xl font-extrabold text-slate-800 tracking-tight">VocabTracker</span>
                        </Link>
                    </div>
                    <div className="hidden md:flex gap-8 text-sm font-semibold text-slate-600">
                        <Link href="/" className="hover:text-indigo-600 transition-colors">Home</Link>
                        <Link href="/#features" className="hover:text-indigo-600 transition-colors">Features</Link>
                        <Link href="/#testimonials" className="hover:text-indigo-600 transition-colors">Stories</Link>
                        <Link href="/contact" className="text-indigo-600 font-bold">Contact</Link>
                    </div>
                    <div className="flex gap-4">
                        <Link href="/login">
                            <Button className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full px-6 font-bold shadow-lg shadow-indigo-300 transition-all hover:scale-105 active:scale-95">
                                Get Started
                            </Button>
                        </Link>
                    </div>
                </div>
            </nav>
            <div className="pt-32 pb-20 px-4">
                <div className="max-w-xl mx-auto space-y-8 animate-in slide-in-from-bottom duration-700">
                    <div className="text-center space-y-4">
                        <div className="inline-flex items-center gap-2 bg-indigo-100 text-indigo-700 px-4 py-2 rounded-full text-sm font-bold shadow-sm">
                            <MessageSquare className="h-4 w-4 fill-current" />
                            <span>Get in Touch</span>
                        </div>
                        <h1 className="text-4xl md:text-5xl font-black text-slate-800">Contact Us</h1>
                        <p className="text-lg text-slate-600">
                            Have questions or feedback? We'd love to hear from you.
                        </p>
                    </div>

                    <Card className="border-slate-200 shadow-xl bg-white/80 backdrop-blur-sm">
                        <CardHeader>
                            <CardTitle>Send a Message</CardTitle>
                            <CardDescription>Fill out the form below and we'll get back to you shortly.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {submitted ? (
                                <div className="text-center py-12 space-y-4 animate-in fade-in zoom-in">
                                    <div className="h-16 w-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600">
                                        <Send className="h-8 w-8" />
                                    </div>
                                    <h3 className="text-2xl font-bold text-slate-800">Message Sent!</h3>
                                    <p className="text-slate-500">Thank you for reaching out. We'll be in touch soon.</p>
                                    <Button variant="outline" onClick={() => setSubmitted(false)}>Send Another</Button>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Name</Label>
                                        <Input id="name" placeholder="Your name" required />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="email">Email</Label>
                                        <Input id="email" type="email" placeholder="you@example.com" required />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="message">Message</Label>
                                        <Textarea id="message" placeholder="How can we help you?" rows={5} required />
                                    </div>
                                    <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 font-bold h-12">
                                        Send Message <Send className="ml-2 h-4 w-4" />
                                    </Button>
                                </form>
                            )}
                        </CardContent>
                    </Card>

                    <div className="text-center">
                        <p className="text-slate-500 font-medium flex items-center justify-center gap-2">
                            <Mail className="h-4 w-4" /> support@vocabtracker.com
                        </p>
                    </div>
                </div>
            </div>

            <footer className="py-12 text-center text-slate-500 font-medium text-sm">
                <p>© 2026 VocabTracker. Built with ❤️ for learners.</p>
            </footer>
        </div>
    );
}
