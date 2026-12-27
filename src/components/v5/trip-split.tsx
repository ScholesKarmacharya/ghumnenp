"use client";

import Image from "next/image";
import { useEffect, useMemo, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { moneyFromNpr, nepalToday } from "@/features/search/query";
import { compressPhoto } from "@/features/v5/journal";
import {
  computeBalances,
  equalSplit,
  exactSplit,
  expenseCategories,
  formatNprMinor,
  parseSplitSidecar,
  percentSplit,
  shareSplit,
  suggestSettlements,
  type Allocation,
  type ExpenseCategory,
  type Settlement,
  type SplitExpense,
  type SplitSidecar,
} from "@/features/v5/split";

const storageKey = (groupId: string) => `ghumne.trip-split.v1:${groupId}`;

type SplitMode = "equal" | "exact" | "percent" | "shares";

export function TripSplitPanel({
  groupId,
  members,
  disabled = false,
}: {
  groupId: string;
  members: readonly string[];
  disabled?: boolean;
}) {
  const memberIds = useMemo(() => [...members], [members]);
  const memberSet = useMemo(() => new Set(memberIds), [memberIds]);
  const [sidecar, setSidecar] = useState<SplitSidecar>({
    expenses: [],
    settlements: [],
  });
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<string | undefined>(undefined);
  const [receiptError, setReceiptError] = useState("");
  const [mode, setMode] = useState<SplitMode>("equal");

  useEffect(() => {
    let mounted = true;
    void Promise.resolve().then(() => {
      if (!mounted) return;
      try {
        setSidecar(
          parseSplitSidecar(
            window.localStorage.getItem(storageKey(groupId)),
            memberSet,
          ),
        );
      } catch {
        setSidecar({ expenses: [], settlements: [] });
      }
    });
    return () => {
      mounted = false;
    };
  }, [groupId, memberSet]);

  function persist(next: SplitSidecar) {
    setSidecar(next);
    try {
      window.localStorage.setItem(storageKey(groupId), JSON.stringify(next));
      setNotice("Saved privately on this device.");
    } catch {
      setNotice(
        "Device storage is full or unavailable — changes kept for this visit only.",
      );
    }
  }

  const balances = useMemo(
    () => computeBalances(memberIds, sidecar.expenses, sidecar.settlements),
    [memberIds, sidecar],
  );
  const suggestions = useMemo(() => suggestSettlements(balances), [balances]);
  const totalMinor = sidecar.expenses.reduce(
    (sum, expense) => sum + expense.amountMinor,
    0,
  );
  const settledMinor = sidecar.settlements.reduce(
    (sum, settlement) => sum + settlement.amountMinor,
    0,
  );

  const editingExpense = editingId
    ? sidecar.expenses.find((expense) => expense.id === editingId)
    : undefined;

  async function onReceipt(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    setReceiptError("");
    try {
      setReceipt(await compressPhoto(file, 900));
    } catch (caught) {
      setReceiptError(
        caught instanceof Error
          ? caught.message
          : "That receipt could not be added.",
      );
    }
  }

  function submitExpense(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = event.currentTarget;
    const data = new FormData(form);
    const title = String(data.get("title") ?? "").trim();
    const amountMinor = moneyFromNpr(String(data.get("amount") ?? ""));
    const date = String(data.get("date") ?? "");
    const category = String(data.get("category") ?? "Other") as ExpenseCategory;
    const payerIds = memberIds.filter(
      (member) => data.get(`payer-${member}`) === "on",
    );
    if (!title) return setError("Give the expense a title.");
    if (!amountMinor || amountMinor <= 0)
      return setError("Enter an amount greater than zero.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date))
      return setError("Choose the expense date.");
    if (payerIds.length === 0)
      return setError("Select at least one person who paid.");

    let allocations: Allocation[] | null = null;
    if (mode === "equal") {
      const participants = memberIds.filter(
        (member) => data.get(`participant-${member}`) === "on",
      );
      if (participants.length === 0)
        return setError("Select at least one participant to split between.");
      allocations = equalSplit(amountMinor, participants);
    } else if (mode === "exact") {
      const parts = memberIds.flatMap((member) => {
        const minor = moneyFromNpr(String(data.get(`exact-${member}`) ?? ""));
        return minor === null ? [] : [{ memberId: member, amountMinor: minor }];
      });
      allocations = exactSplit(amountMinor, parts, memberSet);
      if (!allocations)
        return setError(
          "Exact amounts must add up to the expense total exactly.",
        );
    } else if (mode === "percent") {
      const parts = memberIds.map((member) => ({
        memberId: member,
        percent: Number(data.get(`percent-${member}`) ?? 0),
      }));
      allocations = percentSplit(amountMinor, parts);
      if (!allocations)
        return setError("Percentages must be whole numbers adding up to 100.");
    } else {
      const parts = memberIds.map((member) => ({
        memberId: member,
        shares: Number(data.get(`shares-${member}`) ?? 0),
      }));
      allocations = shareSplit(amountMinor, parts);
      if (!allocations)
        return setError(
          "Each share must be greater than zero for participants.",
        );
    }

    const expense: SplitExpense = {
      id: editingExpense?.id ?? crypto.randomUUID(),
      title,
      amountMinor,
      date,
      category: expenseCategories.includes(category) ? category : "Other",
      payerIds,
      allocations: allocations.filter((a) => a.amountMinor > 0),
      ...(receipt
        ? { receiptDataUrl: receipt }
        : editingExpense?.receiptDataUrl
          ? { receiptDataUrl: editingExpense.receiptDataUrl }
          : {}),
    };
    persist({
      ...sidecar,
      expenses: editingExpense
        ? sidecar.expenses.map((e) => (e.id === expense.id ? expense : e))
        : [...sidecar.expenses, expense],
    });
    setEditingId(null);
    setReceipt(undefined);
    form.reset();
  }

  function recordSettlement(fromId: string, toId: string, amountMinor: number) {
    const duplicate = sidecar.settlements.some(
      (s) =>
        s.fromId === fromId &&
        s.toId === toId &&
        s.amountMinor === amountMinor &&
        s.date === nepalToday(),
    );
    if (duplicate) {
      setError("That settlement is already recorded today.");
      return;
    }
    persist({
      ...sidecar,
      settlements: [
        ...sidecar.settlements,
        {
          id: crypto.randomUUID(),
          fromId,
          toId,
          amountMinor,
          date: nepalToday(),
        },
      ],
    });
  }

  function submitManualSettlement(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const data = new FormData(event.currentTarget);
    const fromId = String(data.get("from") ?? "");
    const toId = String(data.get("to") ?? "");
    const amountMinor = moneyFromNpr(String(data.get("amount") ?? ""));
    const date = String(data.get("date") ?? nepalToday());
    if (!fromId || !toId || fromId === toId)
      return setError("Choose who paid whom — they must be different people.");
    if (!amountMinor || amountMinor <= 0)
      return setError("Enter a settlement amount greater than zero.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date))
      return setError("Choose the settlement date.");
    const settlement: Settlement = {
      id: crypto.randomUUID(),
      fromId,
      toId,
      amountMinor,
      date,
      note:
        String(data.get("note") ?? "")
          .trim()
          .slice(0, 200) || undefined,
    };
    persist({ ...sidecar, settlements: [...sidecar.settlements, settlement] });
    event.currentTarget.reset();
  }

  function exportSummary() {
    const lines = [
      "Ghumne Trip Split — local demo export",
      "Recording a settlement does not transfer money.",
      "",
      `Total expenses: ${formatNprMinor(totalMinor)}`,
      `Settlements recorded: ${formatNprMinor(settledMinor)}`,
      "",
      "Balances (positive = is owed):",
      ...memberIds.map(
        (id) => `- ${id}: ${formatNprMinor(balances.get(id) ?? 0)}`,
      ),
      "",
      "Expenses:",
      ...sidecar.expenses.map(
        (e) =>
          `- ${e.date} · ${e.title} · ${formatNprMinor(e.amountMinor)} · ${e.category} · paid by ${e.payerIds.join(", ")}`,
      ),
      "",
      "Settlements:",
      ...sidecar.settlements.map(
        (s) =>
          `- ${s.date} · ${s.fromId} → ${s.toId} · ${formatNprMinor(s.amountMinor)}${s.note ? ` · ${s.note}` : ""}`,
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "ghumne-trip-split.txt";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  if (memberIds.length === 0) return null;

  const amountInputs = (prefix: string, suffix: string, defaults: number[]) =>
    memberIds.map((member, index) => (
      <Input
        key={member}
        id={`split-${prefix}-${index}`}
        name={`${prefix}-${member}`}
        label={`${member} (${suffix})`}
        type="number"
        min={0}
        step={prefix === "exact" ? "0.01" : "1"}
        defaultValue={defaults[index] ?? ""}
      />
    ));

  return (
    <section
      aria-labelledby="trip-split-title"
      className="min-w-0 space-y-5 rounded-card border border-border bg-surface p-5 shadow-card sm:p-6"
    >
      <div>
        <h2
          id="trip-split-title"
          className="font-display text-heading font-semibold text-primary"
        >
          Trip Split
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-muted">
          Local demo on this device — recording a settlement does not transfer
          money. Balances are calculated only from expenses recorded below.
        </p>
      </div>

      {notice && (
        <p
          role="status"
          className="rounded-control border border-border bg-home-inset px-4 py-3 text-sm text-primary"
        >
          {notice}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="rounded-control border border-danger bg-danger-surface px-4 py-3 text-sm text-danger"
        >
          {error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <p className="text-sm text-muted">Total expenses</p>
          <p className="mt-1 text-xl font-semibold text-primary">
            {formatNprMinor(totalMinor)}
          </p>
        </div>
        <div>
          <p className="text-sm text-muted">Settled so far</p>
          <p className="mt-1 text-xl font-semibold text-primary">
            {formatNprMinor(settledMinor)}
          </p>
        </div>
        <div>
          <p className="text-sm text-muted">Expenses</p>
          <p className="mt-1 text-xl font-semibold text-primary">
            {sidecar.expenses.length}
          </p>
        </div>
      </div>

      <div>
        <h3 className="font-medium text-primary">Balances</h3>
        <ul className="mt-2 space-y-1.5 text-sm">
          {memberIds.map((member) => {
            const balance = balances.get(member) ?? 0;
            return (
              <li
                key={member}
                className="flex items-center justify-between gap-3 rounded-control bg-home-inset px-3 py-2"
              >
                <span className="font-medium text-foreground">{member}</span>
                <span
                  className={
                    balance > 0
                      ? "font-semibold text-success"
                      : balance < 0
                        ? "font-semibold text-danger"
                        : "text-muted"
                  }
                >
                  {balance === 0
                    ? "settled"
                    : balance > 0
                      ? `is owed ${formatNprMinor(balance)}`
                      : `owes ${formatNprMinor(-balance)}`}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      {suggestions.length > 0 && (
        <div>
          <h3 className="font-medium text-primary">Suggested settlements</h3>
          <ul className="mt-2 space-y-2">
            {suggestions.map((suggestion, index) => (
              <li
                key={index}
                className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-border px-3 py-2 text-sm"
              >
                <span>
                  {suggestion.fromId} → {suggestion.toId} ·{" "}
                  <strong>{formatNprMinor(suggestion.amountMinor)}</strong>
                </span>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={disabled}
                  onClick={() =>
                    recordSettlement(
                      suggestion.fromId,
                      suggestion.toId,
                      suggestion.amountMinor,
                    )
                  }
                >
                  Record payment
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <form
        key={editingExpense?.id ?? "new"}
        onSubmit={submitExpense}
        onChange={() => setError("")}
        aria-label={editingExpense ? "Edit expense" : "Add expense"}
        className="space-y-4 rounded-control border border-border p-4"
      >
        <h3 className="font-medium text-primary">
          {editingExpense ? "Edit expense" : "Add expense"}
        </h3>
        <Input
          id="split-title"
          name="title"
          label="Expense title"
          required
          defaultValue={editingExpense?.title ?? ""}
          placeholder="e.g. Teahouse dinner in Marpha"
        />
        <div className="grid gap-4 sm:grid-cols-3">
          <Input
            id="split-amount"
            name="amount"
            type="number"
            label="Amount (NPR)"
            min="0.01"
            step="0.01"
            required
            defaultValue={
              editingExpense ? editingExpense.amountMinor / 100 : ""
            }
          />
          <Input
            id="split-date"
            name="date"
            type="date"
            label="Date"
            required
            defaultValue={editingExpense?.date ?? nepalToday()}
          />
          <Select
            id="split-category"
            name="category"
            label="Category"
            defaultValue={editingExpense?.category ?? "Other"}
          >
            {expenseCategories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </Select>
        </div>
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Paid by</legend>
          <div className="flex flex-wrap gap-2">
            {memberIds.map((member) => (
              <label
                key={member}
                className="home-choice justify-start gap-2 px-3 py-1.5"
              >
                <input
                  type="checkbox"
                  name={`payer-${member}`}
                  defaultChecked={
                    editingExpense
                      ? editingExpense.payerIds.includes(member)
                      : member === memberIds[0]
                  }
                  className="size-4 shrink-0 accent-primary"
                />
                <span className="text-sm">{member}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <Select
          id="split-mode"
          label="Split by"
          value={mode}
          onChange={(event) => setMode(event.currentTarget.value as SplitMode)}
        >
          <option value="equal">Equal split</option>
          <option value="exact">Exact amounts</option>
          <option value="percent">Percentage</option>
          <option value="shares">Custom shares</option>
        </Select>
        {mode === "equal" && (
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Split between</legend>
            <div className="flex flex-wrap gap-2">
              {memberIds.map((member) => (
                <label
                  key={member}
                  className="home-choice justify-start gap-2 px-3 py-1.5"
                >
                  <input
                    type="checkbox"
                    name={`participant-${member}`}
                    defaultChecked
                    className="size-4 shrink-0 accent-primary"
                  />
                  <span className="text-sm">{member}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
        {mode === "exact" &&
          amountInputs(
            "exact",
            "NPR",
            memberIds.map(() => 0),
          )}
        {mode === "percent" &&
          amountInputs(
            "percent",
            "%",
            memberIds.map(() => Math.floor(100 / memberIds.length)),
          )}
        {mode === "shares" &&
          amountInputs(
            "shares",
            "shares",
            memberIds.map(() => 1),
          )}
        <div>
          <label htmlFor="split-receipt" className="mb-2 block font-medium">
            Receipt photo (optional, local only)
          </label>
          <input
            id="split-receipt"
            type="file"
            accept="image/*"
            onChange={onReceipt}
            className="block w-full max-w-md text-sm text-muted file:mr-3 file:rounded-control file:border-0 file:bg-primary file:px-3 file:py-2 file:font-semibold file:text-white"
          />
          {receiptError && (
            <p role="alert" className="mt-1 text-sm text-danger">
              {receiptError}
            </p>
          )}
          {(receipt ?? editingExpense?.receiptDataUrl) && (
            <p className="mt-1 text-sm text-success">
              Receipt attached (kept on this device).
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={disabled}>
            {editingExpense ? "Save changes" : "Add expense"}
          </Button>
          {editingExpense && (
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setEditingId(null);
                setReceipt(undefined);
              }}
            >
              Cancel edit
            </Button>
          )}
        </div>
      </form>

      {sidecar.expenses.length > 0 && (
        <div>
          <h3 className="font-medium text-primary">Expense ledger</h3>
          <ul className="mt-2 space-y-2">
            {sidecar.expenses.map((expense) => (
              <li
                key={expense.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-border px-3 py-2 text-sm"
              >
                <span className="min-w-0">
                  <strong className="text-foreground">{expense.title}</strong>{" "}
                  <span className="text-muted">
                    · {expense.date} · {expense.category} ·{" "}
                    {formatNprMinor(expense.amountMinor)} · paid by{" "}
                    {expense.payerIds.join(", ")}
                  </span>
                </span>
                <span className="flex items-center gap-2">
                  {expense.receiptDataUrl && (
                    <span className="relative inline-block size-10 overflow-hidden rounded">
                      <Image
                        src={expense.receiptDataUrl}
                        alt=""
                        fill
                        sizes="40px"
                        className="object-cover"
                        unoptimized
                      />
                    </span>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={disabled}
                    onClick={() => {
                      setEditingId(expense.id);
                      setReceipt(undefined);
                    }}
                  >
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={disabled}
                    onClick={() =>
                      persist({
                        ...sidecar,
                        expenses: sidecar.expenses.filter(
                          (e) => e.id !== expense.id,
                        ),
                      })
                    }
                  >
                    Delete
                  </Button>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <form
        onSubmit={submitManualSettlement}
        aria-label="Record a settlement manually"
        className="space-y-4 rounded-control border border-border p-4"
      >
        <h3 className="font-medium text-primary">Record a settlement</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Select
            id="settle-from"
            name="from"
            label="From"
            required
            defaultValue=""
          >
            <option value="" disabled>
              Who paid?
            </option>
            {memberIds.map((member) => (
              <option key={member} value={member}>
                {member}
              </option>
            ))}
          </Select>
          <Select id="settle-to" name="to" label="To" required defaultValue="">
            <option value="" disabled>
              Who received?
            </option>
            {memberIds.map((member) => (
              <option key={member} value={member}>
                {member}
              </option>
            ))}
          </Select>
          <Input
            id="settle-amount"
            name="amount"
            type="number"
            label="Amount (NPR)"
            min="0.01"
            step="0.01"
            required
          />
          <Input
            id="settle-date"
            name="date"
            type="date"
            label="Date"
            required
            defaultValue={nepalToday()}
          />
        </div>
        <Input
          id="settle-note"
          name="note"
          label="Note (optional)"
          maxLength={200}
        />
        <Button type="submit" variant="secondary" disabled={disabled}>
          Record settlement
        </Button>
      </form>

      {sidecar.settlements.length > 0 && (
        <div>
          <h3 className="font-medium text-primary">Settlements recorded</h3>
          <ul className="mt-2 space-y-1.5 text-sm text-muted">
            {sidecar.settlements.map((settlement) => (
              <li
                key={settlement.id}
                className="flex items-center justify-between gap-3"
              >
                <span>
                  {settlement.date} · {settlement.fromId} → {settlement.toId} ·{" "}
                  {formatNprMinor(settlement.amountMinor)}
                  {settlement.note ? ` · ${settlement.note}` : ""}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={disabled}
                  onClick={() =>
                    persist({
                      ...sidecar,
                      settlements: sidecar.settlements.filter(
                        (s) => s.id !== settlement.id,
                      ),
                    })
                  }
                >
                  Delete
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-t border-border pt-4">
        <Button type="button" variant="secondary" onClick={exportSummary}>
          Export summary
        </Button>
        <p className="text-sm text-muted">
          Local demonstration — balances reconcile from recorded expenses only.
        </p>
      </div>
    </section>
  );
}
