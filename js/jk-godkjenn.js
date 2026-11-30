// Godkjenner en påmeldt klasse i joulekalenderen. Lenken kommer i varselet på mobilen (se 5-varsel.sql i Supabase-mappa).
// Nøkkelen står etter # i adressen. Den delen sendes aldri til nettserveren, bare til Supabase.
(function () {
  const ut = document.getElementById("jk-godkjenn-ut");
  if (!ut) return;
  const token = decodeURIComponent(location.hash.slice(1));
  const vis = (tekst, type) => { ut.textContent = tekst; ut.className = "jk-melding " + type; ut.hidden = false; };
  if (!token) { vis("Lenken mangler nøkkelen. Bruk lenken i varselet.", "feil"); return; }
  history.replaceState(null, "", location.pathname);   // nøkkelen blir ikke liggende i adressefeltet eller historikken
  vis("Godkjenner …", "");
  JK_API.godkjenn(token).then((svar) => vis(svar + " Klassen ser nå oppgavene når læreren er logget inn.", "ok"), (e) => vis(e.message, "feil"));
})();
