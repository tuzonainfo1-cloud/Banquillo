/* ================================================================
   AMPLIACIÓN FM27 — Inicio mejorado, Cantera con nacionalidades,
   Torneos con estadísticas individuales (goleadores, asistentes, etc.)
   ================================================================ */
(function(){
  "use strict";

  var LS_KEY = "fm27_ampliacion_v1";
  var data = JSON.parse(localStorage.getItem(LS_KEY) || "{}");
  if(!data.stats) data.stats = { goleadores:{}, asistentes:{}, porteros:{}, tarjetas:{}, mvp:{} };
  if(!data.nacionalidades) data.nacionalidades = {};

  function saveData(){ try{ localStorage.setItem(LS_KEY, JSON.stringify(data)); }catch(e){} }

  // --- Nacionalidades ---
  var NACIONALIDADES = [
    { pais:"España", flag:"🇪🇸" }, { pais:"Francia", flag:"🇫🇷" }, { pais:"Brasil", flag:"🇧🇷" },
    { pais:"Argentina", flag:"🇦🇷" }, { pais:"Inglaterra", flag:"🇬🇧" }, { pais:"Alemania", flag:"🇩🇪" },
    { pais:"Italia", flag:"🇮🇹" }, { pais:"Portugal", flag:"🇵🇹" }, { pais:"Países Bajos", flag:"🇳🇱" },
    { pais:"Bélgica", flag:"🇧🇪" }, { pais:"Croacia", flag:"🇭🇷" }, { pais:"Uruguay", flag:"🇺🇾" },
    { pais:"Colombia", flag:"🇨🇴" }, { pais:"México", flag:"🇲🇽" }, { pais:"Marruecos", flag:"🇲🇦" },
    { pais:"Japón", flag:"🇯🇵" }, { pais:"Corea del Sur", flag:"🇰🇷" }, { pais:"Senegal", flag:"🇸🇳" }
  ];
  function randomNac(){ return NACIONALIDADES[Math.floor(Math.random()*NACIONALIDADES.length)]; }
  function getNac(nombre){
    if(!data.nacionalidades[nombre]){
      data.nacionalidades[nombre] = randomNac();
      saveData();
    }
    return data.nacionalidades[nombre];
  }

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

    /* Cantera con nacionalidades */
    .nac-flag { font-size: 15px; margin-right: 4px; vertical-align: -1px; }
    #cantera-toolbar {
      display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 12px;
    }
    #cantera-toolbar select, #cantera-toolbar input {
      background: #1a2740; border: 1px solid #2c3d5c; color: #f1f5f9;
      border-radius: 10px; padding: 8px 10px; font-size: 13px; font-weight: 700;
    }
    .academy-card { position: relative; }
    .academy-card .ac-nac {
      display: inline-block; font-size: 11px; color: #cbd5e1; background: rgba(255,255,255,.07);
      padding: 2px 7px; border-radius: 8px; margin-top: 3px;
    }
    .academy-card .ac-pos {
      display: inline-block; font-size: 10.5px; font-weight: 900;
      background: rgba(56,189,248,.15); color: #38bdf8; padding: 2px 6px; border-radius: 6px;
      margin-left: 4px;
    }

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

  // --- 2. Mejorar Cantera ---
  function enhanceCantera(){
    var pane = document.getElementById("pane-cantera");
    if(!pane || document.getElementById("cantera-toolbar")) return;

    var card = pane.querySelector(".card");
    if(!card) return;

    var tb = document.createElement("div");
    tb.id = "cantera-toolbar";
    tb.innerHTML =
      '<select id="ct-filtro-nac"><option value="">Todas las nacionalidades</option></select>' +
      '<select id="ct-filtro-pos"><option value="">Todas las posiciones</option><option>POR</option><option>DEF</option><option>MED</option><option>DEL</option></select>' +
      '<button class="cdm-btn" onclick="window.FM_Amp.ojeadorAvanzado()">🔎 Ojeador avanzado</button>';
    card.appendChild(tb);

    var selNac = document.getElementById("ct-filtro-nac");
    for(var i=0;i<NACIONALIDADES.length;i++){
      var opt = document.createElement("option");
      opt.value = NACIONALIDADES[i].pais;
      opt.textContent = NACIONALIDADES[i].flag + " " + NACIONALIDADES[i].pais;
      selNac.appendChild(opt);
    }
    selNac.addEventListener("change", decorateCantera);
    document.getElementById("ct-filtro-pos").addEventListener("change", decorateCantera);

    decorateCantera();
  }

  function decorateCantera(){
    var cont = document.getElementById("academy-container");
    if(!cont) return;
    var cards = cont.querySelectorAll(".academy-card");
    var filtroNac = document.getElementById("ct-filtro-nac") ? document.getElementById("ct-filtro-nac").value : "";
    var filtroPos = document.getElementById("ct-filtro-pos") ? document.getElementById("ct-filtro-pos").value : "";

    cards.forEach(function(card){
      var nombreEl = card.querySelector(".p-name");
      if(!nombreEl) return;
      var nombre = nombreEl.textContent.trim();
      var nac = getNac(nombre);

      // Insertar bandera si no está ya
      if(!card.querySelector(".ac-nac")){
        var posEl = card.querySelector(".ovr");
        var pos = posEl ? (posEl.getAttribute("data-pos") || posEl.textContent.replace(/[^A-Z]/g,"")) : "";
        var meta = document.createElement("div");
        meta.className = "ac-nac";
        meta.innerHTML = '<span class="nac-flag">' + nac.flag + '</span>' + nac.pais +
          (pos ? '<span class="ac-pos">' + pos + '</span>' : '');
        nombreEl.parentNode.insertBefore(meta, nombreEl.nextSibling);
      }

      // Filtrado
      var visible = true;
      if(filtroNac && nac.pais !== filtroNac) visible = false;
      if(filtroPos){
        var posEl2 = card.querySelector(".ovr");
        var pos2 = posEl2 ? (posEl2.getAttribute("data-pos") || "") : "";
        if(pos2 !== filtroPos) visible = false;
      }
      card.style.display = visible ? "" : "none";
    });
  }

  function ojeadorAvanzado(){
    var st = getState();
    if(!st){ toastA("Sin partida activa"); return; }
    var cost = 0.35;
    var budget = (typeof st.budget === "number") ? st.budget : ((st.club && st.club.budget) || 0);
    if(budget < cost){ toastA("❌ Necesitas al menos " + cost + " M€ para el ojeador."); return; }

    var cont = document.getElementById("academy-container");
    if(!cont) return;

    // Generar juvenil con potencial alto
    var nac = randomNac();
    var posiciones = ["POR","DEF","MED","DEL"];
    var pos = posiciones[Math.floor(Math.random()*posiciones.length)];
    var ovr = 60 + Math.floor(Math.random()*12);
    var pot = ovr + 12 + Math.floor(Math.random()*14);
    var nombre = "J. " + ["Álvarez","Mendoza","Kovač","Tanaka","Diarra","Costa","Silva","Pérez","Ríos","Vega"][Math.floor(Math.random()*10)];
    var card = document.createElement("div");
    card.className = "card academy-card";
    card.innerHTML =
      '<div class="ovr" data-pos="' + pos + '"><b>' + ovr + '</b><span>' + pos + '</span></div>' +
      '<div class="p-name">' + nombre + '</div>' +
      '<div class="ac-nac"><span class="nac-flag">' + nac.flag + '</span>' + nac.pais + '<span class="ac-pos">' + pos + '</span></div>' +
      '<div class="pot-bar" style="margin-top:8px;font-size:11px;color:#94a3b8">Potencial estimado: <b style="color:#4ade80">' + pot + '</b></div>' +
      '<button class="btn btn-blue" style="min-height:38px;font-size:12px;margin-top:8px" onclick="window.FM_Amp.ficharJuvenil(this,\'' + nombre + '\',' + ovr + ',\'' + pos + '\',\'' + nac.pais + '\')">Fichar (0,35 M€)</button>';
    cont.appendChild(card);

    // Restar presupuesto
    if(typeof st.budget === "number") st.budget -= cost;
    else if(st.club && typeof st.club.budget === "number") st.club.budget -= cost;
    safeSave();
    toastA("🔎 Ojeador encontró un juvenil de " + nac.pais);
  }

  function ficharJuvenil(btn, nombre, ovr, pos, pais){
    var st = getState();
    if(!st){ return; }
    var ya = (st.youth || []).some(function(p){ return p.name === nombre; });
    if(ya){ toastA("Ya está en tu cantera"); return; }
    if(!st.youth) st.youth = [];
    st.youth.push({ name: nombre, pos: pos, ovr: ovr, potential: ovr + 15, age: 16, nationality: pais });
    btn.disabled = true;
    btn.textContent = "✓ Fichado";
    safeSave();
    toastA("✅ " + nombre + " fichado para la cantera");
  }

  // --- 3. Estadísticas de liga en Torneos ---
  function addStatsTab(){
    var pane = document.getElementById("pane-torneos");
    if(!pane || document.getElementById("torneos-estadisticas")) return;

    // Buscar la barra de subtabs de torneos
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

    // Crear contenedor de estadísticas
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

    // Gancho para actualizar cuando se juega un partido
    document.addEventListener("click", function(e){
      if(e.target && e.target.closest && e.target.closest("#btn-play, #btn-sim, #btn-pause, .live-controls .btn")){
        setTimeout(generarStatsAleatorias, 1500);
      }
    }, false);
  }

  function generarStatsAleatorias(){
    var st = getState();
    if(!st) return;

    // Generar/actualizar goles y asistencias según la jornada
    var jornada = st.round || st.matchday || 1;
    var jugadores = (st.squad || []).concat(st.youth || []);
    if(jugadores.length === 0) return;

    if(!data.stats) data.stats = { goleadores:{}, asistentes:{}, porteros:{}, tarjetas:{}, mvp:{} };

    // Añadir goles aleatorios a delanteros/medios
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

    // Porteros: menos goles encajados
    var porteros = jugadores.filter(function(j){ return j.pos === "POR"; });
    for(var p=0;p<porteros.length;p++){
      var por = porteros[p];
      if(!por || !por.name) continue;
      if(!data.stats.porteros[por.name]) data.stats.porteros[por.name] = { goles:0, partidos:0 };
      data.stats.porteros[por.name].partidos++;
      data.stats.porteros[por.name].goles += Math.floor(Math.random()*2);
    }

    // Tarjetas
    if(Math.random() < 0.4){
      var jt = jugadores[Math.floor(Math.random()*jugadores.length)];
      if(jt && jt.name){
        data.stats.tarjetas[jt.name] = (data.stats.tarjetas[jt.name] || 0) + 1;
      }
    }

    // MVP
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
    var jugadores = [];
    var st = getState() || {};
    jugadores = (st.squad || []).concat(st.youth || []);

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
    enhanceCantera();
    addStatsTab();
    // Decorar cantera cuando cambie
    setTimeout(decorateCantera, 1000);
    setTimeout(decorateCantera, 2500);
    setInterval(decorateCantera, 4000);
    setInterval(renderCommandCenter, 6000);
    console.log("🚀 Módulo Ampliación FM27 cargado: Centro de Mando, Cantera con nacionalidades y Estadísticas de liga.");
  }

  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else setTimeout(init, 600);

  window.FM_Amp = {
    irA: function(tab){
      if(typeof window.goTab === "function") window.goTab(tab);
    },
    abrirPeriodico: function(){
      if(window.FM_Eventos && window.FM_Eventos.abrirPeriodico) window.FM_Eventos.abrirPeriodico();
    },
    ojeadorAvanzado: ojeadorAvanzado,
    ficharJuvenil: ficharJuvenil
  };
})();
