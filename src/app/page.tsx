"use client"
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, BookOpen, GraduationCap, Star, Zap, ChevronLeft, ChevronRight, HelpCircle, Twitter, Github, Linkedin, AtSign } from "lucide-react";
import { useRef } from "react";
import Autoplay from "embla-carousel-autoplay";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Quote } from "lucide-react";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/components/ui/carousel";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";

export default function LandingPage() {
    const plugin = useRef(
        Autoplay({ delay: 2000, stopOnInteraction: true })
    );

    const testimonials = [
        { name: "Sarah K.", role: "IELTS Student", text: "The AI auto-fill is magic! I generated flashcards for 50 words in minutes. The batik patterns are a lovely touch.", score: 5 },
        { name: "Budi Santoso", role: "Professional", text: "Finally, an app that focuses on active recall. My vocabulary has exploded since I started using the practice mode.", score: 5 },
        { name: "Dewi Ledyawati", role: "Mahasiswa S2", text: "Sangat membantu untuk persiapan TOEFL saya", score: 5 },
        { name: "Rizky Pratama", role: "Public Servant", text: "Desainnya sangat bersih dan responsif. Tracking progress-nya bikin motivasi belajar terus jalan.", score: 5 },
        { name: "Siti Aminah", role: "English Teacher", text: "Aplikasi ini mengubah cara murid saya belajar. Mereka jadi lebih semangat menghafal vocabulary.", score: 5 },
        { name: "Ahmad Hidayat", role: "Karyawan Swasta", text: "Sangat pas buat belajar frasa baru dengan cepat. Suka banget sama fitur AI-nya.", score: 4 },
        { name: "Putri Indah", role: "Content Creator", text: "Fitur 'Word of the Day' selalu menarik. Menambah wawasan kata-kata baru setiap hari.", score: 5 },
        { name: "Dimas Anggara", role: "Karyawan Swasta", text: "Efektif banget buat nambah vocabulary pas lagi senggang. Highly recommended!", score: 5 },
        { name: "Ratna Sari", role: "Pejuang IELTS", text: "Belajar jadi nggak ngebosenin karena ada gamifikasinya. Anak saya juga jadi ikutan belajar.", score: 4 },
        { name: "Fajar Nugraha", role: "Pejuang IELTS", text: "Reminder systemnya beneran ampuh. Saya jadi nggak gampang lupa kata-kata sulit.", score: 5 }
    ];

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
                        <Link href="#" className="hover:text-indigo-600 transition-colors">Home</Link>
                        <Link href="#features" className="hover:text-indigo-600 transition-colors">Features</Link>
                        <Link href="#testimonials" className="hover:text-indigo-600 transition-colors">Stories</Link>
                        <Link href="#faq" className="hover:text-indigo-600 transition-colors">FAQ</Link>
                        <Link href="/contact" className="hover:text-indigo-600 transition-colors">Contact</Link>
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

            {/* Features Preview */}
            <section id="features" className="py-20">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="text-center mb-16">
                        <span className="text-indigo-600 font-bold tracking-wider uppercase text-sm">Features</span>
                        <h2 className="text-3xl md:text-5xl font-black text-slate-800 mt-2 mb-4">Everything You Need to<br />Master Languages</h2>
                        <p className="text-slate-500 max-w-2xl mx-auto text-lg">Powerful features designed to make language learning efficient, engaging, and effective. Transform how you learn languages.</p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[
                            { title: "AI-Powered Translations", desc: "Get instant and accurate translations powered by advanced AI technology. Translate words, phrases, and sentences with precision.", icon: "🤖", color: "bg-indigo-100 text-indigo-600" },
                            { title: "Example Sentences", desc: "See how words are used in context with real-world examples in both languages. Learn proper usage and natural expressions.", icon: "📝", color: "bg-emerald-100 text-emerald-600" },
                            { title: "Flashcard Creation", desc: "Create custom flashcards manually or let AI generate them for you automatically. Build your perfect study deck in seconds.", icon: "🎴", color: "bg-amber-100 text-amber-600" },
                            { title: "Interactive Quiz Mode", desc: "Practice vocabulary with engaging swipe-and-flip quizzes that make learning fun. Master words through active recall.", icon: "🎮", color: "bg-rose-100 text-rose-600" },
                            { title: "Synonyms & Antonyms", desc: "Expand your vocabulary with related words, opposites, and word variations. Discover connections between terms.", icon: "🔄", color: "bg-cyan-100 text-cyan-600" },
                            { title: "Word Origins", desc: "Explore the fascinating history and evolution of words from different languages. Understand linguistic roots.", icon: "📜", color: "bg-violet-100 text-violet-600" },
                            { title: "Speech Features", desc: "Use text-to-speech and speech-to-text for seamless pronunciation practice. Perfect your accent and intonation.", icon: "🎤", color: "bg-pink-100 text-pink-600" },
                            { title: "Progress Tracking", desc: "Stay motivated by monitoring your achievements and learning progress. See your vocabulary grow over time.", icon: "📈", color: "bg-blue-100 text-blue-600" }
                        ].map((item, i) => (
                            <div key={i} className="group bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 border border-slate-100">
                                <div className={`h-14 w-14 ${item.color} rounded-2xl flex items-center justify-center text-2xl mb-6 shadow-sm`}>
                                    {item.icon}
                                </div>
                                <h3 className="text-xl font-bold text-slate-800 mb-3">{item.title}</h3>
                                <p className="text-slate-500 text-sm leading-relaxed">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Testimonials Carousel */}
            <section id="testimonials" className="py-20 bg-white/50 backdrop-blur-3xl overflow-hidden">
                <div className="max-w-7xl mx-auto px-4">
                    <h2 className="text-3xl md:text-5xl font-black text-slate-800 text-center mb-12">Community Love 💖</h2>
                    <Carousel
                        plugins={[plugin.current]}
                        opts={{
                            align: "start",
                            loop: true,
                        }}
                        className="w-full max-w-7xl mx-auto"
                    >
                        <CarouselContent>
                            {testimonials.map((review, index) => (
                                <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/3 p-4">
                                    <div className="p-1">
                                        <Card className="relative w-full h-full bg-white/70 shadow-none border-none gap-0 pt-0 pb-4">
                                            <Quote className="absolute top-3 right-2 h-16 w-16 text-indigo-100 stroke-[1.5px]" />
                                            <CardHeader className="py-5">
                                                <div className="flex items-center gap-3">
                                                    <Avatar className="h-12 w-12">
                                                        <AvatarImage src={`https://api.dicebear.com/7.x/notionists/svg?seed=${index}`} />
                                                        <AvatarFallback>{review.name.charAt(0)}</AvatarFallback>
                                                    </Avatar>
                                                    <div className="flex flex-col gap-1">
                                                        <span className="text-[15px] leading-none font-semibold text-slate-900">
                                                            {review.name}
                                                        </span>
                                                        <span className="text-sm leading-none text-muted-foreground">
                                                            {review.role}
                                                        </span>
                                                    </div>
                                                </div>
                                            </CardHeader>
                                            <CardContent>
                                                <div className="flex gap-1 mb-2">
                                                    {[...Array(review.score)].map((_, j) => (
                                                        <Star key={j} className="h-3 w-3 fill-amber-400 text-amber-400" />
                                                    ))}
                                                </div>
                                                <p className="text-[15px] text-muted-foreground leading-relaxed">
                                                    {review.text}
                                                </p>
                                            </CardContent>
                                        </Card>
                                    </div>
                                </CarouselItem>
                            ))}
                        </CarouselContent>
                    </Carousel>
                </div>
            </section>

            {/* FAQ Section */}
            <section id="faq" className="py-20 px-4">
                <div className="max-w-3xl mx-auto">
                    <div className="text-center mb-12">
                        <span className="text-indigo-600 font-bold tracking-wider uppercase text-sm">FAQ</span>
                        <h2 className="text-3xl md:text-4xl font-black text-slate-800 mt-2">Frequently Asked Questions</h2>
                    </div>

                    <Accordion type="single" collapsible className="w-full space-y-4">
                        {[
                            { q: "Is VocabTracker free to use?", a: "Yes, VocabTracker has a generous free tier that includes access to all core features, including flashcards, quizzes, and the spaced repetition system." },
                            { q: "How does the AI auto-fill work?", a: "We use advanced language models to analyze the word you enter and automatically generate definitions, usage examples, synonyms, and even determining the difficulty level (CEFR)." },
                            { q: "Can I use it offline?", a: "Currently, VocabTracker requires an internet connection to sync your progress and generate AI content, but we are working on offline capabilities for the mobile app." },
                            { q: "Is there a mobile app?", a: "We are currently developing dedicated iOS and Android apps. For now, our web platform is fully responsive and works beautifully on all mobile browsers." },
                            { q: "How does the Spaced Repetition System (SRS) work?", a: "Our SRS algorithm tracks how well you know each word. Words you struggle with show up more frequently, while words you've mastered appear less often, optimizing your study time." }
                        ].map((faq, i) => (
                            <AccordionItem key={i} value={`item-${i}`} className="bg-white border rounded-2xl px-6 shadow-sm">
                                <AccordionTrigger className="text-lg font-bold text-slate-800 hover:text-indigo-600 hover:no-underline">{faq.q}</AccordionTrigger>
                                <AccordionContent className="text-slate-600 text-base leading-relaxed">
                                    {faq.a}
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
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
            <footer className="bg-slate-900 text-slate-300 py-16">
                <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-4 gap-12">
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 text-white">
                            <GraduationCap className="h-8 w-8 text-indigo-400" />
                            <span className="text-2xl font-extrabold tracking-tight">VocabTracker</span>
                        </div>
                        <p className="text-slate-400 text-sm leading-relaxed">
                            Empowering language learners with smart tools and AI technology. Master any language, one word at a time.
                        </p>
                        <div className="flex gap-4">
                            <Link href="#" className="hover:text-white transition-colors"><Twitter className="h-5 w-5" /></Link>
                            <Link href="#" className="hover:text-white transition-colors"><AtSign className="h-5 w-5" /></Link>
                            <Link href="#" className="hover:text-white transition-colors"><Linkedin className="h-5 w-5" /></Link>
                        </div>
                    </div>

                    <div>
                        <h3 className="font-bold text-white mb-6">Product</h3>
                        <ul className="space-y-4 text-sm">
                            <li><Link href="#features" className="hover:text-indigo-400 transition-colors">Features</Link></li>
                            <li><Link href="#" className="hover:text-indigo-400 transition-colors">Pricing</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="font-bold text-white mb-6">Company</h3>
                        <ul className="space-y-4 text-sm">
                            <li><Link href="#" className="hover:text-indigo-400 transition-colors">About Us</Link></li>
                            <li><Link href="/contact" className="hover:text-indigo-400 transition-colors">Contact</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="font-bold text-white mb-6">Legal</h3>
                        <ul className="space-y-4 text-sm">
                            <li><Link href="#" className="hover:text-indigo-400 transition-colors">Privacy Policy</Link></li>
                            <li><Link href="#" className="hover:text-indigo-400 transition-colors">Terms of Service</Link></li>
                        </ul>
                    </div>
                </div>
                <div className="max-w-7xl mx-auto px-4 mt-16 pt-8 border-t border-slate-800 text-center text-sm text-slate-500">
                    <p>© 2026 VocabTracker. All rights reserved. Built with ❤️ for learners.</p>
                </div>
            </footer>
        </div>
    );
}
