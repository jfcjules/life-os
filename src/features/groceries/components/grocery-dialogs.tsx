"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/design-system";
import type { GroceryCategory, GroceryItem, GroceryItemTag } from "../types";

const fieldClass = "min-h-11 w-full rounded-[var(--radius-action)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] px-4 text-[12px] text-[var(--text-primary)] outline-none transition focus:border-[var(--color-action-primary)]";
const categories: GroceryCategory[] = ["Fruits", "Vegetables", "Poultry", "Meat", "Seafood", "Dairy", "Bakery", "Grains & Pasta", "Snacks", "Beverages", "Frozen", "Pantry", "Household", "Other"];
const tags: GroceryItemTag[] = ["Still have", "Almost finished", "Nice to have"];

export function GroceryDialog({ title, children, onCancel }: { title: string; children: ReactNode; onCancel: () => void }) {
  return <div className="fixed inset-0 z-50 grid place-items-center bg-[var(--overlay-scrim)] px-4 py-6" onKeyDown={(event) => { if (event.key === "Escape") onCancel(); }}>
    <section role="dialog" aria-modal="true" aria-label={title} className="max-h-[90vh] w-full max-w-[480px] overflow-y-auto rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-content)] p-6 shadow-[var(--shadow-dialog)]">
      <h2 className="text-xl font-medium">{title}</h2>{children}
    </section>
  </div>;
}

export function TextDialog({ title, label, initial = "", numeric = false, onCancel, onSave }: { title: string; label: string; initial?: string; numeric?: boolean; onCancel: () => void; onSave: (value: string) => void }) {
  const [value, setValue] = useState(initial);
  return <GroceryDialog title={title} onCancel={onCancel}><form className="mt-5 grid gap-4" onSubmit={(event) => { event.preventDefault(); if (value.trim() && (!numeric || (Number.isFinite(Number(value)) && Number(value) > 0))) onSave(value.trim()); }}>
    <label className="grid gap-2 text-xs">{label}<input autoFocus required className={fieldClass} type={numeric ? "number" : "text"} min={numeric ? "0.01" : undefined} step={numeric ? "0.01" : undefined} maxLength={numeric ? undefined : 100} value={value} onChange={(event) => setValue(event.target.value)} /></label>
    <div className="flex justify-end gap-3"><Button variant="secondary" onClick={onCancel}>Cancel</Button><Button type="submit">Save</Button></div>
  </form></GroceryDialog>;
}

export function ItemDialog({ item, onCancel, onSave }: { item?: GroceryItem; onCancel: () => void; onSave: (item: GroceryItem) => void }) {
  const [name, setName] = useState(item?.name ?? "");
  const [quantity, setQuantity] = useState(item?.quantity ?? "");
  const [unit, setUnit] = useState(item?.unit ?? "");
  const [category, setCategory] = useState<GroceryCategory | "">(item?.category ?? "");
  const [store, setStore] = useState(item?.store ?? "");
  const [tag, setTag] = useState<GroceryItemTag | "">(item?.tag ?? "");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) return;
    onSave({ ...item, id: item?.id ?? crypto.randomUUID(), name: name.trim(), quantity: quantity.trim() || undefined, unit: unit.trim() || undefined, category: category || undefined, store: store.trim() || undefined, tag: tag || undefined, isDone: item?.isDone ?? false });
  }
  return <GroceryDialog title={item ? "Edit item" : "Add item"} onCancel={onCancel}><form className="mt-5 grid gap-4" onSubmit={submit}>
    <label className="grid gap-2 text-xs">Item name<input autoFocus required maxLength={100} className={fieldClass} value={name} onChange={(event) => setName(event.target.value)} /></label>
    <div className="grid grid-cols-2 gap-3"><label className="grid gap-2 text-xs">Quantity<input className={fieldClass} value={quantity} onChange={(event) => setQuantity(event.target.value)} /></label><label className="grid gap-2 text-xs">Unit<input className={fieldClass} value={unit} onChange={(event) => setUnit(event.target.value)} /></label></div>
    <label className="grid gap-2 text-xs">Category<select className={fieldClass} value={category} onChange={(event) => setCategory(event.target.value as GroceryCategory | "")}><option value="">No category</option>{categories.map((value) => <option key={value}>{value}</option>)}</select></label>
    <label className="grid gap-2 text-xs">Store<input className={fieldClass} value={store} onChange={(event) => setStore(event.target.value)} /></label>
    <label className="grid gap-2 text-xs">Tag<select className={fieldClass} value={tag} onChange={(event) => setTag(event.target.value as GroceryItemTag | "")}><option value="">No tag</option>{tags.map((value) => <option key={value}>{value}</option>)}</select></label>
    <div className="flex justify-end gap-3"><Button variant="secondary" onClick={onCancel}>Cancel</Button><Button type="submit">Save item</Button></div>
  </form></GroceryDialog>;
}

export function ConfirmDialog({ title, message, action, onCancel, onConfirm }: { title: string; message: string; action: string; onCancel: () => void; onConfirm: () => void }) {
  return <GroceryDialog title={title} onCancel={onCancel}><p className="mt-4 text-xs leading-5 text-[var(--text-muted)]">{message}</p><div className="mt-6 flex justify-end gap-3"><Button variant="secondary" onClick={onCancel}>Cancel</Button><Button onClick={onConfirm}>{action}</Button></div></GroceryDialog>;
}
