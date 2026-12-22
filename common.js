// Gemeinsame Helfer für Gäste-Seite und Buch.
window.MM = (() => {
  const C = window.MM_CONFIG;
  const MOUNTAIN = '<svg viewBox="0 0 551 360" aria-hidden="true"><path d="M155.578 9.48051C97.1798 17.8854 -4.91793 330.168 10.5818 340.174C26.0815 350.18 536.57 358.685 541.57 339.674C546.57 320.663 507.028 193.605 471.029 134.77C435.03 75.9357 388.177 78.1914 370.185 86.1088C341.373 98.7882 329.992 123.708 320.793 160.129C311.593 196.55 303.742 211.766 298.575 215.101C292.242 220.604 275.776 225.007 260.576 198.591C241.577 165.572 228.577 -1.02564 155.578 9.48051Z"/></svg>';
  const logo = (light = false) => `<img class="logo" src="assets/wordmark${light ? "-weiss" : ""}.png" alt="mount memory">`;
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const configured = () => !!(C.supabaseUrl && C.supabaseAnonKey && window.supabase);
  let client = null;
  const db = () => (client ||= window.supabase.createClient(C.supabaseUrl, C.supabaseAnonKey, { auth: { persistSession: false } }));
  const mediaUrl = path => db().storage.from(C.bucket).getPublicUrl(path).data.publicUrl;
  const chapter = id => C.chapters.find(c => c.id === id) || { id, title: id };
  return { C, MOUNTAIN, logo, esc, configured, db, mediaUrl, chapter };
})();
