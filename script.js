/* LRU Cache — interactive presentation
 * Author: Aydan Bayramova
 * AI-assisted: this JavaScript was written with AI assistance (Claude),
 * following the same algorithm as lru_cache.py. */

(function () {
  "use strict";

  /* =========================================================
   * 1. LRU cache in JavaScript (mirror of lru_cache.py)
   *    Map  -> key to node        (O(1) lookup)
   *    doubly linked list with head/tail sentinels (O(1) move/evict)
   * ========================================================= */
  class Node {
    constructor(key, value) {
      this.key = key;
      this.value = value;
      this.prev = null;
      this.next = null;
    }
  }

  class LRUCache {
    constructor(capacity) {
      this.capacity = capacity;
      this.map = new Map();
      this.head = new Node(null, null);
      this.tail = new Node(null, null);
      this.head.next = this.tail;
      this.tail.prev = this.head;
      this.hits = 0;
      this.misses = 0;
      this.evictions = 0;
    }
    _remove(node) {
      node.prev.next = node.next;
      node.next.prev = node.prev;
    }
    _addFront(node) {
      node.prev = this.head;
      node.next = this.head.next;
      this.head.next.prev = node;
      this.head.next = node;
    }
    get(key) {
      const node = this.map.get(key);
      if (!node) { this.misses++; return undefined; }
      this.hits++;
      this._remove(node);
      this._addFront(node);
      return node.value;
    }
    put(key, value) {
      const existing = this.map.get(key);
      if (existing) {
        existing.value = value;
        this._remove(existing);
        this._addFront(existing);
        return null;
      }
      let evicted = null;
      if (this.map.size === this.capacity) {
        const lru = this.tail.prev;
        this._remove(lru);
        this.map.delete(lru.key);
        this.evictions++;
        evicted = lru;
      }
      const node = new Node(key, value);
      this.map.set(key, node);
      this._addFront(node);
      return evicted;
    }
    /** Simulates a browser request: get, and put on a miss. */
    request(key, value) {
      if (this.get(key) !== undefined) return { result: "HIT", evicted: null };
      const evicted = this.put(key, value === undefined ? key : value);
      return { result: "MISS", evicted };
    }
    nodes() {
      const out = [];
      for (let n = this.head.next; n !== this.tail; n = n.next) out.push(n);
      return out;
    }
    keys() { return this.nodes().map((n) => n.key); }
  }

  /* ---------- small helpers ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const el = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  };
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const LINK_SVG =
    '<svg viewBox="0 0 26 22" aria-hidden="true"><path d="M2 7h20m-4-4 4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 15H4m4-4-4 4 4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /**
   * Draws HEAD <-> nodes <-> TAIL into a container.
   * opts.focus: key to highlight, opts.kind: "hit" | "new",
   * opts.evicted: {key, label} drawn as a fading ghost after TAIL.
   */
  function drawChain(container, items, opts = {}) {
    container.innerHTML = "";
    container.appendChild(el("div", "sentinel", "HEAD"));
    items.forEach((it, i) => {
      container.appendChild(el("div", "link", LINK_SVG));
      const n = el("div", "node");
      if (i === 0) n.classList.add("mru");
      if (i === items.length - 1 && items.length === opts.capacity) n.classList.add("lru");
      if (opts.focus === it.key) n.classList.add(opts.kind === "hit" ? "is-hit" : "is-new");
      n.innerHTML =
        (it.emoji ? `<span class="e">${it.emoji}</span>` : "") +
        `<span class="k" style="${it.emoji ? "font-size:14px;font-family:var(--sans)" : ""}">${esc(it.label)}</span>` +
        `<span class="tag">${i === 0 ? "MRU" : i === items.length - 1 ? "LRU" : "#" + (i + 1)}</span>`;
      container.appendChild(n);
    });
    container.appendChild(el("div", "link", LINK_SVG));
    container.appendChild(el("div", "sentinel", "TAIL"));
    if (opts.evicted) {
      const slot = el("div", "evict-slot");
      slot.appendChild(el("span", "pill evict", "evicted →"));
      const g = el("div", "node ghost");
      g.innerHTML =
        (opts.evicted.emoji ? `<span class="e">${opts.evicted.emoji}</span>` : "") +
        `<span class="k" style="${opts.evicted.emoji ? "font-size:14px;font-family:var(--sans)" : ""}">${esc(opts.evicted.label)}</span><span class="tag">removed</span>`;
      slot.appendChild(g);
      container.appendChild(slot);
    }
  }

  /* =========================================================
   * 2. Slide navigation (click buttons, dots, or arrow keys)
   * ========================================================= */
  const slides = $$(".slide");
  const dotsBox = $("#dots");
  const prevBtn = $("#prevBtn");
  const nextBtn = $("#nextBtn");
  const counter = $("#counter");
  const sectionName = $("#sectionName");
  let current = 0;
  const seen = new Set([0]);

  slides.forEach((s, i) => {
    const d = el("button", "dot");
    d.setAttribute("aria-label", `Go to slide ${i + 1}: ${s.dataset.title}`);
    d.title = s.dataset.title;
    d.addEventListener("click", () => go(i));
    dotsBox.appendChild(d);
  });
  const dots = $$(".dot", dotsBox);

  function go(i) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    current = i;
    seen.add(i);
    slides.forEach((s, k) => {
      s.classList.toggle("active", k === i);
      s.classList.toggle("before", k < i);
    });
    dots.forEach((d, k) => {
      d.classList.toggle("active", k === i);
      d.classList.toggle("seen", seen.has(k) && k !== i);
    });
    prevBtn.disabled = i === 0;
    nextBtn.disabled = i === slides.length - 1;
    counter.textContent = `${i + 1} / ${slides.length}`;
    sectionName.textContent = slides[i].dataset.title;
    slides[i].scrollTop = 0;
    try { history.replaceState(null, "", "#" + (i + 1)); } catch (e) { /* embedded / sandboxed */ }
  }

  prevBtn.addEventListener("click", () => go(current - 1));
  nextBtn.addEventListener("click", () => go(current + 1));
  document.addEventListener("keydown", (e) => {
    const t = e.target;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
    if (e.key === "ArrowRight" || e.key === "PageDown") go(current + 1);
    if (e.key === "ArrowLeft" || e.key === "PageUp") go(current - 1);
  });

  const fromHash = () => {
    const n = parseInt((location.hash || "").replace("#", ""), 10);
    return Number.isFinite(n) ? n - 1 : 0;
  };
  window.addEventListener("hashchange", () => { if (fromHash() !== current) go(fromHash()); });
  go(fromHash());

  /* =========================================================
   * 3. Title slide: a tiny cache that runs on its own
   * ========================================================= */
  (function hero() {
    const slotsBox = $("#heroSlots");
    const req = $("#heroReq");
    const cnt = $("#heroCount");
    const ev = $("#heroEvict");
    const seq = "ABCADBAEAFBAGA".split("");
    let cache = new LRUCache(4);
    let i = 0;

    function draw(focus, kind) {
      slotsBox.innerHTML = "";
      const keys = cache.keys();
      for (let k = 0; k < 4; k++) {
        const s = el("div", "hero-slot");
        if (keys[k]) {
          s.textContent = keys[k];
          s.classList.add("filled");
          if (keys[k] === focus) s.classList.add(kind === "HIT" ? "hitflash" : "fresh");
        }
        slotsBox.appendChild(s);
      }
    }
    function tick() {
      if (i >= seq.length) { cache = new LRUCache(4); i = 0; }
      const key = seq[i++];
      const { result, evicted } = cache.request(key);
      cnt.textContent = `request ${i} / ${seq.length}`;
      req.innerHTML = `get("${key}") → <b class="${result === "HIT" ? "hit" : "miss"}">${result}</b>`;
      ev.textContent = evicted ? `✕ evicted "${evicted.key}", the least recently used` : "";
      draw(key, result);
    }
    draw();
    tick();
    setInterval(() => { if (current === 0) tick(); }, 1500);
  })();

  /* =========================================================
   * 4. Step-by-step example: A B C A D B A E, capacity 3
   * ========================================================= */
  (function walkthrough() {
    const SEQ = ["A", "B", "C", "A", "D", "B", "A", "E"];
    const CAP = 3;
    // Pre-compute every state with the real LRU class.
    const cache = new LRUCache(CAP);
    const states = SEQ.map((key) => {
      const before = cache.keys();
      const { result, evicted } = cache.request(key);
      return { key, result, evicted: evicted ? evicted.key : null, before, after: cache.keys() };
    });

    const seqBox = $("#walkSeq");
    const chain = $("#walkChain");
    const explain = $("#walkExplain");
    const tbody = $("#walkTable tbody");
    const countEl = $("#walkCount");
    const prev = $("#walkPrev");
    const next = $("#walkNext");
    const play = $("#walkPlay");
    let step = 0; // 0 = before the first request
    let timer = null;

    states.forEach((s, i) => {
      const tr = el("tr");
      tr.innerHTML =
        `<td class="mono">${i + 1}</td><td><strong>${s.key}</strong></td>` +
        `<td><span class="pill ${s.result === "HIT" ? "hit" : "miss"}">${s.result}</span></td>` +
        `<td>${s.evicted ? `<span class="pill evict">${s.evicted}</span>` : '<span class="muted">—</span>'}</td>` +
        `<td class="mono">[${s.after.join(", ")}]</td>`;
      tbody.appendChild(tr);
    });
    const rows = $$("tr", tbody);

    function text(s, i) {
      const where = s.before.length ? `[${s.before.join(", ")}]` : "empty";
      if (s.result === "HIT") {
        return `<div class="head"><span class="pill hit">HIT</span> Step ${i}: request ${s.key}</div>
          <p><strong>${s.key}</strong> is in the hash map, so we find its node in O(1). It was just used, so we unlink it and move it to the front. Nothing is evicted. Cache before: ${where}.</p>`;
      }
      if (s.evicted) {
        return `<div class="head"><span class="pill miss">MISS</span><span class="pill evict">EVICT ${s.evicted}</span> Step ${i}: request ${s.key}</div>
          <p><strong>${s.key}</strong> is not in the map. The cache is full (${CAP}/${CAP}), so the node at the tail, <strong>${s.evicted}</strong>, is the least recently used: remove it from the list and from the map. Then insert ${s.key} at the front.</p>`;
      }
      return `<div class="head"><span class="pill miss">MISS</span> Step ${i}: request ${s.key}</div>
        <p><strong>${s.key}</strong> is not in the map. There is still room (${s.before.length}/${CAP}), so we load it and insert a new node at the front.</p>`;
    }

    function render() {
      seqBox.innerHTML = "";
      states.forEach((s, i) => {
        const c = el("div", "seq-chip");
        c.innerHTML = `${s.key}<small>${i < step ? s.result.toLowerCase() : i + 1}</small>`;
        if (i < step) c.classList.add("done", s.result === "HIT" ? "hit" : "miss");
        if (i === step - 1) c.classList.add("current");
        seqBox.appendChild(c);
      });

      if (step === 0) {
        drawChain(chain, [], { capacity: CAP });
        explain.innerHTML = `<div class="head"><span class="pill neutral">START</span> Empty cache, capacity ${CAP}</div>
          <p>The hash map is empty and the list only contains the HEAD and TAIL sentinels. Press <strong>Next step</strong>.</p>`;
      } else {
        const s = states[step - 1];
        drawChain(chain, s.after.map((k) => ({ key: k, label: k })), {
          capacity: CAP,
          focus: s.key,
          kind: s.result === "HIT" ? "hit" : "new",
          evicted: s.evicted ? { key: s.evicted, label: s.evicted } : null,
        });
        explain.innerHTML = text(s, step);
      }
      rows.forEach((r, i) => {
        r.classList.toggle("future", i >= step);
        r.classList.toggle("now", i === step - 1);
      });
      prev.disabled = step === 0;
      next.disabled = step === states.length;
      countEl.textContent = `step ${step} / ${states.length}`;
    }

    function stop() { clearInterval(timer); timer = null; play.textContent = "▶ Play"; }
    prev.addEventListener("click", () => { stop(); step = Math.max(0, step - 1); render(); });
    next.addEventListener("click", () => { stop(); step = Math.min(states.length, step + 1); render(); });
    $("#walkReset").addEventListener("click", () => { stop(); step = 0; render(); });
    play.addEventListener("click", () => {
      if (timer) return stop();
      if (step === states.length) step = 0;
      play.textContent = "❚❚ Pause";
      const advance = () => {
        step = Math.min(states.length, step + 1);
        render();
        if (step >= states.length) stop();
      };
      timer = setInterval(advance, 1300);
      advance();
    });
    render();
  })();

  /* =========================================================
   * 5. Interactive lab: request pages, see hits/misses/evictions
   * ========================================================= */
  (function lab() {
    const PAGES = [
      { key: "Home", emoji: "🏠" }, { key: "News", emoji: "📰" },
      { key: "Mail", emoji: "✉️" }, { key: "Maps", emoji: "🗺️" },
      { key: "Music", emoji: "🎵" }, { key: "Shop", emoji: "🛒" },
      { key: "Docs", emoji: "📄" }, { key: "Video", emoji: "🎬" },
    ];
    const emojiOf = (k) => (PAGES.find((p) => p.key.toLowerCase() === k.toLowerCase()) || {}).emoji || "🌐";
    const pagesBox = $("#labPages");
    const chain = $("#labChain");
    const mapBox = $("#labMap");
    const banner = $("#labBanner");
    const log = $("#labLog");
    const cap = $("#labCap");
    let cache = new LRUCache(+cap.value);
    let n = 0;

    PAGES.forEach((p) => {
      const b = el("button", "page-btn", `<span class="e">${p.emoji}</span>${p.key}`);
      b.dataset.key = p.key;
      b.addEventListener("click", () => request(p.key));
      pagesBox.appendChild(b);
    });

    function normalise(raw) {
      const t = raw.trim().slice(0, 12);
      if (!t) return null;
      const known = PAGES.find((p) => p.key.toLowerCase() === t.toLowerCase());
      return known ? known.key : t.charAt(0).toUpperCase() + t.slice(1);
    }

    function request(key) {
      const { result, evicted } = cache.request(key, `<html>${key}</html>`);
      n++;
      render(key, result, evicted);
      addLog(key, result, evicted);
      return result;
    }

    function render(focus, result, evicted) {
      const items = cache.keys().map((k) => ({ key: k, label: k, emoji: emojiOf(k) }));
      drawChain(chain, items, {
        capacity: cache.capacity,
        focus,
        kind: result === "HIT" ? "hit" : "new",
        evicted: evicted ? { key: evicted.key, label: evicted.key, emoji: emojiOf(evicted.key) } : null,
      });

      mapBox.innerHTML = "";
      if (cache.map.size === 0) mapBox.appendChild(el("span", "empty", "empty: {}"));
      cache.map.forEach((_node, k) => mapBox.appendChild(el("span", "map-entry", `"${esc(k)}"`)));

      if (result === "HIT") {
        banner.className = "banner hit";
        banner.innerHTML = `<span class="pill hit">HIT</span><span><strong>${esc(focus)}</strong> was found in the hash map in O(1) and moved to the front of the list.</span>`;
      } else if (result === "MISS") {
        banner.className = "banner miss";
        banner.innerHTML = `<span class="pill miss">MISS</span><span><strong>${esc(focus)}</strong> was not cached, so it was “downloaded” and inserted at the front.` +
          (evicted ? ` The cache was full, so <strong style="color:var(--evict)">${esc(evicted.key)}</strong> (least recently used) was evicted.` : "") + `</span>`;
      }

      $$(".page-btn", pagesBox).forEach((b) => b.classList.toggle("cached", cache.map.has(b.dataset.key)));
      const total = cache.hits + cache.misses;
      $("#stReq").textContent = total;
      $("#stHit").textContent = cache.hits;
      $("#stMiss").textContent = cache.misses;
      $("#stEv").textContent = cache.evictions;
      const rate = total ? Math.round((cache.hits / total) * 100) : 0;
      $("#stRate").textContent = rate + "%";
      $("#stRateBar").style.width = rate + "%";
      $("#labSize").textContent = `${cache.map.size} / ${cache.capacity}`;
      $("#labCapLabel").textContent = `capacity ${cache.capacity}`;
    }

    function addLog(key, result, evicted) {
      const empty = $(".empty", log);
      if (empty) empty.remove();
      const li = el("li");
      li.innerHTML = `<span class="t">${n}</span><span class="pill ${result === "HIT" ? "hit" : "miss"}">${result}</span><span>${emojiOf(key)} ${esc(key)}</span>` +
        (evicted ? `<span class="pill evict" style="margin-left:auto">− ${esc(evicted.key)}</span>` : "");
      log.prepend(li);
      while (log.children.length > 30) log.lastChild.remove();
    }

    let burstTimer = null;
    function reset() {
      clearInterval(burstTimer);
      burstTimer = null;
      cache = new LRUCache(+cap.value);
      n = 0;
      log.innerHTML = '<li class="empty">No requests yet.</li>';
      banner.className = "banner";
      banner.textContent = "The cache is empty. Every first request will be a miss.";
      render();
    }

    $("#labForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = $("#labInput");
      const key = normalise(input.value);
      if (key) request(key);
      input.value = "";
      input.focus();
    });
    cap.addEventListener("input", () => { $("#labCapOut").textContent = cap.value; reset(); });
    $("#labReset").addEventListener("click", reset);

    // 10 random requests; Home, News and Mail are "popular" (weighted),
    // which is the kind of traffic where LRU shines.
    $("#labBurst").addEventListener("click", () => {
      const weights = [6, 5, 4, 2, 1, 1, 1, 1];
      const sum = weights.reduce((a, b) => a + b, 0);
      let k = 0;
      const pick = () => {
        let r = Math.random() * sum;
        for (let i = 0; i < PAGES.length; i++) { r -= weights[i]; if (r < 0) return PAGES[i].key; }
        return PAGES[0].key;
      };
      clearInterval(burstTimer);
      burstTimer = setInterval(() => {
        request(pick());
        if (++k >= 10) { clearInterval(burstTimer); burstTimer = null; }
      }, 320);
    });

    render();
  })();

  /* =========================================================
   * 6. Python code slide: syntax highlighting + tabs
   * ========================================================= */
  (function code() {
    const src = $("#pySource").textContent.replace(/^\n/, "").replace(/\s+$/, "");
    const KW = "class|def|return|if|elif|else|is|not|None|while|for|in|and|or|del|raise|import|from|True|False";
    const re = new RegExp(
      [
        "(#[^\\n]*)",                                   // 1 comment
        '("""[\\s\\S]*?"""|f?"[^"\\n]*"|f?\'[^\'\\n]*\')', // 2 string
        "(?<=\\b(?:def|class) )(\\w+)",                 // 3 def/class name
        "\\b(" + KW + ")\\b",                          // 4 keyword
        "\\b(self|print|len|enumerate|ValueError|__slots__)\\b", // 5 builtins
        "\\b(\\d+)\\b",                                 // 6 number
      ].join("|"),
      "g"
    );
    const wrap = (cls, s) => s.split("\n").map((l) => `<span class="${cls}">${l}</span>`).join("\n");
    const html = esc(src).replace(re, (m, c, s, f, k, b, num) => {
      if (c) return wrap(c.trim() === "# AI-assisted" ? "tok-ai" : "tok-c", c);
      if (s) return wrap("tok-s", s);
      if (f) return wrap("tok-f", f);
      if (k) return wrap("tok-k", k);
      if (b) return wrap("tok-b", b);
      if (num) return wrap("tok-n", num);
      return m;
    });
    $("#codePane").innerHTML = html
      .split("\n")
      .map((l) => `<span class="ln${l.includes("tok-ai") ? " mark" : ""}">${l || " "}</span>`)
      .join("");

    const out = $("#pyOutput").textContent.trim();
    $("#outPane").innerHTML = esc(out)
      .split("\n")
      .map((l) => {
        let h = l.replace(/\bHIT\b/g, '<span class="tok-s">HIT</span>').replace(/\bMISS\b/g, '<span class="tok-n">MISS</span>');
        if (l.startsWith("$")) h = `<span class="tok-c">${l}</span>`;
        return `<span class="ln">${h || " "}</span>`;
      })
      .join("");

    $$(".tab").forEach((t) =>
      t.addEventListener("click", () => {
        $$(".tab").forEach((x) => {
          x.classList.toggle("active", x === t);
          x.setAttribute("aria-selected", String(x === t));
        });
        ["codePane", "outPane"].forEach((id) => $("#" + id).classList.toggle("panel-hidden", id !== t.dataset.tab));
      })
    );
  })();

  /* =========================================================
   * 7. Complexity slide: steps per hit, list vs dict + DLL
   * ========================================================= */
  (function ops() {
    const box = $("#opsVisual");
    const sizes = [4, 8, 16, 32, 64, 128];
    const max = 128;
    sizes.forEach((n) => {
      const col = el("div", "col");
      const pair = el("div");
      pair.style.cssText = "display:flex;gap:3px;align-items:flex-end;width:100%;height:100%";
      const dll = el("i");
      dll.style.cssText = `height:${Math.max(4, (6 / max) * 100)}%;background:var(--hit);flex:1`;
      dll.title = `dict + linked list: ~6 pointer updates`;
      const lst = el("i");
      lst.style.cssText = `height:${(n / max) * 100}%;background:var(--evict);flex:1;opacity:.85`;
      lst.title = `Python list: up to ~${n} element moves`;
      pair.append(dll, lst);
      col.append(pair, el("small", "", "n=" + n));
      box.appendChild(col);
    });
  })();

  /* =========================================================
   * 8. Self-check quiz with instant feedback
   * ========================================================= */
  (function quiz() {
    const QUESTIONS = [
      {
        q: "Capacity 2. Requests: A, B, A, C. Which page is evicted when C arrives?",
        opts: ["A", "B", "C", "Nothing is evicted"],
        a: 1,
        why: "After A, B, A the order is [A, B]: A was refreshed, so B is the least recently used and is evicted.",
      },
      {
        q: "Why does the LRU cache use a doubly linked list instead of a singly linked list?",
        opts: ["It uses less memory", "To remove any node in O(1) using its prev pointer", "Because Python has no singly linked list", "To keep the keys sorted"],
        a: 1,
        why: "Unlinking a node means updating its predecessor. The prev pointer gives us the predecessor directly, with no scan.",
      },
      {
        q: "What does the hash map store as the value for each key?",
        opts: ["The position (index) in a Python list", "A reference to the key's node in the linked list", "The time of the last access", "Only the cached value"],
        a: 1,
        why: "key → node. With the node in hand we can read the value and also move or remove the node in O(1).",
      },
      {
        q: "What is the average time complexity of get and put?",
        opts: ["O(1) and O(1)", "O(log n) and O(1)", "O(1) and O(n)", "O(n) and O(n)"],
        a: 0,
        why: "Dict lookup is O(1) on average and every list change rewrites a fixed number of pointers.",
      },
      {
        q: "In a plain Python list ordered by recency, what does a cache hit cost?",
        opts: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
        a: 2,
        why: "Finding the item and moving it to the front (remove + insert(0, …)) both shift up to n elements.",
      },
    ];
    const box = $("#quiz");
    const scoreEl = $("#quizScore");
    $("#quizTotal").textContent = QUESTIONS.length;
    let answers = [];
    let qi = 0;

    const score = () => answers.filter((a, i) => a === QUESTIONS[i].a).length;

    function render() {
      scoreEl.textContent = score();
      box.innerHTML = "";
      if (qi >= QUESTIONS.length) {
        const s = score();
        const done = el("div", "q quiz-done");
        const msg = s === QUESTIONS.length
          ? "Perfect! You understand the LRU cache."
          : s >= 3 ? "Good job! Review the questions marked in red." : "Go back to slides 3–8 and try again.";
        done.innerHTML = `<div class="kicker" style="justify-content:center">Result</div>
          <div class="big">${s} / ${QUESTIONS.length}</div><p>${msg}</p>`;
        const again = el("button", "btn dark", "↺ Try again");
        again.addEventListener("click", build);
        done.appendChild(again);
        box.appendChild(done);
        box.appendChild(navBar());
        return;
      }
      const item = QUESTIONS[qi];
      const card = el("div", "q");
      card.innerHTML = `<div class="q-head"><span class="qn">QUESTION ${qi + 1} OF ${QUESTIONS.length}</span><span class="qt">${esc(item.q)}</span></div>`;
      const opts = el("div", "opts");
      const fb = el("div", "feedback");
      const answered = answers[qi] !== undefined;
      item.opts.forEach((o, oi) => {
        const b = el("button", "opt", `<span class="letter">${"ABCD"[oi]}</span><span>${esc(o)}</span>`);
        if (answered) {
          b.disabled = true;
          if (oi === item.a) b.classList.add("right");
          if (oi === answers[qi] && oi !== item.a) b.classList.add("wrong");
        }
        b.addEventListener("click", () => { answers[qi] = oi; render(); });
        opts.appendChild(b);
      });
      if (answered) {
        const ok = answers[qi] === item.a;
        fb.className = "feedback show " + (ok ? "ok" : "bad");
        fb.innerHTML = `<strong>${ok ? "Correct!" : "Not quite."}</strong> ${esc(item.why)}`;
      }
      card.append(opts, fb);
      box.appendChild(card);
      box.appendChild(navBar());
    }

    function navBar() {
      const nav = el("div", "quiz-nav");
      const prev = el("button", "btn", "← Previous question");
      prev.disabled = qi === 0;
      prev.addEventListener("click", () => { qi--; render(); });
      nav.append(prev);
      if (qi < QUESTIONS.length) {
        const next = el("button", "btn dark", qi === QUESTIONS.length - 1 ? "See result →" : "Next question →");
        next.disabled = answers[qi] === undefined;
        next.addEventListener("click", () => { qi++; render(); });
        nav.append(next);
      }
      const dots = el("div", "qdots");
      QUESTIONS.forEach((q, i) => {
        const d = el("button", "qdot", String(i + 1));
        d.setAttribute("aria-label", `Question ${i + 1}`);
        if (i === qi) d.classList.add("on");
        if (answers[i] !== undefined) d.classList.add(answers[i] === q.a ? "ok" : "bad");
        d.addEventListener("click", () => { qi = i; render(); });
        dots.appendChild(d);
      });
      nav.appendChild(dots);
      return nav;
    }

    function build() {
      answers = [];
      qi = 0;
      render();
    }
    $("#quizReset").addEventListener("click", build);
    build();
  })();
})();
