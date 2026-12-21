// Gemeinsame Helfer für Gäste-Seite und Buch.
window.MM = (() => {
  const C = window.MM_CONFIG;
  const MOUNTAIN = '<svg viewBox="0 0 100 64" aria-hidden="true"><path d="M3 61C3 50 9 30 15 16 19 7 23 3 27 3c5 0 8 7 10 16 1 7 3 15 6 15 3 0 4-6 6-11 3-7 8-11 15-11 9 0 17 9 22 22 3 8 4 15 4 18 0 3-3 3-12 3H10C5 64 3 64 3 61z"/></svg>';
  const logo = () => `<span class="logo">${MOUNTAIN}<span>ount memory</span></span>`;
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const configured = () => !!(C.supabaseUrl && C.supabaseAnonKey && window.supabase);
  let client = null;
  const db = () => (client ||= window.supabase.createClient(C.supabaseUrl, C.supabaseAnonKey, { auth: { persistSession: false } }));
  const mediaUrl = path => db().storage.from(C.bucket).getPublicUrl(path).data.publicUrl;
  const chapter = id => C.chapters.find(c => c.id === id) || { id, title: id };
  return { C, MOUNTAIN, logo, esc, configured, db, mediaUrl, chapter };
})();
