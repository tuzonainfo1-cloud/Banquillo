/* ================================================================
   AMPLIACIÓN FM27 v4 — Nacionalidades, Centro de Mando, Estadísticas,
   Ticker Periódico Inferior, Día a Día, Entrenamiento, Mercado y Finanzas
   ================================================================ */
(function(){
  "use strict";

  var LS_KEY = "fm27_ampliacion_v3";
  var data = JSON.parse(localStorage.getItem(LS_KEY) || "{}");
  if(!data.stats) data.stats = { goleadores:{}, asistentes:{}, porteros:{}, tarjetas:{}, mvp:{} };
  if(!data.nacionalidades) data.nacionalidades = {};
  if(!data.calendar) data.calendar = { dayIndex: 0, week: 1, lastRound: null };
  if(!data.training) data.training = { focus: "tactico", logs: [], playerDelta: {} };
  if(!data.market) data.market = {
    lastWeek: 0,
    listings: [
      { id:"m1", name:"Mateo Soler", pos:"MED", ovr:76, age:22, price:3.2, wage:0.045, nat:"España" },
      { id:"m2", name:"Lucas Benítez", pos:"DEL", ovr:79, age:25, price:5.4, wage:0.068, nat:"Argentina" },
      { id:"m3", name:"Kenji Sato", pos:"DEF", ovr:75, age:21, price:2.6, wage:0.036, nat:"Japón" },
      { id:"m4", name:"Youssef El Amrani", pos:"POR", ovr:77, age:24, price:3.0, wage:0.040, nat:"Marruecos" }
    ],
    offers: []
  };
  if(!data.finances) data.finances = {
    sponsorWeekly: 0.45,
    ticketBase: 0.32,
    lastWeeklyReport: null,
    history: []
  };
  if(!data.news) data.news = [
    "📰 Portada: Arranca la preparación semanal con la afición pendiente del próximo once.",
    "💼 Mercado: Varios ojeadores siguen de cerca a jóvenes promesas de la categoría.",
    "🩺 Parte médico: El cuerpo técnico vigila la carga física tras la última jornada."
  ];
  if(typeof data.lightTheme !== "boolean") data.lightTheme = true;

  var DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
  var SESIONES = {
    fisico: {
      nombre: "Físico y Resistencia",
      desc: "Sprints y carga aeróbica. Sube forma/OVR joven, pero aumenta fatiga (+14%).",
      fatigue: 14, morale: 0, ovrChance: 0.35
    },
    tactico: {
      nombre: "Táctico y Cobertura",
      desc: "Bloques, basculaciones y balón parado. Mejora moral (+3) y fatiga moderada (+6%).",
      fatigue: 6, morale: 3, ovrChance: 0.25
    },
    tecnico: {
      nombre: "Técnico (Pase y Finalización)",
      desc: "Rondos y definición. Impulsa estadísticas ofensivas y fatiga leve (+8%).",
      fatigue: 8, morale: 2, ovrChance: 0.30
    },
    recuperacion: {
      nombre: "Recuperación y Vídeo",
      desc: "Fisioterapia y análisis del rival. Reduce fatiga (-18%) y sube moral (+4).",
      fatigue: -18, morale: 4, ovrChance: 0.05
    }
  };

  function saveData(){ try{ localStorage.setItem(LS_KEY, JSON.stringify(data)); }catch(e){} }

  var NACIONALIDADES = [
    { pais:"España", flag:"🇪🇸" }, { pais:"Francia", flag:"🇫🇷" }, { pais:"Brasil", flag:"🇧🇷" },
    { pais:"Argentina", flag:"🇦🇷" }, { pais:"Inglaterra", flag:"🏴󠁧󠁢󠁥󠁮󠁧󠁿" }, { pais:"Alemania", flag:"🇩🇪" },
    { pais:"Italia", flag:"🇮🇹" }, { pais:"Portugal", flag:"🇵🇹" }, { pais:"Países Bajos", flag:"🇳🇱" },
    { pais:"Bélgica", flag:"🇧🇪" }, { pais:"Croacia", flag:"🇭🇷" }, { pais:"Uruguay", flag:"🇺🇾" },
    { pais:"Colombia", flag:"🇨🇴" }, { pais:"México", flag:"🇲🇽" }, { pais:"Marruecos", flag:"🇲🇦" },
    { pais:"Japón", flag:"🇯🇵" }, { pais:"Corea del Sur", flag:"🇰🇷" }, { pais:"Senegal", flag:"🇸🇳" },
    { pais:"Noruega", flag:"🇳🇴" }, { pais:"Suecia", flag:"🇸🇪" }, { pais:"Polonia", flag:"🇵🇱" },
    { pais:"Turquía", flag:"🇹🇷" }, { pais:"Estados Unidos", flag:"🇺🇸" }, { pais:"Canadá", flag:"🇨🇦" }
  ];

  function randomNac(){ return NACIONALIDADES[Math.floor(Math.random()*NACIONALIDADES.length)]; }

  function banderaDe(pais){
    for(var i=0;i<NACIONALIDADES.length;i++){
      if(NACIONALIDADES[i].pais === pais) return NACIONALIDADES[i].flag;
    }
    return "🌍";
  }

  function getState(){
    if(typeof window.state !== "undefined") return window.state;
    if(typeof window.game !== "undefined") return window.game;
    if(typeof state !== "undefined") return state;
    return null;
  }

  function getNac(nombre){
    if(!nombre) return randomNac();
    var st = getState();
    if(st){
      var todos = (st.squad || []).concat(st.youth || []).concat(st.market || []);
      for(var i=0;i<todos.length;i++){
        if(todos[i] && todos[i].name === nombre && todos[i].nationality){
          return { pais: todos[i].nationality, flag: banderaDe(todos[i].nationality) };
        }
      }
    }
    if(!data.nacionalidades[nombre]){
      data.nacionalidades[nombre] = randomNac().pais;
      saveData();
    }
    return { pais: data.nacionalidades[nombre], flag: banderaDe(data.nacionalidades[nombre]) };
  }

  function toastA(msg){
    if(typeof window.toast === "function"){ try{ window.toast(msg); return; }catch(e){} }
  }
  function safeSave(){
    if(typeof window.save === "function") window.save();
    else if(typeof save === "function") save();
  }

  function pushNews(txt){
    data.news.unshift(txt);
    if(data.news.length > 18) data.news.length = 18;
    saveData();
    renderTicker();
  }

  function getBudget(st){
    if(!st) return 0;
    if(typeof st.budget === "number") return st.budget;
    if(st.club && typeof st.club.budget === "number") return st.club.budget;
    return 0;
  }
  function setBudget(st, val){
    if(!st) return;
    var rounded = Math.max(0, Number(val.toFixed(2)));
    if(typeof st.budget === "number") st.budget = rounded;
    if(st.club && typeof st.club.budget === "number") st.club.budget = rounded;
  }

  function calcWeeklyWages(st){
    var squad = (st && st.squad) || [];
    if(!squad.length) return 0.35;
    var total = 0;
    for(var i=0;i<squad.length;i++){
      var p = squad[i];
      var wage = (typeof p.wage === "number") ? p.wage : ((p.ovr || 72) * 0.00085);
      total += wage;
    }
    return Number(total.toFixed(2));
  }

  // --- Estilos ---
  var css = document.createElement("style");
  css.id = "fm-amp-v4-css";
  css.textContent = `
    body.fm-light-ui {
      background: #eef2f7 !important;
      color: #0f172a !important;
      padding-bottom: 58px !important;
    }
    body.fm-light-ui .card,
    body.fm-light-ui .panel,
    body.fm-light-ui .box {
      background: #ffffff !important;
      color: #0f172a !important;
      border-color: #cbd5e1 !important;
    }
    body:not(.fm-light-ui) { padding-bottom: 58px !important; }

    #cdm-panel {
      background: linear-gradient(135deg, rgba(22,163,74,.14), rgba(37,99,235,.08));
      border: 1px solid rgba(22,163,74,.45);
      border-radius: 18px; padding: 14px 16px; margin-bottom: 14px;
      box-shadow: 0 10px 26px rgba(15,23,42,.12);
    }
    body:not(.fm-light-ui) #cdm-panel {
      background: linear-gradient(135deg, rgba(34,197,94,.12), rgba(13,20,34,.94));
      box-shadow: 0 12px 30px rgba(0,0,0,.45);
    }
    #cdm-panel .cdm-head {
      display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;
      margin-bottom: 10px;
    }
    #cdm-panel .cdm-title {
      font-size: 12.5px; font-weight: 900; text-transform: uppercase; letter-spacing: .6px;
      color: #15803d; display: flex; align-items: center; gap: 6px;
    }
    body:not(.fm-light-ui) #cdm-panel .cdm-title { color: #4ade80; }
    #cdm-panel .cdm-grid {
      display: grid; grid-template-columns: repeat(auto-fit,minmax(135px,1fr)); gap: 10px;
    }
    #cdm-panel .cdm-item {
      background: rgba(255,255,255,.88); border: 1px solid #cbd5e1;
      border-radius: 12px; padding: 10px;
    }
    body:not(.fm-light-ui) #cdm-panel .cdm-item {
      background: rgba(0,0,0,.28); border-color: rgba(255,255,255,.08);
    }
    #cdm-panel .cdm-item b { display: block; font-size: 15.5px; color: #0f172a; }
    body:not(.fm-light-ui) #cdm-panel .cdm-item b { color: #f1f5f9; }
    #cdm-panel .cdm-item span { font-size: 10.5px; color: #475569; font-weight: 800; text-transform: uppercase; }
    body:not(.fm-light-ui) #cdm-panel .cdm-item span { color: #94a3b8; }
    #cdm-panel .cdm-actions { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 12px; }
    .fm-btn {
      background: #ffffff; border: 1px solid #cbd5e1;
      color: #0f172a; border-radius: 9px; padding: 8px 12px; font-size: 12px;
      font-weight: 800; cursor: pointer;
    }
    body:not(.fm-light-ui) .fm-btn {
      background: rgba(255,255,255,.07); border-color: rgba(255,255,255,.14); color: #e2e8f0;
    }
    .fm-btn:hover { border-color: #2563eb; background: #eff6ff; }
    body:not(.fm-light-ui) .fm-btn:hover { background: rgba(56,189,248,.2); border-color: #38bdf8; }
    .fm-btn.green { background: linear-gradient(135deg,#22c55e,#16a34a); color: #052e16; border-color: transparent; }
    .fm-btn.blue { background: linear-gradient(135deg,#3b82f6,#1d4ed8); color: #ffffff; border-color: transparent; }

    .fm-hub-box {
      background: #ffffff; border: 1px solid #cbd5e1; border-radius: 16px;
      padding: 16px; margin-top: 12px; box-shadow: 0 6px 20px rgba(15,23,42,.06);
    }
    body:not(.fm-light-ui) .fm-hub-box {
      background: rgba(15,23,42,.85); border-color: rgba(148,163,184,.25); color: #e2e8f0;
    }
    .fm-hub-grid { display: grid; grid-template-columns: repeat(auto-fit,minmax(230px,1fr)); gap: 12px; margin-top: 10px; }
    .fm-card-mini {
      border: 1px solid #e2e8f0; border-radius: 12px; padding: 12px; background: #f8fafc;
    }
    body:not(.fm-light-ui) .fm-card-mini { background: rgba(255,255,255,.04); border-color: rgba(255,255,255,.1); }
    .fm-row-item {
      display: flex; justify-content: space-between; align-items: center; gap: 8px;
      padding: 8px 0; border-bottom: 1px solid #e2e8f0; font-size: 13px;
    }
    body:not(.fm-light-ui) .fm-row-item { border-bottom-color: rgba(255,255,255,.08); }

    #fm-news-ticker {
      position: fixed; left: 0; right: 0; bottom: 0; z-index: 9990;
      height: 44px; display: flex; align-items: center; gap: 10px; padding: 0 12px;
      background: #0f172a; color: #f8fafc; border-top: 2px solid #16a34a;
      box-shadow: 0 -6px 20px rgba(15,23,42,.22);
    }
    #fm-news-ticker .tk-badge {
      background: #16a34a; color: #ffffff; font-size: 11px; font-weight: 900;
      padding: 3px 8px; border-radius: 6px; white-space: nowrap;
    }
    #fm-news-ticker .tk-marquee {
      flex: 1; overflow: hidden; white-space: nowrap; font-size: 12.5px; font-weight: 600;
    }
    #fm-news-ticker .tk-text { display: inline-block; padding-left: 100%; animation: fmScroll 26s linear infinite; }
    @keyframes fmScroll { 0% { transform: translateX(0); } 100% { transform: translateX(-200%); } }

    .nac-flag { font-size: 15px; margin-right: 4px; vertical-align: -1px; }
    .ac-nac, .p-nac {
      display: inline-block; font-size: 11px; color: #334155;
      background: #e2e8f0; padding: 2px 7px; border-radius: 8px;
      margin-top: 3px; white-space: nowrap; font-weight: 700;
    }
    body:not(.fm-light-ui) .ac-nac, body:not(.fm-light-ui) .p-nac {
      color: #cbd5e1; background: rgba(255,255,255,.07); font-weight: 400;
    }
    .p-nac { margin-left: 6px; padding: 1px 6px; font-size: 10.5px; vertical-align: 1px; }

    #stats-league-wrap { margin-top: 10px; }
    #stats-league-wrap table, #torneos-estadisticas table { width: 100%; border-collapse: collapse; font-size: 13px; }
    #stats-league-wrap th, #stats-league-wrap td, #torneos-estadisticas th, #torneos-estadisticas td {
      padding: 8px 6px; border-bottom: 1px solid rgba(148,163,184,.35); text-align: left;
    }
    .stats-card { margin-bottom: 14px; }
    .st-pos { color: #d97706; font-weight: 900; width: 34px; }
    .st-val { color: #16a34a; font-weight: 900; text-align: right; width: 56px; }
  `;
  document.head.appendChild(css);

  function applyTheme(){
    document.body.classList.toggle("fm-light-ui", !!data.lightTheme);
  }

  // --- 1. Centro de Mando + Avance Día a Día ---
  function addCommandCenter(){
    var pane = document.getElementById("pane-inicio");
    if(!pane || document.getElementById("cdm-panel")) return;
    var container = pane.querySelector(".home-grid") || pane.firstElementChild;
    if(!container) return;
    var div = document.createElement("div");
    div.id = "cdm-panel";
    container.parentNode.insertBefore(div, container);
    renderCommandCenter();
  }

  function advanceDay(silent){
    var st = getState() || {};
    var prevRound = st.round || st.matchday || 1;
    if(data.calendar.lastRound !== null && prevRound > data.calendar.lastRound){
      data.calendar.week += 1;
      processWeeklyFinances(st);
      refreshMarketListings(st);
    }
    data.calendar.lastRound = prevRound;

    data.calendar.dayIndex = (data.calendar.dayIndex + 1) % 7;
    var dia = DIAS[data.calendar.dayIndex];

    if(dia === "Lunes"){
      applyTrainingToSquad(st, "recuperacion", true);
      pushNews("🩺 Lunes: Informe médico actualizado y recuperación inicial de la plantilla.");
    } else if(dia === "Martes" || dia === "Jueves"){
      applyTrainingToSquad(st, data.training.focus, false);
      pushNews("🏋️ " + dia + ": Sesión de " + SESIONES[data.training.focus].nombre + " completada.");
    } else if(dia === "Miércoles"){
      generateIncomingOffer(st);
      pushNews("💼 Miércoles: Movimiento en despachos y revisión de ojeadores.");
    } else if(dia === "Viernes"){
      pushNews("🎤 Viernes: Rueda de prensa previa y últimos ajustes del once titular.");
    } else if(dia === "Sábado" || dia === "Domingo"){
      pushNews("⚽ " + dia + ": ¡Día de partido! Revisa fatiga y convoca a los mejores.");
    }

    saveData();
    renderCommandCenter();
    renderHubPanel();
    if(!silent) toastA("Avanzaste a " + dia);
  }

  function simulateToMatchday(){
    var guard = 0;
    while(DIAS[data.calendar.dayIndex] !== "Sábado" && DIAS[data.calendar.dayIndex] !== "Domingo" && guard < 7){
      advanceDay(true);
      guard++;
    }
    toastA("Simulado hasta día de partido");
  }

  function renderCommandCenter(){
    var div = document.getElementById("cdm-panel");
    if(!div) return;
    var st = getState() || {};
    var club = (st.club && (st.club.name || st.club)) || "Tu Club";
    var jornada = st.round || st.matchday || 1;
    var budget = getBudget(st);
    var wages = calcWeeklyWages(st);
    var morale = (typeof st.morale === "number") ? st.morale : 65;
    var dia = DIAS[data.calendar.dayIndex] || "Lunes";
    var pos = "—";
    if(st.league && st.table && st.table[st.club]) pos = st.table[st.club].pos || "—";

    div.innerHTML =
      '<div class="cdm-head">' +
        '<div class="cdm-title">🎯 Centro de Mando — ' + club + ' · ' + dia + ' (Sem. ' + data.calendar.week + ')</div>' +
        '<button class="fm-btn" onclick="window.FM_Amp.toggleTema()">' + (data.lightTheme ? "🌙 Modo oscuro" : "☀️ Modo claro") + '</button>' +
      '</div>' +
      '<div class="cdm-grid">' +
        '<div class="cdm-item"><span>Día / Jornada</span><b>' + dia.slice(0,3) + ' · J' + jornada + '</b></div>' +
        '<div class="cdm-item"><span>Caja Fichajes</span><b>' + budget.toFixed(2) + ' M€</b></div>' +
        '<div class="cdm-item"><span>Sueldos / Sem</span><b>-' + wages.toFixed(2) + ' M€</b></div>' +
        '<div class="cdm-item"><span>Moral</span><b>' + morale + '%</b></div>' +
        '<div class="cdm-item"><span>Posición</span><b>' + pos + '</b></div>' +
      '</div>' +
      '<div class="cdm-actions">' +
        '<button class="fm-btn green" onclick="window.FM_Amp.avanzarDia()">⏭ Avanzar día</button>' +
        '<button class="fm-btn blue" onclick="window.FM_Amp.simularHastaPartido()">⚡ Hasta partido</button>' +
        '<button class="fm-btn" onclick="window.FM_Amp.irA(\'plantilla\')">👥 Plantilla</button>' +
        '<button class="fm-btn" onclick="window.FM_Amp.irA(\'mercado\')">💰 Mercado</button>' +
        '<button class="fm-btn" onclick="window.FM_Amp.abrirPeriodico()">📰 Periódico</button>' +
      '</div>';
  }

  // --- 2. Entrenamiento, Mercado Activo y Finanzas Realistas ---
  function applyTrainingToSquad(st, focusKey, isRecoveryOverride){
    var cfg = SESIONES[focusKey] || SESIONES.tactico;
    if(isRecoveryOverride) cfg = SESIONES.recuperacion;
    var squad = (st && st.squad) || [];
    var improved = 0;

    for(var i=0;i<squad.length;i++){
      var p = squad[i];
      if(!p) continue;
      if(typeof p.fitness !== "number") p.fitness = 85;
      p.fitness = Math.max(35, Math.min(100, p.fitness - cfg.fatigue));
      if(typeof p.morale === "number") p.morale = Math.max(20, Math.min(100, p.morale + cfg.morale));
      if((p.age || 25) <= 23 && Math.random() < cfg.ovrChance * 0.25 && typeof p.ovr === "number" && p.ovr < 92){
        p.ovr += 1;
        improved++;
        data.training.playerDelta[p.name] = (data.training.playerDelta[p.name] || 0) + 1;
      }
    }
    data.training.logs.unshift(DIAS[data.calendar.dayIndex] + ": " + cfg.nombre + (improved ? " (+" + improved + " subida OVR)" : ""));
    if(data.training.logs.length > 8) data.training.logs.length = 8;
    safeSave();
  }

  function refreshMarketListings(st){
    var pool = [
      { name:"Hugo Morales", pos:"DEL", ovr:78, age:23, price:4.6, wage:0.055, nat:"España" },
      { name:"Rafael Costa", pos:"MED", ovr:80, age:26, price:6.2, wage:0.074, nat:"Portugal" },
      { name:"Noah Lindqvist", pos:"DEF", ovr:76, age:22, price:3.1, wage:0.042, nat:"Suecia" },
      { name:"Thiago Neves", pos:"EXT", ovr:77, age:24, price:4.1, wage:0.052, nat:"Brasil" }
    ];
    var pick = pool[Math.floor(Math.random()*pool.length)];
    data.market.listings.unshift({
      id: "m_" + Date.now(),
      name: pick.name, pos: pick.pos, ovr: pick.ovr, age: pick.age,
      price: pick.price, wage: pick.wage, nat: pick.nat
    });
    if(data.market.listings.length > 6) data.market.listings.pop();
  }

  function generateIncomingOffer(st){
    var squad = (st && st.squad) || [];
    if(!squad.length || data.market.offers.length >= 3) return;
    var p = squad[Math.floor(Math.random()*squad.length)];
    if(!p || !p.name) return;
    var clubs = ["Atlético Norte", "Real Costa", "Sporting Sur", "Deportivo Centro"];
    var offerAmount = Number(((p.ovr || 74) * 0.055 + Math.random()*1.4).toFixed(2));
    data.market.offers.push({
      id: "o_" + Date.now(),
      playerName: p.name,
      club: clubs[Math.floor(Math.random()*clubs.length)],
      amount: offerAmount
    });
    pushNews("💰 Oferta recibida: " + clubs[0] + " ofrece " + offerAmount.toFixed(2) + " M€ por " + p.name + ".");
  }

  function processWeeklyFinances(st){
    var wages = calcWeeklyWages(st);
    var gate = Number((data.finances.ticketBase * (0.85 + Math.random()*0.4)).toFixed(2));
    var sponsor = data.finances.sponsorWeekly;
    var net = Number((gate + sponsor - wages).toFixed(2));
    var budget = getBudget(st);
    setBudget(st, budget + net);

    data.finances.lastWeeklyReport = { week: data.calendar.week, gate: gate, sponsor: sponsor, wages: wages, net: net };
    data.finances.history.unshift(data.finances.lastWeeklyReport);
    if(data.finances.history.length > 10) data.finances.history.length = 10;
    pushNews("🏦 Cierre semanal: Taquilla +" + gate.toFixed(2) + "M, Patrocinio +" + sponsor.toFixed(2) + "M, Sueldos -" + wages.toFixed(2) + "M (Neto " + (net>=0?"+":"") + net.toFixed(2) + "M).");
    safeSave();
  }

  function addManagementHub(){
    var pane = document.getElementById("pane-inicio");
    if(!pane || document.getElementById("fm-mgmt-hub")) return;
    var box = document.createElement("div");
    box.id = "fm-mgmt-hub";
    box.className = "fm-hub-box";
    pane.appendChild(box);
    renderHubPanel();
  }

  function renderHubPanel(){
    var box = document.getElementById("fm-mgmt-hub");
    if(!box) return;
    var st = getState() || {};
    var wages = calcWeeklyWages(st);
    var budget = getBudget(st);
    var rep = data.finances.lastWeeklyReport;

    var sessionOptions = Object.keys(SESIONES).map(function(k){
      var s = SESIONES[k];
      var sel = (data.training.focus === k) ? "blue" : "";
      return '<button class="fm-btn ' + sel + '" onclick="window.FM_Amp.setEntrenamiento(\'' + k + '\')">' + s.nombre.split(" ")[0] + '</button>';
    }).join(" ");

    var listingsHtml = data.market.listings.slice(0,4).map(function(item){
      return '<div class="fm-row-item">' +
        '<div><b>' + banderaDe(item.nat) + ' ' + item.name + '</b> <small>(' + item.pos + ' · OVR ' + item.ovr + ' · ' + item.price.toFixed(1) + 'M)</small></div>' +
        '<button class="fm-btn green" onclick="window.FM_Amp.fichar(\'' + item.id + '\')">Fichar</button>' +
      '</div>';
    }).join("");

    var offersHtml = data.market.offers.length ? data.market.offers.map(function(o){
      return '<div class="fm-row-item">' +
        '<div><b>' + o.playerName + '</b> <small>(' + o.club + ' · ' + o.amount.toFixed(2) + 'M)</small></div>' +
        '<div><button class="fm-btn green" onclick="window.FM_Amp.resolverOferta(\'' + o.id + '\',true)">Aceptar</button> ' +
        '<button class="fm-btn" onclick="window.FM_Amp.resolverOferta(\'' + o.id + '\',false)">Rechazar</button></div>' +
      '</div>';
    }).join("") : '<p style="font-size:12px;opacity:.75;margin:6px 0 0">Sin ofertas pendientes esta semana.</p>';

    var logsHtml = data.training.logs.slice(0,4).map(function(l){
      return '<div class="fm-row-item"><span>' + l + '</span></div>';
    }).join("") || '<p style="font-size:12px;opacity:.75">Avanza días para registrar sesiones.</p>';

    box.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">' +
        '<b style="font-size:15px">📋 Gestión Semanal: Entrenamiento, Mercado y Finanzas</b>' +
        '<span style="font-size:12px;font-weight:800">Caja: ' + budget.toFixed(2) + ' M€ · Sueldos: ' + wages.toFixed(2) + ' M€/sem</span>' +
      '</div>' +
      '<div class="fm-hub-grid">' +
        '<div class="fm-card-mini">' +
          '<b>🏋️ Entrenamiento Semanal</b>' +
          '<p style="font-size:12px;margin:6px 0 8px;opacity:.85">' + SESIONES[data.training.focus].desc + '</p>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">' + sessionOptions + '</div>' +
          logsHtml +
        '</div>' +
        '<div class="fm-card-mini">' +
          '<b>💰 Mercado Activo</b>' +
          listingsHtml +
          '<div style="margin-top:10px"><b>📩 Ofertas por tu plantilla</b>' + offersHtml + '</div>' +
        '</div>' +
        '<div class="fm-card-mini">' +
          '<b>🏦 Finanzas Realistas</b>' +
          '<div class="fm-row-item"><span>Patrocinador semanal</span><b>+' + data.finances.sponsorWeekly.toFixed(2) + ' M€</b></div>' +
          '<div class="fm-row-item"><span>Taquilla estimada</span><b>+' + data.finances.ticketBase.toFixed(2) + ' M€</b></div>' +
          '<div class="fm-row-item"><span>Masa salarial</span><b>-' + wages.toFixed(2) + ' M€</b></div>' +
          (rep ? '<div class="fm-row-item"><span>Último cierre (S' + rep.week + ')</span><b>' + (rep.net>=0?"+":"") + rep.net.toFixed(2) + ' M€</b></div>' : '') +
        '</div>' +
      '</div>';
  }

  // --- 3. Barra Inferior de Periódico ---
  function addNewsTicker(){
    if(document.getElementById("fm-news-ticker")) return;
    var bar = document.createElement("div");
    bar.id = "fm-news-ticker";
    bar.innerHTML =
      '<span class="tk-badge">PERIÓDICO</span>' +
      '<div class="tk-marquee"><span class="tk-text" id="fm-ticker-text"></span></div>' +
      '<button class="fm-btn" onclick="window.FM_Amp.abrirPeriodico()">Ver diario</button>';
    document.body.appendChild(bar);
    renderTicker();
  }

  function renderTicker(){
    var el = document.getElementById("fm-ticker-text");
    if(!el) return;
    el.textContent = data.news.join("   •   ");
  }

  // --- 4. Nacionalidades ---
  function decorateJugadores(){
    var st = getState();
    if(!st) return;

    var squadList = document.getElementById("squad-list");
    if(squadList){
      squadList.querySelectorAll(".player-row").forEach(function(row){
        var nombreEl = row.querySelector(".p-name");
        if(!nombreEl || row.querySelector(".p-nac")) return;
        var nac = getNac(nombreEl.textContent.trim());
        var span = document.createElement("span");
        span.className = "p-nac";
        span.innerHTML = '<span class="nac-flag">' + nac.flag + '</span>' + nac.pais;
        nombreEl.appendChild(span);
      });
    }

    var marketCont = document.getElementById("market-container");
    if(marketCont){
      marketCont.querySelectorAll(".market-card").forEach(function(card){
        if(card.querySelector(".p-nac")) return;
        var nombreEl = card.querySelector(".p-name");
        if(!nombreEl) return;
        var nac = getNac(nombreEl.textContent.trim());
        var span = document.createElement("span");
        span.className = "p-nac";
        span.innerHTML = '<span class="nac-flag">' + nac.flag + '</span>' + nac.pais;
        nombreEl.appendChild(span);
      });
    }

    document.querySelectorAll("#tactics-board .pin").forEach(function(pin){
      if(pin.querySelector(".pin-nac")) return;
      var label = pin.querySelector(".pin-label");
      if(!label) return;
      var nac = getNac(label.textContent.trim());
      var badge = document.createElement("span");
      badge.className = "pin-nac";
      badge.style.cssText = "font-size:10px;margin-left:2px;";
      badge.textContent = nac.flag;
      label.appendChild(badge);
    });

    var academyCont = document.getElementById("academy-container");
    if(academyCont){
      academyCont.querySelectorAll(".academy-card").forEach(function(card){
        if(card.querySelector(".ac-nac")) return;
        var nombreEl = card.querySelector(".p-name");
        if(!nombreEl) return;
        var nac = getNac(nombreEl.textContent.trim());
        var meta = document.createElement("div");
        meta.className = "ac-nac";
        meta.innerHTML = '<span class="nac-flag">' + nac.flag + '</span>' + nac.pais;
        nombreEl.parentNode.insertBefore(meta, nombreEl.nextSibling);
      });
    }
  }

  // --- 5. Estadísticas de liga ---
  function addStatsTab(){
    var pane = document.getElementById("pane-torneos");
    if(!pane || document.getElementById("torneos-estadisticas")) return;

    var subnav = document.getElementById("torneos-subnav");
    if(subnav){
      var btn = document.createElement("button");
      btn.className = "subnav-btn";
      btn.textContent = "📊 Estadísticas";
      btn.onclick = function(){
        subnav.querySelectorAll(".subnav-btn").forEach(function(b){ b.classList.remove("active"); });
        btn.classList.add("active");
        ["torneos-clasificacion","torneos-calendario","torneos-copas","torneos-estadisticas"].forEach(function(id){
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
    if(!jugadores.length) return;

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
    jugadores.filter(function(j){ return j.pos === "POR"; }).forEach(function(por){
      if(!por || !por.name) return;
      if(!data.stats.porteros[por.name]) data.stats.porteros[por.name] = { goles:0, partidos:0 };
      data.stats.porteros[por.name].partidos++;
      data.stats.porteros[por.name].goles += Math.floor(Math.random()*2);
    });
    if(Math.random() < 0.4){
      var jt = jugadores[Math.floor(Math.random()*jugadores.length)];
      if(jt && jt.name) data.stats.tarjetas[jt.name] = (data.stats.tarjetas[jt.name] || 0) + 1;
    }
    var goleadoresKeys = Object.keys(data.stats.goleadores);
    if(goleadoresKeys.length){
      var mvpName = goleadoresKeys[Math.floor(Math.random()*goleadoresKeys.length)];
      data.stats.mvp[mvpName] = (data.stats.mvp[mvpName] || 0) + 1;
    }
    saveData();
    renderStats();
  }

  function renderStats(){
    function tablaStats(obj, isPortero){
      var arr = [];
      for(var k in obj){
        if(!obj.hasOwnProperty(k)) continue;
        var val = obj[k];
        if(isPortero) arr.push({ name: k, val: val.goles, partidos: val.partidos });
        else arr.push({ name: k, val: val });
      }
      if(isPortero) arr.sort(function(a,b){ return a.val - b.val || b.partidos - a.partidos; });
      else arr.sort(function(a,b){ return b.val - a.val; });
      if(!arr.length) return '<p style="color:#64748b;font-size:13px;padding:10px 0">Sin datos todavía. Juega alguna jornada para ver estadísticas.</p>';
      var html = '<table><thead><tr><th>#</th><th>Jugador</th><th style="text-align:right">' + (isPortero ? 'Goles encajados' : 'Cantidad') + '</th></tr></thead><tbody>';
      for(var i=0;i<Math.min(arr.length,10);i++){
        var nac = getNac(arr[i].name);
        html += '<tr><td class="st-pos">' + (i+1) + '</td><td><span class="nac-flag">' + nac.flag + '</span>' + arr[i].name + '</td><td class="st-val">' + arr[i].val + '</td></tr>';
      }
      return html + '</tbody></table>';
    }
    var g = document.getElementById("st-goleadores"); if(g) g.innerHTML = tablaStats(data.stats.goleadores, false);
    var a = document.getElementById("st-asistentes"); if(a) a.innerHTML = tablaStats(data.stats.asistentes, false);
    var p = document.getElementById("st-porteros"); if(p) p.innerHTML = tablaStats(data.stats.porteros, true);
    var m = document.getElementById("st-mvp"); if(m) m.innerHTML = tablaStats(data.stats.mvp, false);
    var t = document.getElementById("st-tarjetas"); if(t) t.innerHTML = tablaStats(data.stats.tarjetas, false);
  }

  // --- Init ---
  function init(){
    applyTheme();
    addCommandCenter();
    addManagementHub();
    addNewsTicker();
    addStatsTab();
    decorateJugadores();
    setInterval(decorateJugadores, 2000);
    setInterval(renderCommandCenter, 6000);
    console.log("🚀 Módulo Ampliación FM27 v4 cargado.");
  }

  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else setTimeout(init, 600);

  window.FM_Amp = {
    irA: function(tab){
      if(typeof window.goTab === "function") window.goTab(tab);
    },
    abrirPeriodico: function(){
      if(window.FM_Eventos && window.FM_Eventos.abrirPeriodico){
        window.FM_Eventos.abrirPeriodico();
      } else {
        alert("📰 DIARIO BANQUILLO\n\n" + data.news.join("\n"));
      }
    },
    avanzarDia: function(){ advanceDay(false); },
    simularHastaPartido: simulateToMatchday,
    setEntrenamiento: function(focusKey){
      if(!SESIONES[focusKey]) return;
      data.training.focus = focusKey;
      saveData();
      renderHubPanel();
      toastA("Enfoque: " + SESIONES[focusKey].nombre);
    },
    fichar: function(id){
      var idx = data.market.listings.findIndex(function(x){ return x.id === id; });
      if(idx === -1) return;
      var item = data.market.listings[idx];
      var st = getState();
      var budget = getBudget(st);
      if(budget < item.price){ toastA("Sin presupuesto suficiente"); return; }
      setBudget(st, budget - item.price);
      if(st && Array.isArray(st.squad)){
        st.squad.push({ name: item.name, pos: item.pos, ovr: item.ovr, age: item.age, wage: item.wage, nationality: item.nat, fitness: 90, morale: 75 });
      }
      data.market.listings.splice(idx, 1);
      pushNews("✍️ Fichaje oficial: " + item.name + " (" + item.price.toFixed(1) + " M€) firma con el club.");
      saveData(); safeSave(); renderCommandCenter(); renderHubPanel(); decorateJugadores();
    },
    resolverOferta: function(id, accept){
      var idx = data.market.offers.findIndex(function(o){ return o.id === id; });
      if(idx === -1) return;
      var offer = data.market.offers[idx];
      var st = getState();
      if(accept && st){
        setBudget(st, getBudget(st) + offer.amount);
        if(Array.isArray(st.squad)){
          st.squad = st.squad.filter(function(p){ return p.name !== offer.playerName; });
        }
        pushNews("💸 Venta cerrada: " + offer.playerName + " traspasado a " + offer.club + " por " + offer.amount.toFixed(2) + " M€.");
      } else {
        pushNews("✋ Rechazada la oferta de " + offer.club + " por " + offer.playerName + ".");
      }
      data.market.offers.splice(idx, 1);
      saveData(); safeSave(); renderCommandCenter(); renderHubPanel();
    },
    toggleTema: function(){
      data.lightTheme = !data.lightTheme;
      saveData();
      applyTheme();
      renderCommandCenter();
    }
  };
})();
