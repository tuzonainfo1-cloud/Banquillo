/* ================================================================
   MEJORA PRO FM27 v3 — Interfaz, botones rápidos y guardado manual
   Se conecta a la función save() nativa del juego.
   ================================================================ */
(function(){
  "use strict";

  // --- 1. Estilos ---
  var css = document.createElement("style");
  css.textContent = `
    body{
      background:
        radial-gradient(1200px 600px at 80% -100px, rgba(34,197,94,.18), transparent 60%),
        radial-gradient(900px 500px at -10% 10%, rgba(56,189,248,.14), transparent 55%),
        linear-gradient(180deg,#05080f 0%,#0a101d 100%) !important;
      background-attachment: fixed !important;
    }
    .card{
      background: linear-gradient(145deg, rgba(22,32,50,.88), rgba(13,20,34,.94)) !important;
      backdrop-filter: blur(12px) !important;
      border: 1px solid rgba(255,255,255,.08) !important;
      box-shadow: 0 12px 32px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.08) !important;
    }
    .btn{ text-transform: uppercase; letter-spacing:.4px; font-weight:900; }
    .btn-primary{
      background: linear-gradient(135deg,#22c55e 0%,#16a34a 100%) !important;
      box-shadow: 0 0 20px rgba(34,197,94,.45), inset 0 1px 0 rgba(255,255,255,.35) !important;
    }
    .btn-blue{
      background: linear-gradient(135deg,#38bdf8 0%,#0284c7 100%) !important;
      box-shadow: 0 0 20px rgba(56,189,248,.45), inset 0 1px 0 rgba(255,255,255,.35) !important;
    }
    .btn-gold{
      background: linear-gradient(135deg,#fde047 0%,#eab308 100%) !important;
      box-shadow: 0 0 20px rgba(250,204,21,.45), inset 0 1px 0 rgba(255,255,255,.35) !important;
    }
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
      background: linear-gradient(135deg,#22c55e,#16a34a);
      color: #04150a; border-color: transparent;
    }
    .q-btn.save:hover{ filter: brightness(1.15); box-shadow: 0 0 20px rgba(34,197,94,.45); }
    #pro-save-badge{
      position: fixed; bottom: 90px; right: 16px; z-index: 200;
      background: linear-gradient(135deg,#22c55e,#16a34a);
      color: #04150a; font-weight: 900; font-size: 13px;
      padding: 10px 18px; border-radius: 99px;
      box-shadow: 0 8px 24px rgba(34,197,94,.55);
      opacity: 0; transform: translateY(20px);
      transition: all .3s cubic-bezier(.2,.8,.2,1);
      pointer-events: none;
    }
    #pro-save-badge.show{ opacity: 1; transform: translateY(0); }
    #pro-save-indicator{
      display: inline-flex; align-items: center; gap: 5px;
      font-size: 11px; font-weight: 800; padding: 4px 10px;
      border-radius: 99px; background: rgba(34,197,94,.15);
      color: #4ade80; border: 1px solid rgba(34,197,94,.35);
      white-space: nowrap; margin-right: 6px;
    }
  `;
  document.head.appendChild(css);

  // --- 2. Panel de botones rápidos ---
  function addQuickPanel(){
    if(document.getElementById("pro-quick-panel")) return;
    var topbar = document.querySelector("header.topbar");
    if(!topbar) return;
    var panel = document.createElement("div");
    panel.id = "pro-quick-panel";
    panel.innerHTML =
      '<button class="q-btn save" id="q-save">💾 Guardar partida</button>' +
      '<button class="q-btn" id="q-load">📂 Cargar</button>' +
      '<button class="q-btn" id="q-export">⬇ Exportar</button>' +
      '<button class="q-btn" data-tab="inicio">🏠 Inicio</button>' +
      '<button class="q-btn" data-tab="plantilla">👥 Plantilla</button>' +
      '<button class="q-btn" data-tab="cantera">🌱 Cantera</button>' +
      '<button class="q-btn" data-tab="mercado">💰 Mercado</button>' +
      '<button class="q-btn" data-tab="torneos">🏆 Torneos</button>' +
      '<button class="q-btn" data-tab="club">🏟️ Club</button>';
    topbar.parentNode.insertBefore(panel, topbar.nextSibling);
  }

  // --- 3. Badge ---
  function addBadge(){
    if(document.getElementById("pro-save-badge")) return;
    var b = document.createElement("div");
    b.id = "pro-save-badge";
    b.textContent = "✓ Partida guardada";
    document.body.appendChild(b);
  }
  function showBadge(txt){
    var b = document.getElementById("pro-save-badge");
    if(!b) return;
    b.textContent = txt || "✓ Partida guardada";
    b.classList.add("show");
    clearTimeout(window.__badgeT);
    window.__badgeT = setTimeout(function(){ b.classList.remove("show"); }, 2200);
  }

  // --- 4. Guardar / Cargar / Exportar ---
  function saveNow(){
    try{
      if(typeof window.save === "function") window.save();
      else if(typeof save === "function") save();
      else if(typeof window.saveGame === "function") window.saveGame();
      // Respaldo
      try{
        if(typeof window.state !== "undefined"){
          localStorage.setItem("fm27_backup_pro", JSON.stringify(window.state));
        }
      }catch(e){}
      showBadge("💾 ¡Partida guardada!");
    }catch(e){
      console.error(e);
      showBadge("❌ Error al guardar");
    }
  }

  function loadNow(){
    try{
      if(typeof window.load === "function"){
        window.load();
        if(typeof window.renderAll === "function") window.renderAll();
        showBadge("📂 Partida cargada");
        return;
      }
      if(typeof load === "function"){
        load();
        if(typeof renderAll === "function") renderAll();
        showBadge("📂 Partida cargada");
        return;
      }
      if(typeof window.loadGame === "function"){ window.loadGame(); showBadge("📂 Partida cargada"); return; }
      if(confirm("¿Recargar la página para cargar la última partida?")) location.reload();
    }catch(e){
      console.error(e);
      showBadge("❌ Error al cargar");
    }
  }

  function exportNow(){
    try{
      var st = null;
      if(typeof window.state !== "undefined") st = window.state;
      else if(typeof window.game !== "undefined") st = window.game;
      else if(typeof state !== "undefined") st = state;
      if(!st){
        var raw = localStorage.getItem("fm27_backup_pro");
        if(raw) st = JSON.parse(raw);
      }
      if(!st){ showBadge("⚠ Nada que exportar"); return; }
      var blob = new Blob([JSON.stringify(st, null, 2)], {type:"application/json"});
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "fm27_partida_" + new Date().toISOString().slice(0,10) + ".json";
      document.body.appendChild(a); a.click(); a.remove();
      URL.revokeObjectURL(url);
      showBadge("⬇ Partida exportada");
    }catch(e){
      console.error(e);
      showBadge("❌ Error al exportar");
    }
  }

  // --- 5. Bind ---
  function bindNav(){
    var btns = document.querySelectorAll("#pro-quick-panel .q-btn[data-tab]");
    for(var i=0;i<btns.length;i++){
      (function(btn){
        btn.addEventListener("click", function(){
          var tab = btn.getAttribute("data-tab");
          if(typeof window.goTab === "function") window.goTab(tab);
          else if(typeof goTab === "function") goTab(tab);
        });
      })(btns[i]);
    }
  }
  function bindActions(){
    var s = document.getElementById("q-save");
    var l = document.getElementById("q-load");
    var e = document.getElementById("q-export");
    if(s) s.addEventListener("click", saveNow);
    if(l) l.addEventListener("click", loadNow);
    if(e) e.addEventListener("click", exportNow);
  }

  // --- 6. Atajos ---
  document.addEventListener("keydown", function(ev){
    var mod = ev.ctrlKey || ev.metaKey;
    if(mod && ev.key.toLowerCase() === "s"){ ev.preventDefault(); saveNow(); }
    if(mod && ev.key.toLowerCase() === "o"){ ev.preventDefault(); loadNow(); }
  });

  // --- 7. Indicador ---
  function addTopIndicator(){
    var tr = document.querySelector(".topbar-right");
    if(!tr || document.getElementById("pro-save-indicator")) return;
    var ind = document.createElement("span");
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
    console.log("🚀 FM Pro UI v3 cargado correctamente");
  }

  if(document.readyState === "loading"){
    document.addEventListener("DOMContentLoaded", init);
  } else {
    setTimeout(init, 300);
  }

  window.FM_Pro = { save: saveNow, load: loadNow, export: exportNow };
})();
