"use client";

import React from "react";
import {
    DndContext,
    DragOverlay,
    defaultDropAnimationSideEffects,
    DragStartEvent,
    DragEndEvent,
    useSensor,
    useSensors,
    MouseSensor,
    TouchSensor,
} from "@dnd-kit/core";
import { DraggableItem } from "./DraggableItem";
import { DroppableItem } from "./DroppableItem";

interface WordPair {
    id: string;
    en: string;
    targetVal: string;
    type: "text" | "emoji";
    visual?: string;
}

interface MatchingBoardProps {
    itemsLeft: WordPair[];
    itemsRight: WordPair[];
    matchedIds: string[];
    shakeId: string | null;
    wrongTargetId: string | null;
    dragActiveId: string | null;
    onDragStart: (e: DragStartEvent) => void;
    onDragEnd: (e: DragEndEvent) => void;
    audioEnabled: boolean;
    onPlayAudio: (text: string) => void;
    selectedId?: string | null;
    onSelectWord?: (id: string) => void;
    onSelectTarget?: (id: string) => void;
}

export function MatchingBoard({
    itemsLeft,
    itemsRight,
    matchedIds,
    shakeId,
    wrongTargetId,
    dragActiveId,
    onDragStart,
    onDragEnd,
    audioEnabled,
    onPlayAudio,
    selectedId = null,
    onSelectWord,
    onSelectTarget,
}: MatchingBoardProps) {

    const sensors = useSensors(
        // A small move threshold so a plain click/tap selects instead of starting a drag.
        useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
        useSensor(TouchSensor, {
            activationConstraint: {
                delay: 100,
                tolerance: 8,
            },
        })
    );

    const activeItem = itemsLeft.find((i) => i.id === dragActiveId);

    return (
        <DndContext
            sensors={sensors}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
        >
            <div className="grid grid-cols-2 gap-3 md:gap-12 relative mt-4 md:mt-8">

                {/* Left Column (Draggable) */}
                <div className="space-y-4">
                    {itemsLeft.map((item) => (
                        <DraggableItem
                            key={item.id}
                            id={item.id}
                            text={item.en}
                            isMatched={matchedIds.includes(item.id)}
                            isShaking={shakeId === item.id}
                            audioEnabled={audioEnabled}
                            onPlayAudio={onPlayAudio}
                            isSelected={selectedId === item.id}
                            onSelect={onSelectWord}
                        />
                    ))}
                </div>

                {/* Right Column (Droppable) */}
                <div className="space-y-4">
                    {itemsRight.map((item) => (
                        <DroppableItem
                            key={item.id}
                            id={item.id}
                            text={item.targetVal}
                            visual={item.visual} // Pass emoji here if visual exists
                            type={item.type}
                            isMatched={matchedIds.includes(item.id)}
                            isWrong={wrongTargetId === item.id}
                            selectable={!!selectedId}
                            onSelect={onSelectTarget}
                        />
                    ))}
                </div>

                <DragOverlay
                    dropAnimation={{
                        sideEffects: defaultDropAnimationSideEffects({
                            styles: {
                                active: { opacity: "0.8" },
                            },
                        }),
                    }}
                >
                    {activeItem ? (
                        <div className="p-4 rounded-xl shadow-2xl bg-indigo-600 text-white font-bold text-lg w-[var(--radix-item-width)] cursor-grabbing transform scale-105 -rotate-2 ring-4 ring-indigo-200 text-center flex items-center justify-center dark:ring-indigo-900">
                            {activeItem.en}
                        </div>
                    ) : null}
                </DragOverlay>

            </div>
        </DndContext>
    );
}
