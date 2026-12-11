"use strict";
const el=id=>document.getElementById(id);
const cv=el('scene'), ctx=cv.getContext('2d');
let W=360,H=168,G=139,best=0, mode='idle', objs=[], score=0, lives=3, clock=0, next=0, moved=0, last=0, lastType='', streak=0, flash=0;
let p={y:0,v:0}, held=new Set(), popCount=0;
const POP_HEIGHT=30, speedAt=t=>Math.min(205,91+Math.max(0,t-7)*2.1);
let muted=false,audio;
try{muted=localStorage.getItem('grinch-run-muted')==='1'}catch{}
function soundButton(){el('sound').setAttribute('aria-pressed',String(!muted));el('sound').textContent=muted?'Звук: выкл.':'Звук: вкл.'}
function unlockSound(){
 if(muted)return;
 try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audio||(audio=new AC());if(audio.state==='suspended')audio.resume().catch(()=>{});}catch{}
}
const effects={
 start:[[660,880,.085,0],[880,1175,.13,.10]],
 jump:[[440,750,.11,0]],duck:[[350,220,.09,0]],
 hit:[[200,88,.19,0]],over:[[330,255,.16,.09],[240,130,.23,.27]]
};
function playSound(name){
 if(muted||!audio)return;
 try{for(const [f1,f2,d,offset] of effects[name]){
  const t=audio.currentTime+.025+offset,o=audio.createOscillator(),g=audio.createGain();
  o.type=name==='hit'?'triangle':'sine';o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);
  g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.095,t+.014);g.gain.exponentialRampToValueAtTime(.001,t+d);
  o.connect(g);g.connect(audio.destination);o.onended=()=>{o.disconnect();g.disconnect()};o.start(t);o.stop(t+d+.012);
 }}catch{}
}
try{best=Number(localStorage.getItem('grinch-run-best'))||0}catch{}
const ducking=()=>held.size>0&&p.y===0;
function drawRect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function resize(){const old=W;W=Math.max(180,Math.round(cv.clientWidth/2.35));H=Math.max(105,Math.round(cv.clientHeight/2.35));G=H-22;cv.width=Math.round(cv.clientWidth*Math.min(devicePixelRatio||1,2));cv.height=Math.round(cv.clientHeight*Math.min(devicePixelRatio||1,2));for(const o of objs)o.x=heroX()+(o.x-Math.round(Math.min(68,old*.20)));paint()}
function hud(){el('score').textContent=Math.floor(score);el('best').textContent=best;el('lives').textContent='♥'.repeat(lives)+'♡'.repeat(3-lives);el('lives').setAttribute('aria-label','Жизней: '+lives)}
function overlay(title,detail,button){el('heading').textContent=title;el('detail').textContent=detail;el('start').textContent=button;el('overlay').hidden=false}
function setMode(value){mode=value;el('pause').disabled=mode==='idle'||mode==='over';el('pause').textContent=mode==='pause'?'▶':'Ⅱ';el('pause').setAttribute('aria-label',mode==='pause'?'Продолжить':'Пауза')}
function start(){p={y:0,v:0};objs=[];held.clear();clock=0;score=0;lives=3;next=1.15;moved=0;flash=0;lastType='';streak=0;popCount=0;setMode('run');el('overlay').hidden=true;unlockSound();playSound('start');hud()}
function resume(){setMode('run');el('overlay').hidden=true;unlockSound()}
function pause(){if(mode==='run'){held.clear();setMode('pause');overlay('Передышка','Сугробы подождут.','Продолжить')}else if(mode==='pause')resume()}
function action(){if(mode==='idle'||mode==='over'){start();return}if(mode==='pause'){resume();return}if(p.y===0){p.v=148;unlockSound();playSound('jump')}}
function end(){setMode('over');playSound('over');overlay('Гринч выбился из сил','Счёт: '+Math.floor(score)+'. Рекорд: '+best+'.','Ещё раз')}
function spawn(){let type=Math.random()<.55?'gift':'pop';if(type===lastType&&streak>=2)type=type==='gift'?'pop':'gift';streak=type===lastType?streak+1:1;lastType=type;objs.push({x:W+3,type,hit:false,hint:type==='pop'&&++popCount<=2});next=clock+Math.max(1.00,1.35-clock*.007)+Math.random()*.23}
function heroX(){return Math.round(Math.min(68,W*.20))}
function overlap(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
function step(dt){
 clock+=dt;const speed=speedAt(clock);moved+=speed*dt;score+=dt*10;flash=Math.max(0,flash-dt);
 if(p.v!==0||p.y>0){p.y+=p.v*dt;p.v-=390*dt;if(p.y<=0){p.y=0;p.v=0}}
 if(clock>=next)spawn();
 for(const o of objs){o.x-=speed*dt;const duck=ducking(),h=duck?12:25;const a={x:heroX()-5,y:G-p.y-h,w:12,h:h-1};
 const b=o.type==='gift'?{x:o.x+1,y:G-15,w:18,h:14}:{x:o.x+2,y:G-POP_HEIGHT,w:19,h:9};
 if(!o.hit&&overlap(a,b)){o.hit=true;if(flash===0){lives--;playSound('hit');flash=.92;if(lives===0){const s=Math.floor(score);if(s>best){best=s;try{localStorage.setItem('grinch-run-best',best)}catch{}}end();break}}}}
 objs=objs.filter(o=>o.x>-30);hud();
}
function paint(){
 ctx.setTransform(cv.width/W,0,0,cv.height/H,0,0);
 const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#202143');sky.addColorStop(1,'#545475');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
 drawRect(W-48,15,23,20,'#f5d8a5');drawRect(W-45,12,17,26,'#f5d8a5');
 for(let i=0;i<34;i++){let x=((i*73+30-clock*(2+i%3))%W+W)%W,y=(i*27+clock*(4+i%3))%(G-4);drawRect(x,y,i%5===0?2:1,1,i%4===0?'#fcdfba':'#9ab1d5')}
 for(let i=-1;i<W/21+2;i++){let x=i*21-(moved*.18%21),h=12+((i+51)*19%25),y=G-h;for(let l=0;l<3;l++){const w=8+l*5;drawRect(x-w/2,y+l*5,w,6,l===0?'#303958':'#343e5f')}drawRect(x-2,y+15,4,h-14,'#343e5f')}
 drawRect(0,G,W,H-G,'#c6d4ed');drawRect(0,G+3,W,3,'#9baccc');drawRect(0,G+14,W,H-G-14,'#7b8eb8');
 for(let i=0;i<W/31+1;i++){let x=i*31-moved%31;drawRect(x,G+8,9,1,'#eef2ff');drawRect(x+16,G+17,7,1,'#9caecc')}
 for(const o of objs){const x=o.x;if(o.hit)ctx.globalAlpha=.38;if(o.type==='gift'){drawRect(x,G-14,20,14,'#dc4d70');drawRect(x-1,G-16,22,4,'#ff7e93');drawRect(x+8,G-16,4,16,'#ffde80');drawRect(x+4,G-20,5,4,'#ffde80');drawRect(x+11,G-20,5,4,'#ffde80')}else{
 const y=G-POP_HEIGHT;drawRect(x,y+2,24,5,'#fadc7e');drawRect(x+2,y,18,9,'#f78f5e');drawRect(x+6,y,5,9,'#ffdf77');drawRect(x+15,y,4,9,'#bb4c6a');drawRect(x+25,y+4,5,1,'#f8ddb4');drawRect(x+28,y+2,2,5,'#ffb777');
 if(o.hint&&x<W-12&&x>heroX()+11&&!o.hit){
  const lx=Math.max(34,Math.min(W-34,x+9));ctx.font='bold 9px system-ui';ctx.textAlign='center';
  drawRect(lx-32,y-27,64,16,'#181f3b');ctx.fillStyle='#d5fa70';ctx.fillText('↓ ПРИГНИСЬ',lx,y-16);ctx.textAlign='start';
 }
 }ctx.globalAlpha=1}
 const x=heroX(),y=G-p.y;
 if(flash>0&&Math.floor(flash*14)%2)ctx.globalAlpha=.42;
 drawHero(x,y,ducking());
 ctx.globalAlpha=1;
}
const spritePaths=new Map();
function shape(data,fill,stroke='',width=.85){
 let path=spritePaths.get(data);if(!path){path=new Path2D(data);spritePaths.set(data,path)}
 if(fill){ctx.fillStyle=fill;ctx.fill(path)}
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke(path)}
}
function oval(x,y,rx,ry,color){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()}
function drawHero(x,y,duck){
 ctx.save();ctx.translate(x,y);const sway=mode==='run'?Math.sin(moved*.27):0;
 if(duck){ctx.translate(2,-.5);ctx.scale(1.10,.49);ctx.rotate(.22);}
 const ink='#29362a',fur='#fbefcf',red='#d93d58',shade='#8e2548';
 const stride=p.y ? 2 : sway*3.9;
 if(!duck){ctx.save();ctx.translate(-2,0);ctx.rotate(stride*.072);shape('M-3 -12 Q-5 -7 -5 -3 Q-8 -2 -7 -1 Q-3 1 0 -1 L1 -12Z','#668d32',ink);ctx.restore();ctx.save();ctx.translate(2,0);ctx.rotate(-stride*.072);shape('M-1 -12 Q1 -7 2 -3 Q5 -3 6 -1 Q2 1 -1 -1 L-4 -12Z','#96bc42',ink);ctx.restore()}
 else shape('M-12 -6 Q-9 -2 -4 -2 Q0 -2 2 -5 L3 -10Z','#709c37',ink);
 shape('M-4 -20 Q-9 -18 -9 -12 Q-8 -7 -4 -6 Q2 -5 7 -8 L6 -15 Q4 -20 -4 -20Z',red,ink);
 shape('M-8 -12 Q-6 -7 -2 -7 Q3 -6 6 -8 L6 -11 Q0 -8 -8 -12Z',shade);
 shape('M-9 -10 Q-3 -7 6 -9 L7 -6 Q0 -4 -8 -7Z',fur);
 shape('M-5 -16 Q-3 -12 2 -13 Q4 -14 6 -13','',ink,1.8);
 oval(6,-13,1.7,1.5,'#afd64e');
 ctx.save();ctx.translate(0,duck?3:(p.y?0:sway*.42));
 if(duck)ctx.rotate(-.23);
 shape('M-11 -30 Q-11 -35 -5 -36 Q2 -38 8 -33 Q10 -29 8 -24 Q10 -25 13 -26 L11 -22 Q14 -24 15 -23 Q13 -18 7 -17 Q4 -15 -2 -18 Q-8 -19 -10 -25 L-13 -25 L-11 -28 L-14 -29Z','#a6c94c',ink);
 shape('M-11 -28 Q-10 -19 -2 -18 Q5 -15 10 -19 Q4 -17 1 -22 Q-3 -22 -5 -31Z','#79a33b');
 shape('M-8 -29 Q-6 -31 -4 -30 L0 -27 Q-4 -27 -8 -29Z','#3a492a');
 shape('M2 -28 Q6 -32 9 -31 L8 -29 L3 -26Z','#39472a');
 shape('M-7 -28 Q-3 -28 -1 -26 Q-4 -23 -7 -28Z','#f4d85a',ink,.45);
 shape('M2 -26 Q5 -29 8 -29 Q7 -24 2 -26Z','#f4d85a',ink,.45);
 oval(-3,-26.4,.55,.9,'#9b492f');oval(5.9,-27.1,.55,.95,'#9b492f');
 shape('M0 -24 Q2 -26 4 -24 Q4 -22 2 -22 Q0 -22 0 -24Z','#658b32',ink,.45);
 shape('M0 -21 Q5 -19 10 -22 Q7 -17 2 -19 Q1 -20 0 -21Z','#3a492a');
 shape('M4 -20 Q6 -20 8.4 -21 L7.2 -19.75Z','#faf4c6');
 shape('M8 -23 Q10 -23 11 -22 M-5 -23 Q-4 -22 -3 -22','',ink,.52);
 shape('M-11 -33 Q-10 -40 -5 -43 Q-2 -44 -6 -45 Q-11 -46 -15 -41 L-14 -38 Q-11 -40 -11 -38 Q-12 -36 -11 -33Z',red,ink);
 shape('M-11 -37 Q-5 -37 6 -34 Q8 -33 7 -31 Q1 -32 -3 -33 Q-8 -34 -12 -33 Q-14 -35 -11 -37Z',fur,ink);
 oval(-15,-40,2.4,2.35,fur);
 ctx.restore();ctx.restore();
}
function keydown(e){if(!['Space','ArrowUp','ArrowDown','Escape','KeyW','KeyS'].includes(e.code))return;if(e.code==='Space'&&e.target.tagName==='BUTTON'&&(mode!=='run'||e.target.id==='sound'))return;e.preventDefault();if(e.code==='Escape'&&!e.repeat)pause();if(['Space','ArrowUp','KeyW'].includes(e.code)&&!e.repeat)action();if(['ArrowDown','KeyS'].includes(e.code)&&mode==='run'){const was=ducking();held.add(e.code);if(!was&&ducking()){unlockSound();playSound('duck')}}}
window.addEventListener('keydown',keydown);window.addEventListener('keyup',e=>held.delete(e.code));window.addEventListener('blur',()=>{if(mode==='run')pause()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='run')pause()});
el('start').addEventListener('click',()=>{if(mode==='pause')resume();else start()});el('jump').addEventListener('click',action);
const db=el('duck');db.addEventListener('pointerdown',e=>{if(mode==='run'){const was=ducking();held.add('touch');if(!was&&ducking()){unlockSound();playSound('duck')}db.classList.add('pressed');db.setPointerCapture(e.pointerId)}});for(const event of ['pointerup','pointercancel','lostpointercapture'])db.addEventListener(event,()=>{held.delete('touch');db.classList.remove('pressed')});
el('sound').addEventListener('click',()=>{muted=!muted;try{localStorage.setItem('grinch-run-muted',muted?'1':'0')}catch{}soundButton();if(!muted){unlockSound();playSound('start')}});
soundButton();el('pause').addEventListener('click',pause);window.addEventListener('resize',resize);resize();hud();
function loop(t){if(mode==='run'&&last)step(Math.min(.032,(t-last)/1000));last=t;paint();requestAnimationFrame(loop)}requestAnimationFrame(loop);
