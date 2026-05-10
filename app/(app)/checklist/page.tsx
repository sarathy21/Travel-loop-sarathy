"use client";

import Link from "next/link";
import { useState, useEffect, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { listTrips } from "@/actions/trips";
import { listPackingItems, createPackingItem, togglePackingItem, deletePackingItem } from "@/actions/packing";

interface Trip { id: string; title: string; }
interface PackingItem { id: string; name: string; quantity: number; isPacked: boolean; category: string | null; }

const CATEGORIES = ["Clothing", "Documents", "Electronics", "Toiletries", "Medicine", "Other"];

export default function ChecklistPage() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [selectedTrip, setSelectedTrip] = useState("");
  const [items, setItems] = useState<PackingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Other");
  const [message, setMessage] = useState("");

  useEffect(() => { listTrips().then((t) => { setTrips(t); setLoading(false); }); }, []);
  useEffect(() => { if (!selectedTrip) { setItems([]); return; } listPackingItems(selectedTrip).then(setItems); }, [selectedTrip]);

  const packed = items.filter((i) => i.isPacked).length;
  const total = items.length;

  function handleAdd() {
    if (!selectedTrip || !name.trim()) return;
    startTransition(async () => {
      await createPackingItem({ tripId: selectedTrip, name: name.trim(), category });
      setName("");
      setMessage("Item added!");
      setTimeout(() => setMessage(""), 2000);
      listPackingItems(selectedTrip).then(setItems);
    });
  }

  function handleToggle(id: string) {
    startTransition(async () => { await togglePackingItem(id); listPackingItems(selectedTrip).then(setItems); });
  }

  function handleDelete(id: string) {
    startTransition(async () => { await deletePackingItem(id); listPackingItems(selectedTrip).then(setItems); });
  }

  // Group items by category
  const grouped = CATEGORIES.map((cat) => ({
    name: cat,
    items: items.filter((i) => (i.category || "Other") === cat),
  })).filter((g) => g.items.length > 0);

  return (
    <main className="min-h-screen premium-page-bg">
      <div className="mx-auto max-w-5xl space-y-8 px-5 py-8">
        <section className="overflow-hidden rounded-[2rem] premium-hero p-8 text-white shadow-2xl">
          <Badge className="rounded-full bg-white/15 px-4 py-2 text-white hover:bg-white/20 border-0">Travel Essentials</Badge>
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight md:text-6xl">Packing Checklist</h1>
          <p className="mt-4 max-w-2xl text-yellow-100">Create and manage your travel packing checklist.</p>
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
            {/* Progress */}
            {total > 0 && (
              <div className="rounded-3xl bg-gradient-to-br from-yellow-400 to-amber-500 p-6 text-black shadow-lg">
                <div className="flex items-end justify-between"><div><p className="text-sm opacity-80">Packed</p><p className="text-3xl font-extrabold">{packed}/{total}</p></div><p className="text-lg font-bold">{Math.round((packed / total) * 100)}%</p></div>
                <div className="mt-3 h-3 rounded-full bg-black/20"><div className="h-3 rounded-full bg-white" style={{ width: `${(packed / total) * 100}%` }} /></div>
              </div>
            )}

            {/* Add item */}
            <Card className="rounded-[2rem] shadow-xl">
              <CardHeader><CardTitle>Add Item</CardTitle></CardHeader>
              <CardContent>
                <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
                  <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Item name..." className="h-12 rounded-2xl" onKeyDown={(e) => e.key === "Enter" && handleAdd()} />
                  <select value={category} onChange={(e) => setCategory(e.target.value)} className="h-12 rounded-2xl border bg-background px-4 text-sm">
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <Button onClick={handleAdd} disabled={pending || !name.trim()} className="h-12 rounded-2xl premium-button">Add</Button>
                </div>
              </CardContent>
            </Card>

            {/* Items by category */}
            {items.length === 0 ? (
              <div className="rounded-[2rem] border border-dashed premium-glass p-10 text-center"><p className="text-muted-foreground">No items yet. Add your first packing item!</p></div>
            ) : (
              <div className="space-y-6">
                {grouped.map((group) => (
                  <Card key={group.name} className="rounded-[2rem] shadow-xl">
                    <CardHeader><CardTitle className="flex items-center gap-2">{group.name} <Badge variant="secondary" className="rounded-full">{group.items.length}</Badge></CardTitle></CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {group.items.map((item) => (
                          <div key={item.id} className={`flex items-center gap-3 rounded-2xl border p-4 transition ${item.isPacked ? "bg-emerald-50 border-emerald-200" : "bg-background"}`}>
                            <button onClick={() => handleToggle(item.id)} disabled={pending} className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 text-sm font-bold transition ${item.isPacked ? "border-emerald-500 bg-emerald-500 text-white" : "border-muted-foreground/30"}`}>
                              {item.isPacked && "✓"}
                            </button>
                            <span className={`flex-1 font-medium ${item.isPacked ? "line-through text-muted-foreground" : ""}`}>{item.name}</span>
                            <Button variant="ghost" size="sm" onClick={() => handleDelete(item.id)} disabled={pending} className="text-red-500 hover:text-red-700 h-8 w-8 p-0">×</Button>
                          </div>
                        ))}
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
