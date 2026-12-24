/* ================================================================
   AMPLIACIÓN FM27 — Inicio mejorado y Estadísticas de liga
   (Sin nacionalidades en cantera)
   ================================================================ */
(function(){
  "use strict";

  var LS_KEY = "fm27_ampliacion_v1";
  var data = JSON.parse(localStorage.getItem(LS_KEY) || "{}");
  if(!data.stats) data.stats = { goleadores:{}, asistentes:{}, porteros:{}, tarjetas:{}, mvp:{} };

  function saveData(){ try{ localStorage.setItem(LS_KEY, JSON.stringify(data)); }catch(e){} }

  // --- Utilidades ---
  function getState(){
    if(typeof window.state !== "undefined") return window.state;
    if(typeof window.game !== "undefined") return window.game;
    if(typeof state !== "undefined") return state;
    return null;
  }
  function toastA(msg){
    if(typeof window.toast === "function"){ try{ window.toast(msg); return; }catch(e){} }
  }
  function safeSave(){
    if(typeof window.save === "function") window.save();
    else if(typeof save === "function") save();
  }

  // --- Estilos ---
  var css = document.createElement("style");
  css.textContent = `
    /* Centro de mando en Inicio */
    #cdm-panel {
      background: linear-gradient(135deg, rgba(34,197,94,.12), rgba(13,20,34,.94));
      border: 1px solid rgba(34,197,94,.4);
      border-radius: 18px;
      padding: 14px 16px;
      margin-bottom: 14px;
      box-shadow: 0 12px 30px rgba(0,0,0,.45);
    }
    #cdm-panel .cdm-title {
      font-size: 12px; font-weight: 900; text-transform: uppercase; letter-spacing: .6px;
      color: #4ade80; margin-bottom: 10px; display: flex; align-items: center; gap: 6px;
    }
    #cdm-panel .cdm-grid {
      display: grid; grid-template-columns: repeat(auto-fit,minmax(140px,1fr)); gap: 10px;
    }
    #cdm-panel .cdm-item {
      background: rgba(0,0,0,.28); border: 1px solid rgba(255,255,255,.08);
      border-radius: 12px; padding: 10px;
    }
    #cdm-panel .cdm-item b { display: block; font-size: 16px; color: #f1f5f9; }
    #cdm-panel .cdm-item span { font-size: 10.5px; color: #94a3b8; font-weight: 800; text-transform: uppercase; }
    #cdm-panel .cdm-actions { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 12px; }
    #cdm-panel .cdm-btn {
      background: rgba(255,255,255,.07); border: 1px solid rgba(255,255,255,.14);
      color: #e2e8f0; border-radius: 9px; padding: 8px 12px; font-size: 12px;
      font-weight: 800; cursor: pointer;
    }
    #cdm-panel .cdm-btn:hover { background: rgba(56,189,248,.2); border-color: #38bdf8; }
    #cdm-panel .cdm-btn.green { background: linear-gradient(135deg,#22c55e,#16a34a); color: #04150a; border-color: transparent; }

    /* Estadísticas de liga */
    #stats-league-wrap { margin-top: 10px; }
    #stats-league-wrap table { width: 100%; border-collapse: collapse; font-size: 13px; }
    #stats-league-wrap th, #stats-league-wrap td { padding: 8px 6px; border-bottom: 1px solid rgba(34,49,74,.6); text-align: left; }
    #stats-league-wrap th { color: #94a3b8; font-size: 10.5px; text-transform: uppercase; letter-spacing: .5px; }
    #stats-league-wrap tr.me td { background: rgba(56,189,248,.12); }
    #stats-league-wrap .st-pos { color: #facc15; font-weight: 900; width: 34px; }
    #stats-league-wrap .st-val { color: #4ade80; font-weight: 900; text-align: right; width: 56px; }
    .stats-card { margin-bottom: 14px; }
  `;
  document.head.appendChild(css);

  // --- 1. Centro de Mando en Inicio ---
  function addCommandCenter(){
    var pane = document.getElementById("pane-inicio");
    if(!pane || document.getElementById("cdm-panel")) return;
    var container = pane.querySelector(".home-grid");
    if(!container) return;

    var div = document.createElement("div");
    div.id = "cdm-panel";
    container.parentNode.insertBefore(div, container);
    renderCommandCenter();
  }

  function renderCommandCenter(){
    var div = document.getElementById("cdm-panel");
    if(!div) return;
    var st = getState() || {};
    var club = (st.club && (st.club.name || st.club)) || "Tu Club";
    var jornada = st.round || st.matchday || 1;
    var budget = (typeof st.budget === "number") ? st.budget : ((st.club && st.club.budget) || 0);
    var morale = (typeof st.morale === "number") ? st.morale : 65;
    var pos = "—";
    if(st.league && st.table && st.table[st.club]){
      pos = st.table[st.club].pos || "—";
    }

    div.innerHTML =
      '<div class="cdm-title">🎯 Centro de Mando — ' + club + '</div>' +
      '<div class="cdm-grid">' +
        '<div class="cdm-item"><span>Jornada</span><b>' + jornada + ' / 38</b></div>' +
        '<div class="cdm-item"><span>Presupuesto</span><b>' + budget.toFixed(1) + ' M€</b></div>' +
        '<div class="cdm-item"><span>Moral</span><b>' + morale + '%</b></div>' +
        '<div class="cdm-item"><span>Posición</span><b>' + pos + '</b></div>' +
      '</div>' +
      '<div class="cdm-actions">' +
        '<button class="cdm-btn green" onclick="window.FM_Amp.irA(\'inicio\')">▶ Ir al partido</button>' +
        '<button class="cdm-btn" onclick="window.FM_Amp.irA(\'plantilla\')">👥 Plantilla</button>' +
        '<button class="cdm-btn" onclick="window.FM_Amp.irA(\'cantera\')">🌱 Cantera</button>' +
        '<button class="cdm-btn" onclick="window.FM_Amp.irA(\'mercado\')">💰 Mercado</button>' +
        '<button class="cdm-btn" onclick="window.FM_Amp.abrirPeriodico()">📰 Periódico</button>' +
      '</div>';
  }

  // --- 2. Estadísticas de liga en Torneos ---
  function addStatsTab(){
    var pane = document.getElementById("pane-torneos");
    if(!pane || document.getElementById("torneos-estadisticas")) return;

    var subnav = document.getElementById("torneos-subnav");
    if(subnav){
      var btn = document.createElement("button");
      btn.className = "subnav-btn";
      btn.textContent = "📊 Estadísticas";
      btn.onclick = function(){
        var others = subnav.querySelectorAll(".subnav-btn");
        for(var i=0;i<others.length;i++) others[i].classList.remove("active");
        btn.classList.add("active");
        var sections = ["torneos-clasificacion","torneos-calendario","torneos-copas","torneos-estadisticas"];
        sections.forEach(function(id){
          var el = document.getElementById(id);
          if(el) el.style.display = (id === "torneos-estadisticas") ? "block" : "none";
        });
        renderStats();
      };
      subnav.appendChild(btn);
    }

    var div = document.createElement("div");
    div.id = "torneos-estadisticas";
    div.style.display = "none";
    div.innerHTML =
      '<div class="card stats-card"><div class="card-title">⚽ Pichichi (Goleadores)</div><div id="st-goleadores"></div></div>' +
      '<div class="card stats-card"><div class="card-title">🎯 Máximos Asistentes</div><div id="st-asistentes"></div></div>' +
      '<div class="card stats-card"><div class="card-title">🧤 Trofeo Zamora (Porteros)</div><div id="st-porteros"></div></div>' +
      '<div class="card stats-card"><div class="card-title">🌟 MVP de la Liga</div><div id="st-mvp"></div></div>' +
      '<div class="card stats-card"><div class="card-title">🟨 Tarjetas</div><div id="st-tarjetas"></div></div>';
    pane.appendChild(div);

    document.addEventListener("click", function(e){
      if(e.target && e.target.closest && e.target.closest("#btn-play, #btn-sim, #btn-pause, .live-controls .btn")){
        setTimeout(generarStatsAleatorias, 1500);
      }
    }, false);
  }

  function generarStatsAleatorias(){
    var st = getState();
    if(!st) return;

    var jugadores = (st.squad || []).concat(st.youth || []);
    if(jugadores.length === 0) return;

    if(!data.stats) data.stats = { goleadores:{}, asistentes:{}, porteros:{}, tarjetas:{}, mvp:{} };

    for(var i=0;i<2;i++){
      var j = jugadores[Math.floor(Math.random()*jugadores.length)];
      if(!j || !j.name) continue;
      if(j.pos === "DEL" || j.pos === "MED"){
        data.stats.goleadores[j.name] = (data.stats.goleadores[j.name] || 0) + 1;
      }
      if(Math.random() < 0.6){
        data.stats.asistentes[j.name] = (data.stats.asistentes[j.name] || 0) + 1;
      }
    }

    var porteros = jugadores.filter(function(j){ return j.pos === "POR"; });
    for(var p=0;p<porteros.length;p++){
      var por = porteros[p];
      if(!por || !por.name) continue;
      if(!data.stats.porteros[por.name]) data.stats.porteros[por.name] = { goles:0, partidos:0 };
      data.stats.porteros[por.name].partidos++;
      data.stats.porteros[por.name].goles += Math.floor(Math.random()*2);
    }

    if(Math.random() < 0.4){
      var jt = jugadores[Math.floor(Math.random()*jugadores.length)];
      if(jt && jt.name){
        data.stats.tarjetas[jt.name] = (data.stats.tarjetas[jt.name] || 0) + 1;
      }
    }

    var jugadoresConGoles = Object.keys(data.stats.goleadores);
    if(jugadoresConGoles.length > 0){
      var mvpName = jugadoresConGoles[Math.floor(Math.random()*jugadoresConGoles.length)];
      data.stats.mvp[mvpName] = (data.stats.mvp[mvpName] || 0) + 1;
    }

    saveData();
    renderStats();
  }

  function renderStats(){
    if(!data.stats) data.stats = { goleadores:{}, asistentes:{}, porteros:{}, tarjetas:{}, mvp:{} };

    function tablaStats(obj, isPortero){
      var arr = [];
      for(var k in obj){
        if(!obj.hasOwnProperty(k)) continue;
        var val = obj[k];
        if(isPortero){
          arr.push({ name: k, val: val.goles, partidos: val.partidos });
        } else {
          arr.push({ name: k, val: val });
        }
      }
      if(isPortero){
        arr.sort(function(a,b){ return a.val - b.val || b.partidos - a.partidos; });
      } else {
        arr.sort(function(a,b){ return b.val - a.val; });
      }
      if(arr.length === 0){
        return '<p style="color:#94a3b8;font-size:13px;padding:10px 0">Sin datos todavía. Juega alguna jornada para ver estadísticas.</p>';
      }
      var html = '<table><thead><tr><th>#</th><th>Jugador</th><th style="text-align:right">' + (isPortero ? 'Goles encajados' : 'Cantidad') + '</th></tr></thead><tbody>';
      for(var i=0;i<Math.min(arr.length,10);i++){
        html += '<tr><td class="st-pos">' + (i+1) + '</td><td>' + arr[i].name + '</td><td class="st-val">' + arr[i].val + '</td></tr>';
      }
      html += '</tbody></table>';
      return html;
    }

    var g = document.getElementById("st-goleadores");
    if(g) g.innerHTML = tablaStats(data.stats.goleadores, false);
    var a = document.getElementById("st-asistentes");
    if(a) a.innerHTML = tablaStats(data.stats.asistentes, false);
    var p = document.getElementById("st-porteros");
    if(p) p.innerHTML = tablaStats(data.stats.porteros, true);
    var m = document.getElementById("st-mvp");
    if(m) m.innerHTML = tablaStats(data.stats.mvp, false);
    var t = document.getElementById("st-tarjetas");
    if(t) t.innerHTML = tablaStats(data.stats.tarjetas, false);
  }

  // --- Init ---
  function init(){
    addCommandCenter();
    addStatsTab();
    setInterval(renderCommandCenter, 6000);
    console.log("🚀 Módulo Ampliación FM27 v2 cargado (sin nacionalidades).");
  }

  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else setTimeout(init, 600);

  window.FM_Amp = {
    irA: function(tab){
      if(typeof window.goTab === "function") window.goTab(tab);
    },
    abrirPeriodico: function(){
      if(window.FM_Eventos && window.FM_Eventos.abrirPeriodico) window.FM_Eventos.abrirPeriodico();
    }
  };
})();
