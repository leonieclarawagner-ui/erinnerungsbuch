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
  $("startBtn").textContent = "Eine Erinnerung aufschreiben";
  if (C.collectUntil) {
    const until = C.collectUntil.replace(" ", "\u00a0");
    $("untilHow").textContent = until;
    $("untilDone").textContent = `Gesammelt wird bis zum ${until}. Danach entsteht das Buch.`;
  }
  document.title = `Erinnerungen an ${P.name} · mount memory`;
  if (!configured()) $("testmode").hidden = false;
  $("pickHint").textContent = `Bis zu ${C.maxFiles} Fotos. Auch ein altes Papierfoto, eine Zeichnung oder einen Brief kannst du einfach abfotografieren.`;

  // ---------- Gemerkt auf diesem Handy: Name, Entwürfe je Thema, gespeicherte Themen ----------
  const store = {
    get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };
  const me = store.get("mm_me", {});
  if (me.author) $("author").value = me.author;
  if (me.relation) $("relation").value = me.relation;
  ["author", "relation"].forEach(f => $(f).addEventListener("input", () => store.set("mm_me", { author: $("author").value, relation: $("relation").value })));
  const doneMap = () => store.get("mm_done", {});        // { thema: Anzahl gespeicherter Beiträge }
  const drafts = () => store.get("mm_drafts", {});        // { thema: { body, place, era, question } }
  const saveDraft = () => {
    if (!chapterId) return;
    const d = drafts(); d[chapterId] = { body: $("body").value, place: $("place").value, era, question }; store.set("mm_drafts", d);
  };
  ["body", "place"].forEach(f => $(f).addEventListener("input", saveDraft));
  let justSaved = null, filesTopic = null;

  // ---------- Bildschirme ----------
  const screenOf = n => document.querySelector(`.screen[data-s="${n}"]`);
  function show(n) {
    if (!screenOf(n)) n = 0;
    if ((n === 2 || n === 3) && !$("author").value.trim()) n = 1;
    if (n === 3 && !chapterId) n = 2;
    if (n === LAST && !Object.keys(doneMap()).length) n = 0;
    if (cur === 3 && n !== 3) saveDraft();
    cur = n;
    screens.forEach(s => s.hidden = +s.dataset.s !== n);
    $("dots").innerHTML = "";
    screenOf(n).querySelectorAll("[data-err]").forEach(e => e.textContent = "");
    if (n === 2) drawList();
    if (n === 3) openTopic();
    scrollTo(0, 0);
  }
  // Der Zurück-Knopf des Handys geht einen Schritt zurück, statt die Seite zu verlassen
  const go = n => {
    const h = n ? "#schritt-" + n : "";
    if (location.hash !== h && !(n === 0 && !location.hash)) location.hash = h; else show(n);
  };
  addEventListener("hashchange", () => show(+(location.hash.match(/schritt-(\d)/)?.[1] || 0)));
  document.addEventListener("click", e => { const g = e.target.closest("[data-go]"); if (g) go(+g.dataset.go); });

  const err = msg => { const el = screenOf(cur).querySelector("[data-err]"); if (el) el.textContent = msg; };
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-next]"); if (!b) return;
    if (!$("author").value.trim()) { err("Bitte schreib deinen Namen in das Feld."); $("author").focus(); return; }
    go(2);
  });
  ["author", "relation"].forEach(id => $(id).addEventListener("keydown", e => {
    if (e.key !== "Enter") return; e.preventDefault();
    id === "author" ? $("relation").focus() : document.querySelector("[data-next='1']").click();
  }));

  // ---------- Themenliste: Mittelpunkt, mit Haken für Gespeichertes ----------
  function drawList() {
    const dm = doneMap(), n = Object.values(dm).reduce((a, b) => a + b, 0);
    $("tiles").innerHTML = C.chapters.map(c => {
      const k = dm[c.id] || 0;
      const sub = k ? (k === 1 ? "Gespeichert. Antippen, um noch etwas zu ergänzen." : `${k} Erinnerungen gespeichert. Antippen für noch eine.`) : (c.hint || "");
      return `<button type="button" data-ch="${esc(c.id)}" class="${k ? "isdone" : ""}"><span><span class="chk" aria-hidden="true">✓</span>${esc(c.label || c.title)}</span>${sub ? `<small>${esc(sub)}</small>` : ""}</button>`;
    }).join("");
    $("doneBtn").hidden = !n;
    $("listH").textContent = n ? "Worüber möchtest du noch erzählen?" : "Worüber möchtest du erzählen?";
    $("listLead").hidden = !!n;
    if (justSaved) {
      $("saved").textContent = `Gespeichert, danke! Du kannst ein weiteres Thema wählen oder unten auf „Ich bin fertig“ tippen.`;
      $("saved").hidden = false; justSaved = null;
    } else $("saved").hidden = true;
  }
  $("tiles").addEventListener("click", e => {
    const b = e.target.closest("[data-ch]"); if (!b) return;
    chapterId = b.dataset.ch; store.set("mm_topic", chapterId); go(3);
  });
  $("doneBtn").addEventListener("click", () => go(LAST));
  chapterId = store.get("mm_topic", null);

  // ---------- Schreibseite ----------
  function openTopic() {
    const c = chapter(chapterId), d = drafts()[chapterId] || {};
    if (filesTopic !== chapterId) { files.forEach(f => URL.revokeObjectURL(f.url)); files = []; filesTopic = chapterId; }
    $("topicLabel").textContent = c.label || c.title;
    $("ask").textContent = c.ask || c.q || "Erzähl davon.";
    $("body").placeholder = c.ex || "Ich weiß noch, wie …";
    $("body").value = d.body || ""; $("place").value = d.place || "";
    era = d.era || null; question = d.question || null;
    $("helpBox").hidden = true; $("helpBtn").setAttribute("aria-expanded", "false"); $("helpBtn").textContent = "Ich brauche Hilfe beim Erinnern";
    $("sendErr").textContent = "";
    drawQuestions(); drawDecades(); drawThumbs();
  }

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
    question = b.textContent; saveDraft(); drawQuestions();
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
    era = era === b.dataset.era ? null : b.dataset.era; saveDraft(); drawDecades();
  });
  const when = () => era && era !== "?" ? era.replace(/^(\d{4})er$/, "$1er Jahre") : "";

  // ---------- Fotos ----------
  function drawThumbs() {
    $("thumbs").innerHTML = files.map((f, i) => `<div class="thumb">${f.kind === "video"
      ? `<video src="${f.url}" muted playsinline preload="metadata"></video><span class="tag">Video</span>`
      : `<img src="${f.url}" alt="">`}<button type="button" data-rm="${i}">Entfernen</button></div>`).join("");
    $("pickLabel").textContent = files.length ? "Weitere auswählen" : "Aus dem Handy wählen";
    $("camLabel").textContent = files.length ? "Noch ein Foto" : "Foto aufnehmen";
  }
  function addFiles(list) {
    let msg = "";
    for (const file of list) {
      if (files.length >= C.maxFiles) { msg = `Es passen höchstens ${C.maxFiles} Fotos zu einer Erinnerung. Die anderen kannst du nach dem Speichern als weitere Erinnerung hinzufügen.`; break; }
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

  let busy = false;
  $("send").addEventListener("click", async () => {
    if (busy) return;
    $("sendErr").textContent = "";
    if (!$("body").value.trim() && !files.length) { $("sendErr").textContent = "Bitte schreib ein paar Worte oder füge ein Foto hinzu."; return; }
    if (!configured()) { $("sendErr").textContent = "Testmodus: Es wird nichts gespeichert."; return; }
    busy = true; $("sendNav").hidden = true; $("sending").hidden = false;
    try {
      const media = [], steps = files.length + 1;
      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        progress(files.length > 1 ? `Foto ${i + 1} von ${files.length} wird gesendet …` : "Foto wird gesendet …", i / steps);
        let blob = f.file, type = f.file.type || "application/octet-stream", ext = "bin", w = 0, h = 0;
        if (f.kind === "image" && type !== "image/gif") {
          const r = await shrink(f.file);
          if (!r) throw new Error("Ein Foto ließ sich nicht öffnen. Bitte entferne es und nimm ein anderes Foto.");
          ({ blob, w, h } = r); type = "image/jpeg"; ext = "jpg";
        } else if (type === "image/gif") ext = "gif";
        if (f.kind === "video") ext = type === "video/quicktime" ? "mov" : type === "video/webm" ? "webm" : "mp4";
        const path = `${new Date().toISOString().slice(0, 10)}/${uid()}.${ext}`;
        const { error } = await db().storage.from(C.bucket).upload(path, blob, { contentType: type, upsert: false });
        if (error) throw new Error("Das Senden hat nicht geklappt. Vielleicht ist das Internet gerade schwach. Bitte tippe noch einmal auf „Speichern“.");
        media.push({ path, kind: f.kind, w, h });
      }
      progress("Fast fertig …", (steps - 1) / steps);
      const body = $("body").value.trim();
      const row = {
        author: $("author").value.trim(), relation: $("relation").value.trim() || null, chapter: chapterId,
        title: body && question ? question : null, body: body || null,
        year: when() || null, place: $("place").value.trim() || null, media,
      };
      const { error } = await db().from("entries").insert(row);
      if (error) throw new Error("Das Speichern hat nicht geklappt. Bitte tippe noch einmal auf „Speichern“.");
      progress("Fertig", 1);
      const dm = doneMap(); dm[chapterId] = (dm[chapterId] || 0) + 1; store.set("mm_done", dm);
      const d = drafts(); delete d[chapterId]; store.set("mm_drafts", d);
      files.forEach(f => URL.revokeObjectURL(f.url)); files = [];
      ["body", "place"].forEach(id => $(id).value = ""); chapterId = null; era = null; question = null; store.set("mm_topic", null);
      justSaved = true; cur = 2; go(2);
    } catch (e) {
      $("sendErr").textContent = e.message;
    } finally { busy = false; $("sendNav").hidden = false; $("sending").hidden = true; }
  });

  show(+(location.hash.match(/schritt-(\d)/)?.[1] || 0));
}
