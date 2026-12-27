// 인스타 본문에서 장소 찾기 (규칙으로만 찾아요. AI 없음)
(()=>{
const CITY=[['로마',/로마(?!네)|\brom[ae]\b|바티칸|트라스테베레|trastevere/i],['피렌체',/피렌체|\bfirenze\b|\bflorence\b/i],['나폴리',/나폴리|\bnapoli\b|\bnaples\b/i],['소렌토',/소렌토|\bsorrento\b/i],['포지타노',/포지타노|\bpositano\b/i],
  ['소도시',/토스카나|toscana|tuscany|시에나|\bsiena\b|피사(?![가-힣])|\bpisa\b|산\s?지미냐노|san gimignano|피엔차|pienza|몬테풀치아노|montepulciano|몬탈치노|montalcino|루카(?![가-힣])|\blucca\b|발도르차|val d.orcia/i],['기타',/아말피|amalfi|라벨로|ravello|카프리(?!제)|\bcapri\b|베네치아|venezia|venice|밀라노|milano?\b|폼페이|pompei/i]];
const COUNTRY=/이탈리아|이태리|\bitaly\b|\bitalia\b/gi;
const STREET=/(?:^|[\s,(·|\-–:])((?:via|viale|piazza|piazzale|piazzetta|p\.?za|corso|vicolo|vico|largo|lungotevere|lungarno|borgo|strada|salita|traversa|galleria)\s+[^\n]*)/i;
const CAT=[['카페',/카페|커피|에스프레소|젤라[또토]|디저트|베이커리|티라미수|빵집|coffee|caff[eè]|\bcafe\b|gelat|pasticceria|bakery|forno/i],['식당',/맛집|식당|레스토랑|파스타|까르보나라|카르보나라|피자|스테이크|와인바|trattoria|osteria|ristorante|pizzeria|restaurant|enoteca|taverna|pasta|pizza/i],
  ['쇼핑',/쇼핑|편집샵|소품샵|기념품|가죽|아울렛|시장|outlet|mercato|\bshop\b|\bstore\b|boutique/i],['사진 명소',/포토\s?스[팟폿]|사진\s?명소|인생샷|뷰\s?포인트|전망대|viewpoint|belvedere/i],['관광지',/미술관|박물관|성당|궁전|유적|광장|공원|museo|museum|galleria|basilica|duomo|chiesa|palazzo|castel/i]];
const MARK=/^(?:📍|📌|🚩|🗺️?|🏠|(?:위치|주소|장소|location|address|where|indirizzo|dove)\s*[:：|)\]\-–])/iu;
const LABEL=/^(?:상호|상호명|가게|가게명|가게\s?이름|매장명|식당명|카페명|이름|name)\s*[:：]\s*/i;
const NUM=/^(?:\d{1,2}\s*[.)]\s*(?!\d)|\d️?⃣\s*|[①-⑳]\s*|[❶-❿]\s*)/u;
const EMOJI=/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}\uFE0F\u20E3\u200D]/gu;
const tidy=s=>s.replace(EMOJI,' ').replace(/(^|\s)#\S+/g,' ').replace(/\s+/g,' ').replace(/^[\s\-–—:：|,.·•*~“”"'‘’\[\]<>)]+|[\s\-–—:：|,·•*~“”"'‘’\[<>(]+$/g,'').trim();
const bare=s=>{let t=s;for(const[,r]of CITY)t=t.replace(new RegExp(r.source,'gi'),' ');return t.replace(COUNTRY,' ').replace(/[\s,·|/\-–()]+|근처|시내|중심|여행/g,'')};
const placeOnly=s=>!bare(s);
const cityOf=s=>{const t=s.replace(/\b(?:via|viale|piazza|corso|largo)\s+(?:di\s+)?(?:roma|napoli|firenze|milano|venezia|sorrento|siena|pisa)\b/gi,' ');let best='',at=1e9;for(const[c,r]of CITY){const m=t.match(r);if(m&&m.index<at){best=c;at=m.index}}return best};
const catOf=s=>{for(const[c,r]of CAT)if(r.test(s))return c;return''};
const resOf=s=>/예약\s?(?:은|이)?\s?(?:필수|필요)|반드시\s?예약|꼭\s?예약/.test(s)?'must':/예약\s?(?:불가|안\s?받|X)|웨이팅|줄\s?서/i.test(s)?'queue':/예약\s?(?:추천|권장|하는\s?(?:게|걸)|하고)/.test(s)?'rec':'no';
// "가게 이름, Via ... 12" → 이름과 주소로 나눠요
function split(raw){const s=raw.replace(MARK,'').replace(LABEL,'').trim();const m=s.match(STREET);
  if(m){const at=s.indexOf(m[1],m.index);if(!/\d/.test(m[1])&&/^(?:piazz|galleria)/i.test(m[1])&&!nameOf(s.slice(0,at)))return{name:nameOf(m[1]),addr:''}; // 광장은 그 자체가 장소예요
    return{name:nameOf(s.slice(0,at)),addr:tidy(m[1])}}
  return{name:nameOf(s),addr:''}}
function nameOf(s){const parts=tidy(s).split(/\s*[|｜,\/]\s*|\s+[-–—:]\s+|\s*[:：]\s+/).map(tidy).filter(x=>x&&!placeOnly(x));let n=parts[0]||'';
  n=n.replace(/\s*[(（][^)）]*[)）]?$/,'').replace(/^@/,'').trim();return n.length>45?'':n}
const sentence=s=>/(?:요|다|죠|음|함|까|세요)[.!?~]*$|[.!?]$/.test(s)&&/[가-힣]/.test(s)&&s.length>12;
function parse(text){
  const all=String(text||'').normalize('NFC'),L=all.split(/\r?\n/).map(x=>x.trim()).filter(x=>x&&!/^[.\-–—_=·•ㅤ\s]+$/.test(x));
  const out=[];const push=(name,addr,i)=>{if(!name||name.length<2||placeOnly(name))return;const k=name.toLowerCase();const old=out.find(o=>o.name.toLowerCase()===k);if(old){old.addr=old.addr||addr;return}out.push({name,addr,i})};
  const used=new Set();
  L.forEach((l,i)=>{if(LABEL.test(l)){push(split(l).name,'',i);used.add(i)}});
  L.forEach((l,i)=>{if(!MARK.test(l)||used.has(i))return;const s=split(l),prev=i>0&&!MARK.test(L[i-1])?L[i-1]:'';
    const next=L[i+1]&&!MARK.test(L[i+1])&&!NUM.test(L[i+1])?split(L[i+1]):null;
    if(prev&&NUM.test(prev)){const n=nameOf(prev.replace(NUM,''));if(n){push(n,s.addr,i-1);return}}
    if(s.name){push(s.name,s.addr||(next&&!next.name?next.addr:''),i);return}
    if(s.addr){const last=out[out.length-1];if(last&&!last.addr&&i-last.i<=3){last.addr=s.addr;return}
      if(prev&&!sentence(prev)){push(nameOf(prev.replace(NUM,'')),s.addr,i-1)}else if(!out.length)out.push({name:'',addr:s.addr,i})}});
  if(!out.some(o=>o.name)){ // 번호 목록: 알파벳 이름이나 가게를 뜻하는 말이 있을 때만
    const ns=L.map((l,i)=>[l,i]).filter(([l])=>NUM.test(l)).map(([l,i])=>({...split(l.replace(NUM,'')),i})).filter(x=>x.name&&!sentence(x.name)&&(/[A-Za-zÀ-ÿ]{3}/.test(x.name)||x.addr));
    if(ns.length){out.length=0;ns.forEach(x=>push(x.name,x.addr,x.i))}
    else{const i=L.findIndex(l=>STREET.test(l)&&/\d/.test(l)&&!sentence(l));if(i>=0&&!out.length){const s=split(L[i]);const p=i>0&&!sentence(L[i-1])?nameOf(L[i-1].replace(NUM,'')):'';out.push({name:s.name||p,addr:s.addr,i})}}}
  out.sort((a,b)=>a.i-b.i);
  const many=out.length>1,head=L.slice(0,2).join('\n');
  return out.map((o,k)=>{const block=many?L.slice(o.i,k+1<out.length?out[k+1].i:Math.min(L.length,o.i+6)).join('\n'):all;
    const memo=block.split('\n').filter(l=>/영업|운영|시간|휴무|가격|€|유로|메뉴|예약|웨이팅|추천/.test(l)&&!MARK.test(l)&&!/^#/.test(l)).map(l=>l.replace(/(^|\s)#\S+/g,' ').trim()).filter(l=>l&&l.length<=90&&nameOf(l)!==o.name).slice(0,3).join('\n').slice(0,220);
    return{name:o.name,addr:o.addr,city:cityOf(o.addr)||cityOf(block)||cityOf(all),cat:catOf(o.name)||catOf(block)||catOf(head)||(many?'':catOf(all)),res:resOf(block),memo}}).slice(0,20)}
const LINK=/https?:\/\/(?:www\.)?instagram\.com\/(?:share\/(?:(?:p|reel)\/)?[\w-]{5,40}|(?:[\w.]+\/)?(?:p|reel|reels|tv)\/[\w-]{5,40})\/?/i;
const linkOf=t=>(String(t).match(LINK)||[''])[0].replace(/^http:/i,'https:');
const keyOf=u=>(u.match(/\/([\w-]{5,40})\/?$/)||[])[1]||'';
window.INSTA={parse,linkOf,keyOf,hints:t=>({city:cityOf(t),cat:catOf(t),res:resOf(t)})};
})();
