// A construction vocabulary for the unmodified popup-3d harness.
// Coordinates are centimetres. Y is up. Local +Z is the printed face.
import {makeCard,paperMaterial} from 'papercraft/lib/paperkit-3d.js';
export function makeKit(H,images){
 const T=H.THREE,{paper}=H,materials=new Map(),papers=new Map(),prints=new Map(),cuts=new Map(),poses=new Map();
 const parts=[],folds=[],dynamic=o=>{o.userData.articulated=true;return o};
 function add(p,o,x,y,z){o.position.set(x,y,z);if(p)p.add(o);return o}
 function group(p,x=0,y=0,z=0){return add(p,new T.Group(),x,y,z)}
 function hinge(p,x=0,y=0,z=0,delay=0){
   const obj=dynamic(group(null)),h=H.popup(null,null,{node:obj,x,z,height:4.7,parent:p,level:true,yaw:0});
   h.group.position.y=y;h.lag=delay;h.sceneRoot=anchor;
   dynamic(h.group);dynamic(h.pivot);folds.push(h);
   return obj
 }
 let anchor=null;
 function mat(ink){
   if(ink?.isMaterial)return ink;
   if(!materials.has(ink)){
     const m=paperMaterial({color:ink||'#f5deb2',map:paper.map,normalMap:paper.normalMap,normalScale:.33});
     m.userData.solid=true;materials.set(ink,m)
   }
   return materials.get(ink)
 }
 function texture(img){
   const t=new T.Texture(img);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.needsUpdate=true;return t
 }
 function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 function print(key,w,h,paint){
   if(!prints.has(key)){
     const c=canvas(w,h),g=c.getContext('2d');paint(g,w,h);
     g.save();g.resetTransform();g.globalCompositeOperation='source-atop';g.globalAlpha=.105;
     g.fillStyle=g.createPattern(paper.sheet,'repeat');g.fillRect(0,0,w,h);g.restore();
     const m=paperMaterial({map:texture(c),normalMap:paper.normalMap,normalScale:.26,alphaTest:.32});m.name=key;prints.set(key,m)
   }
   return prints.get(key)
 }
 function put(p,geo,x,y,z,ink){
   const o=add(p,new T.Mesh(geo,mat(ink)),x,y,z);o.castShadow=o.receiveShadow=true;o.userData.paperPiece=true;
   parts.push(o);return o
 }
 function box(p,x,y,z,w,h,depth,ink){
   const key=[w,h,depth,!!ink?.isMaterial].join('|');
   if(!papers.has(key)){
     const geo=new T.BoxGeometry(w,h,depth);geo.clearGroups();
     if(!ink?.isMaterial){
       const uv=geo.attributes.uv;
       for(let i=0;i<24;i++){const f=i>>3;uv.setXY(i,uv.getX(i)*(f===0?depth:w),uv.getY(i)*(f===1?depth:h))}
     }
     papers.set(key,geo)
   }
   return put(p,papers.get(key),x,y,z,ink)
 }
 function poly(p,x,y,z,points,ink,thick=.045){
   const painted=!!ink?.isMaterial;
   const k=points.join(';')+';'+thick+';'+painted;let geo=cuts.get(k);
   if(!geo){
     const m=mat(ink),piece=makeCard(points,{thickness:thick,materials:[m,m]});
     geo=piece.geometry;geo.clearGroups();geo.computeBoundingBox();
     const b=geo.boundingBox,a=geo.attributes.position,uv=geo.attributes.uv,n=geo.attributes.normal;
     for(let i=0;i<a.count;i++){
       const X=a.getX(i),Y=a.getY(i),Z=a.getZ(i);
       if(painted)uv.setXY(i,(X-b.min.x)/Math.max(.001,b.max.x-b.min.x),(Y-b.min.y)/Math.max(.001,b.max.y-b.min.y));
       else uv.setXY(i,Math.abs(n.getX(i))>.71?Z:X,Math.abs(n.getY(i))>.71?Z:Y)
     }
     geo.userData.cut=true;cuts.set(k,geo)
   }
   return put(p,geo,x,y,z,ink)
 }
 function card(p,x,y,z,w,h,ink,thick=.045,r=0){
   r=Math.min(w*.497,h*.497,r);
   if(r<.001)return box(p,x,y,z,w,h,thick,ink);
   const a=[];
   for(let i=0;i<4;i++)for(let j=0;j<=4;j++){
     const b=(i+j/4)*Math.PI*.5;
     a.push([(i===0||i===3?1:-1)*(w/2-r)+r*Math.cos(b),(i<2?1:-1)*(h/2-r)+r*Math.sin(b)])
   }
   return poly(p,x,y,z,a,ink,thick)
 }
 function disc(p,x,y,z,r,ink,thick=.045,segments=20){
   return poly(p,x,y,z,Array.from({length:segments},(_,i)=>[r*Math.cos(i*2*Math.PI/segments),r*Math.sin(i*2*Math.PI/segments)]),ink,thick)
 }
 function bar(p,a,b,w,ink,d=w){
   const u=new T.Vector3(...a),v=new T.Vector3(...b),m=u.clone().lerp(v,.5);
   const o=box(p,m.x,m.y,m.z,w,u.distanceTo(v),d,ink);
   o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize());return o
 }
 function sprite(p,id,x,y,z,height,flip=false,cell=null){
   const img=images[id];if(!img)throw new Error('Missing card '+id);
   if(!poses.has(id)){
     const map=texture(img),m=paperMaterial({map,side:T.DoubleSide,alphaTest:.43,emissive:'#ffffff',emissiveIntensity:.13});
     m.emissiveMap=map; m.name='cutout/'+id;
     const backing=paperMaterial({map,alphaTest:.45,side:T.DoubleSide,color:'#9e734f'});
     poses.set(id,[m,backing])
   }
   const o=dynamic(group(p,x,y,z));o.name=id;
   // Cell is [left,top,right,bottom,pivotX,pivotY] in the full sheet, origin top left.
   // Height scales the entire reference image. UV windows share one texture.
   const W=img.naturalWidth,H=img.naturalHeight;
   const [l,t,r,b,px,py]=cell||[0,0,W,H,W*.5,H];
   if(l<0||t<0||r>W||b>H||r<=l||b<=t)throw Error('Invalid pose cell '+id);
   const s=height/H,geo=new T.PlaneGeometry((r-l)*s,(b-t)*s);
   geo.translate(((l+r)*.5-px)*s,(py-(t+b)*.5)*s,0);
   const uv=geo.attributes.uv;
   for(let j=0;j<uv.count;j++)uv.setXY(j,(l+(r-l)*uv.getX(j))/W,1-(b-(b-t)*uv.getY(j))/H);
   for(let i=0;i<2;i++){
     const child=add(o,new T.Mesh(geo,poses.get(id)[i]),0,0,-i*Math.min(.042,.017*height));
     child.castShadow=i===0;child.receiveShadow=true;child.userData.articulated=true
   }
   if(flip)o.scale.x=-1;
   return o
 }
 let haloMap;
 function halo(p,x,y,z,w,h,col,opacity=.5){
   if(!haloMap){
     // An analytical falloff stored in a typed array avoids Safari's small
     // colour speckles magnified by large, low-opacity pools of light.
     const n=256,pixels=new Uint8Array(n*n*4);
     for(let y=0;y<n;y++)for(let x=0;x<n;x++){
       const d=Math.min(1,Math.hypot((x+.5)/n-.5,(y+.5)/n-.5)*2);
       const alpha=d<.19?255-81*d/.19:d<.53?174-121*(d-.19)/.34:53*(1-d)/.47;
       const i=(y*n+x)*4;pixels[i]=pixels[i+1]=pixels[i+2]=255;pixels[i+3]=Math.round(alpha)
     }
     haloMap=new T.DataTexture(pixels,n,n,T.RGBAFormat);
     haloMap.magFilter=T.LinearFilter;haloMap.minFilter=T.LinearFilter;haloMap.needsUpdate=true
   }
   const m=new T.MeshBasicMaterial({map:haloMap,color:col,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide});
   const o=dynamic(add(p,new T.Mesh(new T.PlaneGeometry(w,h),m),x,y,z));o.renderOrder=5;return o
 }
 // Batch only the immobile leaves of each assembly in the assembly's local
 // frame. The named pieces remain in the scene for anchors and auditing.
 const batchMat=paperMaterial({map:paper.map,normalMap:paper.normalMap,normalScale:.33,vertexColors:true});
 function batch(base){
   base.updateWorldMatrix(true,true);const groups=new Map();
   base.traverseVisible(o=>{
     if(!o.userData.paperPiece||o.userData.articulated||!o.material?.userData.solid||o.material.transparent||o.material.emissive?.getHex()||o.children.length)return;
     let r=o.parent;
     while(r&&r!==base&&!r.userData.articulated)r=r.parent;
     if(!r)return;
     if(!groups.has(r))groups.set(r,[]);groups.get(r).push(o)
   });
   for(const [parent,list] of groups){
     if(list.length<2)continue;
     const pos=[],normal=[],uv=[],colors=[],mat=new T.Matrix4(),nm=new T.Matrix3(),v=new T.Vector3(),n=new T.Vector3();
     const inv=parent.matrixWorld.clone().invert();
     for(const o of list){
       mat.multiplyMatrices(inv,o.matrixWorld);nm.getNormalMatrix(mat);
       const g=o.geometry,{position:a,normal:b,uv:u}=g.attributes,c=o.material.color,idx=g.index,rev=mat.determinant()<0;
       for(let j=0;j<(idx?idx.count:a.count);j++){
          const k=rev&&j%3!==0?(j%3===1?j+1:j-1):j,i=idx?idx.getX(k):k;
          v.fromBufferAttribute(a,i).applyMatrix4(mat);n.fromBufferAttribute(b,i).applyMatrix3(nm).normalize();
          pos.push(v.x,v.y,v.z);normal.push(n.x,n.y,n.z);uv.push(u.getX(i),u.getY(i));
          const rim=g.userData.cut&&Math.abs(b.getZ(i))<.3?.13:0;
          colors.push(c.r*(1-rim)+rim,c.g*(1-rim)+rim*.83,c.b*(1-rim)+rim*.58)
       }
       o.visible=false;o.userData.batched=true
     }
     const g=new T.BufferGeometry();
     for(const [k,arr,count] of [['position',pos,3],['normal',normal,3],['uv',uv,2],['color',colors,3]])g.setAttribute(k,new T.Float32BufferAttribute(arr,count));
     const o=new T.Mesh(g,batchMat);o.castShadow=o.receiveShadow=true;o.name='Joined stationery';parent.add(o)
   }
 }
 const kit={H,T,images,group,box,card,poly,disc,bar,sprite,print,halo,hinge,dynamic,parts,folds,batch,
   assembly(root){anchor=root},camera(){},material:mat};
 return kit
}
