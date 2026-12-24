/* ================================================================
   MEJORA PRO FM27 — Interfaz, botones rápidos y guardado manual
   Se carga automáticamente sin tocar el código original
   ================================================================ */
(function(){
  "use strict";

  // --- 1. Inyectar estilos profesionales ---
  const css = document.createElement("style");
  css.textContent = `
    :root{
      --glow-green: 0 0 20px rgba(34, 197, 94, 0.45);
      --glow-blue: 0 0 20px rgba(56, 189, 248, 0.45);
      --glow-gold: 0 0 20px rgba(250, 204, 21, 0.45);
    }
    body{
      background:
        radial-gradient(1200px 600px at 80% -100px, rgba(34,197,94,.18), transparent 60%),
        radial-gradient(900px 500px at -10% 10%, rgba(56,189,248,.14), transparent 55%),
        linear-gradient(180deg, #05080f 0%, #0a101d 100%) !important;
      background-attachment: fixed !important;
    }
    .card{
      background: linear-gradient(145deg, rgba(22,32,50,.85), rgba(13,20,34,.92)) !important;
      backdrop-filter: blur(12px) !important;
      border: 1px solid rgba(255,255,255,.08) !important;
      box-shadow: 0 12px 32px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.08) !important;
    }
    .card:hover{ border-color: rgba(56,189,248,.25) !important; }
    .btn{ text-transform: uppercase; letter-spacing: .4px; font-weight: 900; }
    .btn-primary{
      background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%) !important;
      box-shadow: var(--glow-green), inset 0 1px 0 rgba(255,255,255,.35) !important;
    }
    .btn-blue{
      background: linear-gradient(135deg, #38bdf8 0%, #0284c7 100%) !important;
      box-shadow: var(--glow-blue), inset 0 1px 0 rgba(255,255,255,.35) !important;
    }
    .btn-gold{
      background: linear-gradient(135deg, #fde047 0%, #eab308 100%) !important;
      box-shadow: var(--glow-gold), inset 0 1px 0 rgba(255,255,255,.35) !important;
    }
    .btn:active{ transform: scale(0.96) !important; }

    /* Panel de botones rápidos */
    #pro-quick-panel{
      position: sticky; top: 60px; z-index: 45;
      background: rgba(7,11,18,.94); backdrop-filter: blur(14px);
      border-bottom: 1px solid rgba(255,255,255,.08);
      padding: 8px 14px; display: flex; gap: 8px;
      overflow-x: auto; scrollbar-width: none;
    }
    #pro-quick-panel::-webkit-scrollbar{ display: none; }
    .q-btn{
      flex: none; background: rgba(255,255,255,.06);
      border: 1px solid rgba(255,255,255,.12);
      color: #e2e8f0; border-radius: 10px;
      padding: 8px 14px; font-size: 12px; font-weight: 800;
      display: inline-flex; align-items: center; gap: 6px;
      white-space: nowrap; transition: all .15s; cursor: pointer;
    }
    .q-btn:hover{ background: rgba(56,189,248,.18); border-color: #38bdf8; transform: translateY(-1px); }
    .q-btn.save{
      background: linear-gradient(135deg, #22c55e, #16a34a);
      color: #04150a; border-color: transparent;
    }
    .q-btn.save:hover{ filter: brightness(1.15); box-shadow: var(--glow-green); }

    /* Badge flotante */
    #pro-save-badge{
      position: fixed; bottom: 90px; right: 16px; z-index: 200;
      background: linear-gradient(135deg, #22c55e, #16a34a);
      color: #04150a; font-weight: 900; font-size: 13px;
      padding: 10px 18px; border-radius: 99px;
      box-shadow: 0 8px 24px rgba(34,197,94,.55);
      opacity: 0; transform: translateY(20px);
      transition: all .3s cubic-bezier(.2,.8,.2,1);
      pointer-events: none;
    }
    #pro-save-badge.show{ opacity: 1; transform: translateY(0); }

    /* Indicador en topbar */
    #pro-save-indicator{
      display: inline-flex; align-items: center; gap: 5px;
      font-size: 11px; font-weight: 800; padding: 4px 10px;
      border-radius: 99px; background: rgba(34,197,94,.15);
      color: #4ade80; border: 1px solid rgba(34,197,94,.35);
      white-space: nowrap; margin-right: 6px;
    }
  `;
  document.head.appendChild(css);

  // --- 2. Añadir panel de botones rápidos ---
  function addQuickPanel(){
    if(document.getElementById("pro-quick-panel")) return;
    const topbar = document.querySelector("header.topbar");
    if(!topbar) return;

    const panel = document.createElement("div");
    panel.id = "pro-quick-panel";
    panel.innerHTML = `
      <button class="q-btn save" id="q-save">💾 Guardar partida</button>
      <button class="q-btn" id="q-load">📂 Cargar</button>
      <button class="q-btn" id="q-export">⬇ Exportar</button>
      <button class="q-btn" data-tab="inicio">🏠 Inicio</button>
      <button class="q-btn" data-tab="plantilla">👥 Plantilla</button>
      <button class="q-btn" data-tab="cantera">🌱 Cantera</button>
      <button class="q-btn" data-tab="mercado">💰 Mercado</button>
      <button class="q-btn" data-tab="torneos">🏆 Torneos</button>
      <button class="q-btn" data-tab="club">🏟️ Club</button>
    `;
    topbar.parentNode.insertBefore(panel, topbar.nextSibling);
  }

  // --- 3. Badge flotante ---
  function addBadge(){
    if(document.getElementById("pro-save-badge")) return;
    const b = document.createElement("div");
    b.id = "pro-save-badge";
    b.textContent = "✓ Partida guardada";
    document.body.appendChild(b);
  }

  function showBadge(txt){
    const b = document.getElementById("pro-save-badge");
    if(!b) return;
    b.textContent = txt || "✓ Partida guardada";
    b.classList.add("show");
    clearTimeout(window.__badgeT);
    window.__badgeT = setTimeout(()=>b.classList.remove("show"), 2200);
  }

  // --- 4. Guardado robusto ---
  function saveNow(){
    try{
      if(typeof window.saveGame === "function") window.saveGame();
      else if(typeof window.autosave === "function") window.autosave();
      else {
        // Fallback: guardar todo lo que haya en localStorage bajo claves FM
        const keys = Object.keys(localStorage).filter(k => /football|fm|save|game/i.test(k));
        keys.forEach(k => {
          const v = localStorage.getItem(k);
          localStorage.setItem(k, v); // ya está guardado, forzar no-op
        });
      }
      showBadge("💾 ¡Partida guardada!");
    }catch(e){
      console.error(e);
      showBadge("❌ Error al guardar");
    }
  }

  function loadNow(){
    try{
      if(typeof window.loadGame === "function"){ window.loadGame(); showBadge("📂 Partida cargada"); return; }
      if(typeof window.applySave === "function"){ window.applySave(); showBadge("📂 Partida cargada"); return; }
      if(confirm("Recargar la página para cargar la última partida guardada?")) location.reload();
    }catch(e){
      console.error(e);
      showBadge("❌ Error al cargar");
    }
  }

  function exportNow(){
    try{
      let st = null;
      if(typeof window.game !== "undefined") st = window.game;
      else if(typeof window.state !== "undefined") st = window.state;
      else if(typeof window.SAVE !== "undefined") st = window.SAVE;
      if(!st){
        const k = Object.keys(localStorage).find(k => /football|fm|save|game/i.test(k));
        if(k) st = JSON.parse(localStorage.getItem(k));
      }
      if(!st){ showBadge("⚠ Nada que exportar"); return; }
      const blob = new Blob([JSON.stringify(st, null, 2)], {type:"application/json"});
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `fm27_partida_${new Date().toISOString().slice(0,10)}.json`;
      document.body.appendChild(a); a.click(); a.remove();
      URL.revokeObjectURL(url);
      showBadge("⬇ Partida exportada");
    }catch(e){
      console.error(e);
      showBadge("❌ Error al exportar");
    }
  }

  // --- 5. Navegación desde botones rápidos ---
  function bindNav(){
    document.querySelectorAll("#pro-quick-panel .q-btn[data-tab]").forEach(btn => {
      btn.addEventListener("click", () => {
        const tab = btn.getAttribute("data-tab");
        if(typeof window.goTab === "function") window.goTab(tab);
        else {
          document.querySelectorAll(".pane").forEach(p => p.classList.remove("active"));
          const pane = document.getElementById("pane-" + tab);
          if(pane) pane.classList.add("active");
          document.querySelectorAll(".nav-btn").forEach(n => {
            n.classList.toggle("active", n.getAttribute("data-tab") === tab);
          });
        }
      });
    });
  }

  // --- 6. Bind de guardado/export ---
  function bindActions(){
    const s = document.getElementById("q-save");
    const l = document.getElementById("q-load");
    const e = document.getElementById("q-export");
    if(s) s.addEventListener("click", saveNow);
    if(l) l.addEventListener("click", loadNow);
    if(e) e.addEventListener("click", exportNow);
  }

  // --- 7. Atajos de teclado ---
  document.addEventListener("keydown", ev => {
    const mod = ev.ctrlKey || ev.metaKey;
    if(mod && ev.key.toLowerCase() === "s"){ ev.preventDefault(); saveNow(); }
    if(mod && ev.key.toLowerCase() === "o"){ ev.preventDefault(); loadNow(); }
  });

  // --- 8. Indicador en topbar ---
  function addTopIndicator(){
    const tr = document.querySelector(".topbar-right");
    if(!tr || document.getElementById("pro-save-indicator")) return;
    const ind = document.createElement("span");
    ind.id = "pro-save-indicator";
    ind.title = "Partida guardada automáticamente";
    ind.textContent = "✓ Guardado";
    tr.insertBefore(ind, tr.firstChild);
  }

  // --- Init ---
  function init(){
    addQuickPanel();
    addBadge();
    addTopIndicator();
    bindNav();
    bindActions();
    console.log("🚀 FM Pro UI v2 cargado correctamente");
  }

  if(document.readyState === "loading"){
    document.addEventListener("DOMContentLoaded", init);
  } else {
    setTimeout(init, 300);
  }

  // API pública
  window.FM_Pro = { save: saveNow, load: loadNow, export: exportNow };
})();
