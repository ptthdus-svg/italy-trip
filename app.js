{
/* ---------- settings ---------- */
const SB_URL="https://hluwwdskhyjoxntoqvux.supabase.co";
const SB_KEY="sb_publishable_ZkX-cJ2WpXarHCZzBhvCmw_bYdlRK3L";
const FX_URL="https://api.frankfurter.dev/v1/latest?from=EUR&to=KRW";
const RECS=window.RECS||[];

/* ---------- helpers ---------- */
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const WK='일월화수목금토';
const ymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const pd=s=>{const[y,m,d]=String(s).split('-').map(Number);return new Date(y,m-1,d)};
const md=s=>{const d=pd(s);return `${d.getMonth()+1}/${d.getDate()}(${WK[d.getDay()]})`};
const won=n=>'₩'+Math.round(n||0).toLocaleString('ko-KR');
const eur=n=>{n=Math.round((n||0)*100)/100;return '€'+n.toLocaleString('ko-KR',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2})};
const num=s=>{const v=parseFloat(String(s).replace(/,/g,'').replace(/[^\d.]/g,''));return isFinite(v)?v:0};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const today=()=>ymd(new Date());
const safeUrl=u=>/^https:\/\//.test(u||'')?u:'';
const ls={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}},del(k){try{localStorage.removeItem(k)}catch{}}};
const IT={'로마':'Roma','피렌체':'Firenze','소도시':'Toscana','나폴리':'Napoli','소렌토':'Sorrento','포지타노':'Positano','나폴리 · 소렌토':'Napoli · Sorrento','기타':'Italia'};
const mapUrl=(q,city)=>safeUrl(q)||'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([q,city&&!['기타','소도시'].includes(city)?(IT[city]||city)+', Italia':'Italia'].filter(Boolean).join(', '));
let toastTimer,undoFn;
function toast(t,fn,label){$('toastT').textContent=t;undoFn=fn;$('toastUndo').hidden=!fn;$('toastUndo').textContent=label||'되돌리기';$('toast').classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('on'),5000)}
$('toastUndo').onclick=()=>{const f=undoFn;$('toast').classList.remove('on');f&&f()};
function chips(el,list,val,onPick,label){el.innerHTML=list.map(x=>`<button type="button" class="chip" data-v="${esc(x)}" aria-pressed="${x===val}">${esc(label?label(x):x)}</button>`).join('');el.onclick=e=>{const b=e.target.closest('button');if(!b)return;el.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));onPick(b.dataset.v)}}
let pendingRender=false;
function openSheet(id){$(id).classList.add('on');$(id).firstElementChild.scrollTop=0}
// 입력 창이 상세 화면 위에 떠 있으면 입력 창만 닫고 상세로 돌아가요
function closeSheets(){const on=[...document.querySelectorAll('.sheet.on')];const top=on.filter(s=>s.id!=='dtSheet');
  (top.length?top:on).forEach(s=>s.classList.remove('on'));
  if(!$('dtSheet').classList.contains('on'))dtFn=null;
  if(!document.querySelector('.sheet.on')&&pendingRender){pendingRender=false;setTimeout(renderAll,0)}else dtRefresh()}
document.querySelectorAll('.sheet').forEach(s=>s.addEventListener('click',e=>{if(e.target===s||e.target.closest('[data-close]'))closeSheets()}));
addEventListener('keydown',e=>{if(e.key==='Escape')closeSheets()});
const ic=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${(window.LUCIDE||{})[n]||''}</svg>`;
// 일정·장소 유형
const TYPE={sight:['관광지','landmark'],food:['식당','utensils'],cafe:['카페','coffee'],shop:['쇼핑','shopping-bag'],photo:['사진 명소','camera'],air:['항공','plane'],rail:['기차','train-front'],car:['렌트','car-front'],stay:['숙소','bed-double'],move:['교통','bus'],pin:['장소','map-pin'],note:['기타','sticky-note']};
const CAT_TYPE={관광지:'sight',식당:'food',카페:'cafe',쇼핑:'shop','사진 명소':'photo',교통:'move',숙소:'stay',기타:'pin'};
const CAT_LABEL=c=>c==='카페'?'카페·디저트':c;
// 교통·숙소는 종류마다 같은 색: 항공=올리브, 기차=테라코타, 렌트=오크라, 숙소=블루
const tIcon=t=>ic((TYPE[t]||TYPE.note)[1]).replace('<svg ',`<svg class="kc k-${t}" `);
const RES={must:['예약 필수','res-must'],rec:['예약 권장','res-rec'],ticket:['입장권 예매','res-ticket'],queue:['예약 안 받음 · 줄 서기','res-queue'],no:['예약 없이 가능','res-no'],'필요':['예약 필요','res-must'],'완료':['예약 완료','res-no']};
const resPill=r=>RES[r]?`<span class="pill ${RES[r][1]}">${RES[r][0]}</span>`:'<span class="pill ask">예약 여부 확인 필요</span>';
const PHOTOS=window.PHOTOS||{};
const photo=(id,cls='',alt='')=>PHOTOS[id]?`<img class="${cls}" src="${esc(PHOTOS[id].f)}" alt="${esc(alt)}" loading="lazy" decoding="async">`:'';
const thumb=(id,type)=>`<span class="th">${photo(id)||tIcon(type)}</span>`;

/* ---------- state ---------- */
const S={meta:{},packing:[],places:[],plan:[],expenses:[],docs:[],files:[]};
let code=ls.get('trip.code','');
let me=ls.get('trip.me','');
let fx=ls.get('trip.fx',null);
const T=()=>S.meta.trip||{};
const PEOPLE=()=>T().people||['나','동행'];
const OWNERS=()=>[...PEOPLE(),'함께'];
const PACK_CATS=['서류','금융','전자기기','의류','생활','기타'];
const CITIES=['로마','피렌체','소도시','나폴리','소렌토','포지타노','기타'];
const PL_CATS=['관광지','식당','카페','쇼핑','사진 명소','기타'];
const EX_CATS=['식비','카페·간식','교통','입장·투어','쇼핑','숙소','기타'];
const DOC_CATS=['항공','숙소','기차','렌터카','입장권','식당','보험','기타'];
const rate=()=>fx?.rate||1450;
const days=()=>{const t=T();if(!t.start)return[];const a=[];const d=pd(t.start),e=pd(t.end);while(d<=e){a.push(ymd(d));d.setDate(d.getDate()+1)}return a};
const legOf=day=>(T().legs||[]).find(l=>day>=l.from&&day<=l.to);
const CITY_LEG={'로마':['로마'],'피렌체':['피렌체'],'소도시':['피렌체'],'나폴리':['나폴리 · 소렌토'],'소렌토':['나폴리 · 소렌토'],'포지타노':['나폴리 · 소렌토']};
const cityDays=c=>days().filter(d=>{const l=legOf(d);return l&&(CITY_LEG[c]||[]).includes(l.key)||(c==='나폴리'&&d==='2027-05-07')});

/* 새 항목은 DB의 meta 칸에 '종류:이름'으로 저장해요. 예전 데이터와 섞이지 않고, DB 설정을 바꿀 필요도 없어요.
   todo: 할 일 · book: 따로 만든 예약 · fix: 확정 예약에 덧붙인 정보 · day: 날짜별 확정/이동수단 · pin: 주차장·ZTL · info: 직접 확인한 장소 정보 · prepay: 미리 낸 돈 낸 사람 · ig: 정리 대기 중인 인스타 링크 */
const vget=(kind,id)=>S.meta[kind+':'+id]||null;
const vlist=kind=>Object.entries(S.meta).filter(([k])=>k.startsWith(kind+':')).map(([k,v])=>({...v,id:k.slice(kind.length+1)}));
const vput=(kind,id,data)=>{const{id:_,...d}=data;put('meta',{...d,id:kind+':'+id})};
const vdel=(kind,id)=>del('meta',kind+':'+id);

/* ---------- api ---------- */
async function rpc(fn,args){
  const r=await fetch(SB_URL+'/rest/v1/rpc/'+fn,{method:'POST',headers:{'apikey':SB_KEY,'Authorization':'Bearer '+SB_KEY,'Content-Type':'application/json'},body:JSON.stringify(args)});
  if(!r.ok){let m='';try{m=(await r.json()).message}catch{}throw Object.assign(new Error(m||('HTTP '+r.status)),{http:r.status})}
  return r.json();
}
let queue=ls.get('trip.queue',[]),writes=0;
const saveQueue=()=>ls.set('trip.queue',queue);
let flushing=false;
async function flush(){
  if(flushing||!queue.length||!code)return;flushing=true;
  try{while(queue.length){const op=queue[0];
      const res=op.t==='put'?await rpc('trip_put',{p_code:code,p_col:op.col,p_id:op.id,p_data:op.data}):await rpc('trip_del',{p_code:code,p_col:op.col,p_id:op.id});
      if(res&&res.ok===false){lockOut();break}
      queue.shift();writes++;saveQueue()}
    document.body.classList.remove('off')}
  catch(e){if(e.http>=400&&e.http<500&&e.http!==429&&e.http!==408){queue.shift();saveQueue();toast('저장하지 못한 항목이 있어요: '+e.message)}else if(!e.http)document.body.classList.add('off')} // 서버 오류면 버리지 않고 다음에 다시 올려요
  finally{flushing=false}
}
function cacheSave(){ls.set('trip.cache',{meta:S.meta,packing:S.packing,places:S.places,plan:S.plan,expenses:S.expenses,docs:S.docs,files:S.files})}
function applyQueue(){for(const op of queue){const arr=op.col==='meta'?null:S[op.col];if(op.t==='put'){if(arr){const i=arr.findIndex(x=>x.id===op.id);const o={...op.data,id:op.id};i>=0?arr[i]=o:arr.push(o)}else S.meta[op.id]=op.data}else if(arr)S[op.col]=arr.filter(x=>x.id!==op.id);else delete S.meta[op.id]}}
async function load(){
  if(!code)return;
  try{const w=writes;const r=await rpc('trip_all',{p_code:code});
    if(!r.ok){lockOut();return}
    if(w!==writes)return load(); // 받는 사이에 저장된 게 있으면 새로 받아요
    const next={meta:{},packing:[],places:[],plan:[],expenses:[],docs:[]};
    for(const it of r.items){if(it.col==='meta')next.meta[it.id]=it.data;else if(next[it.col])next[it.col].push({...it.data,id:it.id})}
    Object.assign(S,next);S.files=r.files||[];applyQueue();cacheSave();document.body.classList.remove('off');
    if(document.querySelector('.sheet.on')||/SELECT|INPUT|TEXTAREA/.test(document.activeElement?.tagName||''))pendingRender=true;else renderAll();
    flush();
  }catch(e){document.body.classList.add('off')}
}
function put(col,obj){const{id,...data}=obj;
  if(col==='meta')S.meta[id]=data;else{const i=S[col].findIndex(x=>x.id===id);i>=0?S[col][i]=obj:S[col].push(obj)}
  queue.push({t:'put',col,id,data});saveQueue();cacheSave();renderAll();flush()}
function del(col,id){if(col==='meta')delete S.meta[id];else S[col]=S[col].filter(x=>x.id!==id);queue.push({t:'del',col,id});saveQueue();cacheSave();renderAll();flush()}

/* ---------- lock ---------- */
function lockOut(){code='';ls.del('trip.code');$('lock').classList.add('on');$('lockMsg').textContent='암호가 바뀌었거나 맞지 않아요. 다시 입력해 주세요.'}
$('lockForm').onsubmit=async e=>{e.preventDefault();const c=$('lockCode').value.trim();if(!c){$('lockCode').focus();return}
  $('lockBtn').disabled=true;$('lockMsg').textContent='확인 중…';
  try{const ok=await rpc('trip_ok',{p_code:c});
    if(ok===true){code=c;ls.set('trip.code',c);$('lock').classList.remove('on');$('lockCode').value='';$('lockMsg').textContent='';await load()}
    else $('lockMsg').textContent='암호가 맞지 않아요.'}
  catch{$('lockMsg').textContent='연결이 안 돼요. 인터넷을 확인해 주세요.'}
  finally{$('lockBtn').disabled=false}};

/* ---------- who ---------- */
function renderMe(){const ps=PEOPLE();if(!ps.includes(me))me=ps[0];
  $('meBox').innerHTML=ps.map(p=>`<button type="button" data-me="${esc(p)}" aria-pressed="${p===me}" aria-label="${esc(p)}">${esc(p.slice(-2))}</button>`).join('');
}
$('meBox').onclick=e=>{const b=e.target.closest('[data-me]');if(!b)return;me=b.dataset.me;ls.set('trip.me',me);renderMe();renderHome()};

/* ---------- routing ---------- */
const VIEWS=['home','plan','map','explore','money','talk','ready'];
const SUBS=['todo','pack','book','docs'];
function route(){let h=location.hash.slice(1);
  if(SUBS.includes(h)){setSub(h);h='ready'}if(h==='fav'){setX('fav');h='explore'}if(h==='fx')h='money';
  const v=VIEWS.includes(h)?h:'home';
  VIEWS.forEach(x=>$('v-'+x).classList.toggle('on',x===v));
  document.querySelectorAll('nav.tabs a').forEach(a=>a.dataset.v===(v==='map'?'plan':v)?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  scrollTo(0,0);if(v==='map')showMap();if(v==='plan')centerDay()}
addEventListener('hashchange',route);
const go=h=>{while(document.querySelector('.sheet.on'))closeSheets();if(location.hash==='#'+h)route();else location.hash=h};
const goMapDay=d=>{mapMode='day';mapDay=d;nearOf=null;go('map');if(map)drawMap(true)};
// 어디서든 쓰는 이동 버튼
document.addEventListener('click',e=>{
  const q=s=>e.target.closest(s);let a;
  if(a=q('[data-sub]'))setSub(a.dataset.sub);
  if(a=q('[data-day]')){curDay=a.dataset.day;renderPlan()}
  if(q('[data-fav]'))setX('fav');
  if(a=q('[data-city]')){recCity=a.dataset.city;setX('rec');renderExplore()}
  if(a=q('[data-mapday]')){e.preventDefault();goMapDay(a.dataset.mapday)}
  if(a=q('[data-bk]')){e.preventDefault();bkForm(a.dataset.bk)}
  if(a=q('[data-view]')){e.preventDefault();placeView(a.dataset.view)}
  if(a=q('[data-dish]')){e.preventDefault();dishView(a.dataset.dish)}
  if(a=q('[data-ev]')){e.preventDefault();openEvent(a.dataset.ev)}
  if(a=q('[data-confirm]'))confirmDay(a.dataset.confirm);
});
// 펼쳐 둔 항목은 새로 그려도 그대로 펼쳐 둬요
const opened=new Set();
document.addEventListener('toggle',e=>{const k=e.target.dataset?.k;if(k)e.target.open?opened.add(k):opened.delete(k)},true);
const isOpen=k=>opened.has(k)?' open':'';

/* ---------- places: 추천 정보 + 확인된 사실 + 우리가 적은 정보 ---------- */
const DATA=window.PLACE_DATA||{facts:{},dishes:[],photoSpots:[],checked:''};
const recOf=id=>RECS.find(r=>r.id===id);
const favOf=recId=>S.places.find(p=>p.recId===recId);
// ref: 추천 id 또는 관심에 담은 장소 id
function placeOf(ref){const p=S.places.find(x=>x.id===ref)||favOf(ref);const r=recOf(p?p.recId:ref);if(!p&&!r)return null;
  const id=r?r.id:p.id;return{id,rec:r,fav:p,name:r?r.ko:p.name,it:r?r.name:p.it||'',city:r?r.city:p.city,cat:r?r.cat:p.cat,type:CAT_TYPE[r?r.cat:p.cat]||'pin',res:r?r.res:p.res,ll:r?r.ll:p.ll,desc:r?r.desc:'',memo:p?.memo||'',q:p?.addr||(r?r.name:p.it||p.name),f:DATA.facts[id]||{},mine:vget('info',id)||{}}}
// 관심에 없으면 먼저 담아요 → 장소 하나를 일정·지도·예약이 같이 써요
function ensurePlace(recId){const f=favOf(recId);if(f)return f;const r=recOf(recId);if(!r)return null;
  const p={id:'r-'+r.id,recId:r.id,name:r.ko,it:r.name,city:r.city,cat:r.cat,res:r.res,ll:r.ll,memo:'',by:me,created:Date.now(),inPlan:false,day:'',time:''};put('places',p);return p}
const DISHES=DATA.dishes||[];
const dishesAt=recId=>DISHES.filter(d=>(d.at||[]).includes(recId));

/* ---------- events (확정 예약 + 직접 추가 + 일정에 넣은 장소) ---------- */
const PARTS=['오전','점심','오후','저녁','야간'];
const partOfTime=t=>{if(!t)return'';const m=+t.slice(0,2)*60+ +t.slice(3,5);return m<690?'오전':m<840?'점심':m<1050?'오후':m<1260?'저녁':'야간'};
const CAT_PART={식당:'저녁',카페:'오후',관광지:'오전',쇼핑:'오후','사진 명소':'오후'};
const KIND_EMOJI=[['✈','air'],['🚅','rail'],['🚘','car'],['🏨','stay'],['🏠','stay']];
const plain=s=>String(s||'').replace(/[,.]/g,'').replace(/\s+/g,' ').toLowerCase();
function fixedLL(title,place){ // 확정 일정의 위치: 여행 정보에 있는 숙소·역 좌표만 써요
  const t=T(),pts=Object.values(t.pts||{}),st=(t.stays||[]).find(s=>title.includes(s.name));
  if(st)return{ll:st.ll};
  const named=pts.map(p=>({p,i:title.indexOf(p.name.split(' · ')[0].replace(/역$/,''))})).filter(x=>x.i>=0).sort((a,b)=>a.i-b.i);
  const hit=pts.find(p=>p.q===place)||(place&&pts.find(p=>plain(p.q).includes(plain(place))||plain(place).split(' napoli')[0].length>8&&plain(p.q).includes(plain(place).split(' napoli')[0])))||named[0]?.p;
  const two=title.includes('→')&&named.length>1?named[named.length-1].p:null;
  return{ll:hit?.ll,llEnd:two?.ll,endName:two?.name}}
function allEvents(){
  const fixed=(T().fixed||[]).map((f,i)=>{let title=f[2]||'',type='note';for(const[e,k]of KIND_EMOJI)if(title.startsWith(e)){type=k;title=title.slice(e.length).trim()}
    return{src:'fixed',key:`fixed:${f[0]}_${type}_${f[1]||'x'}`,id:'f'+i,date:f[0],time:f[1]||'',part:partOfTime(f[1])||(type==='stay'?'오후':''),title,place:f[3],memo:f[4]||'',type,...fixedLL(title,f[3])}});
  const own=S.plan.map(p=>({...p,src:'own',key:'plan:'+p.id,type:CAT_TYPE[p.cat]||(p.cat?'pin':'note'),part:p.part||partOfTime(p.time)}));
  const spots=S.places.filter(p=>p.inPlan&&p.day).map(p=>({src:'spot',key:'place:'+p.id,id:p.id,recId:p.recId,date:p.day,time:p.time||'',part:p.part||partOfTime(p.time),title:p.name,place:p.addr||p.it||p.name,city:p.city,memo:p.planMemo||'',cat:p.cat,type:CAT_TYPE[p.cat]||'pin',res:p.res,ll:p.ll}));
  return[...fixed,...own,...spots];
}
// 순서: 날짜 → 시간대 → 시간 (시간이 없으면 그 시간대의 맨 뒤)
const evRank=e=>{const i=PARTS.indexOf(e.part);return(i<0?9:i)+'|'+(e.time||'99:99')};
const cmpEv=(a,b)=>a.date<b.date?-1:a.date>b.date?1:evRank(a)<evRank(b)?-1:evRank(a)>evRank(b)?1:(a.created||0)-(b.created||0);
const dayEvents=d=>allEvents().filter(e=>e.date===d).sort(cmpEv);
const DAY_CITY=['포지타노','소도시','소렌토','나폴리','피렌체','로마'];
const CITY_IMG={로마:'city-roma',피렌체:'city-firenze',소도시:'city-toscana',나폴리:'city-napoli',소렌토:'city-sorrento',포지타노:'city-positano'};
const dayPlanOf=d=>(T().dayplan||{})[d]||['',''];
const dayCity=d=>{const t=dayPlanOf(d).join(' ');return DAY_CITY.find(c=>t.includes(c))||'로마'};
const dayTitle=d=>{const[a,b]=dayPlanOf(d);return[...new Set([a,b].filter(Boolean))].join(' · ')||(legOf(d)||{}).city||'이동'};
const dayNo=d=>days().indexOf(d)+1;

/* ---------- bookings: 일정에 넣은 장소의 예약 정보를 그대로 보여주는 목록 ---------- */
const BK={need:['예약 필요','st-need'],review:['예약 검토','st-review'],done:['예약 완료','st-done'],none:['예약 안 함','st-review']};
const bkPill=s=>BK[s]?`<span class="pill ${BK[s][1]}">${BK[s][0]}</span>`:'';
const autoBk=res=>res==='must'||res==='ticket'||res==='필요'?'need':res==='rec'?'review':res==='완료'?'done':'';
const bkOfPlace=p=>p.bk?.status?p.bk:p.inPlan&&autoBk(p.res)?{...(p.bk||{}),status:autoBk(p.res)}:null;
function fixedMoney(ev){const seg=(ev.memo||'').split(' · ').find(s=>/결제/.test(s)&&!/완료/.test(s))||'';const o={payNote:seg.replace(/^결제 전,?\s*/,'')};
  const e=seg.match(/€([\d.,]+)/);if(e){o.amount=num(e[1]);o.cur='€'}
  else for(const g of T().book||[])for(const r of g.rows||[]){const n=String(r[1]).split(' · ')[0],m=String(r[1]).match(/₩([\d,]+)/);if(m&&ev.type==='stay'&&ev.title.includes(n)){o.amount=num(m[1]);o.cur='₩'}}
  if(/반납 때/.test(seg))o.payDate=((T().fixed||[]).find(f=>/반납/.test(f[2]))||[])[0]||'';
  return o}
function bookings(){
  const out=[];
  for(const p of S.places){const bk=bkOfPlace(p);if(bk&&bk.status!=='none'&&(p.inPlan||bk.status==='done'))out.push({key:'place:'+p.id,src:'place',ref:p.id,title:p.name,city:p.city,cat:p.cat,type:CAT_TYPE[p.cat]||'pin',date:p.inPlan?p.day:'',time:p.time||'',res:p.res,bk,imgId:p.recId})}
  for(const p of S.plan)if(p.bk?.status&&p.bk.status!=='none')out.push({key:'plan:'+p.id,src:'plan',title:p.title,cat:p.cat||'기타',type:CAT_TYPE[p.cat]||'note',date:p.date,time:p.time||'',bk:p.bk});
  for(const b of vlist('book'))out.push({key:'book:'+b.id,src:'book',title:b.title,cat:b.cat||'기타',type:CAT_TYPE[b.cat]||'note',date:b.date||'',time:b.time||'',bk:b.bk||{status:'need'}});
  for(const e of allEvents())if(e.src==='fixed'&&e.type!=='note'&&!/반납|도착 \(/.test(e.title)){const o=vget('fix',e.key.slice(6))||{};out.push({key:e.key,src:'fixed',title:e.title,cat:TYPE[e.type][0],type:e.type,date:e.date,time:e.time,memo:e.memo,bk:{status:'done',...fixedMoney(e),...o}})}
  return out;
}
const bookingOf=key=>bookings().find(b=>b.key===key);
function saveBk(key,bk,when){const i=key.indexOf(':'),k=key.slice(0,i),id=key.slice(i+1);
  if(k==='place'){const p=S.places.find(x=>x.id===id);if(p)put('places',{...p,bk,...(when&&when.date?{inPlan:true,day:when.date,time:when.time,part:when.time?partOfTime(when.time):p.part||CAT_PART[p.cat]||'오후'}:{})})}
  if(k==='plan'){const p=S.plan.find(x=>x.id===id);if(p)put('plan',{...p,bk,...(when&&when.date?{date:when.date,time:when.time,part:when.time?partOfTime(when.time):p.part}:{})})}
  if(k==='book')vput('book',id,{...(vget('book',id)||{}),...(when||{}),bk});
  if(k==='fixed'){const{status,amount,cur,payNote,...o}=bk;vput('fix',id,o)}
}
const amtOf=bk=>bk.amount?(bk.cur==='₩'?won(bk.amount):eur(bk.amount)):'';
const krwOf=bk=>bk.amount?(bk.cur==='₩'?bk.amount:bk.amount*(bk.rate||rate())):0;
// 결제 예정: 아직 안 냈고 금액·결제일·결제 메모 중 하나라도 있는 예약
const duePays=()=>bookings().filter(b=>!b.bk.paid&&(b.bk.payDate||b.bk.payNote||(b.src!=='fixed'&&b.bk.amount))).sort((a,b)=>(a.bk.payDate||'9')<(b.bk.payDate||'9')?-1:1);
const docBooking=docId=>bookings().find(b=>(b.bk.docIds||[]).includes(docId));

/* ---------- day status ---------- */
const DAYST={plan:['계획 중','st-review'],wait:['예약 대기','st-need'],ok:['일정 확정','st-done']};
const dayWaits=(d,bs=bookings())=>bs.filter(b=>b.src!=='fixed'&&b.date===d&&b.bk.status==='need');
const dayState=(d,bs)=>dayWaits(d,bs).length?'wait':vget('day',d)?.confirmed?'ok':'plan';
const dayPill=s=>`<span class="pill ${DAYST[s][1]}">${DAYST[s][0]}</span>`;
function confirmDay(d){const m=vget('day',d)||{};const w=dayWaits(d);
  if(!m.confirmed&&w.length){toast(`예약할 곳이 ${w.length}곳 남아 있어요`);return}
  vput('day',d,{...m,confirmed:!m.confirmed,by:me});toast(m.confirmed?`${md(d)} 확정을 풀었어요`:`${md(d)} 일정을 확정했어요`)}

/* ---------- 할 일 (기본 6개는 화면에서 만들고, 고친 것만 저장) ---------- */
const TODO_BASE=[['base1','세부 여행 일정 수립'],['base2','교통수단 확인'],['base3','관광지 입장권 예약'],['base4','식당 선정 및 예약'],['base5','여행자보험 가입'],['base6','eSIM 등 구매']];
function todos(){const saved=vlist('todo');const base=TODO_BASE.map(([id,title],i)=>({id,title,owner:'',due:'',done:false,memo:'',order:i,...(saved.find(s=>s.id===id)||{})}));
  return[...base,...saved.filter(s=>!s.id.startsWith('base'))].filter(t=>!t.deleted).sort((a,b)=>(a.order??99)-(b.order??99)||(a.created||0)-(b.created||0))}

/* ---------- detail screen ---------- */
let dtFn=null,dtStack=[];
function paintDetail(keep){const y=keep?$('dtBody').scrollTop:0;const h=dtFn();if(!h){dtStack.pop();dtFn=dtStack[dtStack.length-1]||null;return dtFn?paintDetail():closeSheets()}
  $('dtBody').innerHTML=h;$('dtBody').scrollTop=y;$('dtBack').hidden=dtStack.length<2}
function showDetail(fn){if(!$('dtSheet').classList.contains('on'))dtStack=[];dtStack.push(fn);dtFn=fn;$('dtSheet').classList.add('on');paintDetail()}
function dtRefresh(){if(dtFn&&$('dtSheet').classList.contains('on'))paintDetail(true)}
$('dtBack').onclick=()=>{dtStack.pop();dtFn=dtStack[dtStack.length-1];paintDetail()};
const askPill='<span class="pill ask">확인 필요</span>';

/* ---------- HOME ---------- */
const evRow=e=>`<button type="button" class="li" data-ev="${esc(e.key)}">${thumb(e.recId,e.type)}<span class="tx"><b>${esc(e.title)}</b><small>${esc([e.time||e.part,TYPE[e.type]?.[0]].filter(Boolean).join(' · '))}</small></span>${ic('chevron-right')}</button>`;
const bkRow=(b,sub)=>`<button type="button" class="li" data-bk="${esc(b.key)}">${thumb(b.imgId,b.type)}<span class="tx"><b>${esc(b.title)}</b><small>${esc(sub)}</small></span>${ic('chevron-right')}</button>`;
const fold=(k,icon,title,count,body,link)=>`<details class="fold" data-k="${k}"${isOpen(k)}><summary>${ic(icon)}<span>${title}</span><b>${count}</b>${ic('chevron-down')}</summary><div class="in">${body}${link}</div></details>`;
const stayNight=d=>{const y=(T().start||'').slice(0,4);return(T().stays||[]).find(s=>{const m=String(s.d).match(/(\d+)\/(\d+)\D+(\d+)\/(\d+)/);if(!m)return false;const f=(a,b)=>`${y}-${a.padStart(2,'0')}-${b.padStart(2,'0')}`;return d>=f(m[1],m[2])&&d<f(m[3],m[4])})};
const routeCard=r=>{const k=r.kind==='train'?'rail':r.kind==='car'?'car':'air';return `<a class="route k-${k}" href="#plan" data-day="${esc(r.date)}">
    <div class="between"><span class="kpill k-${k}">${tIcon(k)}${esc(r.label||TYPE[k][0])}</span><span class="muted">${esc(r.when||md(r.date))}</span></div>
    <div class="rb"><div><b>${esc(r.from[0])}</b><small>${esc(r.from[1])}</small><span class="t">${esc(r.dep)}</span></div>
    <div class="ln"><i></i><span>${tIcon(k)}</span><i></i></div>
    <div class="r"><b>${esc(r.to[0])}</b><small>${esc(r.to[1])}</small><span class="t">${esc(r.arr)}</span></div></div></a>`};
function renderHome(){
  const t=T();
  if(!t.start){$('helloSub').textContent='불러오는 중…';return}
  const td=today(),ds=days(),diff=Math.round((pd(t.start)-pd(td))/864e5),during=diff<=0&&td<=t.end,bs=bookings();
  $('helloSub').textContent=`${me}님, ${diff>0?'같이 준비해요':during?'좋은 하루 보내요':'여행 어떠셨어요?'}`;
  const hd=during?td:ds[Math.min(1,ds.length-1)],city=dayCity(hd);
  $('hero').innerHTML=`<a class="hero" href="#plan" data-day="${during?td:ds[0]}">${photo(CITY_IMG[city],'',city)}<span class="ov"><small>${during?`Day ${dayNo(td)} · ${esc(md(td))}`:`${esc(md(t.start))} – ${esc(md(t.end))}`}</small><strong>${diff>0?`D-${diff}`:during?esc(dayTitle(td)):'다녀왔어요'}</strong><span class="more">${during?'오늘 일정 보기':'전체 일정 보기'}<i>${ic('chevron-right')}</i></span></span></a>`;
  // 여행 중: 오늘 일정 → 다음 예약 → 숙소를 맨 위에
  const now=new Date().toTimeString().slice(0,5);let live='';
  if(during){const te=dayEvents(td),st=stayNight(td)||stayNight(ymd(new Date(pd(td)-864e5)));
    const nb=bs.filter(b=>b.bk.status==='done'&&b.date&&(b.date>td||(b.date===td&&(b.time||'99')>=now))).sort((a,b)=>(a.date+(a.time||'99'))<(b.date+(b.time||'99'))?-1:1)[0];
    const sev=st&&allEvents().find(e=>e.src==='fixed'&&e.type==='stay'&&e.title.includes(st.name));
    live=`<div class="sec"><div class="between"><h2>오늘의 일정</h2><a class="lk" href="#map" data-mapday="${td}">동선 보기</a></div><div class="card list">${te.map(evRow).join('')||'<p class="none">오늘은 비어 있어요.</p>'}</div></div>
      ${nb?`<div class="sec"><h2>다음 예약</h2><div class="card list">${bkRow(nb,[md(nb.date),nb.time,nb.cat].filter(Boolean).join(' · '))}</div></div>`:''}
      ${st?`<div class="sec"><h2>${stayNight(td)?'오늘 숙소':'체크아웃할 숙소'}</h2><div class="card list">${sev?`<button type="button" class="li" data-ev="${esc(sev.key)}">${thumb('','stay')}<span class="tx"><b>${esc(st.name)}</b><small>${esc(st.d)}</small></span>${ic('chevron-right')}</button>`:''}<a class="btn soft2 wide" href="${esc(mapUrl(st.q))}" target="_blank" rel="noopener">${ic('navigation')}숙소 지도 열기</a></div></div>`:''}`}
  $('live').innerHTML=live;
  // 챙길 것
  const need=bs.filter(b=>b.src!=='fixed'&&b.bk.status==='need').sort((a,b)=>(a.bk.goalDate||a.date||'9')<(b.bk.goalDate||b.date||'9')?-1:1),due=duePays(),left=todos().filter(x=>!x.done),pk=S.packing.filter(x=>!x.done);
  const more=(n,href,sub,label)=>`<a class="lk all" href="#${href}" data-sub="${sub}">${label}${n>3?` · ${n-3}개 더`:''}</a>`;
  $('todoNow').innerHTML=fold('h-need','ticket','예약이 필요해요',need.length,need.slice(0,3).map(b=>bkRow(b,b.bk.goalDate?`${md(b.bk.goalDate)}까지 예약`:b.date?`${md(b.date)} 방문`:'날짜 미정')).join('')||'<p class="none">지금은 없어요. 일정에 예약할 곳을 넣으면 여기 모여요.</p>',more(need.length,'ready','book','예약 관리'))
   +fold('h-due','credit-card','결제 예정',due.length,due.slice(0,3).map(b=>bkRow(b,[b.bk.payDate?md(b.bk.payDate)+' 결제':b.bk.payNote||'결제일 미정',b.bk.payNote&&b.bk.payNote.includes('€')&&!b.bk.payDate?'':amtOf(b.bk)].filter(Boolean).join(' · '))).join('')||'<p class="none">예정된 결제가 없어요.</p>',more(due.length,'ready','book','예약 관리'))
   +fold('h-todo','list-checks','남은 여행 준비',left.length+pk.length,left.slice(0,3).map(x=>`<a class="li" href="#ready" data-sub="todo"><span class="th">${ic('circle-check')}</span><span class="tx"><b>${esc(x.title)}</b><small>${esc([x.owner||'담당 미정',x.due?md(x.due)+'까지':''].filter(Boolean).join(' · '))}</small></span></a>`).join('')+`<p class="none">할 일 ${left.length}개, 준비물 ${pk.length}개 남았어요.</p>`,more(left.length,'ready','todo','할 일 보기'));
  // 날짜별 계획
  const st=ds.map(d=>dayState(d,bs)),cnt=k=>st.filter(x=>x===k).length;
  $('daySum').textContent=`확정 ${cnt('ok')} · 예약 대기 ${cnt('wait')} · 계획 중 ${cnt('plan')}`;
  $('dayList').innerHTML=ds.map((d,i)=>{const ev=dayEvents(d);return `<details class="dayc" data-k="day-${d}"${isOpen('day-'+d)}><summary><span class="th lg">${photo(CITY_IMG[dayCity(d)])}</span><span class="tx"><small>Day ${i+1} · ${esc(md(d))}</small><b>${esc(dayTitle(d))}</b></span>${dayPill(st[i])}${ic('chevron-down')}</summary>
    <div class="in">${PARTS.map(p=>[p,ev.filter(e=>e.part===p)]).concat([['시간 미정',ev.filter(e=>!PARTS.includes(e.part))]]).filter(x=>x[1].length).map(([p,es])=>`<div class="ps"><small>${p}</small>${es.map(e=>`<span>${esc(e.title)}</span>`).join('')}</div>`).join('')||'<p class="none">아직 넣은 일정이 없어요.</p>'}<a class="lk all" href="#plan" data-day="${d}">이 날 일정 열기</a></div></details>`}).join('');
  // 도시
  $('cities').innerHTML=DAY_CITY.slice().reverse().map(c=>`<a class="city" href="#explore" data-city="${c}">${photo(CITY_IMG[c],'',c)}<span class="ov"><strong>${c}</strong><small>${esc(cityLabel(c).replace(c,'').trim())}</small></span></a>`).join('');
  const dn=S.packing.filter(x=>x.done).length,loc=S.expenses.filter(x=>phaseOf(x)==='local');
  $('stats').innerHTML=[
    ['#ready','data-sub="pack"','luggage','준비물',`${S.packing.length?Math.round(dn/S.packing.length*100):0}%`,`${dn}/${S.packing.length} 완료`],
    ['#explore','data-fav="1"','heart','관심 장소',`${S.places.length}곳`,`${S.places.filter(p=>p.inPlan).length}곳 일정에 넣음`],
    ['#money','','wallet','현지 지출',won(loc.reduce((a,x)=>a+(x.krw||0),0)),eur(loc.reduce((a,x)=>a+(x.eur||0),0))],
    ['#money','','arrow-left-right','유로 환율',won(rate()),fx?.manual?'직접 입력':(fx?.date?fx.date+' 기준':'임시값')]
  ].map(x=>`<a class="stat" href="${x[0]}" ${x[1]}>${ic(x[2])}<b>${esc(x[4])}</b><span class="muted">${x[3]}<br>${esc(x[5])}</span></a>`).join('');
  const bk={항공:'air',숙소:'stay',기차:'rail',렌트:'car'};
  $('fixedBox').innerHTML=fold('h-routes','plane','이동 노선',(t.routes||[]).length,`<div class="stack">${(t.routes||[]).map(routeCard).join('')}</div>`,'<a class="lk all" href="#map">지도로 보기</a>')
   +fold('h-book','briefcase','확정된 교통·숙소',(t.book||[]).length,(t.book||[]).map(b=>`<div class="bk"><span class="th">${tIcon(bk[b.k]||'stay')}</span><div><div class="between"><h3>${esc(b.h)}</h3>${b.warn?`<span class="pill st-need">${esc(b.warn)}</span>`:''}</div><dl class="kv">${(b.rows||[]).map(r=>`<dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd>`).join('')}</dl></div></div>`).join(''),'<a class="lk all" href="#ready" data-sub="docs">예약 서류 보기</a>');
}

/* ---------- PLAN ---------- */
let curDay=null;
function centerDay(){setTimeout(()=>$('days').querySelector('[aria-pressed=true]')?.scrollIntoView({inline:'center',block:'nearest'}),30)}
function renderPlan(){
  const ds=days();if(!ds.length){$('days').innerHTML='';return}
  if(!curDay||!ds.includes(curDay))curDay=ds.includes(today())?today():ds[0];
  const bs=bookings(),evAll=allEvents();
  $('days').innerHTML=ds.map(k=>{const d=pd(k);return `<button type="button" data-d="${k}" class="s-${dayState(k,bs)}" aria-pressed="${k===curDay}" aria-label="${esc(md(k))} ${DAYST[dayState(k,bs)][0]}"><small>${WK[d.getDay()]}</small><b>${d.getDate()}</b><i></i></button>`}).join('');
  const st=dayState(curDay,bs),wait=dayWaits(curDay,bs),evs=evAll.filter(x=>x.date===curDay).sort(cmpEv),city=dayCity(curDay);
  $('dayHead').innerHTML=`<div class="hero sm">${photo(CITY_IMG[city],'',city)}<span class="ov"><small>Day ${dayNo(curDay)} · ${esc(md(curDay))}</small><strong>${esc(dayTitle(curDay))}</strong></span>${dayPill(st)}</div>
    <div class="stbar">${st==='wait'?`<span>예약할 곳이 ${wait.length}곳 남았어요.</span><a class="btn sm" href="#ready" data-sub="book">예약하기</a>`:st==='ok'?`<span>이 날 일정은 확정이에요.</span><button type="button" class="btn line sm" data-confirm="${curDay}">확정 풀기</button>`:`<span>${bs.some(b=>b.src!=='fixed'&&b.date===curDay&&b.bk.status==='done')?'예약이 끝났어요.':'다 정했으면 확정해 두세요.'}</span><button type="button" class="btn sm" data-confirm="${curDay}">일정 확정</button>`}</div>
    <div class="row quick"><a class="chip" href="#map" data-mapday="${curDay}">${ic('map')}동선 보기</a><a class="chip" href="#explore" data-city="${city}">${ic('compass')}${city} 둘러보기</a></div>`;
  const bmap=Object.fromEntries(bs.map(b=>[b.key,b.bk.status]));
  const card=e=>`<button type="button" class="ev" data-ev="${esc(e.key)}">${e.recId&&PHOTOS[e.recId]?`<span class="th xl">${photo(e.recId)}</span>`:`<span class="th">${tIcon(e.type)}</span>`}<span class="tx"><small>${tIcon(e.type)}${esc([e.time,TYPE[e.type]?.[0]].filter(Boolean).join(' · '))}</small><b>${esc(e.title)}</b>${e.memo?`<em>${esc(e.memo)}</em>`:''}${e.src!=='fixed'&&bmap[e.key]?bkPill(bmap[e.key]):e.src==='fixed'?'<span class="pill st-done">예약 완료</span>':''}</span></button>`;
  const no=evs.filter(e=>!PARTS.includes(e.part));
  $('tl').innerHTML=PARTS.map(p=>{const es=evs.filter(e=>e.part===p);return `<section class="part${es.length?'':' none'}"><div class="between"><h3>${p}</h3><button type="button" class="add" data-addpart="${p}" aria-label="${p} 일정 추가">${ic('plus')}</button></div>${es.map(card).join('')}</section>`}).join('')
    +(no.length?`<section class="part"><div class="between"><h3>시간 미정</h3></div>${no.map(card).join('')}</section>`:'');
}
$('days').onclick=e=>{const b=e.target.closest('button');if(!b)return;curDay=b.dataset.d;renderPlan();centerDay()};
$('tl').onclick=e=>{const b=e.target.closest('[data-addpart]');if(b)evForm(null,b.dataset.addpart)};
function dayPicker(el,val,city,onPick){const cd=city?cityDays(city):[];
  el.innerHTML=days().map(k=>{const d=pd(k);const l=legOf(k);return `<button type="button" data-d="${k}" class="${cd.includes(k)?'here':''}" aria-pressed="${k===val}"><small>${d.getMonth()+1}월 ${WK[d.getDay()]}</small><b>${d.getDate()}</b><em>${esc(l?dayCity(k):'이동')}</em></button>`}).join('');
  el.onclick=e=>{const b=e.target.closest('button');if(!b)return;el.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));onPick(b.dataset.d)};
  setTimeout(()=>el.querySelector('[aria-pressed=true]')?.scrollIntoView({inline:'center',block:'nearest'}),30)}
// 시간을 넣으면 시간대가 맞춰지고, 시간대만 골라도 돼요
function partPicker(box,input,val,set){const draw=v=>chips($(box),PARTS,v,x=>{set(x);if($(input).value&&partOfTime($(input).value)!==x)$(input).value=''});draw(val);
  $(input).oninput=()=>{const p=partOfTime($(input).value);if(p){set(p);draw(p)}}}
// 일정 상세
function openEvent(key){const e=allEvents().find(x=>x.key===key);if(!e)return;
  if(e.src==='spot')return placeView(e.id);
  if(e.src==='own')return evForm(S.plan.find(p=>p.id===e.id));
  showDetail(()=>{const v=allEvents().find(x=>x.key===key);if(!v)return'';const b=bookingOf(key),docs=(b?.bk.docIds||[]).map(id=>S.docs.find(d=>d.id===id)).filter(Boolean);
    return `<div class="dt"><div class="row"><span class="kpill k-${v.type}">${tIcon(v.type)}${TYPE[v.type][0]}</span><span class="pill st-done">확정</span></div><h2>${esc(v.title)}</h2><p class="muted">${esc([md(v.date),v.time||v.part].filter(Boolean).join(' · '))}</p>
      ${v.memo?`<div class="card facts">${v.memo.split(' · ').map(m=>`<div>${esc(m)}</div>`).join('')}</div>`:''}
      ${docs.length?`<div class="card list">${docs.map(docRow).join('')}</div>`:''}
      <div class="acts">${v.place?`<a class="btn" href="${esc(mapUrl(v.place))}" target="_blank" rel="noopener">${ic('navigation')}구글 지도</a>`:''}${b?`<button type="button" class="btn line" data-bk="${esc(key)}">결제·서류 관리</button>`:''}</div></div>`})}
let editEv=null,evDay=null,evPart='',evCat='',evRes=false;
const EV_CATS=['관광지','식당','카페','쇼핑','교통','숙소','기타'];
function evForm(ev,part){editEv=ev;evDay=ev?.date||curDay||days()[0];evPart=ev?(ev.part||partOfTime(ev.time)):(part||'오전');evCat=ev?.cat||'기타';evRes=!!(ev?.bk?.status&&ev.bk.status!=='none');
  $('evH').textContent=ev?'일정 수정':'일정 추가';dayPicker($('evDays'),evDay,null,d=>evDay=d);
  $('evTime').value=ev?.time||'';partPicker('evPart','evTime',evPart,p=>evPart=p);chips($('evCat'),EV_CATS,evCat,v=>evCat=v,CAT_LABEL);
  chips($('evRes'),['필요 없어요','예약이 필요해요'],evRes?'예약이 필요해요':'필요 없어요',v=>evRes=v==='예약이 필요해요');
  $('evTitle').value=ev?.title||'';$('evPlace').value=ev?.place||'';$('evMemo').value=ev?.memo||'';$('evDel').hidden=!ev;
  $('evFrom').hidden=!!ev;$('evFrom').dataset.city=dayCity(evDay);$('evLinks').innerHTML=ev?`${ev.place?`<a class="btn line sm" href="${esc(mapUrl(ev.place))}" target="_blank" rel="noopener">구글 지도</a>`:''}${evRes?`<button type="button" class="btn line sm" data-bk="plan:${esc(ev.id)}">예약 관리</button>`:''}`:'';
  openSheet('evSheet')}
$('evFrom').onclick=e=>{e.preventDefault();go('explore')};
$('addEv').onclick=()=>evForm(null);
$('evForm').onsubmit=e=>{e.preventDefault();const title=$('evTitle').value.trim();if(!title){$('evTitle').focus();return}
  const place=$('evPlace').value.trim(),same=editEv&&editEv.place===place;
  const obj={...(editEv||{}),id:editEv?.id||uid(),date:evDay,time:$('evTime').value,part:evPart,cat:evCat,title,place,memo:$('evMemo').value.trim(),by:editEv?.by||me,created:editEv?.created||Date.now()};
  if(!same)delete obj.ll;
  obj.bk=evRes?{...(editEv?.bk||{}),status:editEv?.bk?.status&&editEv.bk.status!=='none'?editEv.bk.status:'need'}:editEv?.bk?{...editEv.bk,status:'none'}:undefined;if(!obj.bk)delete obj.bk;
  put('plan',obj);curDay=evDay;closeSheets();renderPlan();if(!obj.ll&&place&&!safeUrl(place))geocode('plan',obj.id,place);
  if(evRes&&!editEv)toast('예약 관리에도 넣었어요',()=>{setSub('book');go('ready')},'예약 보기')};
$('evDel').onclick=()=>{const old=editEv;if(!old)return;del('plan',old.id);closeSheets();toast('일정을 지웠어요',()=>put('plan',old))};

/* ---------- EXPLORE: recommendations & favourites ---------- */
let recCity=null,recCat='관광지';
const recCities=['로마','피렌체','소도시','나폴리','소렌토','포지타노'];
const REC_CATS=['관광지','대표 음식','식당','카페','쇼핑','사진 명소'];
function setX(x){document.querySelectorAll('#v-explore .seg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.x===x));$('x-rec').hidden=x!=='rec';$('x-fav').hidden=x!=='fav'}
document.querySelector('#v-explore .seg').onclick=e=>{const b=e.target.closest('button');if(b)setX(b.dataset.x)};
function cityLabel(c){const ds=cityDays(c);if(!ds.length)return c;const g=[];for(const d of ds){const l=g[g.length-1];if(l&&Math.round((pd(d)-pd(l[l.length-1]))/864e5)===1)l.push(d);else g.push([d])}
  const f=x=>{const a=pd(x[0]),b=pd(x[x.length-1]);return `${a.getMonth()+1}/${a.getDate()}${x.length>1?'–'+(b.getMonth()===a.getMonth()?'':(b.getMonth()+1)+'/')+b.getDate():''}`};return `${c} ${g.map(f).join(' · ')}`}
const recIn=(city,cat)=>RECS.filter(r=>r.city===city&&(r.cat===cat||(cat==='사진 명소'&&(DATA.photoSpots||[]).includes(r.id))));
const inPlanPill=p=>p?.inPlan?`<span class="pill dark">${esc(md(p.day))} ${esc(p.time||p.part||'')}</span>`:'';
const heartBtn=(id,on,name)=>`<button type="button" class="heart" data-heart="${esc(id)}" aria-pressed="${!!on}" aria-label="${esc(name)} 관심">${ic('heart')}</button>`;
const recCard=r=>{const f=favOf(r.id),has=PHOTOS[r.id];return `<article class="pc${has?'':' np'}"><button type="button" class="hit" data-view="${esc(r.id)}" aria-label="${esc(r.ko)} 자세히"></button>${has?photo(r.id,'',r.ko):`<span class="th">${tIcon(CAT_TYPE[r.cat])}</span>`}<div class="tx"><small>${esc(r.name)}</small><b>${esc(r.ko)}</b><p>${esc(r.desc)}</p><span class="row">${resPill(r.res)}${inPlanPill(f)}</span></div>${heartBtn(r.id,f,r.ko)}</article>`};
const ownCard=p=>`<article class="pc np"><button type="button" class="hit" data-view="${esc(p.id)}" aria-label="${esc(p.name)} 자세히"></button><span class="th">${tIcon(CAT_TYPE[p.cat])}</span><div class="tx"><small>${esc(p.by||'우리')} 추가</small><b>${esc(p.name)}</b>${p.memo?`<p>${esc(p.memo)}</p>`:''}<span class="row">${resPill(p.res)}${inPlanPill(p)}</span></div></article>`;
function renderExplore(){
  if(!recCity){const l=legOf(today());recCity=l?dayCity(today()):'로마'}
  chips($('recCity'),recCities,recCity,v=>{recCity=v;renderExplore()},cityLabel);
  chips($('recCat'),REC_CATS,recCat,v=>{recCat=v;renderExplore()},CAT_LABEL);
  const mineHere=S.places.filter(p=>!p.recId&&p.city===recCity&&p.cat===recCat);
  $('recList').innerHTML=mineHere.map(ownCard).join('')+(recCat==='대표 음식'
    ?DISHES.filter(d=>d.city===recCity).map(d=>`<article class="pc"><button type="button" class="hit" data-dish="${esc(d.id)}" aria-label="${esc(d.ko)} 자세히"></button>${photo(d.id,'',d.ko)||`<span class="th">${tIcon('food')}</span>`}<div class="tx"><small>${esc(d.name)}</small><b>${esc(d.ko)}</b><p>${esc(d.desc)}</p><span class="row"><span class="pill">먹을 수 있는 곳 ${(d.at||[]).length}</span></span></div></article>`).join('')||'<div class="empty">이 도시 음식은 아직 없어요.</div>'
    :recIn(recCity,recCat).map(recCard).join('')||(mineHere.length?'':'<div class="empty">이 분류엔 아직 추천이 없어요.<br>찾아본 곳이 있으면 위의 장소 추가를 눌러 주세요.</div>'));
  const fs=S.places.slice().sort((a,b)=>(a.created||0)-(b.created||0));
  renderIgWait();
  $('favTab').textContent=`관심 ${fs.length}`;
  $('favCount').textContent=fs.length?`${fs.length}곳 · ${fs.filter(p=>p.inPlan).length}곳 일정에 넣음`:'';
  const cs=[...new Set([...CITIES,...fs.map(p=>p.city)])].filter(c=>fs.some(p=>p.city===c));
  $('favList').innerHTML=cs.length?cs.map(c=>`<div class="cityhd"><b>${esc(c)}</b><span class="muted">${esc(IT[c]||'')}</span></div><div class="stack">${fs.filter(p=>p.city===c).map(p=>`<div class="card fav"><button type="button" class="li" data-view="${esc(p.id)}">${thumb(p.recId,CAT_TYPE[p.cat])}<span class="tx"><b>${esc(p.name)}</b><small>${esc([CAT_LABEL(p.cat||''),p.by?p.by+' 담음':''].filter(Boolean).join(' · '))}</small></span></button>${heartBtn(p.id,1,p.name)}
    <div class="row">${inPlanPill(p)||resPill(p.res)}<button type="button" class="btn sm" data-slot="${esc(p.id)}">${p.inPlan?'날짜 바꾸기':'일정에 추가'}</button></div></div>`).join('')}</div>`).join('')
    :'<div class="empty">아직 담은 곳이 없어요.<br>추천에서 하트를 눌러 보세요.</div>';
}
function toggleHeart(id){const p=S.places.find(x=>x.id===id)||favOf(id);
  if(!p){const n=ensurePlace(id);n&&toast(`‘${n.name}’ 관심에 담았어요`);return}
  if(p.inPlan||p.bk?.status==='done'){toast(p.inPlan?'일정에 들어 있어요. 일정에서 먼저 빼 주세요':'예약이 완료된 곳이라 뺄 수 없어요');return}
  del('places',p.id);toast(`‘${p.name}’ 관심에서 뺐어요`,()=>put('places',p))}
document.addEventListener('click',e=>{let b;
  if(b=e.target.closest('[data-heart]'))toggleHeart(b.dataset.heart);
  if(b=e.target.closest('[data-slot]')){const p=S.places.find(x=>x.id===b.dataset.slot)||favOf(b.dataset.slot);const r=p||recOf(b.dataset.slot);r&&slotForm(p||{recId:r.id,name:r.ko,it:r.name,city:r.city,cat:r.cat,res:r.res,ll:r.ll,fresh:1})}
  if(b=e.target.closest('[data-info]'))infoForm(b.dataset.info);
  if(b=e.target.closest('[data-pledit]'))plForm(S.places.find(x=>x.id===b.dataset.pledit));
});
/* 장소 상세 */
const dist=(a,b)=>{const R=6371e3,r=Math.PI/180,x=(b[1]-a[1])*r*Math.cos((a[0]+b[0])/2*r),y=(b[0]-a[0])*r;return Math.hypot(x,y)*R};
const mTxt=m=>m<1000?Math.round(m/10)*10+'m':(m/1000).toFixed(1)+'km';
function factRow(label,mine,fact){return `<div><dt>${label}</dt><dd>${mine?`${esc(mine)}<small>우리가 확인함</small>`:fact?.v?`${esc(fact.v)}${safeUrl(fact.src)?`<a href="${esc(fact.src)}" target="_blank" rel="noopener">출처</a>`:''}`:askPill}</dd></div>`}
function placeView(ref){showDetail(()=>{const p=placeOf(ref);if(!p)return'';const f=p.f,m=p.mine,food=p.type==='food'||p.type==='cafe',fav=p.fav,ds=p.rec?dishesAt(p.id):[],book=safeUrl(m.url)||safeUrl(f.book),bk=fav&&bkOfPlace(fav);
  const near=p.ll?RECS.filter(r=>r.id!==p.id&&['관광지','식당','카페'].includes(r.cat)).map(r=>({r,d:dist(p.ll,r.ll)})).filter(x=>x.d<900).sort((a,b)=>a.d-b.d).slice(0,6):[];
  const ph=PHOTOS[p.id],dp=!ph&&food&&ds.find(d=>PHOTOS[d.id]);
  return `<div class="cover${ph||dp?'':' np'}">${ph?photo(p.id,'',p.name):dp?photo(dp.id,'',dp.ko):`<span class="th xl">${tIcon(p.type)}</span><span class="muted">매장 사진은 구글 지도에서 확인해 주세요</span>`}${heartBtn(fav?fav.id:p.id,fav,p.name)}</div>
  <div class="dt">${dp?`<p class="cap">${esc(dp.ko)} 예시 사진이에요. 이 가게 사진은 아니에요.</p>`:''}
    <small class="muted">${esc([p.city,CAT_LABEL(p.cat)].join(' · '))}</small><h2>${esc(p.name)}</h2>${p.it?`<p class="muted">${esc(p.it)}</p>`:''}
    <div class="row">${inPlanPill(fav)}${fav?.inPlan&&bk&&bk.status!=='none'?bkPill(bk.status):resPill(p.res)}</div>
    ${p.desc?`<p>${esc(p.desc)}</p>`:''}${p.memo?`<p>${esc(p.memo)}</p>`:''}
    ${f.note?`<p class="tipbox"><b>알아둘 점</b><br>${esc(f.note)}</p>`:''}
    ${f.points?.length?`<h3>추천 관람 포인트</h3><ul>${f.points.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
    ${f.menu?.length||ds.length||m.menu?`<h3>대표 메뉴</h3><div class="row">${m.menu?`<span class="pill">${esc(m.menu)}</span>`:''}${ds.map(d=>`<button type="button" class="pill lkp" data-dish="${esc(d.id)}">${esc(d.ko)}</button>`).join('')}${(f.menu||[]).filter(x=>!ds.some(d=>x.includes(d.ko))).map(x=>`<span class="pill">${esc(x)}</span>`).join('')}</div>`:food?`<h3>대표 메뉴</h3>${askPill}`:''}
    <dl class="card facts">${food?factRow('예상 가격대',m.fee,f.price):`<div><dt>관람 시간</dt><dd>${f.dur?esc(f.dur)+'<small>대략적인 추정이에요</small>':askPill}</dd></div>`+factRow('입장료',m.fee,f.fee)}${factRow('운영시간',m.hours,f.hours)}${factRow('휴무일',m.closed,f.closed)}</dl>
    ${p.rec?`<p class="cap">${esc(DATA.checked)} 확인. 2027년 요금과 시간은 바뀔 수 있으니 예약 전에 한 번 더 봐 주세요.</p>`:''}
    <div class="acts"><button type="button" class="btn" data-slot="${esc(fav?fav.id:p.id)}">${ic('calendar-plus')}${fav?.inPlan?'날짜·시간 바꾸기':'일정에 추가'}</button>
      ${fav?.inPlan?`<button type="button" class="btn line" data-bk="place:${esc(fav.id)}">${ic('ticket')}예약 관리</button>`:''}
      ${book?`<a class="btn line" href="${esc(book)}" target="_blank" rel="noopener">공식 예약</a>`:''}${safeUrl(f.url)&&f.url!==book?`<a class="btn line" href="${esc(f.url)}" target="_blank" rel="noopener">공식 사이트</a>`:''}
      <a class="btn line" href="${esc(mapUrl(p.q,p.city))}" target="_blank" rel="noopener">${ic('navigation')}구글 지도</a>${safeUrl(fav?.ig)?`<a class="btn line" href="${esc(fav.ig)}" target="_blank" rel="noopener">인스타 게시물</a>`:''}</div>
    ${!book&&['must','rec','ticket'].includes(p.res)?`<p class="cap">예약 링크 ${askPill}</p>`:''}
    <div class="row"><button type="button" class="lk" data-info="${esc(p.id)}">확인한 정보 적기</button>${fav&&!p.rec?`<button type="button" class="lk" data-pledit="${esc(fav.id)}">장소 수정</button>`:''}${fav?.inPlan?`<button type="button" class="lk" data-mapday="${esc(fav.day)}">이 날 동선 보기</button>`:''}</div>
    ${near.length?`<details class="fold" data-k="near"${isOpen('near')}><summary>${ic('map-pin')}<span>가까운 곳</span><b>${near.length}</b>${ic('chevron-down')}</summary><div class="in">${near.map(x=>`<button type="button" class="li" data-view="${esc(x.r.id)}">${thumb(x.r.id,CAT_TYPE[x.r.cat])}<span class="tx"><b>${esc(x.r.ko)}</b><small>${esc(CAT_LABEL(x.r.cat))} · 직선거리 ${mTxt(x.d)}</small></span>${ic('chevron-right')}</button>`).join('')}</div></details>`:''}
    ${credit(ph?p.id:dp?.id)}</div>`})}
const credit=id=>{const p=PHOTOS[id];return p?`<p class="cap">사진: <a href="${esc(p.src)}" target="_blank" rel="noopener">${esc(p.by)}</a>, ${esc(p.lic)} (Wikimedia Commons, 크기 조정)</p>`:''};
function dishView(id){const d=DISHES.find(x=>x.id===id);if(!d)return;showDetail(()=>`${PHOTOS[id]?`<div class="cover">${photo(id,'',d.ko)}</div>`:''}<div class="dt"><small class="muted">${esc(d.city)} 대표 음식</small><h2>${esc(d.ko)}</h2><p class="muted">${esc(d.name)}</p><p>${esc(d.desc)}</p><h3>먹을 수 있는 곳</h3><div class="card list">${(d.at||[]).map(recOf).filter(Boolean).map(r=>`<button type="button" class="li" data-view="${esc(r.id)}">${thumb(r.id,CAT_TYPE[r.cat])}<span class="tx"><b>${esc(r.ko)}</b><small>${esc(RES[r.res]?.[0]||'')}${favOf(r.id)?.inPlan?` · ${esc(md(favOf(r.id).day))} 일정`:''}</small></span>${ic('chevron-right')}</button>`).join('')||'<p class="none">확인된 식당이 아직 없어요.</p>'}</div>${credit(id)}</div>`)}
/* 우리가 확인한 정보 */
let infoId='';
function infoForm(id){const p=placeOf(id);if(!p)return;infoId=id;$('inH').textContent=p.name;const m=p.mine;$('inFee').value=m.fee||'';$('inHours').value=m.hours||'';$('inClosed').value=m.closed||'';$('inMenu').value=m.menu||'';$('inUrl').value=m.url||'';$('inMenuBox').hidden=!['food','cafe'].includes(p.type);openSheet('inSheet')}
$('inForm').onsubmit=e=>{e.preventDefault();const u=$('inUrl').value.trim();if(u&&!safeUrl(u)){toast('링크는 https:// 로 시작해야 해요');return}
  vput('info',infoId,{fee:$('inFee').value.trim(),hours:$('inHours').value.trim(),closed:$('inClosed').value.trim(),menu:$('inMenu').value.trim(),url:u,by:me});closeSheets();toast('확인한 정보를 저장했어요')};
/* 일정에 넣기 */
let slotP=null,slotDay=null,slotPart='';
function slotForm(p){slotP=p;const cd=cityDays(p.city);slotDay=p.day||(cd.includes(curDay)?curDay:cd[0])||days()[0];slotPart=p.part||partOfTime(p.time)||CAT_PART[p.cat]||'오후';
  $('slotH').textContent=p.inPlan?'일정 바꾸기':'일정에 추가';$('slotSub').textContent=`${p.name} · ${p.city}`;
  dayPicker($('slotDays'),slotDay,p.city,d=>slotDay=d);
  $('slotTime').value=p.time||'';partPicker('slotPart','slotTime',slotPart,v=>slotPart=v);$('slotMemo').value=p.planMemo||'';
  const r=p.res;$('slotRes').hidden=!['must','rec','ticket','queue'].includes(r);
  $('slotRes').textContent=r==='must'||r==='ticket'?'예약이 필요한 곳이에요. 넣으면 예약 관리에도 자동으로 올라가요.':r==='rec'?'예약하는 게 좋은 곳이에요. 예약 관리에 ‘예약 검토’로 올라가요.':'예약을 받지 않는 곳이에요. 여는 시간 전에 가서 줄 서는 게 좋아요.';
  $('slotDel').hidden=!p.inPlan;openSheet('slotSheet')}
$('slotForm').onsubmit=e=>{e.preventDefault();if(!slotP)return;const p=slotP.fresh?ensurePlace(slotP.recId):S.places.find(x=>x.id===slotP.id)||slotP;const time=$('slotTime').value;
  const next={...p,inPlan:true,day:slotDay,time,part:slotPart,planMemo:$('slotMemo').value.trim()};
  if(!next.bk?.status&&autoBk(p.res))next.bk={...(next.bk||{}),status:autoBk(p.res)};
  put('places',next);curDay=slotDay;const d=slotDay;closeSheets();renderPlan();toast(`${md(d)} ${time||slotPart}에 넣었어요${next.bk&&['need','review'].includes(next.bk.status)?'. 예약 관리에도 올렸어요':''}`,()=>goMapDay(d),'동선 보기')};
$('slotDel').onclick=()=>{if(!slotP)return;const old=S.places.find(x=>x.id===slotP.id);if(!old)return;put('places',{...old,inPlan:false,day:'',time:'',part:''});closeSheets();toast('일정에서 뺐어요',()=>put('places',old))};
/* 직접 추가한 장소 */
let editPl=null,plCity,plCat,plRes;
function plForm(p){editPl=p||null;$('plH').textContent=p?'장소 수정':'장소 추가';$('plName').value=p?.name||'';$('plAddr').value=p?.addr||'';$('plMemo').value=p?.memo||'';
  plCity=p?.city||recCity||'로마';plCat=p?.cat||(PL_CATS.includes(recCat)?recCat:'식당');plRes=p?.res||'no';
  chips($('plCity'),CITIES,plCity,v=>plCity=v);chips($('plCat'),PL_CATS,plCat,v=>plCat=v,CAT_LABEL);chips($('plRes'),['must','rec','queue','no'],plRes,v=>plRes=v,v=>RES[v][0]);
  igReset(!p);
  $('plDel').hidden=!p;openSheet('plSheet')}
$('addPl').onclick=()=>plForm(null);
/* 인스타 링크로 채우기: 서버가 본문만 읽어 오고, 장소는 insta.js 규칙으로 찾아요. 못 찾으면 '정리 대기'에 남겨요 */
let igCur=null,igRun=0;
const igWaits=()=>vlist('ig').sort((a,b)=>(b.created||0)-(a.created||0));
function igReset(show){igCur=null;igRun++;$('igBox').hidden=!show;$('igIn').value='';$('igOut').innerHTML='';$('igGo').disabled=false}
function igDone(){if(igCur?.key&&vget('ig',igCur.key))vdel('ig',igCur.key);igCur=null}
function igFill(p){if(p.name)$('plName').value=p.name;if(p.addr)$('plAddr').value=p.addr;if(p.memo)$('plMemo').value=p.memo;
  if(p.city)$('plCity').querySelector(`[data-v="${p.city}"]`)?.click();if(p.cat)$('plCat').querySelector(`[data-v="${p.cat}"]`)?.click();if(p.res)$('plRes').querySelector(`[data-v="${p.res}"]`)?.click()}
const igKeep=()=>igCur?.link?`<button type="button" class="btn line sm" data-igkeep>${vget('ig',igCur.key)?'정리 대기에 그대로 두기':'링크만 저장하고 나중에 정리'}</button>`:'';
const igText=()=>igCur?.caption?`<details class="igcap"><summary>본문 보기</summary><p>${esc(igCur.caption)}</p></details>`:'';
function igShow(){const f=igCur.found=INSTA.parse(igCur.caption||''),dup=igCur.link&&S.places.find(p=>p.ig===igCur.link);
  const note=dup?`<p class="cap">이 게시물에서 이미 ‘${esc(dup.name)}’을 담았어요.</p>`:'';
  if(f.length>1){$('igOut').innerHTML=`${note}<p><b>${f.length}곳을 찾았어요.</b> 담을 곳을 골라 주세요.</p><div class="iglist">${f.map((p,i)=>`<label><input type="checkbox" value="${i}"><span><b>${esc(p.name)}</b><small>${esc([p.city||plCity,CAT_LABEL(p.cat||plCat),p.addr].filter(Boolean).join(' · '))}</small></span></label>`).join('')}</div><div class="row"><button type="button" class="btn sm" data-igadd disabled>고른 곳 담기</button>${igKeep()}</div>${igText()}`;return}
  if(f.length===1)igFill(f[0]);else if(igCur.caption){const h=INSTA.hints(igCur.caption);igFill({city:h.city,cat:h.cat,res:h.res})}
  $('igOut').innerHTML=note+(f[0]?.name?'<p><b>아래 칸을 채웠어요.</b> 맞는지 보고 저장해 주세요.</p>':`<p><b>${igCur.caption?'본문에서 가게 이름을 못 찾았어요.':'이 게시물은 읽을 수 없어요.'}</b> 이름을 직접 적거나 링크만 저장해 주세요.</p>`)+(f[0]?.name?'':`<div class="row">${igKeep()}</div>`)+igText()}
async function igLoad(){const raw=$('igIn').value.trim();if(!raw){$('igIn').focus();return}
  const link=INSTA.linkOf(raw),rest=raw.replace(/https?:\/\/\S+/g,'').trim();
  if(!link){if(/https?:\/\/(www\.)?instagram\.com/i.test(raw)&&!rest){$('igOut').innerHTML='<p>계정 주소 말고 게시물이나 릴스 링크를 넣어 주세요.</p>';return}
    igCur={...(igCur?.link?{link:igCur.link,key:igCur.key}:{}),caption:raw.slice(0,6000)};igShow();return}
  igCur={link,key:INSTA.keyOf(link),caption:rest.length>20?rest.slice(0,6000):''};if(igCur.caption){igShow();return}
  const run=++igRun;$('igGo').disabled=true;$('igOut').innerHTML='<p>게시물을 읽는 중이에요…</p>';
  let r=null;try{const res=await fetch(SB_URL+'/functions/v1/insta',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code,url:link}),signal:AbortSignal.timeout?.(30000)});r=await res.json()}catch{}
  if(run!==igRun)return;$('igGo').disabled=false;
  if(r?.reason==='code'){lockOut();closeSheets();return}
  if(r?.key){igCur.key=r.key;igCur.link=r.link}
  if(r?.ok)Object.assign(igCur,{caption:r.caption,author:r.author});
  if(!r||r.reason==='server'){$('igOut').innerHTML=`<p><b>연결이 안 돼요.</b> 링크만 저장해 두면 나중에 다시 읽을 수 있어요.</p><div class="row">${igKeep()}</div>`;return}
  igShow()}
$('igGo').onclick=igLoad;
$('igIn').addEventListener('paste',()=>setTimeout(()=>{if(INSTA.linkOf($('igIn').value))igLoad()},0));
$('igIn').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();igLoad()}});
const igPicked=()=>[...$('igOut').querySelectorAll('input:checked')].map(x=>igCur.found[+x.value]);
$('igOut').addEventListener('change',()=>{const b=$('igOut').querySelector('[data-igadd]');if(b){const n=igPicked().length;b.disabled=!n;b.textContent=n?`${n}곳 담기`:'고른 곳 담기'}});
$('igOut').addEventListener('click',e=>{
  if(e.target.closest('[data-igkeep]')){const{key,link,caption='',author=''}=igCur;if(!vget('ig',key))vput('ig',key,{link,caption,author,by:me,created:Date.now()});closeSheets();setX('fav');renderExplore();toast('정리 대기에 저장했어요');return}
  if(!e.target.closest('[data-igadd]'))return;
  const now=Date.now(),objs=igPicked().map((p,i)=>({id:uid()+i,name:p.name,city:p.city||plCity,cat:p.cat||plCat,addr:p.addr,memo:p.memo,res:p.res,by:me,inPlan:false,day:'',time:'',created:now+i,...(igCur.link?{ig:igCur.link}:{})}));
  if(!objs.length)return;objs.forEach(o=>put('places',o));igDone();closeSheets();setX('fav');renderExplore();toast(`${objs.length}곳을 관심에 담았어요`);
  // 위치 찾기는 무료 서비스라 1초에 한 번씩만 물어봐요
  (async()=>{const wait=()=>new Promise(r=>setTimeout(r,1100));for(const o of objs){const c=IT[o.city]&&!['기타','소도시'].includes(o.city)?IT[o.city]+', ':'';
    if(!(o.addr&&await geocode('places',o.id,o.addr))){if(o.addr)await wait();await geocode('places',o.id,`${o.name}, ${c}Italia`)}await wait()}})()});
function renderIgWait(){const w=igWaits();$('igWait').innerHTML=w.length?`<div class="cityhd"><b>정리 대기</b><span class="muted">${w.length}</span></div><div class="stack" style="margin-bottom:18px">${w.map(x=>`<div class="card fav"><div class="tx"><b>${esc(x.author?'@'+x.author:'인스타 게시물')}</b><p class="igsnip">${esc((x.caption||'아직 내용을 읽지 못했어요.').replace(/\s+/g,' ').slice(0,90))}</p></div><div class="row"><button type="button" class="btn sm" data-igopen="${esc(x.id)}">이름 적기</button><a class="btn line sm" href="${esc(safeUrl(x.link))}" target="_blank" rel="noopener">게시물 보기</a><button type="button" class="lk" data-igdel="${esc(x.id)}">지우기</button></div></div>`).join('')}</div>`:''}
$('igWait').addEventListener('click',e=>{let b;
  if(b=e.target.closest('[data-igopen]')){const x=vget('ig',b.dataset.igopen);if(!x)return;const id=b.dataset.igopen;plForm(null);$('igIn').value=x.link;
    if(x.caption){igCur={link:x.link,key:id,caption:x.caption,author:x.author};igShow()}else igLoad()}
  if(b=e.target.closest('[data-igdel]')){const id=b.dataset.igdel,x=vget('ig',id);if(!x)return;vdel('ig',id);toast('정리 대기에서 지웠어요',()=>vput('ig',id,x))}});
async function geocode(col,id,q){if(!navigator.onLine)return;
  try{const r=await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=it&accept-language=ko&q='+encodeURIComponent(q));const j=await r.json();
    if(j[0]){const cur=S[col].find(x=>x.id===id);if(cur&&!cur.ll)put(col,{...cur,ll:[+j[0].lat,+j[0].lon]});return true}}catch{}return false}
// 구글 지도 긴 링크에는 좌표가 들어 있어요 (짧은 링크에는 없어요)
const linkLL=u=>{let s=u;try{s=decodeURIComponent(u)}catch{}const m=s.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/)||s.match(/[?&](?:q|query|ll|destination)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/)||s.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);return m&&+m[1]>35&&+m[1]<48&&+m[2]>6&&+m[2]<19?[+m[1],+m[2]]:null};
$('plForm').onsubmit=e=>{e.preventDefault();const name=$('plName').value.trim();if(!name){$('plName').focus();return}
  const raw=$('plAddr').value.trim(),url=(raw.match(/https:\/\/\S+/)||[])[0]||'',addr=url||raw,isNew=!editPl;
  const changed=isNew||editPl.name!==name||editPl.city!==plCity||(editPl.addr||'')!==addr;
  const obj={...(editPl||{}),id:editPl?.id||uid(),name,city:plCity,cat:plCat,addr,memo:$('plMemo').value.trim(),res:plRes,by:editPl?.by||me,inPlan:editPl?.inPlan||false,day:editPl?.day||'',time:editPl?.time||'',created:editPl?.created||Date.now()};
  if(changed&&!editPl?.recId){delete obj.ll;const l=url&&linkLL(url);if(l)obj.ll=l}
  if(isNew&&igCur?.link)obj.ig=igCur.link;
  put('places',obj);if(isNew)igDone();closeSheets();
  if(isNew){recCity=recCities.includes(plCity)?plCity:recCity;if(REC_CATS.includes(plCat)&&recCities.includes(plCity)){recCat=plCat;setX('rec')}else setX('fav');renderExplore();
    toast(`‘${name}’ 추가했어요`,()=>slotForm(S.places.find(x=>x.id===obj.id)||obj),'일정에 추가')}
  if(!obj.ll){const c=IT[plCity]&&plCity!=='기타'&&plCity!=='소도시'?IT[plCity]+', ':'';(async()=>{const ok=(addr&&!url&&await geocode('places',obj.id,addr))||await geocode('places',obj.id,`${name}, ${c}Italia`);
    if(!ok&&navigator.onLine)toast('위치를 못 찾았어요. 주소를 넣으면 동선에 나와요',()=>plForm(S.places.find(x=>x.id===obj.id)),'주소 넣기')})()}};
$('plDel').onclick=()=>{const old=editPl;if(!old)return;del('places',old.id);closeSheets();toast(`‘${old.name}’ 지웠어요`,()=>put('places',old))};

/* ---------- MAP (구글 지도 키가 있으면 구글, 없거나 실패하면 기본 지도) ---------- */
let map=null,eng='',mLayer=null,gObjs=[],iw=null,gFail=false,gLoad=null,showRecs=false,mapMode='all',mapCity='로마',mapDay='',nearOf=null,nearCat='관광지';
const gKey=()=>(S.meta.gmaps||{}).key||'';
const COL={};function readCols(){COL.ink='#111111';COL.acc='#0F6B6B';COL.gray='#A3A3A0';COL.mid='#6B6B6B';COL.rail='#A94A3B';COL.car='#B98A3E';COL.stay='#4C708C';COL.air='#56765A'}
function pop(o){const f=o.recId?favOf(o.recId):o.placeId?S.places.find(p=>p.id===o.placeId):null;const ref=f?f.id:o.recId;
  return `<div class="pop"><b>${esc(o.title)}</b><small>${esc(o.sub||'')}</small><div class="row">${ref?`<button type="button" data-view="${esc(ref)}">자세히</button><button type="button" data-slot="${esc(ref)}">${f?.inPlan?'날짜 바꾸기':'일정에 추가'}</button>`:''}${o.ev?`<button type="button" data-ev="${esc(o.ev)}">자세히</button>`:''}${o.pin?`<button type="button" data-pin="${esc(o.pin)}">수정</button>`:''}${o.near?`<button type="button" data-near="${o.near.join(',')}" data-nt="${esc(o.title)}">주변 보기</button>`:''}<a href="${esc(mapUrl(o.q||o.title,o.city))}" target="_blank" rel="noopener">구글 지도</a></div></div>`}
const inCity=(ll,c)=>{const rs=RECS.filter(r=>r.city===c);return rs.some(r=>dist(r.ll,ll)<6000)};
// 하루 동선: 위치가 있는 일정만 순서대로
function dayStops(d){let n=0;return dayEvents(d).map(e=>({...e,no:e.ll?++n:0}))}
function dayLegs(d){const st=dayStops(d).filter(e=>e.ll);const out=[];for(let i=1;i<st.length;i++){const a=st[i-1],b=st[i],from=a.llEnd||a.ll;out.push({key:`${a.key}>${b.key}`,a,b,from,to:b.ll,same:dist(from,b.ll)<60})}return out}
const legMode=(d,l)=>vget('day',d)?.modes?.[l.key]||(dist(l.from,l.to)>4000?'car':'walk');
const MODES={walk:['도보','footprints','walking'],car:['차량','car-front','driving'],transit:['대중교통','bus','transit']};
/* 이동 시간: 실제 도로를 따라 계산하는 길찾기 서비스(OSRM)의 답만 써요. 답이 없으면 '확인 필요' */
let routes=ls.get('trip.routes',{}),rq=[],rbusy=false;const rFail={};
const rKey=(m,a,b)=>`${m}:${a.map(x=>x.toFixed(4))}>${b.map(x=>x.toFixed(4))}`;
function wantRoute(m,a,b){const k=rKey(m,a,b);if(routes[k]||rFail[k])return;if(!rq.some(x=>x.k===k))rq.push({k,m,a,b});runRoutes()}
async function runRoutes(){if(rbusy||!navigator.onLine)return;rbusy=true;
  while(rq.length){const x=rq.shift();try{const v=x.m==='transit'?await gTransit(x):await osrm(x);routes[x.k]=v;ls.set('trip.routes',routes)}catch{rFail[x.k]=1}
    if(mapMode==='day'&&$('v-map').classList.contains('on'))drawMap(false);
    if(rq.length)await new Promise(r=>setTimeout(r,1050))}
  rbusy=false}
async function osrm(x){const ac=new AbortController();const t=setTimeout(()=>ac.abort(),12000);
  try{const r=await fetch(`https://routing.openstreetmap.de/routed-${x.m==='car'?'car':'foot'}/route/v1/driving/${x.a[1]},${x.a[0]};${x.b[1]},${x.b[0]}?overview=simplified&geometries=geojson`,{signal:ac.signal});const j=await r.json();const v=j.routes?.[0];
    if(j.code!=='Ok'||!v||j.waypoints.some(w=>w.distance>400))throw 0;return{m:Math.round(v.distance),s:Math.round(v.duration),g:v.geometry.coordinates.map(c=>[+c[1].toFixed(5),+c[0].toFixed(5)])}}finally{clearTimeout(t)}}
async function gTransit(x){if(eng!=='google')throw 0;const r=await new google.maps.DirectionsService().route({origin:{lat:x.a[0],lng:x.a[1]},destination:{lat:x.b[0],lng:x.b[1]},travelMode:'TRANSIT'});const l=r.routes[0].legs[0];return{m:l.distance.value,s:l.duration.value,g:r.routes[0].overview_path.map(p=>[p.lat(),p.lng()])}}
const minTxt=s=>{const m=Math.max(1,Math.round(s/60));return m<60?`${m}분`:`${Math.floor(m/60)}시간${m%60?` ${m%60}분`:''}`};
const dirUrl=(a,b,m)=>`https://www.google.com/maps/dir/?api=1&origin=${a.join(',')}&destination=${b.join(',')}&travelmode=${MODES[m][2]}`;
const PINS=()=>vlist('pin');
function features(){
  const t=T(),pts=t.pts||{},lines=[],marks=[],fit=[];
  const base=()=>{for(const l of t.lines||[])if(pts[l[0]]&&pts[l[1]])lines.push({path:[pts[l[0]].ll,pts[l[1]].ll],dash:l[2]==='car',color:l[2]==='car'?COL.car:COL.rail});
    for(const p of Object.values(pts))marks.push({ll:p.ll,dot:1,size:18,z:100,html:pop({title:p.name,sub:p.sub,q:p.q||p.name})})};
  const stays=(only)=>(t.stays||[]).filter(only||(()=>true)).forEach(x=>{fit.push(x.ll);marks.push({ll:x.ll,color:COL.stay,size:30,icon:'bed-double',z:500,html:pop({title:x.name,sub:`숙소 · ${x.d}`,q:x.q||x.name,near:x.ll})})});
  const pins=(only)=>PINS().filter(p=>p.ll&&only(p)).forEach(p=>marks.push({ll:p.ll,color:p.type==='ZTL'?'#111111':'#6B6B6B',size:24,label:p.type==='ZTL'?'Z':'P',z:450,html:pop({title:p.name,sub:[p.type,p.fee,p.hours,p.memo].filter(Boolean).join(' · '),q:p.ll.join(','),pin:p.id})}));
  const places=(only)=>S.places.filter(p=>p.ll&&only(p)).forEach(p=>{marks.push({ll:p.ll,color:p.inPlan?COL.ink:'#fff',ring:p.inPlan?'':COL.acc,size:p.inPlan?26:20,label:p.inPlan?String(pd(p.day).getDate()):'',z:p.inPlan?400:300,html:pop({title:p.name,sub:`${p.city} · ${CAT_LABEL(p.cat)}${p.inPlan?` · ${md(p.day)} ${p.time||p.part||''}`:' · 관심'}`,q:p.addr||p.it||p.name,city:p.city,placeId:p.id,recId:p.recId,near:p.ll})})});
  const recs=(list)=>list.filter(r=>!favOf(r.id)).forEach(r=>marks.push({ll:r.ll,color:COL.gray,size:16,z:200,html:pop({title:r.ko,sub:`${CAT_LABEL(r.cat)} · 추천`,q:r.name,city:r.city,recId:r.id})}));
  if(mapMode==='day'){
    for(const e of dayStops(mapDay).filter(e=>e.ll)){fit.push(e.ll);marks.push({ll:e.ll,color:COL[e.type]||COL.ink,size:30,label:String(e.no),z:600-e.no,html:pop({title:e.title,sub:[`${e.no}번째`,e.time||e.part].filter(Boolean).join(' · '),q:e.place||e.title,city:e.city,placeId:e.src==='spot'?e.id:'',ev:e.src==='spot'?'':e.key,near:e.ll})});
      if(e.llEnd){fit.push(e.llEnd);lines.push({path:[e.ll,e.llEnd],color:COL[e.type]||COL.ink});marks.push({ll:e.llEnd,dot:1,size:18,z:100,html:pop({title:e.endName,sub:'도착',q:e.endName})})}}
    for(const l of dayLegs(mapDay)){if(l.same)continue;const r=routes[rKey(legMode(mapDay,l),l.from,l.to)];lines.push(r?{path:r.g,color:COL.acc}:{path:[l.from,l.to],dash:1,color:COL.gray})}
    const c=dayCity(mapDay);pins(p=>p.city===c||fit.some(f=>dist(f,p.ll)<5000));if(!fit.length)RECS.filter(r=>r.city===c).forEach(r=>fit.push(r.ll));
    if(showRecs)recs(RECS.filter(r=>fit.some(f=>dist(f,r.ll)<1500)));
  }else if(mapMode==='city'){
    stays(s=>inCity(s.ll,mapCity));places(p=>p.city===mapCity);pins(p=>p.city===mapCity||inCity(p.ll,mapCity));recs(RECS.filter(r=>r.city===mapCity&&(showRecs||nearOf)));
    RECS.filter(r=>r.city===mapCity).forEach(r=>fit.push(r.ll));
  }else{base();stays();places(()=>true);pins(()=>true);if(showRecs)recs(RECS);Object.values(pts).forEach(p=>fit.push(p.ll))}
  if(nearOf){marks.push({ll:nearOf.ll,ringOnly:1,color:'transparent',ring:COL.acc,size:44,z:90,html:pop({title:nearOf.title})});
    if(!showRecs&&mapMode!=='city')recs(nearList())}
  return{lines,marks,fit:nearOf?[nearOf.ll,...nearList().map(r=>r.ll)]:fit};
}
const nearList=()=>nearOf?RECS.filter(r=>r.cat===nearCat).map(r=>({...r,d:dist(nearOf.ll,r.ll)})).filter(r=>r.d>20&&r.d<1500).sort((a,b)=>a.d-b.d).slice(0,10):[];
function teardown(){if(!map)return;if(eng==='leaflet')map.remove();else{gObjs.forEach(o=>o.setMap(null));gObjs=[];$('mapEl').innerHTML=''}map=null;eng=''}
function loadGoogle(key){
  if(window.google?.maps?.Map)return Promise.resolve();
  if(gLoad)return gLoad;
  gLoad=new Promise((res,rej)=>{window.__gmReady=res;
    window.gm_authFailure=()=>{gFail=true;teardown();$('mapStatus').textContent='구글 지도 키가 맞지 않거나 아직 켜지지 않았어요. 기본 지도로 보여드려요.';if($('v-map').classList.contains('on'))showMap()};
    const sc=document.createElement('script');sc.async=true;sc.onerror=()=>{gLoad=null;rej()};
    sc.src=`https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&language=ko&region=IT&loading=async&callback=__gmReady`;document.head.appendChild(sc)});
  return gLoad;
}
async function showMap(){
  renderMapKey();readCols();drawMapUi();
  const want=gKey()&&!gFail?'google':'leaflet';
  if(map&&eng!==want)teardown();
  if(!map){
    if(want==='google'){
      try{await loadGoogle(gKey())}catch{gFail=true;return showMap()}
      if(map)return;
      map=new google.maps.Map($('mapEl'),{center:{lat:42.3,lng:12.6},zoom:6,disableDefaultUI:true,zoomControl:true,fullscreenControl:true,clickableIcons:false,gestureHandling:'greedy',
        styles:[{featureType:'poi.business',stylers:[{visibility:'off'}]},{featureType:'transit',elementType:'labels.icon',stylers:[{visibility:'off'}]}]});
      iw=new google.maps.InfoWindow();eng='google';
    }else{
      if(!window.L){$('mapStatus').textContent='지도를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.';return}
      map=L.map('mapEl',{zoomControl:false}).setView([42.3,12.6],6);
      const esri='https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_';
      L.tileLayer(esri+'Base/MapServer/tile/{z}/{y}/{x}',{maxZoom:16,attribution:'Tiles © Esri — Esri, HERE, Garmin, © OpenStreetMap'}).addTo(map);
      L.tileLayer(esri+'Reference/MapServer/tile/{z}/{y}/{x}',{maxZoom:16}).addTo(map);
      L.control.zoom({position:'topright'}).addTo(map);mLayer=L.layerGroup().addTo(map);eng='leaflet';
    }
  }
  setTimeout(()=>{if(eng==='leaflet')map.invalidateSize();drawMap(true)},60);
}
const mapCenter=()=>{if(!map)return null;const c=map.getCenter();return eng==='google'?[c.lat(),c.lng()]:[c.lat,c.lng]};
function drawMapUi(){
  const ds=days();if(!mapDay||!ds.includes(mapDay))mapDay=curDay||(ds.includes(today())?today():ds[1]||ds[0]||'');
  document.querySelectorAll('#mapSeg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===mapMode));
  $('mapF').hidden=mapMode==='all';
  if(mapMode==='city')chips($('mapF'),recCities,mapCity,v=>{mapCity=v;nearOf=null;drawMap(true)});
  if(mapMode==='day')chips($('mapF'),ds,mapDay,v=>{mapDay=v;nearOf=null;drawMap(true)},md);
  let h='';
  if(nearOf){const l=nearList();h=`<div class="between"><h2>${esc(nearOf.title)} 주변</h2><button type="button" class="lk" id="nearOff">닫기</button></div><div class="chips" id="nearCat"></div><div class="card list">${l.map(r=>`<button type="button" class="li" data-view="${esc(r.id)}">${thumb(r.id,CAT_TYPE[r.cat])}<span class="tx"><b>${esc(r.ko)}</b><small>직선거리 ${mTxt(r.d)}${favOf(r.id)?.inPlan?` · ${esc(md(favOf(r.id).day))} 일정`:''}</small></span>${ic('chevron-right')}</button>`).join('')||'<p class="none">1.5km 안에 추천 장소가 없어요.</p>'}</div>`}
  else if(mapMode==='day'){const st=dayStops(mapDay),legs=Object.fromEntries(dayLegs(mapDay).map(l=>[l.b.key,l]));
    h=`<div class="between"><h2>${esc(md(mapDay))} 방문 순서</h2><a class="lk" href="#plan" data-day="${mapDay}">일정 고치기</a></div><div class="card stops">${st.map(e=>{const l=legs[e.key];let g='';
      if(l&&l.same)g='<div class="leg"><span class="muted">같은 곳이에요</span></div>';
      else if(l){const m=legMode(mapDay,l),k=rKey(m,l.from,l.to),r=routes[k];if(!r)wantRoute(m,l.from,l.to);
        g=`<div class="leg"><span class="mds" role="group" aria-label="이동수단">${Object.entries(MODES).map(([x,v])=>`<button type="button" data-mode="${x}" data-leg="${esc(l.key)}" aria-pressed="${x===m}" aria-label="${v[0]}">${ic(v[1])}</button>`).join('')}</span><span class="lt">${r?`<b>${minTxt(r.s)}</b> · ${mTxt(r.m)}`:rFail[k]||(m==='transit'&&eng!=='google')||!navigator.onLine?'시간 확인 필요':'계산 중…'}</span><a class="lk" href="${esc(dirUrl(l.from,l.to,m))}" target="_blank" rel="noopener">길찾기</a></div>`}
      return g+`<button type="button" class="li" data-ev="${esc(e.key)}"><span class="no${e.no?'':' q'} k-${e.type}">${e.no||'?'}</span><span class="tx"><b>${esc(e.title)}</b><small>${esc([e.time||e.part||'시간 미정',TYPE[e.type]?.[0],e.ll?'':'위치 확인 필요'].filter(Boolean).join(' · '))}</small></span>${ic('chevron-right')}</button>`}).join('')||'<p class="none">이 날은 아직 일정이 없어요.</p>'}</div>
      <p class="status">도보·차량 시간은 OpenStreetMap 길찾기로 실제 도로를 따라 계산해요. 교통 상황은 들어 있지 않아요. 대중교통은 길찾기를 눌러 구글 지도에서 확인해 주세요.</p>`}
  const ps=PINS().filter(p=>mapMode==='all'||p.city===(mapMode==='city'?mapCity:dayCity(mapDay)));
  h+=`<div class="between" style="margin-top:22px"><h2>주차장·ZTL</h2><button type="button" class="btn sm soft2" id="pinAdd">${ic('plus')}등록</button></div><div class="card list">${ps.map(p=>`<button type="button" class="li" data-pin="${esc(p.id)}"><span class="th">${ic(p.type==='ZTL'?'ban':'square-parking')}</span><span class="tx"><b>${esc(p.name)}</b><small>${esc([p.type,p.city,p.fee,p.hours,p.ll?'':'위치 없음'].filter(Boolean).join(' · '))}</small></span>${ic('chevron-right')}</button>`).join('')||'<p class="none">ZTL은 허가 없이 차로 들어가면 벌금이 나오는 구역이에요. 숙소에 물어본 내용이나 주차장을 적어 두세요.</p>'}</div>`;
  $('mapList').innerHTML=h;
  if(nearOf){chips($('nearCat'),['관광지','식당','카페','쇼핑','사진 명소'],nearCat,v=>{nearCat=v;drawMap(true)},CAT_LABEL);$('nearOff').onclick=()=>{nearOf=null;drawMap(true)}}
  $('pinAdd').onclick=()=>pinForm(null);
}
const geoTried=new Set();
function drawMap(fit){
  if(mapMode==='day')for(const e of dayEvents(mapDay))if(e.src==='own'&&!e.ll&&e.place&&!safeUrl(e.place)&&!geoTried.has(e.id)){geoTried.add(e.id);geocode('plan',e.id,e.place)} // 예전에 적은 일정도 주소로 위치를 찾아요
  drawMapUi();if(!map)return;const F=features();
  if(eng==='google'){
    gObjs.forEach(o=>o.setMap(null));gObjs=[];const g=google.maps,P=ll=>({lat:ll[0],lng:ll[1]});
    for(const l of F.lines)gObjs.push(new g.Polyline({map,path:l.path.map(P),strokeColor:l.color,strokeWeight:4,strokeOpacity:l.dash?0:.85,
      icons:l.dash?[{icon:{path:'M 0,-1 0,1',strokeOpacity:1,strokeColor:l.color,strokeWeight:4,scale:2},offset:'0',repeat:'12px'}]:null}));
    for(const m of F.marks){const mk=new g.Marker({map,position:P(m.ll),zIndex:m.z,
        icon:{path:g.SymbolPath.CIRCLE,scale:m.dot?5:m.size/2,fillColor:m.dot?'#111111':m.color,fillOpacity:m.ringOnly?0:1,strokeColor:m.ring||'#fff',strokeWeight:m.dot?4:m.ring?3:2},
        label:m.label||m.icon?{text:m.label||'숙',color:'#fff',fontSize:'11px',fontWeight:'700'}:null});
      mk.addListener('click',()=>{iw.setContent(m.html);iw.open({anchor:mk,map})});gObjs.push(mk)}
    if(fit&&F.fit.length){const bd=new g.LatLngBounds();F.fit.forEach(ll=>bd.extend(P(ll)));map.fitBounds(bd,40);if(map.getZoom()>16)map.setZoom(16)}
  }else{
    mLayer.clearLayers();
    const di=(m)=>L.divIcon({className:'',html:`<div class="mk" style="width:${m.size}px;height:${m.size}px;background:${m.dot?'#fff':m.color};${m.ring?`border:3px solid ${m.ring};`:''}">${m.dot?'<i></i>':m.icon?ic(m.icon):m.label?`<span>${esc(m.label)}</span>`:''}</div>`,iconSize:[m.size,m.size],iconAnchor:[m.size/2,m.size/2],popupAnchor:[0,-m.size/2]});
    for(const l of F.lines)L.polyline(l.path,{color:l.color,weight:4,opacity:.85,dashArray:l.dash?'2 8':null,lineCap:'round',interactive:false}).addTo(mLayer);
    for(const m of F.marks){const k=L.marker(m.ll,{icon:di(m),zIndexOffset:m.z,interactive:!m.ringOnly});if(!m.ringOnly)k.bindPopup(m.html,{maxWidth:260});k.addTo(mLayer)}
    if(fit&&F.fit.length)map.fitBounds(F.fit,{padding:[36,36],maxZoom:15});
  }
  const noLL=S.places.filter(p=>!p.ll&&(mapMode!=='city'||p.city===mapCity)).length;
  if(!gFail||eng==='google')$('mapStatus').textContent=noLL?`위치를 못 찾은 장소 ${noLL}곳은 지도에 없어요. 장소 상세의 ‘구글 지도’로 열어 보세요.`:'';
}
function closeMapPop(){if(eng==='google')iw&&iw.close();else map&&map.closePopup()}
function renderMapKey(){$('gkeyBtn').textContent=gKey()?(gFail?'구글 지도 키 확인 필요':'구글 지도 연결됨 · 키 바꾸기'):'구글 지도 연결하기'}
$('gkeyBtn').onclick=()=>{$('gkeyIn').value=gKey();openSheet('gkeySheet')};
$('gkeyForm').onsubmit=e=>{e.preventDefault();const k=$('gkeyIn').value.trim(),old=gKey();
  if(k&&!/^AIza[\w-]{30,}$/.test(k)){toast('키 모양이 이상해요. AIza로 시작하는 39자예요');return}
  put('meta',{id:'gmaps',key:k});closeSheets();gFail=false;
  if(window.google?.maps&&old&&k!==old){location.reload();return}
  teardown();if($('v-map').classList.contains('on'))showMap();toast(k?'구글 지도로 바꿨어요':'기본 지도로 바꿨어요')};
$('recToggle').onclick=()=>{showRecs=!showRecs;$('recToggle').setAttribute('aria-pressed',showRecs);drawMap(false)};
$('mapSeg').onclick=e=>{const b=e.target.closest('button');if(!b)return;mapMode=b.dataset.m;nearOf=null;drawMap(true)};
$('v-map').addEventListener('click',e=>{let b;
  if(b=e.target.closest('[data-near]')){nearOf={ll:b.dataset.near.split(',').map(Number),title:b.dataset.nt};closeMapPop();drawMap(true);$('mapList').scrollIntoView({block:'start',behavior:'smooth'})}
  if(b=e.target.closest('[data-pin]'))pinForm(PINS().find(p=>p.id===b.dataset.pin));
  if(b=e.target.closest('[data-mode]')){const m=vget('day',mapDay)||{};const k=b.dataset.leg;vput('day',mapDay,{...m,modes:{...(m.modes||{}),[k]:b.dataset.mode}});drawMap(false)}
  if(e.target.closest('.pop [data-slot],.pop [data-view],.pop [data-ev]'))closeMapPop()});
/* 주차장·ZTL */
let editPin=null,pnType,pnCity,pnLL;
function pinForm(p){editPin=p||null;pnType=p?.type||'주차장';pnCity=p?.city||(mapMode==='city'?mapCity:mapMode==='day'?dayCity(mapDay):'소렌토');pnLL=p?.ll||null;$('pnH').textContent=p?'주차장·ZTL 수정':'주차장·ZTL 등록';
  chips($('pnType'),['주차장','ZTL'],pnType,v=>pnType=v);chips($('pnCity'),recCities,pnCity,v=>pnCity=v);
  $('pnName').value=p?.name||'';$('pnAddr').value=p?.addr||'';$('pnFee').value=p?.fee||'';$('pnHours').value=p?.hours||'';$('pnMemo').value=p?.memo||'';$('pnDel').hidden=!p;$('pnLoc').textContent=pnLL?'위치가 저장돼 있어요.':'주소를 적거나, 지도를 그 위치로 옮긴 뒤 아래 버튼을 눌러 주세요.';openSheet('pinSheet')}
$('pnHere').onclick=()=>{const c=mapCenter();if(!c){toast('지도를 먼저 열어 주세요');return}pnLL=c.map(x=>+x.toFixed(6));$('pnLoc').textContent='지도 가운데 위치로 정했어요.'};
$('pinForm').onsubmit=async e=>{e.preventDefault();const name=$('pnName').value.trim();if(!name){$('pnName').focus();return}const addr=$('pnAddr').value.trim(),id=editPin?.id||uid();
  if(addr!==(editPin?.addr||'')&&pnLL===(editPin?.ll||null))pnLL=null;
  const o={type:pnType,city:pnCity,name,addr,fee:$('pnFee').value.trim(),hours:$('pnHours').value.trim(),memo:$('pnMemo').value.trim(),ll:pnLL,by:me};vput('pin',id,o);closeSheets();drawMap(false);
  if(!pnLL&&addr&&navigator.onLine){try{const r=await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=it&q='+encodeURIComponent(addr));const j=await r.json();if(j[0]){vput('pin',id,{...o,ll:[+j[0].lat,+j[0].lon]});drawMap(false)}else toast('주소 위치를 못 찾았어요. 지도에서 직접 정해 주세요')}catch{}}};
$('pnDel').onclick=()=>{const o=editPin;if(!o)return;vdel('pin',o.id);closeSheets();drawMap(false);toast('지웠어요',()=>{vput('pin',o.id,o);drawMap(false)})};

/* ---------- FX ---------- */
async function refreshFx(force){
  if(!force&&fx&&(fx.manual||Date.now()-(fx.at||0)<6*3600e3))return;
  try{const r=await fetch(FX_URL);const j=await r.json();const v=j?.rates?.KRW;if(!(v>500))throw 0;
    fx={rate:Math.round(v*100)/100,date:j.date,src:'유럽중앙은행',at:Date.now()};ls.set('trip.fx',fx);renderFx();renderHome();if(force)toast('환율을 새로 받았어요')}
  catch{if(force)toast('환율을 받지 못했어요. 인터넷을 확인해 주세요.')}
}
function renderFx(){
  $('rateBig').textContent=`€1 = ${won(rate())}`;
  $('rateInfo').textContent=fx?(fx.manual?'직접 입력':`${fx.date} 기준`):'임시값';
  chips($('fxQuick'),['€1','€5','€10','€20','€50','€100'],'',v=>{$('fxEur').value=num(v);fxFromEur()});
  if(document.activeElement===$('fxKrw'))fxFromKrw();else fxFromEur();exPreview();
}
function fxFromEur(){const v=num($('fxEur').value);$('fxKrw').value=v?Math.round(v*rate()).toLocaleString('ko-KR'):''}
function fxFromKrw(){const v=num($('fxKrw').value);$('fxEur').value=v?String(Math.round(v/rate()*100)/100):''}
$('fxEur').addEventListener('input',fxFromEur);$('fxKrw').addEventListener('input',fxFromKrw);
$('rateRefresh').onclick=()=>{if(fx)fx.manual=false;refreshFx(true)};
$('rateEdit').onclick=()=>{$('rateIn').value=rate();openSheet('rateSheet')};
$('rateForm').onsubmit=e=>{e.preventDefault();const v=num($('rateIn').value);if(v<500||v>5000){$('rateIn').focus();return}
  fx={rate:v,date:today(),src:'직접 입력',manual:true,at:Date.now()};ls.set('trip.fx',fx);closeSheets();renderFx();renderHome()};

/* ---------- MONEY ---------- */
let exCat,exPayer,exMethod,exFor='공동',exPhase='local',exCur='€',editEx=null,dayF='전체';
const defDate=()=>{const t=today(),ds=days();return ds.includes(t)?t:(ds[0]||t)};
// 예전에 입력한 지출은 공동 지출, 날짜로 출국 전/현지를 나눠요
const phaseOf=x=>x.phase||(T().start&&x.date<T().start?'pre':'local');
const forOf=x=>PEOPLE().includes(x.forWho)?x.forWho:'공동';
const exRateNow=()=>editEx?.rate||rate();
function exPreview(){const v=num($('exEur').value),r=exRateNow();$('exKrw').textContent=exCur==='€'?won(v*r):eur(v/r);$('exRate').textContent=`€1 = ${won(r)}${editEx?' (입력 당시)':''}`;$('exCurL').textContent=exCur==='€'?'유로':'원'}
$('exEur').addEventListener('input',exPreview);
function exForm(x){editEx=x;$('exH').textContent=x?'지출 수정':'지출 입력';exPhase=x?phaseOf(x):today()<(T().start||'')?'pre':'local';exCur=x?.cur||(exPhase==='pre'&&!x?'₩':'€');
  $('exEur').value=x?(exCur==='₩'?x.krw:x.eur):'';$('exTitle').value=x?.title||'';$('exDate').value=x?.date||(exPhase==='pre'?today():defDate());
  exCat=x?.cat||'식비';exPayer=x?.payer||me;exMethod=x?.method||'카드';exFor=x?forOf(x):'공동';
  chips($('exPhase'),['pre','local'],exPhase,v=>{exPhase=v;if(!editEx)$('exDate').value=v==='pre'?today():defDate()},v=>v==='pre'?'출국 전 예약':'현지 사용');
  chips($('exCur'),['€','₩'],exCur,v=>{exCur=v;exPreview()});
  chips($('exFor'),['공동',...PEOPLE()],exFor,v=>exFor=v,v=>v==='공동'?'공동 지출':`${v} 개인`);
  chips($('exCat'),EX_CATS,exCat,v=>exCat=v);chips($('exPayer'),[...PEOPLE(),'같이'],exPayer,v=>exPayer=v);chips($('exMethod'),['카드','현금'],exMethod,v=>exMethod=v);
  $('exDel').hidden=!x;exPreview();openSheet('exSheet');setTimeout(()=>$('exEur').focus(),50)}
$('addEx').onclick=()=>exForm(null);
$('exForm').onsubmit=e=>{e.preventDefault();const v=num($('exEur').value);if(!v){$('exEur').focus();return}const r=exRateNow(),E=exCur==='€'?v:v/r,K=exCur==='€'?v*r:v;
  put('expenses',{...(editEx||{}),id:editEx?.id||uid(),eur:Math.round(E*100)/100,krw:Math.round(K),rate:r,cur:exCur,title:$('exTitle').value.trim()||exCat,cat:exCat,payer:exPayer,forWho:exFor,phase:exPhase,method:exMethod,date:$('exDate').value||defDate(),by:editEx?.by||me,created:editEx?.created||Date.now()});
  closeSheets();toast(editEx?'수정했어요':`${eur(E)} = ${won(K)} 저장했어요`)};
$('exDel').onclick=()=>{const old=editEx;if(!old)return;del('expenses',old.id);closeSheets();toast(`${old.title} 지웠어요`,()=>put('expenses',old))};
// 미리 낸 여행비: 숙소는 숙소별로 나눠서 낸 사람을 고를 수 있게
function prepaid(){const t=T(),map2={숙박:'숙소',비행기:'항공'},out=[];
  for(const[name,amt]of t.pre||[]){const g=(t.book||[]).find(b=>b.k===(map2[name]||name));const rs=(g?.rows||[]).map(r=>{const m=String(r[1]).match(/₩([\d,]+)/);return m?[String(r[1]).split(' · ')[0],num(m[1]),r[0]]:null}).filter(Boolean);
    if(rs.length>1&&rs.reduce((s,r)=>s+r[1],0)===amt)rs.forEach(r=>out.push({id:r[0].slice(0,40),title:r[0],krw:r[1]}));else out.push({id:name,title:name,krw:amt})}
  return out.map(x=>({...x,payer:vget('prepay',x.id)?.payer||''}))}
// 예약 관리에서 '결제 완료'로 바꾼 예약은 가계부에 다시 적지 않아도 자동으로 들어와요
const paidBookings=()=>bookings().filter(b=>b.src!=='fixed'&&b.bk.paid&&b.bk.amount).map(b=>({key:b.key,title:b.title,krw:Math.round(krwOf(b.bk)),payer:b.bk.payer||'',forWho:'공동',cat:b.cat}));
function settle(){const[p1,p2]=PEOPLE();const paid={[p1]:0,[p2]:0},owe={[p1]:0,[p2]:0};let skip=0;
  const add=(krw,payer,who)=>{if(payer!==p1&&payer!==p2&&payer!=='같이'){skip+=krw;return}
    if(payer==='같이'){paid[p1]+=krw/2;paid[p2]+=krw/2}else paid[payer]+=krw;
    if(who===p1||who===p2)owe[who]+=krw;else{owe[p1]+=krw/2;owe[p2]+=krw/2}};
  S.expenses.forEach(x=>add(x.krw||0,x.payer,forOf(x)));prepaid().forEach(x=>add(x.krw,x.payer,'공동'));paidBookings().forEach(x=>add(x.krw,x.payer,'공동'));
  return{p1,p2,paid,net:Math.round(paid[p1]-owe[p1]),skip}}
function renderMoney(){
  const xs=S.expenses,loc=xs.filter(x=>phaseOf(x)==='local'),preX=xs.filter(x=>phaseOf(x)==='pre'),sum=(a,k='krw')=>a.reduce((s,x)=>s+(x[k]||0),0);
  const te=sum(loc,'eur'),tk=sum(loc),pp=prepaid(),pb=paidBookings();
  $('spentEur').textContent=eur(te);$('spentKrw').textContent=won(tk);
  const s=settle(),pre=sum(pp)+sum(preX)+sum(pb),all=pre+tk;
  $('split').innerHTML=`<div><small>${esc(s.p1)} 결제 (전체)</small><b>${won(s.paid[s.p1])}</b></div><div><small>${esc(s.p2)} 결제 (전체)</small><b>${won(s.paid[s.p2])}</b></div>`;
  $('settle').innerHTML=`<small>최종 정산</small><b>${Math.abs(s.net)<1?'주고받을 돈이 없어요':s.net>0?`${esc(s.p2)} → ${esc(s.p1)} ${won(s.net)}`:`${esc(s.p1)} → ${esc(s.p2)} ${won(-s.net)}`}</b>${s.skip?`<em>낸 사람을 안 정한 ${won(s.skip)}은 빠져 있어요.</em>`:''}`;
  const per=PEOPLE().map(p=>[p,sum(xs.filter(x=>forOf(x)===p))]);
  $('allCost').innerHTML=`<div class="between"><h3>여행 전체 경비</h3><b style="font-size:20px">${won(all)}</b></div><p class="muted" style="margin:2px 0 10px">1인당 ${won(all/2)} · 현금 사용 ${eur(sum(xs.filter(x=>x.method==='현금'),'eur'))}</p>
    <div class="catrow"><span>출국 전</span><div class="bar"><i style="width:${all?pre/all*100:0}%"></i></div><span>${won(pre)}</span></div>
    <div class="catrow"><span>현지</span><div class="bar"><i class="k2" style="width:${all?tk/all*100:0}%"></i></div><span>${won(tk)}</span></div>
    ${per.some(p=>p[1])?`<p class="muted" style="margin:8px 0 0">공동 ${won(all-per[0][1]-per[1][1])} · ${per.map(p=>`${esc(p[0])} 개인 ${won(p[1])}`).join(' · ')}</p>`:''}
    <details class="fold in2" data-k="m-pre"${isOpen('m-pre')}><summary>${ic('briefcase')}<span>출국 전 예약 비용</span><b>${won(pre)}</b>${ic('chevron-down')}</summary><div class="in">
      ${pp.map(x=>`<div class="pr"><span class="tx"><b>${esc(x.title)}</b><small>${won(x.krw)}</small></span><button type="button" class="own${x.payer?' set':''}" data-prepay="${esc(x.id)}">${esc(x.payer||'낸 사람')}</button></div>`).join('')}
      ${pb.map(x=>`<div class="pr"><span class="tx"><b>${esc(x.title)}</b><small>${won(x.krw)} · 예약 관리에서 가져옴</small></span><button type="button" class="own${x.payer?' set':''}" data-bk="${esc(x.key)}">${esc(x.payer||'낸 사람')}</button></div>`).join('')}
      ${preX.length?`<p class="muted">직접 입력한 출국 전 지출 ${won(sum(preX))}은 아래 내역에 있어요.</p>`:''}</div></details>`;
  const cats=EX_CATS.map(c=>[c,sum(xs.filter(x=>x.cat===c))]).filter(c=>c[1]).sort((m,n)=>n[1]-m[1]);
  $('catBars').innerHTML=cats.length?cats.map(c=>`<div class="catrow"><span>${c[0]}</span><div class="bar"><i style="width:${c[1]/cats[0][1]*100}%"></i></div><span>${won(c[1])}</span></div>`).join(''):'<p class="muted" style="margin:0">지출을 입력하면 분류별로 모여요.</p>';
  const dates=[...new Set(loc.map(x=>x.date))].sort(),opts=['전체',...(preX.length?['출국 전']:[]),...dates];if(!opts.includes(dayF))dayF='전체';
  chips($('exDays'),opts,dayF,v=>{dayF=v;renderMoney()},v=>/^\d/.test(v)?md(v):v);
  const vis=xs.filter(x=>dayF==='전체'||(dayF==='출국 전'?phaseOf(x)==='pre':phaseOf(x)==='local'&&x.date===dayF)).sort((m,n)=>m.date<n.date?1:m.date>n.date?-1:(n.created||0)-(m.created||0));
  $('expList').innerHTML=vis.length?vis.map(x=>`<div class="exp" data-id="${esc(x.id)}" role="button" tabindex="0"><span class="th">${ic({식비:'utensils','카페·간식':'coffee',교통:'bus','입장·투어':'ticket',쇼핑:'shopping-bag',숙소:'bed-double'}[x.cat]||'wallet')}</span><div><div style="font-weight:600">${esc(x.title)}</div><div class="muted">${esc([md(x.date),x.payer+' 결제',forOf(x)==='공동'?'':forOf(x)+' 개인',phaseOf(x)==='pre'?'출국 전':'',x.method].filter(Boolean).join(' · '))}</div></div><div class="r"><b>${eur(x.eur)}</b><small>${won(x.krw)}</small></div></div>`).join('')
    :'<p class="none">아직 지출이 없어요. 오른쪽 위 + 로 금액을 넣어 주세요.</p>';
}
$('allCost').onclick=e=>{const b=e.target.closest('[data-prepay]');if(!b)return;const seq=['',...PEOPLE(),'같이'],id=b.dataset.prepay,c=vget('prepay',id)?.payer||'';vput('prepay',id,{payer:seq[(seq.indexOf(c)+1)%seq.length]})};
$('expList').onclick=e=>{const r=e.target.closest('.exp');if(!r)return;const x=S.expenses.find(y=>y.id===r.dataset.id);x&&exForm(x)};
$('expList').onkeydown=e=>{if(e.key==='Enter')$('expList').onclick(e)};

/* ---------- READY: 할 일 ---------- */
function setSub(s){document.querySelectorAll('#readySeg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===s));SUBS.forEach(x=>$('sub-'+x).hidden=x!==s)}
$('readySeg').onclick=e=>{const b=e.target.closest('button');if(b)setSub(b.dataset.s)};
let todoF='전체',editTd=null,tdOwner='';
function renderTodo(){
  const all=todos(),bs=bookings().filter(b=>b.src!=='fixed'&&b.bk.status==='need');
  chips($('todoF'),['전체','남은 것',...OWNERS()],todoF,v=>{todoF=v;renderTodo()});
  const hint={base1:()=>{const n=days().filter(d=>dayState(d)==='ok').length;return `${days().length}일 중 ${n}일 확정`},base3:()=>{const n=bs.filter(b=>!['식당','카페'].includes(b.cat)).length;return n?`예약 필요 ${n}곳`:''},base4:()=>{const n=bs.filter(b=>['식당','카페'].includes(b.cat)).length;return n?`예약 필요 ${n}곳`:''}};
  const vis=all.filter(x=>todoF==='전체'||(todoF==='남은 것'?!x.done:x.owner===todoF));
  $('todoSum').textContent=`${all.length}개 중 ${all.filter(x=>x.done).length}개 완료`;
  $('todoList').innerHTML=vis.length?`<div class="card" style="padding:4px 16px">${vis.map(x=>{const h=hint[x.id]?.()||'';return `<div class="pk${x.done?' done':''}" data-id="${esc(x.id)}"><button type="button" class="ck" data-act="ck" aria-pressed="${!!x.done}" aria-label="${esc(x.title)} 완료"><span></span></button><button type="button" class="nmb" data-act="edit"><span class="nm">${esc(x.title)}</span><small class="${x.due&&!x.done&&x.due<today()?'late':''}">${esc([x.due?md(x.due)+'까지':'목표일 없음',h,x.memo].filter(Boolean).join(' · '))}</small></button><button type="button" class="own${x.owner?' set':''}" data-act="own">${esc(x.owner||'담당')}</button></div>`}).join('')}</div>`:'<div class="empty">해당하는 할 일이 없어요.</div>'}
const saveTodo=x=>vput('todo',x.id,x);
$('todoList').onclick=e=>{const b=e.target.closest('[data-act]');if(!b)return;const x=todos().find(t=>t.id===b.closest('.pk').dataset.id);if(!x)return;
  if(b.dataset.act==='ck')saveTodo({...x,done:!x.done,doneBy:x.done?'':me});
  if(b.dataset.act==='own'){const q=['',...OWNERS()];saveTodo({...x,owner:q[(q.indexOf(x.owner||'')+1)%q.length]})}
  if(b.dataset.act==='edit')todoForm(x)};
function todoForm(x){editTd=x;tdOwner=x?.owner||'';$('tdH').textContent=x?'할 일 수정':'할 일 추가';$('tdTitle').value=x?.title||'';$('tdDue').value=x?.due||'';$('tdMemo').value=x?.memo||'';chips($('tdOwner'),OWNERS(),tdOwner,v=>tdOwner=v);$('tdDel').hidden=!x;openSheet('tdSheet')}
$('todoAdd').onclick=()=>todoForm(null);
$('tdForm').onsubmit=e=>{e.preventDefault();const title=$('tdTitle').value.trim();if(!title){$('tdTitle').focus();return}
  saveTodo({order:50,done:false,created:Date.now(),...(editTd||{}),id:editTd?.id||uid(),title,due:$('tdDue').value,memo:$('tdMemo').value.trim(),owner:tdOwner});closeSheets()};
$('tdDel').onclick=()=>{const x=editTd;if(!x)return;x.id.startsWith('base')?saveTodo({...x,deleted:true}):vdel('todo',x.id);closeSheets();toast(`‘${x.title}’ 지웠어요`,()=>saveTodo({...x,deleted:false}))};

/* ---------- READY: 예약 관리 ---------- */
let bkF='전체';
function renderBook(){
  const bs=bookings().sort((a,b)=>(a.date||'9')<(b.date||'9')?-1:(a.date||'9')>(b.date||'9')?1:(a.time||'99')<(b.time||'99')?-1:1);const L={need:'예약 필요',review:'예약 검토',done:'예약 완료'};
  chips($('bookF'),['전체',...Object.values(L)],bkF,v=>{bkF=v;renderBook()},v=>v==='전체'?`전체 ${bs.length}`:`${v} ${bs.filter(b=>L[b.bk.status]===v).length}`);
  $('bookList').innerHTML=Object.entries(L).filter(([,v])=>bkF==='전체'||bkF===v).map(([k,v])=>{const g=bs.filter(b=>b.bk.status===k);return `<h3 class="gh">${v}</h3><div class="card list">${g.map(b=>bkRow(b,[b.date?`${md(b.date)}${b.time?' '+b.time:''}`:'날짜 미정',k!=='done'&&b.bk.openDate?`오픈 ${md(b.bk.openDate)}`:'',k!=='done'&&b.bk.goalDate?`${md(b.bk.goalDate)}까지`:'',b.bk.owner||'',b.bk.paid?'결제 완료':b.bk.payDate?`${md(b.bk.payDate)} 결제`:b.bk.payNote||'',b.bk.docIds?.length?`서류 ${b.bk.docIds.length}`:''].filter(Boolean).join(' · '))).join('')||`<p class="none">${k==='need'?'둘러보기에서 예약할 곳을 일정에 넣으면 자동으로 올라와요.':'아직 없어요.'}</p>`}</div>`}).join('');
}
let bkKey='',bkD={},bkDate='';
function bkForm(key){const b=key?bookingOf(key)||(()=>{const p=S.places.find(x=>'place:'+x.id===key);return p&&{key,src:'place',title:p.name,city:p.city,cat:p.cat,date:p.day,time:p.time,res:p.res,ref:p.id,bk:{...(p.bk||{}),status:'need'}}})():null;
  if(key&&!b)return;bkKey=key||'';const k=b?.bk||{status:'need'};bkD={...k,docIds:[...(k.docIds||[])]};bkDate=b?.date||'';const fixed=b?.src==='fixed',own=!b||b.src==='book';
  $('bkH').textContent=b?b.title:'예약 추가';$('bkSubT').textContent=b?[b.cat,b.date?md(b.date):'날짜 미정',b.time].filter(Boolean).join(' · '):'보험, 투어, 공항 셔틀처럼 장소 목록에 없는 예약을 적어요.';
  $('bkOwn').hidden=!own;$('bkTitle').value=b?.title||'';$('bkStBox').hidden=fixed;$('bkWhenBox').hidden=fixed;$('bkDate').value=b?.date||'';$('bkTime').value=b?.time||'';
  chips($('bkSt'),['review','need','done'],bkD.status,v=>bkD.status=v,v=>BK[v][0]);
  $('bkOpen').value=k.openDate||'';$('bkGoal').value=k.goalDate||'';$('bkPlanBox').hidden=fixed;chips($('bkOwner'),OWNERS(),k.owner||'',v=>bkD.owner=v);
  const rp=b?.src==='place'?placeOf(b.ref):null,off=safeUrl(rp?.mine.url)||safeUrl(rp?.f.book);$('bkUrl').value=k.url||off||'';drawLink();
  $('bkAmtBox').hidden=fixed;$('bkFixAmt').hidden=!fixed;$('bkFixAmt').textContent=fixed?[amtOf(k),k.payNote].filter((x,i,a)=>x&&!(i===0&&a[1]?.includes('€'))).join(' · ')||'금액은 가계부의 출국 전 예약 비용에 있어요.':'';
  $('bkAmt').value=k.amount||'';bkD.cur=k.cur||'€';chips($('bkCur'),['€','₩'],bkD.cur,v=>bkD.cur=v);
  const pv=k.paid?'결제 완료':k.paid===false||!fixed||k.payNote?'결제 전':'';chips($('bkPaid'),['결제 전','결제 완료'],pv,v=>{bkD.paid=v==='결제 완료';$('bkPayerBox').hidden=!bkD.paid||fixed});
  chips($('bkPayer'),[...PEOPLE(),'같이'],k.payer||'',v=>bkD.payer=v);$('bkPayerBox').hidden=!k.paid||fixed;
  $('bkPay').value=k.payDate||'';$('bkCancel').value=k.cancelBy||'';$('bkMemo').value=k.memo||'';drawBkDocs();
  $('bkDel').hidden=!b||fixed;$('bkDel').textContent=own?'삭제':'예약 안 해도 돼요';document.querySelectorAll('#bkForm details').forEach(d=>d.open=false);openSheet('bkSheet')}
function drawLink(){const u=safeUrl($('bkUrl').value.trim());$('bkGo').hidden=!u;if(u)$('bkGo').href=u}
$('bkUrl').oninput=drawLink;
function drawBkDocs(){const ds=S.docs.slice().sort((a,b)=>(bkD.docIds.includes(b.id)-bkD.docIds.includes(a.id))||(a.order??99)-(b.order??99));
  $('bkDocs').innerHTML=ds.map(d=>`<button type="button" class="chip" data-doc="${esc(d.id)}" aria-pressed="${bkD.docIds.includes(d.id)}">${esc(d.title)}</button>`).join('')||'<span class="muted">올린 서류가 아직 없어요.</span>'}
$('bkDocs').onclick=e=>{const b=e.target.closest('[data-doc]');if(!b)return;const i=bkD.docIds.indexOf(b.dataset.doc);i>=0?bkD.docIds.splice(i,1):bkD.docIds.push(b.dataset.doc);b.setAttribute('aria-pressed',i<0)};
$('bookAdd').onclick=()=>bkForm('');
$('bkForm').onsubmit=e=>{e.preventDefault();const key=bkKey||'book:'+uid(),fixed=key.startsWith('fixed:'),own=key.startsWith('book:'),title=$('bkTitle').value.trim();if(own&&!title){$('bkTitle').focus();return}
  const u=$('bkUrl').value.trim();if(u&&!safeUrl(u)){toast('예약 링크는 https:// 로 시작해야 해요');$('bkUrl').focus();return}
  const amount=num($('bkAmt').value),was=bkKey?bookingOf(bkKey)?.bk.status:'';
  const bk={...bkD,openDate:$('bkOpen').value,goalDate:$('bkGoal').value,url:u,payDate:$('bkPay').value,cancelBy:$('bkCancel').value,memo:$('bkMemo').value.trim(),...(fixed?{}:{amount,rate:bkD.rate||rate()})};
  const when=fixed?null:{date:$('bkDate').value,time:$('bkTime').value};
  if(when&&when.date&&!own&&!days().includes(when.date)){toast('방문일은 여행 기간 안에서 골라 주세요');return}
  if(own)when.title=title;
  saveBk(key,bk,when);closeSheets();
  if(!fixed&&bk.status==='done'&&was!=='done'){const d=when.date;if(d&&days().includes(d)&&!dayWaits(d).length&&!vget('day',d)?.confirmed)toast(`${md(d)} 예약이 모두 끝났어요`,()=>confirmDay(d),'일정 확정');else toast('예약 완료로 바꿨어요')}else toast('저장했어요')};
$('bkDel').onclick=()=>{const b=bookingOf(bkKey);if(!b){closeSheets();return}
  if(b.src==='book'){const o=vget('book',bkKey.slice(5));vdel('book',bkKey.slice(5));closeSheets();toast('예약을 지웠어요',()=>vput('book',bkKey.slice(5),o))}
  else{const old=b.bk,key=bkKey;saveBk(key,{...old,status:'none'});closeSheets();toast('예약 목록에서 뺐어요. 일정은 그대로예요',()=>saveBk(key,old))}};
$('bkUp').onclick=()=>docForm(bkKey);

/* ---------- READY: packing ---------- */
let packF='전체';
$('pkCat').innerHTML=PACK_CATS.map(c=>`<option>${c}</option>`).join('');
function renderPack(){
  const items=S.packing.slice().sort((a,b)=>(a.order??0)-(b.order??0));const d=items.filter(x=>x.done).length,pct=items.length?Math.round(d/items.length*100):0;
  $('ring').style.setProperty('--p',pct);$('ringT').textContent=pct+'%';
  chips($('packF'),['전체','남은 것',...PEOPLE(),'같이'],packF,v=>{packF=v;renderPack()});
  const vis=items.filter(x=>packF==='전체'||(packF==='남은 것'&&!x.done)||x.owner===packF);
  const cats=[...new Set([...PACK_CATS,...vis.map(x=>x.cat)])].filter(c=>vis.some(x=>x.cat===c));
  $('packList').innerHTML=cats.length?cats.map(c=>{const g=vis.filter(x=>x.cat===c);const gt=items.filter(x=>x.cat===c);
    return `<div class="card" style="padding:10px 16px"><div class="between" style="padding:6px 0"><h3>${esc(c)}</h3><span class="muted">${gt.filter(x=>x.done).length}/${gt.length}</span></div>${g.map(x=>`<div class="pk${x.done?' done':''}" data-id="${esc(x.id)}">
      <button type="button" class="ck" data-act="ck" aria-pressed="${!!x.done}" aria-label="${esc(x.name)} 완료"><span></span></button>
      <div><div class="nm">${esc(x.name)}</div>${x.memo?`<div class="muted">${esc(x.memo)}</div>`:''}${x.done&&x.doneBy?`<div class="muted" style="font-size:12px">${esc(x.doneBy)} 체크</div>`:''}</div>
      <div class="row" style="gap:2px;flex-wrap:nowrap"><button type="button" class="own${x.owner?' set':''}" data-act="own">${esc(x.owner||'담당')}</button><button type="button" class="x" data-act="del" aria-label="${esc(x.name)} 삭제">×</button></div></div>`).join('')}</div>`}).join('')
    :'<div class="empty">해당하는 항목이 없어요.</div>';
}
$('packList').onclick=e=>{const b=e.target.closest('[data-act]');if(!b)return;const x=S.packing.find(p=>p.id===b.closest('.pk').dataset.id);if(!x)return;
  if(b.dataset.act==='ck')put('packing',{...x,done:!x.done,doneBy:!x.done?me:''});
  if(b.dataset.act==='own'){const seq=['',...PEOPLE(),'같이'];put('packing',{...x,owner:seq[(seq.indexOf(x.owner||'')+1)%seq.length]})}
  if(b.dataset.act==='del'){del('packing',x.id);toast(`‘${x.name}’ 지웠어요`,()=>put('packing',x))}};
$('packForm').onsubmit=e=>{e.preventDefault();const name=$('pkName').value.trim();if(!name){$('pkName').focus();return}
  put('packing',{id:uid(),cat:$('pkCat').value,name,memo:'',owner:'',done:false,order:S.packing.reduce((a,x)=>Math.max(a,x.order??0),0)+1});$('pkName').value=''};

/* ---------- READY: docs ---------- */
const DOC_CACHE='trip-docs';
const docKey=id=>new URL('./__doc/'+encodeURIComponent(id),location.href).href;
const DOC_K={항공:'air',숙소:'stay',기차:'rail',렌터카:'car'};
async function getDocBlob(d){
  try{const c=await caches.open(DOC_CACHE);const hit=await c.match(docKey(d.fileId));if(hit)return hit.blob()}catch{}
  const r=await rpc('trip_file_get',{p_code:code,p_id:d.fileId});if(!r.ok){if(!r.missing)lockOut();throw new Error('파일을 찾을 수 없어요')}
  const bin=atob(r.b64);const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
  const blob=new Blob([u],{type:r.mime||'application/pdf'});
  try{const c=await caches.open(DOC_CACHE);await c.put(docKey(d.fileId),new Response(blob,{headers:{'Content-Type':blob.type}}))}catch{}
  return blob;
}
async function cachedSet(){try{const c=await caches.open(DOC_CACHE);return new Set((await c.keys()).map(r=>r.url))}catch{return new Set()}}
const docRow=d=>`<button type="button" class="li" data-opendoc="${esc(d.id)}"><span class="th">${ic('file-text')}</span><span class="tx"><b>${esc(d.title)}</b><small>${esc(d.sub||d.cat||'')}</small></span>${ic('chevron-right')}</button>`;
document.addEventListener('click',async e=>{const b=e.target.closest('[data-opendoc]');if(!b)return;const d=S.docs.find(x=>x.id===b.dataset.opendoc);if(!d)return;
  try{openBlob(await getDocBlob(d));renderDocs()}catch(err){toast(navigator.onLine?(err.message||'열지 못했어요'):'오프라인이에요. 저장해 둔 서류만 열 수 있어요.')}});
function openBlob(blob){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
async function renderDocs(){
  const ds=S.docs.slice().sort((a,b)=>(a.order??99)-(b.order??99)||(a.created||0)-(b.created||0));const have=await cachedSet();
  const cats=[...new Set([...DOC_CATS,...ds.map(d=>d.cat)])].filter(c=>ds.some(d=>d.cat===c));
  $('docList').innerHTML=cats.length?cats.map(c=>`<div class="card" style="padding:10px 16px"><h3 style="padding:6px 0">${esc(c)}</h3>${ds.filter(d=>d.cat===c).map(d=>`<div class="doc" data-id="${esc(d.id)}"><span class="th">${DOC_K[d.cat]?tIcon(DOC_K[d.cat]):ic('file-text')}</span>
    <div><div style="font-weight:650">${esc(d.title)}</div><div class="muted">${esc(d.sub||'')}${have.has(docKey(d.fileId))?' · 폰에 저장됨':''}</div>${docBooking(d.id)?`<button type="button" class="lk" data-bk="${esc(docBooking(d.id).key)}">예약: ${esc(docBooking(d.id).title)}</button>`:''}</div>
    <div class="row" style="gap:6px;flex-wrap:nowrap"><button type="button" class="btn sm" data-act="open">열기</button><button type="button" class="btn line sm" data-act="save" aria-label="${esc(d.title)} 저장">저장</button></div></div>`).join('')}</div>`).join('')
    :'<div class="empty">아직 올린 서류가 없어요.</div>';
}
$('docList').onclick=async e=>{const b=e.target.closest('[data-act]');if(!b)return;const d=S.docs.find(x=>x.id===b.closest('.doc').dataset.id);if(!d)return;
  b.disabled=true;const old=b.textContent;b.textContent='…';
  try{const blob=await getDocBlob(d);const fname=d.filename||d.title+'.pdf';
    if(b.dataset.act==='open'){openBlob(blob)}
    else{const file=new File([blob],fname,{type:blob.type});
      if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:d.title})}catch(err){if(err.name!=='AbortError')throw err}}
      else{const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=fname;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}}
    renderDocs()}
  catch(err){toast(navigator.onLine?(err.message||'열지 못했어요'):'오프라인이에요. 저장해 둔 서류만 열 수 있어요.')}
  finally{b.disabled=false;b.textContent=old}};
$('docAll').onclick=async()=>{const b=$('docAll');b.disabled=true;let n=0;
  for(const d of S.docs){b.textContent=`저장 중 ${++n}/${S.docs.length}`;try{await getDocBlob(d)}catch{}}
  b.disabled=false;b.textContent='모두 폰에 저장';renderDocs();toast('서류를 이 폰에 저장했어요')};
let docCat='숙소';
function docForm(key){$('docForm').reset();const b=key&&bookingOf(key);docCat=b?({식당:'식당',카페:'식당',관광지:'입장권',숙소:'숙소',항공:'항공',기차:'기차',렌트:'렌터카'}[b.cat]||'기타'):'숙소';chips($('docCat'),DOC_CATS,docCat,v=>docCat=v);
  $('docLink').innerHTML='<option value="">연결 안 함</option>'+bookings().map(x=>`<option value="${esc(x.key)}">${esc(x.title)}${x.date?' · '+esc(md(x.date)):''}</option>`).join('');$('docLink').value=key||'';if(b)$('docTitle').value=b.title+' 예약 확인서';openSheet('docSheet')}
$('docAdd').onclick=()=>docForm('');
$('docForm').onsubmit=async e=>{e.preventDefault();const f=$('docFile').files[0];if(!f){$('docFile').focus();return}
  if(f.size>10*1024*1024){toast('10MB 이하 파일만 올릴 수 있어요');return}
  const btn=$('docSave');btn.disabled=true;btn.textContent='올리는 중…';
  try{const b64=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]);r.onerror=rej;r.readAsDataURL(f)});
    const fid='f'+uid();const r=await rpc('trip_file_put',{p_code:code,p_id:fid,p_name:f.name,p_mime:f.type||'application/pdf',p_b64:b64});if(!r.ok){lockOut();return}
    const did=uid(),lk=$('docLink').value;put('docs',{id:did,title:$('docTitle').value.trim()||f.name.replace(/\.[^.]+$/,''),cat:docCat,sub:$('docSub').value.trim(),fileId:fid,filename:f.name,by:me,created:Date.now(),order:99});
    if(lk){const b=bookingOf(lk);if(b)saveBk(lk,{...b.bk,docIds:[...(b.bk.docIds||[]),did]})}
    if($('bkSheet').classList.contains('on')){$('docSheet').classList.remove('on');if(lk===bkKey)bkD.docIds.push(did);drawBkDocs()}else closeSheets();toast('서류를 올렸어요')}
  catch(err){toast(navigator.onLine?(err.message||'올리지 못했어요'):'인터넷이 연결돼야 올릴 수 있어요')}
  finally{btn.disabled=false;btn.textContent='올리기'}};

/* ---------- TALK ---------- */
const PHRASES=window.PHRASES||[];let talkCat=PHRASES[0]?.cat||'';
const SPK=ic('volume-2');
function renderTalk(){
  chips($('talkCat'),PHRASES.map(g=>g.cat),talkCat,v=>{talkCat=v;renderTalk()});
  const g=PHRASES.find(x=>x.cat===talkCat);
  $('talkList').innerHTML=(g?.items||[]).map((x,i)=>`<button type="button" class="ph" data-i="${i}"><div><div class="it" lang="it">${esc(x[0])}</div><div class="pr">${esc(x[1])}</div><div class="ko">${esc(x[2])}</div>${x[3]?`<div class="tip">${esc(x[3])}</div>`:''}</div><span class="spk" aria-hidden="true">${SPK}</span></button>`).join('');
}
let itVoice=null;
function pickVoice(){const vs=('speechSynthesis' in window)?speechSynthesis.getVoices():[];itVoice=vs.find(v=>/^it[-_]IT/i.test(v.lang)&&/google|alice|federica|luca|elsa|isabella|diego/i.test(v.name))||vs.find(v=>/^it/i.test(v.lang))||null}
if('speechSynthesis' in window){pickVoice();speechSynthesis.addEventListener?.('voiceschanged',pickVoice)}
function say(text,btn){
  if(!('speechSynthesis' in window)){toast('이 기기에선 읽어 주기가 안 돼요');return}
  const ss=speechSynthesis;if(ss.speaking||ss.pending)ss.cancel();ss.resume();
  const u=new SpeechSynthesisUtterance(text);u.lang='it-IT';u.rate=.9;u.volume=1;if(!itVoice)pickVoice();if(itVoice)u.voice=itVoice;
  let started=false;u.onstart=()=>{started=true};
  document.querySelectorAll('.ph.on').forEach(p=>p.classList.remove('on'));btn.classList.add('on');
  u.onend=u.onerror=()=>btn.classList.remove('on');
  ss.speak(u);
  setTimeout(()=>{if(!started&&!ss.speaking){btn.classList.remove('on');
    toast(/iPhone|iPad/.test(navigator.userAgent)?'소리가 안 나면 아이폰 옆 무음 스위치를 꺼 보세요':(itVoice?'소리가 안 나요. 볼륨을 확인해 주세요':'이 기기에 이탈리아어 음성이 없어요'))}},1800);
}
$('talkList').onclick=e=>{const b=e.target.closest('.ph');if(!b)return;const x=PHRASES.find(g=>g.cat===talkCat).items[+b.dataset.i];
  say(x[0].replace(/…/g,'').replace(/ \/ /g,', ').trim(),b)};

/* ---------- boot ---------- */
document.querySelectorAll('[data-lu]').forEach(s=>s.innerHTML=(window.LUCIDE||{})[s.dataset.lu]||'');
function renderAll(){renderMe();renderTalk();renderHome();renderPlan();renderExplore();renderFx();renderMoney();renderPack();renderTodo();renderBook();renderDocs();if($('v-map').classList.contains('on'))drawMap(false);dtRefresh()}
const cached=ls.get('trip.cache',null);if(cached)Object.assign(S,cached);
applyQueue();
renderAll();route();
if(code){$('lock').classList.remove('on');load()}
refreshFx(false);
addEventListener('online',()=>{flush();load()});addEventListener('offline',()=>document.body.classList.add('off'));
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){load();refreshFx(false)}});
setInterval(()=>{if(document.visibilityState==='visible')load()},20000);
// 일정·관심에 넣은 곳과 도시 사진은 미리 받아 둬서 오프라인에서도 보여요
setTimeout(()=>{if(navigator.onLine)[...Object.values(CITY_IMG),...S.places.map(p=>p.recId)].forEach(id=>{if(PHOTOS[id])new Image().src=PHOTOS[id].f})},4000);
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
}
