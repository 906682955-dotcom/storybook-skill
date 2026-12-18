// Replace these two short object-led scenes. Keep identifiers stable when reordering.
// The order comes from the array. A scene provides an anchor, an inside camera,
// a printed ground for the bending page and a seekable update function.
export const title='回信';
export const chapters=[
 {name:'海角',enter:'靠近灯塔',act:'点亮航灯',answer:'海风把光送了出去。',place:'cape',sound:'signal',hold:.75,day:0},
 {name:'归途',enter:'走近小屋',act:'举起回信',answer:'窗里的灯也亮了。',place:'vale',sound:'reply',hold:1.48,day:1}
];
const {sin,cos,PI,min,max}=Math;
export const clamp=x=>max(0,min(1,x));
export function ease(a,b,v){const q=clamp((v-a)/(b-a));return q*q*(3-2*q)}
export function landscape(K,root,info,i){
 const {group,box,poly,disc,card,bar,hinge,halo,dynamic,print,T}=K;
 const day=info.day,sea=info.place==='cape',x0=sea?-2.32:1.66;
 let seed=652+i;
 const r=()=>((seed=seed*16807%2147483647)/2147483647);
 const navy='#242f50',cream='#fff2d1',ink='#365479',warm='#e06d4d',sun='#ffcc6b';
 const ground=print('map-'+i,1332,864,(g,w,h)=>{
  g.fillStyle=sea?'#285478':'#9fba76';g.fillRect(0,0,w,h);
  for(let j=0;j<1650;j++){
    g.fillStyle=(sea?['#cccddd55','#71ccca72','#335678bb']:['#fff9ce63','#6a944a69','#ebd65d71'])[j%3];
    g.fillRect(r()*w,r()*h,(sea?14:4)+r()*(sea?53:12),1+2*r())
  }
  function land(color,points){
   g.beginPath();g.fillStyle=color;for(const p of points)g.lineTo(...p);g.closePath();g.fill()
  }
  for(let j=0;j<4;j++){
   const pts=Array.from({length:36},(_,k)=>[k*39,408+76*sin(k*.31)+54*cos(k*.409)+j*15]);
   land((sea?['#499770','#e4b35b','#f8d89c','#9edfd8']:['#66976c','#79ab68','#e0c268','#8cab62'])[3-j],[[0,0],[w,0],...pts.reverse()])
  }
  if(!sea){
   g.strokeStyle='#f6daa6';g.lineWidth=91;g.beginPath();g.moveTo(w*.57,h*.49);g.bezierCurveTo(w*.56,h*.71,w*.24,h*.67,w*.42,h*1.15);g.stroke()
  }
  g.fillStyle='#fbf3d1';g.fillRect(0,0,w,13);g.fillRect(0,0,13,h);g.fillRect(w-13,0,13,h);g.fillRect(0,h-13,w,13);
 });
 const floor=card(root,0,.047,0,19.94,12.94,ground,.012);floor.rotation.x=-PI/2;floor.castShadow=false;
 function rise(x,z,delay){return hinge(root,x,.069,z,delay)}
 function ridge(z,high,amp,color,phase){
  const mountain=rise(0,z,.17-.022*z);
  const pts=[[-9.67,0],[9.67,0]];
  for(let j=32;j>=0;j--){
    const x=j/32*19.34-9.67;
    pts.push([x,Math.max(.23,high+amp*(sin(phase+x*.73)+.32*cos(x*2.44+phase))-.019*x*x)])
  }
  poly(mountain,0,0,0,pts,color,.073)
 }
 // Rear stock and side returns slide out behind the spread as the lens comes down.
 const wings=dynamic(group(root,0,0,0));
 const back=box(wings,0,5.9,-6.13,55,12,.074,sea?'#283d65':'#92cacc');back.castShadow=false;
 const field=box(wings,0,-.021,-3,55,.065,7,sea?'#35705c':'#85a169');field.castShadow=false;
 const fringe=box(wings,0,-.023,2,55,.066,5,sea?'#285478':'#9fba76');fringe.castShadow=false;
 const sky=rise(0,-5.94,.29);
 poly(sky,0,0,0,[[-9.76,0],[9.76,0],[9.76,3.11],[9.4,4.48],[7.55,5.68],[4.34,6.43],[1.04,6.78],[-1.96,6.62],[-5.76,6.11],[-8.28,5.14],[-9.76,3.6]],sea?'#3c5981':'#8cc9c3',.088);
 const sunX=sea?4.4:-3.75;
 const glow=new T.MeshBasicMaterial({color:sea?'#ffe6ac':'#fff5c9'});
 disc(sky,sunX,4.49,.10,sea?.88:1.26,glow,.048,50);
 halo(sky,sunX,4.5,.16,5.26,5.26,'#ffce6e',.48);
 function sparkle(p,x,y,z,w,c){
  const a=Array.from({length:8},(_,j)=>[cos(j*PI/4)*w*(j%2?.23:.76),sin(j*PI/4)*w*(j%2?.23:1.15)]);
  return poly(p,x,y,z,a,c,.018)
 }
 for(let j=0;j<(sea?50:13);j++){
   const x=r()*16-8,y=2.8+r()*(3.53-.034*x*x);
   if(Math.hypot(x-sunX,y-4.49)>1.53)sparkle(sky,x,y,.107,.046+.077*r(),glow)
 }
 const clouds=[];
 for(const [x,y,w] of [[-5.8,3.67,3.1],[.87,4.3,2.31],[5.83,3.68,3.82],[-.84,5.67,1.62]]){
   const g=dynamic(group(sky,x,y,.203));clouds.push([g,x]);
   const c=sea?'#9ba8bf':'#fff6d9';
   card(g,0,0,0,w,.265,c,.081,.12);
   for(let j=-1;j<=1;j++)disc(g,w*j*.17,.127,.012+j*.015,(j===0?.116:.06)*w,c,.027,15)
 }
 ridge(-5.47,3.22,.72,sea?'#496890':'#6f9f98',.3);
 ridge(-4.64,2.50,.53,sea?'#344c78':'#618975',3);
 ridge(-3.85,1.56,.52,sea?'#295864':'#4c795d',1.85);
 function pine(x,z,h,n){
   const trunk=rise(x,z,.086-.015*z+r()*.05);
   box(trunk,0,h*.31,0,.116,h*.62,.104,'#714442');
   for(const a of [0,PI*.5]){
    const layers=group(trunk);layers.rotation.y=a+.18*sin(n);
    for(let k=0;k<3;k++){
     const s=h*(.24-.036*k);
     poly(layers,0,h*(.18+.20*k),.025*k,[[-s,0],[-s*.49,.062],[-s*.7,.105],[0,h*.42],[s*.7,.105],[s*.48,.052],[s,0],[0,-.046]],
       (sea?['#183748','#236572','#478779']:['#28584c','#54885b','#8eb858'])[k],.046)
    }
   }
 }
 for(let n=0;n<22;n++){
   const x=n<11?-8.82+n*.544:3.68+(n-11)*.5;
   if(Math.abs(x-x0)<1.8)continue;
   pine(x,-2.76+r()*1.5,1.25+r()*2.42,n)
 }
 const windows=[];
 function cottage(x,z,s,n,main=false){
   const h=rise(x,z,.131);h.rotation.y=main?-.225:.36*sin(x);
   const g=group(h);g.scale.setScalar(s);
   const roof=['#a73830','#c85341','#be622b','#9e5050'][n%4],wall=[cream,'#eccc86','#f0a987','#ffe7bc'][n%4];
   box(g,0,.666,0,2.22,1.32,1.55,wall);
   for(const side of [-1,1]){
    poly(g,0,1.31,side*.763,[[-1.1,0],[0,.962],[1.1,0]],wall,.062);
    const panel=group(g,0,2.28);panel.rotation.z=-side*.705;
    box(panel,side*.814,0,0,1.71,.124,1.92,roof);
    for(let k=0;k<4;k++)box(panel,side*(.265+k*.426),.082,0,.071,.071,1.94,'#f39569');
    box(g,side*1.074,.675,.796,.067,1.35,.086,'#974639');
    for(let j=0;j<5;j++)box(g,side*1.115,.17+j*.238,0,.016,.033,1.52,'#db9569')
   }
   box(g,.629,1.995,-.239,.288,.86,.298,'#a7583b');box(g,.629,2.451,-.239,.355,.101,.35,cream);
   disc(g,0,1.665,.813,.196,'#9e5341',.065);
   disc(g,0,1.665,.855,.12,glow,.034);
   card(g,-.582,.495,.805,.556,.99,'#417073',.079,.052);
   disc(g,-.414,.489,.877,.041,sun,.049);
   const w=group(g,.343,.784,.831);
   box(w,0,0,0,.917,.761,.064,'#8f5039');
   const pane=new T.MeshBasicMaterial({color:main?'#4a565f':'#ffd378'});
   box(w,0,0,.057,.78,.638,.055,pane);
   for(const [width,height] of [[.061,.64],[.78,.045]])box(w,0,0,.104,width,height,.044,cream);
   box(w,0,-.408,.025,1.035,.079,.213,roof);
   if(main)windows.push([w,pane]);
   return w
 }
 for(const [j,x] of (sea?[-6.36,1.83,3.62,5.97]:[-5.65,-3.95,6.54]).entries())cottage(x,-.81-r()*.62,.55+r()*.29,j);
 function lighthouse(){
   const g=rise(x0,-.77,.152);
   const n=12;
   function ledge(y,wide,thick,ink){const p=disc(g,0,y,0,wide,ink,thick,n);p.rotation.x=-PI/2}
   ledge(.132,1.28,.256,navy);ledge(.339,1.121,.15,cream);
   for(let k=0;k<n;k++){
    const f=group(g);f.rotation.y=(k+.5)*PI*2/n;
    for(let j=0;j<5;j++){
     const w=.951-j*.077,d=w-.077,y=.408+j*.813;
     const side=group(f,0,y,w);side.rotation.x=-.094;
     poly(side,0,0,0,[[-w*.272,0],[w*.272,0],[d*.272,.821],[-d*.272,.821]],j%2?warm:cream,.041)
    }
    const rail=group(f,0,0,.88);
    box(rail,0,4.791,0,.039,.514,.039,navy);
    box(rail,0,5.028,0,.493,.054,.051,navy);
   }
   ledge(4.52,1.06,.152,navy);ledge(4.638,.72,.085,warm);
   card(g,0,.85,.971,.531,.933,ink,.099,.154);
   for(const n of [2.33,3.85])disc(g,0,n,.859-(n-2.33)*.097,.157,navy,.076);
   const w=group(g,0,5.326,0);
   const lamp=new T.MeshBasicMaterial({color:'#e5af68'});
   ledge(5.326,.528,1.26,lamp);
   for(let i=0;i<7;i++)ledge(5.99+i*.123,.831-i*.115,.126,i%2?warm:'#bc493c');
   for(let i=0;i<6;i++)box(g,.558*cos(i*PI/3),5.328,.558*sin(i*PI/3),.064,1.33,.064,navy);
   sparkle(g,0,6.986,0,.248,glow);
   windows.push([w,lamp]);return w
 }
 const mark=sea?lighthouse():cottage(x0,.186,1.96,0,true);
 const pool=halo(mark,0,0,sea?.674:.16,sea?6.07:2.75,sea?6.07:2.75,'#ffbd45',0);
 const bulb=new T.PointLight('#ffb04c',0,7,1.8);mark.add(bulb);bulb.position.set(0,.139,sea?.866:.57);
 const boat=rise(2.11,3.22,.046);
 if(sea){
   poly(boat,0,0,0,[[-1.21,.47],[-.65,.01],[.65,.01],[1.18,.47]],warm,.117);
   bar(boat,[0,.3,0],[0,2.27,0],.049,'#583e4e');
   poly(boat,0,0,0,[[.084,2.21],[.084,.594],[.973,.594]],cream,.063);
   poly(boat,0,0,0,[[-.082,1.85],[-.819,.591],[-.082,.591]],'#ffbe69',.064);
   poly(boat,0,0,0,[[.014,2.36],[.544,2.18],[.014,2.048]],warm,.04);
   for(let j=0;j<7;j++){
    const w=rise(j*2.64-8.12,3.93+sin(1.682*j),.018);
    for(let n=0;n<3;n++)poly(w,-.74+n*.71,0,.08*n,[[-.47,0],[-.13,.214],[.06,.25],[.224,.163],[.135,.147],[.37,0]],n===1?cream:'#78cbc6',.037);
   }
 }else{
   for(let j=0;j<6;j++)pine(j<3?-8.5+j*1.4:5.33+(j-3)*1.35,2.2+.91*sin(j),1.96+.63*cos(j),j)
 }
 for(const sign of [-1,1])for(let j=0;j<11;j++){
  const p=rise(sign*(4.95+4.16*r()),sea?.44+r()*.84:3.8+r()*1.311,r()*.044);
  const h=.38+r()*.72;
  for(let k=-1;k<2;k++)poly(p,0,0,0,[[0,0],[k*.332-.136,.4*h],[k*.47,h*.87],[k*.331+.146,.421*h]],k===1?'#86b067':'#4f8769',.049).rotation.y=k*.355;
  disc(p,.044,h,.076,.16,j%3===0?sun:cream,.052,8);disc(p,.044,h,.124,.068,warm,.034,7)
 }
 // In a character-led scene, load isolated cutouts and keep their pose pivot at the sole.
 const actorBase=rise(sea?-.17:-1.63,sea?.036:2.494,.24);
 const actorKey=K.images['p'+(i+1)+'.actor']?'p'+(i+1)+'.actor':'actor'+i;
 const actor=K.images[actorKey]?K.sprite(actorBase,actorKey,0,.012,0,2.31):null;
 const poses=[];
 const mail='p'+(i+1)+'.courier';
 if(!sea&&!actor&&K.images[mail]){
   // Different widths, same floor. Millimetres of error here read as a sliding foot.
   for(const cell of [[6,0,515,887,243,881],[617,0,1140,887,877,881],[1200,0,1774,887,1471,881]]){
     poses.push(K.sprite(actorBase,mail,0,0,0,2.78,false,cell))
   }
 }
 const touch=sea?mark:group(actorBase,0,1.52,.12);
 return {ground,mark,touch,inside:sea?[[-.375,3.52,-.51],9.82,14,-3]:[[.38,2.165,1.21],6.92,11,3],
   update(t,age,low,zoom=0,aspect=1.78){
     const out=ease(.16,.94,zoom);
     wings.scale.set(.33+.67*out*Math.max(1,aspect/2.5),.31+.69*out,1);
     wings.visible=out>0;
     // The window answers only after the letter has actually reached the air.
     const on=sea?ease(0,.53,age):ease(.82,1.3,age),f=on*(low?1:.93+.07*sin(3.68*t));
     const pose=age<.21?0:age<.69?1:2;
     poses.forEach((o,j)=>{o.visible=j===pose});
     actorBase.rotation.z=low?0:-.032*Math.sin(PI*ease(.41,.87,age));
     windows[0][1].color.set(sea?'#c88741':'#3d5963').lerp(new T.Color('#fff5a5'),f);
     bulb.intensity=f*(sea?10:6);pool.material.opacity=f*(sea?.66:.4);
     if(actor)actor.rotation.z=low?0:.054*sin(PI*ease(.42,1.28,age));
     boat.rotation.z=low?0:sin(t*1.65)*.031;boat.position.x=low?0:.37*sin(t*.62);
     clouds.forEach(([g,x],i)=>g.position.x=x+(low?0:.419*sin(.26*t+i)));
   }};
}
