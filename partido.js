/* ================================================================
   PARTIDO: jugadas animadas (córners, faltas, penaltis, fueras de
   juego), balón que circula entre jugadores y sonido suave.
   ================================================================ */
(function(){
"use strict";

/* ---------- Sonido ---------- */
var ctx=null,master=null,crowd=null,crowdGain=null,on=false;
function audio(){
  var C=window.AudioContext||window.webkitAudioContext;
  if(!C)return false;
  if(!ctx){
    ctx=new C();
    master=ctx.createDynamicsCompressor(); /* evita picos y distorsión */
    master.connect(ctx.destination);
  }
  if(ctx.state==="suspended")ctx.resume();
  return true;
}
/* Ruido grave y continuo (sin el chisporroteo del ruido blanco) */
function rumble(seconds){
  var n=Math.floor(ctx.sampleRate*seconds),buf=ctx.createBuffer(1,n,ctx.sampleRate),d=buf.getChannelData(0),last=0,i;
  for(i=0;i<n;i++){last=(last+0.02*(Math.random()*2-1))/1.02;d[i]=last*3}
  var fade=Math.floor(ctx.sampleRate*.25); /* bucle sin clics */
  for(i=0;i<fade;i++){var k=i/fade;d[i]=d[i]*k+d[n-fade+i]*(1-k)}
  return {buffer:buf,end:(n-fade)/ctx.sampleRate};
}
function noise(seconds,freq){
  var r=rumble(seconds),src=ctx.createBufferSource(),lp=ctx.createBiquadFilter(),g=ctx.createGain();
  src.buffer=r.buffer;src.loopEnd=r.end;
  lp.type="lowpass";lp.frequency.value=freq;
  src.connect(lp);lp.connect(g);g.connect(master);
  return {src:src,gain:g};
}
function startCrowd(){
  if(!on||crowd||!audio())return;
  var n=noise(6,700);n.src.loop=true;
  n.gain.gain.setValueAtTime(0,ctx.currentTime);
  n.gain.gain.linearRampToValueAtTime(.12,ctx.currentTime+1.5);
  n.src.start();crowd=n.src;crowdGain=n.gain;
}
function stopCrowd(){
  if(!crowd)return;
  crowdGain.gain.setTargetAtTime(0,ctx.currentTime,.3);
  crowd.stop(ctx.currentTime+1.5);crowd=null;crowdGain=null;
}
/* Subida de la grada: level 1 = ocasión, 2 = gol */
function cheer(level){
  if(!on||!audio())return;
  var t=ctx.currentTime,len=level>1?3:1.4,n=noise(len+.4,level>1?1500:950);
  n.gain.gain.setValueAtTime(0,t);
  n.gain.gain.linearRampToValueAtTime(level>1?.5:.22,t+.25);
  n.gain.gain.linearRampToValueAtTime(0,t+len);
  n.src.start(t);n.src.stop(t+len+.1);
}
function tone(freq,start,len,vol,type){
  var o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+start;
  o.type=type||"sine";o.frequency.value=freq;
  g.gain.setValueAtTime(0,t);
  g.gain.linearRampToValueAtTime(vol,t+.02);
  g.gain.setValueAtTime(vol,t+len-.05);
  g.gain.linearRampToValueAtTime(0,t+len);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+len+.02);
}
function whistle(times){
  if(!on||!audio())return;
  for(var i=0;i<times;i++){tone(2350,i*.28,.2,.05);tone(2420,i*.28,.2,.035)}
}
function kick(){
  if(!on||!audio())return;
  var o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;
  o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(60,t+.09);
  g.gain.setValueAtTime(.18,t);g.gain.exponentialRampToValueAtTime(.001,t+.12);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+.13);
}
function toggle(){
  on=!on;
  var b=document.getElementById("btn-sound");
  if(b)b.innerHTML=on?"🔊 <span>Sonido ON</span>":"🔇 <span>Sonido OFF</span>";
  if(on){audio();if(live&&!live.done)startCrowd();whistle(1);toast("Sonido activado.")}
  else{stopCrowd();toast("Sonido desactivado.")}
}

/* ---------- Reglas: faltas, penaltis, libres y fueras de juego ---------- */
var baseStep=window.simStep;
function taker(sim,pen){
  var list=sim.onPitch.map(function(e){return playerById(e.id)}).filter(function(p){return p&&p.pos!=="POR"});
  list.sort(function(a,b){return (b.ovr+(b.pos==="DEL"?pen?6:2:b.pos==="MED"?3:0))-(a.ovr+(a.pos==="DEL"?pen?6:2:a.pos==="MED"?3:0))});
  return list[0];
}
function setPiece(sim,isUser,type){
  var pen=type==="penalty",xg=pen?.76:.07;
  var p=isUser?taker(sim,pen):null;
  var name=isUser?(p?p.name:state.userTeam):sim.opp.name;
  var goal=Math.random()<xg,saved=!goal&&Math.random()<(pen?.7:.4);
  if(isUser){sim.shotsU++;sim.xgU+=xg;if(goal||saved)sim.onU++}
  else{sim.shotsO++;sim.xgO+=xg;if(goal||saved)sim.onO++}
  var what=pen?"penalti":"falta directa";
  var ev={html:"",cls:""};
  if(goal){
    if(isUser){sim.gu++;if(p){sim.scorerIds.push(p.id);sim.scorers.push(p.name+" "+sim.min+"'"+(pen?" (p)":""))}}
    else{sim.go++;sim.scorers.push(sim.opp.name+" "+sim.min+"'"+(pen?" (p)":""))}
    ev.html='<span class="goal">¡GOL de '+what+'!</span> Marca <strong>'+esc(name)+"</strong>. "+esc(scoreLine(sim))+".";
    ev.cls=isUser?"goal":"bad";
  }else{
    ev.html=(saved?"¡Paradón! ":"Fuera. ")+esc(name)+" falla "+(pen?"el penalti.":"la falta.");
    ev.cls=isUser?"":"goal";
  }
  return {event:ev,scene:{type:type,user:isUser,result:goal?"goal":saved?"save":"out"}};
}
window.simStep=function(sim){
  var cu=sim.cornersU,co=sim.cornersO;
  var res=baseStep(sim);
  var scenes=[];
  if(!res.goal){
    if(sim.cornersU>cu)scenes.push({type:"corner",user:true});
    else if(sim.cornersO>co)scenes.push({type:"corner",user:false});
  }
  if(!res.goal&&!scenes.length){
    var user=Math.random()<clamp(.5+(sim.mid-sim.oppMid)*.012,.3,.7); /* quién ataca */
    var r=Math.random();
    var victim=user?sim.opp.name:state.userTeam;
    if(r<.0038){
      res.events.push({html:"¡<strong>Penalti</strong> para "+esc(user?state.userTeam:sim.opp.name)+"! Derribo dentro del área.",cls:user?"goal":"bad"});
      var pk=setPiece(sim,user,"penalty");
      res.events.push(pk.event);scenes.push(pk.scene);if(pk.scene.result==="goal")res.goal=user?"user":"opp";
    }else if(r<.13){
      if(user)sim.foulsO=(sim.foulsO||0)+1;else sim.foulsU=(sim.foulsU||0)+1;
      if(Math.random()<.2){
        res.events.push({html:"Falta peligrosa de "+esc(victim)+" al borde del área.",cls:""});
        var fk=setPiece(sim,user,"freekick");
        res.events.push(fk.event);scenes.push(fk.scene);if(fk.scene.result==="goal")res.goal=user?"user":"opp";
      }else scenes.push({type:"foul",user:user});
    }else if(r<.165){
      res.events.push({html:"Fuera de juego de "+esc(user?state.userTeam:sim.opp.name)+".",cls:""});
      scenes.push({type:"offside",user:user});
    }
  }
  res.scene=scenes[0]||null;
  return res;
};

/* ---------- Animación ---------- */
function el(id){return document.getElementById(id)}
function dots(team){
  var a=[];
  for(var i=0;i<11;i++){var d=el("dot-"+team+"-"+i);if(d&&d.style.display!=="none")a.push(d)}
  return a;
}
function place(d,x,y){if(d){d.style.left=clamp(x,2,98)+"%";d.style.top=clamp(y,3,97)+"%"}}
function pos(d){return {x:parseFloat(d.style.left)||50,y:parseFloat(d.style.top)||50}}
function ball(x,y,ms,high){
  var b=el("live-ball");if(!b)return;
  var t=Math.round(ms/live.speed);
  b.style.transition="left "+t+"ms linear,top "+t+"ms linear,transform "+Math.round(t/2)+"ms ease";
  b.style.transform=high?"scale(1.7)":"scale(1)";
  if(high)setTimeout(function(){b.style.transform="scale(1)"},t/2);
  b.style.left=x+"%";b.style.top=y+"%";
}
function banner(text){
  var n=el("set-banner");
  if(!n){n=document.createElement("div");n.id="set-banner";el("live-pitch").appendChild(n)}
  n.textContent=text||"";n.style.display=text?"block":"none";
}
/* Juego abierto: el balón pasa entre jugadores y el rival presiona */
function openPlay(sim){
  var mineHas=Math.random()<clamp(.5+(sim.mid-sim.oppMid)*.013,.28,.72);
  var mine=dots(mineHas?"u":"o"),other=dots(mineHas?"o":"u");
  if(mine.length<3)return;
  var bx=sim.ball.x,by=sim.ball.y;
  var near=function(list,x,y){return list.slice().sort(function(a,b){var p=pos(a),q=pos(b);return Math.hypot(p.x-x,p.y-y)-Math.hypot(q.x-x,q.y-y)})};
  var around=near(mine.slice(1),bx,by);
  var holder=around[Math.floor(Math.random()*Math.min(3,around.length))];
  var h=pos(holder);
  var dir=mineHas?1:-1,nx=h.x+dir*(2+Math.random()*5),ny=h.y+(Math.random()*8-4);
  place(holder,nx,ny);
  ball(nx+dir*2,ny+1,300,Math.random()<.18);
  near(other.slice(1),nx,ny).slice(0,2).forEach(function(d,i){
    var p=pos(d);place(d,p.x+(nx-p.x)*(i?.3:.65),p.y+(ny-p.y)*(i?.3:.65));
  });
  if(Math.random()<.5)kick();
}
/* Cada jugada es una lista de [duración en ms, función] */
function script(s){
  var att=dots(s.user?"u":"o"),def=dots(s.user?"o":"u");
  var right=s.user; /* tu equipo ataca hacia la derecha */
  var X=function(v){return right?v:100-v};
  var gk=def[0],out=att.slice(1),wall=def.slice(1);
  var top=Math.random()<.5;
  var spread=function(list,x,w,y,h){list.forEach(function(d,i){place(d,X(x+(i%3)*w/2+Math.random()*3),y+(i*h/Math.max(1,list.length-1)))})};
  var finish=function(result){
    var gy=42+Math.random()*16;
    if(result==="goal"){ball(X(99),gy,260);place(gk,X(95),gy>50?38:62);cheer(2)}
    else if(result==="save"){ball(X(95),gy,260);place(gk,X(95),gy);cheer(1)}
    else{ball(X(100),Math.random()<.5?22:78,300,true);cheer(1)}
  };
  if(s.type==="corner")return [
    [900,function(){banner("CÓRNER");place(gk,X(96),50);
      var taker=out[out.length-1];place(taker,X(99),top?4:96);ball(X(99),top?3:97,500);
      spread(out.slice(2,8),82,9,30,40);spread(wall.slice(0,8),85,9,28,44)}],
    [650,function(){kick();ball(X(88),50,600,true)}],
    [600,function(){var d=out[2+Math.floor(Math.random()*4)];place(d,X(89),50);if(Math.random()<.5){kick();ball(X(97),46,250);place(gk,X(96),47);cheer(1)}else{kick();ball(X(70),top?70:30,450,true)}}]
  ];
  if(s.type==="penalty")return [
    [1400,function(){banner("PENALTI");whistle(1);place(gk,X(97.5),50);
      var t=att[att.length-1];place(t,X(83),53);ball(X(88),50,500);
      spread(out.slice(0,-1),62,14,18,64);spread(wall,64,14,14,72)}],
    [500,function(){place(att[att.length-1],X(87),50)}],
    [900,function(){kick();finish(s.result)}]
  ];
  if(s.type==="freekick")return [
    [1200,function(){banner("FALTA");whistle(1);var fy=top?36:64;
      var t=att[att.length-1];place(t,X(69),fy+3);ball(X(72),fy,400);place(gk,X(96),50);
      wall.slice(0,4).forEach(function(d,i){place(d,X(81),fy+(top?3:-3)+(i-1.5)*5)});
      spread(out.slice(2,7),82,8,30,40);spread(wall.slice(4),85,8,28,44)}],
    [450,function(){place(att[att.length-1],X(71),top?36:64)}],
    [800,function(){kick();ball(X(86),50,220,true);setTimeout(function(){if(live)finish(s.result)},230/live.speed)}]
  ];
  if(s.type==="foul")return [
    [800,function(){banner("FALTA");whistle(1);var b=el("live-ball"),p=pos(b),a=att[att.length-2]||att[0],d=wall[Math.floor(Math.random()*wall.length)];
      place(a,p.x,p.y);place(d,p.x+2,p.y+2);ball(p.x,p.y+3,200)}],
    [500,function(){kick();var m=att[1+Math.floor(Math.random()*(att.length-1))],p=pos(m);ball(p.x,p.y,450)}]
  ];
  return [
    [900,function(){banner("FUERA DE JUEGO");whistle(1);var f=att[att.length-1];
      wall.slice(0,4).forEach(function(d,i){place(d,X(70),18+i*21)});place(f,X(76),40);ball(X(76),40,500)}]
  ];
}
function playScene(scene,done){
  var steps=script(scene),i=0;
  function next(){
    if(!live||live.done)return;
    if(live.paused){live.timer=setTimeout(next,200);return}
    if(i>=steps.length){banner("");done();return}
    var s=steps[i++];
    document.querySelectorAll("#live-pitch .dot").forEach(function(d){d.style.transitionDuration=(.5/live.speed)+"s"});
    s[1]();
    live.timer=setTimeout(next,s[0]/live.speed);
  }
  next();
}
window.liveTick=function(){
  if(!live||live.done)return;
  if(live.paused){scheduleTick();return}
  var sim=live.sim,res=simStep(sim);
  var close=function(){
    res.events.forEach(function(e){addFeed(e.html,sim.min,e.cls)});
    if(res.goal)flashGoal(res.goal);
    updateLiveUI(sim);
    if(sim.min>=90){whistle(3);finishLive()}
    else if(res.goal){live.timer=setTimeout(function(){whistle(1);scheduleTick()},1100/live.speed)}
    else scheduleTick();
  };
  if(res.scene)playScene(res.scene,close);
  else{
    if(res.goal)cheer(2);
    close();
    if(live&&!live.done&&!res.goal)openPlay(sim);
  }
};
var baseBuildPitch=window.buildLivePitch;
window.buildLivePitch=function(sim){
  baseBuildPitch.apply(this,arguments);
  var pitch=el("live-pitch");
  if(pitch&&!el("dot-referee")){
    var ref=document.createElement("div");ref.id="dot-referee";ref.className="dot referee";ref.title="Árbitro";pitch.appendChild(ref);
  }
};
var baseUI=window.updateLiveUI;
window.updateLiveUI=function(sim){
  baseUI(sim);
  var referee=el("dot-referee");
  if(referee){
    var bx=Number(sim.ball&&sim.ball.x)||50,by=Number(sim.ball&&sim.ball.y)||50;
    referee.style.left=(bx<50?Math.min(94,bx+10):Math.max(6,bx-10))+"%";
    referee.style.top=(by<50?Math.min(91,by+12):Math.max(9,by-12))+"%";
  }
  var a=sim.foulsU||0,b=sim.foulsO||0;
  el("live-stats").insertAdjacentHTML("beforeend",'<div class="stat-row"><span class="lab">Faltas</span><span class="v">'+a+
    '</span><span class="split-bar"><i style="width:'+(a+b?Math.round(a/(a+b)*100):50)+'%"></i></span><span class="v r">'+b+'</span></div>');
};
var baseStart=window.startLive;
window.startLive=function(){
  var was=live;
  var r=baseStart.apply(this,arguments);
  if(live&&live!==was){banner("");startCrowd();whistle(1)}
  return r;
};
var baseFinish=window.finishLive;
window.finishLive=function(){banner("");stopCrowd();return baseFinish.apply(this,arguments)};
window.FM_Amp.toggleSound=toggle;

var css=document.createElement("style");
css.textContent=[
 "#set-banner{display:none;position:absolute;left:50%;top:8px;transform:translateX(-50%);z-index:5;background:rgba(0,0,0,.75);color:#fde047;font-weight:900;font-size:13px;letter-spacing:1px;padding:4px 12px;border-radius:8px;white-space:nowrap}",
 /* punto de penalti y área pequeña */
 "#live-pitch .box::after{content:'';position:absolute;top:26%;bottom:26%;width:40%;border:2px solid rgba(255,255,255,.55)}",
 "#live-pitch .box.left::after{left:0;border-left:0}#live-pitch .box.right::after{right:0;border-right:0}",
 "#live-pitch .box::before{content:'';position:absolute;top:50%;width:5px;height:5px;margin-top:-2.5px;border-radius:50%;background:#fff}",
 "#live-pitch .box.left::before{right:8px}#live-pitch .box.right::before{left:8px}",
 ".feed{height:200px}",
 "#live-pitch .referee{width:13px;height:23px;margin:-11px 0 0 -6px;border:1px solid #facc15;border-radius:5px 5px 3px 3px;background:#050505;color:#fff;z-index:4;animation:none}",
 "#live-pitch .referee::before{content:'' ;position:absolute;width:8px;height:8px;left:1.5px;top:-9px;border-radius:50%;background:#050505;border:1px solid #facc15}",
 "#live-pitch .referee::after{content:'' ;position:absolute;left:-4px;right:-4px;top:7px;height:3px;background:#050505;box-shadow:0 11px 0 -0.5px #050505}"
].join("");
document.head.appendChild(css);
})();
