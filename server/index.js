import express from "express";
import cors from "cors";
import { readFile, writeFile } from "fs/promises";
import { existsSync } from "fs";
import { fileURLToPath } from "url";

const app = express();
const DB = new URL("./db.json", import.meta.url);
app.use(cors(), express.json({ limit: "20kb" }));

const seed = {
  outreaches: [
    { id: "chorkor", tag: "Upcoming", title: "Children Outreach & Evangelism", date: "2026-12-28T00:00:00", when: "Monday, 28th December 2026", place: "Chorkor, Accra", img: "/chorkor.jpg",
      text: "We aim to reach 200 children with the gospel, Bibles, notepads, pens and refreshments.",
      verse: "Let the little children come to me, and do not hinder them, for the kingdom of heaven belongs to such as these.", ref: "Matthew 19:14" },
    { id: "shs", tag: "Senior High Schools", title: "Senior High Schools Outreach", date: "2026-11-22T14:00:00", when: "22nd November 2026, 2:00 PM", place: "Okuapemman Senior High School", img: "/shs.jpg",
      text: "Sharing the gospel with senior high school students.",
      verse: "Now this is eternal life: that they know you, the only true God, and Jesus Christ, whom you have sent.", ref: "John 17:3 NIV" }
  ],
  giving: { goal: 10430, raised: 0, breakdown: [
    { label: "Bibles & tracts", amount: 2000 }, { label: "Notepads, pens, gift bags & gifts", amount: 2900 },
    { label: "Snacks, drinks & water", amount: 1850 }, { label: "Transport, volunteers, media & other", amount: 3680 } ] },
  volunteers: [], messages: [], gifts: []
};

const load = async () => { try { return JSON.parse(await readFile(DB)); } catch { await save(seed); return structuredClone(seed); } };
const save = (d) => writeFile(DB, JSON.stringify(d, null, 2));
const clean = (v, n = 500) => String(v ?? "").trim().slice(0, n);

app.get("/api/outreaches", async (_q, r) => r.json((await load()).outreaches));
app.get("/api/giving", async (_q, r) => r.json((await load()).giving));

const collect = (key, fields, required) => async (q, r) => {
  const entry = Object.fromEntries(fields.map((f) => [f, clean(q.body[f])]));
  if (required && !entry[required]) return r.status(400).json({ error: `Add your ${required} and try again.` });
  const d = await load();
  d[key].push({ ...entry, at: new Date().toISOString() });
  if (key === "gifts") d.giving.raised += Math.max(0, Number(entry.amount) || 0);
  await save(d);
  r.status(201).json({ ok: true, raised: d.giving.raised });
};
app.post("/api/volunteers", collect("volunteers", ["name", "role", "phone"], "name"));
app.post("/api/messages", collect("messages", ["name", "phone", "intent", "message"], "intent"));
app.post("/api/gifts", collect("gifts", ["name", "amount", "network"], "amount"));

// Private admin view of submissions: GET /api/admin?key=<ADMIN_KEY> (default "egym-admin", set ADMIN_KEY in production)
app.get("/api/admin", async (q, r) => {
  if (q.query.key !== (process.env.ADMIN_KEY || "egym-admin")) return r.status(401).json({ error: "Unauthorized" });
  const { volunteers, messages, gifts, giving } = await load();
  r.json({ giving, volunteers, messages, gifts });
});

// Production: serve the built React app
const dist = fileURLToPath(new URL("../client/dist", import.meta.url));
if (existsSync(dist)) { app.use(express.static(dist)); app.get("*", (_q, r) => r.sendFile(dist + "/index.html")); }

app.listen(process.env.PORT || 5000, () => console.log("EGYM API on :" + (process.env.PORT || 5000)));
