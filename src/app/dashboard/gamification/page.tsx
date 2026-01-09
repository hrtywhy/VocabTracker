"use client";

import React from "react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Brain, Timer, HelpCircle, Layers, Sparkles, ArrowRight, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

const CHALLENGES = [
    {
        title: "Flashcards",
        description: "Complete today's challenge",
        icon: BookOpen,
        color: "text-blue-500",
        bg: "bg-blue-50",
        href: "/dashboard/gamification/flashcards",
        stats: [
            { label: "Questions", value: "-" },
            { label: "Time Limit", value: "-" }
        ]
    },
    {
        title: "Matching",
        description: "Match words with their definitions",
        icon: Layers,
        color: "text-indigo-500",
        bg: "bg-indigo-50",
        href: "/dashboard/gamification/matching",
        stats: [
            { label: "Questions", value: "15" },
            { label: "Time Limit", value: "60s" }
        ]
    },
    {
        title: "Fill Blanks",
        description: "Complete with the right words",
        icon: Sparkles,
        color: "text-pink-500",
        bg: "bg-pink-50",
        href: "/dashboard/gamification/fill-blanks",
        stats: [
            { label: "Questions", value: "10" },
            { label: "Time Limit", value: "-" }
        ]
    }
];

export default function GamificationPage() {
    return (
        <div className="min-h-screen bg-[#f0f4f8] p-4 md:p-8 font-sans">
            <div className="max-w-5xl mx-auto space-y-8">

                {/* Header */}
                <div className="text-center space-y-4 py-8">
                    <h1 className="text-4xl md:text-5xl font-black text-slate-800 tracking-tight">
                        Choose Your <span className="text-indigo-600">Challenge</span>
                    </h1>
                    <p className="text-lg text-slate-500 font-medium max-w-2xl mx-auto">
                        Select a quiz mode to test your vocabulary knowledge and level up your skills.
                    </p>
                </div>

                {/* Grid */}
                <div className="grid md:grid-cols-3 gap-6">
                    {CHALLENGES.map((challenge, idx) => (
                        <Card key={idx} className="relative overflow-hidden border-2 border-transparent hover:border-indigo-100 transition-all duration-300 hover:shadow-xl group bg-white">
                            <div className="p-6 md:p-8 space-y-6">
                                {/* Icon & Title */}
                                <div className="space-y-4">
                                    <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110", challenge.bg)}>
                                        <challenge.icon className={cn("h-7 w-7", challenge.color)} />
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-bold text-slate-800">{challenge.title}</h3>
                                        <p className="text-slate-500 text-sm font-medium mt-1">{challenge.description}</p>
                                    </div>
                                </div>

                                {/* Stats */}
                                <div className="space-y-3 pt-4 border-t border-slate-100">
                                    {challenge.stats.map((stat, i) => (
                                        <div key={i} className="flex justify-between items-center text-sm">
                                            <span className="text-slate-400 font-medium flex items-center gap-2">
                                                {stat.label === "Questions" ? <HelpCircle className="h-4 w-4" /> : <Timer className="h-4 w-4" />}
                                                {stat.label}:
                                            </span>
                                            <span className="font-bold text-slate-700">{stat.value}</span>
                                        </div>
                                    ))}
                                </div>

                                {/* Action */}
                                <Link
                                    href={challenge.href}
                                    className={cn(buttonVariants({ variant: "default" }), "w-full bg-slate-900 hover:bg-indigo-600 text-white font-bold h-12 rounded-xl transition-colors group-hover:shadow-lg group-hover:shadow-indigo-200 cursor-pointer")}
                                >
                                    Start Quiz <ArrowRight className="ml-2 h-4 w-4" />
                                </Link>
                            </div>

                            {/* Hover Gradient Effect */}
                            <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/0 to-indigo-50/0 group-hover:from-indigo-50/50 group-hover:to-transparent pointer-events-none transition-all duration-500" />
                        </Card>
                    ))}
                </div>

            </div>
        </div>
    );
}
