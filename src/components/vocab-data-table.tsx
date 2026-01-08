"use client"

import * as React from "react"
import {
    ColumnDef,
    ColumnFiltersState,
    SortingState,
    VisibilityState,
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
} from "@tanstack/react-table"
import { ArrowUpDown, MoreHorizontal, Plus, Loader2, Trash2, Volume2 } from "lucide-react"
import Link from "next/link"


import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Vocabulary } from "@/types"
import { Badge } from "@/components/ui/badge"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { updateVocab, deleteVocab } from "@/services/vocabService"

export function VocabDataTable({ data: initialData }: { data: Vocabulary[] }) {
    const [data, setData] = React.useState(initialData)
    const [sorting, setSorting] = React.useState<SortingState>([])
    const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
    const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
    const [rowSelection, setRowSelection] = React.useState({})
    const [selectedWord, setSelectedWord] = React.useState<Vocabulary | null>(null)
    const [detailsOpen, setDetailsOpen] = React.useState(false)
    const [editOpen, setEditOpen] = React.useState(false)
    const [deleteOpen, setDeleteOpen] = React.useState(false)
    const [editFormData, setEditFormData] = React.useState<Vocabulary | null>(null)
    const [saving, setSaving] = React.useState(false)
    const [bulkDeleteOpen, setBulkDeleteOpen] = React.useState(false);

    React.useEffect(() => {
        setData(initialData)
    }, [initialData])

    const handleEdit = (vocab: Vocabulary) => {
        setEditFormData({ ...vocab })
        setEditOpen(true)
    }

    const handleDelete = (vocab: Vocabulary) => {
        setSelectedWord(vocab)
        setDeleteOpen(true)
    }

    const handleSaveEdit = async () => {
        if (!editFormData) return
        setSaving(true)
        try {
            await updateVocab(editFormData.id, {
                word: editFormData.word,
                meaning: editFormData.meaning,
                contextUse: editFormData.contextUse,
                synonyms: editFormData.synonyms,
                antonyms: editFormData.antonyms,
                partOfSpeech: editFormData.partOfSpeech,
                topic: editFormData.topic,
                level: editFormData.level,
            })
            // Update local data
            setData(prev => prev.map(v => v.id === editFormData.id ? editFormData : v))
            setEditOpen(false)
        } catch (error) {
            console.error("Failed to update:", error)
        } finally {
            setSaving(false)
        }
    }

    const handleConfirmDelete = async () => {
        if (!selectedWord) return
        try {
            await deleteVocab(selectedWord.id)
            // Update local data
            setData(prev => prev.filter(v => v.id !== selectedWord.id))
            setDeleteOpen(false)
        } catch (error) {
            console.error("Failed to delete:", error)
        }
    }

    const handleConfirmBulkDelete = async () => {
        const selectedRows = table.getFilteredSelectedRowModel().rows;
        if (selectedRows.length === 0) return;

        try {
            // Delete all selected vocabularies
            await Promise.all(selectedRows.map(row => deleteVocab(row.original.id)));

            // Update local data
            const selectedIds = new Set(selectedRows.map(row => row.original.id));
            setData(prev => prev.filter(v => !selectedIds.has(v.id)));

            // Reset selection
            setRowSelection({});
            setBulkDeleteOpen(false);
        } catch (error) {
            console.error("Failed to bulk delete:", error);
        }
    }

    const speak = (text: string | null | undefined) => {
        if (!text) return;
        const utterance = new SpeechSynthesisUtterance(text);
        window.speechSynthesis.speak(utterance);
    }

    const columns: ColumnDef<Vocabulary>[] = [
        {
            id: "select",
            header: ({ table }) => (
                <Checkbox
                    checked={
                        table.getIsAllPageRowsSelected() ||
                        (table.getIsSomePageRowsSelected() && "indeterminate")
                    }
                    onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                    aria-label="Select all"
                />
            ),
            cell: ({ row }) => (
                <Checkbox
                    checked={row.getIsSelected()}
                    onCheckedChange={(value) => row.toggleSelected(!!value)}
                    aria-label="Select row"
                    onClick={(e) => e.stopPropagation()}
                />
            ),
            enableSorting: false,
            enableHiding: false,
        },
        {
            accessorKey: "word",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    >
                        Word
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                )
            },
            cell: ({ row }) => <div className="font-bold">{row.getValue("word")}</div>,
        },
        {
            id: "audio",
            header: "Audio",
            cell: ({ row }) => (
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-indigo-600"
                    onClick={(e) => {
                        e.stopPropagation();
                        speak(row.getValue("word") as string)
                    }}
                >
                    <Volume2 className="h-4 w-4" />
                </Button>
            ),
        },
        {
            accessorKey: "meaning",
            header: "Meaning",
            cell: ({ row }) => <div className="truncate max-w-[200px] text-muted-foreground">{row.getValue("meaning")}</div>,
        },
        {
            accessorKey: "contextUse",
            header: "Example Sentences",
            cell: ({ row }) => <div className="truncate max-w-[200px] text-muted-foreground italic">&quot;{row.getValue("contextUse")}&quot;</div>,
        },
        {
            accessorKey: "synonyms",
            header: "Synonyms",
            cell: ({ row }) => {
                const syns = row.getValue("synonyms") as string[];
                return <div className="truncate max-w-[150px] text-muted-foreground">{syns?.join(", ")}</div>
            },
        },
        {
            accessorKey: "antonyms",
            header: "Antonyms",
            cell: ({ row }) => {
                const ants = row.getValue("antonyms") as string[];
                return <div className="truncate max-w-[150px] text-muted-foreground">{ants?.join(", ")}</div>
            },
        },
        {
            accessorKey: "level",
            header: "Level",
            cell: ({ row }) => {
                const level = row.getValue("level") as string;
                const levelColors: Record<string, string> = {
                    "A1": "bg-green-100 text-green-800 border-green-300",
                    "A2": "bg-green-200 text-green-900 border-green-400",
                    "B1": "bg-blue-100 text-blue-800 border-blue-300",
                    "B2": "bg-blue-200 text-blue-900 border-blue-400",
                    "C1": "bg-purple-100 text-purple-800 border-purple-300",
                    "C2": "bg-purple-200 text-purple-900 border-purple-400",
                };
                return <Badge variant="outline" className={`font-medium text-xs ${levelColors[level] || ""}`}>{level || "N/A"}</Badge>;
            },
        },
        {
            accessorKey: "topic",
            header: "Topic",
            cell: ({ row }) => <Badge variant="secondary" className="font-medium text-xs">{row.getValue("topic")}</Badge>,
        },
        {
            id: "actions",
            enableHiding: false,
            cell: ({ row }) => {
                const vocab = row.original

                return (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={(e) => {
                                e.stopPropagation();
                                setSelectedWord(vocab);
                                setDetailsOpen(true);
                            }}>Details</DropdownMenuItem>
                            <DropdownMenuItem onClick={(e) => {
                                e.stopPropagation();
                                handleEdit(vocab);
                            }}>Edit</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                className="text-red-600"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleDelete(vocab);
                                }}
                            >Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                )
            },
        },
    ]

    const table = useReactTable({
        data,
        columns,
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        onColumnVisibilityChange: setColumnVisibility,
        onRowSelectionChange: setRowSelection,
        state: {
            sorting,
            columnFilters,
            columnVisibility,
            rowSelection,
        },
    })

    return (
        <div className="w-full">
            <div className="flex items-center py-4 justify-between">
                <Input
                    placeholder="Filter words..."
                    value={(table.getColumn("word")?.getFilterValue() as string) ?? ""}
                    onChange={(event) =>
                        table.getColumn("word")?.setFilterValue(event.target.value)
                    }
                    className="max-w-sm bg-background"
                />
                <div className="flex items-center gap-2">
                    {table.getFilteredSelectedRowModel().rows.length > 0 && (
                        <Button
                            variant="destructive"
                            onClick={() => setBulkDeleteOpen(true)}
                        >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete Selected ({table.getFilteredSelectedRowModel().rows.length})
                        </Button>
                    )}
                    <Link href="/dashboard/vocab/add">
                        <Button variant="default">
                            <Plus className="mr-2 h-4 w-4" /> Add New Word
                        </Button>
                    </Link>
                </div>
            </div>
            <div className="rounded-md border bg-background">
                <Table>
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => {
                                    return (
                                        <TableHead key={header.id}>
                                            {header.isPlaceholder
                                                ? null
                                                : flexRender(
                                                    header.column.columnDef.header,
                                                    header.getContext()
                                                )}
                                        </TableHead>
                                    )
                                })}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {table.getRowModel().rows?.length ? (
                            table.getRowModel().rows.map((row) => (
                                <TableRow
                                    key={row.id}
                                    data-state={row.getIsSelected() && "selected"}
                                    onClick={() => {
                                        setSelectedWord(row.original);
                                        setDetailsOpen(true);
                                    }}
                                    className="cursor-pointer hover:bg-muted/50"
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id}>
                                            {flexRender(
                                                cell.column.columnDef.cell,
                                                cell.getContext()
                                            )}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell
                                    colSpan={columns.length}
                                    className="h-24 text-center"
                                >
                                    No results.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
            <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-4 py-4">
                <div className="text-muted-foreground text-sm text-center sm:text-left">
                    {table.getFilteredSelectedRowModel().rows.length} of{" "}
                    {table.getFilteredRowModel().rows.length} row(s) selected.
                </div>
                <div className="flex items-center justify-center space-x-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => table.previousPage()}
                        disabled={!table.getCanPreviousPage()}
                    >
                        Previous
                    </Button>
                    <div className="flex items-center gap-1">
                        {Array.from({ length: table.getPageCount() }).map((_, i) => (
                            <Button
                                key={i}
                                variant={table.getState().pagination.pageIndex === i ? "default" : "outline"}
                                size="sm"
                                className="w-8 h-8 p-0"
                                onClick={() => table.setPageIndex(i)}
                            >
                                {i + 1}
                            </Button>
                        ))}
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => table.nextPage()}
                        disabled={!table.getCanNextPage()}
                    >
                        Next
                    </Button>
                </div>
            </div>

            {/* Word Details Dialog */}
            <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-bold flex items-center gap-2">
                            {selectedWord?.word}
                            <Button variant="ghost" size="icon" onClick={() => speak(selectedWord?.word)}>
                                <Volume2 className="h-5 w-5" />
                            </Button>
                        </DialogTitle>
                        <DialogDescription className="flex gap-2 mt-2">
                            <Badge variant="secondary">{selectedWord?.partOfSpeech}</Badge>
                            <Badge variant="outline" className={`font-medium text-xs ${selectedWord?.level === "A1" ? "bg-green-100 text-green-800 border-green-300" :
                                selectedWord?.level === "A2" ? "bg-green-200 text-green-900 border-green-400" :
                                    selectedWord?.level === "B1" ? "bg-blue-100 text-blue-800 border-blue-300" :
                                        selectedWord?.level === "B2" ? "bg-blue-200 text-blue-900 border-blue-400" :
                                            selectedWord?.level === "C1" ? "bg-purple-100 text-purple-800 border-purple-300" :
                                                selectedWord?.level === "C2" ? "bg-purple-200 text-purple-900 border-purple-400" : ""
                                }`}>
                                {selectedWord?.level}
                            </Badge>
                            <Badge variant="secondary">{selectedWord?.topic}</Badge>
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 mt-4">
                        <div>
                            <h4 className="font-semibold text-sm text-muted-foreground mb-1">Meaning</h4>
                            <p className="text-base">{selectedWord?.meaning}</p>
                        </div>
                        <div>
                            <h4 className="font-semibold text-sm text-muted-foreground mb-1">Example Sentences</h4>
                            <p className="text-base italic">&quot;{selectedWord?.contextUse}&quot;</p>
                        </div>
                        {selectedWord?.synonyms && selectedWord.synonyms.length > 0 && (
                            <div>
                                <h4 className="font-semibold text-sm text-muted-foreground mb-1">Synonyms</h4>
                                <div className="flex flex-wrap gap-2">
                                    {selectedWord.synonyms.map((syn, idx) => (
                                        <Badge key={idx} variant="outline">{syn}</Badge>
                                    ))}
                                </div>
                            </div>
                        )}
                        {selectedWord?.antonyms && selectedWord.antonyms.length > 0 && (
                            <div>
                                <h4 className="font-semibold text-sm text-muted-foreground mb-1">Antonyms</h4>
                                <div className="flex flex-wrap gap-2">
                                    {selectedWord.antonyms.map((ant, idx) => (
                                        <Badge key={idx} variant="outline">{ant}</Badge>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Edit Dialog */}
            <Dialog open={editOpen} onOpenChange={setEditOpen}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Edit Vocabulary</DialogTitle>
                    </DialogHeader>
                    {editFormData && (
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label>Word / Phrase</Label>
                                <Input
                                    value={editFormData.word}
                                    onChange={(e) => setEditFormData({ ...editFormData, word: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Part of Speech</Label>
                                    <Select
                                        value={editFormData.partOfSpeech}
                                        onValueChange={(v) => setEditFormData({ ...editFormData, partOfSpeech: v as "noun" | "verb" | "adj" | "adv" | "phrase" })}
                                    >
                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="noun">Noun</SelectItem>
                                            <SelectItem value="verb">Verb</SelectItem>
                                            <SelectItem value="adj">Adjective</SelectItem>
                                            <SelectItem value="adv">Adverb</SelectItem>
                                            <SelectItem value="phrase">Phrase</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Topic</Label>
                                    <Select
                                        value={editFormData.topic}
                                        onValueChange={(v) => setEditFormData({ ...editFormData, topic: v })}
                                    >
                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="General">General</SelectItem>
                                            <SelectItem value="Education">Education</SelectItem>
                                            <SelectItem value="Technology">Technology</SelectItem>
                                            <SelectItem value="Environment">Environment</SelectItem>
                                            <SelectItem value="Health">Health</SelectItem>
                                            <SelectItem value="Society">Society</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Meaning</Label>
                                <Textarea
                                    value={editFormData.meaning}
                                    onChange={(e) => setEditFormData({ ...editFormData, meaning: e.target.value })}
                                    rows={3}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Example Sentences</Label>
                                <Textarea
                                    value={editFormData.contextUse}
                                    onChange={(e) => setEditFormData({ ...editFormData, contextUse: e.target.value })}
                                    rows={2}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Synonyms (comma separated)</Label>
                                    <Input
                                        value={editFormData.synonyms.join(", ")}
                                        onChange={(e) => setEditFormData({
                                            ...editFormData,
                                            synonyms: e.target.value.split(",").map(s => s.trim()).filter(s => s)
                                        })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Antonyms (comma separated)</Label>
                                    <Input
                                        value={editFormData.antonyms.join(", ")}
                                        onChange={(e) => setEditFormData({
                                            ...editFormData,
                                            antonyms: e.target.value.split(",").map(s => s.trim()).filter(s => s)
                                        })}
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>CEFR Level</Label>
                                <Select
                                    value={editFormData.level}
                                    onValueChange={(v) => setEditFormData({ ...editFormData, level: v as "A1" | "A2" | "B1" | "B2" | "C1" | "C2" })}
                                >
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="A1">A1 (Beginner)</SelectItem>
                                        <SelectItem value="A2">A2 (Elementary)</SelectItem>
                                        <SelectItem value="B1">B1 (Intermediate)</SelectItem>
                                        <SelectItem value="B2">B2 (Upper Intermediate)</SelectItem>
                                        <SelectItem value="C1">C1 (Advanced)</SelectItem>
                                        <SelectItem value="C2">C2 (Mastery)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="flex justify-end gap-2">
                                <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
                                <Button onClick={handleSaveEdit} disabled={saving}>
                                    {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Save Changes
                                </Button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will permanently delete the word &quot;<strong>{selectedWord?.word}</strong>&quot; from your vocabulary. This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleConfirmDelete} className="bg-red-600 hover:bg-red-700">
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Bulk Delete Confirmation Dialog */}
            <AlertDialog open={bulkDeleteOpen} onOpenChange={setBulkDeleteOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Selected Items?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete {table.getFilteredSelectedRowModel().rows.length} selected words? This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleConfirmBulkDelete} className="bg-red-600 hover:bg-red-700">
                            Delete Selected
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}
