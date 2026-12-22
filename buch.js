{
  const { C, MOUNTAIN, logo, esc, configured, db, mediaUrl, chapter } = MM;
  const $ = id => document.getElementById(id);
  const P = C.person;
  const book = $("book");
  let token = "", entries = [], demo = false;

  // ---------- Laden ----------
  const fromHash = () => { const m = location.hash.match(/k=([^&]+)/); return m ? decodeURIComponent(m[1]) : ""; };
  async function fetchEntries(t) {
    const { data, error } = await db().rpc("book_entries", { t });
    if (error) throw error;
    return data || [];
  }
  async function start() {
    $("gateIcon").innerHTML = MOUNTAIN; $("barLogo").innerHTML = logo();
    if (!configured()) { demo = true; entries = demoEntries(); return showBook(); }
    token = fromHash() || (() => { try { return sessionStorage.getItem("mm_book") || ""; } catch { return ""; } })();
    if (token) { try { entries = await fetchEntries(token); return showBook(); } catch { token = ""; } }
    $("gate").hidden = false; $("pw").focus();
  }
  $("gateForm").addEventListener("submit", async e => {
    e.preventDefault(); $("gateErr").textContent = "";
    try {
      entries = await fetchEntries($("pw").value.trim());
      token = $("pw").value.trim();
      try { sessionStorage.setItem("mm_book", token); } catch {}
      $("gate").hidden = true; showBook();
    } catch { $("gateErr").textContent = "Das Passwort stimmt nicht."; }
  });
  $("reload").addEventListener("click", async () => {
    if (demo) return render();
    $("reload").disabled = true;
    try { entries = await fetchEntries(token); render(); } finally { $("reload").disabled = false; }
  });
  $("print").addEventListener("click", async () => {
    $("print").disabled = true; $("print").textContent = "Bilder werden geladen …";
    await Promise.all([...book.querySelectorAll("img")].map(i => i.decode().catch(() => {})));
    $("print").disabled = false; $("print").textContent = "Als PDF speichern";
    window.print();
  });

  function showBook() {
    ["bar", "help", "mod"].forEach(id => $(id).hidden = false);
    drawModeration(); render();
  }

  // ---------- Auswahl, was ins Buch kommt ----------
  function drawModeration() {
    $("modlist").innerHTML = entries.map(e => `<label class="${e.hidden ? "off" : ""}">
      <input type="checkbox" data-id="${esc(e.id)}" ${e.hidden ? "" : "checked"}>
      <span><b>${esc(e.title || (e.body || "").slice(0, 60) || "Foto-Beitrag")}</b><br>
      <small>${esc(e.author)}${e.contact ? ` (${esc(e.contact)})` : ""} · ${esc(chapter(e.chapter).title)} · ${(e.media || []).length} Medien · ${new Date(e.created_at).toLocaleString("de-DE", { dateStyle: "short", timeStyle: "short" })}</small></span></label>`).join("")
      || "<p>Noch keine Beiträge.</p>";
  }
  $("modlist").addEventListener("change", async e => {
    const id = e.target.dataset.id; if (!id) return;
    const entry = entries.find(x => x.id === id), hide = !e.target.checked;
    e.target.disabled = true;
    try {
      if (!demo) { const { error } = await db().rpc("book_set_hidden", { t: token, eid: id, h: hide }); if (error) throw error; }
      entry.hidden = hide; e.target.closest("label").classList.toggle("off", hide); render();
    } catch { e.target.checked = !hide; alertBar("Konnte nicht gespeichert werden. Bitte neu laden."); }
    finally { e.target.disabled = false; }
  });
  const alertBar = msg => { $("stats").textContent = msg; };

  // ---------- Buch setzen ----------
  const src = m => m.url || mediaUrl(m.path);
  const yearOf = y => { const m = String(y || "").match(/\d{4}/); return m ? +m[0] : null; };
  const exact = y => /^\D*\d{4}\D*$/.test(String(y || "")) && !/er\b|Jahre/.test(y);
  const sortYear = e => { const y = yearOf(e.year); return y == null ? 99999 : exact(e.year) ? y : y + 5; };
  const birth = (() => { const m = String(P.dates).match(/(\d{4})/); return m ? +m[1] : null; })();
  const metaLine = e => [e.chapter === "anderes" ? "" : chapter(e.chapter).title, e.place, e.year].filter(Boolean).map(esc).join(" · ");
  const sig = e => `<div class="sig">${esc(e.author)}${e.relation ? `<small>${esc(e.relation)}</small>` : ""}</div>`;

  function page(cls, html) {
    const el = document.createElement("section");
    el.className = "pg " + cls; el.innerHTML = html; book.appendChild(el); return el;
  }

  // Text so auf Seiten verteilen, dass nichts abgeschnitten wird
  function textPages(e, picsHtml) {
    const tokens = (e.body || "").split(/(\s+)/);
    let from = 0, first = true;
    while (true) {
      const el = page("text", `${first ? `${metaLine(e) ? `<p class="meta">${metaLine(e)}</p>` : ""}${e.title ? `<h3>${esc(e.title)}</h3>` : ""}${picsHtml || ""}`
        : `<p class="cont">${esc(e.title || chapter(e.chapter).title)}, Fortsetzung</p>`}<div class="body"></div>${sig(e)}`);
      const body = el.querySelector(".body");
      if (first && tokens.join("").length < 520) el.classList.add("big");
      const fits = n => { body.textContent = tokens.slice(from, n).join("").trim(); return body.scrollHeight <= body.clientHeight + 1; };
      if (fits(tokens.length)) return;
      let lo = from + 1, hi = tokens.length;
      while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (fits(mid)) lo = mid; else hi = mid - 1; }
      // nicht mitten im Wort und möglichst am Satzende umbrechen
      let cut = lo;
      for (let i = lo; i > from + Math.floor((lo - from) * 0.75); i--) if (/[.!?…]["“”»]?$/.test(tokens[i - 1] || "")) { cut = i; break; }
      fits(cut); body.textContent += " …";
      el.querySelector(".sig").remove();
      from = cut; first = false;
    }
  }

  const videoTile = m => `<div class="vid" data-video="${esc(src(m))}"><div class="play"></div>
    <div class="qr">${qrSvg(src(m))}Video ansehen</div></div>`;
  const qrSvg = url => { try { const q = qrcode(0, "M"); q.addData(url); q.make(); return q.createSvgTag({ cellSize: 2, margin: 0, scalable: true }); } catch { return ""; } };
  const tile = m => m.kind === "video" ? videoTile(m) : `<img src="${esc(src(m))}" alt="" loading="eager">`;

  function render() {
    book.innerHTML = "";
    const visible = entries.filter(e => !e.hidden);
    const authors = [...new Set(visible.map(e => e.author.trim()))];
    const photos = visible.reduce((n, e) => n + (e.media || []).length, 0);
    $("stats").textContent = `${visible.length} Erinnerungen von ${authors.length} Menschen, ${photos} Fotos und Videos${demo ? " · Beispieldaten" : ""}`;

    page("green cover", `<div><div class="portrait">${P.photo ? `<img src="${esc(P.photo)}" alt="">` : MOUNTAIN}</div>
      <p class="inmem">In Erinnerung an</p><h1>${esc(P.name)}</h1><p class="dates">${esc(P.dates)}</p></div>${logo(true)}`);
    page("title", `<p class="hand">Weißt du noch?</p>
      <blockquote>${P.quote ? `„${esc(P.quote)}“` : `${esc(P.firstName || P.name.split(" ")[0])}, so wie wir ihn erlebt haben. Erzählt von den Menschen, die ihn kannten und gern hatten.`}</blockquote>
      <div class="who"><b>${authors.length === 1 ? "Ein Mensch erinnert sich" : `${authors.length} Menschen erinnern sich`}</b>${authors.map(esc).join(" · ")}</div>`);

    if (!visible.length) {
      book.insertAdjacentHTML("beforeend", `<p class="empty">Noch keine Beiträge. Sobald jemand etwas teilt, erscheint es hier automatisch als Buchseite.</p>`);
    }

    // Zeitreise: nach Jahrzehnten, dann Erinnerungen ohne Jahr, zum Schluss die persönlichen Worte
    const groups = new Map();
    const byTime = (a, b) => sortYear(a) - sortYear(b) || a.created_at.localeCompare(b.created_at);
    for (const e of [...visible].sort(byTime)) {
      const y = yearOf(e.year);
      const key = e.chapter === "worte" ? "z-worte" : y == null ? "y-ohne" : "d-" + Math.floor(y / 10) * 10;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(e);
    }
    const order = [...groups.keys()].sort();
    for (const key of order) {
      const list = groups.get(key);
      let hand = "Zeitreise", title, sub = "";
      if (key === "z-worte") { hand = "Zum Schluss"; title = chapter("worte").title || "Was wir dir noch sagen wollen"; }
      else if (key === "y-ohne") { hand = "Zeitlos"; title = "Momente, die bleiben"; }
      else {
        const d = +key.slice(2); title = `Die ${d}er Jahre`;
        if (birth) { const a = Math.max(0, d - birth), b = d + 9 - birth; sub = birth >= d ? `Geboren ${birth}` : `Mit ${a} bis ${b} Jahren`; }
      }
      page("green chap", `${MOUNTAIN.replace("<svg", '<svg class="m"')}<p class="hand">${hand}</p><h2>${esc(title)}</h2>
        <p class="cnt">${[sub, list.length === 1 ? "Eine Erinnerung" : `${list.length} Erinnerungen`].filter(Boolean).join(" · ")}</p>`);

      let pendingShort = null;
      const flushShort = () => { if (pendingShort) { textPages(pendingShort); pendingShort = null; } };
      for (const e of list) {
        const media = e.media || [];
        const imgs = media.filter(m => m.kind === "image"), vids = media.filter(m => m.kind === "video");
        const body = (e.body || "").trim();
        const short = !media.length && body.length <= 460 && (body.match(/\n/g) || []).length <= 5;

        if (short) {
          if (!pendingShort) { pendingShort = e; continue; }
          const a = pendingShort; pendingShort = null;
          page("text half", [a, e].map(x => `<div class="item">${metaLine(x) ? `<p class="meta">${metaLine(x)}</p>` : ""}
            ${x.title ? `<h3>${esc(x.title)}</h3>` : ""}<div class="body">${esc(x.body)}</div>${sig(x)}</div>`).join(""));
          continue;
        }
        flushShort();

        let rest = [...imgs];
        if (imgs.length) {
          const h = rest.shift();
          page("hero", `<img src="${esc(src(h))}" alt=""><div class="cap"><h3>${esc(e.title || chapter(e.chapter).title)}</h3>
            <p>${[metaLine(e), esc(e.author)].filter(Boolean).join(" · ")}</p></div>`);
        }
        if (body) {
          const pics = body.length < 900 ? rest.splice(0, Math.min(2, rest.length)) : [];
          textPages(e, pics.length ? `<div class="pics">${pics.map(m => `<img src="${esc(src(m))}" alt="">`).join("")}</div>` : "");
        } else if (!imgs.length && e.title) {
          textPages(e);
        }
        const tiles = [...rest, ...vids];
        for (let i = 0; i < tiles.length; i += 4) {
          const chunk = tiles.slice(i, i + 4);
          page(`grid n${chunk.length}`, chunk.map(tile).join(""));
        }
      }
      flushShort();
    }

    page("green back", `<div>${logo(true)}</div>`);

    // Seitenzahlen
    const pages = [...book.querySelectorAll(".pg")];
    pages.forEach((p, i) => { if (i > 0 && i < pages.length - 1) p.insertAdjacentHTML("beforeend", `<span class="no">${i + 1}</span>`); });
    fitZoom(); stills();
  }

  // Standbild aus jedem Video für die gedruckte Seite
  function stills() {
    book.querySelectorAll(".vid[data-video]").forEach(box => {
      const v = document.createElement("video");
      v.crossOrigin = "anonymous"; v.muted = true; v.preload = "auto"; v.playsInline = true;
      const done = () => { clearTimeout(t); v.removeAttribute("src"); v.load(); };
      const t = setTimeout(done, 10000);
      v.addEventListener("loadedmetadata", () => { v.currentTime = Math.min(1, (v.duration || 2) / 3); });
      v.addEventListener("seeked", () => {
        try {
          const cv = document.createElement("canvas"); cv.width = v.videoWidth; cv.height = v.videoHeight;
          cv.getContext("2d").drawImage(v, 0, 0);
          box.insertAdjacentHTML("afterbegin", `<img class="still" alt="" src="${cv.toDataURL("image/jpeg", 0.85)}">`);
        } catch {}
        done();
      }, { once: true });
      v.addEventListener("error", done, { once: true });
      v.src = box.dataset.video;
    });
  }

  function fitZoom() {
    const mm = 793.7; // 210 mm Seitenbreite in CSS-Pixeln
    document.documentElement.style.setProperty("--z", Math.min(1, (innerWidth - 24) / mm).toFixed(3));
  }
  addEventListener("resize", fitZoom);

  // ---------- Beispieldaten für die Vorschau ohne Datenbank ----------
  function art(a, b, c, w = 1600, h = 1100) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/><circle cx="${w * .72}" cy="${h * .3}" r="${h * .11}" fill="#ffd7a8"/><path d="M0 ${h * .75}C${w * .2} ${h * .45} ${w * .35} ${h * .4} ${w * .5} ${h * .62}S${w * .8} ${h * .5} ${w} ${h * .7}V${h}H0z" fill="${c}"/><path d="M0 ${h * .88}C${w * .3} ${h * .7} ${w * .6} ${h * .8} ${w} ${h * .78}V${h}H0z" fill="#264d3f"/></svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }
  function demoEntries() {
    const im = (a, b, c) => ({ kind: "image", url: art(a, b, c) });
    const d = (n) => new Date(Date.now() - n * 36e5).toISOString();
    return [
      { id: "1", created_at: d(9), author: "Anna", relation: "Nichte", chapter: "reisen", title: "Der Sommer am Gardasee", year: "1998", place: "Malcesine",
        body: "Ich weiß noch, wie wir jeden Morgen als Erste am Wasser waren. Du hast immer gesagt, der See gehört um sieben Uhr nur uns.\n\nAbends gab es Eis auf der Mauer am Hafen, und du hast jedem Boot einen Namen gegeben.",
        media: [im("#9cc3d5", "#f6e7d0", "#6f9f9a"), im("#f3c7a6", "#fbeee0", "#b98d6a"), im("#bcd6c8", "#f4efe6", "#7aa58d")] },
      { id: "2", created_at: d(8), author: "Thomas", relation: "Kollege", chapter: "alltag", title: "Der Kaffee um zehn", year: "2000er Jahre", body: "Pünktlich um zehn stand die Tasse auf meinem Tisch. Ohne Worte, jeden Tag, zwölf Jahre lang.", media: [] },
      { id: "3", created_at: d(7), author: "Maria", relation: "Schwester", chapter: "alltag", title: "Das Lachen", body: "Wenn du gelacht hast, hat der ganze Raum mitgelacht. Auch die, die den Witz nicht verstanden hatten.", media: [] },
      { id: "4", created_at: d(6), author: "Jonas", relation: "Enkel", chapter: "alltag", title: "Omas Marmorkuchen", year: "1970er Jahre", place: "",
        body: "250 g Butter, 250 g Zucker, 5 Eier, 500 g Mehl, 1 Päckchen Backpulver, 125 ml Milch, 2 EL Kakao.\n\nButter und Zucker schaumig rühren, Eier einzeln dazu. Mehl mit Backpulver und Milch unterheben. Ein Drittel des Teigs mit Kakao verrühren, abwechselnd in die Form geben und mit der Gabel einmal durchziehen. 60 Minuten bei 175 Grad.\n\nDas Wichtigste hat nie im Rezept gestanden: Der Kuchen wurde immer erst angeschnitten, wenn alle am Tisch saßen.",
        media: [im("#e8cfae", "#fbf3e6", "#c99c6a")] },
      { id: "5", created_at: d(5), author: "Sabine", relation: "Freundin seit der Schulzeit", chapter: "meilensteine", title: "Der erste Marathon", year: "2004", place: "Berlin",
        body: Array(9).fill("Niemand hatte geglaubt, dass du es schaffst, am wenigsten du selbst. Bei Kilometer 30 hast du mir eine Nachricht geschickt: nur ein Smiley.").join(" "),
        media: [im("#f5b38f", "#fde9dc", "#d97f58"), im("#c1d8d2", "#eef5f1", "#6e9c8f")] },
      { id: "6", created_at: d(4), author: "Lukas", relation: "Patenkind", chapter: "feste", title: "Silvester 2019", year: "2019", place: "",
        body: "", media: [im("#2f4f63", "#8aa5b3", "#40747b"), im("#3d3150", "#c79a8f", "#7d5a6a"), im("#264d3f", "#9bb7a7", "#40747b"), im("#4a5d6d", "#e8c4a0", "#8b7d6b"), im("#2b3a4a", "#b7c9d6", "#40747b"), { kind: "video", url: "https://example.com/beispiel-video.mp4" }] },
      { id: "7", created_at: d(3), author: "Maria", relation: "Schwester", chapter: "worte", title: "", body: "Danke für jeden Anruf, der mit „Ich wollte nur kurz …“ anfing und eine Stunde dauerte.", media: [] },
    ].map(e => ({ hidden: false, ...e }));
  }

  document.fonts.ready.then(start);
}
