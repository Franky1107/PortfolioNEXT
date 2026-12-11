import { neon } from "@neondatabase/serverless";
import type { Query } from "./blog/repo";

/** Contact-form messages, kept in the same Neon database as the blog (DATABASE_URL). */
export type Message = { id: number; name: string; email: string; body: string; createdAt: string };

const SCHEMA = `
CREATE TABLE IF NOT EXISTS messages (
  id         SERIAL PRIMARY KEY,
  name       TEXT NOT NULL,
  email      TEXT NOT NULL,
  body       TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
)`;

const toMessage = (r: Record<string, unknown>): Message => ({
  id: Number(r.id),
  name: String(r.name),
  email: String(r.email),
  body: String(r.body),
  createdAt: new Date(r.created_at as string).toISOString(),
});

export function makeMessages(query: Query) {
  let ready: Promise<unknown> | null = null;
  const q: Query = async (text, params) => {
    ready ??= query(SCHEMA); // creates the table on first use
    await ready;
    return query(text, params);
  };
  return {
    async save(m: { name: string; email: string; body: string }) {
      await q(`INSERT INTO messages (name, email, body) VALUES ($1, $2, $3)`, [m.name, m.email, m.body]);
    },
    /** newest first; no limit = all */
    async latest(limit?: number) {
      const rows = await q(`SELECT id, name, email, body, created_at FROM messages ORDER BY created_at DESC, id DESC LIMIT $1`, [limit ?? null]);
      return rows.map(toMessage);
    },
    async count() {
      const [r] = await q(`SELECT count(*)::int AS n FROM messages`);
      return Number(r?.n ?? 0);
    },
  };
}

let repo: ReturnType<typeof makeMessages> | null = null;
/** null when no database is connected */
export function messagesDb() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  if (!repo) {
    const sql = neon(url);
    repo = makeMessages((text, params) => sql.query(text, params ?? []) as Promise<Record<string, unknown>[]>);
  }
  return repo;
}
