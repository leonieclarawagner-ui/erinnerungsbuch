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
    // label/hint: so sehen es die Gäste. title: so heißt es im Buch.
    { id: "begegnung", title: "Wie wir uns kennen", label: "Wie wir uns kennengelernt haben", hint: "Euer erstes Treffen, dein erster Eindruck", q: "Wann und wo habt ihr euch kennengelernt? Was war dein erster Eindruck?" },
    { id: "alltag", title: "Alltag & Eigenheiten", label: "Typisch Kurt", hint: "Ein Spruch, eine Angewohnheit, sein Lachen", q: "Welche Angewohnheit, welcher Spruch, welches Lachen fällt dir sofort ein?" },
    { id: "reisen", title: "Reisen & Urlaube", label: "Eine Reise oder ein Ausflug", hint: "Urlaube, Wanderungen, Erlebnisse unterwegs", q: "Wohin ging die Reise? Was ist dir von unterwegs geblieben?" },
    { id: "feste", title: "Feste & Familie", label: "Ein Fest oder ein Familienmoment", hint: "Geburtstage, Weihnachten, gemeinsame Abende", q: "Welches Fest, welcher Abend, welche Runde bleibt dir im Kopf?" },
    { id: "meilensteine", title: "Meilensteine & Erfolge", label: "Etwas, worauf er stolz war", hint: "Wendepunkte, Erfolge, besondere Tage", q: "Welcher Moment war ein Wendepunkt oder ein großer Stolz?" },
    { id: "worte", title: "Was ich dir noch sagen will", label: "Ein paar Worte an Kurt", hint: "Was du ihm noch sagen möchtest", q: "Was möchtest du ihm noch sagen?" },
    { id: "anderes", title: "Erinnerungen", label: "Etwas anderes", hint: "Wenn nichts davon passt, oder nur Fotos", q: "Was fällt dir zuerst ein, wenn du an ihn denkst?" },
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
  // Wem man die beschriebene Karte zurückgeben kann (leer lassen, dann entfällt der Satz)
  returnTo: "Leo",

  maxVideoMB: 50,
  maxFiles: 8,
};
