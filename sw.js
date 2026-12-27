// 네트워크 우선: 새 버전이 있으면 받고, 오프라인이면 저장해 둔 화면을 보여줘요.
// 예약 서류(trip-docs)와 장소 사진(italy-img) 캐시는 여기서 지우지 않아요.
const CACHE="italy-v9",IMG="italy-img";
const CORE=["./","./index.html","./style.css","./app.js","./insta.js","./icons.js","./place-data.js","./photos.js","./recs.js","./phrases.js","./manifest.webmanifest","./icon-192.png","./apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>/^italy-v/.test(k)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET")return;
  const font=["cdn.jsdelivr.net","fonts.googleapis.com","fonts.gstatic.com","unpkg.com"].includes(u.hostname);
  if(u.origin!==location.origin&&!font)return;
  const img=u.origin===location.origin&&u.pathname.includes("/img/");
  if(font||img){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{if(res.ok||res.type==="opaque"){const cp=res.clone();caches.open(img?IMG:CACHE).then(c=>c.put(e.request,cp))}return res})));return}
  e.respondWith(fetch(e.request.url,{cache:"no-cache",credentials:"same-origin"}).then(r=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match("./index.html"))));
});
