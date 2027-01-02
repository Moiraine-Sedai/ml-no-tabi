// リマの旅 offline service worker
const SHELL='rima-shell-v202701020603',AUDIO='rima-audio-v2',FONTS='rima-fonts-v1';
const CORE=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','app.enc','fonts/dot.woff2','fonts/zen5.woff2','fonts/zen7.woff2','img/room-phone.webp','img/shelf-phone.webp','img/tape.webp','img/reel.webp','img/glow.webp','img/b-read.webp','img/b-prog.webp','img/b-more.webp','img/t-0.webp','img/t-1.webp','img/t-2.webp','img/t-3.webp','img/t-4.webp','img/t-gold.webp','img/t-empty.webp','img/o-round.webp','img/o-learn.webp','img/o-shadow.webp','img/o-cards.webp','img/o-read.webp','img/o-watch.webp','img/o-kanji.webp','img/o-list.webp','img/o-stats.webp','img/o-settings.webp','img/o-mic.webp','img/o-clip.webp','data/manifest4.enc','data/index.enc','data/path.enc'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(SHELL).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>(k.startsWith('rima-shell-')&&k!==SHELL)||k==='rima-audio-v1').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const sameSite=res=>res&&res.ok&&!res.redirected&&res.type==='basic';
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin===location.origin&&u.pathname.endsWith('.bin')){
    const range=r.headers.get('range');
    e.respondWith(caches.open(AUDIO).then(c=>c.match(u.pathname.replace(/^.*\/audio\//,'audio/'))||c.match(r,{ignoreSearch:true})).then(async hit=>{
      if(!hit)return fetch(r);
      if(!range)return hit;
      const b=await hit.blob(),m=/bytes=(\d+)-(\d*)/.exec(range),s=+m[1],en=m[2]?+m[2]:b.size-1;
      return new Response(b.slice(s,en+1),{status:206,headers:{'Content-Type':'application/octet-stream','Content-Range':`bytes ${s}-${en}/${b.size}`,'Content-Length':String(en-s+1)}})}));return}
  if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.open(FONTS).then(c=>c.match(r).then(hit=>{const net=fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res}).catch(()=>hit);return hit||net})));return}
  if(u.origin===location.origin){ // app + data: network first so updates arrive; cached copy when offline
    e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{if(sameSite(res)){const cp=res.clone();caches.open(SHELL).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(h=>h||caches.match('index.html'))))}
});
