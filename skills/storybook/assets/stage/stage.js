import * as T from 'three';
import {createHarness} from './harness.js';
import {polarCameraPos} from 'papercraft/lib/paper-motion.js';
import {makeKit} from './kit.js';
export const H=createHarness({autoOpen:false,roam:true,view:{pitch:34,target:[0,2,0],fov:26,dist:36},bounds:{x0:-17,x1:17,z0:-14,z1:14},ground:'#332d51',stock:'#fff9f0',light:{target:new T.Vector3(0,1,0),shadowExtent:15,mapSize:innerWidth<920?1024:2048,softness:.13,maxPenumbra:.61},lens:{focusBand:.31,ramp:.32,maxBlur:9,taps:16,depthWeight:.72,hazeAmount:.015,exposure:.91,ao:1.14,aoRadius:.53,contrast:1.11,grain:.011,chroma:.23,tint:[1,1,1],saturation:1.08,vignette:.16}});
H.camera.near=.18;H.camera.far=165;H.camera.updateProjectionMatrix();
export const K=makeKit(H,window.images);
export const moods={
 night:{key:'#bbcfff',ki:1.65,dir:[-.65,1,.45],fill:'#eab4b0',fi:.54,sky:'#aac6ff',skyG:'#886887',si:.52,leak:'#63354d',wrap:.33,post:{exposure:.87,shadowTint:'#2a254e',saturation:1.055,focusBand:.37}},
 day:{key:'#ffe0ac',ki:3.12,dir:[-.79,1,.49],fill:'#dceaff',fi:.95,sky:'#fff4de',skyG:'#acc9c9',si:.82,leak:'#9c5143',wrap:.47,post:{exposure:.92,shadowTint:'#614259',saturation:1.035}},
 cover:{key:'#ffd4a1',ki:2.15,dir:[-.82,1,.47],fill:'#a8caff',fi:.87,sky:'#dedbff',skyG:'#7b618a',si:.78,leak:'#7f5263',wrap:.42,post:{exposure:.94,shadowTint:'#453159'}},
};
export function shoot(ctx,at,height,pitch=10,yaw=0){
 const {camera,target,view,setFocus}=ctx;
 camera.fov=26;camera.updateProjectionMatrix();
 const dist=height*.5/Math.tan(camera.fov*Math.PI/360);
 camera.position.set(...polarCameraPos({target:at,azim:yaw*Math.PI/180,pitchDeg:pitch,dist,drift:0}));target.set(...at);camera.lookAt(target);camera.updateMatrixWorld();setFocus(...at);view.dist=dist;
}
export function makeScene(builder,...args){
 const root=K.group(H.scene);K.assembly(root);
 const n=K.parts.length,api=builder(K,root,...args);
 K.batch(root);root.visible=false;
 // Invisible spreads keep their cached geometry without a full matrix walk each frame.
 const updateWorld=root.updateMatrixWorld;
 root.updateMatrixWorld=function(force){if(this.visible)updateWorld.call(this,force)};
 const hinges=K.folds.filter(h=>h.sceneRoot===root);
 return {root,...api,hinges,reset(p=1){hinges.forEach(h=>h.reset(p))},raise(up){hinges.forEach(h=>H.fold(h,up,up?h.lag:h.lag*.45))},count:K.parts.length-n};
}

