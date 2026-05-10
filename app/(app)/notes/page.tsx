"use client";

import Link from "next/link";
import { useState, useEffect, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { listTrips } from "@/actions/trips";
import { listNotes, createNote, deleteNote } from "@/actions/notes";

interface Trip { id: string; title: string; }
interface Note { id: string; content: string; createdAt: string; updatedAt: string; }

export default function NotesPage() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [selectedTrip, setSelectedTrip] = useState("");
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [pending, startTransition] = useTransition();
  const [content, setContent] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => { listTrips().then((t) => { setTrips(t); setLoading(false); }); }, []);
  useEffect(() => { if (!selectedTrip) { setNotes([]); return; } listNotes(selectedTrip).then(setNotes); }, [selectedTrip]);

  function handleAdd() {
    if (!selectedTrip || !content.trim()) return;
    startTransition(async () => {
      await createNote({ tripId: selectedTrip, content: content.trim() });
      setContent("");
      setMessage("Note saved!");
      setTimeout(() => setMessage(""), 2000);
      listNotes(selectedTrip).then(setNotes);
    });
  }

  function handleDelete(id: string) {
    startTransition(async () => { await deleteNote(id); listNotes(selectedTrip).then(setNotes); });
  }

  return (
    <main className="min-h-screen premium-page-bg">
      <div className="mx-auto max-w-5xl space-y-8 px-5 py-8">
        <section className="overflow-hidden rounded-[2rem] premium-hero p-8 text-white shadow-2xl">
          <Badge className="rounded-full bg-white/15 px-4 py-2 text-white hover:bg-white/20 border-0">Journal</Badge>
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight md:text-6xl">Trip Notes</h1>
          <p className="mt-4 max-w-2xl text-yellow-100">Save important reminders, hotel details and day-wise notes.</p>
        </section>

        {message && <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-700">{message}</div>}

        <Card className="rounded-[2rem] shadow-xl">
          <CardHeader><CardTitle>Select Trip</CardTitle></CardHeader>
          <CardContent>
            {loading ? <div className="h-12 rounded-2xl bg-muted animate-pulse" /> : trips.length === 0 ? (
              <div className="text-center py-8"><p className="text-muted-foreground">No trips yet.</p><Button asChild className="mt-4 rounded-xl"><Link href="/create-trip">Create Trip</Link></Button></div>
            ) : (
              <select value={selectedTrip} onChange={(e) => setSelectedTrip(e.target.value)} className="h-12 w-full rounded-2xl border bg-background px-4 text-sm">
                <option value="">Choose a trip...</option>
                {trips.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
              </select>
            )}
          </CardContent>
        </Card>

        {selectedTrip && (
          <>
            {/* Add note */}
            <Card className="rounded-[2rem] shadow-xl">
              <CardHeader><CardTitle>New Note</CardTitle></CardHeader>
              <CardContent>
                <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Write your note here..." rows={4} className="w-full rounded-2xl border bg-background p-4 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring" />
                <Button onClick={handleAdd} disabled={pending || !content.trim()} className="mt-3 rounded-xl premium-button">Save Note</Button>
              </CardContent>
            </Card>

            {/* Notes list */}
            {notes.length === 0 ? (
              <div className="rounded-[2rem] border border-dashed premium-glass p-10 text-center"><p className="text-muted-foreground">No notes yet. Write your first note!</p></div>
            ) : (
              <div className="space-y-4">
                {notes.map((note) => (
                  <Card key={note.id} className="rounded-[2rem] shadow-sm">
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <p className="whitespace-pre-wrap text-sm leading-relaxed">{note.content}</p>
                          <p className="mt-3 text-xs text-muted-foreground">
                            {new Date(note.createdAt).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                          </p>
                        </div>
                        <Button variant="ghost" size="sm" onClick={() => handleDelete(note.id)} disabled={pending} className="text-red-500 hover:text-red-700 shrink-0">Delete</Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
