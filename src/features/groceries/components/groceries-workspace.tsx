"use client";

import type { FormEvent, ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";

import {
  AppShell,
  Button,
  Card,
  Panel,
  SectionHeader,
} from "@/components/design-system";

import { createSeedExpenses } from "@/features/finance/data";
import { saveStoredExpenses } from "@/features/finance/storage";
import type { Expense } from "@/features/finance/types";
import { formatDateInput } from "@/features/finance/utils";
import { ConfirmDialog, ItemDialog, TextDialog } from "./grocery-dialogs";

const storageKey = "life-os.groceries.lists";
import type {
  GroceryGrouping,
  GroceryItem,
  GroceryItemTag,
  GroceryList,
  GroceryListStatusFilter,
} from "../types";

const listStatusFilters: GroceryListStatusFilter[] = [
  "Active",
  "Completed",
  "Archived",
];

const tagFilters: Array<"All" | GroceryItemTag> = [
  "All",
  "Almost finished",
  "Still have",
  "Nice to have",
];

const groupingOptions: GroceryGrouping[] = ["Category", "Store"];

export function GroceriesWorkspace() {
  const [lists, setLists] = useState<GroceryList[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [storageError, setStorageError] = useState("");
  const [selectedListId, setSelectedListId] = useState("");
  const [dialog, setDialog] = useState<"list" | "rename" | "item" | "total" | "complete" | "remove-item" | "delete-list" | "send" | null>(null);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      const saved: unknown = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(saved)) throw new Error("Invalid grocery data");
      window.queueMicrotask(() => { setLists(saved as GroceryList[]); setLoaded(true); });
    } catch {
      window.queueMicrotask(() => setStorageError("Unable to load grocery lists. Your saved data was not changed."));
    }
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try { window.localStorage.setItem(storageKey, JSON.stringify(lists)); }
    catch { window.queueMicrotask(() => setStorageError("Unable to save grocery lists in this browser.")); }
  }, [lists, loaded]);
  const [listStatusFilter, setListStatusFilter] =
    useState<GroceryListStatusFilter>("Active");
  const [tagFilter, setTagFilter] = useState<"All" | GroceryItemTag>("All");
  const [grouping, setGrouping] = useState<GroceryGrouping>("Category");
  const [collapsedGroups, setCollapsedGroups] = useState<string[]>([]);
  const [purchaseItemId, setPurchaseItemId] = useState<string | null>(null);

  const visibleLists = useMemo(() => {
    return lists.filter((list) => list.status === listStatusFilter);
  }, [lists, listStatusFilter]);

  const selectedList =
    visibleLists.find((list) => list.id === selectedListId) ??
    visibleLists[0] ??
    null;
  const purchaseItem =
    selectedList?.items.find((item) => item.id === purchaseItemId) ?? null;
  const editingItem = selectedList?.items.find((item) => item.id === editingItemId);

  const visibleItems = useMemo(() => {
    if (!selectedList) {
      return [];
    }

    if (tagFilter === "All") {
      return selectedList.items;
    }

    return selectedList.items.filter((item) => item.tag === tagFilter);
  }, [selectedList, tagFilter]);

  const groupedItems = useMemo(() => {
    const groups = new Map<string, GroceryItem[]>();

    visibleItems.forEach((item) => {
      const key =
        grouping === "Category"
          ? item.category ?? "Uncategorized"
          : item.store ?? "No store";
      const currentItems = groups.get(key) ?? [];

      groups.set(key, [...currentItems, item]);
    });

    return Array.from(groups.entries());
  }, [grouping, visibleItems]);

  const activeItems = selectedList?.items.filter((item) => !item.isDone).length ?? 0;
  const completedItems = (selectedList?.items.length ?? 0) - activeItems;
  const progress =
    selectedList && selectedList.items.length > 0
      ? Math.round((completedItems / selectedList.items.length) * 100)
      : 0;

  function updateSelectedList(
    update: (currentList: GroceryList) => GroceryList,
  ) {
    if (!selectedList) return;
    setLists((currentLists) =>
      currentLists.map((list) =>
        list.id === selectedList.id ? update(list) : list,
      ),
    );
  }

  function toggleItemDone(itemId: string) {
    updateSelectedList((currentList) => ({
      ...currentList,
      items: currentList.items.map((item) =>
        item.id === itemId ? { ...item, isDone: !item.isDone } : item,
      ),
    }));
  }

  function markItemPurchased(
    itemId: string,
    purchase: {
      pricePaid: number;
      purchasedQuantity: string;
      purchasedUnit: string;
    },
  ) {
    updateSelectedList((currentList) => ({
      ...currentList,
      items: currentList.items.map((item) =>
        item.id === itemId
          ? {
              ...item,
              isDone: true,
              pricePaid: purchase.pricePaid,
              purchasedQuantity: purchase.purchasedQuantity,
              purchasedUnit: purchase.purchasedUnit,
            }
          : item,
      ),
    }));
    setPurchaseItemId(null);
  }

  function toggleShoppingStatus() {
    if (selectedList) setSelectedListId(selectedList.id);
    updateSelectedList((currentList) => ({
      ...currentList,
      status: currentList.status === "Active" ? "Completed" : "Active",
    }));
    if (selectedList?.status !== "Active") setListStatusFilter("Active");
  }

  function sendToExpenses() {
    if (!selectedList || !selectedList.total || selectedList.sentToExpenses) return;
    try {
      const expenseId = `grocery-list-${selectedList.id}`;
      const stored = window.localStorage.getItem("life-os.finance.expenses");
      const parsed: unknown = stored ? JSON.parse(stored) : createSeedExpenses();
      if (!Array.isArray(parsed)) throw new Error("Invalid expense data");
      const expenses = parsed as Expense[];
      if (!expenses.some((expense) => expense.id === expenseId)) {
        saveStoredExpenses([...expenses, { id: expenseId, name: selectedList.name, amount: selectedList.total, date: formatDateInput(new Date()), ownership: selectedList.ownership, category: "Groceries", frequency: "One-time", tagIds: [] }]);
      }
      updateSelectedList((list) => ({ ...list, sentToExpenses: true }));
      setDialog(null);
    } catch {
      setStorageError("Unable to create the expense. Please try again.");
      setDialog(null);
    }
  }

  function archiveSelectedList() {
    if (selectedList) setSelectedListId(selectedList.id);
    updateSelectedList((currentList) => ({
      ...currentList,
      status: "Archived",
    }));
    setListStatusFilter("Archived");
  }

  function toggleGroup(groupName: string) {
    setCollapsedGroups((currentGroups) =>
      currentGroups.includes(groupName)
        ? currentGroups.filter((group) => group !== groupName)
        : [...currentGroups, groupName],
    );
  }

  return (
    <AppShell activeItem="Groceries">
      <div className="flex min-h-full flex-col gap-6">
        <header className="flex items-start justify-between gap-6 max-md:flex-col">
          <div className="max-w-[700px]">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
              Life OS
            </p>
            <h1 className="mt-3 font-[family-name:var(--font-display)] text-[48px] font-medium leading-[0.98] text-[var(--text-primary)] sm:text-[60px]">
              Groceries
            </h1>
            <p className="mt-4 max-w-[560px] text-[13px] leading-6 text-[var(--text-muted)]">
              Plan the next shopping run, keep grocery lists tidy, and send the
              final total to Finance when it is ready.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 max-md:justify-start">
            <Button variant="secondary" disabled={!loaded} onClick={() => setDialog("list")}>Add list</Button>
            <Button disabled={!loaded || !selectedList} onClick={() => { setEditingItemId(null); setDialog("item"); }}>Add item</Button>
          </div>
        </header>

        {storageError ? <p role="alert" className="text-sm text-red-700">{storageError}</p> : null}
        {selectedList ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard label="Current list" value={selectedList.name} />
          <MetricCard label="Still needed" value={`${activeItems} items`} />
          <MetricCard label="Picked up" value={`${completedItems} done`} />
          <MetricCard
            label="Shopping total"
            value={formatCurrency(selectedList.total)}
          />
        </div> : null}

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[260px_minmax(0,1fr)] 2xl:grid-cols-[260px_minmax(0,1fr)_320px]">
          <Panel className="h-fit rounded-[var(--radius-md)]">
            <SectionHeader title="Lists" action={`${visibleLists.length} shown`} />

            <div
              className="mt-5 grid grid-cols-3 rounded-[var(--radius-action)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-1"
              aria-label="Grocery list status"
            >
              {listStatusFilters.map((filter) => {
                const isSelected = listStatusFilter === filter;

                return (
                  <button
                    key={filter}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setListStatusFilter(filter)}
                    className={`min-h-9 rounded-[10px] px-2 text-[10px] font-medium transition ${
                      isSelected
                        ? "bg-[var(--surface-focal)] text-[var(--color-action-primary)]"
                        : "text-[var(--text-muted)] hover:bg-[var(--surface-subtle)]"
                    }`}
                  >
                    {filter}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 space-y-2">
              {visibleLists.map((list) => {
                const isSelected = list.id === selectedList?.id;
                const openCount = list.items.filter(
                  (item) => !item.isDone,
                ).length;

                return (
                  <button
                    key={list.id}
                    type="button"
                    onClick={() => setSelectedListId(list.id)}
                    className={`w-full rounded-[var(--radius-action)] border p-4 text-left transition ${
                      isSelected
                        ? "border-[var(--action-hover-border)] bg-[var(--surface-focal)]"
                        : "border-[var(--border-subtle)] bg-[var(--surface-raised)] hover:bg-[var(--surface-subtle)]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="text-[13px] font-medium leading-5">
                          {list.name}
                        </h2>
                        <p className="mt-1 text-[11px] leading-4 text-[var(--text-muted)]">
                          {list.dateLabel} / {openCount} still needed
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <SoftPill
                        label={
                          list.sentToExpenses ? "Expense created" : "Not sent"
                        }
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </Panel>

          {selectedList ? <><Panel className="rounded-[var(--radius-md)]">
            <div className="flex flex-wrap items-start justify-between gap-5">
              <div className="min-w-0">
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  {selectedList.status === "Active" ? "Active shopping run" : selectedList.status === "Completed" ? "Completed shopping run" : "Archived shopping list"}
                </p>
                <h2 className="mt-2 text-[24px] font-medium leading-8">
                  {selectedList.name}
                </h2>
                <div className="mt-3 flex gap-3"><button className="text-[11px] text-[var(--color-action-primary)] underline underline-offset-4" onClick={() => setDialog("rename")}>Rename list</button><button className="text-[11px] text-[var(--text-muted)] underline underline-offset-4" onClick={() => setDialog("delete-list")}>Delete list</button></div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <StatusPill label={selectedList.status} tone={selectedList.status} />
                  <SoftPill label={`${progress}% complete`} />
                </div>
              </div>

              <div
                className="grid rounded-[var(--radius-action)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-1 max-sm:w-full max-sm:grid-cols-2 sm:inline-grid sm:grid-flow-col"
                aria-label="Group grocery items"
              >
                {groupingOptions.map((option) => {
                  const isSelected = grouping === option;

                  return (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setGrouping(option)}
                      className={`min-h-9 rounded-[10px] px-4 text-[11px] font-medium transition ${
                        isSelected
                          ? "bg-[var(--surface-focal)] text-[var(--color-action-primary)]"
                          : "text-[var(--text-muted)] hover:bg-[var(--surface-subtle)]"
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              className="mt-6 flex flex-wrap gap-2"
              aria-label="Grocery item tag filter"
            >
              {tagFilters.map((filter) => {
                const isSelected = tagFilter === filter;

                return (
                  <button
                    key={filter}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setTagFilter(filter)}
                    className={`min-h-10 rounded-[var(--radius-action)] border px-4 text-[11px] font-medium transition ${
                      isSelected
                        ? "border-[var(--color-action-primary)] bg-[var(--surface-focal)] text-[var(--color-action-primary)]"
                        : "border-[var(--border-subtle)] bg-[var(--surface-raised)] text-[var(--text-muted)] hover:border-[var(--action-hover-border)]"
                    }`}
                  >
                    {filter}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 space-y-6">
              {groupedItems.length > 0 ? (
                groupedItems.map(([groupName, items]) => (
                  <section key={groupName}>
                    <CollapsibleGroupHeader
                      count={items.length}
                      isCollapsed={collapsedGroups.includes(groupName)}
                      title={groupName}
                      onToggle={() => toggleGroup(groupName)}
                    />
                    {collapsedGroups.includes(groupName) ? null : (
                      <div className="mt-2 divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
                        {items.map((item) => (
                          <GroceryItemRow
                            key={item.id}
                            item={item}
                            onMarkPurchased={() => setPurchaseItemId(item.id)}
                            onToggleDone={() => toggleItemDone(item.id)}
                            onEdit={() => { setEditingItemId(item.id); setDialog("item"); }}
                            onRemove={() => { setEditingItemId(item.id); setDialog("remove-item"); }}
                          />
                        ))}
                      </div>
                    )}
                  </section>
                ))
              ) : (
                <div className="grid min-h-[220px] place-items-center rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-6 text-center">
                  <div>
                    <p className="text-[13px] font-medium leading-5">
                      {selectedList.items.length ? "No items match this filter." : "What do you need to pick up?"}
                    </p>
                    <p className="mt-2 text-[11px] leading-5 text-[var(--text-muted)]">
                      {selectedList.items.length ? "Clear the filter to see all items." : "Add your first grocery item to this list."}
                    </p>
                    <div className="mt-4"><Button onClick={() => { if (selectedList.items.length) setTagFilter("All"); else { setEditingItemId(null); setDialog("item"); } }}>{selectedList.items.length ? "Clear filter" : "Add item"}</Button></div>
                  </div>
                </div>
              )}
            </div>
          </Panel>

          <aside className="min-w-0 space-y-6 xl:col-span-2 xl:grid xl:grid-cols-2 xl:gap-6 xl:space-y-0 2xl:col-span-1 2xl:block 2xl:space-y-6">
            <Card>
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">
                Shopping run
              </p>
              <p className="mt-3 text-[32px] font-medium leading-10 text-[var(--text-primary)]">
                {formatCurrency(selectedList.total)}
              </p>
              <p className="mt-2 text-[11px] leading-5 text-[var(--text-muted)]">
                Total is entered manually after checkout. It does not calculate
                prices from individual items.
              </p>

              <div className="mt-5 grid grid-cols-[1fr_auto] items-center gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--background-page)] px-4 py-3">
                <div>
                  <p className="text-[11px] leading-4 text-[var(--text-muted)]">
                    Finance status
                  </p>
                  <p className="mt-1 text-[12px] font-medium leading-5">
                    {selectedList.sentToExpenses
                      ? "Expense already created"
                      : selectedList.total ? "Ready to send" : "Add a total to send"}
                  </p>
                </div>
                <span
                  className={`size-3 rounded-full ${
                    selectedList.sentToExpenses
                      ? "bg-[var(--accent-green)]"
                      : "bg-[var(--accent-amber)]"
                  }`}
                  aria-hidden="true"
                />
              </div>
              {selectedList.sentToExpenses ? <p className="mt-3 text-[11px] leading-5 text-[var(--text-muted)]">Changing this total will not update the expense already created.</p> : null}

              <div className="mt-5 grid gap-3">
                <Button variant="ghost" onClick={() => setDialog("total")}>
                  {selectedList.total !== undefined ? "Edit total" : "Add total"}
                </Button>
                <Button variant="secondary" onClick={() => selectedList.status === "Active" ? setDialog("complete") : toggleShoppingStatus()}>
                  {selectedList.status === "Active"
                    ? "Complete shopping"
                    : "Reactivate shopping"}
                </Button>
                <Button
                  onClick={() => setDialog("send")}
                  disabled={!selectedList.total || selectedList.sentToExpenses}
                  className="disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Send to expenses
                </Button>
                <Button
                  variant="ghost"
                  onClick={archiveSelectedList}
                  disabled={selectedList.status === "Archived"}
                  className="disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Archive list
                </Button>
              </div>
            </Card>

            <Card>
              <SectionHeader title="Stores" action="Visible grouping" />
              <div className="mt-5 space-y-3">
                {getStoreSummary(selectedList).map((store) => (
                  <div
                    key={store.name}
                    className="flex items-center justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--background-page)] px-4 py-3"
                  >
                    <p className="text-[12px] font-medium leading-5">
                      {store.name}
                    </p>
                    <p className="text-[11px] leading-4 text-[var(--text-muted)]">
                      {store.count} items
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          </aside></> : <Panel className="rounded-[var(--radius-md)] 2xl:col-span-2"><div className="grid min-h-[320px] place-items-center text-center"><div><h2 className="text-xl font-medium">{!loaded && !storageError ? "Loading lists..." : listStatusFilter === "Active" ? (lists.length ? "No active shopping lists" : "Your next shopping run starts here") : listStatusFilter === "Completed" ? "No completed shopping runs yet" : "Nothing archived yet"}</h2><p className="mt-3 text-xs text-[var(--text-muted)]">{listStatusFilter === "Active" ? "Create a list when you are ready to plan your next shopping run." : "Your active lists are still available."}</p><div className="mt-5">{loaded ? <Button onClick={() => listStatusFilter === "Active" ? setDialog("list") : setListStatusFilter("Active")}>{listStatusFilter === "Active" ? "Add list" : "View active lists"}</Button> : null}</div></div></div></Panel>}
        </div>
      </div>

      {dialog === "list" ? <TextDialog title="Add list" label="List name" onCancel={() => setDialog(null)} onSave={(name) => { const id = crypto.randomUUID(); setLists((current) => [{ id, name, ownership: "Personal", status: "Active", dateLabel: new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date()), sentToExpenses: false, items: [] }, ...current]); setSelectedListId(id); setListStatusFilter("Active"); setDialog(null); }} /> : null}
      {dialog === "rename" && selectedList ? <TextDialog title="Rename list" label="List name" initial={selectedList.name} onCancel={() => setDialog(null)} onSave={(name) => { updateSelectedList((list) => ({ ...list, name })); setDialog(null); }} /> : null}
      {dialog === "item" && selectedList ? <ItemDialog item={editingItem} onCancel={() => setDialog(null)} onSave={(item) => { updateSelectedList((list) => ({ ...list, items: editingItem ? list.items.map((current) => current.id === item.id ? item : current) : [...list.items, item] })); setDialog(null); }} /> : null}
      {dialog === "total" && selectedList ? <TextDialog title="Shopping total" label="Total paid" numeric initial={selectedList.total === undefined ? "" : String(selectedList.total)} onCancel={() => setDialog(null)} onSave={(value) => { updateSelectedList((list) => ({ ...list, total: Number(value) })); setDialog(null); }} /> : null}
      {dialog === "complete" ? <ConfirmDialog title="Complete shopping?" message="This shopping run will move to your completed lists. You can reactivate it later." action="Complete shopping" onCancel={() => setDialog(null)} onConfirm={() => { toggleShoppingStatus(); setListStatusFilter("Completed"); setDialog(null); }} /> : null}
      {dialog === "remove-item" && editingItem ? <ConfirmDialog title="Remove item?" message={`Remove ${editingItem.name} from this list?`} action="Remove" onCancel={() => setDialog(null)} onConfirm={() => { updateSelectedList((list) => ({ ...list, items: list.items.filter((item) => item.id !== editingItem.id) })); setDialog(null); }} /> : null}
      {dialog === "delete-list" && selectedList ? <ConfirmDialog title="Delete list?" message={`Delete ${selectedList.name} and all its items? Any expense already created will remain in Finance.`} action="Delete list" onCancel={() => setDialog(null)} onConfirm={() => { setLists((current) => current.filter((list) => list.id !== selectedList.id)); setDialog(null); }} /> : null}
      {dialog === "send" && selectedList ? <ConfirmDialog title="Send to expenses?" message={`Create a ${formatCurrency(selectedList.total)} expense for ${selectedList.name}. Later edits to this total will not change the expense.`} action="Create expense" onCancel={() => setDialog(null)} onConfirm={sendToExpenses} /> : null}

      {purchaseItem ? (
        <PurchaseItemModal
          item={purchaseItem}
          onCancel={() => setPurchaseItemId(null)}
          onSave={(purchase) => markItemPurchased(purchaseItem.id, purchase)}
        />
      ) : null}
    </AppShell>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <Card className="min-h-[120px]">
      <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">{label}</p>
      <p className="mt-4 break-words text-[22px] font-medium leading-8 text-[var(--text-primary)]">
        {value}
      </p>
    </Card>
  );
}

function GroceryItemRow({
  item,
  onMarkPurchased,
  onToggleDone,
  onEdit,
  onRemove,
}: {
  item: GroceryItem;
  onMarkPurchased: () => void;
  onToggleDone: () => void;
  onEdit: () => void;
  onRemove: () => void;
}) {
  const quantity = [item.quantity, item.unit].filter(Boolean).join(" ");
  const purchasedQuantity = [item.purchasedQuantity, item.purchasedUnit]
    .filter(Boolean)
    .join(" ");

  return (
    <article
      className={`grid min-h-[84px] grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-4 px-3 py-3 transition hover:bg-[var(--surface-subtle)] max-md:grid-cols-[40px_minmax(0,1fr)] ${
        item.isDone ? "opacity-70" : ""
      }`}
    >
      <button
        type="button"
        aria-label={item.isDone ? "Mark item as needed" : "Mark item as done"}
        onClick={onToggleDone}
        className={`grid size-10 place-items-center rounded-[var(--radius-action)] border text-[12px] font-medium ${
          item.isDone
            ? "border-[var(--color-action-primary)] bg-[var(--surface-focal)] text-[var(--color-action-primary)]"
            : "border-[var(--border-subtle)] bg-[var(--surface-raised)]"
        }`}
      >
        {item.isDone ? "OK" : ""}
      </button>

      <div className="min-w-0">
        <h3
          className={`text-[13px] font-medium leading-5 ${
            item.isDone ? "line-through decoration-[var(--text-muted)]" : ""
          }`}
        >
          {item.name}
        </h3>
        <p className="mt-1 text-[11px] leading-5 text-[var(--text-muted)]">
          {quantity || "No quantity"} / {item.store ?? "No store"}
        </p>
        {item.pricePaid !== undefined ? (
          <p className="mt-1 text-[11px] leading-5 text-[var(--text-muted)]">
            Bought {purchasedQuantity || quantity || "item"} for{" "}
            {formatCurrency(item.pricePaid)}
          </p>
        ) : null}
        <div className="mt-2 flex flex-wrap gap-2">
          {item.category ? <SoftPill label={item.category} /> : null}
          {item.tag ? <SoftPill label={item.tag} /> : null}
        </div>
      </div>

      <div className="flex min-w-0 items-center gap-2 justify-self-end max-md:col-span-2 max-md:w-full max-md:justify-end">
        {item.pricePaid !== undefined ? (
          <span className="mr-2 text-[16px] font-medium leading-6">
            {formatCurrency(item.pricePaid)}
          </span>
        ) : null}
        <GroceryActionButton
          label={`Mark ${item.name} as purchased`}
          onClick={onMarkPurchased}
        >
          <PurchasedIcon />
        </GroceryActionButton>
        <GroceryActionButton label={`Edit ${item.name}`} onClick={onEdit}>
          <PencilIcon />
        </GroceryActionButton>
        <GroceryActionButton label={`Remove ${item.name}`} onClick={onRemove}>
          <TrashIcon />
        </GroceryActionButton>
      </div>
    </article>
  );
}

function StatusPill({
  label,
  tone,
}: {
  label: string;
  tone: "Active" | "Completed" | "Archived";
}) {
  return (
    <span
      className={`shrink-0 rounded-full px-3 py-2 text-[10px] leading-3 ${
        tone === "Completed"
          ? "bg-[var(--accent-green-muted)] text-[var(--text-primary)]"
          : tone === "Archived"
            ? "bg-[var(--surface-content-muted)] text-[var(--text-muted)]"
          : "bg-[var(--accent-amber-muted)] text-[var(--text-primary)]"
      }`}
    >
      {label}
    </span>
  );
}

function CollapsibleGroupHeader({
  count,
  isCollapsed,
  onToggle,
  title,
}: {
  count: number;
  isCollapsed: boolean;
  onToggle: () => void;
  title: string;
}) {
  return (
    <button
      type="button"
      aria-expanded={!isCollapsed}
      onClick={onToggle}
      className="flex min-h-10 w-full flex-wrap items-center justify-between gap-3 rounded-[var(--radius-action)] px-1 text-left transition hover:bg-[var(--surface-subtle)]"
    >
      <span className="flex min-w-0 items-center gap-3">
        <span className="grid size-8 place-items-center rounded-[var(--radius-sm)] bg-[var(--surface-raised)] text-[12px]">
          {isCollapsed ? "+" : "-"}
        </span>
        <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--text-muted)]">
          {title}
        </span>
      </span>
      <span className="text-[11px] leading-4 text-[var(--text-muted)]">
        {count} items
      </span>
    </button>
  );
}

function GroceryActionButton({
  children,
  label,
  onClick,
}: {
  children: ReactNode;
  label: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="grid size-9 shrink-0 place-items-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-raised)] text-[var(--text-primary)] transition hover:border-[var(--color-action-primary)] hover:bg-[var(--surface-subtle)]"
    >
      {children}
    </button>
  );
}

function PurchaseItemModal({
  item,
  onCancel,
  onSave,
}: {
  item: GroceryItem;
  onCancel: () => void;
  onSave: (purchase: {
    pricePaid: number;
    purchasedQuantity: string;
    purchasedUnit: string;
  }) => void;
}) {
  const [purchasedQuantity, setPurchasedQuantity] = useState(
    item.purchasedQuantity ?? item.quantity ?? "1",
  );
  const [purchasedUnit, setPurchasedUnit] = useState(
    item.purchasedUnit ?? item.unit ?? "units",
  );
  const [pricePaid, setPricePaid] = useState(
    item.pricePaid !== undefined ? String(item.pricePaid) : "",
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedPrice = Number(pricePaid);

    if (!pricePaid.trim() || !Number.isFinite(parsedPrice) || parsedPrice < 0) {
      return;
    }

    onSave({
      pricePaid: parsedPrice,
      purchasedQuantity,
      purchasedUnit,
    });
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[var(--overlay-scrim)] px-4 py-8 backdrop-blur-[10px]">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="purchase-item-title"
        className="w-full max-w-[480px] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-content)] shadow-[var(--shadow-dialog)]"
      >
        <div className="border-b border-[var(--border-subtle)] px-6 py-5">
          <p className="text-[11px] leading-4 text-[var(--text-muted)]">
            Purchased item
          </p>
          <h2
            id="purchase-item-title"
            className="mt-2 text-[20px] font-medium leading-7 text-[var(--text-primary)]"
          >
            Confirm {item.name}
          </h2>
        </div>

        <form className="grid gap-4 px-6 py-5" onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-3">
            <label className="grid gap-2">
              <span className="text-[11px] leading-4 text-[var(--text-muted)]">
                Units bought
              </span>
              <input
                className="min-h-12 rounded-[var(--radius-action)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] px-4 text-[12px] text-[var(--text-primary)] outline-none focus:border-[var(--color-action-primary)]"
                value={purchasedQuantity}
                onChange={(event) => setPurchasedQuantity(event.target.value)}
              />
            </label>
            <label className="grid gap-2">
              <span className="text-[11px] leading-4 text-[var(--text-muted)]">
                Unit
              </span>
              <input
                className="min-h-12 rounded-[var(--radius-action)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] px-4 text-[12px] text-[var(--text-primary)] outline-none focus:border-[var(--color-action-primary)]"
                value={purchasedUnit}
                onChange={(event) => setPurchasedUnit(event.target.value)}
              />
            </label>
          </div>

          <label className="grid gap-2">
            <span className="text-[11px] leading-4 text-[var(--text-muted)]">
              Price paid
            </span>
            <input
              className="min-h-12 rounded-[var(--radius-action)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] px-4 text-[12px] text-[var(--text-primary)] outline-none focus:border-[var(--color-action-primary)]"
              inputMode="decimal"
              type="number" min="0" step="0.01" required
              placeholder="$0.00"
              value={pricePaid}
              onChange={(event) => setPricePaid(event.target.value)}
            />
          </label>

          <div className="mt-2 grid grid-cols-2 gap-3">
            <Button type="button" variant="secondary" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit">Save purchase</Button>
          </div>
        </form>
      </section>
    </div>
  );
}

function PencilIcon() {
  return (
    <svg
      aria-hidden="true"
      className="size-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg
      aria-hidden="true"
      className="size-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
    >
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="M6 6l1 15h10l1-15" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
    </svg>
  );
}

function PurchasedIcon() {
  return (
    <svg
      aria-hidden="true"
      className="size-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
    >
      <path d="M4 7h16l-1.5 12h-13Z" />
      <path d="M8 7a4 4 0 0 1 8 0" />
      <path d="m9 13 2 2 4-4" />
    </svg>
  );
}

function SoftPill({ label }: { label: string }) {
  return (
    <span className="rounded-full bg-[var(--color-action-secondary)] px-3 py-2 text-[10px] leading-3 text-[var(--text-muted)]">
      {label}
    </span>
  );
}

function formatCurrency(value?: number) {
  if (typeof value !== "number") {
    return "No total";
  }

  return new Intl.NumberFormat("en-US", {
    currency: "USD",
    style: "currency",
  }).format(value);
}

function getStoreSummary(list: GroceryList) {
  const stores = new Map<string, number>();

  list.items.forEach((item) => {
    const store = item.store ?? "No store";

    stores.set(store, (stores.get(store) ?? 0) + 1);
  });

  return Array.from(stores.entries()).map(([name, count]) => ({
    count,
    name,
  }));
}
