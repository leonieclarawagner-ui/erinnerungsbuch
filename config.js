// Alles, was für diese eine Person angepasst wird, steht hier.
window.MM_CONFIG = {
  // Aus Supabase: Project Settings > API (beide Werte sind öffentlich und dürfen hier stehen)
  supabaseUrl: "https://fjihzfraujerfehrsrva.supabase.co",
  supabaseAnonKey: "sb_publishable_nuFcnQT2aLfRVsij_DP59g_Vfbjylhh",
  bucket: "erinnerungen",

  person: {
    name: "Vorname Nachname",
    dates: "1950 – 2026",
    // Foto liegt neben der Seite in assets/. Leer lassen, dann erscheint das Berg-Zeichen.
    photo: "",
    // Ein Satz für die erste Seite. Leer lassen, wenn nicht gewünscht.
    quote: "",
  },

  // Kapitel des Buchs, in dieser Reihenfolge. Fragen helfen beim Schreiben.
  chapters: [
    { id: "begegnung", title: "Wie wir uns kennen", q: "Wann und wo habt ihr euch kennengelernt? Was war dein erster Eindruck?" },
    { id: "reisen", title: "Reisen & Urlaube", q: "Wohin ging die Reise? Was ist dir von unterwegs geblieben?" },
    { id: "rezepte", title: "Rezepte & Küche", q: "Welches Gericht gehört zu ihm? Zutaten, Zubereitung oder die Geschichte dazu." },
    { id: "meilensteine", title: "Meilensteine & Erfolge", q: "Welcher Moment war ein Wendepunkt oder ein großer Stolz?" },
    { id: "alltag", title: "Alltag & Eigenheiten", q: "Welche Angewohnheit, welcher Spruch, welches Lachen fällt dir sofort ein?" },
    { id: "feste", title: "Feste & Familie", q: "Welches Fest, welcher Abend, welche Runde bleibt dir im Kopf?" },
    { id: "worte", title: "Was ich dir noch sagen will", q: "Was möchtest du ihm noch sagen?" },
  ],

  // Erinnerungshilfen: antippbare Beispielfragen über dem Textfeld
  questions: [
    "Wann und wo habt ihr euch kennengelernt?",
    "Was hat er immer gesagt?",
    "Ein Moment, über den ihr gelacht habt?",
    "Was hast du von ihm gelernt?",
    "Wobei hast du ihn zuletzt erlebt?",
    "Wofür möchtest du Danke sagen?",
  ],

  maxVideoMB: 50,
  maxFiles: 8,
};
