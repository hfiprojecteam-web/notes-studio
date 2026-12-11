import { test } from "node:test";
import assert from "node:assert";
import { handleMcp } from "../src/mcp.ts";
const future = (m: number) => new Date(Date.now() + m * 60_000).toISOString();
test("schedule_note_at", async () => {
  const notes: any[] = [
    { id: 1, status: "draft", reviewed: 1 }, { id: 2, status: "draft", reviewed: 0 },
    { id: 3, status: "draft", reviewed: 1 }, { id: 4, status: "scheduled", reviewed: 1, scheduled_at: Date.parse(future(120)) },
    { id: 5, status: "published", reviewed: 1 }, { id: 6, status: "draft", reviewed: 1 },
  ];
  const puts: any[] = [];
  const api = async (p: string, init?: any) => { if (init?.method === "PUT") { puts.push([p, init.body]); return { ok: true }; } return notes; };
  const t = future(300);
  const items = [
    { id: 1, at: t }, { id: 2, at: future(310) }, { id: 3, at: t }, { id: 4, at: future(120) }, { id: 5, at: future(330) },
    { id: 6, at: "2026-12-11T19:50:00" }, { id: 99, at: future(340) }, { id: 1, at: future(1) },
  ];
  const res = await handleMcp(new Request("http://x", { method: "POST", body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "schedule_note_at", arguments: { items } } }) }), api);
  const out = JSON.parse((await res.json()).result.content[0].text).results;
  assert.deepEqual(out.map((r: any) => r.scheduled), [true, false, false, true, false, false, false, false]);
  assert.equal(puts.length, 2);
});
