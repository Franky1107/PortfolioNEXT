/** GET /api/expenses — admin only; the dashboard polls this for fresh rows. */
import { isAdmin } from "@/lib/blog/auth";
import { fetchExpenses } from "@/lib/expenses/fetch";

export async function GET() {
  if (!(await isAdmin())) return Response.json({ error: "Not logged in." }, { status: 401 });
  try {
    return Response.json({ rows: await fetchExpenses() }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : "Couldn’t load expenses." }, { status: 502 });
  }
}
