"use client";

import React from "react";
import { useDroppable } from "@dnd-kit/core";
import { cn } from "@/lib/utils";

interface DroppableItemProps {
    id: string;
    text: string;
    visual?: string; // Emoji or Image URL
    type: "text" | "emoji";
    isMatched: boolean;
    isWrong: boolean;
    selectable?: boolean;
    onSelect?: (id: string) => void;
}

export function DroppableItem({
    id,
    text,
    visual,
    type,
    isMatched,
    isWrong,
    selectable = false,
    onSelect,
}: DroppableItemProps) {
    const { setNodeRef, isOver } = useDroppable({
        id: id,
        disabled: isMatched,
    });

    return (
        <div
            ref={setNodeRef}
            role="button"
            tabIndex={isMatched ? -1 : 0}
            aria-disabled={isMatched}
            onClick={() => !isMatched && onSelect?.(id)}
            onKeyDown={(e) => {
                if (!isMatched && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); onSelect?.(id); }
            }}
            className={cn(
                "rounded-xl border-2 border-dashed transition-all duration-300 flex flex-col items-center justify-center min-h-[80px] relative overflow-hidden p-4",
                isMatched
                    ? "bg-green-100 border-green-400 border-solid dark:bg-green-900/40"
                    : isOver
                        ? "bg-indigo-50 border-indigo-400 scale-[1.05] shadow-lg dark:bg-indigo-950/40"
                        : "bg-slate-50 dark:bg-muted border-slate-200 dark:border-border",
                selectable && !isMatched && "cursor-pointer hover:border-indigo-400",
                isWrong && "animate-shake bg-red-50 border-red-300"
            )}
        >
            {/* Visual Content (Emoji) */}
            {(type === "emoji" || visual) && (
                <div className="text-4xl mb-2 drop-shadow-sm transition-transform duration-300 transform group-hover:scale-110">
                    {visual || (type === 'emoji' ? text : null)}
                    {/* If type is emoji, usually visual is passed. If text matches visual, render it. */}
                </div>
            )}

            {/* Text Content */}
            <span
                className={cn(
                    "font-bold text-center transition-all duration-300",
                    isMatched ? "text-green-700 dark:text-green-400" : "text-slate-600 dark:text-muted-foreground",
                    type === "emoji" ? "text-sm md:text-base" : "text-lg"
                )}
            >
                {text}
            </span>

            {/* Background Decor */}
            {!isMatched && !isOver && (
                <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-10 transition-opacity pointer-events-none">
                    <div className="h-16 w-16 bg-slate-400 rounded-full blur-xl dark:bg-slate-600"></div>
                </div>
            )}
        </div>
    );
}
