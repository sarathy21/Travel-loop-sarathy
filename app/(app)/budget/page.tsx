"use client";

import Link from "next/link";
import { useState, useEffect, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { listTrips } from "@/actions/trips";
import { listExpenses, createExpense, deleteExpense } from "@/actions/expenses";

interface Trip { id: string; title: string; budget: string | null; }
interface Expense { id: string; title: string; amount: string; category: string | null; createdAt: string; }

const CATEGORIES = ["Transport", "Stay", "Food", "Activity", "Shopping", "Other"];

export default function BudgetPage() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [selectedTrip, setSelectedTrip] = useState("");
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [pending, startTransition] = useTransition();

  // Form
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Other");
  const [message, setMessage] = useState("");

  useEffect(() => { listTrips().then((t) => { setTrips(t); setLoading(false); }); }, []);

  useEffect(() => {
    if (!selectedTrip) { setExpenses([]); return; }
    listExpenses(selectedTrip).then(setExpenses);
  }, [selectedTrip]);

  const trip = trips.find((t) => t.id === selectedTrip);
  const budgetNum = trip?.budget ? parseFloat(trip.budget) : 0;
  const totalSpent = expenses.reduce((s, e) => s + parseFloat(e.amount), 0);
  const remaining = budgetNum - totalSpent;

  // Group by category
  const byCategory = CATEGORIES.map((cat) => ({
    name: cat,
    total: expenses.filter((e) => e.category === cat).reduce((s, e) => s + parseFloat(e.amount), 0),
  })).filter((c) => c.total > 0);

  function handleAdd() {
    if (!selectedTrip || !title.trim() || !amount) return;
    startTransition(async () => {
      const res = await createExpense({ tripId: selectedTrip, title: title.trim(), amount, category });
      if (res.success) {
        setTitle(""); setAmount("");
        setMessage("Expense added!");
        setTimeout(() => setMessage(""), 2500);
        listExpenses(selectedTrip).then(setExpenses);
      }
    });
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      await deleteExpense(id);
      listExpenses(selectedTrip).then(setExpenses);
    });
  }

  return (
    <main className="min-h-screen premium-page-bg">
      <div className="mx-auto max-w-7xl space-y-8 px-5 py-8">
        <section className="overflow-hidden rounded-[2rem] premium-hero p-8 text-white shadow-2xl">
          <Badge className="rounded-full bg-white/15 px-4 py-2 text-white hover:bg-white/20 border-0">Budget Tracker</Badge>
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight md:text-6xl">Trip Budget</h1>
          <p className="mt-4 max-w-2xl text-yellow-100">Track transport, stay, meals and activity costs.</p>
        </section>

        {message && <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-700">{message}</div>}

        {/* Trip selector */}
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
            {/* Summary cards */}
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-3xl bg-gradient-to-br from-yellow-400 to-amber-500 p-6 text-black shadow-lg"><p className="text-sm opacity-80">Budget</p><p className="text-3xl font-extrabold">₹{budgetNum.toLocaleString("en-IN")}</p></div>
              <div className="rounded-3xl bg-gradient-to-br from-rose-400 to-red-500 p-6 text-white shadow-lg"><p className="text-sm opacity-80">Spent</p><p className="text-3xl font-extrabold">₹{totalSpent.toLocaleString("en-IN")}</p></div>
              <div className={`rounded-3xl p-6 text-white shadow-lg ${remaining >= 0 ? "bg-gradient-to-br from-emerald-500 to-teal-600" : "bg-gradient-to-br from-red-600 to-rose-700"}`}><p className="text-sm opacity-80">{remaining >= 0 ? "Remaining" : "Over Budget"}</p><p className="text-3xl font-extrabold">₹{Math.abs(remaining).toLocaleString("en-IN")}</p></div>
            </div>

            {/* Category breakdown */}
            {byCategory.length > 0 && (
              <Card className="rounded-[2rem] shadow-xl">
                <CardHeader><CardTitle>Cost Breakdown</CardTitle></CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {byCategory.map((c) => (
                      <div key={c.name}>
                        <div className="flex justify-between text-sm mb-1"><span className="font-medium">{c.name}</span><span className="font-bold">₹{c.total.toLocaleString("en-IN")}</span></div>
                        <div className="h-3 rounded-full bg-muted"><div className="h-3 rounded-full bg-gradient-to-r from-yellow-400 to-amber-500" style={{ width: `${Math.min(100, (c.total / Math.max(totalSpent, 1)) * 100)}%` }} /></div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Add expense */}
            <Card className="rounded-[2rem] shadow-xl">
              <CardHeader><CardTitle>Add Expense</CardTitle></CardHeader>
              <CardContent>
                <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto_auto]">
                  <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Expense name..." className="h-12 rounded-2xl" />
                  <Input value={amount} onChange={(e) => setAmount(e.target.value)} type="number" placeholder="₹ Amount" className="h-12 w-32 rounded-2xl" />
                  <select value={category} onChange={(e) => setCategory(e.target.value)} className="h-12 rounded-2xl border bg-background px-4 text-sm">
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <Button onClick={handleAdd} disabled={pending || !title.trim() || !amount} className="h-12 rounded-2xl premium-button">Add</Button>
                </div>
              </CardContent>
            </Card>

            {/* Expense list */}
            <Card className="rounded-[2rem] shadow-xl">
              <CardHeader><CardTitle>Expenses ({expenses.length})</CardTitle></CardHeader>
              <CardContent>
                {expenses.length === 0 ? (
                  <div className="rounded-3xl border border-dashed bg-muted/40 p-10 text-center"><p className="text-muted-foreground">No expenses added yet.</p></div>
                ) : (
                  <div className="space-y-3">
                    {expenses.map((e) => (
                      <div key={e.id} className="flex items-center gap-4 rounded-2xl border bg-background p-4">
                        <div className="flex-1"><p className="font-bold">{e.title}</p><p className="text-xs text-muted-foreground">{e.category} · {new Date(e.createdAt).toLocaleDateString("en-IN")}</p></div>
                        <p className="text-lg font-bold">₹{parseFloat(e.amount).toLocaleString("en-IN")}</p>
                        <Button variant="outline" size="sm" onClick={() => handleDelete(e.id)} disabled={pending} className="rounded-xl text-red-600 hover:text-red-700">×</Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </main>
  );
}
