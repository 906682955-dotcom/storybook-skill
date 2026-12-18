// All cues are synthesized locally. Voice changes never recreate the audio context.
let ac,master,lit=true,epoch=0;
const tails=new Set();
export function listen(){
 if(!lit || !window.AudioContext) return;
 try{
  if(!ac){ac=new AudioContext();master=ac.createGain();master.connect(ac.destination);master.gain.value=.42}
  if(ac.state==='suspended')ac.resume().catch(()=>{});
 }catch{}
}
export function hush(){
 ++epoch;
 for(const src of tails){try{src.stop()}catch{}}
 tails.clear()
}
export function toggle(){
 lit=!lit;
 if(!lit)hush();else listen();
 return lit
}
export function cue(id){
 if(!lit || !ac || document.hidden)return;
 const start=ac.currentTime,now=epoch;
 const finish=o=>{tails.add(o);o.onended=()=>{tails.delete(o);o.disconnect()}};
 if(id==='page'){
  const n=ac.sampleRate*.34|0,buffer=ac.createBuffer(1,n,ac.sampleRate),y=buffer.getChannelData(0);
  let seed=193;for(let i=1;i<n;i++){seed=seed*16807%2147483647;y[i]=.77*y[i-1]+.14*(seed/1073741824-1)*Math.sin(Math.PI*i/n)**1.8}
  const src=ac.createBufferSource();src.buffer=buffer;
  const eq=ac.createBiquadFilter();eq.frequency.setValueAtTime(620,start);eq.frequency.exponentialRampToValueAtTime(2750,start+.27);
  finish(src);src.connect(eq).connect(master);src.start();return
 }
 const song=({near:[392,587.33],signal:[392,493.88,587.33],reply:[587.33,493.88,392,783.99]})[id];
 song?.forEach((f,j)=>{
   const t=start+j*.26,g=ac.createGain(),o=ac.createOscillator();
   o.type='sine';o.frequency.value=f;g.gain.value=0;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.24,t+.022);g.gain.exponentialRampToValueAtTime(.0001,t+1.18);
   finish(o);o.connect(g).connect(master);if(now===epoch){o.start(t);o.stop(t+1.23)}
 })
}
