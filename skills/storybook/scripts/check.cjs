'use strict';
// Optional local test for the two-spread starter. Adjust the route if the book changes.
// node check.cjs <index.html or loopback HTTP URL> <new report directory> [chromium|webkit]
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const [input,out,engine='chromium']=process.argv.slice(2);
const clean=x=>String(x).replace(/(?:https?|file|data|blob):[^\s"'<>]+/gi,'[resource]').slice(0,330);
const report={engine,ok:false,runs:[]};

function target(){
  if(!input||!out||!['chromium','webkit'].includes(engine))
    throw Error('node check.cjs <index.html or localhost URL> <new directory> [chromium|webkit]');
  if(/^https?:\/\//i.test(input)){
    const url=new URL(input);
    if(!['127.0.0.1','localhost','[::1]'].includes(url.hostname)||url.username||url.password)
      throw Error('Only loopback HTTP(S) is supported.');
    url.searchParams.delete('review');
    return url;
  }
  if(!fs.statSync(input).isFile())throw Error('Give the local HTML file.');
  return pathToFileURL(path.resolve(input));
}

async function run(browser,url,width,height,touch){
  const name=touch?'landscape':'desktop';
  const cdpTouch=touch&&engine==='chromium';
  const log={name,width,height,drag:cdpTouch?'emulated touch':'mouse pointer',states:[],screens:[],errors:[]};
  report.runs.push(log);
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:touch,hasTouch:touch,serviceWorkers:'block'});
  page.setDefaultTimeout(15000);
  const pos=(x,y)=>({x:Math.round(x*width),y:Math.round(y*height)});
  const errors=log.errors;
  const note=m=>{if(errors.length<15)errors.push(clean(m))};
  page.on('pageerror',e=>note(e.message));
  page.on('crash',()=>note('Page crashed'));
  page.on('console',m=>{if(m.type()==='error'||/WebGL.*context lost/i.test(m.text()))note(m.text())});
  page.on('response',r=>{if(r.status()>=400)note('HTTP '+r.status()+' '+r.request().resourceType())});
  await page.route('**/*',route=>{
    const u=new URL(route.request().url());
    if((u.protocol===url.protocol&&u.origin===url.origin)||['data:','blob:'].includes(u.protocol))return route.continue();
    note('Blocked non-local resource');return route.abort();
  });
  const snap=async key=>{
    const filename=name+'-'+key+'.jpg';
    await page.screenshot({path:path.join(out,filename),quality:92,timeout:8500});
    log.screens.push(filename);
  };
  const reach=async(mode,num,label,photo=true)=>{
    log.step=label;
    await page.waitForFunction(([mode,num])=>{
      const d=document.documentElement.dataset;
      return d.mode===mode&&d.page===String(num)&&document.querySelector('canvas')&&
        !document.querySelector('#status')?.getClientRects().length;
    },[mode,num]);
    await page.waitForTimeout(mode==='reply'?1200:170);
    const s=await page.evaluate(()=>{
      const d=document.documentElement.dataset,c=document.querySelector('canvas').getBoundingClientRect();
      return {mode:d.mode,page:d.page,ms:Math.round(performance.now()),size:[Math.round(c.width),Math.round(c.height)]};
    });
    log.states.push({label,...s});
    assert.equal(s.mode,mode,label);assert.equal(s.page,String(num),label);
    assert(s.size[0]>0&&s.size[1]>0,'Missing canvas');
    if(photo)await snap(label);
  };
  const press=async id=>{
    log.step='press '+id;
    const el=page.locator('#'+id);
    await el.waitFor({state:'visible',timeout:6000});
    if(id!=='mark')return touch?el.tap({timeout:5500}):el.click({timeout:5500});
    // The marker follows a moving world point. Press its projected centre.
    const box=await el.boundingBox();assert(box,'Missing marker');
    const x=box.x+box.width/2,y=box.y+box.height/2;
    assert(x>0&&x<width&&y>0&&y<height,'Marker outside viewport');
    return touch?page.touchscreen.tap(x,y):page.mouse.click(x,y);
  };
  try{
    const cdp=cdpTouch?await page.context().newCDPSession(page):null;
    const drag=async(from,to)=>{
      log.step='drag';
      const point=(type,p)=>cdp?cdp.send('Input.dispatchTouchEvent',{type,touchPoints:p?[p]:[]}):
        type==='touchStart'?page.mouse.move(p.x,p.y).then(()=>page.mouse.down()):
        type==='touchMove'?page.mouse.move(p.x,p.y):page.mouse.up();
      const start=pos(...from),end=pos(...to);
      assert(await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.nodeName==='CANVAS',start),'Drag start is obstructed');
      await point('touchStart',start);
      for(let j=1;j<=10;j++)await point('touchMove',{
        x:Math.round(start.x+(end.x-start.x)*j/10),
        y:Math.round(start.y+(end.y-start.y)*j/10)
      });
      await page.waitForTimeout(140);
      const held=await page.evaluate(()=>document.documentElement.dataset.mode);
      await point('touchEnd');
      return held;
    };
    await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:45000});
    await reach('cover',0,'cover');
    const sound=()=>page.locator('#sound').evaluate(e=>[e.textContent,e.getAttribute('aria-pressed')==='true']);
    const initial=await sound();await press('sound');assert.notDeepEqual(await sound(),initial,'Mute did not change');
    await press('sound');assert.deepEqual(await sound(),initial,'Mute did not restore');
    await press('action');await reach('spread',1,'spread1');
    const held=await drag([.92,.65],[.88,.65]);
    log.shortDragMode=held;
    assert.equal(held,'motion','Short drag ignored');
    await reach('spread',1,'cancel',false);
    await press('mark');await reach('close',1,'close1');
    await press('back');await reach('spread',1,'back1',false);
    await press('action');await reach('close',1,'reenter1',false);
    await press('action');await reach('reply',1,'reply1');
    await press('action');await reach('spread',1,'return1',false);
    await drag([.92,.65],[.32,.65]);await reach('spread',2,'spread2');
    await press('mark');await reach('close',2,'close2');
    await drag([.32,.36],[.32,.76]);await reach('spread',2,'withdraw',false);
    await press('action');await reach('close',2,'reenter2',false);
    await press('action');await reach('reply',2,'reply2');
    await press('action');await reach('spread',2,'return2',false);
    await drag([.08,.65],[.68,.65]);await reach('spread',1,'reverse',false);
    await press('next');await reach('spread',2,'next',false);
    await press('prev');await reach('spread',1,'previous',false);

    // Keep deterministic stills separate from the normal startup and interaction test.
    log.step='review';
    const review=new URL(url.href);review.searchParams.set('review','1');
    await page.goto(review.href,{waitUntil:'domcontentloaded',timeout:45000});
    await page.waitForFunction(()=>typeof window.bookSeek==='function');
    for(const [pos,label] of [[.42,'opening'],[1.5,'turn']]){
      await page.evaluate(value=>window.bookSeek({page:value,zoom:0,age:0,time:0}),pos);
      await page.waitForTimeout(120);await snap(label);
    }
    assert.deepEqual(errors,[],'Browser errors detected');
    log.step='done';log.ok=true;console.log(engine,name,'PASS',log.states.length,'states',log.screens.length,'stills');
  }catch(e){
    log.failure=clean(e.message);
    log.last=await page.evaluate(()=>({page:document.documentElement.dataset.page,mode:document.documentElement.dataset.mode})).catch(()=>null);
    await snap('failure').catch(()=>{});console.error(engine,name,log.step,log.failure,log.last,errors);
  }finally{await page.close().catch(()=>{})}
}

(async()=>{
  const url=target();
  let pw;try{pw=require('playwright')}catch{throw Error('Playwright is required. Use a local package or set NODE_PATH.')}
  if(fs.existsSync(out))throw Error('Use a new output directory.');
  fs.mkdirSync(out,{recursive:true});
  let browser;
  try{
    const options={headless:true};
    if(engine==='chromium'){
      const mac='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
      if(process.env.CHROME_PATH)options.executablePath=process.env.CHROME_PATH;
      else if(fs.existsSync(mac))options.executablePath=mac;
      options.args=['--enable-webgl','--mute-audio',...(process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[])];
    }
    browser=await pw[engine].launch(options);
    await run(browser,url,1280,720,false);await run(browser,url,852,393,true);
    report.ok=report.runs.every(r=>r.ok);
    if(!report.ok)process.exitCode=1;
  }catch(e){report.failure=clean(e.message);throw e}
  finally{
    fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
    if(browser)await browser.close();
  }
})().catch(e=>{console.error(clean(e.message));process.exitCode=1});
