import "server-only";

export type Expense = { ts: string; amount: number; type: string; notes: string };

/**
 * Reads every row of the expense sheet through the Apps Script web app.
 * Needs EXPENSE_SCRIPT_URL (the /exec URL) and EXPENSE_SECRET (the script's SECRET property).
 * The secret goes in the POST body, never in a URL, and never reaches the browser.
 */
export async function fetchExpenses(): Promise<Expense[]> {
  const url = process.env.EXPENSE_SCRIPT_URL;
  const key = process.env.EXPENSE_SECRET;
  if (!url || !key) throw new Error("Expenses aren’t set up yet: add EXPENSE_SCRIPT_URL and EXPENSE_SECRET.");
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key, action: "list" }),
    cache: "no-store",
  });
  const data = await res.json().catch(() => null);
  if (!data?.ok) throw new Error(`Apps Script: ${data?.error ?? `bad response (${res.status})`}`);
  return data.rows as Expense[];
}
