{
  const { C, MOUNTAIN, logo, esc, configured, db, chapter } = MM;
  const $ = id => document.getElementById(id);
  const P = C.person;
  const screens = [...document.querySelectorAll(".screen")];
  const LAST = 6; // Danke-Bildschirm
  let chapterId = null, era = null, question = null, files = [], cur = 0;

  // ---------- Kopf ----------
  $("logo").innerHTML = logo();
  $("portrait").innerHTML = P.photo ? `<img src="${esc(P.photo)}" alt="${esc(P.name)}">` : MOUNTAIN;
  $("name").textContent = P.name; $("dates").textContent = P.dates;
  if (P.quote) { $("quote").textContent = `„${P.quote}“`; $("quote").hidden = false; }
  $("doneIcon").innerHTML = MOUNTAIN;
  const first = P.firstName || P.name.split(" ")[0];
  document.querySelectorAll("[data-first]").forEach(el => el.textContent = first);
  $("startBtn").textContent = `Eine Erinnerung an ${first} teilen`;
  if (C.collectUntil) {
    const until = C.collectUntil.replace(" ", "\u00a0");
    $("untilNote").textContent = `Du kannst bis zum ${until} etwas teilen. Danach entsteht daraus das Buch.`;
    $("untilDone").textContent = `Gesammelt wird bis zum ${until}. Danach entsteht das Buch.`;
  }
  document.title = `Erinnerungen an ${P.name} · mount memory`;
  if (!configured()) $("testmode").hidden = false;
  $("pickHint").textContent = `Bis zu ${C.maxFiles} Fotos. Kurze Videos gehen auch.`;

  // ---------- Entwurf merken, falls die Seite versehentlich neu lädt ----------
  const FIELDS = ["author", "relation", "contact", "body", "place"];
  const save = () => { try { localStorage.setItem("mm_draft", JSON.stringify({ ...Object.fromEntries(FIELDS.map(f => [f, $(f).value])), chapterId, era, question })); } catch {} };
  try {
    const d = JSON.parse(localStorage.getItem("mm_draft") || "{}");
    FIELDS.forEach(f => { if (d[f]) $(f).value = d[f]; });
    ({ chapterId = null, era = null, question = null } = d);
  } catch {}
  FIELDS.forEach(f => $(f).addEventListener("input", save));

  // ---------- Schritte ----------
  function show(n) {
    if (n >= 2 && n <= 5 && !$("author").value.trim()) n = 1;
    if (n >= 3 && n <= 5 && !chapterId) n = 2;
    if (n === LAST && cur !== 5 && cur !== LAST) n = 0;
    cur = n;
    screens.forEach(s => s.hidden = +s.dataset.s !== n);
    $("dots").innerHTML = n >= 1 && n <= 5 ? [1, 2, 3, 4].map(i => `<i class="${i <= n ? "on" : ""}"></i>`).join("") : "";
    screens[n].querySelectorAll("[data-err]").forEach(e => e.textContent = "");
    if (n === 2) drawTiles();
    if (n === 3) { drawQuestions(); drawDecades(); }
    if (n === 4) drawThumbs();
    if (n === 5) drawSummary();
    scrollTo(0, 0);
  }
  // Der Zurück-Knopf des Handys geht einen Schritt zurück, statt die Seite zu verlassen
  const go = n => {
    const h = n ? "#schritt-" + n : "";
    if (location.hash !== h && !(n === 0 && !location.hash)) location.hash = h; else show(n);
  };
  addEventListener("hashchange", () => show(+(location.hash.match(/schritt-(\d)/)?.[1] || 0)));
  document.addEventListener("click", e => { const g = e.target.closest("[data-go]"); if (g) go(+g.dataset.go); });

  const err = msg => { const el = screens[cur].querySelector("[data-err]"); if (el) el.textContent = msg; };
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-next]"); if (!b) return;
    const s = b.dataset.next;
    if (s === "1") { if (!$("author").value.trim()) { err("Bitte schreib deinen Namen in das Feld."); $("author").focus(); return; } go(2); }
    if (s === "3") go(4);
    if (s === "4") {
      if (!$("body").value.trim() && !files.length) { err("Bitte wähle ein Foto aus oder tippe auf „Zurück“ und schreib ein paar Worte."); return; }
      go(5);
    }
  });
  ["author", "relation", "contact"].forEach(id => $(id).addEventListener("keydown", e => {
    if (e.key !== "Enter") return; e.preventDefault();
    id === "author" ? $("relation").focus() : id === "relation" ? $("contact").focus() : document.querySelector("[data-next='1']").click();
  }));

  // ---------- Thema ----------
  function drawTiles() {
    $("tiles").innerHTML = C.chapters.map(c => `<button type="button" data-ch="${esc(c.id)}" aria-pressed="${c.id === chapterId}">${esc(c.label || c.title)}${c.hint ? `<small>${esc(c.hint)}</small>` : ""}</button>`).join("");
  }
  $("tiles").addEventListener("click", e => {
    const b = e.target.closest("[data-ch]"); if (!b) return;
    if (chapterId !== b.dataset.ch) question = null;
    chapterId = b.dataset.ch; save(); drawTiles(); setTimeout(() => go(3), 180);
  });

  // ---------- Hilfe beim Erinnern: Fragen erst auf Wunsch ----------
  function drawQuestions() {
    const qs = [chapter(chapterId).q, ...(C.questions || [])].filter(Boolean).filter((q, i, a) => a.indexOf(q) === i).slice(0, 6);
    $("qs").innerHTML = qs.map(q => `<button type="button" aria-pressed="${q === question}">${esc(q)}</button>`).join("");
    $("prompt").textContent = question || ""; $("prompt").hidden = !question;
  }
  $("helpBtn").addEventListener("click", () => {
    const open = $("helpBox").hidden;
    $("helpBox").hidden = !open; $("helpBtn").setAttribute("aria-expanded", open);
    $("helpBtn").textContent = open ? "Fragen ausblenden" : "Ich brauche Hilfe beim Erinnern";
  });
  $("qs").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    question = b.textContent; save(); drawQuestions();
    $("helpBox").hidden = true; $("helpBtn").setAttribute("aria-expanded", "false"); $("helpBtn").textContent = "Andere Frage wählen";
    $("prompt").scrollIntoView({ block: "start", behavior: "smooth" }); $("body").focus({ preventScroll: true });
  });

  // ---------- Wann ungefähr: ein Tipp auf das Jahrzehnt ----------
  const span = (() => { const m = String(P.dates).match(/(\d{4})\D+(\d{4})/); return m ? [+m[1], +m[2]] : [1940, new Date().getFullYear()]; })();
  function drawDecades() {
    const list = [];
    for (let d = Math.floor(span[0] / 10) * 10; d <= span[1]; d += 10) list.push(`${d}er`);
    $("decades").innerHTML = [...list, "?"].map(d => `<button type="button" data-era="${d}" aria-pressed="${era === d}">${d === "?" ? "Weiß nicht" : d}</button>`).join("");
  }
  $("decades").addEventListener("click", e => {
    const b = e.target.closest("[data-era]"); if (!b) return;
    era = era === b.dataset.era ? null : b.dataset.era; save(); drawDecades();
  });
  const when = () => era && era !== "?" ? era.replace(/^(\d{4})er$/, "$1er Jahre") : "";

  // ---------- Fotos ----------
  function drawThumbs() {
    $("thumbs").innerHTML = files.map((f, i) => `<div class="thumb">${f.kind === "video"
      ? `<video src="${f.url}" muted playsinline preload="metadata"></video><span class="tag">Video</span>`
      : `<img src="${f.url}" alt="">`}<button type="button" data-rm="${i}">Entfernen</button></div>`).join("");
    $("pickLabel").textContent = files.length ? "Weitere Fotos auswählen" : "Fotos aus dem Handy auswählen";
    $("camLabel").textContent = files.length ? "Noch ein Foto aufnehmen" : "Mit der Kamera fotografieren";
    $("photoNext").textContent = files.length ? "Weiter" : "Ohne Foto weiter";
  }
  function addFiles(list) {
    let msg = "";
    for (const file of list) {
      if (files.length >= C.maxFiles) { msg = `Es passen höchstens ${C.maxFiles} Fotos zu einer Erinnerung. Teile die anderen gern als nächste Erinnerung.`; break; }
      const kind = file.type.startsWith("video/") ? "video" : file.type.startsWith("image/") || /\.(heic|heif)$/i.test(file.name) ? "image" : null;
      if (!kind) { msg = "Diese Datei ist kein Foto oder Video."; continue; }
      if (kind === "video" && file.size > C.maxVideoMB * 1048576) { msg = "Dieses Video ist leider zu lang. Bitte nimm ein kürzeres (etwa 1 Minute)."; continue; }
      files.push({ file, kind, url: URL.createObjectURL(file) });
    }
    drawThumbs(); err(msg);
  }
  ["files", "camera"].forEach(id => $(id).addEventListener("change", e => { addFiles(e.target.files); e.target.value = ""; }));
  $("thumbs").addEventListener("click", e => {
    const i = e.target.closest("[data-rm]")?.dataset.rm; if (i == null) return;
    URL.revokeObjectURL(files[i].url); files.splice(+i, 1); drawThumbs();
  });

  // ---------- Zusammenfassung ----------
  function drawSummary() {
    const rows = [["Von", [$("author").value.trim(), $("relation").value.trim()].filter(Boolean).join(", ")],
      ["Thema", chapter(chapterId).label || chapter(chapterId).title],
      ["Erinnerung", $("body").value.trim() || "(nur Fotos)"],
      ["Wann und wo", [when(), $("place").value.trim()].filter(Boolean).join(", ")],
      ["Fotos und Videos", files.length ? `${files.length} ausgewählt` : "keine"]];
    $("summary").innerHTML = rows.filter(r => r[1]).map(([k, v]) => `<div><b>${k}</b><span class="${k === "Erinnerung" ? "text" : ""}">${esc(v)}</span></div>`).join("");
  }

  // ---------- Senden ----------
  // Fotos für den Druck: lange Kante bis 3200 px (reicht ganzseitig im 21 x 28 Buch).
  // Klappt das auf einem älteren Handy nicht, wird es mit 2200 px noch einmal versucht.
  const shrink = async file => (await shrinkTo(file, 3200)) || shrinkTo(file, 2200);
  const shrinkTo = (file, max) => new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.round(img.naturalWidth * s), h = Math.round(img.naturalHeight * s);
      const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
      try { cv.getContext("2d").drawImage(img, 0, 0, w, h); } catch { return resolve(null); }
      cv.toBlob(b => { cv.width = cv.height = 0; resolve(b ? { blob: b, w, h } : null); }, "image/jpeg", 0.85);
    };
    img.onerror = () => resolve(null);
    img.src = URL.createObjectURL(file);
  });
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
  const progress = (t, f) => { $("sendText").textContent = t; $("meter").style.width = Math.round(f * 100) + "%"; };

  $("send").addEventListener("click", async () => {
    $("sendErr").textContent = "";
    if (!configured()) { $("sendErr").textContent = "Testmodus: Es wird nichts gespeichert."; return; }
    $("sendNav").hidden = true; $("sending").hidden = false;
    try {
      const media = [], steps = files.length + 1;
      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        progress(files.length > 1 ? `Foto ${i + 1} von ${files.length} wird gesendet …` : "Foto wird gesendet …", i / steps);
        let blob = f.file, type = f.file.type || "application/octet-stream", ext = "bin", w = 0, h = 0;
        if (f.kind === "image" && type !== "image/gif") {
          const r = await shrink(f.file);
          if (!r) throw new Error("Ein Foto ließ sich nicht öffnen. Tippe auf „Zurück und ändern“ und nimm ein anderes Foto.");
          ({ blob, w, h } = r); type = "image/jpeg"; ext = "jpg";
        } else if (type === "image/gif") ext = "gif";
        if (f.kind === "video") ext = type === "video/quicktime" ? "mov" : type === "video/webm" ? "webm" : "mp4";
        const path = `${new Date().toISOString().slice(0, 10)}/${uid()}.${ext}`;
        const { error } = await db().storage.from(C.bucket).upload(path, blob, { contentType: type, upsert: false });
        if (error) throw new Error("Das Senden hat nicht geklappt. Vielleicht ist das Internet gerade schwach. Bitte tippe noch einmal auf „Erinnerung abschicken“.");
        media.push({ path, kind: f.kind, w, h });
      }
      progress("Fast fertig …", (steps - 1) / steps);
      const body = $("body").value.trim();
      const row = {
        author: $("author").value.trim(), relation: $("relation").value.trim() || null, chapter: chapterId,
        title: body && question ? question : null, body: body || null,
        year: when() || null, place: $("place").value.trim() || null, media,
      };
      const contact = $("contact").value.trim();
      let { error } = await db().from("entries").insert(contact ? { ...row, contact } : row);
      // Falls die Datenbank das Kontaktfeld (noch) nicht kennt: ohne Kontakt speichern, damit nichts verloren geht
      if (error && contact) ({ error } = await db().from("entries").insert(row));
      if (error) throw new Error("Das Speichern hat nicht geklappt. Bitte tippe noch einmal auf „Erinnerung abschicken“.");
      progress("Fertig", 1);
      files.forEach(f => URL.revokeObjectURL(f.url)); files = [];
      ["body", "place"].forEach(id => $(id).value = ""); chapterId = null; era = null; question = null; save();
      go(LAST);
    } catch (e) {
      $("sendErr").textContent = e.message;
    } finally { $("sendNav").hidden = false; $("sending").hidden = true; }
  });
  $("again").addEventListener("click", () => go(2));
  $("finish").addEventListener("click", () => go(0));

  show(+(location.hash.match(/schritt-(\d)/)?.[1] || 0));
}
