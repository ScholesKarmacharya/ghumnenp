// Trip Split: pure expense math in integer minor currency units (NPR paisa).
// All rounding is deterministic (largest-remainder) so participant shares
// always reconcile exactly to the expense total.

export const expenseCategories = [
  "Transportation",
  "Accommodation",
  "Food",
  "Activities",
  "Shopping",
  "Permits and tickets",
  "Other",
] as const;
export type ExpenseCategory = (typeof expenseCategories)[number];

export type Allocation = { memberId: string; amountMinor: number };

export type SplitExpense = {
  id: string;
  title: string;
  amountMinor: number;
  date: string; // YYYY-MM-DD
  category: ExpenseCategory;
  payerIds: string[];
  allocations: Allocation[];
  receiptDataUrl?: string;
};

export type Settlement = {
  id: string;
  fromId: string;
  toId: string;
  amountMinor: number;
  date: string;
  note?: string;
};

export type SplitSidecar = {
  expenses: SplitExpense[];
  settlements: Settlement[];
};

export const emptySplitSidecar: SplitSidecar = {
  expenses: [],
  settlements: [],
};

const MAX_RECEIPT_CHARS = 700_000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function parseAllocations(raw: unknown): Allocation[] | null {
  if (!Array.isArray(raw)) return null;
  const allocations: Allocation[] = [];
  for (const entry of raw) {
    if (!isRecord(entry)) return null;
    const { memberId, amountMinor } = entry;
    if (
      typeof memberId !== "string" ||
      !memberId ||
      typeof amountMinor !== "number" ||
      !Number.isInteger(amountMinor) ||
      amountMinor < 0 ||
      amountMinor > 100_000_000
    )
      return null;
    allocations.push({ memberId, amountMinor });
  }
  return allocations;
}

/** Parse a stored sidecar, dropping anything malformed (never throws). */
export function parseSplitSidecar(
  raw: string | null,
  validMemberIds: ReadonlySet<string>,
): SplitSidecar {
  if (!raw) return emptySplitSidecar;
  try {
    const data: unknown = JSON.parse(raw);
    if (!isRecord(data)) return emptySplitSidecar;
    const expenses: SplitExpense[] = [];
    if (Array.isArray(data.expenses)) {
      for (const entry of data.expenses) {
        if (!isRecord(entry)) continue;
        const { id, title, amountMinor, date, category, payerIds } = entry;
        const allocations = parseAllocations(entry.allocations);
        if (
          typeof id !== "string" ||
          !id ||
          typeof title !== "string" ||
          !title ||
          title.length > 120 ||
          typeof amountMinor !== "number" ||
          !Number.isInteger(amountMinor) ||
          amountMinor <= 0 ||
          amountMinor > 100_000_000 ||
          typeof date !== "string" ||
          !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
          !(expenseCategories as readonly string[]).includes(
            category as string,
          ) ||
          !Array.isArray(payerIds) ||
          payerIds.length === 0 ||
          !payerIds.every(
            (payer) => typeof payer === "string" && validMemberIds.has(payer),
          ) ||
          !allocations ||
          allocations.length === 0 ||
          allocations.some((a) => !validMemberIds.has(a.memberId)) ||
          allocations.reduce((sum, a) => sum + a.amountMinor, 0) !== amountMinor
        )
          continue;
        expenses.push({
          id,
          title,
          amountMinor,
          date,
          category: category as ExpenseCategory,
          payerIds: [...new Set(payerIds as string[])],
          allocations,
          ...(typeof entry.receiptDataUrl === "string" &&
          entry.receiptDataUrl.startsWith("data:image/") &&
          entry.receiptDataUrl.length <= MAX_RECEIPT_CHARS
            ? { receiptDataUrl: entry.receiptDataUrl }
            : {}),
        });
      }
    }
    const settlements: Settlement[] = [];
    if (Array.isArray(data.settlements)) {
      for (const entry of data.settlements) {
        if (!isRecord(entry)) continue;
        const { id, fromId, toId, amountMinor, date, note } = entry;
        if (
          typeof id !== "string" ||
          !id ||
          typeof fromId !== "string" ||
          typeof toId !== "string" ||
          fromId === toId ||
          !validMemberIds.has(fromId) ||
          !validMemberIds.has(toId) ||
          typeof amountMinor !== "number" ||
          !Number.isInteger(amountMinor) ||
          amountMinor <= 0 ||
          amountMinor > 100_000_000 ||
          typeof date !== "string" ||
          !/^\d{4}-\d{2}-\d{2}$/.test(date)
        )
          continue;
        settlements.push({
          id,
          fromId,
          toId,
          amountMinor,
          date,
          ...(typeof note === "string" && note
            ? { note: note.slice(0, 200) }
            : {}),
        });
      }
    }
    return { expenses, settlements };
  } catch {
    return emptySplitSidecar;
  }
}

/** Split `total` across `memberIds` equally; remainder paisa go to the
 * first members deterministically (input order). */
export function equalSplit(
  totalMinor: number,
  memberIds: readonly string[],
): Allocation[] {
  if (memberIds.length === 0 || totalMinor <= 0) return [];
  const base = Math.floor(totalMinor / memberIds.length);
  const remainder = totalMinor - base * memberIds.length;
  return memberIds.map((memberId, index) => ({
    memberId,
    amountMinor: base + (index < remainder ? 1 : 0),
  }));
}

/** Split by integer percentages (must sum to 100) using largest remainder. */
export function percentSplit(
  totalMinor: number,
  parts: readonly { memberId: string; percent: number }[],
): Allocation[] | null {
  if (
    parts.length === 0 ||
    parts.some((p) => !Number.isInteger(p.percent) || p.percent < 0) ||
    parts.reduce((sum, p) => sum + p.percent, 0) !== 100
  )
    return null;
  const raw = parts.map((part, index) => {
    const numerator = totalMinor * part.percent;
    return {
      memberId: part.memberId,
      index,
      floor: Math.floor(numerator / 100),
      remainder: numerator % 100,
    };
  });
  let leftover = totalMinor - raw.reduce((sum, r) => sum + r.floor, 0);
  const byRemainder = [...raw].sort(
    (a, b) => b.remainder - a.remainder || a.index - b.index,
  );
  const extra = new Map<number, number>();
  for (const entry of byRemainder) {
    if (leftover <= 0) break;
    extra.set(entry.index, 1);
    leftover -= 1;
  }
  return raw.map((entry) => ({
    memberId: entry.memberId,
    amountMinor: entry.floor + (extra.get(entry.index) ?? 0),
  }));
}

/** Split by custom shares (weights > 0) using largest remainder. */
export function shareSplit(
  totalMinor: number,
  parts: readonly { memberId: string; shares: number }[],
): Allocation[] | null {
  const totalShares = parts.reduce((sum, p) => sum + p.shares, 0);
  if (
    parts.length === 0 ||
    totalShares <= 0 ||
    parts.some((p) => !Number.isFinite(p.shares) || p.shares <= 0)
  )
    return null;
  const raw = parts.map((part, index) => {
    const numerator = totalMinor * part.shares;
    return {
      memberId: part.memberId,
      index,
      floor: Math.floor(numerator / totalShares),
      remainder: numerator % totalShares,
    };
  });
  let leftover = totalMinor - raw.reduce((sum, r) => sum + r.floor, 0);
  const byRemainder = [...raw].sort(
    (a, b) => b.remainder - a.remainder || a.index - b.index,
  );
  const extra = new Map<number, number>();
  for (const entry of byRemainder) {
    if (leftover <= 0) break;
    extra.set(entry.index, 1);
    leftover -= 1;
  }
  return raw.map((entry) => ({
    memberId: entry.memberId,
    amountMinor: entry.floor + (extra.get(entry.index) ?? 0),
  }));
}

/** Validate exact allocations: all members known, amounts >= 0, sum exact. */
export function exactSplit(
  totalMinor: number,
  allocations: readonly Allocation[],
  validMemberIds: ReadonlySet<string>,
): Allocation[] | null {
  if (
    allocations.length === 0 ||
    allocations.some(
      (a) =>
        !validMemberIds.has(a.memberId) ||
        !Number.isInteger(a.amountMinor) ||
        a.amountMinor < 0,
    ) ||
    new Set(allocations.map((a) => a.memberId)).size !== allocations.length ||
    allocations.reduce((sum, a) => sum + a.amountMinor, 0) !== totalMinor
  )
    return null;
  return allocations.filter((a) => a.amountMinor > 0);
}

/**
 * Net balance per member in minor units: positive = is owed money.
 * Each expense credits payers equally (split among payerIds) and debits
 * every allocated member. Settlements move money fromId -> toId.
 */
export function computeBalances(
  memberIds: readonly string[],
  expenses: readonly SplitExpense[],
  settlements: readonly Settlement[],
): Map<string, number> {
  const balances = new Map<string, number>(
    memberIds.map((id) => [id, 0] as const),
  );
  for (const expense of expenses) {
    if (expense.payerIds.length === 0) continue;
    const share = Math.floor(expense.amountMinor / expense.payerIds.length);
    const remainder = expense.amountMinor - share * expense.payerIds.length;
    expense.payerIds.forEach((payerId, index) => {
      if (!balances.has(payerId)) balances.set(payerId, 0);
      balances.set(
        payerId,
        balances.get(payerId)! + share + (index < remainder ? 1 : 0),
      );
    });
    for (const allocation of expense.allocations) {
      if (!balances.has(allocation.memberId))
        balances.set(allocation.memberId, 0);
      balances.set(
        allocation.memberId,
        balances.get(allocation.memberId)! - allocation.amountMinor,
      );
    }
  }
  for (const settlement of settlements) {
    if (!balances.has(settlement.fromId)) balances.set(settlement.fromId, 0);
    if (!balances.has(settlement.toId)) balances.set(settlement.toId, 0);
    balances.set(
      settlement.fromId,
      balances.get(settlement.fromId)! + settlement.amountMinor,
    );
    balances.set(
      settlement.toId,
      balances.get(settlement.toId)! - settlement.amountMinor,
    );
  }
  return balances;
}

export type SuggestedSettlement = {
  fromId: string;
  toId: string;
  amountMinor: number;
};

/** Greedy debt simplification: largest debtor pays largest creditor. */
export function suggestSettlements(
  balances: ReadonlyMap<string, number>,
): SuggestedSettlement[] {
  const debtors = [...balances.entries()]
    .filter(([, amount]) => amount < 0)
    .sort((a, b) => a[1] - b[1])
    .map(([memberId, amount]) => ({ memberId, remaining: -amount }));
  const creditors = [...balances.entries()]
    .filter(([, amount]) => amount > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([memberId, amount]) => ({ memberId, remaining: amount }));
  const suggestions: SuggestedSettlement[] = [];
  let d = 0;
  let c = 0;
  while (d < debtors.length && c < creditors.length) {
    const debtor = debtors[d]!;
    const creditor = creditors[c]!;
    const amount = Math.min(debtor.remaining, creditor.remaining);
    if (amount > 0) {
      suggestions.push({
        fromId: debtor.memberId,
        toId: creditor.memberId,
        amountMinor: amount,
      });
    }
    debtor.remaining -= amount;
    creditor.remaining -= amount;
    if (debtor.remaining === 0) d += 1;
    if (creditor.remaining === 0) c += 1;
  }
  return suggestions;
}

export function formatNprMinor(minor: number): string {
  const sign = minor < 0 ? "-" : "";
  const abs = Math.abs(minor);
  const rupees = Math.floor(abs / 100);
  const paisa = abs % 100;
  return `${sign}NPR ${rupees.toLocaleString("en-NP")}.${String(paisa).padStart(2, "0")}`;
}
