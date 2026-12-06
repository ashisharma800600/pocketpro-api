"use strict";
/* PocketPro API — audio series platform (free + paid episodes)
   Content lives in cloud object storage (R2/S3) or local disk in demo mode. */
const fs = require("fs");
const path = require("path");
const express = require("express");
const store = require("./lib/store");
const storage = require("./lib/storage");
const seed = require("./lib/seed");

/* --- load .env if present (no extra dependency) --- */
(function loadEnv() {
  const f = path.join(__dirname, ".env");
  if (!fs.existsSync(f)) return;
  fs.readFileSync(f, "utf8").split("\n").forEach(function (line) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  });
})();

const app = express();
const PORT = process.env.PORT || 8080;
const DAY = 86400000;
const FREE_PER_DAY = Number(process.env.FREE_PER_DAY || 3);
const START_COINS = Number(process.env.START_COINS || 200);
const PACKS = [
  { id: "p1", coins: 100, price: 49 },
  { id: "p2", coins: 300, price: 129 },
  { id: "p3", coins: 1000, price: 399 }
];

const db = store.get();
seed.ensure(db, store);

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public"), { maxAge: "1h" }));

/* ---------- helpers ---------- */
function authUser(req) {
  const h = String(req.headers.authorization || "");
  const t = h.replace(/^Bearer\s+/i, "").trim();
  if (!t) return null;
  return db.users.find(function (u) { return u.token === t; }) || null;
}
function requireUser(req, res, next) {
  const u = authUser(req);
  if (!u) return res.status(401).json({ error: "Pehle login karein" });
  ensureDaily(u);
  req.user = u;
  next();
}
function ensureDaily(u) {
  if (Date.now() - (u.freeResetAt || 0) >= DAY) {
    u.freeUsed = 0;
    u.freeResetAt = Date.now();
    store.save();
  }
}
function publicUser(u) {
  const owned = {};
  db.unlocks.filter(function (x) { return x.userId === u.id; }).forEach(function (x) {
    owned[x.episodeId] = x.exp || 0;
  });
  return {
    id: u.id, name: u.name, coins: u.coins,
    freeUsed: u.freeUsed, freeLeft: Math.max(0, FREE_PER_DAY - u.freeUsed),
    freePerDay: FREE_PER_DAY, owned: owned,
    paidCount: db.ledger.filter(function (l) { return l.userId === u.id && l.kind === "coins"; }).length
  };
}
function isUnlocked(u, ep) {
  if (ep.free) return true;
  if (!u) return false;
  const x = db.unlocks.find(function (k) { return k.userId === u.id && k.episodeId === ep.id; });
  if (!x) return false;
  return !x.exp || Date.now() < x.exp;
}
function mediaUrl(ep) { return "/media/" + ep.id; }
function seriesView(s, u) {
  const owner = db.users.find(function (x) { return x.id === s.userId; });
  return {
    id: s.id, title: s.title, genre: s.genre, desc: s.desc, c1: s.c1, c2: s.c2,
    creator: owner ? owner.name : (s.creatorName || "PocketPro Originals"),
    creatorId: s.userId, mine: !!(u && s.userId === u.id),
    episodes: db.episodes
      .filter(function (e) { return e.seriesId === s.id && e.status === "published"; })
      .sort(function (a, b) { return a.createdAt - b.createdAt; })
      .map(function (e) {
        return {
          id: e.id, title: e.title, free: !!e.free, price: e.price,
          dur: e.dur || 0, demo: !!e.demo, plays: e.plays || 0,
          audioUrl: e.demo ? null : mediaUrl(e),
          unlocked: isUnlocked(u, e)
        };
      })
  };
}

/* ---------- auth ---------- */
app.post("/api/auth/login", function (req, res) {
  const name = String((req.body && req.body.name) || "").trim().slice(0, 40);
  if (!name) return res.status(400).json({ error: "Naam likhiye" });
  let u = db.users.find(function (x) { return x.name.toLowerCase() === name.toLowerCase(); });
  if (!u) {
    u = {
      id: store.id("u"), name: name, token: store.id("t"),
      coins: START_COINS, freeUsed: 0, freeResetAt: Date.now(), createdAt: Date.now()
    };
    db.users.push(u);
    store.save();
  } else {
    u.token = store.id("t"); // fresh session token per login
    store.save();
  }
  res.json({ token: u.token, user: publicUser(u) });
});

/* ---------- read ---------- */
app.get("/api/bootstrap", function (req, res) {
  const u = authUser(req);
  if (u) ensureDaily(u);
  const list = db.series
    .slice()
    .sort(function (a, b) { return b.createdAt - a.createdAt; })
    .map(function (s) { return seriesView(s, u); });
  res.json({
    user: u ? publicUser(u) : null,
    series: list,
    packs: PACKS,
    storage: storage.mode,
    freePerDay: FREE_PER_DAY,
    build: process.env.BUILD || "v2.0"
  });
});

/* ---------- creator: series ---------- */
const PALETTE = [["#2b1a4d", "#6d1b3b"], ["#1f4d3a", "#0f766e"], ["#3f3a12", "#b45309"],
                 ["#1a1a3d", "#4c1d95"], ["#7a1f4d", "#c2410c"], ["#0f2d4d", "#7c2d12"]];

app.post("/api/series", requireUser, function (req, res) {
  const b = req.body || {};
  const title = String(b.title || "").trim().slice(0, 70);
  if (!title) return res.status(400).json({ error: "Series ka naam chahiye" });
  const p = PALETTE[db.series.length % PALETTE.length];
  const s = {
    id: store.id("s"), userId: req.user.id, title: title,
    genre: String(b.genre || "Drama").slice(0, 24),
    desc: String(b.desc || "").trim().slice(0, 300) || "Nayi audio series.",
    c1: p[0], c2: p[1], createdAt: Date.now()
  };
  db.series.push(s);
  store.save();
  res.json({ series: seriesView(s, req.user) });
});

app.delete("/api/series/:id", requireUser, function (req, res) {
  const s = db.series.find(function (x) { return x.id === req.params.id; });
  if (!s) return res.status(404).json({ error: "Series nahi mili" });
  if (s.userId !== req.user.id) return res.status(403).json({ error: "Yeh aapki series nahi hai" });
  db.series = db.series.filter(function (x) { return x.id !== s.id; });
  db.episodes = db.episodes.filter(function (e) { return e.seriesId !== s.id; });
  store.save();
  res.json({ ok: true });
});

/* ---------- creator: episodes ---------- */
app.post("/api/episodes", requireUser, async function (req, res) {
  try {
    const b = req.body || {};
    const s = db.series.find(function (x) { return x.id === b.seriesId; });
    if (!s) return res.status(404).json({ error: "Series nahi mili" });
    if (s.userId !== req.user.id) return res.status(403).json({ error: "Yeh aapki series nahi hai" });
    const title = String(b.title || "").trim().slice(0, 90);
    if (!title) return res.status(400).json({ error: "Episode ka title chahiye" });

    const epId = store.id("e");
    const key = "audio/" + epId;
    const ep = {
      id: epId, seriesId: s.id, title: title,
      free: !!b.free,
      price: b.free ? 0 : Math.max(1, Math.min(500, Number(b.price) || 20)),
      dur: Math.max(0, Math.round(Number(b.dur) || 0)),
      key: key, mime: String(b.mime || "audio/mpeg"),
      demo: false, status: "draft", plays: 0, createdAt: Date.now()
    };
    db.episodes.push(ep);
    store.save();

    let upload;
    if (storage.mode === "s3") {
      upload = {
        mode: "s3",
        url: await storage.presignPut(key, ep.mime),
        method: "PUT",
        headers: { "Content-Type": ep.mime }
      };
    } else {
      upload = {
        mode: "local",
        url: "/api/episodes/" + epId + "/file",
        method: "PUT",
        headers: { "Content-Type": ep.mime }
      };
    }
    res.json({ episode: { id: ep.id, title: ep.title }, upload: upload });
  } catch (e) {
    res.status(500).json({ error: "Upload start nahi hua: " + e.message });
  }
});

/* local-mode upload target (streams the raw body to disk) */
app.put("/api/episodes/:id/file", requireUser, express.raw({ type: function () { return true; }, limit: "200mb" }),
  function (req, res) {
    const ep = db.episodes.find(function (x) { return x.id === req.params.id; });
    if (!ep) return res.status(404).json({ error: "Episode nahi mila" });
    const s = db.series.find(function (x) { return x.id === ep.seriesId; });
    if (!s || s.userId !== req.user.id) return res.status(403).json({ error: "Yeh aapka episode nahi hai" });
    if (!req.body || !req.body.length) return res.status(400).json({ error: "File khali hai" });
    storage.putFile(ep.key, req.body);
    ep.hasFile = true;
    store.save();
    res.json({ ok: true, bytes: req.body.length });
  });

app.post("/api/episodes/:id/publish", requireUser, function (req, res) {
  const ep = db.episodes.find(function (x) { return x.id === req.params.id; });
  if (!ep) return res.status(404).json({ error: "Episode nahi mila" });
  const s = db.series.find(function (x) { return x.id === ep.seriesId; });
  if (!s || s.userId !== req.user.id) return res.status(403).json({ error: "Yeh aapka episode nahi hai" });
  if (storage.mode === "local" && !ep.hasFile) return res.status(400).json({ error: "Audio file upload nahi hui" });
  ep.status = "published";
  store.save();
  res.json({ ok: true, series: seriesView(s, req.user) });
});

app.delete("/api/episodes/:id", requireUser, function (req, res) {
  const ep = db.episodes.find(function (x) { return x.id === req.params.id; });
  if (!ep) return res.status(404).json({ error: "Episode nahi mila" });
  const s = db.series.find(function (x) { return x.id === ep.seriesId; });
  if (!s || s.userId !== req.user.id) return res.status(403).json({ error: "Yeh aapka episode nahi hai" });
  db.episodes = db.episodes.filter(function (x) { return x.id !== ep.id; });
  store.save();
  res.json({ ok: true });
});

/* ---------- listener: unlock / coins ---------- */
app.post("/api/unlock", requireUser, function (req, res) {
  const b = req.body || {};
  const ep = db.episodes.find(function (x) { return x.id === b.episodeId; });
  if (!ep || ep.status !== "published") return res.status(404).json({ error: "Episode nahi mila" });
  if (isUnlocked(req.user, ep)) return res.json({ user: publicUser(req.user), already: true });

  if (b.method === "coins") {
    if (req.user.coins < ep.price) {
      return res.status(402).json({ error: "Coins kam hain — " + ep.price + " chahiye" });
    }
    req.user.coins -= ep.price;
    db.unlocks.push({ userId: req.user.id, episodeId: ep.id, exp: 0, createdAt: Date.now() });
    db.ledger.push({ id: store.id("l"), userId: req.user.id, episodeId: ep.id, coins: ep.price, kind: "coins", at: Date.now() });
  } else if (b.method === "token") {
    if (req.user.freeUsed >= FREE_PER_DAY) {
      return res.status(429).json({ error: "Aaj ke free unlocks khatam — kal aayein ya coins lein" });
    }
    req.user.freeUsed += 1;
    db.unlocks.push({ userId: req.user.id, episodeId: ep.id, exp: Date.now() + DAY, createdAt: Date.now() });
    db.ledger.push({ id: store.id("l"), userId: req.user.id, episodeId: ep.id, coins: 0, kind: "token", at: Date.now() });
  } else {
    return res.status(400).json({ error: "method coins ya token hona chahiye" });
  }
  store.save();
  res.json({ user: publicUser(req.user) });
});

app.post("/api/coins", requireUser, function (req, res) {
  const p = PACKS.find(function (x) { return x.id === (req.body || {}).packId; });
  if (!p) return res.status(400).json({ error: "Pack nahi mila" });
  req.user.coins += p.coins;
  db.ledger.push({ id: store.id("l"), userId: req.user.id, episodeId: null, coins: p.coins, kind: "topup", at: Date.now() });
  store.save();
  res.json({ user: publicUser(req.user), added: p.coins });
});

app.post("/api/play/:id", function (req, res) {
  const ep = db.episodes.find(function (x) { return x.id === req.params.id; });
  if (!ep) return res.status(404).json({ error: "Episode nahi mila" });
  ep.plays = (ep.plays || 0) + 1;
  store.save();
  res.json({ ok: true, plays: ep.plays });
});

/* ---------- media ---------- */
app.get("/media/:id", async function (req, res) {
  const ep = db.episodes.find(function (x) { return x.id === req.params.id; });
  if (!ep || !ep.key) return res.status(404).send("Not found");

  if (storage.mode === "s3") {
    try {
      const url = await storage.presignGet(ep.key);
      return res.redirect(302, url);
    } catch (e) {
      return res.status(502).send("Storage error: " + e.message);
    }
  }

  const file = path.join(storage.MEDIA_DIR, ep.key);
  if (!fs.existsSync(file)) return res.status(404).send("Audio file nahi mili");

  const stat = fs.statSync(file);
  const range = req.headers.range;
  if (range) {
    const m = /bytes=(\d*)-(\d*)/.exec(range);
    const start = m && m[1] ? parseInt(m[1], 10) : 0;
    const end = m && m[2] ? parseInt(m[2], 10) : stat.size - 1;
    res.writeHead(206, {
      "Content-Range": "bytes " + start + "-" + end + "/" + stat.size,
      "Accept-Ranges": "bytes",
      "Content-Length": end - start + 1,
      "Content-Type": ep.mime || "audio/mpeg"
    });
    fs.createReadStream(file, { start: start, end: end }).pipe(res);
  } else {
    res.writeHead(200, {
      "Content-Length": stat.size, "Accept-Ranges": "bytes",
      "Content-Type": ep.mime || "audio/mpeg"
    });
    fs.createReadStream(file).pipe(res);
  }
});

app.get("/api/health", function (req, res) {
  res.json({ ok: true, storage: storage.mode, series: db.series.length, episodes: db.episodes.length, uptime: process.uptime() });
});

app.listen(PORT, function () {
  console.log("PocketPro API on http://localhost:" + PORT + "  (storage: " + storage.mode + ")");
});
