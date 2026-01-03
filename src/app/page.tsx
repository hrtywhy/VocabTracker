import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, BookOpen, CheckCircle, GraduationCap, Star, Zap } from "lucide-react";

export default function LandingPage() {
    return (
        <div className="min-h-screen bg-[#f0f4f8] font-sans selection:bg-indigo-200">
            {/* Navigation */}
            <nav className="fixed w-full z-50 bg-[#f0f4f8]/80 backdrop-blur-md border-b border-indigo-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-200">
                            <GraduationCap className="h-6 w-6" />
                        </div>
                        <span className="text-xl font-extrabold text-slate-800 tracking-tight">VocabTracker</span>
                    </div>
                    <div className="hidden md:flex gap-8 text-sm font-semibold text-slate-600">
                        <Link href="#features" className="hover:text-indigo-600 transition-colors">Features</Link>
                        <Link href="#testimonials" className="hover:text-indigo-600 transition-colors">Stories</Link>
                        <Link href="#pricing" className="hover:text-indigo-600 transition-colors">Pricing</Link>
                    </div>
                    <div className="flex gap-4">
                        <Link href="/login">
                            <Button variant="ghost" className="text-slate-600 hover:text-indigo-600 font-bold">Log In</Button>
                        </Link>
                        <Link href="/login">
                            <Button className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full px-6 font-bold shadow-lg shadow-indigo-300 transition-all hover:scale-105 active:scale-95">
                                Get Started
                            </Button>
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="pt-32 pb-20 px-4">
                <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center">
                    <div className="space-y-8 animate-in slide-in-from-left duration-700">
                        <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-800 px-4 py-2 rounded-full text-sm font-bold shadow-sm">
                            <Zap className="h-4 w-4 fill-current" />
                            <span>AI-Powered Learning Revolution</span>
                        </div>
                        <h1 className="text-5xl md:text-7xl font-black text-slate-800 leading-tight">
                            Master Words <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">Faster & Fun.</span>
                        </h1>
                        <p className="text-xl text-slate-600 leading-relaxed max-w-lg">
                            Forget boring lists. Level up your vocabulary with smart SRS, AI-generated examples, and beautiful interactive flashcards.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4">
                            <Link href="/login">
                                <Button className="h-14 px-8 text-lg rounded-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-xl shadow-indigo-200 w-full sm:w-auto transition-transform hover:-translate-y-1">
                                    Start Learning Now <ArrowRight className="ml-2 h-5 w-5" />
                                </Button>
                            </Link>
                            <Link href="#demo">
                                <Button variant="outline" className="h-14 px-8 text-lg rounded-full border-2 border-slate-200 text-slate-600 hover:bg-slate-50 w-full sm:w-auto">
                                    View Demo
                                </Button>
                            </Link>
                        </div>
                        <div className="flex items-center gap-4 text-sm font-sembold text-slate-500">
                            <div className="flex -space-x-2">
                                {[1, 2, 3, 4].map(i => (
                                    <div key={i} className="h-10 w-10 rounded-full border-2 border-white bg-slate-200"></div>
                                ))}
                            </div>
                            <p>Join <strong>1,000+</strong> students mastering IELTS.</p>
                        </div>
                    </div>

                    {/* Claymorphism Card & Visuals */}
                    <div className="relative animate-in slide-in-from-right duration-700 delay-100">
                        <div className="absolute -top-10 -right-10 h-64 w-64 bg-purple-200 rounded-full blur-3xl opacity-50 animate-pulse"></div>
                        <div className="absolute -bottom-10 -left-10 h-64 w-64 bg-cyan-200 rounded-full blur-3xl opacity-50 animate-pulse delay-75"></div>

                        <div className="relative bg-[#f0f4f8] p-8 rounded-[3rem] shadow-[20px_20px_60px_#d1d9e6,-20px_-20px_60px_#ffffff] border border-white/50">
                            <div className="space-y-6">
                                {/* Simulated App UI */}
                                <div className="bg-white rounded-3xl p-6 shadow-[inset_4px_4px_10px_#d1d9e6,inset_-4px_-4px_10px_#ffffff]">
                                    <div className="flex justify-between items-center mb-6">
                                        <div className="h-3 w-20 bg-slate-200 rounded-full"></div>
                                        <div className="h-8 w-8 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600">
                                            <BookOpen className="h-4 w-4" />
                                        </div>
                                    </div>
                                    <div className="space-y-4 text-center py-8">
                                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Word of the Day</span>
                                        <h3 className="text-4xl font-black text-slate-800">Serendipity</h3>
                                        <div className="flex justify-center gap-2">
                                            <span className="bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full text-xs font-bold">Noun</span>
                                            <span className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full text-xs font-bold">C2</span>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3 mt-6">
                                        <div className="h-12 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-400 font-bold text-sm cursor-pointer hover:bg-rose-100 transition-colors">Forgot</div>
                                        <div className="h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-500 font-bold text-sm cursor-pointer hover:bg-emerald-100 transition-colors">Easy</div>
                                    </div>
                                </div>
                                {/* Floating Badge */}
                                <div className="absolute -right-6 top-20 bg-white p-4 rounded-2xl shadow-xl flex items-center gap-3 animate-bounce">
                                    <div className="bg-orange-100 p-2 rounded-lg text-orange-500">
                                        <Star className="h-5 w-5 fill-current" />
                                    </div>
                                    <div>
                                        <div className="text-xs text-slate-500 font-bold">Streak</div>
                                        <div className="text-lg font-black text-slate-800">12 Days 🔥</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Course/Paths Preview */}
            <section id="features" className="py-20">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="text-center mb-16">
                        <span className="text-indigo-600 font-bold tracking-wider uppercase text-sm">Learning Paths</span>
                        <h2 className="text-3xl md:text-5xl font-black text-slate-800 mt-2 mb-4">Choose Your Mastery</h2>
                        <p className="text-slate-500 max-w-2xl mx-auto text-lg">Whether you're preparing for IELTS or just expanding your lexicon, we have tailored sets for you.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            { title: "IELTS Academic", count: "2,500+ Words", color: "bg-rose-100", text: "text-rose-600", icon: "🎓" },
                            { title: "Business Elite", count: "1,200+ Words", color: "bg-blue-100", text: "text-blue-600", icon: "💼" },
                            { title: "Daily Conversation", count: "800+ Words", color: "bg-emerald-100", text: "text-emerald-600", icon: "🗣️" }
                        ].map((item, i) => (
                            <div key={i} className="group bg-[#f0f4f8] rounded-[2rem] p-8 shadow-[10px_10px_30px_#d1d9e6,-10px_-10px_30px_#ffffff] hover:scale-[1.02] transition-transform duration-300 cursor-pointer">
                                <div className={`h-16 w-16 ${item.color} rounded-2xl flex items-center justify-center text-3xl shadow-inner mb-6`}>
                                    {item.icon}
                                </div>
                                <h3 className="text-2xl font-bold text-slate-800 mb-2">{item.title}</h3>
                                <p className="text-slate-500 font-medium mb-6">{item.count}</p>
                                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                                    <div className={`h-full w-0 group-hover:w-2/3 transition-all duration-1000 ${item.text.replace('text', 'bg')}`}></div>
                                </div>
                                <div className="mt-4 flex justify-between items-center text-sm font-bold text-slate-400">
                                    <span>Progress</span>
                                    <span className={`group-hover:${item.text} transition-colors`}>0%</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Testimonials */}
            <section id="testimonials" className="py-20 bg-white/50 backdrop-blur-3xl">
                <div className="max-w-7xl mx-auto px-4">
                    <h2 className="text-3xl md:text-5xl font-black text-slate-800 text-center mb-16">Community Love 💖</h2>
                    <div className="grid md:grid-cols-2 gap-8">
                        {[
                            { name: "Sarah K.", role: "IELTS Student", text: "The AI auto-fill is magic! I generated flashcards for 50 words in minutes. The batik patterns are a lovely touch.", score: 5 },
                            { name: "Budi Santoso", role: "Professional", text: "Finally, an app that focuses on active recall. My vocabulary has exploded since I started using the practice mode.", score: 5 }
                        ].map((review, i) => (
                            <div key={i} className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100">
                                <div className="flex gap-1 mb-4">
                                    {[...Array(review.score)].map((_, j) => (
                                        <Star key={j} className="h-5 w-5 fill-amber-400 text-amber-400" />
                                    ))}
                                </div>
                                <p className="text-lg text-slate-700 italic mb-6">"{review.text}"</p>
                                <div className="flex items-center gap-4">
                                    <div className="h-12 w-12 bg-slate-200 rounded-full"></div>
                                    <div>
                                        <div className="font-bold text-slate-900">{review.name}</div>
                                        <div className="text-sm text-slate-500">{review.role}</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 px-4">
                <div className="max-w-5xl mx-auto bg-indigo-600 rounded-[3rem] p-12 md:p-20 text-center shadow-2xl shadow-indigo-300 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[url('/images/batik-pattern.png')] bg-cover"></div>
                    <div className="relative z-10">
                        <h2 className="text-4xl md:text-6xl font-black text-white mb-8">Ready to Expand Your World?</h2>
                        <p className="text-indigo-100 text-xl mb-10 max-w-2xl mx-auto">Join thousands of learners tracking their path to fluency. It's free to start.</p>
                        <Link href="/login">
                            <Button className="h-16 px-10 text-xl rounded-full bg-white text-indigo-600 hover:bg-indigo-50 font-bold shadow-lg hover:scale-105 transition-transform">
                                Join for Free
                            </Button>
                        </Link>
                        <p className="mt-6 text-indigo-200 text-sm font-medium">No credit card required • AI Power included</p>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-12 text-center text-slate-500 font-medium text-sm">
                <p>© 2026 VocabTracker. Built with ❤️ for learners.</p>
            </footer>
        </div>
    );
}
