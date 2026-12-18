// A single continuous page coordinate drives both the paper and the camera.
// Only the resting position accepts story actions. Rollbacks have no side effects.
import {H,K,shoot,moods,makeScene} from './stage.js';
import {bindBook} from './binding.js';
import {title,chapters,landscape,clamp,ease} from './world.js';
import {listen,cue,toggle,hush} from './audio.js';
document.title=title;
const reviewing=new URLSearchParams(location.search).has('review');
const book=makeScene(bindBook,title),sets=chapters.map(()=>null),jobs=new Map();
function prepare(n){
 if(jobs.has(n))return jobs.get(n);
 const job=window.loadArt(n).then(()=>{sets[n-1]=makeScene(landscape,chapters[n-1],n-1)})
   .catch(e=>{jobs.delete(n);throw e});
 jobs.set(n,job);return job
}
await prepare(1);
if(reviewing)for(let n=2;n<=sets.length;n++)await prepare(n);
let pending=0,version=0,animating=false;
book.root.visible=true;
const $=id=>document.getElementById(id), root=document.documentElement, hud=document.querySelector('aside');
const reduced=matchMedia('(prefers-reduced-motion:reduce)'), mix=(a,b,k)=>a+(b-a)*k;
const last=sets.length, atPage=x=>Math.min(last,Math.max(0,x)), idx=()=>Math.max(0,Math.round(page)-1);
const lamp=new K.T.Vector3(), memory=sets.map(()=>-1);
let page=0,zoom=0,move=null,drag=null,freeze=false,clock=0,mode='',current=-1;
const idle=()=>!move&&!drag&&!freeze&&!pending&&!animating;
function cancelWait(){++version;pending=0;$('wait').hidden=true;hud.inert=false}
async function waitFor(to){
 const id=++version;
 pending=to;$('notice').textContent='下一页正在展开…';$('retry').hidden=true;
 $('wait').hidden=false;hud.inert=true;$('cancel').focus();
 try{
   await prepare(to);
   if(id===version){cancelWait();go(to,0,1.38,'page')}
 }catch(e){
   if(id===version){$('notice').textContent=e.message;$('retry').hidden=false}
 }
}
$('cancel').onclick=cancelWait;$('retry').onclick=()=>waitFor(pending);
function display(){
 const p=Math.round(page), c=chapters[idx()];
 const state=move||drag||animating||page!==p?'motion':p===0?'cover':zoom<.99?'spread':memory[p-1]>=0?'reply':'close';
 if(mode===state&&current===p)return;
 mode=state;current=p;root.dataset.mode=mode;root.dataset.page=p;
 const busy=mode==='motion',wide=mode==='spread',cover=mode==='cover',reply=mode==='reply';
 hud.style.visibility=busy?'hidden':'';
 $('prev').disabled=!wide||p<=1;$('next').disabled=!wide||p>=last;$('back').disabled=cover;
 $('label').textContent=cover?title:reply?c.answer:c.name;
 $('action').textContent=cover?'翻开书页':wide?c.enter:reply?'回到书页':c.act;
 $('mark').hidden=!wide&&mode!=='close';$('mark').setAttribute('aria-label',wide?c.enter:c.act);
 if(wide&&p<last&&!freeze)prepare(p+1).catch(()=>{});
}
function go(to,near,duration,fx){
 const d=Math.max(Math.abs(to-page),Math.abs(near-zoom));
 if(d<.00001){page=to;zoom=near;display();return}
 if(fx){hush();cue(fx)}
 move={p:page,q:zoom,to,near,t:0,d:reduced.matches?.095:duration*(.36+.64*d)};
 display()
}
function flip(step){
 if(!idle()||zoom>0)return;
 const to=atPage(page+step);if(to&&!sets[to-1])return waitFor(to);if(to!==page)go(to,0,1.38,'page')
}
function leave(){
 if(!idle())return;
 if(zoom>0){hush();go(page,0,.86)}
 else flip(-1)
}
function act(){
 if(!idle())return;
 listen();
 if(!page)flip(1);
 else if(!zoom)go(page,1,1.12,'near');
 else if(memory[idx()]>=0)leave();
 else {memory[idx()]=0;animating=true;hush();cue(chapters[idx()].sound);display()}
}
$('action').onclick=act;$('mark').onclick=act;$('back').onclick=leave;
$('prev').onclick=()=>flip(-1);$('next').onclick=()=>flip(1);
$('sound').onclick=()=>{const on=toggle();$('sound').textContent=on?'静音':'开声音';$('sound').setAttribute('aria-pressed',String(!on))};
addEventListener('pointerdown',e=>{if(!e.target.closest('button#sound'))listen()},{capture:true});
addEventListener('keydown',e=>{
 if(pending&&e.key==='Escape'){cancelWait();return}
 if(e.repeat||e.altKey||e.metaKey||e.ctrlKey||!idle())return;
 listen();
 if(e.key==='Escape')leave();
 else if(e.key==='ArrowLeft')flip(-1);
 else if(e.key==='ArrowRight')flip(1);
 else if((e.key==='Enter'||e.key===' ')&&!e.target.closest('button'))act();
 else return;
 e.preventDefault()
});
const canvas=H.renderer.domElement;
canvas.onpointerdown=e=>{
 if(!idle()||!e.isPrimary||e.button!==0)return;
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,origin:page,z:zoom,dist:0,started:false};
 canvas.setPointerCapture(e.pointerId)
};
canvas.onpointermove=e=>{
 const d=drag;if(!d||d.id!==e.pointerId)return;
 const x=d.x-e.clientX,y=e.clientY-d.y;
 d.dist=Math.max(d.dist,Math.hypot(x,y));
 if(d.dist<7)return;
 if(!d.started&&(d.z?Math.abs(x)>y:Math.abs(y)>Math.abs(x)))return;
 d.started=true;
 if(d.z)zoom=1-clamp(y/(innerHeight*.56));
 else {
   const offset=Math.min(1,Math.max(-1,x/(innerWidth*.62)));
   d.blocked=offset>0&&d.origin<last&&!sets[d.origin]?offset:0;
   page=d.blocked?d.origin:atPage(d.origin+offset)
 }
 display()
};
function end(cancel,e){
 const d=drag;if(!d||(e&&d.id!==e.pointerId))return;
 drag=null;
 if(!cancel&&d.blocked>.32){display();waitFor(d.origin+1);return}
 if(!cancel&&d.dist<7&&!d.origin){act();return}
 const far=!cancel&&Math.abs(d.origin-page)>.32;
 if(d.z){if(!cancel&&zoom<.61)hush();go(d.origin,cancel||zoom>=.61?1:0,.62)}
 else go(d.origin+(far?Math.sign(page-d.origin):0),0,.87,far?'page':null)
}
canvas.onpointerup=e=>end(false,e);
canvas.onlostpointercapture=canvas.onpointercancel=e=>end(true,e);
addEventListener('blur',()=>end(true));
addEventListener('resize',()=>end(true));
document.addEventListener('visibilitychange',()=>{if(document.hidden){end(true);hush()}});
H.setCameraController((t,dt,ctx)=>{
 if(!freeze&&!document.hidden){
   clock+=dt;memory.forEach((a,i)=>{if(a>=0)memory[i]+=dt});
   if(animating&&memory[idx()]>=(chapters[idx()].hold??.8)){animating=false;display()}
   if(move){
     const m=move;m.t+=dt;const k=ease(0,m.d,m.t);
     page=mix(m.p,m.to,k);zoom=mix(m.q,m.near,k);
     if(k===1){page=m.to;zoom=m.near;
       if(m.q>0&&!zoom)memory[idx()]=-1;
       move=null;display()}
   }
 }
 const i=idx(), what=sets[i], slot=Math.floor(page),f=page-slot,open=ease(0,.71,page);
 const mid=slot>0&&f>=.27&&f<=.73,q=mid?ease(.27,.73,f):-1;
 const lift=page<1?ease(.71,1,page):1-ease(0,.27,Math.abs(page-i-1));
 const day=mid?mix(chapters[slot-1].day,chapters[slot].day,q):chapters[i].day;
 H.mixMood(page<1?moods.cover:moods.night,page<1?(day?moods.day:moods.night):moods.day,page<1?open:day);
 book.lining(mid?sets[slot-1].ground:open<1?sets[0].ground:null,mid?sets[slot].ground:null);
 book.corners(zoom?0:.43,zoom||page===last?0:.59);book.update(open,q,day*open,zoom);
 for(const s of sets)if(s)s.root.visible=s===what&&open>=1&&!mid;
 if(what.root.visible){
   for(const h of what.hinges){
     const k=ease(h.lag,1,lift);h.reset(k);h.group.visible=k>.003;
     h.group.scale.y=.02+.98*ease(.01,.677,k);h.group.scale.z=.07+.93*ease(.01,.733,k);
   }
   what.update(clock,Math.max(0,memory[i]),reduced.matches,zoom,ctx.camera.aspect)
 }
 const a=ctx.camera.aspect, [look,span,pitch,yaw]=what.inside;
 const wide=[5.13*(1-open),2.34*open,.37];
 const height=mix(Math.max(17.65,13.3/a),Math.max(17.48,25.1/a),open)+(mid?Math.sin(Math.PI*q)*4.7:0)+2.15*Math.sin(Math.PI*open);
 shoot(ctx,wide.map((v,j)=>mix(v,look[j],zoom)),mix(height,Math.max(span,10/a),zoom),mix(mix(62,32,open),pitch,zoom),mix(-6*(1-open),yaw,zoom));
 if(mode==='spread'||mode==='close'){
   (mode==='close'?what.touch||what.mark:what.mark).getWorldPosition(lamp).project(ctx.camera);
   $('mark').style.left=50*(1+lamp.x)+'%';$('mark').style.top=50*(1-lamp.y)+'%'
 }
});
if(reviewing)window.bookSeek=({page:p=0,zoom:z=0,age=-1,time=0}={})=>{
 freeze=true;animating=false;move=drag=null;hush();page=atPage(p);zoom=page>=1&&Number.isInteger(page)?clamp(z):0;
 clock=time;memory.fill(-1);memory[idx()]=age>0?age:-1;
 display();window.__papercraft.step(0)
};
display();H.start();
requestAnimationFrame(()=>{hud.hidden=false;$('status').hidden=true});
