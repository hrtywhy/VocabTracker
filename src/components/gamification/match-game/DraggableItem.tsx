"use client";

import React from "react";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Volume2, Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface DraggableItemProps {
    id: string;
    text: string;
    isMatched: boolean;
    isShaking: boolean;
    audioEnabled: boolean;
    onPlayAudio?: (text: string) => void;
    isSelected?: boolean;
    onSelect?: (id: string) => void;
}

export function DraggableItem({
    id,
    text,
    isMatched,
    isShaking,
    audioEnabled,
    onPlayAudio,
    isSelected = false,
    onSelect,
}: DraggableItemProps) {
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        id: id,
        disabled: isMatched,
        data: { text },
    });

    const style = {
        transform: CSS.Translate.toString(transform),
        opacity: isDragging ? 0 : 1,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...listeners}
            {...attributes}
            role="button"
            aria-pressed={isSelected}
            aria-disabled={isMatched}
            onClick={() => !isMatched && onSelect?.(id)}
            onKeyDown={(e) => {
                if (!isMatched && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); onSelect?.(id); }
            }}
            className={cn(
                "cursor-grab active:cursor-grabbing p-4 rounded-xl shadow-sm border-b-4 transition-all duration-200 flex items-center justify-between min-h-[72px] bg-white dark:bg-card border-indigo-200 dark:border-indigo-900/50 hover:border-indigo-300 dark:hover:border-indigo-700 hover:scale-[1.02] hover:shadow-md",
                isMatched && "bg-green-100 border-green-500 text-green-700 cursor-default opacity-80",
                isDragging && "opacity-0",
                isSelected && !isMatched && "ring-4 ring-indigo-400 border-indigo-500 dark:ring-indigo-500/60",
                isShaking && "animate-shake bg-red-50 border-red-300"
            )}
        >
            <div className="flex-1 flex items-center justify-center text-center">
                <span className="font-bold text-lg text-slate-700 dark:text-foreground">{text}</span>
            </div>

            {!isMatched && audioEnabled && (
                <button
                    type="button"
                    aria-label={`Play ${text}`}
                    onClick={(e) => e.stopPropagation()}
                    className="p-2 ml-2 rounded-full hover:bg-slate-100 dark:hover:bg-muted text-slate-400 dark:text-muted-foreground hover:text-indigo-600 transition-colors dark:hover:text-indigo-400"
                    onPointerDown={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onPlayAudio?.(text);
                    }}
                >
                    <Volume2 className="h-4 w-4" />
                </button>
            )}
            {isMatched && (
                <Star className="h-5 w-5 ml-2 fill-green-500 text-green-500 animate-in zoom-in spin-in-12" />
            )}
        </div>
    );
}
