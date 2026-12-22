// Alles, was für diese eine Person angepasst wird, steht hier.
window.MM_CONFIG = {
  // Aus Supabase: Project Settings > API (beide Werte sind öffentlich und dürfen hier stehen)
  supabaseUrl: "https://fjihzfraujerfehrsrva.supabase.co",
  supabaseAnonKey: "sb_publishable_nuFcnQT2aLfRVsij_DP59g_Vfbjylhh",
  bucket: "erinnerungen",

  // Adresse der Gäste-Seite (für QR-Code und Karte)
  siteUrl: "https://leonieclarawagner-ui.github.io/erinnerungsbuch/",

  person: {
    name: "Kurt Renner",
    firstName: "Kurt",
    dates: "1935 – 2026",
    // Foto liegt neben der Seite in assets/. Leer lassen, dann erscheint das Berg-Zeichen.
    photo: "assets/kurt.jpg",
    // Ein Satz für die erste Seite. Leer lassen, wenn nicht gewünscht.
    quote: "",
  },

  // Kapitel des Buchs, in dieser Reihenfolge. Fragen helfen beim Schreiben.
  chapters: [
    // label/hint: so sehen es die Gäste in der Liste. title: so heißt es im Buch.
    // ask: Aufforderung über dem Schreibfeld. ex: graues Beispiel im leeren Feld.
    { id: "begegnung", title: "Wie wir uns kennen", label: "Wie wir uns kennengelernt haben", hint: "Euer erstes Treffen, dein erster Eindruck", q: "Wann und wo habt ihr euch kennengelernt? Was war dein erster Eindruck?", ask: "Erzähl, wie ihr euch kennengelernt habt. Wo war das, und wie war dein erster Eindruck von Kurt?", ex: "Es war 2018 in Frankfurt. Kurt kam zur Tür herein und hat als Erstes …" },
    { id: "alltag", title: "Alltag & Eigenheiten", label: "Typisch Kurt", hint: "Ein Spruch, eine Angewohnheit, sein Lachen", q: "Welche Angewohnheit, welcher Spruch, welches Lachen fällt dir sofort ein?", ask: "Was war typisch Kurt? Erzähl von einem Spruch, einer Angewohnheit oder einem Moment, in dem er ganz er selbst war.", ex: "Jedes Mal, wenn wir uns gesehen haben, hat er …" },
    { id: "reisen", title: "Reisen & Urlaube", label: "Eine Reise oder ein Ausflug", hint: "Urlaube, Wanderungen, Erlebnisse unterwegs", q: "Wohin ging die Reise? Was ist dir von unterwegs geblieben?", ask: "Erzähl von einer Reise oder einem Ausflug mit Kurt. Was habt ihr erlebt, und was ist dir besonders geblieben?", ex: "Im Sommer sind wir zusammen an den Gardasee gefahren. Unterwegs …" },
    { id: "feste", title: "Feste & Familie", label: "Ein Fest oder ein Familienmoment", hint: "Geburtstage, Weihnachten, gemeinsame Abende", q: "Welches Fest, welcher Abend, welche Runde bleibt dir im Kopf?", ask: "Erzähl von einem Fest, einem Familienabend oder einer gemeinsamen Runde. Wie war die Stimmung, und was hat Kurt gemacht?", ex: "An Weihnachten saßen wir alle um den großen Tisch, und Kurt …" },
    { id: "meilensteine", title: "Meilensteine & Erfolge", label: "Etwas, worauf er stolz war", hint: "Wendepunkte, Erfolge, besondere Tage", q: "Welcher Moment war ein Wendepunkt oder ein großer Stolz?", ask: "Worauf war Kurt stolz? Erzähl von einem besonderen Tag, einem Erfolg oder einem Wendepunkt in seinem Leben.", ex: "Ich weiß noch, wie stolz er war, als …" },
    { id: "worte", title: "Was ich dir noch sagen will", label: "Ein paar Worte an Kurt", hint: "Was du ihm noch sagen möchtest", q: "Was möchtest du ihm noch sagen?", ask: "Was möchtest du Kurt noch sagen? Schreib es ihm so, als würde er es lesen.", ex: "Lieber Kurt, ich möchte dir danke sagen für …" },
    { id: "anderes", title: "Erinnerungen", label: "Etwas anderes", hint: "Wenn nichts davon passt, oder nur Fotos", q: "Was fällt dir zuerst ein, wenn du an ihn denkst?", ask: "Was fällt dir ein, wenn du an Kurt denkst? Erzähl einfach drauflos, oder schick nur Fotos.", ex: "Wenn ich an Kurt denke, sehe ich ihn vor mir, wie er …" },
  ],

  // Erinnerungshilfen: antippbare Beispielfragen über dem Textfeld
  questions: [
    "Wann und wo habt ihr euch kennengelernt?",
    "Was hat er immer gesagt?",
    "Ein Moment, über den ihr gelacht habt?",
    "Was hast du von ihm gelernt?",
    "Welcher Moment mit ihm macht dich heute noch froh?",
    "Wofür möchtest du Danke sagen?",
  ],

  // Bis wann gesammelt wird (nur Hinweistext, die Seite bleibt offen)
  collectUntil: "5. Januar",

  maxVideoMB: 50,
  maxFiles: 8,
};
