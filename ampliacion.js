/* ================================================================
   AMPLIACIÓN v5: semana día a día, entrenamiento, mercado por
   ventanas, agentes libres, decisiones, objetivos, economía y diario.
   Todo se guarda dentro de la partida (state.fm5).
   ================================================================ */
(function(){
"use strict";

var DIAS=["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"];
var MATCH=5;
/* cond/forma/moral por sesión a intensidad normal */
var SES={
  recuperacion:{n:"Recuperación",d:"Fisios y piscina. Recupera condición.",cond:5,forma:0,moral:.5},
  descanso:{n:"Descanso",d:"Día libre. Recupera piernas y ánimo.",cond:6,forma:-.04,moral:1.5},
  fisico:{n:"Físico",d:"Cansa hoy, pero se llega mejor a la semana siguiente.",cond:-4,forma:.03,moral:-.3},
  tactica:{n:"Táctica",d:"Forma y cohesión para todo el equipo.",cond:-1,forma:.09,moral:.6},
  ataque:{n:"Ataque",d:"Delanteros y medios. Los jóvenes pueden mejorar.",cond:-2,forma:.14,moral:.3,pos:["DEL","MED"]},
  defensa:{n:"Defensa",d:"Porteros y defensas. Los jóvenes pueden mejorar.",cond:-2,forma:.14,moral:.3,pos:["POR","DEF"]},
  balonparado:{n:"Balón parado",d:"Córners y faltas. Carga muy ligera.",cond:-.5,forma:.06,moral:.2},
  partidillo:{n:"Partidillo",d:"Ritmo de competición y buen ambiente.",cond:-3,forma:.1,moral:1},
  cantera:{n:"Con la cantera",d:"Los juveniles entrenan con el primer equipo.",cond:-.5,forma:0,moral:.3}
};
var INT={baja:{n:"Suave",k:.6,les:0},media:{n:"Normal",k:1,les:.002},alta:{n:"Intensa",k:1.45,les:.012}};
var PLAN=["recuperacion","fisico","tactica","ataque","balonparado"];

/* [título, texto, [opción, efectos], ...]  m = dinero en 1ª (se escala por división) */
var DEC=[
 ["Gira de patrocinio","Un patrocinador quiere a la plantilla un día entero.",["Ir con todos",{m:.6,cond:-4}],["Solo suplentes",{m:.25}],["Rechazar",{moral:2}]],
 ["Titular descontento","Un jugador pide más protagonismo.",["Hablar en privado",{moral:3,conf:-1}],["Marcar autoridad",{conf:3,moral:-2}]],
 ["Césped dañado","La lluvia ha castigado el terreno de juego.",["Cambiar el césped",{m:-.5,fans:2,cond:2}],["Aguantar así",{fans:-2}]],
 ["Precio del abono","La peña pide descuentos para jóvenes.",["Aprobar el descuento",{m:-.3,fans:5}],["Mantener precios",{fans:-2,conf:1}]],
 ["Viaje al próximo partido","Se puede volar o ir en autobús.",["Vuelo chárter",{m:-.25,cond:3}],["Autobús",{cond:-2}]],
 ["Entrevista en televisión","Piden al entrenador en prime time.",["Aceptar",{m:.15,rep:1,moral:-1}],["Declinar",{conf:1}]],
 ["Nutricionista","El médico propone reforzar la nutrición este mes.",["Contratar",{m:-.35,cond:5}],["No hace falta",{}]],
 ["Indisciplina","Un jugador llega tarde al entrenamiento.",["Multarle",{m:.05,moral:-2,conf:2}],["Dejarlo pasar",{moral:1,conf:-2}]],
 ["Visita a un hospital","La fundación del club organiza una visita.",["Ir todo el equipo",{fans:4,rep:1,cond:-1}],["Enviar a los capitanes",{fans:1}]],
 ["Análisis de datos","Una empresa ofrece informes de cada rival.",["Contratar el informe",{m:-.2,forma:.15}],["Usar vídeo propio",{}]],
 ["Amistoso entre semana","Un club extranjero paga por jugar un amistoso.",["Jugarlo",{m:.7,cond:-7,forma:.1}],["Cuidar las piernas",{cond:1}]],
 ["Prima por ganar","Los capitanes piden prima para el próximo partido.",["Ofrecerla",{m:-.3,moral:4,forma:.1}],["Negarse",{moral:-2,conf:1}]],
 ["Filtración a la prensa","Se ha publicado tu once titular.",["Investigar",{moral:-1,conf:2}],["Quitar hierro",{moral:2,conf:-1}]],
 ["Puertas abiertas","La afición quiere ver un entrenamiento.",["Abrir el estadio",{m:-.05,fans:4,moral:1}],["Trabajar a puerta cerrada",{forma:.08,fans:-1}]],
 ["Red de ojeadores","El director deportivo pide presupuesto para viajar.",["Aprobar",{m:-.4,scout:1}],["Posponer",{}]],
 ["Concentración anticipada","El cuerpo técnico propone dormir en hotel.",["Concentrar",{m:-.12,cond:2,moral:-1}],["Cada uno en casa",{moral:1}]],
 ["Capitanía en el vestuario","Dos veteranos creen que merecen llevar el brazalete esta temporada.",["Respaldar al capitán actual",{moral:2,conf:1}],["Abrir una votación interna",{moral:1,fans:1}],["Elegir al jugador en mejor forma",{forma:.12,moral:-1}]],
 ["Un juvenil pide paso","Un canterano destaca en los entrenamientos y pide minutos con el primer equipo.",["Darle una oportunidad",{moral:3,forma:.12}],["Mantenerlo en el filial",{moral:1}],["Esperar al momento adecuado",{conf:1}]],
 ["Queja por los horarios","La plantilla considera demasiado exigente el horario de entrenamientos.",["Ajustar los horarios",{moral:2,cond:2}],["Mantener la disciplina",{conf:1,moral:-1}]],
 ["La peña organiza un desplazamiento","Los aficionados preparan un viaje para apoyar al equipo fuera de casa.",["Ayudar con los autobuses",{m:-.12,fans:4,moral:1}],["Agradecer el apoyo",{fans:2}],["No intervenir",{fans:-1}]],
 ["Informe del rival","El analista detecta una debilidad en el próximo adversario.",["Preparar una sesión específica",{m:-.08,forma:.14}],["Mantener el plan habitual",{conf:1}]],
 ["Renovación de un veterano","Un jugador importante quiere saber si cuenta para la próxima temporada.",["Ofrecer continuidad",{moral:3,conf:1}],["Explicar que tendrá competencia",{moral:-1,forma:.08}]]
];
var SUCESOS=[
 ["CLIMA","Semana de lluvia","El entrenamiento se complica y la plantilla acaba más cargada.",{cond:-2}],
 ["VESTUARIO","El capitán une al grupo","Comida de equipo improvisada y buen ambiente.",{moral:2}],
 ["AFICIÓN","La grada prepara un mosaico","Ambiente especial para el próximo partido en casa.",{fans:2,moral:1}],
 ["PRENSA","Críticas en las tertulias","Se discute el planteamiento del equipo.",{conf:-1,moral:-1}],
 ["SALUD","Virus en el vestuario","Varios jugadores arrastran molestias.",{cond:-4}],
 ["CLUB","Ventas récord en la tienda","La camiseta se agota en pocas horas.",{m:.2}],
 ["CLUB","Avería en el estadio","Hay que reparar parte de la iluminación.",{m:-.25}],
 ["MERCADO","Preguntan por tu estrella","De momento no hay oferta formal.",{moral:1}]
];

function F(){return divMoneyFactor()}
function r2(v){return Math.round(v*100)/100}
function num(v){return Number(v)||0}
function weekNow(){return state.year*100+state.round}
function gameDate(d){
  var match=new Date(state.year,7,15+(state.round-1)*7);
  match.setDate(match.getDate()+((6-match.getDay()+7)%7));
  match.setDate(match.getDate()-(5-(d?d.day:0)));
  return match;
}
function dateLabel(d){return gameDate(d).toLocaleDateString("es-ES",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}
function checkMonth(d){
  var dt=gameDate(d),stamp=dt.getFullYear()+"-"+dt.getMonth();
  if(!d.monthStamp){d.monthStamp=stamp;return}
  if(d.monthStamp===stamp)return;
  d.monthStamp=stamp;
  var improved=[],declined=[];
  state.squad.concat(state.academy).forEach(function(p){
    var old=num(p.ovr),age=num(p.age),form=num(p.forma),moral=num(p.moral),inj=num(p.inj);
    var up=age<=20?.30:age<=23?.22:age<=27?.10:age<=30?.045:.018;
    var down=age>=32?.17:age>=29?.075:age>=26?.025:0;
    if(old<num(p.pot)&&form>=7&&moral>=65)up+=.10;
    if(form<5.8||moral<38)down+=.08;
    if(inj>0){up*=.25;down+=.04}
    if(Math.random()<up&&old<num(p.pot)){p.ovr=Math.min(num(p.pot),old+1);improved.push(p.name)}
    else if(Math.random()<down&&old>45){p.ovr=old-1;declined.push(p.name)}
    if(p.ovr!==old)p.val=playerValue(p.ovr,p.age,p.pos);
  });
  if(improved.length||declined.length){
    var msg=(improved.length?"Suben: "+improved.slice(0,5).join(", ")+". ":"")+(declined.length?"Bajan: "+declined.slice(0,5).join(", ")+".":"");
    paper("EVOLUCIÓN MENSUAL","Actualización de valoraciones · "+dt.toLocaleDateString("es-ES",{month:"long"}),msg);
    d.log.push("Evolución mensual: "+msg);notify("news","Valoraciones actualizadas",msg,{browser:false});
  }else paper("EVOLUCIÓN MENSUAL","Revisión de valoraciones · "+dt.toLocaleDateString("es-ES",{month:"long"}),"Las valoraciones se mantienen estables. El rendimiento y la edad influirán en la próxima revisión.");
}
function ensure(){
  if(!state)return null;
  var d=state.fm5;
  if(!d||typeof d!=="object"){
    d=state.fm5={week:0,day:0,plan:PLAN.slice(),int:"media",log:[],dec:[],news:[],fa:{},phys:0,
      obj:null,youth:0,capOk:0,weeks:0,last:null,gala:0};
  }
  if(!Array.isArray(d.weekly))d.weekly=[];
  if(d.paperSeq==null)d.paperSeq=(d.news||[]).length;
  if(d.paperSeen==null)d.paperSeen=0;
  if(!Array.isArray(d.plan)||d.plan.length!==5)d.plan=PLAN.slice();
  d.plan=d.plan.map(function(k){return SES[k]?k:"tactica"});
  if(!INT[d.int])d.int="media";
  ["log","dec","news"].forEach(function(k){if(!Array.isArray(d[k]))d[k]=[]});
  if(!d.fa||typeof d.fa!=="object")d.fa={};
  d.day=clamp(Math.round(num(d.day)),0,MATCH);
  if(!d.obj||d.obj.year!==state.year||d.obj.wageTarget==null)d.obj=makeObjectives();
  if(d.week!==weekNow())newWeek(d);
  return d;
}
function paper(tag,title,body){
  var d=state.fm5;
  d.news.unshift({tag:tag,title:title,body:body||"",round:Math.min(state.round,38),year:state.year});
  d.news=d.news.slice(0,30);
  d.paperSeq=(d.paperSeq||0)+1;
}
function deletePaper(index){
  var d=ensure();if(!d||!d.news[index])return;
  d.news.splice(index,1);save();openPaper();
}
function clearPaper(){
  var d=ensure();if(!d)return;
  d.news=[];d.weekly=[];state.news=[];
  d.paperSeen=d.paperSeq||0;
  save();closeModal();toast("Diario y archivo de mensajes vaciados.");
  updateBell();renderAll();
}
function money(m){return Math.max(.01,r2(Math.abs(m)*F()))}
function effects(e,label){
  if(e.m){if(e.m>0)earn(money(e.m),label);else spend(money(e.m),label)}
  state.squad.forEach(function(p){
    if(e.moral)p.moral=clamp(p.moral+e.moral,20,99);
    if(e.cond)p.cond=clamp(p.cond+e.cond,28,100);
    if(e.forma)p.forma=clamp(p.forma+e.forma,5,9.5);
  });
  if(e.conf)state.confidence=clamp(state.confidence+e.conf,0,100);
  if(e.fans)state.club.fansSat=clamp(state.club.fansSat+e.fans,0,100);
  if(e.rep)state.club.reputation=clamp(state.club.reputation+e.rep,0,100);
  if(e.scout)state.market=genMarket();
}
function effectText(e){
  var t=[];
  if(e.m)t.push((e.m>0?"+":"−")+fmtM2(money(e.m)));
  [["moral","moral"],["cond","condición"],["forma","forma"],["conf","directiva"],["fans","afición"],["rep","reputación"]]
    .forEach(function(k){if(e[k[0]])t.push(k[1]+" "+(e[k[0]]>0?"+":"")+e[k[0]])});
  if(e.scout)t.push("nueva lista de mercado");
  return t.join(" · ");
}

/* ---------- Semana ---------- */

/* ---------- Liga juvenil: calendario, resultados y clasificación ---------- */
var YOUTH_CLUBS=["Atlético Norte","Deportivo Central","Unión Juvenil","Real Montaña","Sporting Bahía","Ciudad del Río","CD Horizonte"];
function youthLeague(d){
  if(!d.youthLeague||d.youthLeague.season!==state.year||!Array.isArray(d.youthLeague.teams)||!Array.isArray(d.youthLeague.rounds)){
    var names=["Juvenil "+state.userTeam].concat(YOUTH_CLUBS),teams=names.map(function(name,i){
      return {id:"y"+i,name:name,strength:i===0?0:ri(55,68),pj:0,pg:0,pe:0,pp:0,gf:0,gc:0,pts:0,form:[]};
    });
    var rotation=teams.map(function(t){return t.id}),rounds=[];
    for(var r=0;r<7;r++){
      var games=[];
      for(var j=0;j<4;j++)games.push([rotation[j],rotation[7-j]]);
      rounds.push(games);
      rotation=[rotation[0],rotation[7]].concat(rotation.slice(1,7));
    }
    var first=rounds.map(function(g){return g.map(function(pair){return pair.slice()})});
    rounds=rounds.concat(first.map(function(g){return g.map(function(pair){return [pair[1],pair[0]]})}));
    d.youthLeague={teams:teams,rounds:rounds,played:[],season:state.year};
    save();
  }
  return d.youthLeague;
}
function youthScore(strength,opponent,home){
  var x=1.15+(strength-opponent)/15+(home?.18:0)+(Math.random()-.5)*1.5;
  return clamp(Math.round(x),0,5);
}
function playYouthRound(d,round){
  if(round<1||round>14)return;
  var league=youthLeague(d);
  if(league.season!==state.year)return;
  if(league.played.indexOf(round)>=0)return;
  var academy=state.academy||[],my=league.teams[0];
  var avg=academy.length?academy.reduce(function(s,p){return s+num(p.ovr)},0)/academy.length:57;
  my.strength=clamp(avg+(num(state.facilities&&state.facilities.academy)||0)*1.8,48,82);
  var games=league.rounds[round-1]||[];
  games.forEach(function(pair){
    var home=league.teams.find(function(t){return t.id===pair[0]}),away=league.teams.find(function(t){return t.id===pair[1]});
    if(!home||!away)return;
    var hg=youthScore(home.strength,away.strength,true),ag=youthScore(away.strength,home.strength,false);
    home.pj++;away.pj++;home.gf+=hg;home.gc+=ag;away.gf+=ag;away.gc+=hg;
    if(hg>ag){home.pg++;away.pp++;home.pts+=3;home.form.push("W");away.form.push("L")}
    else if(hg<ag){away.pg++;home.pp++;away.pts+=3;home.form.push("L");away.form.push("W")}
    else{home.pe++;away.pe++;home.pts++;away.pts++;home.form.push("D");away.form.push("D")}
    home.form=home.form.slice(-5);away.form=away.form.slice(-5);
    if(home.id==="y0"||away.id==="y0"){
      var us=home.id==="y0"?hg:ag,them=home.id==="y0"?ag:hg;
      var opponent=home.id==="y0"?away.name:home.name;
      league.last={round:round,opponent:opponent,score:us+" - "+them,home:home.id==="y0"};
      paper("CANTERA","Resultado juvenil: "+us+" - "+them,(home.id==="y0"?"Juvenil "+state.userTeam+"":"")+(home.id==="y0"?"":"Juvenil "+state.userTeam+" ")+(home.id==="y0"?"contra ":"visitó a ")+opponent+". Jornada "+round+".");
    }
  });
  playYouthCupRound(d,round);
  league.played.push(round);
  save();
}
function youthCup(d){
 var league=youthLeague(d);
 if(!d.youthCup||d.youthCup.season!==state.year)d.youthCup={season:state.year,stage:0,done:false,champion:null,history:[],teams:league.teams.map(function(t){return {id:t.id,name:t.name,strength:t.strength||ri(55,67)}})};
 return d.youthCup;
}
function playYouthCupRound(d,round){
 var cup=youthCup(d),stage=({4:1,8:2,12:3})[round];
 if(!stage||cup.done||cup.stage>=stage)return;
 var my=cup.teams.find(function(t){return t.id==="y0"});if(!my)return;
 var opp=cup.teams.find(function(t){return t.id!=="y0"});
 my.strength=clamp((state.academy||[]).reduce(function(v,p){return v+num(p.ovr)},0)/Math.max(1,(state.academy||[]).length)+(num(state.facilities&&state.facilities.academy)||0)*2,48,82);
 var us=youthScore(my.strength,opp.strength,true),them=youthScore(opp.strength,my.strength,false);
 if(us===them){if(Math.random()<.5)us++;else them++}
 var won=us>them;cup.stage=stage;cup.history.push({stage:stage,round:round,opponent:opp.name,score:us+" - "+them,won:won});
 if(stage===3||!won){cup.done=true;cup.champion=won?my.name:opp.name}
 else cup.teams=[my].concat(cup.teams.filter(function(t){return t.id!=="y0"}).slice(0,stage===1?3:1));
 paper("COPA JUVENIL",stage===1?"Cuartos de final juvenil":stage===2?"Semifinal juvenil":"Final de la Copa juvenil","Juvenil "+state.userTeam+" "+us+" - "+them+" "+opp.name+". "+(won?(stage===3?"¡Campeones de la Copa juvenil!":"Clasificados a la siguiente ronda."):"El equipo juvenil queda eliminado."));
 if(typeof notify==="function")notify("result","Resultado de la Copa juvenil","La cantera "+state.userTeam+" ha disputado su eliminatoria: "+us+" - "+them+" frente a "+opp.name+".",{toast:false,browser:false,tab:"torneos",key:"youth-cup-"+state.year+"-"+round});
 save();
}
function youthTournament(d){
 var league=youthLeague(d);
 if(!d.youthTournament||d.youthTournament.season!==state.year)d.youthTournament={season:state.year,stage:0,done:false,champion:null,history:[],teams:league.teams.map(function(t){return {id:t.id,name:t.name,strength:t.strength||ri(55,67)}})};
 return d.youthTournament;
}
function playYouthCupRound(d,round){
 var cup=youthTournament(d),stage=({2:1,7:2,11:3})[round];
 if(!stage||cup.done||cup.stage>=stage)return;
 var my=cup.teams.find(function(t){return t.id==="y0"});if(!my)return;
 var opp=cup.teams.find(function(t){return t.id!=="y0"});
 my.strength=clamp((state.academy||[]).reduce(function(v,p){return v+num(p.ovr)},0)/Math.max(1,(state.academy||[]).length)+(num(state.facilities&&state.facilities.academy)||0)*2,48,82);
 var us=youthScore(my.strength,opp.strength,true),them=youthScore(opp.strength,my.strength,false);
 if(us===them){if(Math.random()<.5)us++;else them++}
 var won=us>them;cup.stage=stage;cup.history.push({stage:stage,round:round,opponent:opp.name,score:us+" - "+them,won:won});
 if(stage===3||!won){cup.done=true;cup.champion=won?my.name:opp.name}
 else cup.teams=[my].concat(cup.teams.filter(function(t){return t.id!=="y0"}).slice(0,stage===1?3:1));
 paper("TORNEO JUVENIL",stage===1?"Cuartos del torneo juvenil":stage===2?"Semifinal del torneo juvenil":"Final del torneo juvenil","Juvenil "+state.userTeam+" "+us+" - "+them+" "+opp.name+". "+(won?(stage===3?"¡Campeones de la Copa juvenil!":"Clasificados a la siguiente ronda."):"El equipo juvenil queda eliminado."));
 if(typeof notify==="function")notify("result","Resultado del torneo juvenil","La cantera "+state.userTeam+" ha disputado su eliminatoria: "+us+" - "+them+" frente a "+opp.name+".",{toast:false,browser:false,tab:"torneos",key:"youth-tournament-"+state.year+"-"+round});
 save();
}
function renderYouthLeague(){
  var host=document.getElementById("youth-development");if(!host||!state)return;
  var d=ensure(),league=youthLeague(d);
  var table=league.teams.slice().sort(function(a,b){return b.pts-a.pts||(b.gf-b.gc)-(a.gf-a.gc)||b.gf-a.gf});
  var my=league.teams[0],nextRound=league.last?Math.min(league.last.round,13):0,next=league.rounds[nextRound]||[];
  var nextGame=next.find(function(pair){return pair[0]==="y0"||pair[1]==="y0"});
  var nextTeam=nextGame?league.teams.find(function(t){return t.id===(nextGame[0]==="y0"?nextGame[1]:nextGame[0])}):null;
  var last=league.last;
  var rows=table.map(function(t,i){
    return '<tr><td class="youth-rank">'+(i+1)+'</td><td class="'+(t.id==="y0"?"youth-team-user":"")+'">'+esc(t.name)+'</td><td>'+t.pj+'</td><td>'+t.pg+'</td><td>'+t.pe+'</td><td>'+t.pp+'</td><td class="youth-hide-mobile">'+(t.gf-t.gc)+'</td><td><b>'+t.pts+'</b></td></tr>';
  }).join("");
  var form=my.form.length?'<span class="youth-form">'+my.form.map(function(x){return '<i class="'+(x==="W"?"w":x==="D"?"d":"l")+'">'+(x==="W"?"V":x==="D"?"E":"D")+'</i>'}).join("")+'</span>':'Sin partidos';
  var result=last?'<div class="youth-fixture"><span class="yf-teams"><b>Último resultado · J'+last.round+'</b><br>Juvenil '+esc(state.userTeam)+' '+(last.home?"(casa)":"(fuera)")+' · '+esc(last.opponent)+'</span><span class="yf-score">'+last.score+'</span></div>':'<p class="card-sub">La temporada juvenil comenzará con la primera jornada.</p>';
  var upcoming=nextTeam?'<div class="youth-fixture"><span class="yf-teams"><b>Próximo partido · J'+(league.played.length+1)+'</b><br>'+esc(my.name)+' '+(nextGame[0]==="y0"?"vs":"en casa de")+' '+esc(nextTeam.name)+'</span><span class="badge badge-pos">'+(nextGame[0]==="y0"?"LOCAL":"VISITANTE")+'</span></div>':'';
  var cup=youthCup(d),cupLast=cup.history[cup.history.length-1];
  var cupHtml='<div class="card-title" style="margin-top:16px">🏆 Copa juvenil</div><div class="youth-fixture"><span class="yf-teams"><b>'+(cup.done?'Competición finalizada':cup.stage===0?'Cuartos de final':cup.stage===1?'Semifinales':'Final')+'</b><br>'+(cup.done?'Campeón: '+esc(cup.champion||'Por decidir'):'Partidos automáticos en jornadas 4, 8 y 12')+'</span><span class="yf-score">'+(cup.done?'FINAL':'COPA')+'</span></div>'+(cupLast?'<div class="youth-fixture"><span class="yf-teams">Último cruce · '+esc(cupLast.opponent)+'</span><span class="yf-score">'+cupLast.score+'</span></div>':'')+'<p class="card-sub">Eliminatorias a partido único. Los resultados se generan automáticamente y aparecen en el diario.</p>';
  host.innerHTML='<div class="card-title">🏆 Liga juvenil · '+esc(seasonLabel())+'</div>'+
    '<div class="stat-tiles" style="grid-template-columns:repeat(3,minmax(0,1fr));margin:10px 0">'+
    '<div class="stat-tile"><b>'+my.pts+'</b><span>Puntos</span></div><div class="stat-tile"><b>'+(table.findIndex(function(t){return t.id==="y0"})+1)+'º</b><span>Posición</span></div><div class="stat-tile"><b>'+my.pj+'/14</b><span>Jornadas</span></div></div>'+
    '<div class="w-item"><b>Forma reciente</b><small>'+form+'</small></div>'+result+upcoming+
    '<div class="card-title" style="margin-top:13px">Clasificación juvenil</div><div class="youth-league-scroll"><table class="youth-league-table"><thead><tr><th>#</th><th>Equipo</th><th>PJ</th><th>G</th><th>E</th><th>P</th><th class="youth-hide-mobile">DG</th><th>Pts</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
    '<p class="card-sub" style="margin-top:8px">Los partidos juveniles se disputan automáticamente cada jornada. La fuerza del equipo depende del nivel medio y la progresión de tus canteranos.</p>';
  var tour=youthTournament(d),tourLast=tour.history[tour.history.length-1];
  var tourHtml='<div class="card-title" style="margin-top:16px">🌟 Torneo juvenil de promesas</div><div class="youth-fixture"><span class="yf-teams"><b>'+(tour.done?'Torneo finalizado':tour.stage===0?'Cuartos de final':tour.stage===1?'Semifinales':'Final')+'</b><br>'+(tour.done?'Ganador: '+esc(tour.champion||'Por decidir'):'Partidos automáticos en jornadas 2, 7 y 11')+'</span><span class="yf-score">'+(tour.done?'FINAL':'TORNEO')+'</span></div>'+(tourLast?'<div class="youth-fixture"><span class="yf-teams">Último cruce · '+esc(tourLast.opponent)+'</span><span class="yf-score">'+tourLast.score+'</span></div>':'')+'<p class="card-sub">Torneo paralelo de jóvenes talentos, con eliminatorias automáticas y cobertura en el diario.</p>';
  host.innerHTML+=cupHtml+tourHtml;
}

function newWeek(d){
  if(d.week&&d.week!==weekNow()){
    var previousRound=d.week%100,previousYear=Math.floor(d.week/100);
    if(previousYear===state.year)playYouthRound(d,previousRound);
  }
  if(d.week&&d.week!==weekNow()&&d.log.length){
    var oldRound=d.week%100,oldYear=Math.floor(d.week/100);
    var oldNews=d.news.filter(function(n){return num(n.round)===oldRound&&(!n.year||num(n.year)===oldYear)});
    d.weekly.unshift({round:oldRound,year:oldYear,log:d.log.slice(),news:oldNews});
    d.weekly=d.weekly.slice(0,12);
  }
  d.week=weekNow();d.day=0;d.log=[];d.phys=0;d.dec=[];
  if(state.round>38)return;
  /* descanso natural entre jornadas y forma que se enfría sin trabajo */
  if(state.round>1)state.squad.forEach(function(x){x.cond=clamp(x.cond+6,28,100);x.forma=clamp(x.forma+(6.8-x.forma)*.12,5,9.5)});
  var ids=[];
  while(ids.length<3){var i=ri(0,DEC.length-1);if(ids.indexOf(i)<0)ids.push(i)}
  d.dec=ids.map(function(i){return {i:i,done:false}});
  if(state.round===1)paper("MERCADO","Abierto el mercado de verano","Fichajes, ventas y cesiones hasta la jornada 6.");
  if(state.round===7)closeWindow("verano");
  if(state.round===18)paper("MERCADO","Se abre el mercado de invierno","Hasta la jornada 22 se puede fichar, vender y ceder.");
  if(state.round===23)closeWindow("invierno");
  if(state.round===19&&d.gala!==state.year){
    d.gala=state.year;
    var ing=r2(1.5*F());earn(ing,"Gala de media temporada");
    state.club.fansSat=clamp(state.club.fansSat+4,0,100);
    paper("GALA","Gala de media temporada","El club celebra su gala anual e ingresa "+fmtM2(ing)+".");
  }
}
function closeWindow(n){
  state.offers=[];
  paper("MERCADO","Cerrado el mercado de "+n,"Hasta la próxima ventana solo se pueden fichar agentes libres.");
}
function train(d){
  var key=d.plan[d.day],s=SES[key],it=INT[d.int];
  var bonus=1+(state.facilities.training-1)*.12+(staffLvl("assistant")-1)*.05;
  var up=[],hurt=[];
  state.squad.forEach(function(p){
    if(p.inj>0){
      p.cond=clamp(p.cond+3,28,100);
      /* El trabajo de recuperación y los días libres reducen la baja.
         Los servicios médicos aceleran ligeramente el proceso. */
      if(key==="recuperacion"||key==="descanso"){
        var medBoost=state.facilities.medical>=4?1:0;
        p.inj=Math.max(0,p.inj-1-medBoost);
        if(p.inj===0){p.moral=clamp(p.moral+2,20,99);up.push(p.name+" vuelve a estar disponible")}
      }
      return;
    }
    p.cond=clamp(p.cond+(s.cond>0?s.cond:s.cond*it.k),28,100);
    if(!s.pos||s.pos.indexOf(p.pos)>=0){
      /* cuanto más alta la forma, más cuesta subirla */
      var f=s.forma>0?s.forma*it.k*bonus*Math.max(.1,(9-p.forma)/3):s.forma;
      p.forma=clamp(p.forma+f,5,9.5);
      p.moral=clamp(p.moral+s.moral*(p.moral>85&&s.moral>0?.25:1),20,99);
      if(s.pos&&p.age<25&&p.ovr<p.pot&&Math.random()<.012*it.k*bonus){
        p.ovr++;p.val=playerValue(p.ovr,p.age,p.pos);up.push(p.name);
      }
    }
    if(s.cond<0){
      var risk=it.les*(p.cond<70?3:1)*(1-(staffLvl("physio")-1)*.1);
      if(Math.random()<risk){p.inj=ri(1,2);hurt.push(p.name)}
    }
  });
  if(key==="fisico")d.phys+=it.k;
  if(key==="cantera")state.academy.forEach(function(p){
    if(p.ovr<p.pot&&Math.random()<.2*bonus){p.ovr++;up.push(p.name+" (cantera)")}
  });
  var avg=Math.round(state.squad.reduce(function(a,p){return a+p.cond},0)/state.squad.length);
  d.log.push(DIAS[d.day]+": "+s.n+" ("+it.n.toLowerCase()+"). Condición media "+avg+" %."+
    (up.length?" Mejoran: "+up.join(", ")+".":"")+(hurt.length?" Lesionados: "+hurt.join(", ")+".":""));
  if(hurt.length){
    paper("PARTE MÉDICO","Lesión en el entrenamiento",hurt.join(", ")+": baja. Revisa tu alineación.");
    notify("injury","Lesión en el entrenamiento",hurt.join(", ")+". Revisa tu XI.",{browser:false});
  }
}
function faInfo(d,p){return d.fa[p.name]||(d.fa[p.name]={days:ri(6,20),no:0,cut:false})}
function freeAgentsDay(d){
  var clubs=["un club portugués","un equipo turco","un club saudí","un rival directo","un club italiano","un equipo de la MLS"];
  state.freeAgents.slice().forEach(function(p){
    var f=faInfo(d,p);f.days--;
    if(f.days<=0){
      state.freeAgents.splice(state.freeAgents.indexOf(p),1);
      delete d.fa[p.name];
      paper("AGENTES LIBRES",p.name+" ya tiene equipo","Firma por "+pick(clubs)+".");
    }else if(f.days<=6&&!f.cut){
      f.cut=true;p.bonus=Math.max(.02,r2(p.bonus*.85));
      paper("AGENTES LIBRES",p.name+" rebaja sus exigencias","Ahora pide una prima de "+fmtM2(p.bonus)+".");
    }
  });
  if(state.freeAgents.length<8&&Math.random()<.4){
    var n=genFreeAgents(1)[0];
    if(n){state.freeAgents.push(n);paper("AGENTES LIBRES",n.name+" queda libre",n.pos+", "+n.age+" años, valoración "+n.ovr+".")}
  }
}
function advance(quiet){
  if(live){toast("Termina el partido primero.");return}
  var d=ensure();
  if(state.round>38||d.day>=MATCH)return;
  train(d);
  freeAgentsDay(d);
  if(marketWindow().open&&Math.random()<.15)maybeGenerateOffers(false);
  if(Math.random()<.15){
    var s=pick(SUCESOS);effects(s[3],s[1]);paper(s[0],s[1],s[2]+" ("+effectText(s[3])+")");
  }
  d.day++;
  checkMonth(d);
  if(d.day===MATCH){
    var m=userFixture();
    paper("PREVIA","Día de partido: "+m.h+" - "+m.a,m.h===state.userTeam?"Jugamos en casa.":"Jugamos fuera.");
  }
  if(!quiet){save();renderAll();toast("📅 "+dateLabel(d)+" · Jornada "+state.round+"/38. Entrenamiento actualizado.")}
}
function toMatch(){
  if(live)return;
  var d=ensure();
  if(d.day>=MATCH){
    var target=document.getElementById("match-banner");
    if(target)target.scrollIntoView({behavior:"smooth",block:"start"});
    toast("⚽ Día de partido: elige jugar o simular el encuentro.");
    return;
  }
  while(d.day<MATCH&&state.round<=38)advance(true);
  save();renderAll();
  var target=document.getElementById("match-banner");
  if(target)target.scrollIntoView({behavior:"smooth",block:"start"});
  toast("⚽ Has llegado al día de partido: "+dateLabel(d)+".");
}
function decide(n,o){
  var d=ensure(),x=d.dec[n];if(!x||x.done||live)return;
  var ev=DEC[x.i],op=ev&&ev[o+2];if(!op)return;
  if(op[1].m<0&&state.budget<money(op[1].m)){toast("No hay dinero para esa opción.");return}
  effects(op[1],ev[0]);x.done=true;
  paper("DECISIÓN",ev[0],"El entrenador decide: "+op[0].toLowerCase()+".");
  toast(ev[0]+": "+(effectText(op[1])||"hecho"));
  save();renderAll();
}

/* ---------- Objetivos anuales ---------- */
function makeObjectives(){
  var div=state.division||1,club=teamByName(state.userTeam);
  var strength=num(club&&club.str,70),target=num(state.objective,10);
  /* Copa y caja ajustadas al nivel real del club y su división. */
  /* Los objetivos reflejan el potencial del club y su realidad económica. */
  var cupT=div===1?(strength>=84?3:strength>=78?2:strength>=70?1:0):
    (div===2?(strength>=74?2:strength>=66?1:0):(strength>=66?1:0));
  var cashRatio=div===1?(strength>=84?.22:strength>=76?.16:.10):
    (div===2?(strength>=70?.14:.08):(strength>=65?.10:.05));
  var currentFans=num(state.club&&state.club.fansSat,50);
  var fansTarget=Math.min(68,Math.max(42,Math.round(currentFans+(strength>=80?7:strength>=70?5:3))));
  var wageTarget=strength>=82?.78:strength>=70?.72:.65;
  var youthTarget=(div===3||num(state.facilities&&state.facilities.training)>=2)?1:0;
  return {year:state.year,cup:Math.min(cupT,CUP_STAGES.length-1),
    cash:r2(Math.max(0,state.budget)*cashRatio),fans:fansTarget,youth:youthTarget,
    wageTarget:wageTarget,leagueTarget:target,strength:strength};
}
function objList(){
  var d=state.fm5,o=d.obj,pos=userPosition(),rate=d.weeks?d.capOk/d.weeks:1;
  var stage=CUP_STAGES[clamp(num(o.cup),0,CUP_STAGES.length-1)];
  return [
    ["Liga: "+objectiveText(),pos<=state.objective,"vas "+pos+".º"],
    ["Copa: llegar a "+stage.name,state.cup.champion||state.cup.stage>=o.cup,(state.cup.alive?"en ":"eliminado en ")+CUP_STAGES[state.cup.stage].name],
    ["Acabar con al menos "+fmtM2(num(o.cash))+" en caja",state.budget>=o.cash,"tienes "+fmtM2(state.budget)],
    ["Sueldos bajo el límite el "+Math.round(num(o.wageTarget,.72)*100)+" % de las jornadas",rate>=num(o.wageTarget,.72),Math.round(rate*100)+" %"],
    ["Afición con satisfacción de "+num(o.fans,55)+" o más",state.club.fansSat>=num(o.fans,55),"ahora "+Math.round(state.club.fansSat)],
    ...(num(o.youth)>0?[["Dar oportunidad a un canterano del club",d.youth>=num(o.youth),num(d.youth)+" de "+num(o.youth)]]:[])
  ];
}

/* ---------- Ganchos en el juego ---------- */
function wrap(name,fn){
  var orig=window[name];
  if(typeof orig!=="function")return;
  window[name]=function(){return fn(orig,this,arguments)};
}
["startLive","simInstant"].forEach(function(n){
  wrap(n,function(o,t,a){
    var d=ensure();
    if(!live&&state.round<=38&&d.day<MATCH){toast("Es "+DIAS[d.day].toLowerCase()+". Avanza hasta el sábado para jugar.");return}
    return o.apply(t,a);
  });
});
["signPlayer","negotiate","loanInPlayer","sellPlayer","confirmSell","acceptOffer","counterOffer","offerLoanOut"].forEach(function(n){
  wrap(n,function(o,t,a){
    if(!marketWindow().open){toast("Mercado cerrado. Abre en verano (J1-6) y en invierno (J18-22).");return}
    return o.apply(t,a);
  });
});
wrap("maybeGenerateOffers",function(o,t,a){if(marketWindow().open)return o.apply(t,a)});
window.marketWindow=function(){
  var r=state.round;
  if(r<=6)return {open:true,label:"Mercado de verano abierto hasta la jornada 6."};
  if(r>=18&&r<=22)return {open:true,label:"Mercado de invierno abierto hasta la jornada 22."};
  return {open:false,label:"Mercado cerrado. "+(r<18?"Vuelve a abrir en la jornada 18.":"Vuelve a abrir en verano.")+" Solo puedes fichar agentes libres."};
};
wrap("signFreeAgent",function(o,t,a){
  var d=ensure(),p=state.freeAgents[a[0]];
  if(p&&!live){
    var f=faInfo(d,p);
    if(f.no===weekNow()){toast(p.name+" no quiere volver a hablar esta semana.");return}
    if(p.ovr>teamByName(state.userTeam).str+2&&Math.random()<.55){
      f.no=weekNow();save();toast(p.name+" rechaza la oferta: espera un club de más nivel.");return;
    }
  }
  return o.apply(t,a);
});
wrap("promoteYouth",function(o,t,a){
  var before=state.squad.length,res=o.apply(t,a);
  if(state.squad.length>before){ensure().youth++;save();renderAll()}
  return res;
});
/* Economía: gastos reales de cada jornada */
wrap("finishLeagueMatch",function(o,t,a){
  var d=ensure(),sim=a[0],home=sim.userHome,phys=d.phys,budget=state.budget;
  var missed=d.dec.filter(function(x){return !x.done}).length;
  var under=totalWages()<=wageCap();
  var res=o.apply(t,a);
  var div=(state.division||1)-1;
  var lv=Object.keys(state.facilities).reduce(function(s,k){return s+state.facilities[k]},0);
  var cost=[
    ["Seguridad social y seguros",r2(weeklyWages()*.1)],
    ["Mantenimiento de instalaciones",r2(lv*[.025,.004,.001][div])],
    home?["Organización del partido",r2([.09,.015,.004][div])]:["Viaje y hotel",r2([.12,.02,.006][div])]
  ];
  if(sim.gu>sim.go)cost.push(["Primas por victoria",r2([.12,.02,.005][div])]);
  cost.forEach(function(c){if(c[1]>0)spend(c[1],c[0])});
  if(phys)state.squad.forEach(function(p){p.cond=clamp(p.cond+2.5*phys,28,100)});
  d.weeks++;if(under)d.capOk++;
  d.last={net:r2(state.budget-budget),costs:cost};
  if(missed)state.confidence=clamp(state.confidence-.3*missed,0,100);
  if(state.budget<0){
    state.confidence=clamp(state.confidence-2,0,100);
    paper("ECONOMÍA","Números rojos","La directiva exige vender o recortar gastos.");
  }
  var lr=state.lastResult;
  if(lr)paper("CRÓNICA",lr.home+" "+lr.hg+" - "+lr.ag+" "+lr.away,
    (sim.gu>sim.go?"Victoria":sim.gu<sim.go?"Derrota":"Empate")+". Balance económico de la jornada: "+fmtSigned(d.last.net)+".");
  ensure();checkMonth(d);save();
  return res;
});
wrap("startNextSeason",function(o,t,a){
  if(state.round<=38)return o.apply(t,a);
  ensure();
  var list=objList(),ok=list.filter(function(x){return x[1]}).length;
  prepareManagerSeason(computeSummary());
  var res=o.apply(t,a);
  var d=state.fm5,txt="Cumplidos "+ok+" de "+list.length+" objetivos.";
  if(ok>=4){var b=r2(ok*.8*F());earn(b,"Premio de la directiva");state.confidence=clamp(state.confidence+6,0,100);txt+=" Premio de "+fmtM2(b)+"."}
  else if(ok<=2){var c=r2(Math.max(0,state.budget)*.15);if(c)spend(c,"Recorte de la directiva");state.confidence=clamp(state.confidence-10,5,100);txt+=" Recorte de "+fmtM2(c)+"."}
  d.youth=0;d.capOk=0;d.weeks=0;d.fa={};d.obj=makeObjectives();
  paper("DIRECTIVA","Balance anual",txt);
  notify("news","Balance de la directiva",txt,{browser:false});
  save();renderAll();
  return res;
});

/* ---------- Interfaz ---------- */
/* Fondo claro, campo y camisetas (así no hace falta tocar index.html) */
var look=document.createElement("style");
look.textContent="\n/* ================= Mantener el tema oscuro original y mejorar el césped ================= */\n.pitch,.live-pitch{--grass:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='.22'/%3E%3C/svg%3E\")}\n.pitch{background:var(--grass),\n  radial-gradient(90% 60% at 50% 0,rgba(255,255,255,.14),transparent 70%),\n  radial-gradient(120% 90% at 50% 50%,transparent 60%,rgba(0,0,0,.25)),\n  repeating-linear-gradient(0deg,#2ea44f 0 40px,#25903f 40px 80px)}\n.live-pitch{background:var(--grass),\n  radial-gradient(90% 70% at 50% 0,rgba(255,255,255,.14),transparent 70%),\n  radial-gradient(120% 90% at 50% 50%,transparent 60%,rgba(0,0,0,.25)),\n  repeating-linear-gradient(90deg,#2ea44f 0 44px,#25903f 44px 88px)}\n/* Porterias con red */\n.pitch::after,.live-pitch::after{content:\"\";position:absolute;inset:0;pointer-events:none;\n  --red-h:repeating-linear-gradient(0deg,rgba(255,255,255,.55) 0 1px,transparent 1px 4px),\n          repeating-linear-gradient(90deg,rgba(255,255,255,.55) 0 1px,transparent 1px 4px)}\n.pitch::after{background:var(--red-h);\n  -webkit-mask:linear-gradient(#000 0 0) 50% 0/19% 9px no-repeat,linear-gradient(#000 0 0) 50% 100%/19% 9px no-repeat;\n  mask:linear-gradient(#000 0 0) 50% 0/19% 9px no-repeat,linear-gradient(#000 0 0) 50% 100%/19% 9px no-repeat}\n.live-pitch::after{background:var(--red-h);\n  -webkit-mask:linear-gradient(#000 0 0) 0 50%/9px 24% no-repeat,linear-gradient(#000 0 0) 100% 50%/9px 24% no-repeat;\n  mask:linear-gradient(#000 0 0) 0 50%/9px 24% no-repeat,linear-gradient(#000 0 0) 100% 50%/9px 24% no-repeat}\n/* Camisetas en la alineacion */\n.pin-circle{background:transparent;border:0;border-radius:0;box-shadow:none;width:44px;height:40px;isolation:isolate;\n  text-shadow:none;filter:drop-shadow(0 0 1.5px var(--pin-ring,#fff)) drop-shadow(0 5px 3px rgba(0,0,0,.45))}\n.pin-circle::before{content:\"\";position:absolute;inset:0;z-index:-1;background:var(--pin-bg,#0b1220);\n  clip-path:polygon(30% 0,40% 9%,60% 9%,70% 0,100% 18%,89% 42%,78% 36%,78% 100%,22% 100%,22% 36%,11% 42%,0 18%)}\n.pin.selected .pin-circle{background:transparent;box-shadow:none;filter:drop-shadow(0 0 3px var(--gold)) drop-shadow(0 0 3px var(--gold))}\n.pin.outpos .pin-circle{filter:drop-shadow(0 0 2px var(--orange)) drop-shadow(0 0 2px var(--orange))}\n.dot{box-shadow:0 7px 5px -1px rgba(0,0,0,.45),inset 0 -4px 6px rgba(0,0,0,.3)}\n\n.bottom-nav{background:rgba(30,49,76,.97)}\n/* Fondo claro con ambiente de estadio y tarjetas azul-gris */\n:root{color-scheme:light;--bg:#dceaf4;--surface:#f7fbff;--surface2:#edf5fb;--surface3:#e3edf6;--border:#b8cddd;--text:#142b43;--muted:#526b82;--faint:#71869a;--blue:#087db5;--blue-d:#e0f2fe;--green:#159447;--green-d:#e4f8eb;--gold:#805500}\nbody{background:linear-gradient(180deg,#c8dce9 0%,#d4e3eb 44%,#c4d9ce 100%),repeating-linear-gradient(90deg,rgba(255,255,255,.08) 0 70px,rgba(25,112,65,.04) 70px 140px)!important;color:#142a3d}\n.topbar{background:rgba(216,230,239,.97);border-bottom:2px solid #7899ae;box-shadow:0 2px 9px rgba(27,65,92,.10)}\n.card{background:linear-gradient(145deg,#e7eff4,#dce8ef);border-color:#9fb7c7;box-shadow:0 4px 12px rgba(34,75,105,.08)}\n.card-title{color:#183d58}.card-sub{color:#334f64}.btn-ghost{background:#d4e1e9;color:#102e45;border-color:#9db5c5}\nselect,input[type=search],input[type=text],.w-plan select{background:#e1ebf1;color:#102e45;border-color:#91aabc}\n.bottom-nav{background:rgba(220,232,240,.98);border:1px solid #91aabc;box-shadow:0 5px 16px rgba(25,62,88,.14)}\n.nav-btn{color:#29465b}.nav-btn.active{background:#c7e0ef;color:#075d88}\n.home-side .card,.home-main .card{color:#142a3d}\n.w-item{border-color:#b8cbd7}.w-item small{color:#3f596d}\n.w-day{background:#d2e0e9;border-color:#9fb7c7;color:#18384f}.w-day.done{background:#c8dfd0;color:#205437}.w-day.now{background:#168b49;color:#fff}\n.match-banner{box-shadow:0 7px 17px rgba(20,65,45,.14)}\n.score-pill{color:#f7fbff!important;background:rgba(8,24,39,.92)!important;border-color:#7899ae!important}\n.topbar .save-tag{color:#405a6e}.money-tag{color:#08633a;background:#d0eadb;border-color:#91c5a5}\n.p-name{color:#102a40}.p-meta{color:#304b60}.badge{font-weight:800}\n.home-grid{position:relative}\n@media(prefers-reduced-motion:no-preference){body{background-size:cover;background-attachment:fixed}}\n";
document.head.appendChild(look);
var tc=document.querySelector('meta[name="theme-color"]');if(tc)tc.content="#e8f3fa";

var css=document.createElement("style");
css.textContent=[
 ".w-datebar{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:4px 0 8px}",
 ".w-today{font-size:13px;font-weight:800;color:var(--blue);text-transform:capitalize;margin-top:3px}",
 ".w-decision{border:1px solid var(--border);border-radius:11px;padding:12px;margin:10px 0;background:var(--surface2)}",
 ".w-decision{background:linear-gradient(135deg,rgba(56,189,248,.17),rgba(14,165,233,.09));border-color:rgba(56,189,248,.38)}",
 ".w-choice{background:rgba(186,230,253,.12);border-color:rgba(56,189,248,.32)}",
 ".w-choice:not(:disabled):hover{background:rgba(56,189,248,.2);border-color:#38bdf8}",
 ".w-decision-head{display:flex;justify-content:space-between;align-items:center;gap:8px}",
 ".w-decision p{font-size:12px;color:var(--muted);margin:7px 0 10px}",
 ".w-choice-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:7px}",
 ".w-choice{display:flex;flex-direction:column;align-items:flex-start;text-align:left;gap:4px;white-space:normal;height:auto;min-height:44px}",
 ".w-choice small{font-size:10px;color:var(--muted)}",
 ".w-days{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;margin:10px 0}",
 ".w-day{text-align:center;padding:7px 2px;border-radius:9px;background:var(--surface3);font-size:11px;font-weight:800;border:1px solid var(--border)}",
 ".w-day.done{opacity:.55}.w-day.now{background:var(--green);color:#052e16;border-color:transparent}",
 ".match-day-card{padding:10px 0}",
 ".rivalry-strip{margin:8px auto 2px;padding:8px 11px;max-width:620px;text-align:center;border:1px solid rgba(208,151,45,.45);border-radius:10px;background:linear-gradient(90deg,rgba(117,77,0,.12),rgba(208,151,45,.2),rgba(117,77,0,.12));color:#8a5a00;font-weight:850;font-size:12px}",
 ".rivalry-feed{color:#f5d58b!important;font-weight:800;background:rgba(160,111,25,.16);border-left:3px solid #c99a3b;padding:8px 10px;border-radius:7px}",
 ".live-box{position:relative;overflow:hidden;background:linear-gradient(180deg,#0b2035 0,#102d45 30%,#0b2035 100%);border:1px solid #b68b3c!important;box-shadow:0 12px 32px rgba(0,0,0,.35),inset 0 0 45px rgba(120,170,205,.12)}",
 ".live-box{background:linear-gradient(180deg,#eaf4fb 0%,#dcebf5 100%)!important;color:#132b3e!important;border:2px solid #9db8c9!important;box-shadow:0 12px 30px rgba(24,56,78,.2)!important}",
 ".live-box .live-head{background:linear-gradient(100deg,#123b58,#1b5874)!important;color:#fff!important;padding:12px 15px!important;border:1px solid #d5b66b!important}",
 ".live-box .live-score{color:#fff!important;font-size:clamp(22px,3vw,30px)!important;text-shadow:0 2px 3px #071b2b}",
 ".live-box .live-min{background:#fff!important;color:#9b2424!important;border:2px solid #c34a4a!important;font-weight:950}",
 ".live-box .feed{background:#f8fbfd!important;color:#173248!important;border:1px solid #b8cbd7!important}",
 ".live-box .feed *{color:#173248!important}",
 ".live-box:before{background:repeating-linear-gradient(90deg,#dce8f0 0 22px,#c7d9e5 22px 44px)!important;color:#173248!important;border-bottom-color:#b68b3c!important}",
 ".live-box:after{color:#244b64!important;background:linear-gradient(90deg,transparent,rgba(40,93,125,.12),transparent)!important}",
 ".live-box .live-pitch{border:5px solid #d7e5ed!important;box-shadow:0 0 0 3px #b68b3c,0 8px 18px rgba(0,0,0,.2)!important}",
 ".squad-global-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}",
 ".social-club{margin:14px 0;padding:14px;border:1px solid #a9c2d2;border-radius:16px;background:linear-gradient(145deg,#edf5fa,#dceaf3);color:#18364b}",
 ".social-top{display:flex;align-items:center;justify-content:space-between;gap:8px}.social-kicker{font-size:10px;letter-spacing:1.6px;font-weight:900;color:#52758a}.social-top h3{margin:3px 0;font-size:17px}.social-live{font-size:10px;color:#28784e;font-weight:900}.social-intro{font-size:12px;color:#587386;margin:4px 0 12px}",
 ".social-post{display:flex;gap:10px;padding:10px 0;border-top:1px solid #c4d6e1}.social-avatar{width:36px;height:36px;flex:none;display:grid;place-items:center;border-radius:50%;background:#c9dce8}.social-body{min-width:0}.social-body b{font-size:12px}.social-body p{margin:3px 0;color:#25475c;font-size:13px}.social-body small{font-size:10px;color:#668296}.social-actions{display:flex;gap:7px;flex-wrap:wrap;margin-top:8px}",
 "@media(max-width:700px){.squad-global-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.social-actions .btn{flex:1;min-width:105px}}",
 ".live-box:before{content:'🏟  GRADA NORTE  ·  AFICIÓN LOCAL';display:block;text-align:center;padding:8px 10px;margin:-1px -1px 12px;background:repeating-linear-gradient(90deg,#172e46 0 22px,#203d59 22px 44px);color:#e8d7a8;font-size:10px;font-weight:900;letter-spacing:1.6px;border-bottom:3px solid #b68b3c}",
 ".live-box:after{content:'ILUMINACIÓN DEL ESTADIO  ✦  ✦  ✦';display:block;text-align:center;margin:10px -2px -2px;padding:8px;color:#d9e8f4;font-size:9px;letter-spacing:2px;background:linear-gradient(90deg,transparent,rgba(214,231,245,.14),transparent)}",
 ".live-pitch{box-shadow:0 0 0 5px #25394b,0 0 0 8px #b68b3c,0 10px 24px rgba(0,0,0,.42);background:repeating-linear-gradient(90deg,#187642 0 44px,#126238 44px 88px)!important}",
 ".live-head{padding:8px 10px;border-radius:10px;background:linear-gradient(90deg,rgba(255,255,255,.07),rgba(214,175,89,.12));border:1px solid rgba(214,175,89,.35)}",
 ".match-day-opponent{display:flex;justify-content:center;align-items:center;gap:12px;font-size:clamp(18px,3vw,26px);font-weight:900;padding:12px 4px;text-align:center}",
 ".match-day-opponent b{font-size:12px;color:var(--gold)}",
 ".badge-gold{color:#754d00!important;background:rgba(212,155,0,.18)!important;border:1px solid rgba(117,77,0,.22)}",
 ".match-day-opponent b{color:#754d00!important;text-shadow:none}",
 ".card [style*='color:var(--gold)']{color:#754d00!important}",
 ".card .card-title[style*='color:var(--gold)']{color:#754d00!important}",

 "#fm5-home-week{margin-bottom:12px}",
 ".topbar-action{white-space:nowrap}",
 ".topbar .conf-tag,.topbar .save-tag{display:none!important}",
 "@media(max-width:700px){.topbar{gap:6px;padding:7px 9px}.topbar-left{gap:6px;min-width:0;flex:1}.topbar-right{gap:4px;flex-wrap:wrap;justify-content:flex-end;max-width:62%}.topbar-action{min-height:38px!important;padding:7px 8px!important}.money-tag{font-size:11px;padding:5px 7px}.container{padding-left:9px;padding-right:9px}.home-grid{display:flex;flex-direction:column;gap:10px}.home-main,.home-center,.home-side{width:100%;min-width:0}.card{padding:12px;border-radius:13px}.btn{min-height:42px}.controls-row,.w-choice-grid{display:grid!important;grid-template-columns:1fr!important}.w-row{display:grid;grid-template-columns:1fr 1fr}.match-banner,.live-box{width:100%;min-width:0}.live-pitch{min-height:250px}.squad-global-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.paper-modal{width:calc(100vw - 16px)!important;max-width:none!important}.bottom-nav{padding-bottom:env(safe-area-inset-bottom)}}",
 "@media(max-width:420px){.topbar-right{max-width:58%}.topbar-team{max-width:130px}.topbar-action span{display:none}.money-tag{max-width:78px;overflow:hidden}.w-days{gap:3px}.w-day{font-size:10px;padding:7px 1px}}",
 ".w-row{display:flex;gap:8px;flex-wrap:wrap}.w-row .btn{flex:1;margin:0;min-width:120px}",
 ".w-item{border-top:1px solid var(--border);padding:9px 0;font-size:13px}",
 ".w-item small{color:var(--muted);display:block}",
 ".w-item .btn{margin:6px 6px 0 0;width:auto;font-size:12px;padding:8px 10px}",
 ".paper-shell{font-family:Georgia,serif;color:#172033;background:#f4f0e5;padding:14px;border-radius:12px;max-height:75vh;overflow:auto}",
 ".paper-cover{background:linear-gradient(135deg,#102b49,#1d4566);color:#fff;padding:22px;border-radius:9px;margin-bottom:16px;border-bottom:5px solid #d5ad53}",
 ".paper-masthead{font-size:clamp(28px,6vw,42px);font-weight:900;letter-spacing:2px;text-align:center;border-bottom:2px solid #d5ad53;padding-bottom:9px}",
 ".paper-edition{text-align:center;font:700 10px Arial,sans-serif;letter-spacing:1.4px;margin:9px 0 20px;color:#dce7f1}",
 ".paper-cover-tag,.paper-tag{font:800 10px Arial,sans-serif;letter-spacing:1px;color:#9b6b16}",
 ".paper-cover h3{font-size:clamp(23px,4vw,32px);line-height:1.08;margin:8px 0}",
 ".paper-cover p{color:#e4edf5;font-size:14px;line-height:1.5;margin:0}",
 ".paper-section-title{font:bold 18px Georgia,serif;border-bottom:2px solid #172033;padding:9px 0 6px;margin:18px 0 8px}",
 ".paper-story{padding:10px 0;border-bottom:1px solid #d5d0c4}",
 ".paper-photo{display:block;width:100%;height:clamp(125px,22vw,220px);object-fit:cover;border-radius:8px;margin:9px 0 10px;background:#d9e2e8}.paper-cover .paper-photo{height:clamp(150px,25vw,260px);margin:13px 0 12px;border:1px solid rgba(255,255,255,.22)}.paper-lead .paper-photo{height:clamp(170px,27vw,280px)}",
 ".paper-story h4{font:bold 18px Georgia,serif;margin:4px 0;color:#172033}",
 ".paper-story p,.paper-columns p{font:13px/1.5 Arial,sans-serif;color:#3b4655;margin:4px 0}",
 ".paper-lead h4{font-size:23px}",
 ".paper-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}",
 ".paper-issue{background:#fffdf6;padding:13px;border:1px solid #d8d1c2;border-radius:8px;margin:12px 0}",
 ".paper-issue h3{font:bold 19px Georgia,serif;margin:5px 0 10px;color:#172033}",
 ".paper-kicker{font:800 10px Arial,sans-serif;letter-spacing:1.4px;color:#9b6b16}",
 ".paper-columns{columns:2;column-gap:20px}",
 ".paper-brief{font:13px/1.5 Arial,sans-serif;color:#354052;padding:7px 0;border-bottom:1px solid #d5d0c4}",
 ".paper-muted{font:13px/1.5 Arial,sans-serif;color:#64748b}",
 ".paper-content-grid{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(260px,.85fr);gap:16px;align-items:start}.paper-press-col,.paper-social-col{min-width:0}.paper-social-col{position:sticky;top:0}.paper-social-col .social-club{margin:0}",
 "@media(max-width:700px){.paper-content-grid{grid-template-columns:1fr;gap:12px}.paper-social-col{position:static}.paper-social-col .social-club{margin:0}}",
 "@media(max-width:520px){.paper-shell{padding:9px}.paper-grid{grid-template-columns:1fr}.paper-columns{columns:1}}",
 ".w-plan{display:grid;grid-template-columns:84px 1fr;gap:8px;align-items:center;margin:7px 0}",
 ".w-plan select{width:100%;padding:9px;background:var(--surface3);border:1px solid var(--border)}",
 "#fm5-week,#fm5-obj,#fm5-eco,#fm5-stats{margin-bottom:12px;margin-top:12px}",
 "#fm-diario{position:fixed;left:0;right:0;z-index:55;height:36px;display:flex;align-items:center;gap:8px;padding:0 10px;background:#f4efdc;color:#1c1917;border:0;border-top:2px solid #111;width:100%;font:700 12.5px Georgia,serif;text-align:left}",
 "#fm-diario b{flex:none;background:#111;color:#fff;padding:2px 7px;font-size:11px}",
 "#fm-diario .t{flex:1;overflow:hidden;white-space:nowrap}#fm-diario .t span{display:inline-block;padding-left:100%;animation:fmd 45s linear infinite}",
 "@keyframes fmd{to{transform:translateX(-100%)}}",
 "@media(prefers-reduced-motion:reduce){#fm-diario .t span{animation:none;padding-left:0}}",
 "body.live-on #fm-diario{display:none}",
 "#event-box{display:none!important}",
 ".finance-visual-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:12px 0 5px}.finance-visual-head strong{display:block;font-size:14px}.finance-visual-head small{display:block;color:var(--muted);font-size:11px;margin-top:3px}.finance-visual-head>b{font-size:20px;font-variant-numeric:tabular-nums}.finance-svg-wrap{border:1px solid var(--border);border-radius:13px;padding:8px 10px 5px;background:linear-gradient(180deg,rgba(14,165,233,.06),transparent)}.finance-svg-wrap svg{display:block;width:100%;height:auto;overflow:visible}.finance-svg-labels{display:flex;justify-content:space-between;font-size:10px;color:var(--muted);padding:0 2px 3px}.finance-mini-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin-top:10px}.finance-mini-grid>div{min-width:0;padding:9px;border-radius:10px;background:var(--surface2);border:1px solid var(--border)}.finance-mini-grid span{display:block;font-size:10px;color:var(--muted);margin-bottom:4px}.finance-mini-grid b{font-size:12px;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}.match-rating{font-weight:750;color:var(--blue)}.match-rating strong{font-size:13px;color:var(--text)}.season-competition{background:rgba(14,165,233,.09);border-color:rgba(14,165,233,.35)}.competition-week{background:rgba(14,165,233,.08);border-left:3px solid #38bdf8;padding-left:10px;border-radius:7px}" ,
 "@media(max-width:700px){.paper-modal{height:calc(100dvh - 12px)!important;max-height:calc(100dvh - 12px)!important;width:calc(100vw - 12px)!important;margin:6px auto!important;border-radius:16px!important;display:flex;flex-direction:column;overflow:hidden!important}.paper-modal .paper-shell{max-height:none!important;height:100%;overflow-y:auto!important;overscroll-behavior:contain;padding:10px 10px calc(18px + env(safe-area-inset-bottom))!important;border-radius:16px!important}.paper-modal .paper-cover{padding:15px 12px;margin-bottom:10px}.paper-modal .paper-masthead{font-size:27px;letter-spacing:1.4px}.paper-modal .paper-edition{font-size:9px;line-height:1.4;margin:8px 0 12px}.paper-modal .paper-cover h3{font-size:22px;overflow-wrap:anywhere}.paper-modal .paper-content-grid{display:flex;flex-direction:column;gap:10px}.paper-modal .paper-press-col,.paper-modal .paper-social-col{width:100%;min-width:0}.paper-modal .paper-social-col{position:static}.paper-modal .paper-story h4{font-size:17px;line-height:1.25;overflow-wrap:anywhere}.paper-modal .paper-story p{font-size:13px;line-height:1.55}.paper-modal .paper-grid{grid-template-columns:1fr}.paper-modal .paper-columns{columns:1}.paper-modal .btn-row{display:grid;grid-template-columns:1fr;gap:7px}.paper-modal .btn-row .btn{width:100%;margin:0;min-height:44px}.paper-modal .social-club{width:100%;min-width:0}.finance-mini-grid{grid-template-columns:1fr}.finance-mini-grid>div{display:flex;justify-content:space-between;align-items:center;gap:8px}.finance-mini-grid span{margin:0}.finance-mini-grid b{text-align:right}.finance-visual-head>b{font-size:17px}.finance-svg-wrap{padding:6px}}",
 "@media(max-width:380px){.paper-modal .paper-shell{padding-left:8px!important;padding-right:8px!important}.paper-modal .paper-masthead{font-size:23px}.paper-modal .paper-cover h3{font-size:20px}.finance-mini-grid b{font-size:11px}}",
 " .container{padding-bottom:46px}"
].join("");
document.head.appendChild(css);

function card(id,parent,before){
  var el=document.getElementById(id);
  if(!el){el=document.createElement("div");el.id=id;el.className="card";parent.insertBefore(el,before||null)}
  return el;
}
function rivalryInfo(a,b){
  var pairs=[
    ["Real Madrid","Atlético de Madrid","Derbi madrileño"],["Real Madrid","FC Barcelona","El Clásico"],
    ["FC Barcelona","Espanyol","Derbi barcelonés"],["Sevilla","Real Betis","El Gran Derbi"],
    ["Valencia","Levante","Derbi valenciano"],["Athletic Club","Real Sociedad","Derbi vasco"],
    ["Celta","Deportivo","Derbi gallego"],["Liverpool","Everton","Derbi de Merseyside"],
    ["Manchester United","Manchester City","Derbi de Manchester"],["Arsenal","Tottenham","Derbi del norte de Londres"],
    ["Inter","AC Milan","Derbi della Madonnina"],["Roma","Lazio","Derbi della Capitale"],
    ["Bayern Múnich","Borussia Dortmund","Der Klassiker"],["PSG","Olympique de Marsella","Le Classique"]
  ];
  function norm(v){return String(v||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]/g,"")}
  var x=norm(a),y=norm(b);
  for(var i=0;i<pairs.length;i++){var p=pairs[i],u=norm(p[0]),v=norm(p[1]);if((x===u&&y===v)||(x===v&&y===u))return p[2]}
  return "";
}
function ensureTopActions(){
  var bar=document.querySelector(".topbar-right");
  if(!bar||document.getElementById("fm-top-day"))return;
  var day=document.createElement("button");day.id="fm-top-day";day.type="button";day.className="btn btn-primary btn-sm topbar-action";day.innerHTML="⏭ <span>Avanzar día</span>";day.title="Avanzar un día";day.dataset.w="day";
  var match=document.createElement("button");match.id="fm-top-match";match.type="button";match.className="btn btn-blue btn-sm topbar-action";match.innerHTML="⚽ <span>Ir al partido</span>";match.title="Avanzar hasta el próximo partido";match.dataset.w="match";
  var saveButton=bar.querySelector("button");bar.insertBefore(match,saveButton||bar.firstChild);bar.insertBefore(day,match);
}
function renderWeek(d){
  ensureTopActions();
  var banner=document.getElementById("match-banner"),liveBox=document.getElementById("live-box");
  var playControls=document.getElementById("play-controls");
  if(banner&&liveBox&&banner.parentNode===liveBox.parentNode&&liveBox.previousElementSibling!==banner)banner.after(liveBox);
  var crowd=document.getElementById("live-attendance");
  if(crowd){
    var fans=state.club||{},attendance=Math.round(14000+num(fans.fansSat||50)*320+num(fans.reputation||50)*210);
    attendance=Math.max(8500,Math.min(76000,attendance));
    crowd.innerHTML="👥 "+attendance.toLocaleString("es-ES")+" espectadores · "+(fans.fansSat>=75?"Gradas entregadas":fans.fansSat>=45?"Buen ambiente":"La afición espera una reacción");
  }
  var homeMain=document.querySelector("#pane-inicio .home-main");
  var eventBox=document.getElementById("event-box");
  var lastBox=document.getElementById("last-result-box");
  var dayName=DIAS[Math.min(d.day,MATCH)];
  var todayLabel=dateLabel(d);
  var isMatch=d.day===MATCH||state.round>38;
  var fixture=state.round<=38?userFixture():null;
  var training=d.day<MATCH?SES[d.plan[d.day]]:null;
  var h='<div class="w-datebar"><div><div class="card-title">Calendario de la semana · Jornada '+Math.min(state.round,38)+'</div><div class="w-today">📅 '+todayLabel+'</div></div><span class="badge badge-blue">Día '+Math.min(d.day+1,6)+' / 6</span></div>'+
    '<div class="w-days">'+DIAS.map(function(n,i){return '<div class="w-day'+(i<d.day?" done":i===d.day?" now":"")+'">'+(i===MATCH?"⚽ ":"")+n.slice(0,3)+'</div>'}).join("")+'</div>';
  if(!isMatch){
    var nextName=DIAS[Math.min(d.day+1,MATCH)];
    h+='<div class="w-item"><b>Hoy: '+dayName+'</b> · '+training.n+'<small>'+training.d+'</small></div>'+
      '<div class="w-row"><button class="btn btn-primary" data-w="day">⏭ Avanzar al '+nextName+'</button><button class="btn btn-blue" data-w="match">⚽ Ir al partido</button></div>'+
      '<div class="w-item"><small>Próximo partido: '+esc(fixture?(fixture.h===state.userTeam?fixture.a:fixture.h):"Pendiente")+' · Sábado</small></div>';
  }else if(state.round<=38&&fixture){
    h+='<div class="match-day-card"><div class="card-title">⚽ Día de partido</div><div class="match-day-opponent">'+esc(fixture.h)+' <b>VS</b> '+esc(fixture.a)+'</div>'+
      '<div class="card-sub">'+(fixture.h===state.userTeam?"Jugamos en casa":"Jugamos fuera")+' · '+esc(divisionLabel())+' · Jornada '+state.round+'</div>'+
      (rivalryInfo(fixture.h,fixture.a)?'<div class="rivalry-strip">🔥 '+esc(rivalryInfo(fixture.h,fixture.a))+' · Partido de máxima rivalidad. La afición espera una respuesta.</div>':'')+
      '<div class="w-item"><small>El acceso para jugar o simular el encuentro aparece junto al marcador, en la parte superior.</small></div></div>';
  }else h+='<div class="w-item"><b>Temporada finalizada</b><small>Consulta el resumen para preparar el próximo curso.</small></div>';
  var pending=d.dec.filter(function(x){return !x.done&&DEC[x.i]}).map(function(x){return DEC[x.i][0]});
  if(pending.length)h+='<div class="w-item"><b>📌 Eventos pendientes</b><small>'+pending.slice(0,3).map(esc).join(" · ")+'</small></div>';
  [["Copa",state.cup,"cup"],[state.euroComp||"Europa",state.euro,"euro"]].forEach(function(entry){
    var comp=entry[1],kind=entry[2];
    if(!comp||!comp.alive||comp.champion)return;
    var stages=kind==="cup"?CUP_STAGES:EURO_STAGES,stage=stages[comp.stage];
    var detail=(stage?"Jornada "+stage.unlock+" · "+roundDate(stage.unlock)+" · "+stage.name:"")+
      (comp.draw?" · "+comp.draw.opponent.name+" · "+(comp.draw.home?"En casa":"Fuera"):" · sorteo pendiente");
    h+='<div class="w-item competition-week"><b>🏆 '+esc(entry[0])+'</b><small>'+esc(detail)+'</small>'+
      (!comp.draw?'<button class="btn btn-ghost btn-sm" style="margin-top:7px" onclick="drawKnockout(\''+kind+'\')">Realizar sorteo</button>':'')+'</div>';
  });
  if(d.log.length)h+='<div class="w-item"><small>Último evento: '+esc(String(d.log[d.log.length-1]))+'</small></div>';
  homeMain=homeMain||document.querySelector("#pane-inicio");
  if(!homeMain)return;
  var week=card("fm5-week",homeMain,eventBox?eventBox.nextElementSibling:lastBox);
  var banner=document.getElementById("match-banner");
  var anchor=banner&&banner.parentNode===homeMain?banner.nextElementSibling:homeMain.firstChild;
  if(anchor===week)anchor=week.nextElementSibling;
  homeMain.insertBefore(week,anchor||null);
  week.innerHTML=h;
  var decisions=card("fm5-decisions",homeMain,week.nextElementSibling);
  homeMain.insertBefore(decisions,week.nextElementSibling);
  decisions.innerHTML='<div class="card-title">Decisiones de la semana</div><p class="card-sub">Una única sección reúne las situaciones del vestuario, el club y la directiva. Cada semana puedes resolver hasta tres asuntos.</p>'+
    d.dec.map(function(x,i){
      var ev=DEC[x.i];if(!ev)return "";
      return '<div class="w-decision"><div class="w-decision-head"><b>'+esc(ev[0])+'</b><span class="badge '+(x.done?"badge-ok":"badge-blue")+'">'+(x.done?"Resuelta":"Pendiente")+'</span></div><p>'+esc(ev[1])+'</p>'+
        '<div class="w-choice-grid">'+ev.slice(2).map(function(op,j){
          return '<button class="btn btn-ghost w-choice" data-dec="'+i+'" data-op="'+j+'" '+(x.done?"disabled":"")+'><strong>'+esc(op[0])+'</strong>'+(effectText(op[1])?'<small>'+esc(effectText(op[1]))+'</small>':"")+'</button>';
        }).join("")+'</div></div>';
    }).join("");
  var objectives=card("fm5-obj",homeMain,lastBox);
  homeMain.insertBefore(objectives,lastBox);
  objectives.innerHTML='<div class="card-title">Objetivos anuales de la directiva</div>'+objList().map(function(x){
    return '<div class="w-item">'+(x[1]?"✅ ":"⏳ ")+esc(x[0])+'<small>'+esc(x[2])+'</small></div>'}).join("");
  var economy=card("fm5-eco",homeMain,lastBox);
  homeMain.insertBefore(economy,lastBox);
  economy.innerHTML='<div class="card-title">Economía semanal</div>'+
    '<div class="w-item">Sueldos: <b>'+fmtM2(totalWages())+'</b> · límite recomendado '+fmtM2(wageCap())+'</div>'+
    (d.last?'<div class="w-item">Balance de la última jornada: <b>'+fmtSigned(num(d.last.net))+'</b><small>Gastos de funcionamiento: '+
      (d.last.costs||[]).map(function(c){return esc(String(c[0]))+" "+fmtM2(num(c[1]))}).join(" · ")+'</small></div>':
      '<div class="w-item"><small>El desglose aparece tras el primer partido.</small></div>');
  var advanceBtn=document.getElementById("btn-advance-day");
  var topDay=document.getElementById("fm-top-day");
  var topMatch=document.getElementById("fm-top-match");
  var playBtn=document.getElementById("btn-play"),simBtn=document.getElementById("btn-sim");
  var matchDay=isMatch&&state.round<=38;
  /* En jornada de partido se oculta el calendario y se suben las acciones al marcador. */
  week.style.display=matchDay?"none":"";
  if(topDay)topDay.style.display=matchDay?"none":"";
  if(topMatch)topMatch.style.display=matchDay?"none":"";
  if(advanceBtn)advanceBtn.style.display="none";
  if(playBtn)playBtn.style.display=matchDay?"":"none";
  if(simBtn)simBtn.style.display=matchDay?"":"none";
  if(playControls){
    playControls.style.display=matchDay?"":"none";
    if(matchDay&&banner&&banner.parentNode===homeMain){
      homeMain.insertBefore(playControls,banner.nextSibling);
      if(liveBox&&liveBox.parentNode===homeMain)homeMain.insertBefore(liveBox,playControls.nextSibling);
    }
  }
}
function renderTraining(d){
  var btn=document.querySelector("[data-train]");if(!btn)return;
  var old=btn.closest(".card");old.style.display="none";
  var el=card("fm5-train",old.parentNode,old);
  var opts=function(sel,obj){return Object.keys(obj).map(function(k){return '<option value="'+k+'"'+(k===sel?" selected":"")+'>'+obj[k].n+'</option>'}).join("")};
  var h='<div class="card-title">Plan de entrenamiento semanal</div>';
  d.plan.forEach(function(k,i){
    h+='<div class="w-plan"><b>'+DIAS[i]+(i<d.day?" ✓":"")+'</b><select data-plan="'+i+'"'+(i<d.day?" disabled":"")+' aria-label="Sesión del '+DIAS[i]+'">'+opts(k,SES)+'</select></div>';
  });
  h+='<div class="w-plan"><b>Intensidad</b><select data-int aria-label="Intensidad">'+opts(d.int,INT)+'</select></div>'+
    '<div class="w-item"><small>La intensidad alta mejora más, pero cansa y lesiona, sobre todo por debajo del 70 % de condición.</small></div>'+
    '<details class="w-item"><summary><b>Qué hace cada sesión</b></summary>'+
    Object.keys(SES).map(function(k){return '<div class="w-item"><b>'+SES[k].n+'</b><small>'+SES[k].d+'</small></div>'}).join("")+'</details>'+
    (d.log.length?'<div class="card-title" style="margin-top:12px">Informe de la semana</div>'+d.log.map(function(l){return '<div class="w-item">'+esc(String(l))+'</div>'}).join(""):"");
  el.innerHTML=h;
}
function renderTicker(){
  var bar=document.getElementById("fm-diario");
  if(bar)bar.remove();
}
function renderInternationalScout(){
  var el=document.getElementById("international-scout");
  if(!el||!state)return;
  var countries=Object.keys(NATIONAL_NAMES||{}).filter(function(c){return c!=="España"&&c!=="Inglaterra"});
  var d=ensure(),cost=[.25,.09,.035][(state.division||1)-1];
  var nowWeek=state.year*40+state.round,readyWeek=(d.scoutLastWeek||0)+3;
  var cooldown=!!d.scoutLastWeek&&nowWeek<readyWeek;
  el.innerHTML='<div class="card-title">🌍 Ojeadores internacionales</div>'+
    '<p class="card-sub">Envía un ojeador a otro país para descubrir un juvenil de esa nacionalidad. Cada misión cuesta '+fmtM2(cost)+' y requiere tres jornadas entre viajes.</p>'+
    '<div class="controls-row"><label class="field">País de búsqueda<select id="international-scout-country">'+countries.map(function(c){return '<option value="'+esc(c)+'">'+esc(c)+'</option>'}).join("")+'</select></label>'+
    '<button class="btn btn-blue" style="align-self:end" onclick="FM_Amp.scoutInternational()" '+(state.academy.length>=8||cooldown||state.budget<cost?'disabled':'')+'>Enviar ojeador · '+fmtM2(cost)+'</button></div>'+
    '<p class="card-sub" style="margin-top:8px">'+(state.academy.length>=8?'La cantera está llena. Promociona o libera una plaza.':cooldown?'El ojeador está de viaje. Disponible desde la jornada '+(readyWeek%40)+' de la temporada '+Math.floor(readyWeek/40)+'.':'Los jugadores descubiertos se incorporan directamente a tu cantera con nombre y bandera de su país.')+'</p>';
}
function scoutInternational(){
  if(!state||live)return;
  var d=ensure(),sel=document.getElementById("international-scout-country");
  var country=sel&&sel.value;
  if(!country||!NATIONAL_NAMES[country]){toast("Selecciona un país para la búsqueda.");return}
  if(state.academy.length>=8){toast("La cantera está llena. Libera una plaza primero.");return}
  var nowWeek=state.year*40+state.round,readyWeek=(d.scoutLastWeek||0)+3;
  if(d.scoutLastWeek&&nowWeek<readyWeek){toast("El ojeador sigue de viaje. Vuelve en la jornada "+(readyWeek%40)+" de la temporada "+Math.floor(readyWeek/40)+".");return}
  var cost=[.25,.09,.035][(state.division||1)-1];
  if(state.budget<cost){toast("No hay presupuesto suficiente para enviar al ojeador.");return}
  spend(cost,"Ojeador internacional · "+country);
  var youth=addYouth(true);
  var pool=NATIONAL_NAMES[country],used=new Set(state.squad.concat(state.academy).filter(function(p){return p.id!==youth.id}).map(function(p){return p.name}));
  var name="",tries=0;
  do{name=pick(pool.first)+" "+pick(pool.last);tries++}while(used.has(name)&&tries<40);
  youth.name=name;youth.nacionalidad=country;youth.canterano=true;
  d.scoutLastWeek=nowWeek;
  paper("CANTERA INTERNACIONAL","Nuevo talento descubierto en "+country,name+" · "+youth.age+" años · "+youth.pos+" · potencial "+youth.pot+".");
  if(typeof notify==="function")notify("news","Ojeador internacional",name+" ("+country+") se incorpora a la cantera.",{browser:false});
  save();renderAll();toast("🌍 "+name+" descubierto en "+country+" y añadido a la cantera.");
}
function renderSquadGlobalStats(){
  var host=document.getElementById("plantilla-campo");if(!host)return;
  var box=document.getElementById("squad-global-stats");
  if(!box){box=document.createElement("section");box.id="squad-global-stats";box.className="card";host.appendChild(box);}
  var ps=state.squad||[],avg=ps.length?ps.reduce(function(n,p){return n+num(p.ovr)},0)/ps.length:0;
  var cond=ps.length?ps.reduce(function(n,p){return n+num(p.cond)},0)/ps.length:0;
  var morale=ps.length?ps.reduce(function(n,p){return n+num(p.moral)},0)/ps.length:0;
  var goals=ps.reduce(function(n,p){return n+num(p.goles)},0),assists=ps.reduce(function(n,p){return n+num(p.asist)},0);
  var injured=ps.filter(function(p){return num(p.inj)>0}).length,young=ps.filter(function(p){return num(p.edad)>0&&num(p.edad)<=21}).length;
  box.innerHTML='<div class="card-title">📊 Estadísticas globales de la plantilla</div><div class="squad-global-grid">'+
    [['Jugadores',ps.length],['Valoración media',avg.toFixed(1)],['Condición media',Math.round(cond)+'%'],['Moral media',Math.round(morale)+'/100'],['Goles',goals],['Asistencias',assists],['Lesionados',injured],['Sub-22',young]].map(function(x){return '<div class="stat-tile"><b>'+x[1]+'</b><span>'+x[0]+'</span></div>'}).join('')+'</div>';
}
function socialFeedHTML(d){
  d.social=d.social||{likes:0,comments:0,shares:0};
  var round=Math.min(38,state.round||1),club=state.userTeam,wins=state.wins||0,losses=state.losses||0;
  var comments=[['📣 Peña '+club,'¡Vamos equipo! Esta temporada hay que luchar hasta el final.'],['💬 Aficionado veterano',wins>losses?'Se nota el trabajo del míster. El equipo compite mucho mejor.':'Hay que reaccionar, todavía queda temporada.'],['🎙️ Radio local','La afición debate el rendimiento de la plantilla y las decisiones del entrenador.'],['🧣 Fondo de animación','El próximo partido es una final para nosotros. ¡Que se note en la grada!']];
  return '<section class="social-club"><div class="social-top"><div><div class="social-kicker">REDES DEL CLUB</div><h3>📱 '+esc(club)+' · Comunidad</h3></div><span class="social-live">● EN DIRECTO</span></div><p class="social-intro">La conversación de la afición durante la temporada · Jornada '+round+'</p>'+
    comments.map(function(c,i){return '<article class="social-post"><div class="social-avatar">'+['🏟️','🧣','🎙️','💙'][i]+'</div><div class="social-body"><b>'+esc(c[0])+'</b><p>'+esc(c[1])+'</p><small>Hace '+(i+1)+' h · Jornada '+round+'</small></div></article>'}).join('')+
    '<div class="social-actions"><button class="btn btn-ghost btn-sm" onclick="FM_Amp.reactSocial(\'likes\')">❤️ Me gusta · '+d.social.likes+'</button><button class="btn btn-ghost btn-sm" onclick="FM_Amp.reactSocial(\'comments\')">💬 Comentar · '+d.social.comments+'</button><button class="btn btn-ghost btn-sm" onclick="FM_Amp.reactSocial(\'shares\')">🔁 Compartir · '+d.social.shares+'</button></div></section>';
}
function reactSocial(kind){
  var d=ensure();d.social=d.social||{likes:0,comments:0,shares:0};
  if(!['likes','comments','shares'].includes(kind))return;
  d.social[kind]=num(d.social[kind])+1;save();openPaper();
  toast(kind==='likes'?'Has reaccionado a la publicación del club.':kind==='comments'?'Has participado en la conversación.':'Has compartido la publicación.');
}

function paperImage(n){
 var text=(String(n&&n.tag||"")+" "+String(n&&n.title||"")+" "+String(n&&n.body||"")).toLowerCase();
 var groups=[
 {keys:["cantera","juvenil","promesa","academia"],alt:"Cantera y fútbol base",urls:["https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=1000&q=82","https://images.unsplash.com/photo-1526232761682-d26e03ac148e?auto=format&fit=crop&w=1000&q=82","https://images.unsplash.com/photo-1518604666860-9ed391f76460?auto=format&fit=crop&w=1000&q=82","https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?auto=format&fit=crop&w=1000&q=82"]},
 {keys:["campe","título","ascenso","copa","final","trofeo","europa"],alt:"Celebración y competición",urls:["https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=1000&q=82","https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=1000&q=82","https://images.unsplash.com/photo-1517927033932-b3d18e61fb3a?auto=format&fit=crop&w=1000&q=82","https://images.unsplash.com/photo-1521412644187-c49fa049e84d?auto=format&fit=crop&w=1000&q=82"]},
 {keys:["fichaj","mercado","contrato","jugador","entrenador"],alt:"Mercado y fútbol profesional",urls:["https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1000&q=82","https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=1000&q=82","https://images.unsplash.com/photo-1517927033932-b3d18e61fb3a?auto=format&fit=crop&w=1000&q=82","https://images.unsplash.com/photo-1521412644187-c49fa049e84d?auto=format&fit=crop&w=1000&q=82"]},
 {keys:["lesión","lesion","médic","medic","recuper"],alt:"Preparación y recuperación física",urls:["https://images.unsplash.com/photo-1518604666860-9ed391f76460?auto=format&fit=crop&w=1000&q=82","https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=1000&q=82","https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1000&q=82","https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?auto=format&fit=crop&w=1000&q=82"]},
 {keys:["afición","aficion","grada","socios","club"],alt:"Afición y ambiente de estadio",urls:["https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=1000&q=82","https://images.unsplash.com/photo-1526232761682-d26e03ac148e?auto=format&fit=crop&w=1000&q=82","https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=1000&q=82","https://images.unsplash.com/photo-1517927033932-b3d18e61fb3a?auto=format&fit=crop&w=1000&q=82"]},
 {keys:["finanz","presupuesto","patrocin","ingreso"],alt:"Actividad deportiva y patrocinio",urls:["https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1000&q=82","https://images.unsplash.com/photo-1521412644187-c49fa049e84d?auto=format&fit=crop&w=1000&q=82","https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=1000&q=82","https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1000&q=82"]},
 {keys:["partido","jornada","victoria","derrota","empate","gol","liga"],alt:"Partido de fútbol",urls:["https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1000&q=82","https://images.unsplash.com/photo-1521412644187-c49fa049e84d?auto=format&fit=crop&w=1000&q=82","https://images.unsplash.com/photo-1517927033932-b3d18e61fb3a?auto=format&fit=crop&w=1000&q=82","https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?auto=format&fit=crop&w=1000&q=82"]},
 {keys:["entrenamiento","táctica","tactica"],alt:"Entrenamiento y táctica",urls:["https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=1000&q=82","https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1000&q=82","https://images.unsplash.com/photo-1526232761682-d26e03ac148e?auto=format&fit=crop&w=1000&q=82","https://images.unsplash.com/photo-1521412644187-c49fa049e84d?auto=format&fit=crop&w=1000&q=82"]}
 ];
 var seed=String(n&&n.title||"")+String(n&&n.body||"")+String(n&&n.round||"")+String(n&&n.tag||""),hash=0;
 for(var i=0;i<seed.length;i++)hash=(hash*31+seed.charCodeAt(i))>>>0;
 var chosen=groups.find(function(g){return g.keys.some(function(k){return text.indexOf(k)>=0})});
 if(!chosen)chosen=groups[hash%groups.length];
 return '<img class="paper-photo" src="'+chosen.urls[hash%chosen.urls.length]+'" alt="'+chosen.alt+'" loading="lazy">';
}
function openPaper(){
  var d=ensure();
  d.paperSeen=d.paperSeq||0;save();
  var latest=(d.news||[]).filter(function(n){return !n.year||num(n.year)===state.year});
  var lead=latest[0];
  var reports=(d.weekly||[]).map(function(w){
    var heads=(w.news||[]).slice(0,4).map(function(n){
      return '<article class="paper-story"><span class="paper-tag">'+esc(String(n.tag||"CLUB"))+'</span>'+paperImage(n)+'<h4>'+esc(String(n.title||"Noticia"))+'</h4><p>'+esc(String(n.body||""))+'</p></article>';
    }).join("");
    return '<section class="paper-issue"><div class="paper-kicker">BANQUILLO · EDICIÓN SEMANAL</div><h3>Jornada '+w.round+' · Temporada '+w.year+'/'+String((w.year||state.year)+1).slice(-2)+'</h3>'+
      '<div class="paper-columns">'+(w.log||[]).map(function(l){return '<p>• '+esc(String(l))+'</p>'}).join("")+'</div>'+
      (heads?'<div class="paper-grid">'+heads+'</div>':'<p class="paper-muted">Semana sin titulares destacados.</p>')+'</section>';
  }).join("");
  var headlines=latest.slice(0,8).map(function(n,i){
    var index=d.news.indexOf(n);
    return '<article class="paper-story '+(i===0?'paper-lead':'')+'"><span class="paper-tag">'+esc(String(n.tag||"CLUB"))+'</span>'+paperImage(n)+'<h4>'+esc(String(n.title||"Noticia"))+'</h4><p>'+esc(String(n.body||""))+'</p><button class="btn btn-ghost btn-sm" onclick="FM_Amp.deletePaper('+index+')">Borrar mensaje</button></article>';
  }).join("");
  var clubNews=(state.news||[]).slice(0,5).map(function(n){
    var title=typeof n==="string"?n:(n.text||n.title||"Novedades del club");
    return '<div class="paper-brief">📰 '+esc(String(title))+'</div>';
  }).join("");
  var hero=lead?'<div class="paper-cover"><div class="paper-masthead">EL BANQUILLO</div><div class="paper-edition">DIARIO DEPORTIVO · '+esc(state.userTeam)+' · '+esc(seasonLabel())+'</div>'+paperImage(lead)+'<div class="paper-cover-tag">'+esc(String(lead.tag||"ÚLTIMA HORA"))+'</div><h3>'+esc(String(lead.title||"La actualidad del club"))+'</h3><p>'+esc(String(lead.body||"Toda la actualidad del equipo."))+'</p></div>'
    :'<div class="paper-cover"><div class="paper-masthead">EL BANQUILLO</div><div class="paper-edition">DIARIO DEPORTIVO · '+esc(state.userTeam)+' · '+esc(seasonLabel())+'</div><h3>Una nueva semana en el club</h3><p>Los titulares, resultados y movimientos del equipo aparecerán aquí.</p></div>';
  openModal('<div class="paper-shell">'+hero+
    '<div class="paper-content-grid"><section class="paper-press-col">'+
    '<div class="paper-section-title">Noticias de prensa</div>'+(headlines||'<p class="paper-muted">Todavía no hay noticias destacadas esta semana.</p>')+
    (clubNews?'<div class="paper-section-title">En el entorno del club</div>'+clubNews:'')+
    '</section><aside class="paper-social-col"><div class="paper-section-title">Redes sociales</div>'+socialFeedHTML(d)+'</aside></div>'+
    '<div class="paper-section-title">Archivo de ediciones semanales</div>'+(reports||'<p class="paper-muted">La primera edición semanal se publicará al completar la próxima jornada.</p>')+
    '<div class="btn-row"><button class="btn btn-danger" onclick="FM_Amp.clearPaper()">Borrar mensajes y archivo</button><button class="btn btn-ghost" onclick="closeModal()">Cerrar diario</button></div></div>');
  var modalBox=document.getElementById("modal-box");
  if(modalBox){modalBox.classList.add("paper-modal");modalBox.style.maxWidth="1080px";}
}

function renderStats(){
  var el=card("fm5-stats",document.getElementById("pane-torneos"));
  var top=function(k,n){
    var l=state.squad.filter(function(p){return p[k]>0}).sort(function(a,b){return b[k]-a[k]}).slice(0,5);
    return '<div class="w-item"><b>'+n+'</b><small>'+(l.map(function(p){return esc(p.name)+" ("+num(p[k])+")"}).join(" · ")||"Sin datos todavía.")+'</small></div>';
  };
  el.innerHTML='<div class="card-title">Estadísticas de tu plantilla</div>'+top("goles","Goleadores")+top("asist","Asistentes");
}
function placeHomeSections(){
  var side=document.querySelector("#pane-inicio .home-side");
  var news=document.getElementById("home-news");
  if(!side||!news)return;
  var cards=["home-stats","home-board"].map(function(id){return document.getElementById(id)}).filter(Boolean);
  cards.forEach(function(el){side.insertBefore(el,news)});
}
function refreshInjuryAlert(){
  /* Quita el antiguo aviso fijo de lesionados si quedara en pantalla. */
  var bar=document.getElementById("injury-alert-bar");
  if(bar)bar.remove();
}
function placeTacticsInSquad(){
  var card=document.getElementById("tactics-card");
  var target=document.getElementById("plantilla-campo");
  var pitchCard=target&&target.querySelector(".card");
  if(card&&target&&pitchCard){
    if(card.parentNode!==target)target.insertBefore(card,pitchCard.nextSibling);
    card.style.display="";
    card.setAttribute("aria-label","Ajustes tácticos de la plantilla");
  }
}
function clearStaleNotices(){
  var t=document.getElementById("toast");
  if(t){t.textContent="";t.classList.remove("show")}
  var old=document.getElementById("injury-alert-bar");
  if(old)old.remove();
}
window.addEventListener("pageshow",clearStaleNotices);

/* Alertas contextuales: solo novedades desde que se inicia la partida/carga.
   Se guardan snapshots para no repetir avisos en cada render. */
function scanSectionAlerts(d){
  if(!state||!d||typeof notify!=="function")return;
  var players=state.squad||[],academy=state.academy||[],market=state.market||[];
  var snap=d.noticeSnapshot;
  if(!snap||typeof snap!=="object"){
    d.noticeSnapshot={
      squad:Object.fromEntries(players.map(function(p){return [String(p.id),{inj:num(p.inj),susp:num(p.susp)}]})),
      academy:Object.fromEntries(academy.map(function(p){return [String(p.id),num(p.ovr)]})),
      market:market.map(function(p){return String(p.id!=null?p.id:p.name)}),
      ready:true
    };
    return;
  }
  var nextSquad={},nextAcademy={},nextMarket=market.map(function(p){return String(p.id!=null?p.id:p.name)});
  players.forEach(function(p){
    var id=String(p.id),old=snap.squad&&snap.squad[id]||{inj:0,susp:0};
    nextSquad[id]={inj:num(p.inj),susp:num(p.susp)};
    if(num(p.inj)>0&&num(old.inj)<=0)
      notify("injury","Parte médico: "+p.name,p.name+" está lesionado ("+p.inj+" jornadas). Revisa tu alineación.",{tab:"plantilla",browser:false,toast:false,key:"inj-"+state.year+"-"+state.round+"-"+id});
    if(num(p.susp)>0&&num(old.susp)<=0)
      notify("injury","Sanción: "+p.name,p.name+" no está disponible por sanción. Revisa tu XI antes del próximo partido.",{tab:"plantilla",browser:false,toast:false,key:"susp-"+state.year+"-"+state.round+"-"+id});
  });
  var newMarket=market.filter(function(p){return !(snap.market||[]).includes(String(p.id!=null?p.id:p.name))});
  if(newMarket.length)
    notify("market","Nuevos jugadores en el mercado",newMarket.slice(0,3).map(function(p){return p.name}).join(", ")+(newMarket.length>3?" y "+(newMarket.length-3)+" más":""),{tab:"mercado",browser:false,toast:false,key:"market-"+state.year+"-"+state.round+"-"+nextMarket.slice().sort().join("|").slice(0,120)});
  var newYouth=[],improved=[];
  academy.forEach(function(p){
    var id=String(p.id),old=snap.academy&&snap.academy[id];
    nextAcademy[id]=num(p.ovr);
    if(old==null)newYouth.push(p.name);
    else if(num(p.ovr)>num(old))improved.push(p.name+" ("+old+" → "+p.ovr+")");
  });
  if(newYouth.length)
    notify("news","Nuevos talentos en cantera",newYouth.slice(0,3).join(", ")+(newYouth.length>3?" y "+(newYouth.length-3)+" más":""),{tab:"cantera",browser:false,toast:false,key:"youth-new-"+state.year+"-"+state.round+"-"+newYouth.join("|").slice(0,120)});
  if(improved.length)
    notify("news","Canteranos que han mejorado",improved.slice(0,3).join(", ")+(improved.length>3?" y "+(improved.length-3)+" más":""),{tab:"cantera",browser:false,toast:false,key:"youth-up-"+state.year+"-"+state.round+"-"+improved.join("|").slice(0,120)});
  d.noticeSnapshot={squad:nextSquad,academy:nextAcademy,market:nextMarket,ready:true};
}

function updateMobileNavBadges(d){
  if(!d)return;
  var paperBtn=document.querySelector('.bottom-nav button[onclick="FM_Amp.diario()"]');
  if(paperBtn){
    var paperBadge=paperBtn.querySelector(".nav-dot");
    if(!paperBadge){paperBadge=document.createElement("span");paperBadge.className="nav-dot";paperBtn.appendChild(paperBadge)}
    var paperUnread=Math.max(0,(d.paperSeq||0)-(d.paperSeen||0));
    paperBadge.style.display=paperUnread?"block":"none";
    paperBadge.textContent=paperUnread>9?"9+":String(paperUnread||"");
    paperBtn.setAttribute("aria-label",paperUnread?"Periódico, "+paperUnread+" noticias nuevas":"Abrir periódico");
  }
  ["plantilla","cantera","mercado","torneos"].forEach(function(tab){
    var btn=document.querySelector('.bottom-nav [data-tab="'+tab+'"]');
    if(!btn)return;
    var badge=btn.querySelector(".nav-dot");
    if(!badge){badge=document.createElement("span");badge.className="nav-dot";btn.appendChild(badge)}
    var count=(state.notifications||[]).filter(function(n){return !n.read&&n.tab===tab}).length;
    badge.style.display=count?"block":"none";
    badge.textContent=count>9?"9+":String(count||"");
    btn.setAttribute("aria-label",count?tab+", "+count+" avisos sin leer":tab);
  });
}
function render(){
  var d=ensure();if(!d)return;
  scanSectionAlerts(d);
  updateMobileNavBadges(d);
  try{renderWeek(d)}catch(err){console.error("Error al dibujar calendario",err);var pane=document.querySelector("#pane-inicio .home-main")||document.querySelector("#pane-inicio");if(pane){var cal=document.getElementById("fm5-week")||document.createElement("div");cal.id="fm5-week";cal.className="card";cal.innerHTML='<div class="card-title">Calendario de la semana</div><p class="card-sub">Recuperando el calendario. Recarga la página si no aparece.</p>';pane.insertBefore(cal,pane.firstChild)}}
  renderTraining(d);renderInternationalScout();renderYouthLeague();renderStats();renderSquadGlobalStats();renderTicker(d);placeHomeSections();refreshInjuryAlert();placeTacticsInSquad();
  if(!marketWindow().open)document.querySelectorAll("#pane-mercado button").forEach(function(b){
    if(/signPlayer|buyPlayer|negotiate|loanInPlayer|acceptOffer|counterOffer/.test(b.getAttribute("onclick")||""))b.disabled=true;
  });
}
document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("[data-w],[data-dec]");
  if(b){
    if(b.dataset.w==="day")advance();
    else if(b.dataset.w==="match")toMatch();
    else if(b.dataset.w==="play")startLive();
    else if(b.dataset.w==="sim")simInstant();
    else decide(Number(b.dataset.dec),Number(b.dataset.op));
    return;
  }
  if(e.target.closest&&e.target.closest(".nav-btn,.subnav-btn,.q-btn"))setTimeout(render,0);
});
document.addEventListener("change",function(e){
  var t=e.target;
  if(t.matches("[data-plan]")){ensure().plan[Number(t.dataset.plan)]=t.value;save();render()}
  else if(t.matches("[data-int]")){ensure().int=t.value;save();render()}
});
window.addEventListener("resize",function(){if(state.fm5)renderTicker(state.fm5)});
wrap("renderAll",function(o,t,a){var r=o.apply(t,a);render();return r});
/* Entrar en una sección marca como leídos sus avisos y limpia su contador. */
wrap("goTab",function(o,t,a){
  var r=o.apply(t,a),tab=a&&a[0];
  if(state&&Array.isArray(state.notifications)){
    var changed=false;
    state.notifications.forEach(function(n){if(!n.read&&n.tab===tab){n.read=true;changed=true}});
    if(changed){save();updateBell()}
  }
  return r;
});

/* ---------- Audio procedural: ambiente relajante y estadio ---------- */
var sound={ctx:null,master:null,enabled:false,mode:"ambient",sources:[],timer:null};
function audioContext(){
  if(sound.ctx)return sound.ctx;
  var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
  sound.ctx=new C();sound.master=sound.ctx.createGain();sound.master.gain.value=.18;
  sound.master.connect(sound.ctx.destination);return sound.ctx;
}
function clearAudio(){
  if(sound.timer){clearInterval(sound.timer);sound.timer=null}
  sound.sources.forEach(function(s){try{s.stop&&s.stop()}catch(e){}try{s.disconnect&&s.disconnect()}catch(e){}});
  sound.sources=[];
}
function tone(freq,type,gain,detune){
  var c=audioContext();if(!c)return null;
  var o=c.createOscillator(),g=c.createGain();o.type=type||"sine";o.frequency.value=freq;o.detune.value=detune||0;
  g.gain.value=gain||.02;o.connect(g);g.connect(sound.master);o.start();sound.sources.push(o,g);return {osc:o,gain:g};
}
function softPad(){
  var c=audioContext();if(!c)return;
  clearAudio();sound.mode="ambient";
  // Melodía original generativa: pop acústico luminoso, suave y sin archivos externos.
  var chords=[
    {root:130.81,notes:[261.63,329.63,392.00],melody:[523.25,587.33,659.25,587.33,523.25,392.00,440.00,523.25]},
    {root:98.00,notes:[196.00,246.94,293.66],melody:[493.88,587.33,659.25,783.99,659.25,587.33,493.88,440.00]},
    {root:110.00,notes:[220.00,261.63,329.63],melody:[440.00,523.25,659.25,698.46,659.25,523.25,440.00,392.00]},
    {root:87.31,notes:[174.61,220.00,261.63],melody:[392.00,440.00,523.25,587.33,523.25,440.00,392.00,349.23]}
  ];
  var step=0,bar=0;
  function note(freq,duration,volume,wave){
    var o=c.createOscillator(),g=c.createGain(),now=c.currentTime;
    o.type=wave||"sine";o.frequency.setValueAtTime(freq,now);
    g.gain.setValueAtTime(.0001,now);
    g.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),now+.025);
    g.gain.exponentialRampToValueAtTime(.0001,now+duration);
    o.connect(g);g.connect(sound.master);o.start(now);o.stop(now+duration+.03);
    sound.sources.push(o,g);
    o.onended=function(){try{o.disconnect();g.disconnect()}catch(e){}};
  }
  sound.timer=setInterval(function(){
    if(!sound.enabled||sound.mode!=="ambient")return;
    var chord=chords[bar%chords.length],beat=step%8;
    if(beat===0){note(chord.root/2,.48,.035,"triangle");note(chord.notes[0],.34,.018,"sine")}
    if(beat===2||beat===6)note(chord.notes[(beat/2)%3],.28,.012,"sine");
    if(beat%2===0)note(chord.melody[beat],.30,.025,"triangle");
    if(beat===4)note(chord.melody[5],.22,.014,"sine");
    step++;
    if(step%8===0)bar++;
  },375);
}
function stadium(){
  var c=audioContext();if(!c)return;
  clearAudio();sound.mode="match";
  var buffer=c.createBuffer(1,c.sampleRate*2,c.sampleRate),data=buffer.getChannelData(0);
  for(var i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.34;
  var src=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain();
  src.buffer=buffer;src.loop=true;filter.type="bandpass";filter.frequency.value=620;filter.Q.value=.55;
  gain.gain.value=.045;src.connect(filter);filter.connect(gain);gain.connect(sound.master);src.start();sound.sources.push(src,filter,gain);
  var chant=[110,146.83,164.81,146.83],step=0;
  var choir=[0,1,2].map(function(i){return tone(chant[i],"triangle",.008,(i-1)*8)});
  sound.timer=setInterval(function(){
    if(!sound.enabled||sound.mode!=="match")return;
    step++;
    choir.forEach(function(n,i){if(n&&n.osc)n.osc.frequency.setTargetAtTime(chant[(step+i)%chant.length],c.currentTime,.25)});
    if(choir[0])choir[0].gain.gain.setTargetAtTime(.025+(step%4===0?.025:0),c.currentTime,.12);
  },850);
}
function soundEffect(kind){
  if(!sound.enabled)return;
  var c=audioContext();if(!c)return;var now=c.currentTime;
  if(kind==="whistle"||kind==="half"||kind==="final"){
    [0,kind==="whistle"?.22:.34].forEach(function(delay){
      var o=c.createOscillator(),g=c.createGain();o.type="sine";
      o.frequency.setValueAtTime(1850,now+delay);o.frequency.exponentialRampToValueAtTime(1250,now+delay+.42);
      g.gain.setValueAtTime(.0001,now+delay);g.gain.exponentialRampToValueAtTime(.11,now+delay+.035);g.gain.exponentialRampToValueAtTime(.0001,now+delay+.48);
      o.connect(g);g.connect(sound.master);o.start(now+delay);o.stop(now+delay+.5);
    });return;
  }
  if(kind==="goal"){
    [392,523.25,659.25,783.99].forEach(function(f,i){
      var o=c.createOscillator(),g=c.createGain();o.type="triangle";o.frequency.value=f;
      g.gain.setValueAtTime(.0001,now+i*.09);g.gain.exponentialRampToValueAtTime(.10,now+i*.09+.06);g.gain.exponentialRampToValueAtTime(.0001,now+i*.09+.75);
      o.connect(g);g.connect(sound.master);o.start(now+i*.09);o.stop(now+i*.09+.8);
    });
  }
}
function updateSoundButton(){
  var b=document.getElementById("btn-sound");if(!b)return;
  b.innerHTML=(sound.enabled?"🔊":"🔇")+' <span>Música</span>';
  b.title=sound.enabled?(sound.mode==="match"?"Ambiente de estadio activado":"Música activada"):"Activar música alegre del juego";
  updateMobileNavBadges(ensure());
}
function toggleSound(){
  sound.enabled=!sound.enabled;
  if(sound.enabled){
    var c=audioContext();if(c&&c.state==="suspended")c.resume();
    if(sound.mode==="match")stadium();else softPad();
  }else{clearAudio();sound.mode="ambient"}
  updateSoundButton();
}
function matchStart(){
  if(!sound.enabled)return;
  var c=audioContext();if(c&&c.state==="suspended")c.resume();
  stadium();soundEffect("whistle");updateSoundButton();
}
function halfTime(){soundEffect("half")}
function matchEnd(kind){
  if(sound.enabled&&sound.mode==="match"){soundEffect(kind==="final"?"final":"half");softPad()}
  updateSoundButton();
}
function goalSound(){soundEffect("goal")}
window.FM_Amp={avanzar:advance,hastaPartido:toMatch,diario:openPaper,deletePaper:deletePaper,clearPaper:clearPaper,reactSocial:reactSocial,renderSquadGlobalStats:renderSquadGlobalStats,scoutInternational:scoutInternational,
  toggleSound:toggleSound,matchStart:matchStart,halfTime:halfTime,matchEnd:matchEnd,goal:goalSound};
render();
/* la barra del diario se recoloca cuando mejora.js termina de montar la interfaz */
setTimeout(render,500);
})();
