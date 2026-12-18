// The desk, the two board covers, the sewn page blocks and the turning flyleaf.
export function bindBook(K,root,title){
 const {box,card,poly,disc,bar,print,group,sprite,halo,dynamic,T}=K;
 const pi=Math.PI,cos=Math.cos,sin=Math.sin,tau=pi*2;
 const flat=o=>(o.rotation.x=-pi/2,o);
 const cream='#ffedcc',rose='#d97477',leaf='#538982',teal='#3a6971',navy='#2d3958';
 let rand=1139;
 const r=()=>((rand=rand*16807%2147483647)/2147483647);
 const tableMat=print('indigo cloth',1536,1536,(g,w,h)=>{
   g.fillStyle='#384963';g.fillRect(0,0,w,h);
   for(let i=0;i<6300;i++){
     g.fillStyle=i%2?'#92ada70a':'#12092e0a';
     g.fillRect(r()*w,r()*h,r()*184,.3+r()*2);
   }
   for(let i=0;i<4000;i++){
     const x=r()*w,y=r()*h;
     g.fillStyle=i%6===1?'#f5d8b488':'#b4c9de33';
     g.save();g.translate(x,y);g.rotate(r()*pi);g.fillRect(-.35,-.66,.72+r()*.6,.8+r());g.restore()
   }
 });
 const surface=box(root,0,-.865,0,94,.25,90,tableMat);
 // Tear-off envelope and hand folded poppies.
 function star(g,x,y,z,s,ink){
    const points=Array.from({length:8},(_,i)=>[cos(i*pi/4)*s*(i%2?.28:.86),sin(i*pi/4)*s*(i%2?.28:1.2)]);
    return flat(poly(g,x,y,z,points,ink,.024))
 }
 function pos(x,z,a){const g=group(root,x,-.713,z);g.rotation.y=a;return g}
 function envelope(x,z,a){
   const g=pos(x,z,a);
   flat(card(g,0,.04,0,4.23,2.85,'#f2c5a5',.08,.085));
   flat(poly(g,0,.099,0,[[-2.1,1.39],[.55,-.09],[-2.1,-1.4]],'#debfa8',.045));
   flat(poly(g,0,.099,0,[[2.1,1.4],[2.1,-1.4],[-.5,-.15]],'#ffe4bc',.045));
   flat(poly(g,0,.15,0,[[-2.1,-1.4],[0,.36],[2.1,-1.4]],cream,.052));
   flat(poly(g,0,.223,0,[[-2.1,1.41],[2.1,1.41],[0,-.44]],'#ffefd5',.08));
   flat(disc(g,0,.31,.14,.41,'#ab494a',.13,12));flat(disc(g,0,.4,.14,.305,rose,.065,12));star(g,0,.45,.14,.24,cream);
   for(const x of [-1,1])for(let i=0;i<4;i++)flat(card(g,1.89*x,.284,-.99+.58*i,.125,.36,i%2?'#de8383':'#6c8297',.025)).rotation.z=.32;
   return g
 }
 const letter=envelope(-4.39,4.1,-.32);
 const side=pos(14.4,4.7,-.22);
 flat(card(side,0,.083,0,3.54,4.5,cream,.098,.05));
 flat(card(side,0,.16,-.38,3.14,3.37,'#e2a29f',.026));
 star(side,0,.202,-.22,1.22,cream);
 flat(card(side,.22,.23,-2.19,1.18,.435,'#eaab6f',.042)).rotation.z=-.1;
 const petals=['#f6a39c','#ffd0ba','#fff3cf','#f8bec5','#fff0df'];
 function bloom(p,x,y,z,s,i){
   const q=group(p,x,y,z);q.rotation.x=-pi*.44;q.rotation.z=1.42*i;q.scale.setScalar(s);
   for(let j=0;j<6;j++){
     const pet=group(q);pet.rotation.z=j*pi/3;
     const k=group(pet);k.rotation.x=.24+.34*r();
     for(const sign of [-1,1]){
       const a=poly(k,0,0,0,[[0,0],[.32*sign,.39],[.29*sign,.71],[.09*sign,.84],[0,.79]],petals[(i+(sign===1?1:0))%5],.036);a.rotation.y=sign*.32
     }
   }
   disc(q,0,0,.196,.205,'#f19d53',.168,8);
   for(let i=0;i<6;i++)disc(q,.125*cos(i*pi/3),.125*sin(i*pi/3),.305,.054,cream,.04,7)
 }
 function branch(x,z,angle,scale){
   const g=pos(x,z,angle);g.scale.setScalar(scale);
   let prev=[-.1,.12,2.6];
   for(let i=0;i<6;i++){
     const h=.18+i*.09,q=[.45*sin(i),h,1.68-i*.84];bar(g,prev,q,.079,'#7b7056');prev=q;
     for(const sign of [-1,1]){
       const arm=[q[0]+sign*(.4+.85*r()),h+.09,q[2]-.55];bar(g,q,arm,.053,leaf);
       const blade=group(g,...arm);blade.rotation.x=-1.26;blade.rotation.z=-sign*(.35+r());
       for(const n of [-1,1])poly(blade,0,0,0,[[0,0],[n*.27,.47],[n*.215,.82],[0,1.28]],n===1?leaf:teal,.049).rotation.y=.39*n;
       if(i%2===(sign>0?1:0))bloom(g,...arm,.66+.6*r(),i%4)
     }
   }
   return g
 }
 const decor=[branch(13.96,-3.38,-.83,1.29),branch(-14.8,2,-.27,1.35),branch(-13,-8,.95,1.46)];
 decor.forEach(dynamic);
 const sprig=branch(12.99,-1.67,-1.21,.94);
 const bloom2=branch(-4,-8,-.93,.84);
 // Octagonal lantern: pleated warm shade with individual panels.
 const lantern=pos(-5.8,-3.08,0);
 function lampCap(r,h,c,d){flat(disc(lantern,0,h,0,r,c,d,24))}
 lampCap(1.33,.12,navy,.21);lampCap(1.27,.265,'#ca8260',.081);lampCap(1.17,.345,'#e5ae71',.108);
 lampCap(.74,.45,'#b15950',.15);lampCap(.21,1.54,'#edb064',2.16);
 const lightMat=print('light stock',64,64,g=>{g.fillStyle='#fff5d3';g.fillRect(0,0,64,64)});lightMat.emissive.set('#ffbb72');lightMat.emissiveIntensity=1.55;
 const shade=24;
 for(let i=0;i<shade;i++){
   const g=group(lantern);g.rotation.y=i*tau/shade;
   const a=poly(g,0,2.38,1.81,[[-.248,0],[.248,0],[.135,2.19],[-.135,2.19]],i%2?lightMat:'#ffbb71',.049);
   a.rotation.x=-.416;bar(g,[-.24,2.36,1.81],[-.127,4.395,.92],.045,'#f39f6c')
 }
 lampCap(.96,4.395,lightMat,.075);lampCap(.21,4.51,'#da8358',.17);
 const light=new T.PointLight('#ffad69',20,12,1.52);lantern.add(light);light.position.set(.74,1.76,.45);
 flat(halo(lantern,0,.048,0,12,12,'#ff974d',.53));
 for(let i=0;i<94;i++){
   const x=-20+41*r(),z=r()*23-12;
   if(Math.abs(x)<10.5&&Math.abs(z)<7.5)continue;
   star(root,x,-.704,z,.06+.16*r(),[cream,'#f19d92','#ffc765','#8da5ae'][i%4])
 }
 for(let i=0;i<28;i++){
   const x=(i%3===1?-1:1)*(11+6*r()),z=r()*15-8;
   const q=flat(poly(root,x,-.688,z,[[0,0],[.14,.14],[.12,.25],[0,.36],[-.135,.18]],petals[i%5],.028));q.rotation.z=r()*tau
 }
 const fly=dynamic(group(root)),board=dynamic(group(root)),left=dynamic(group(root)),right=group(root);
 dynamic(lantern);dynamic(letter);dynamic(bloom2);dynamic(sprig);
 // Both blocks have real edges, guards, a cloth spine and individual signatures.
 for(const side of [-1,1]){
   const g=side>0?right:left;
   const x=side*5.095;
   flat(card(g,x,-.571,0,10.41,13.695,'#304668',.231,.158));
   flat(card(g,x,-.434,0,10.29,13.57,'#cd826b',.074,.128));
   for(let i=0;i<8;i++){
     const W=10.074+.022*(i%3);
     flat(card(g,x,-.366+i*.046,0,W,13.25+.017*(i%3),[cream,'#e6bf93','#ffe8c6','#f6d7a2'][i%4],.045,.074))
   }
   flat(card(g,x,-.028,0,10.16,13.33,'#f6dca9',.047,.088))
 }
 box(root,0,-.343,0,.433,.662,13.66,'#435578');
 const cover=print('Cover',900,1200,(g,w,h)=>{
   if(K.images.cover){g.drawImage(K.images.cover,0,0,w,h);return}
   g.fillStyle='#214656';g.fillRect(0,0,w,h);g.strokeStyle='#e9bc70';
   for(const d of [29,40]){g.lineWidth=d<33?4:1.6;g.strokeRect(d+9,d,w-2*d-6,h-2*d)}
   g.save();g.translate(454,676);
   g.beginPath();g.arc(0,0,297,0,tau);g.clip();
   g.fillStyle='#407f91';g.fillRect(-320,-320,640,640);
   g.fillStyle='#ffe8a6';g.beginPath();g.arc(-99,-111,123,0,tau);g.fill();
   function shape(c,pts){g.fillStyle=c;g.beginPath();for(const p of pts)g.lineTo(...p);g.closePath();g.fill()}
   shape('#253a51',[[-345,81],[-95,7],[94,54],[320,-68],[320,350],[-350,350]]);
   shape('#ffedbd',[[29,69],[57,-109],[120,-109],[146,77]]);
   for(let n=0;n<3;n++){const y=n*58;shape('#d85e44',[[52-y*.15,-86+y],[126+y*.15,-58+y],[130+y*.15,-31+y],[48-y*.15,-59+y]])}
   g.fillStyle='#f6ac4d';g.fillRect(57,-158,61,48);
   g.fillStyle='#26314c';g.fillRect(38,-115,101,11);shape('#9e3736',[[36,-158],[88,-197],[137,-158]]);
   shape('#ffedab',[[57,-140],[-310,-199],[-310,-15]]);
   for(let j=0;j<7;j++){
     g.save();g.translate(-350,65+j*39);g.beginPath();g.moveTo(0,350);
     for(let i=0;i<100;i++)g.lineTo(i*7,sin(i*.126+j*1.38)*19);
     g.lineTo(710,350);g.fillStyle=['#8ac0ba','#36788b','#f2daa0','#368493','#29586f','#96d2cb','#244e68'][j];g.fill();g.restore()
   }
   g.restore();g.lineWidth=5;g.beginPath();g.arc(454,676,297,0,tau);g.stroke();
   g.fillStyle='#ffefc7';g.textAlign='center';g.font='bold '+Math.min(148,675/Math.max(1,Array.from(title).length))+'px "Songti SC",serif';
   g.fillText(title,455,252,720);g.font='32px Georgia,serif';g.fillText('✦    ✧    ✦',455,1092);
 });
 for(const [x,z,s] of [[1.44,-3.1,.33],[8.54,-3.89,.21],[8.92,3.75,.31],[1.86,4.67,.16]])star(board,x,.38,z,s,'#ffd77d');
 flat(card(board,5.135,.115,0,10.35,13.679,'#424e78',.23,.165));
 flat(card(board,5.135,.264,0,10.329,13.652,cover,.094,.16));
 flat(card(board,.065,.18,0,.25,13.64,'#757aaa',.253,.095));
 flat(card(board,.404,.319,0,.021,13.58,'#ffcea8',.016));
 const endleaf=flat(card(board,5.08,-.026,0,10.25,13.436,cream,.05,.118));
 // Both prints, borders and cut edges share the same arc-length samples.
 // The free edge leads the gutter during the first half and settles last.
 const stock=K.material('#ffefd3'),trim=K.material('#c78b67');
 const X=9.97,Z=6.468,W=10.073,D=6.61;
 const cols=Array.from({length:29},(_,j)=>X*j/28).concat(W);
 const rows=[-D,-6.58,-6.54,-Z,-6.368,-6.34];
 for(let j=1;j<9;j++)rows.push(6.34*(j*.25-1));
 rows.push(6.34,6.368,Z,6.54,6.58,D);
 const nx=cols.length,nz=rows.length,n=nx*nz;
 const groups=[[],[],[],[]],edges=[],coords=[];
 function quad(list,a,b,c,d){list.push(a,b,d,b,c,d)}
 for(let side=0;side<2;side++)for(let v=0;v<nz;v++)for(let u=0;u<nx;u++){
   const x=cols[u],z=rows[v],i=side*n+v*nx+u;
   coords.push(side?1-x/X:x/X,.5-z/(Z*2));
   if(u===nx-1||v===nz-1)continue;
   const j=(u>=nx-2||v<3||v>=nz-4)?2:(v===4||v===nz-6)?3:side;
   if(side)quad(groups[j],i,i+1,i+nx+1,i+nx);
   else quad(groups[j],i,i+nx,i+nx+1,i+1)
 }
 const rim=[];
 for(let u=0;u<nx-1;u++)rim.push(u);
 for(let v=0;v<nz-1;v++)rim.push(v*nx+nx-1);
 for(let u=nx-1;u>0;u--)rim.push(n-nx+u);
 for(let v=nz-1;v>0;v--)rim.push(v*nx);
 for(let k=0;k<rim.length;k++){
   const i=n*2+2*k,j=n*2+2*((k+1)%rim.length);
   edges.push(rim[k],rim[k]+n);coords.push(.25*k,0,.25*k,.08);
   quad(groups[2],i,j,j+1,i+1)
 }
 const geo=new T.BufferGeometry(),idx=[];
 for(let j=0;j<groups.length;j++){
   geo.addGroup(idx.length,groups[j].length,j);idx.push(...groups[j])
 }
 const points=new T.BufferAttribute(new Float32Array(coords.length*1.5),3).setUsage(T.DynamicDrawUsage);
 geo.setAttribute('position',points);geo.setAttribute('uv',new T.Float32BufferAttribute(coords,2));geo.setIndex(idx);
 geo.boundingSphere=new T.Sphere(new T.Vector3(),12.4);
 const sheet=dynamic(new T.Mesh(geo,[stock,stock,stock,trim]));
 sheet.name='Flexible flyleaf';sheet.castShadow=sheet.receiveShadow=true;fly.add(sheet);
 let lastPage=-1;
 function bend(page){
   if(lastPage===page)return;
   lastPage=page;
   const angle=page*pi,lift=sin(angle),turn=cos(angle);
   for(let v=0;v<nz;v++){
     const z=rows[v],q=z/D,corner=Math.max(0,Math.abs(z)-D+.096);
     let x=0,y=0,prev=0,dx=1,dy=0;
     for(let u=0;u<nx;u++){
       const s=u===nx-1?W-.096+Math.sqrt(Math.max(0,.096*.096-corner*corner)):cols[u];
       const t=(s+prev)*.5/W;
       // Integrating tangent angles keeps print scale nearly invariant. The
       // slight corner bias lets the lower edge lift ahead of the far edge.
       const a=lift*(turn*(.79*(2*t-1)+.206*q*t)+.152*cos(tau*t)+.106*q*t*t);
       dx=cos(a);dy=sin(a);x+=dx*(s-prev);y+=dy*(s-prev);prev=s;
       const i=v*nx+u;
       points.setXYZ(i,x-.018*dy,y+.018*dx,z);
       points.setXYZ(i+n,x+.018*dy,y-.018*dx,z)
     }
   }
   for(let i=0;i<edges.length;i++)points.copyAt(n*2+i,points,edges[i]);
   points.needsUpdate=true;geo.computeVertexNormals()
 }
 bend(0);
 // A tiny curled dog-ear. The arc starts tangent to the printed carpet
 // and turns over, leaving the tip just above the page and a real shadow.
 function corner(side){
   const node=dynamic(group(root,side*9.561,.064,6.124)),base=new T.BufferGeometry();
   const p=[],uv=[],index=[];
   const a=.74,k=Math.SQRT1_2;
   let y=0,out=0;
   for(let i=0;i<=18;i++){
     const t=i/18;
     if(i){
       const angle=3.468*Math.min(1,(i-.5)/9.3);
       y+=a*sin(angle)/18;out+=a*cos(angle)/18
     }
     const span=a*(1-t);
     for(const sign of [-1,1]){
       p.push(side*k*(out+sign*span),y,k*(out-sign*span));uv.push(.5+.5*sign*(1-t),t)
     }
     if(i)quad(index,2*i-2,2*i-1,2*i+1,2*i)
   }
   base.setAttribute('position',new T.Float32BufferAttribute(p,3));
   base.setAttribute('uv',new T.Float32BufferAttribute(uv,2));base.setIndex(index);base.computeVertexNormals();
   const warm=K.material('#fff1cf'),ivory=warm.clone();
   ivory.side=T.DoubleSide;ivory.onBeforeCompile=warm.onBeforeCompile;
   ivory.customProgramCacheKey=warm.customProgramCacheKey;
   ivory.emissive.set('#ffd197');ivory.emissiveIntensity=.168;
   const curl=new T.Mesh(base,ivory);curl.castShadow=curl.receiveShadow=true;node.add(curl);
   return node
 }
 const ears=[corner(-1),corner(1)],strength=[0,0];
 let flatOpen=false;
 function showCorners(){
   for(let i=0;i<2;i++){
     const v=strength[i],q=ears[i];
     q.visible=flatOpen&&v>.015;
     if(q.visible)q.scale.set(v,Math.sqrt(v),v)
   }
 }
 function corners(l,r){
   strength[0]=Math.max(0,Math.min(1,+l||0));
   strength[1]=Math.max(0,Math.min(1,+r||0));
   showCorners()
 }
 const mark=flat(poly(root,7.03,-.205,6.96,[[-.306,1],[.306,1],[.306,-.94],[0,-.69],[-.306,-.94]],'#d8656d',.083));
 star(root,7.03,-.141,7.32,.196,'#ffdf9e');
 // The two faces turn with the paper. The fixed halves underneath already carry
 // the adjacent page's ground print, so the map stays continuous at the seam.
 const inkPlate=(parent,x,y)=>{
   const plane=flat(card(parent,x,y,0,9.968,12.936,cover,.009));
   plane.castShadow=false;plane.visible=false;return plane
 };
 const fixedL=inkPlate(root,-4.986,.029),fixedR=inkPlate(root,4.986,.029),
       endpaper=inkPlate(board,4.986,-.082);
 function half(art,side,mirrored=false){
   return print(art.name+side+mirrored,800,1040,(g,w,h)=>{
     if(mirrored){g.translate(w,0);g.scale(-1,1)}
     const source=art.map.image,W=source.width/2;
     g.drawImage(source,side==='r'?W:0,0,W,source.height,0,0,w,h)
   })
 }
 function lining(front,back=null){
   fixedR.visible=!!front;fixedL.visible=!!back;
   endpaper.visible=!!front&&!back;
   if(!back)sheet.material[0]=sheet.material[1]=stock;
   if(!front)return;
   fixedR.material=half(back||front,'r');
   if(back){
     fixedL.material=half(front,'l');
     sheet.material[0]=half(front,'r');
     sheet.material[1]=half(back,'l')
   }else endpaper.material=half(front,'l')
 }
 const daylightTone=new T.Color(6.1,3.35,2.07),eveningTone=new T.Color(1,1,1);
 return {lining,corners,update(open,page=-1,daylight=0,zoom=0){
   for(const plant of decor)plant.position.y=-.713-zoom*3.5;
   board.rotation.z=open*pi;board.visible=open<.999;board.position.y=.022+.04*Math.sin(open*pi);
   fly.visible=page>=0;flatOpen=open>=.999&&!fly.visible;showCorners();
   if(fly.visible){fly.rotation.z=page*pi;fly.position.y=.059;bend(page);
     // Half a sheet of settling on either page block keeps the ruled lines
     // level across the gutter at both stops of the hinge.
     const shift=.02175*cos(page*pi);
     fixedL.position.y=.05075+shift;fixedR.position.y=.05075-shift
   }else fixedL.position.y=fixedR.position.y=.029;
   left.visible=open>.50;left.scale.x=Math.max(.0001,Math.min(1,-Math.cos(open*pi)));
   left.scale.y=.3+.7*left.scale.x;
   lantern.position.x=-5.54-open*8.59-zoom*11;letter.position.x=-4.33-open*9-zoom*6;
   bloom2.position.x=-3.15-open*6;sprig.position.x=13.16+open*3+zoom*8;
   light.intensity=(1-daylight*.72)*21;
   tableMat.color.copy(eveningTone).lerp(daylightTone,daylight);
   lightMat.emissiveIntensity=1.42*(1-.95*daylight);
 }};
}

