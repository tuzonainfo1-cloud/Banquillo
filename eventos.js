/* ================================================================
   MÓDULO EVENTOS, PERIÓDICO, GALAS Y MEJORAS DE CLUB / CANTERA
   ================================================================ */
(function(){
  "use strict";

  var LS_EXTRA = "fm27_eventos_extra_v1";
  var extra = JSON.parse(localStorage.getItem(LS_EXTRA) || "{}");
  if(!extra.nivel_estadio) extra.nivel_estadio = 1;
  if(!extra.nivel_cantera) extra.nivel_cantera = 1;
  if(!extra.nivel_comercial) extra.nivel_comercial = 1;
  if(!extra.noticias) extra.noticias = [];
  if(!extra.gala_vista) extra.gala_vista = false;
  if(!extra.evento_semana) extra.evento_semana = null;

  function saveExtra(){
    try { localStorage.setItem(LS_EXTRA, JSON.stringify(extra)); } catch(e){}
  }

  // --- Inyectar estilos ---
  var css = document.createElement("style");
  css.textContent = `
    #panel-eventos-club {
      margin-top: 14px;
      background: linear-gradient(145deg, rgba(22,32,50,.9), rgba(13,20,34,.96));
      border: 1px solid rgba(250,204,21,.3);
      border-radius: 16px;
      padding: 16px;
      box-shadow: 0 12px 32px rgba(0,0,0,.5);
    }
    #panel-eventos-club h3 {
      margin: 0 0 10px 0; font-size: 15px; color: #facc15;
      display: flex; align-items: center; gap: 8px;
    }
    .ev-grid { display: grid; grid-template-columns: repeat(auto-fit,minmax(220px,1fr)); gap: 12px; }
    .ev-card {
      background: rgba(255,255,255,.04); border: 1px solid rgba(255,255,255,.1);
      border-radius: 12px; padding: 12px;
    }
    .ev-card b { display: block; font-size: 14px; margin-bottom: 4px; color: #f1f5f9; }
    .ev-card small { display: block; color: #9fb0c3; font-size: 12px; margin-bottom: 8px; line-height: 1.4; }
    .ev-card .lvl-pips { margin-bottom: 8px; }
    .ev-btn {
      width: 100%; border: none; border-radius: 9px; padding: 8px 10px;
      font-size: 12px; font-weight: 800; cursor: pointer;
      background: linear-gradient(135deg,#38bdf8,#0284c7); color: #04121d;
      transition: filter .15s;
    }
    .ev-btn:hover { filter: brightness(1.15); }
    .ev-btn:disabled { opacity: .45; cursor: not-allowed; }
    .ev-btn.gold { background: linear-gradient(135deg,#fde047,#eab308); color: #1c1503; }

    /* Periódico */
    #btn-periodico {
      flex: none; background: rgba(250,204,21,.15); border: 1px solid rgba(250,204,21,.5);
      color: #fde047; border-radius: 10px; padding: 8px 14px; font-size: 12px;
      font-weight: 900; cursor: pointer; white-space: nowrap;
    }
    #btn-periodico:hover { background: rgba(250,204,21,.28); }
    .paper-modal {
      background: #f8f5e6 !important; color: #1c1917 !important;
      border: 4px double #292524 !important; border-radius: 8px !important;
      font-family: Georgia, 'Times New Roman', serif !important;
      padding: 22px !important; max-width: 560px !important;
    }
    .paper-head {
      text-align: center; border-bottom: 3px double #292524;
      padding-bottom: 10px; margin-bottom: 14px;
    }
    .paper-head h2 {
      font-size: 26px; letter-spacing: 2px; margin: 0; text-transform: uppercase;
      color: #111 !important;
    }
    .paper-head small { font-size: 11px; letter-spacing: 1px; color: #57534e; }
    .paper-item { margin-bottom: 14px; padding-bottom: 10px; border-bottom: 1px dashed #a8a29e; }
    .paper-item h4 { margin: 0 0 4px 0; font-size: 16px; color: #111; }
    .paper-item p { margin: 0; font-size: 13.5px; color: #292524; line-height: 1.5; }
    .paper-item .tag {
      display: inline-block; font-size: 10px; font-weight: 900; text-transform: uppercase;
      background: #111; color: #fff; padding: 2px 6px; margin-bottom: 4px; letter-spacing: .5px;
    }
  `;
  document.head.appendChild(css);

  // --- Utilidades ---
  function getState(){
    if(typeof window.state !== "undefined") return window.state;
    if(typeof window.game !== "undefined") return window.game;
    if(typeof state !== "undefined") return state;
    return null;
  }
  function toastEv(msg){
    if(typeof window.toast === "function"){ try{ window.toast(msg); return; }catch(e){} }
    alert(msg);
  }
  function addNews(tag, title, body){
    extra.noticias.unshift({ tag: tag, title: title, body: body, date: new Date().toLocaleDateString("es-ES") });
    if(extra.noticias.length > 12) extra.noticias.pop();
    saveExtra();
  }

  // --- 1. Botón de Periódico en la barra rápida ---
  function addPaperBtn(){
    var panel = document.getElementById("pro-quick-panel");
    if(!panel || document.getElementById("btn-periodico")) return;
    var btn = document.createElement("button");
    btn.id = "btn-periodico";
    btn.textContent = "📰 El Banquillo Diario";
    btn.addEventListener("click", openNewspaper);
    panel.insertBefore(btn, panel.children[3] || null);
  }

  function openNewspaper(){
    var st = getState();
    var club = (st && st.club && (st.club.name || st.club)) || "Tu Club";
    if(extra.noticias.length === 0){
      addNews("ACTUALIDAD", "Comienza la temporada en " + club, "La afición afronta el nuevo curso con ilusión y grandes expectativas.");
    }
    var overlay = document.getElementById("modal-overlay");
    var box = document.getElementById("modal-box");
    if(!overlay || !box) return;
    var html = '<div class="paper-modal">';
    html += '<div class="paper-head"><h2>El Banquillo Diario</h2><small>EDICIÓN DEPORTIVA · ' + new Date().toLocaleDateString("es-ES") + '</small></div>';
    for(var i=0;i<extra.noticias.length;i++){
      var n = extra.noticias[i];
      html += '<div class="paper-item"><span class="tag">' + n.tag + '</span><h4>' + n.title + '</h4><p>' + n.body + '</p></div>';
    }
    html += '<button class="ev-btn gold" style="margin-top:8px" onclick="document.getElementById(\'modal-overlay\').classList.remove(\'open\')">Cerrar periódico</button>';
    html += '</div>';
    box.innerHTML = html;
    overlay.classList.add("open");
  }

  // --- 2. Panel de Inversiones y Economía en Club ---
  function addClubInvestmentPanel(){
    var pane = document.getElementById("club-instalaciones") || document.getElementById("pane-club");
    if(!pane || document.getElementById("panel-eventos-club")) return;

    var div = document.createElement("div");
    div.id = "panel-eventos-club";
    div.innerHTML = '<h3>🏗️ Dirección Deportiva y Finanzas — Inversiones</h3>';
    div.innerHTML += '<div class="ev-grid" id="ev-grid-invest"></div>';
    pane.appendChild(div);
    renderInvestments();
  }

  function getCost(type, lvl){
    if(type === "estadio") return 15 + lvl * 12;
    if(type === "cantera") return 8 + lvl * 7;
    if(type === "comercial") return 6 + lvl * 5;
    return 10;
  }

  function renderInvestments(){
    var grid = document.getElementById("ev-grid-invest");
    if(!grid) return;

    var stats = [
      { key:"estadio", name:"🏟️ Ampliación de Estadio", desc:"Aumenta el aforo y los ingresos por taquilla cada jornada.", lvl:extra.nivel_estadio },
      { key:"cantera", name:"🌱 Ciudad Deportiva (Cantera)", desc:"Mejora la calidad y potencial de los juveniles que aparecen.", lvl:extra.nivel_cantera },
      { key:"comercial", name:"🛍️ Red Comercial y Tienda", desc:"Aumenta los ingresos semanales por merchandising y patrocinio.", lvl:extra.nivel_comercial }
    ];

    var html = "";
    for(var i=0;i<stats.length;i++){
      var s = stats[i];
      var lvl = s.lvl;
      var pips = "";
      for(var p=1;p<=5;p++) pips += '<i class="' + (p <= lvl ? 'on' : '') + '" style="display:inline-block;width:14px;height:6px;margin-right:3px;border-radius:3px;background:' + (p<=lvl ? '#22c55e' : '#334155') + '"></i>';
      var cost = getCost(s.key, lvl);
      var maxed = lvl >= 5;
      html += '<div class="ev-card">' +
        '<b>' + s.name + '</b>' +
        '<div class="lvl-pips">' + pips + ' <span style="font-size:11px;color:#94a3b8">Nivel ' + lvl + '/5</span></div>' +
        '<small>' + s.desc + '</small>' +
        '<button class="ev-btn" onclick="window.FM_Eventos.mejorar(\'' + s.key + '\')" ' + (maxed ? 'disabled' : '') + '>' +
        (maxed ? 'Nivel máximo' : 'Mejorar por ' + cost + ' M€') + '</button>' +
        '</div>';
    }

    html += '<div class="ev-card" style="border-color:rgba(250,204,21,.45)">' +
      '<b>🎉 Gala Benéfica y de Aficionados</b>' +
      '<small>Celebra un evento en tu estadio: sube moral de la plantilla y satisfacción de la afición (+8), además de ingresos extra.</small>' +
      '<button class="ev-btn gold" onclick="window.FM_Eventos.galaAficion()">Celebrar Gala (+ ingresos)</button>' +
      '</div>';

    grid.innerHTML = html;
  }

  function mejorar(key){
    var st = getState();
    if(!st) return;
    var map = { estadio:"nivel_estadio", cantera:"nivel_cantera", comercial:"nivel_comercial" };
    var prop = map[key];
    if(!prop) return;
    if(extra[prop] >= 5){ toastEv("Ya está al nivel máximo."); return; }
    var cost = getCost(key, extra[prop]);
    var budget = (typeof st.budget === "number") ? st.budget : (st.club && st.club.budget) || 0;
    if(budget < cost){
      toastEv("❌ Presupuesto insuficiente (" + budget.toFixed(1) + " M€). Necesitas " + cost + " M€.");
      return;
    }
    // Restar presupuesto
    if(typeof st.budget === "number") st.budget -= cost;
    else if(st.club && typeof st.club.budget === "number") st.club.budget -= cost;

    extra[prop]++;
    saveExtra();
    addNews("CLUB", "El club mejora sus instalaciones: " + key, "La directiva ha aprobado una inversión de " + cost + " M€ para mejorar el nivel de " + key + ".");
    if(typeof window.save === "function") window.save();
    if(typeof window.renderAll === "function") window.renderAll();
    renderInvestments();
    toastEv("✅ Instalación mejorada a nivel " + extra[prop]);
  }

  function galaAficion(){
    var st = getState();
    if(!st) return;
    var ingreso = 2.5 + extra.nivel_estadio * 1.2 + extra.nivel_comercial * 0.9;
    if(typeof st.budget === "number") st.budget += ingreso;
    else if(st.club && typeof st.club.budget === "number") st.club.budget += ingreso;
    if(typeof st.morale === "number") st.morale = Math.min(100, st.morale + 8);
    addNews("GALA", "Gran éxito en la Gala del Club", "El evento reunió a miles de aficionados y generó unos ingresos de " + ingreso.toFixed(1) + " M€. La plantilla queda muy motivada.");
    if(typeof window.save === "function") window.save();
    if(typeof window.renderAll === "function") window.renderAll();
    toastEv("🎉 Gala celebrada: +" + ingreso.toFixed(1) + " M€ y +8 moral");
  }

  // --- 3. Evento aleatorio / Gala de mitad de temporada ---
  function maybeTriggerEvent(){
    var st = getState();
    if(!st) return;
    var jornada = st.round || st.matchday || 1;
    // Gala de mitad de temporada (jornada 19)
    if(jornada === 19 && !extra.gala_vista){
      extra.gala_vista = true;
      saveExtra();
      addNews("GALA DE MEDIA TEMPORADA", "Gala de Honor del Fútbol", "Se celebra la gala de media temporada. Los mejores jugadores de la liga reciben sus premios y tu club gana prestigio.");
      toastEv("🎉 ¡Gala de media temporada celebrada!");
      return;
    }
    // Evento aleatorio semanal (~12% de probabilidad)
    if(Math.random() < 0.12){
      var eventos = [
        { tag:"VESTUARIO", t:"Charla motivacional del capitán", b:"El capitán reunió a la plantilla y dio un discurso que ha subido la moral del grupo." },
        { tag:"PRENSA", t:"Rumores sobre el futuro del entrenador", b:"Algunos medios especulan con la continuidad del técnico. La directiva respalda el proyecto." },
        { tag:"AFICIÓN", t:"La grada prepara un mosaño histórico", b:"Los ultras preparan un recibimiento especial para el próximo partido en casa." },
        { tag:"MERCADO", t:"Un grande de Europa pregunta por tu estrella", b:"El club ha recibido una consulta por uno de tus jugadores clave. No hay oferta formal aún." }
      ];
      var ev = eventos[Math.floor(Math.random()*eventos.length)];
      addNews(ev.tag, ev.t, ev.b);
      toastEv("📰 Nueva noticia en El Banquillo Diario");
    }
  }

  // --- Init ---
  function init(){
    addPaperBtn();
    addClubInvestmentPanel();
    maybeTriggerEvent();
    // Engancharse a la navegación para refrescar panel al entrar en Club
    document.addEventListener("click", function(e){
      if(e.target && e.target.closest && e.target.closest("[data-tab='club']")){
        setTimeout(function(){ addClubInvestmentPanel(); renderInvestments(); }, 200);
      }
      if(e.target && e.target.closest && e.target.closest("#btn-play, #btn-sim")){
        setTimeout(maybeTriggerEvent, 1800);
      }
    }, false);
    console.log("📰 Módulo de Eventos, Periódico y Economía cargado.");
  }

  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else setTimeout(init, 400);

  window.FM_Eventos = {
    mejorar: mejorar,
    galaAficion: galaAficion,
    abrirPeriodico: openNewspaper
  };
})();
