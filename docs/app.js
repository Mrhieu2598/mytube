/* MyTube — YouTube client dùng trình phát nhúng chính thức */
{
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const load=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const PKG='io.github.mrhieu2598.mytube';
const WEBVER='1.7.1';
const COARSE=matchMedia('(pointer:coarse)').matches;
const SCOPE='https://www.googleapis.com/auth/youtube.force-ssl';
const app=window.MyTubeApp;

const S={key:load('mt_key',''),cid:load('mt_cid',''),tok:load('mt_tok',null),user:load('mt_user',null),
  auto:load('mt_auto',true),pause:load('mt_pausehist',false),later:load('mt_later',[]),hist:load('mt_hist2',null),
  qhist:load('mt_qhist',[]),chImg:load('mt_chimg',{}),meta:{},shortPool:[],sf:{type:'video',order:'relevance',time:'',dur:''}};
if(!S.hist){S.hist=(load('mt_hist',[])||[]).map((v,i)=>({...v,t:Date.now()-i*6e4,pos:0,n:1}));save('mt_hist2',S.hist)}

/* ---------- icons ---------- */
const I={
 home:'M12 3 3 10.5V21h6v-6h6v6h6V10.5z',
 shorts:'M17.8 9.7 15.3 8.3l1.9-1a3.6 3.6 0 0 0-3.4-6.4L6.2 5a3.6 3.6 0 0 0 0 6.3l2.5 1.4-1.9 1a3.6 3.6 0 0 0 3.4 6.4l7.6-4.1a3.6 3.6 0 0 0 0-6.3zM10 15V9l5 3z',
 subs:'M10 18v-6l5 3zm10-15H4v1h16zm2 4H2v15h20zM3 8h18v13H3z',
 lib:'M4 6H2v14a2 2 0 0 0 2 2h14v-2H4zm16-4H8a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zm-8 12.5v-9l6 4.5z',
 search:'M15.5 14h-.8l-.3-.3A6.5 6.5 0 1 0 9.5 16a6.5 6.5 0 0 0 4.2-1.6l.3.3v.8l5 5 1.5-1.5-5-5zm-6 0a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z',
 later:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm.5-13H11v6l5.2 3.2.8-1.3-4.5-2.7z',
 hist:'M13 3a9 9 0 0 0-9 9H1l3.9 3.9L9 12H6a7 7 0 1 1 2.1 5l-1.4 1.4A9 9 0 1 0 13 3zm-1 5v5l4.3 2.5.7-1.2-3.5-2.1V8z',
 set:'M19.4 13a7.5 7.5 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.3 7.3 0 0 0-1.7-1L15 3h-4l-.4 2.7a7.3 7.3 0 0 0-1.7 1l-2.5-1-2 3.5L6.6 11a7.5 7.5 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1c.5.4 1.1.7 1.7 1L11 21h4l.4-2.7c.6-.3 1.2-.6 1.7-1l2.5 1 2-3.5zM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z',
 add:'M14 10H3v2h11zm0-4H3v2h11zM3 16h7v-2H3zm15-2v-4h-2v4h-4v2h4v4h2v-4h4v-2z',
 check:'M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z',
 share:'M18 16a3 3 0 0 0-2 .8L8.9 12.7a3 3 0 0 0 0-1.4L16 7.2A3 3 0 1 0 15 5l.1.7L8 9.8a3 3 0 1 0 0 4.4l7.1 4.2-.1.6a3 3 0 1 0 3-3z',
 open:'M19 19H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7h-2zM14 3v2h3.6l-9.8 9.8 1.4 1.4L19 6.4V10h2V3z',
 x:'M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z',
 like:'M1 21h4V9H1zm22-11a2 2 0 0 0-2-2h-6.3l1-4.6v-.3c0-.4-.2-.8-.4-1.1L14.2 1 7.6 7.6C7.2 7.9 7 8.4 7 9v10a2 2 0 0 0 2 2h9c.8 0 1.5-.5 1.8-1.2l3-7.1.2-.7z',
 down:'M7.4 8.6 12 13.2l4.6-4.6L18 10l-6 6-6-6z',
 play:'M8 5v14l11-7z',pause:'M6 19h4V5H6zm8-14v14h4V5z',
 cmt:'M21 3H3v14h14l4 4zm-2 11.2L17.8 13H5V5h14z',
 list:'M3 13h2v-2H3zm0 4h2v-2H3zm0-8h2V7H3zm4 4h14v-2H7zm0 4h14v-2H7zM7 7v2h14V7z',
 user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0 2c-2.7 0-8 1.3-8 4v2h16v-2c0-2.7-5.3-4-8-4z',
 live:'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM6.3 6.3a8 8 0 0 0 0 11.4l1.4-1.4a6 6 0 0 1 0-8.5zm11.4 0-1.4 1.4a6 6 0 0 1 0 8.5l1.4 1.4a8 8 0 0 0 0-11.3z',
 fs:'M7 14H5v5h5v-2H7zm-2-4h2V7h3V5H5zm12 7h-3v2h5v-5h-2zM14 5v2h3v3h2V5z',fsx:'M5 16h3v3h2v-5H5zm3-8H5v2h5V5H8zm6 11h2v-3h3v-2h-5zm2-11V5h-2v5h5V8z',
 more:'M6 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm12 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm-6 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
 speed:'M12 4a8 8 0 1 0 8 8h-2a6 6 0 1 1-6-6zm-2 4.5v7l6-3.5z',
 cc:'M19 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm-8 7H9.5v-.5h-2v3h2V13H11v1a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1zm7 0h-1.5v-.5h-2v3h2V13H18v1a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1z',
 lock:'M18 8h-1V6A5 5 0 0 0 7 6v2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2zm-6 9a2 2 0 1 1 0-4 2 2 0 0 1 0 4zM9 8V6a3 3 0 0 1 6 0v2z',
 loop:'M7 7h10v3l4-4-4-4v3H5v6h2zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2z',
 timer:'M15 1H9v2h6zm-4 13h2V8h-2zm8-6.6 1.4-1.4c-.4-.5-.9-1-1.4-1.4L17.6 6A9 9 0 1 0 21 13a9 9 0 0 0-2-5.6zM12 20a7 7 0 1 1 0-14 7 7 0 0 1 0 14z',
 quality:'M3 17v2h6v-2zM3 5v2h10V5zm10 16v-2h8v-2h-8v-2h-2v6zM7 9v2H3v2h4v2h2V9zm14 4v-2H11v2zm-6-4h2V7h4V5h-4V3h-2z',
 right:'M10 6 8.6 7.4l4.6 4.6-4.6 4.6L10 18l6-6z',
 bell:'M12 22a2 2 0 0 0 2-2h-4a2 2 0 0 0 2 2zm6-6v-5c0-3.1-1.6-5.6-4.5-6.3V4a1.5 1.5 0 0 0-3 0v.7C7.6 5.4 6 7.9 6 11v5l-2 2v1h16v-1zm-2 1H8v-6c0-2.5 1.5-4.5 4-4.5s4 2 4 4.5z',
 back:'M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20z',
 mic:'M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5.3-3a5.3 5.3 0 0 1-10.6 0H5a7 7 0 0 0 6 6.9V21h2v-3.1a7 7 0 0 0 6-6.9z',
 fs:'M7 14H5v5h5v-2H7zm-2-4h2V7h3V5H5zm12 7h-3v2h5v-5h-2zM14 5v2h3v3h2V5z',fsx:'M5 16h3v3h2v-5H5zm3-8H5v2h5V5H8zm6 11h2v-3h3v-2h-5zm2-11V5h-2v5h5V8z',
 prev:'M6 6h2v12H6zm3.5 6 8.5 6V6z',next:'M6 18l8.5-6L6 6zm9-12h2v12h-2z',
 heart:'M12 21.4 10.6 20C5.4 15.4 2 12.3 2 8.5 2 5.4 4.4 3 7.5 3c1.7 0 3.4.8 4.5 2.1A6 6 0 0 1 16.5 3C19.6 3 22 5.4 22 8.5c0 3.8-3.4 6.9-8.6 11.5z'
};
const ic=(n,c='')=>`<svg viewBox="0 0 24 24"${c?` class="${c}"`:''}><path d="${I[n]}"/></svg>`;
const TABS=[['home','Trang chủ','home'],['shorts','Shorts','shorts'],['subs','Kênh đăng ký','subs'],['library','Bạn','user']];
const SIDE=[...TABS,null,['history','Lịch sử','hist'],['later','Xem sau','later'],['liked','Video đã thích','like'],['stats','Thời gian xem','timer'],['settings','Cài đặt','set']];
$('nav').innerHTML=TABS.map(([h,l,i])=>`<a href="#${h}" data-h="${h}">${h==='library'?'<span class="navme" id="navme"></span>':ic(i)}<span>${l.replace('Kênh đăng ký','Đăng ký')}</span></a>`).join('');
$('side').innerHTML=SIDE.map(t=>t&&t[0]==='library'?['library','Thư viện','lib']:t).map(t=>t?`<a href="#${t[0]}" data-h="${t[0]}">${ic(t[2])}<span>${t[1]}</span></a>`:'<hr>').join('');
$('mx').innerHTML=ic('x');

/* ---------- small helpers ---------- */
function toast(m){const t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2200)}
window.toast=toast;
const hue=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))%360;return h};
function avatar(ch,chId,img){img=img||(chId&&S.chImg[chId]);
  return `<div class="av" style="background:hsl(${hue(ch)} 50% 40%)">${img?`<img loading="lazy" src="${esc(img)}" alt="">`:esc((ch||'?').trim()[0]?.toUpperCase()||'?')}</div>`}
const thumb=(id,big)=>`https://i.ytimg.com/vi/${encodeURIComponent(id)}/${big?'hq720':'hqdefault'}.jpg`;
// sharp thumbnail: HD (1280x720) for big cards, falls back to 480x360 if a video has no HD image
const timg=(v,big)=>`<img loading="lazy" src="${esc(thumb(v.id,big))}" onerror="if(!this.dataset.f){this.dataset.f=1;this.src='${esc(thumb(v.id))}'}" alt="">`;
function isoDur(s){const m=/P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(s||'');if(!m)return 0;return(+m[1]||0)*86400+(+m[2]||0)*3600+(+m[3]||0)*60+(+m[4]||0)}
function fmtDur(x){if(!x)return'';x=Math.round(x);const h=x/3600|0,m=(x%3600)/60|0,s=x%60;return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s).padStart(2,'0')}
function num(n){if(n==null||n==='')return'';n=+n;return n>=1e9?(n/1e9).toFixed(1).replace(/\.0$/,'').replace('.',',')+' Tỷ':n>=1e6?(n/1e6).toFixed(1).replace(/\.0$/,'').replace('.',',')+' Tr':n>=1e3?(n>=1e4?Math.round(n/1e3):(n/1e3).toFixed(1).replace(/\.0$/,'').replace('.',','))+' N':String(n)}
const views=n=>n==null?'':num(n)+' lượt xem';
function ago(d){if(!d)return'';const s=(Date.now()-new Date(d))/1e3;for(const[k,l]of[[31536e3,'năm'],[2592e3,'tháng'],[604800,'tuần'],[86400,'ngày'],[3600,'giờ'],[60,'phút']])if(s>=k)return Math.floor(s/k)+' '+l+' trước';return'Vừa xong'}
const idFrom=s=>{s=(s||'').trim();if(/^[\w-]{11}$/.test(s))return s;const m=s.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/);return m?m[1]:null};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const loggedIn=()=>!!(S.tok&&Date.now()<S.tok.exp);
const canApi=()=>loggedIn()||!!S.key;

/* ---------- API ---------- */
async function api(path,o={}){
  const auth=loggedIn();if(!auth&&!S.key)throw new Error('NEED');if(o.auth&&!auth)throw new Error('LOGIN');
  const url=`https://www.googleapis.com/youtube/v3/${path}${auth?'':(path.includes('?')?'&':'?')+'key='+encodeURIComponent(S.key)}`;
  const r=await fetch(url,{method:o.method||'GET',headers:{...(auth?{Authorization:'Bearer '+S.tok.a}:{}),...(o.body?{'Content-Type':'application/json'}:{})},body:o.body?JSON.stringify(o.body):undefined});
  if(r.status===401&&auth){S.tok=null;save('mt_tok',null);renderMe();toast('Phiên đăng nhập đã hết hạn, hãy đăng nhập lại');return api(path,o)}
  if(r.status===204)return{};
  const j=await r.json().catch(()=>({}));
  if(j.error){const re=j.error.errors?.[0]?.reason;
    throw new Error(re==='quotaExceeded'?'Đã hết lượt dùng API hôm nay. Mai dùng lại được.':re==='commentsDisabled'?'Video này đã tắt bình luận.':re==='insufficientPermissions'?'Cần đăng nhập lại để cấp quyền.':j.error.message)}
  return o.raw?j:(j.items||[])}
const errMsg=e=>e.message==='NEED'?'Cần nhập API key hoặc đăng nhập Google (trong Cài đặt).':e.message==='LOGIN'?'Cần đăng nhập Google để dùng tính năng này.':e.message;
function keep(v){if(v&&v.id)S.meta[v.id]={...S.meta[v.id],...v};return S.meta[v.id]||v}
const fromSnip=(it,id)=>{const s=it.snippet||{};return keep({id,title:s.title,ch:s.videoOwnerChannelTitle||s.channelTitle,chId:s.videoOwnerChannelId||s.channelId,
  img:s.thumbnails?.medium?.url||s.thumbnails?.high?.url,pub:it.contentDetails?.videoPublishedAt||s.publishedAt,live:s.liveBroadcastContent==='live'})};
async function chanImgs(ids){ids=[...new Set(ids.filter(i=>i&&!S.chImg[i]))];
  for(let i=0;i<ids.length;i+=50){try{for(const c of await api(`channels?part=snippet&id=${ids.slice(i,i+50).join(',')}`))S.chImg[c.id]=c.snippet.thumbnails?.medium?.url||c.snippet.thumbnails?.default?.url}catch{}}
  if(ids.length)save('mt_chimg',S.chImg)}
async function details(list,keepShorts=false){
  const ids=list.map(v=>v.id).filter(Boolean);if(!ids.length||!canApi())return list;
  try{for(let i=0;i<ids.length;i+=50){for(const it of await api(`videos?part=contentDetails,statistics,snippet,liveStreamingDetails&id=${ids.slice(i,i+50).join(',')}`)){
    const s=it.snippet;keep({id:it.id,title:s.title,ch:s.channelTitle,chId:s.channelId,pub:s.publishedAt,desc:s.description,tags:s.tags,
      img:s.thumbnails?.medium?.url,dur:isoDur(it.contentDetails?.duration),views:it.statistics?.viewCount,likes:it.statistics?.likeCount,
      cmts:it.statistics?.commentCount,live:s.liveBroadcastContent==='live',watching:it.liveStreamingDetails?.concurrentViewers})}}}catch{}
  const all=list.map(v=>S.meta[v.id]||v);
  await chanImgs(all.map(v=>v.chId));
  const sh=all.filter(v=>v.dur&&v.dur<=60&&!v.live);for(const v of sh)if(!S.shortPool.some(x=>x.id===v.id))S.shortPool.push(v);
  return keepShorts?all:all.filter(v=>!(v.dur&&v.dur<=60&&!v.live))}
const cache={get(k,ttl){const c=load('mt_c_'+k,null);if(c&&Date.now()-c.t<ttl){(Array.isArray(c.v)?c.v:Object.values(c.v||{}).filter(Array.isArray).flat()).forEach(v=>v&&typeof v.id==='string'&&v.id.length===11&&keep(v));return c.v}return null},set(k,v){save('mt_c_'+k,{t:Date.now(),v});return v}};
const uploadsOf=chId=>'UU'+chId.slice(2);

/* ---------- auth (Google OAuth, token flow) ---------- */
const redirectUri=()=>location.origin+location.pathname.replace(/index\.html$/,'');
function login(){
  if(!S.cid){toast('Nhập OAuth Client ID trong Cài đặt trước');location.hash='#settings';return}
  const u='https://accounts.google.com/o/oauth2/v2/auth?'+new URLSearchParams({client_id:S.cid,redirect_uri:redirectUri(),response_type:'token',scope:SCOPE,
    include_granted_scopes:'true',prompt:'select_account',state:app?'app':'web'});
  location.href=u}
async function setToken(t,exp){S.tok={a:t,exp:Date.now()+(+exp||3600)*1000-60000};save('mt_tok',S.tok);
  try{const[c]=await api('channels?part=snippet&mine=true');S.user=c?{name:c.snippet.title,img:c.snippet.thumbnails?.default?.url,chId:c.id}:{name:'Tài khoản Google'};save('mt_user',S.user)}catch{}
  renderMe();toast('Đã đăng nhập')}
function logout(){S.tok=null;S.user=null;save('mt_tok',null);save('mt_user',null);
  try{Object.keys(localStorage).filter(k=>k.startsWith('mt_c_my')).forEach(k=>localStorage.removeItem(k))}catch{}renderMe()}
function renderMe(){const h=loggedIn()&&S.user?.img?`<img src="${esc(S.user.img)}" alt="">`:ic('user');$('me').innerHTML=h;$('navme')&&($('navme').innerHTML=h)}
window.mtAuth=async(t,e)=>{await setToken(t,e);route()};

/* ---------- history & recommendations ---------- */
function histAdd(v){if(S.pause||!v?.id)return;const old=S.hist.find(x=>x.id===v.id);
  S.hist=[{...old,...Object.fromEntries(Object.entries(v).filter(([,x])=>x!=null&&x!=='')),t:Date.now(),n:(old?.n||0)+1,pos:old?.pos||0},...S.hist.filter(x=>x.id!==v.id)].slice(0,500);save('mt_hist2',S.hist)}
function histUpd(id,o){const h=S.hist.find(x=>x.id===id);if(!h)return;Object.assign(h,Object.fromEntries(Object.entries(o).filter(([,x])=>x!=null&&x!=='')));save('mt_hist2',S.hist)}
function topChannels(k){const sc={},nm={};const now=Date.now();
  for(const h of S.hist){if(!h.chId)continue;const w=Math.exp(-(now-h.t)/(14*864e5))*Math.min(h.n||1,3)*(h.dur&&h.pos/h.dur>.5?1.5:1);sc[h.chId]=(sc[h.chId]||0)+w;nm[h.chId]=h.ch}
  return Object.entries(sc).sort((a,b)=>b[1]-a[1]).slice(0,k).map(([id])=>({id,name:nm[id]}))}
const watched=()=>new Set(S.hist.filter(h=>h.dur?h.pos/h.dur>.8:true).map(h=>h.id));
async function recommend(){
  const all=topChannels(16);const rest=all.slice(3).sort(()=>Math.random()-.5);
  const tops=[...all.slice(0,3),...rest.slice(0,3)];if(!tops.length||!canApi())return[];
  const ck='rec';const c=cache.get(ck,30*6e4);if(c)return c;
  const seen=watched();
  const lists=await Promise.all(tops.map(t=>api(`playlistItems?part=snippet,contentDetails&maxResults=12&playlistId=${uploadsOf(t.id)}`)
    .then(items=>items.map(it=>({...fromSnip(it,it.contentDetails.videoId),why:'Vì bạn hay xem '+t.name}))).catch(()=>[])));
  const out=[];for(let i=0;i<12;i++)for(const l of lists){const v=l[i];if(v&&!seen.has(v.id)&&!out.some(o=>o.id===v.id))out.push(v)}
  const d=await details(out.slice(0,45));d.forEach((v,i)=>v.why=out.find(o=>o.id===v.id)?.why);
  return cache.set(ck,d.sort(()=>Math.random()-.5).slice(0,30))}

/* ---------- renderers ---------- */
function prog(id,dur){const h=S.hist.find(x=>x.id===id);const d=dur||h?.dur;const p=h&&d?Math.min(100,h.pos/d*100):0;return p>2?`<span class="prog"><i style="width:${p}%"></i></span>`:''}
const durTag=v=>v.live?`<span class="dur live">TRỰC TIẾP</span>`:v.dur?`<span class="dur">${fmtDur(v.dur)}</span>`:'';
const sub=v=>v.live?[v.watching?num(v.watching)+' người đang xem':'Đang phát trực tiếp'].join(''):[views(v.views),ago(v.pub)].filter(Boolean).join(' • ');
const href=(v,list)=>`#watch/${encodeURIComponent(v.id)}${list?'?list='+encodeURIComponent(list):''}`;
function card(v,list){return `<a class="card" href="${href(v,list)}"><div class="th">${timg(v,1)}${durTag(v)}${prog(v.id,v.dur)}</div>
  <div class="meta">${avatar(v.ch,v.chId)}<div><h3>${esc(v.title)}</h3><p>${esc(v.ch||'')}</p><p>${sub(v)}</p>${v.why?`<span class="why">${esc(v.why)}</span>`:''}</div><button class="cmenu" data-menu="${esc(v.id)}" aria-label="Tuỳ chọn">${ic('more').replace('<svg','<svg style="transform:rotate(90deg)"')}</button></div></a>`}
const grid=(arr,list)=>`<div class="grid">${arr.filter(okV).map(v=>card(v,list)).join('')}</div>`;
const hscroll=arr=>`<div class="hscroll">${arr.filter(okV).map(v=>card(v)).join('')}</div>`;
function row(v,list,cur){return `<a class="row${cur?' cur':''}" href="${href(v,list)}"><div class="th">${timg(v,1)}${durTag(v)}${prog(v.id,v.dur)}</div><div><h3>${esc(v.title)}</h3><p>${esc(v.ch||'')}</p><p>${sub(v)}</p></div></a>`}
function plCard(p){return `<a class="card" href="#playlist/${encodeURIComponent(p.id)}"><div class="th"><img loading="lazy" src="${esc(p.img||'')}" alt=""><div class="plc">${ic('list')}<span>${p.count??''} video</span></div></div>
  <div class="meta"><div><h3>${esc(p.title)}</h3><p>${esc(p.ch||'')}${p.priv?' • '+esc(p.priv):''}</p><p style="font-weight:600">Xem toàn bộ danh sách phát</p></div></div></a>`}
const plFrom=it=>({id:it.id?.playlistId||it.id,title:it.snippet.title,ch:it.snippet.channelTitle,img:it.snippet.thumbnails?.maxres?.url||it.snippet.thumbnails?.standard?.url||it.snippet.thumbnails?.high?.url||it.snippet.thumbnails?.medium?.url,count:it.contentDetails?.itemCount,
  priv:{private:'Riêng tư',unlisted:'Không công khai'}[it.status?.privacyStatus]||''});
function chCard(c){return `<a class="chcard" href="#channel/${encodeURIComponent(c.id)}">${avatar(c.name,c.id,c.img)}<div><h3>${esc(c.name)}</h3><p>${[c.subs!=null?num(c.subs)+' người đăng ký':'',c.desc].filter(Boolean).map(esc).join(' • ')}</p></div></a>`}
const skel=n=>`<div class="grid">${Array.from({length:n},()=>`<div class="card skel"><div class="th"></div><div class="meta"><div class="av" style="background:var(--bg2)"></div><div style="flex:1"><h3></h3><p></p></div></div></div>`).join('')}</div>`;
const empty=(t,s,btn='')=>`<div class="empty"><b>${t}</b>${s}${btn?`<div style="margin-top:16px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap">${btn}</div>`:''}</div>`;
const needApi=()=>empty('Chưa kết nối YouTube','Đăng nhập Google hoặc nhập API key trong Cài đặt để xem gợi ý, thịnh hành, tìm kiếm. Bạn vẫn có thể dán link video vào ô tìm kiếm để xem ngay.',`<a class="btn pri" href="#settings">Mở Cài đặt</a>`);
const needLogin=t=>empty(t||'Cần đăng nhập','Đăng nhập Google để dùng tính năng này.',`<button class="btn pri" data-login>Đăng nhập Google</button>`);
document.addEventListener('click',e=>{if(e.target.closest('[data-login]'))login()});

/* ---------- view helpers, scroll memory ---------- */
const V=$('view');let token=0;const scrollMem={};
const fresh=()=>++token;const alive=t=>t===token;
function restoreScroll(){const y=scrollMem[location.hash];if(y!=null)requestAnimationFrame(()=>scrollTo(0,y))}
async function guard(t,el,fn){try{await fn()}catch(e){if(alive(t)&&el)el.innerHTML=empty('Không tải được',esc(errMsg(e)))}}

/* ---------- HOME ---------- */
async function viewHome(){const t=fresh();
  const cont=S.hist.filter(h=>h.dur&&h.pos>15&&h.pos/h.dur<.9&&!h.short).slice(0,8);
  let html=cont.length?`<h2 class="sec">Xem tiếp</h2>${hscroll(cont)}`:'';
  if(!canApi()){V.innerHTML=html+(S.hist.length?`<h2 class="sec">Đã xem gần đây</h2>${grid(S.hist.slice(0,8))}`:'')+needApi();return}
  const tops=topChannels(8);
  const CATS=[['','Tất cả'],['@subs','Kênh đăng ký'],['10','Âm nhạc'],['live','Trực tiếp'],['podcast','Podcast'],['20','Trò chơi'],['25','Tin tức'],['17','Thể thao'],['24','Giải trí'],['new','Mới tải lên']];
  V.innerHTML=html+`<div class="chips" id="chips">${CATS.map(([c,l],i)=>`<button class="chip${i?'':' on'}" data-c="${c}">${c==='live'?ic('live'):''}${l}</button>`).join('')}${tops.map(x=>`<button class="chip" data-c="${esc(x.id)}">${S.chImg[x.id]?`<img src="${esc(S.chImg[x.id])}" alt="">`:''}${esc(x.name)}</button>`).join('')}</div><div id="hb">${skel(6)}</div>`;
  const hb=$('hb');
  const popular=async cat=>{const k='trend_'+cat;let r=cache.get(k,60*6e4);if(!r)r=cache.set(k,await details((await api(`videos?part=snippet&chart=mostPopular&regionCode=VN&maxResults=40&videoCategoryId=${cat}`)).map(i=>fromSnip(i,i.id))));return r};
  $('chips').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;const c=b.dataset.c;
    if(c==='@subs'){location.hash='#subs';return}
    document.querySelectorAll('#chips .chip').forEach(x=>x.classList.toggle('on',x===b));hb.innerHTML=skel(6);
    const show=async f=>guard(t,hb,async()=>{const r=await f();if(alive(t))hb.innerHTML=r.length?grid(r):empty('Không có video','Thử mục khác.')});
    if(c==='')body();
    else if(c==='live')show(async()=>searchApi('',{type:'video',live:1,order:'viewCount'}));
    else if(c==='podcast')show(async()=>(await searchApi('podcast',{type:'video',order:'relevance',dur:'long'})).vids);
    else if(c==='new')show(async()=>(await recommend()).slice().sort((a,b)=>new Date(b.pub)-new Date(a.pub)));
    else if(/^\d+$/.test(c))show(()=>popular(c));
    else show(async()=>(await chanVideos(c)).items)};
  const body=()=>guard(t,hb,async()=>{
    const rec=tops.length?await recommend():[];
    let tr=cache.get('trend',60*6e4);if(!tr)tr=cache.set('trend',await details((await api('videos?part=snippet&chart=mostPopular&regionCode=VN&maxResults=40')).map(i=>fromSnip(i,i.id))));
    if(!alive(t))return;
    const seen=new Set(rec.map(v=>v.id));const mix=[];let a=0,b=0;const tr2=tr.filter(v=>!seen.has(v.id)&&!watched().has(v.id)).sort(()=>Math.random()-.5);
    while(a<rec.length||b<tr2.length){for(let k=0;k<3&&a<rec.length;k++)mix.push(rec[a++]);if(b<tr2.length)mix.push({...tr2[b++],why:'Thịnh hành'})}
    hb.innerHTML=grid(mix);restoreScroll()});
  body()}
async function chanVideos(id,pageToken=''){const ck='ch_'+id+pageToken;const c=cache.get(ck,20*6e4);if(c)return c;
  const j=await api(`playlistItems?part=snippet,contentDetails&maxResults=50&playlistId=${uploadsOf(id)}${pageToken?'&pageToken='+pageToken:''}`,{raw:true});
  const all=await details((j.items||[]).map(it=>fromSnip(it,it.contentDetails.videoId)),true);
  return cache.set(ck,{items:all.filter(v=>!(v.dur&&v.dur<=60)),shorts:all.filter(v=>v.dur&&v.dur<=60),next:j.nextPageToken||''})}

/* ---------- SEARCH ---------- */
async function searchApi(q,f,pageToken=''){
  const p=new URLSearchParams({part:'snippet',maxResults:'25',regionCode:'VN',relevanceLanguage:'vi',type:f.type==='live'?'video':f.type,order:f.order||'relevance'});
  if(q)p.set('q',q);if(f.type==='live'||f.live)p.set('eventType','live');
  if(f.time){p.set('publishedAfter',new Date(Date.now()-{h:3600,d:864e5,w:6048e5,m:2592e6,y:31536e6}[f.time]*1).toISOString())}
  if(f.dur&&(f.type==='video'||f.type==='live'))p.set('videoDuration',f.dur);if(pageToken)p.set('pageToken',pageToken);
  const ck='s_'+p.toString();let c=cache.get(ck,20*6e4);
  if(!c){const j=await api('search?'+p,{raw:true});const items=j.items||[];
    const vids=await details(items.filter(i=>i.id.videoId).map(i=>fromSnip(i,i.id.videoId)),f.dur==='short');
    const chs=items.filter(i=>i.id.channelId).map(i=>({id:i.id.channelId,name:i.snippet.title,img:i.snippet.thumbnails?.medium?.url,desc:i.snippet.description}));
    if(chs.length){try{for(const x of await api(`channels?part=statistics&id=${chs.map(c=>c.id).join(',')}`)){const o=chs.find(c=>c.id===x.id);if(o)o.subs=x.statistics.hiddenSubscriberCount?null:x.statistics.subscriberCount}}catch{}}
    const pls=items.filter(i=>i.id.playlistId).map(plFrom);
    c=cache.set(ck,{vids,chs,pls,next:j.nextPageToken||''})}
  if(f.live)return c.vids;return c}
async function viewSearch(q){const t=fresh();
  if(!q){V.innerHTML=`<h2 class="sec">Tìm kiếm</h2>`+(S.qhist.length?`<div class="tools"><b style="margin-right:auto">Tìm kiếm gần đây</b><button class="btn" id="qc">Xoá</button></div>`+S.qhist.map(x=>`<a class="chcard" style="padding:8px 0" href="#search/${encodeURIComponent(x)}">${ic('hist')}<span>${esc(x)}</span></a>`).join(''):empty('Tìm video','Gõ từ khoá ở ô trên cùng, hoặc dán link YouTube để xem ngay.'));
    $('qc')&&($('qc').onclick=()=>{S.qhist=[];save('mt_qhist',[]);viewSearch('')});$('q').focus();return}
  $('q').value=q;
  if(!canApi()){V.innerHTML=needApi();return}
  const f=S.sf;
  const sel=(k,opts)=>`<select class="chip" data-k="${k}">${opts.map(([v,l])=>`<option value="${v}"${f[k]===v?' selected':''}>${l}</option>`).join('')}</select>`;
  V.innerHTML=`<div class="chips" id="filt">${sel('type',[['video','Video'],['channel','Kênh'],['playlist','Danh sách phát'],['live','Trực tiếp']])}${sel('order',[['relevance','Liên quan nhất'],['date','Mới nhất'],['viewCount','Nhiều lượt xem'],['rating','Đánh giá cao']])}${sel('time',[['','Mọi lúc'],['h','Giờ qua'],['d','Hôm nay'],['w','Tuần này'],['m','Tháng này'],['y','Năm nay']])}${f.type==='video'||f.type==='live'?sel('dur',[['','Mọi thời lượng'],['short','Dưới 4 phút'],['medium','4–20 phút'],['long','Trên 20 phút']]):''}</div><div id="sr">${skel(6)}</div>`;
  $('filt').onchange=e=>{const s=e.target.closest('select');if(!s)return;f[s.dataset.k]=s.value;viewSearch(q)};
  const sr=$('sr');
  guard(t,sr,async()=>{let r=await searchApi(q,f);if(!alive(t))return;
    const draw=r=>(r.chs.length?r.chs.map(chCard).join(''):'')+(r.pls.length?`<div class="grid" style="margin-top:12px">${r.pls.map(plCard).join('')}</div>`:'')+(r.vids.length?grid(r.vids):'');
    let html=draw(r);sr.innerHTML=(html||empty('Không tìm thấy','Thử từ khoá hoặc bộ lọc khác.'))+(r.next?`<div style="text-align:center;margin:24px"><button class="btn" id="more">Tải thêm</button></div>`:'');
    restoreScroll();
    const more=()=>$('more')&&($('more').onclick=async e=>{e.target.disabled=true;try{r={...await searchApi(q,f,r.next)};$('more').parentElement.remove();sr.insertAdjacentHTML('beforeend',draw(r)+(r.next?`<div style="text-align:center;margin:24px"><button class="btn" id="more">Tải thêm</button></div>`:''));more()}catch(er){toast(errMsg(er));e.target.disabled=false}});more()})}

/* ---------- SHORTS ---------- */
let shortP=null,shortIO=null;
async function viewShorts(){const t=fresh();
  if(!canApi()&&!S.shortPool.length){V.innerHTML=needApi();return}
  V.innerHTML=`<div class="shorts" id="shs"><div class="sh"><div class="shbox skel"><div class="th" style="height:100%;aspect-ratio:auto"></div></div></div></div>`;
  let pool=cache.get('shorts',2*36e5);
  if(!pool){try{const r=await searchApi('shorts',{type:'video',order:'viewCount',time:'w',dur:'short'});pool=r.vids.filter(v=>v.dur&&v.dur<=60)}catch(e){pool=[];if(alive(t)&&!S.shortPool.length){V.innerHTML=empty('Không tải được Shorts',esc(errMsg(e)));return}}cache.set('shorts',pool)}
  if(!alive(t))return;
  const seen=watched();const mine=S.shortPool.filter(v=>!seen.has(v.id));
  const list=[...mine.sort(()=>Math.random()-.5).slice(0,15),...pool.filter(v=>!mine.some(m=>m.id===v.id))];
  const tgt=location.hash.split('/')[1];if(tgt&&!list.some(v=>v.id===tgt))list.unshift(S.meta[tgt]||{id:tgt});
  if(!list.length){V.innerHTML=empty('Chưa có Shorts','Xem thêm video để có Shorts từ kênh bạn thích.');return}
  const box=$('shs');
  box.innerHTML=list.map(v=>`<section class="sh" data-id="${esc(v.id)}"><div class="shbox"><img loading="lazy" src="${esc(thumb(v.id).replace('hqdefault','oardefault'))}" onerror="this.src='${esc(thumb(v.id))}'" alt=""><div class="pl"></div>
    <div class="shinfo"><b>@${esc(v.ch||'')}</b><span>${esc(v.title||'')}</span></div>
    <div class="shact"><button data-act="like" aria-label="Thích">${ic('like')}</button><button data-act="save" aria-label="Lưu">${ic('add')}</button><button data-act="share" aria-label="Chia sẻ">${ic('share')}</button>${v.chId?`<a href="#channel/${esc(v.chId)}" aria-label="Kênh">${avatar(v.ch,v.chId)}</a>`:''}</div></div></section>`).join('');
  shortIO?.disconnect();
  shortIO=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting&&e.intersectionRatio>.6)playShort(e.target)},{root:box,threshold:[.6]});
  box.querySelectorAll('.sh').forEach(s=>shortIO.observe(s));
  if(tgt){const s=box.querySelector(`.sh[data-id="${CSS.escape(tgt)}"]`);s&&s.scrollIntoView()}
  box.onclick=async e=>{const b=e.target.closest('[data-act]');if(!b)return;const id=b.closest('.sh').dataset.id;const v=S.meta[id]||list.find(x=>x.id===id)||{id};
    if(b.dataset.act==='share')share(id,true);else if(b.dataset.act==='save')saveDialog(v);
    else{if(!loggedIn())return toast('Cần đăng nhập Google để thích video');const on=!b.classList.contains('on');try{await api(`videos/rate?id=${id}&rating=${on?'like':'none'}`,{method:'POST',auth:1});b.classList.toggle('on',on);toast(on?'Đã thích':'Đã bỏ thích')}catch(er){toast(errMsg(er))}}};
  removeEventListener('keydown',shortKeys);addEventListener('keydown',shortKeys)}
function shortKeys(e){const box=$('shs');if(!box){removeEventListener('keydown',shortKeys);return}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();box.scrollBy({top:(e.key==='ArrowDown'?1:-1)*box.clientHeight,behavior:'smooth'})}}
async function playShort(sec){const id=sec.dataset.id;if(shortP?.id===id)return;
  stopShort();P.pause();
  await loadYT();if(!sec.isConnected)return;
  const el=document.createElement('div');sec.querySelector('.pl').appendChild(el);
  shortP={id,p:new YT.Player(el,{videoId:id,host:'https://www.youtube-nocookie.com',playerVars:{autoplay:1,playsinline:1,loop:1,playlist:id,rel:0,origin:location.origin},
    events:{onReady:e=>{try{e.target.playVideo()}catch{}},onStateChange:e=>{try{app&&app.setPlaying(e.data===1)}catch{}
      if(e.data===1&&!shortP.logged){shortP.logged=1;const d=e.target.getVideoData?.();const v=S.meta[id]||{id};histAdd({id,title:v.title||d?.title,ch:v.ch||d?.author,chId:v.chId,dur:v.dur,short:1})}}}})};
  if(loggedIn()){try{const[r]=await api(`videos/getRating?id=${id}`,{auth:1});sec.querySelector('[data-act=like]')?.classList.toggle('on',r?.rating==='like')}catch{}}}
function stopShort(){if(shortP){try{shortP.p.destroy()}catch{}document.querySelectorAll('.sh .pl').forEach(p=>p.innerHTML='');shortP=null}}

/* ---------- SUBSCRIPTIONS ---------- */
async function mySubs(){const c=cache.get('my_subs',30*6e4);if(c)return c;const out=[];let pt='';
  for(let i=0;i<4;i++){const j=await api(`subscriptions?part=snippet&mine=true&maxResults=50&order=relevance${pt?'&pageToken='+pt:''}`,{raw:true,auth:1});
    for(const s of j.items||[]){const id=s.snippet.resourceId.channelId;out.push({id,name:s.snippet.title,img:s.snippet.thumbnails?.medium?.url||s.snippet.thumbnails?.default?.url,subId:s.id});S.chImg[id]=S.chImg[id]||s.snippet.thumbnails?.default?.url}
    if(!(pt=j.nextPageToken))break}
  save('mt_chimg',S.chImg);return cache.set('my_subs',out)}
async function viewSubs(){const t=fresh();
  if(!loggedIn()){V.innerHTML=needLogin('Xem video mới từ kênh bạn đăng ký');return}
  V.innerHTML=`<div class="chips" id="sc"></div><div id="sb">${skel(6)}</div>`;
  const sb=$('sb');
  guard(t,sb,async()=>{const subs=await mySubs();if(!alive(t))return;
    if(!subs.length){sb.innerHTML=empty('Chưa đăng ký kênh nào','Bấm “Đăng ký” trên trang kênh hoặc khi xem video.');return}
    $('sc').innerHTML=`<button class="chip on" data-all>Tất cả</button>`+subs.map(s=>`<a class="chip" href="#channel/${esc(s.id)}">${s.img?`<img src="${esc(s.img)}" alt="">`:''}${esc(s.name)}</a>`).join('');
    $('sc').querySelector('[data-all]').onclick=()=>{V.querySelector('#allch')?.scrollIntoView({behavior:'smooth'})};
    let feed=cache.get('my_feed',20*6e4);
    if(!feed){const lists=await Promise.all(subs.slice(0,25).map(s=>api(`playlistItems?part=snippet,contentDetails&maxResults=6&playlistId=${uploadsOf(s.id)}`).then(r=>r.map(it=>fromSnip(it,it.contentDetails.videoId))).catch(()=>[])));
      feed=cache.set('my_feed',(await details(lists.flat())).sort((a,b)=>new Date(b.pub)-new Date(a.pub)).slice(0,60))}
    if(!alive(t))return;
    const day=d=>{const k=Math.floor((Date.now()-new Date(d))/864e5);return k<1?'Hôm nay':k<2?'Hôm qua':k<7?'Tuần này':k<31?'Tháng này':'Cũ hơn'};
    let html='',last='';const groups={};for(const v of feed){const g=day(v.pub);(groups[g]=groups[g]||[]).push(v)}
    for(const g of Object.keys(groups))html+=`<h2 class="sec">${g}</h2>${grid(groups[g])}`;
    html+=`<h2 class="sec" id="allch">Tất cả kênh <small>${subs.length}</small></h2>`+subs.map(s=>chCard({id:s.id,name:s.name,img:s.img})).join('');
    sb.innerHTML=html;restoreScroll()})}

/* ---------- LIBRARY / HISTORY / LATER / LIKED ---------- */
async function myPlaylists(force){const c=!force&&cache.get('my_pls',10*6e4);if(c)return c;
  const r=await api('playlists?part=snippet,contentDetails,status&mine=true&maxResults=50',{auth:1});return cache.set('my_pls',r.map(plFrom))}
async function viewLibrary(){const t=fresh();
  const h=S.hist.filter(x=>!x.short);
  V.innerHTML=`<div class="who" style="margin-top:16px">${avatar(S.user?.name||'Bạn',null,S.user?.img)}<div style="flex:1"><b style="font-size:20px">${esc(loggedIn()?S.user?.name||'Tài khoản Google':'Chưa đăng nhập')}</b><p style="margin:0;color:var(--dim);font-size:13px">${loggedIn()?'Đã đăng nhập Google':'Đăng nhập để dùng đầy đủ tính năng'}</p></div><a class="btn" href="#settings">${ic('set')}Cài đặt</a></div>${loggedIn()?'':'<button class="btn pri" data-login style="margin-bottom:6px">Đăng nhập Google</button>'}
  <a class="btn" href="#stats" style="margin-top:4px">${ic('timer')}Thời gian xem hôm nay: ${Math.round((S.stats[dayKey()]?.s||0)/60)} phút</a>
  <h2 class="sec">Lịch sử <a class="more" href="#history">Xem tất cả</a></h2>${h.length?hscroll(h.slice(0,12)):'<p style="color:var(--dim)">Chưa xem video nào.</p>'}
  <h2 class="sec">Xem sau <small>${S.later.length} video</small><a class="more" href="#later">Xem tất cả</a></h2>${S.later.length?hscroll(S.later.slice(0,12)):'<p style="color:var(--dim)">Bấm “Lưu” khi xem video để thêm vào đây.</p>'}
  <h2 class="sec">Video đã thích <a class="more" href="#liked">Xem tất cả</a></h2><div id="lk">${loggedIn()?'<p style="color:var(--dim)">Đang tải…</p>':'<p style="color:var(--dim)">Đăng nhập Google để xem video bạn đã thích.</p>'}</div>
  <h2 class="sec">Danh sách phát ${loggedIn()?'<button class="btn" id="newpl" style="margin-left:auto">+ Tạo mới</button>':''}</h2><div id="pls">${loggedIn()?skel(3):needLogin('Danh sách phát của bạn')}</div>`;
  if(!loggedIn())return;
  $('newpl').onclick=()=>newPlaylistDialog(()=>viewLibrary());
  guard(t,$('lk'),async()=>{const r=await liked();if(alive(t))$('lk').innerHTML=r.length?hscroll(r.slice(0,12)):'<p style="color:var(--dim)">Chưa thích video nào.</p>'});
  guard(t,$('pls'),async()=>{const r=await myPlaylists();if(alive(t)){$('pls').innerHTML=r.length?`<div class="grid">${r.map(plCard).join('')}</div>`:'<p style="color:var(--dim)">Chưa có danh sách phát nào.</p>';restoreScroll()}})}
async function liked(){const c=cache.get('my_liked',10*6e4);if(c)return c;
  return cache.set('my_liked',await details((await api('videos?part=snippet&myRating=like&maxResults=50',{auth:1})).map(i=>fromSnip(i,i.id)),true))}
async function viewLiked(){const t=fresh();if(!loggedIn()){V.innerHTML=needLogin('Video đã thích');return}
  V.innerHTML=`<h2 class="sec">Video đã thích</h2><div id="lb">${skel(6)}</div>`;
  guard(t,$('lb'),async()=>{const r=await liked();if(alive(t)){$('lb').innerHTML=r.length?grid(r):empty('Chưa thích video nào','');restoreScroll()}})}
function viewLater(){fresh();V.innerHTML=`<h2 class="sec">Xem sau <small>${S.later.length} video</small>${S.later.length?`<a class="more" href="#watch/${esc(S.later[0].id)}?list=LATER">Phát tất cả</a>`:''}</h2>`+(S.later.length?grid(S.later,'LATER'):empty('Chưa có video nào','Bấm “Lưu” khi đang xem để thêm vào đây.'));restoreScroll()}
function viewHistory(f=''){fresh();
  const fl=f?S.hist.filter(h=>((h.title||'')+' '+(h.ch||'')).toLowerCase().includes(f.toLowerCase())):S.hist;
  const dayOf=t=>{const d=new Date(t),n=new Date();const k=Math.round((new Date(n.toDateString())-new Date(d.toDateString()))/864e5);return k===0?'Hôm nay':k===1?'Hôm qua':k<7?d.toLocaleDateString('vi-VN',{weekday:'long'}):d.toLocaleDateString('vi-VN',{day:'numeric',month:'long',year:'numeric'})};
  let last='',rows='';for(const h of fl.slice(0,300)){const d=dayOf(h.t);if(d!==last){rows+=`<div class="day">${d}</div>`;last=d}
    const p=h.dur?Math.min(100,h.pos/h.dur*100):0;const lnk=h.short?`#shorts/${esc(h.id)}`:`#watch/${esc(h.id)}`;
    rows+=`<div class="hrow"><a class="th" href="${lnk}">${timg(h,1)}${h.dur?`<span class="dur">${h.short?'Shorts':fmtDur(h.dur)}</span>`:''}${p>2&&!h.short?`<span class="prog"><i style="width:${p}%"></i></span>`:''}</a>
    <div><a href="${lnk}"><h3>${esc(h.title||'Video')}</h3></a><p>${esc(h.ch||'')}</p><p>${new Date(h.t).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})}${h.n>1?` • đã xem ${h.n} lần`:''}${h.pos>15&&p<90&&!h.short?` • dừng ở ${fmtDur(h.pos)}`:''}</p></div>
    <button class="ib" data-del="${esc(h.id)}" aria-label="Xoá khỏi lịch sử">${ic('x')}</button></div>`}
  V.innerHTML=`<h2 class="sec">Lịch sử xem <small>${S.hist.length} video</small></h2>
  <div class="tools"><input id="hf" type="search" placeholder="Tìm trong lịch sử" value="${esc(f)}"><button class="btn" id="hp">${S.pause?'Tiếp tục lưu':'Tạm dừng lưu'}</button><button class="btn" id="hc">Xoá tất cả</button></div>
  ${S.pause?'<p style="color:var(--acc2);font-size:13px">Đang tạm dừng lưu lịch sử.</p>':''}
  <div id="hl">${fl.length?rows:empty(f?'Không có kết quả':'Chưa có lịch sử',f?'Thử từ khác.':'Video bạn xem sẽ được lưu ở đây, kể cả vị trí đang xem dở.')}</div>`;
  $('hf').oninput=e=>{const v=e.target.value;clearTimeout(viewHistory.t);viewHistory.t=setTimeout(()=>{viewHistory(v);const i=$('hf');i.focus();i.setSelectionRange(v.length,v.length)},250)};
  $('hp').onclick=()=>{S.pause=!S.pause;save('mt_pausehist',S.pause);viewHistory(f)};
  $('hc').onclick=e=>{if(e.target.dataset.sure){S.hist=[];save('mt_hist2',S.hist);toast('Đã xoá lịch sử');viewHistory()}else{e.target.dataset.sure=1;e.target.textContent='Bấm lần nữa để xoá';setTimeout(()=>{if(e.target.isConnected){delete e.target.dataset.sure;e.target.textContent='Xoá tất cả'}},3000)}};
  $('hl').onclick=e=>{const d=e.target.closest('[data-del]');if(d){S.hist=S.hist.filter(h=>h.id!==d.dataset.del);save('mt_hist2',S.hist);d.closest('.hrow').remove();toast('Đã xoá khỏi lịch sử')}};
  restoreScroll()}

/* ---------- CHANNEL ---------- */
async function chanInfo(id){const c=cache.get('ci_'+id,6*36e5);if(c)return c;
  const[x]=await api(`channels?part=snippet,statistics,brandingSettings&id=${id}`);if(!x)throw new Error('Không tìm thấy kênh');
  return cache.set('ci_'+id,{id,name:x.snippet.title,handle:x.snippet.customUrl,img:x.snippet.thumbnails?.medium?.url,desc:x.snippet.description,
    subs:x.statistics.hiddenSubscriberCount?null:x.statistics.subscriberCount,videos:x.statistics.videoCount,viewsT:x.statistics.viewCount,
    banner:x.brandingSettings?.image?.bannerExternalUrl,pub:x.snippet.publishedAt,country:x.snippet.country})}
async function viewChannel(id){const t=fresh();if(!canApi()){V.innerHTML=needApi();return}
  V.innerHTML=skel(3);
  guard(t,V,async()=>{const c=await chanInfo(id);if(!alive(t))return;
    V.innerHTML=`<div class="chead">${c.banner?`<div class="banner" style="background-image:url('${esc(c.banner)}=w1600-fcrop64=1,00005a57ffffa5a8-k-c0xffffffff-no-nd-rj')"></div>`:''}
      <div class="cinfo">${avatar(c.name,c.id,c.img)}<div style="flex:1"><h1>${esc(c.name)}</h1><p>${[c.handle,c.subs!=null?num(c.subs)+' người đăng ký':'',num(c.videos)+' video'].filter(Boolean).map(esc).join(' • ')}</p></div>
      <button class="subbtn" id="sub" data-ch="${esc(id)}">Đăng ký</button></div></div>
      <div class="tabs" id="ctabs"><button data-t="v" class="on">Video</button><button data-t="s">Shorts</button><button data-t="p">Danh sách phát</button><button data-t="a">Giới thiệu</button></div><div id="cb">${skel(6)}</div>`;
    subButton($('sub'),id,c.name);
    const cb=$('cb');let data=null;
    const show=async k=>{document.querySelectorAll('#ctabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===k));
      if(k==='a'){cb.innerHTML=`<div class="card2"><p style="white-space:pre-wrap;color:var(--ink)">${linkify(c.desc||'Chưa có mô tả.')}</p><p>${[c.country?'Quốc gia: '+c.country:'','Tham gia '+new Date(c.pub).toLocaleDateString('vi-VN'),num(c.viewsT)+' lượt xem'].filter(Boolean).join(' • ')}</p></div>`;return}
      if(k==='p'){cb.innerHTML=skel(3);return guard(t,cb,async()=>{const r=await api(`playlists?part=snippet,contentDetails&channelId=${id}&maxResults=50`);if(alive(t))cb.innerHTML=r.length?`<div class="grid">${r.map(plFrom).map(plCard).join('')}</div>`:empty('Không có danh sách phát','')})}
      cb.innerHTML=skel(6);
      guard(t,cb,async()=>{if(!data)data=await chanVideos(id);if(!alive(t))return;
        const arr=k==='s'?data.shorts:data.items;
        cb.innerHTML=(k==='s'?(arr.length?grid(arr).replaceAll('href="#watch/','href="#shorts/'):empty('Không có Shorts gần đây','')):(arr.length?grid(arr):empty('Không có video','')))+(data.next?`<div style="text-align:center;margin:24px"><button class="btn" id="cmore">Tải thêm</button></div>`:'');
        $('cmore')&&($('cmore').onclick=async e=>{e.target.disabled=true;try{const n=await chanVideos(id,data.next);data={items:[...data.items,...n.items],shorts:[...data.shorts,...n.shorts],next:n.next};show(k)}catch(er){toast(errMsg(er));e.target.disabled=false}})})};
    $('ctabs').onclick=e=>{const b=e.target.closest('button');if(b)show(b.dataset.t)};show('v')})}
async function subButton(b,chId,name){if(!b)return;
  const set=on=>{b.classList.toggle('on',!!on);b.textContent=on?'Đã đăng ký':'Đăng ký';b.dataset.sub=on||''};
  if(loggedIn()){try{const[s]=await api(`subscriptions?part=id&mine=true&forChannelId=${chId}`,{auth:1});set(s?.id)}catch{}}
  b.onclick=async()=>{if(!loggedIn())return login();b.disabled=true;
    try{if(b.dataset.sub){await api(`subscriptions?id=${b.dataset.sub}`,{method:'DELETE',auth:1});set('');toast('Đã huỷ đăng ký '+name)}
      else{const r=await api('subscriptions?part=snippet',{method:'POST',auth:1,raw:true,body:{snippet:{resourceId:{kind:'youtube#channel',channelId:chId}}}});set(r.id);toast('Đã đăng ký '+name)}
      try{localStorage.removeItem('mt_c_my_subs');localStorage.removeItem('mt_c_my_feed')}catch{}}catch(e){toast(errMsg(e))}b.disabled=false}}

/* ---------- PLAYLIST ---------- */
async function plItems(id,force){
  if(id==='LATER')return{title:'Xem sau',items:S.later,mine:true};
  const c=!force&&cache.get('pl_'+id,15*6e4);if(c)return c;
  const[p]=await api(`playlists?part=snippet,contentDetails,status&id=${id}`);if(!p)throw new Error('Không tìm thấy danh sách phát');
  const items=[];let pt='';
  for(let i=0;i<4;i++){const j=await api(`playlistItems?part=snippet,contentDetails&maxResults=50&playlistId=${id}${pt?'&pageToken='+pt:''}`,{raw:true});
    for(const it of j.items||[])if(it.snippet.title!=='Private video'&&it.snippet.title!=='Deleted video')items.push({...fromSnip(it,it.contentDetails.videoId),itemId:it.id});if(!(pt=j.nextPageToken))break}
  const det=await details(items,true);det.forEach(v=>v.itemId=items.find(i=>i.id===v.id)?.itemId);
  return cache.set('pl_'+id,{title:p.snippet.title,desc:p.snippet.description,ch:p.snippet.channelTitle,chId:p.snippet.channelId,count:p.contentDetails.itemCount,
    priv:plFrom(p).priv,img:p.snippet.thumbnails?.high?.url,items:det,mine:!!S.user?.chId&&p.snippet.channelId===S.user.chId})}
async function viewPlaylist(id){const t=fresh();if(!canApi()){V.innerHTML=needApi();return}
  V.innerHTML=skel(3);
  guard(t,V,async()=>{const p=await plItems(id);if(!alive(t))return;
    V.innerHTML=`<div class="plhead"><div class="plinfo">${p.img?`<div class="th"><img src="${esc(p.img)}" alt=""></div>`:''}<h1>${esc(p.title)}</h1><p>${[p.ch,p.priv,p.items.length+' video'].filter(Boolean).map(esc).join(' • ')}</p>
      ${p.items.length?`<div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn pri" href="${href(p.items[0],id)}">${ic('play')}Phát tất cả</a><button class="btn" id="shuf">Trộn bài</button></div>`:''}
      ${p.desc?`<p style="margin-top:12px;white-space:pre-wrap">${linkify(p.desc)}</p>`:''}</div>
      <div id="pli">${p.items.map((v,i)=>`<div style="display:flex;gap:8px;align-items:center"><span style="width:22px;color:var(--dim);font-size:13px;text-align:center;flex:none">${i+1}</span><div style="flex:1">${row(v,id)}</div>${p.mine&&v.itemId?`<button class="ib" data-rm="${esc(v.itemId)}" aria-label="Xoá khỏi danh sách">${ic('x')}</button>`:''}</div>`).join('')||empty('Danh sách trống','')}</div></div>`;
    $('shuf')&&($('shuf').onclick=()=>{const r=p.items[Math.random()*p.items.length|0];location.hash=href(r,id)+'&shuffle=1'});
    $('pli').onclick=async e=>{const b=e.target.closest('[data-rm]');if(!b)return;try{await api(`playlistItems?id=${b.dataset.rm}`,{method:'DELETE',auth:1});b.parentElement.remove();localStorage.removeItem('mt_c_pl_'+id);toast('Đã xoá khỏi danh sách')}catch(er){toast(errMsg(er))}};
    restoreScroll()})}

/* ---------- dialogs ---------- */
let dlgClose=null;
function dialog(html,onMount){if(dlgClose)dlgClose(true);
  const d=$('dlg');d.innerHTML=`<div class="dlg"><div role="dialog" aria-modal="true">${html}</div></div>`;
  const back=d.firstChild,sheet=back.firstChild;let closed=false;
  // Back button closes the sheet instead of leaving the page
  try{history.pushState({dlg:1},'')}catch{}
  const close=fromPop=>{if(closed)return;closed=true;dlgClose=null;removeEventListener('keydown',esc_);
    sheet.style.transition='transform .2s';sheet.style.transform='translateY(110%)';back.style.transition='opacity .2s';back.style.opacity='0';
    setTimeout(()=>{if(d.firstChild===back)d.innerHTML=''},200);
    if(fromPop!==true&&history.state&&history.state.dlg){ignorePop=true;history.back()}};
  dlgClose=close;
  const esc_=e=>{if(e.key==='Escape')close()};addEventListener('keydown',esc_);
  back.addEventListener('click',e=>{if(e.target===back||e.target.closest('[data-close]'))close()});
  // swipe the sheet down to close it
  let y0=null;
  sheet.addEventListener('touchstart',e=>{y0=sheet.scrollTop<=0?e.touches[0].clientY:null},{passive:true});
  sheet.addEventListener('touchmove',e=>{if(y0==null)return;const dy=e.touches[0].clientY-y0;if(dy>0){sheet.style.transition='none';sheet.style.transform=`translateY(${dy}px)`}},{passive:true});
  sheet.addEventListener('touchend',e=>{if(y0==null)return;const dy=e.changedTouches[0].clientY-y0;y0=null;if(dy>80)close();else{sheet.style.transition='transform .2s';sheet.style.transform=''}});
  onMount&&onMount(back,close);return close}
let ignorePop=false;
addEventListener('popstate',()=>{if(ignorePop){ignorePop=false;return}if(dlgClose)dlgClose(true)});
async function saveDialog(v){
  const inLater=S.later.some(x=>x.id===v.id);
  dialog(`<h3>Lưu video vào…</h3><label><input type="checkbox" data-pl="LATER" ${inLater?'checked':''}> Xem sau</label><div id="dpl">${loggedIn()?'<p style="color:var(--dim)">Đang tải danh sách phát…</p>':'<p style="color:var(--dim);font-size:13px">Đăng nhập Google để lưu vào danh sách phát YouTube của bạn.</p>'}</div>
    <div class="f">${loggedIn()?'<button class="btn" id="dnew">+ Danh sách mới</button>':''}<button class="btn pri" data-close>Xong</button></div>`,async(root,close)=>{
    root.addEventListener('change',async e=>{const c=e.target.closest('[data-pl]');if(!c)return;const pl=c.dataset.pl;
      if(pl==='LATER'){await laterSet(v,c.checked);toast(c.checked?'Đã lưu vào Xem sau':'Đã bỏ khỏi Xem sau');return}
      c.disabled=true;try{if(c.checked){await api('playlistItems?part=snippet',{method:'POST',auth:1,body:{snippet:{playlistId:pl,resourceId:{kind:'youtube#video',videoId:v.id}}}});toast('Đã thêm vào danh sách')}
        else{const[it]=await api(`playlistItems?part=id&playlistId=${pl}&videoId=${v.id}`,{auth:1});if(it)await api(`playlistItems?id=${it.id}`,{method:'DELETE',auth:1});toast('Đã xoá khỏi danh sách')}
        localStorage.removeItem('mt_c_pl_'+pl);localStorage.removeItem('mt_c_my_pls')}catch(er){toast(errMsg(er));c.checked=!c.checked}c.disabled=false});
    if(!loggedIn())return;
    $('dnew').onclick=()=>{close();newPlaylistDialog(()=>saveDialog(v))};
    try{const pls=await myPlaylists();
      const has=await Promise.all(pls.map(p=>api(`playlistItems?part=id&playlistId=${p.id}&videoId=${v.id}`,{auth:1}).then(r=>r.length>0).catch(()=>false)));
      $('dpl')&&($('dpl').innerHTML=pls.map((p,i)=>`<label><input type="checkbox" data-pl="${esc(p.id)}" ${has[i]?'checked':''}> ${esc(p.title)} <small style="color:var(--dim)">${esc(p.priv)}</small></label>`).join(''))}
    catch(er){$('dpl')&&($('dpl').innerHTML=`<p style="color:var(--dim)">${esc(errMsg(er))}</p>`)}})}
function newPlaylistDialog(after){dialog(`<h3>Danh sách phát mới</h3><input type="text" id="npt" placeholder="Tên danh sách" maxlength="150">
  <label style="justify-content:space-between">Chế độ<select class="chip" id="npp"><option value="private">Riêng tư</option><option value="unlisted">Không công khai</option><option value="public">Công khai</option></select></label>
  <div class="f"><button class="btn" data-close>Huỷ</button><button class="btn pri" id="npc">Tạo</button></div>`,(root,close)=>{$('npt').focus();
  $('npc').onclick=async()=>{const title=$('npt').value.trim();if(!title)return $('npt').focus();$('npc').disabled=true;
    try{await api('playlists?part=snippet,status',{method:'POST',auth:1,body:{snippet:{title},status:{privacyStatus:$('npp').value}}});localStorage.removeItem('mt_c_my_pls');toast('Đã tạo danh sách');close();after&&after()}
    catch(e){toast(errMsg(e));$('npc').disabled=false}}})}
async function share(id,short){const u=short?'https://youtube.com/shorts/'+id:'https://youtu.be/'+id;
  try{await navigator.clipboard.writeText(u);toast('Đã copy link: '+u)}catch{toast(u)}}

/* ---------- description, chapters ---------- */
const tsToSec=s=>s.split(':').reduce((a,b)=>a*60+(+b),0);
function linkify(text){return esc(text).replace(/(https?:\/\/[^\s<]+)/g,'<a href="$1" target="_blank" rel="noopener">$1</a>')
  .replace(/(^|[\s(])((?:\d{1,2}:)?\d{1,2}:\d{2})(?=[\s).,]|$)/gm,(m,p,ts)=>`${p}<a href="#" data-seek="${tsToSec(ts)}">${ts}</a>`)
  .replace(/(^|\s)#([\p{L}\p{N}_]+)/gu,(m,p,h)=>`${p}<a href="#search/${encodeURIComponent('#'+h)}">#${h}</a>`)}
function chapters(desc){const out=[];for(const l of (desc||'').split('\n')){const m=l.match(/^\s*[-–•▶]?\s*((?:\d{1,2}:)?\d{1,2}:\d{2})\s*[-–:|]?\s*(.+)$/);if(m)out.push({t:tsToSec(m[1]),ts:m[1],title:m[2].trim()})}
  return out.length>=3&&out[0].t===0?out:[]}

/* ---------- persistent player (full ⇄ mini) ---------- */
let ytReady=null;
function loadYT(){if(ytReady)return ytReady;ytReady=new Promise(res=>{window.onYouTubeIframeAPIReady=res;const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';document.head.appendChild(s)});return ytReady}
const P={yt:null,id:null,v:null,list:null,next:[],mode:'none',tick:null,state:-1,
  async play(v,start=0,list=null){this.v=v;this.list=list;
    if(this.id===v.id)return;this.id=v.id;
    await loadYT();
    if(!this.yt){this.yt=new YT.Player('yt',{videoId:v.id,host:'https://www.youtube-nocookie.com',playerVars:{autoplay:1,playsinline:1,rel:0,start,origin:location.origin,controls:COARSE?0:1,fs:COARSE?0:1,iv_load_policy:3},
      events:{onReady:e=>{try{e.target.playVideo()}catch{}},onStateChange:e=>this.onState(e.data)}});this.el=null}
    else this.yt.loadVideoById({videoId:v.id,startSeconds:start});
    O.cc='';O.loop=false;window.mtLoopUI&&mtLoopUI();this.liveGap=null;this.liveGapAt=Date.now()+4000},
  savePos(){try{if(this.yt&&this.id){const d=Math.floor(this.yt.getDuration()),c=Math.floor(this.yt.getCurrentTime());if(d)histUpd(this.id,{pos:c,dur:d})}}catch{}},
  onState(st){this.state=st;try{app&&app.setPlaying(st===1)}catch{}
    $('mpp').innerHTML=ic(st===1?'pause':'play');$('c_play').innerHTML=ic(st===1?'pause':'play');if(st===2||st===0)window.mtCtl&&mtCtl(true);else if(st===1)window.mtCtl&&mtCtl($('ctl').classList.contains('show'));clearInterval(this.tick);
    if(st===1){stopShort();applyPrefs();const d=this.yt.getVideoData?.();if(d&&this.v&&(!this.v.title||!this.v.ch)){this.v.title=this.v.title||d.title;this.v.ch=this.v.ch||d.author;histUpd(this.id,{title:this.v.title,ch:this.v.ch});fillWatchMeta();this.mini()}
      this.tick=setInterval(()=>this.savePos(),5000)}
    if(st===2)this.savePos();
    if(st===0){try{const d=Math.floor(this.yt.getDuration());histUpd(this.id,{pos:d,dur:d})}catch{}
      if(O.loop){try{this.yt.seekTo(0,true);this.yt.playVideo()}catch{}return}
      if(O.sleepEnd){O.sleepEnd=false;toast('Hẹn giờ: đã dừng sau video này');return}
      const q=S.queue.length?takeQueue():null;const n=q||(S.auto?this.next[0]:null);
      if(n){if(this.mode==='full')goWatch(href(n,q?null:this.list));else{histAdd(n);this.play(n,0,q?null:this.list);if(!q)this.next=this.next.slice(1);this.mini()}}}},
  pause(){try{this.yt&&this.yt.pauseVideo()}catch{}},
  toggle(){try{this.state===1?this.yt.pauseVideo():this.yt.playVideo()}catch{}},
  close(){FS.exit();this.savePos();try{this.yt.stopVideo()}catch{}this.id=null;this.v=null;this.setMode('none');try{app&&app.setPlaying(false)}catch{}},
  setMode(m){this.mode=m;const b=$('pbox');b.hidden=m==='none';b.className='pbox '+(m==='none'?'':m);$('ctl').classList.remove('show');document.body.classList.toggle('hasmini',m==='mini');
    if(m!=='full'){b.style.cssText='';rect(0,0,0,0)}this.layout()},
  mini(){$('mtitle').textContent=this.v?.title||'Video';$('mch').textContent=this.v?.ch||''},
  layout(){if(this.mode!=='full'||document.body.classList.contains('fs'))return;const ph=$('ph');if(!ph){this.setMode(this.id?'mini':'none');return}
    const r=ph.getBoundingClientRect();const b=$('pbox');const top=Math.max(r.top,document.body.classList.contains('watching')&&innerWidth<900?0:60);
    b.style.cssText=`left:${r.left}px;width:${r.width}px;height:${r.height}px;top:${top}px`;rect(r.left,top,r.width,r.height)}};
function rect(l,t,w,h){try{app&&app.setVideoRect&&app.setVideoRect(l,t,w,h)}catch{}}
addEventListener('scroll',()=>P.mode==='full'&&P.layout(),{passive:true});
addEventListener('resize',()=>{P.layout();if(!document.body.classList.contains('pip'))requestAnimationFrame(()=>P.layout())});
$('mpp').onclick=()=>P.toggle();
$('mx').onclick=()=>P.close();
$('mexp').onclick=()=>{if(P.v&&P.mode==='mini')location.hash=href(P.v,P.list)};
window.mtPause=()=>{P.pause();try{shortP?.p.pauseVideo()}catch{}};

/* ---------- swipe down on the video = mini player (detected by the Android app, so YouTube's own buttons stay usable) ---------- */
{
  const box=$('pbox');
  // follow the finger; on release decide by where it is AND which way it was moving
  let trail=[],maxD=0;
  window.mtDrag=dy=>{if(P.mode!=='full')return;const now=performance.now();trail.push([now,dy]);trail=trail.filter(x=>now-x[0]<120);
    const d=Math.max(0,dy);maxD=Math.max(maxD,d);box.classList.remove('snap');box.style.transformOrigin='bottom right';
    box.style.transform=`translateY(${d}px) scale(${1-Math.min(d,500)/1400})`;V.style.opacity=String(1-Math.min(d,300)/450)};
  window.mtDragEnd=dy=>{if(P.mode!=='full'){trail=[];maxD=0;return}
    const now=performance.now();const pts=trail.filter(x=>now-x[0]<150);
    const v=pts.length>1?(pts[pts.length-1][1]-pts[0][1])/Math.max(16,pts[pts.length-1][0]-pts[0][0]):0; // px per ms, + = down
    const goingUp=v<-0.15,flingDown=v>0.6&&dy>40;
    trail=[];maxD=0;box.classList.add('snap');V.style.opacity='';box.style.transform='';
    if((dy>110&&!goingUp)||flingDown){box.classList.remove('snap');minimize()}};
  // mini player swipes
  const m=box.querySelector('.pmini');let mx,my;
  m.addEventListener('pointerdown',e=>{mx=e.clientX;my=e.clientY});
  m.addEventListener('pointermove',e=>{if(mx==null||P.mode!=='mini')return;const dx=e.clientX-mx;if(Math.abs(dx)>10){box.style.transform=`translateX(${dx}px)`;box.style.opacity=String(1-Math.min(Math.abs(dx),250)/300)}});
  m.addEventListener('pointerup',e=>{if(mx==null)return;const dx=e.clientX-mx,dy=e.clientY-my;mx=null;box.style.transform='';box.style.opacity='';
    if(Math.abs(dx)>110&&Math.abs(dx)>Math.abs(dy)){P.close()}else if(dy<-40&&P.v){location.hash=href(P.v,P.list)}});
  m.addEventListener('pointercancel',()=>{mx=null;box.style.transform='';box.style.opacity=''});
  m.style.touchAction='pan-y';
}

/* ---------- options sheet: speed, captions, lock, loop, sleep timer ---------- */
const O={loop:false,cc:'',sleepT:null,sleepAt:0,sleepEnd:false};
function optionsSheet(page='main'){
  const yt=P.yt;let rate=1;try{rate=yt.getPlaybackRate()}catch{}
  const row=(act,icon,label,val='',sub='')=>`<button class="opt" data-a="${act}">${ic(icon)}<span>${label}${sub?`<small>${sub}</small>`:''}</span><span class="v">${val}${ic('right')}</span></button>`;
  const left=O.sleepAt?Math.max(1,Math.round((O.sleepAt-Date.now())/6e4))+' phút':O.sleepEnd?'Hết video này':'Tắt';
  const pages={
    main:()=>`<div class="grab"></div>`
      +row('save','add','Lưu vào danh sách phát',S.later.some(x=>x.id===P.id)?'Đã lưu':'')
      +row('quality','quality','Chất lượng','Tự động',COARSE?'YouTube tự chọn theo mạng':'Chọn trong nút ⚙ của trình phát')
      +row('speed','speed','Tốc độ phát',rate+'x')
      +row('cc','cc','Phụ đề',O.cc||'Tắt')
      +row('lock','lock','Khoá màn hình','')
      +row('loop','loop','Lặp lại video',O.loop?'Bật':'Tắt')
      +row('sleep','timer','Hẹn giờ tắt',left),
    speed:()=>{let rates=[0.25,0.5,0.75,1,1.25,1.5,1.75,2];try{const r=yt.getAvailablePlaybackRates();if(r?.length)rates=r}catch{}
      return `<h3>Tốc độ phát</h3>`+rates.map(r=>`<button class="opt${r===rate?' sel':''}" data-rate="${r}">${r===rate?ic('check'):'<svg></svg>'}<span>${r===1?'Bình thường':r+'x'}</span></button>`).join('')},
    sleep:()=>`<h3>Hẹn giờ tắt</h3>`+[[0,'Tắt'],[15,'15 phút'],[30,'30 phút'],[45,'45 phút'],[60,'1 giờ'],[-1,'Hết video này']].map(([m,l])=>`<button class="opt" data-sleep="${m}">${ic('timer')}<span>${l}</span></button>`).join('')};
  if(page==='cc')return ccSheet();
  const close=dialog(pages[page](),root=>{root.addEventListener('click',async e=>{
    const a=e.target.closest('[data-a]'),r=e.target.closest('[data-rate]'),sl=e.target.closest('[data-sleep]');
    if(a){const k=a.dataset.a;close();await sleep(220);
      if(k==='quality')toast(COARSE?'Chất lượng do YouTube tự chọn theo tốc độ mạng':'Chỉnh chất lượng trong nút ⚙ của trình phát');
      else if(k==='lock')lockScreen();
      else if(k==='save')saveDialog(P.v||{id:P.id});
      else if(k==='loop'){O.loop=!O.loop;window.mtLoopUI&&mtLoopUI();toast(O.loop?'Đã bật lặp lại video':'Đã tắt lặp lại')}
      else optionsSheet(k)}
    if(r){try{yt.setPlaybackRate(+r.dataset.rate)}catch{}PR.rate=+r.dataset.rate;savePR();close();toast('Tốc độ '+(+r.dataset.rate===1?'bình thường':r.dataset.rate+'x'))}
    if(sl){const m=+sl.dataset.sleep;clearTimeout(O.sleepT);O.sleepAt=0;O.sleepEnd=false;
      if(m>0){O.sleepAt=Date.now()+m*6e4;O.sleepT=setTimeout(()=>{P.pause();O.sleepAt=0;toast('Hẹn giờ: đã dừng video')},m*6e4)}
      else if(m<0)O.sleepEnd=true;
      close();toast(m===0?'Đã tắt hẹn giờ':m<0?'Sẽ dừng khi hết video này':'Sẽ dừng sau '+sl.textContent.trim())}})})}
async function ccSheet(){const yt=P.yt;let list=[];
  try{yt.loadModule('captions');for(let i=0;i<10&&!(list=yt.getOption('captions','tracklist')||[]).length;i++)await sleep(250)}catch{}
  if(!list.length){if(!O.cc)try{yt.unloadModule('captions')}catch{}return toast('Video này không có phụ đề')}
  if(!O.cc)try{yt.unloadModule('captions')}catch{}
  const close=dialog(`<h3>Phụ đề</h3><button class="opt${!O.cc?' sel':''}" data-l="">${!O.cc?ic('check'):'<svg></svg>'}<span>Tắt</span></button>`
    +list.map(t=>{const n=t.displayName||t.languageName||t.languageCode;return `<button class="opt${O.cc===n?' sel':''}" data-l="${esc(t.languageCode)}" data-n="${esc(n)}">${O.cc===n?ic('check'):'<svg></svg>'}<span>${esc(n)}</span></button>`}).join(''),
    root=>{root.addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(!b)return;
      try{if(!b.dataset.l){yt.unloadModule('captions');O.cc=''}else{yt.loadModule('captions');yt.setOption('captions','track',{languageCode:b.dataset.l});O.cc=b.dataset.n}}catch{}PR.cc=b.dataset.l||'';savePR();
      close();toast(O.cc?'Phụ đề: '+O.cc:'Đã tắt phụ đề')})})}
function lockScreen(){const d=document.createElement('div');d.className='lock';
  d.innerHTML=`<button>${ic('lock')}Giữ để mở khoá</button>`;document.body.appendChild(d);rect(0,0,0,0);toast('Đã khoá màn hình. Giữ nút để mở khoá');
  let t=null;const b=d.firstChild;
  b.onpointerdown=()=>{t=setTimeout(()=>{d.remove();P.layout();toast('Đã mở khoá')},800)};
  for(const ev of['pointerup','pointerleave','pointercancel'])b.addEventListener(ev,()=>clearTimeout(t))}

/* ---------- MyTube's own controls on phones ---------- */
const FS={on:false,
  enter(){if(this.on||!P.id)return;this.on=true;document.body.classList.add('fs');$('c_fs').innerHTML=ic('fsx');rect(0,0,0,0);
    if(app&&app.setFullscreen){try{app.setFullscreen(true)}catch{}}else{document.documentElement.requestFullscreen?.().then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})}},
  exit(){if(!this.on)return;this.on=false;document.body.classList.remove('fs');$('c_fs').innerHTML=ic('fs');
    if(app&&app.setFullscreen){try{app.setFullscreen(false)}catch{}}else{try{screen.orientation?.unlock?.()}catch{}document.fullscreenElement&&document.exitFullscreen().catch(()=>{})}
    setTimeout(()=>P.layout(),300)}};
window.mtExitFs=()=>{if(FS.on){FS.exit();return true}return false};
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&FS.on&&!(app&&app.setFullscreen))FS.exit()});
{
  const c=$('ctl');let hideT=null,lastTap=0,tapT=null,seeking=false;
  $('c_cc').innerHTML=ic('cc');$('c_set').innerHTML=ic('set');$('c_fs').innerHTML=ic('fs');$('c_loop').innerHTML=ic('loop');$('c_play').innerHTML=ic('pause');
  const show=on=>{c.classList.toggle('show',on);$('pbox').classList.toggle('cshow',on);clearTimeout(hideT);if(on&&P.state===1)hideT=setTimeout(()=>c.classList.remove('show'),3000)};
  window.mtCtl=show;
  const isLive=()=>{try{return !!(P.v?.live||P.yt.getVideoData?.().isLive)}catch{return false}};
  const tick=()=>{try{const d=P.yt.getDuration()||0,t=P.yt.getCurrentTime()||0,b=P.yt.getVideoLoadedFraction()||0;
    const live=isLive();$('c_live').hidden=!live;
    if(live){
      // YouTube reports live "duration" with a fixed offset; measure it once we're at the live edge, then count only extra delay
      const gap=d-t;if(P.liveGap==null&&Date.now()>=(P.liveGapAt||0)&&P.state===1)P.liveGap=gap;
      const lag=P.liveGap==null?0:Math.max(0,gap-P.liveGap);const behind=lag>30;
      $('c_live').classList.toggle('behind',behind);
      const pct=behind?Math.max(0,Math.min(100,(t+P.liveGap)/d*100)):100;$('c_prog').style.width=pct+'%';$('c_buf').style.width='100%';
      if(!seeking){$('c_seek').value=Math.round(pct*10);$('c_time').textContent=behind?'−'+fmtDur(lag):''}return}
    $('c_prog').style.width=(d?t/d*100:0)+'%';$('c_buf').style.width=b*100+'%';
    if(!seeking){$('c_seek').value=d?Math.round(t/d*1000):0;$('c_time').textContent=fmtDur(t||0.01).replace(/^0:00$/,'0:00')+' / '+fmtDur(d)}}catch{}};
  setInterval(()=>{if(P.mode==='full'||FS.on)tick()},500);
  // taps on the video area: one tap shows/hides controls, two taps on a side jump 10s
  // horizontal swipe anywhere on the video = scrub (no need to show controls first)
  let sx=null,sy=null,scrubbing=false,base=0,dur=0,target=0,scrubEl=null,justScrubbed=false;
  c.addEventListener('pointerdown',e=>{if(e.target.closest('button,input'))return;sx=e.clientX;sy=e.clientY;scrubbing=false;
    try{base=P.yt.getCurrentTime();dur=P.yt.getDuration()}catch{base=0;dur=0}});
  c.addEventListener('pointermove',e=>{if(sx==null||!dur)return;const dx=e.clientX-sx,dy=e.clientY-sy;
    if(!scrubbing){if(Math.abs(dx)>16&&Math.abs(dx)>Math.abs(dy)*1.3){scrubbing=true;seeking=true;c.classList.add('scrubbing');try{c.setPointerCapture(e.pointerId)}catch{}
        scrubEl=document.createElement('div');scrubEl.className='scrub';$('pbox').appendChild(scrubEl)}else return}
    const span=Math.min(dur,Math.max(90,dur/4));target=Math.max(0,Math.min(dur-1,base+dx/c.clientWidth*span));const d=Math.round(target-base);
    scrubEl.innerHTML=`${d>=0?'+':'−'}${fmtDur(Math.abs(d)||0.01).replace(/^0:00$/,'0:00')}<small>${fmtDur(target||0.01)} / ${fmtDur(dur)}</small>`;
    $('c_seek').value=Math.round(target/dur*1000);$('c_prog').style.width=target/dur*100+'%'});
  const endScrub=e=>{if(scrubbing){try{P.yt.seekTo(target,true)}catch{}scrubEl?.remove();scrubEl=null;c.classList.remove('scrubbing');seeking=false;justScrubbed=true;setTimeout(()=>justScrubbed=false,350)}
    sx=null;scrubbing=false};
  c.addEventListener('pointerup',endScrub);c.addEventListener('pointercancel',e=>{if(scrubbing)endScrub(e);sx=null});
  c.addEventListener('click',e=>{if(justScrubbed)return;if(!c.contains(e.target)||e.target.closest('button,input'))return;
    const now=Date.now(),r=c.getBoundingClientRect(),x=e.clientX-r.left,side=x<r.width/3?'l':x>r.width*2/3?'r':'c';
    if(now-lastTap<300&&side!=='c'){clearTimeout(tapT);lastTap=0;try{const t=P.yt.getCurrentTime();P.yt.seekTo(Math.max(0,t+(side==='l'?-10:10)),true)}catch{}
      const rp=document.createElement('div');rp.className='ripple '+side;rp.textContent=side==='l'?'« 10 giây':'10 giây »';$('pbox').appendChild(rp);setTimeout(()=>rp.remove(),700);tick();return}
    lastTap=now;clearTimeout(tapT);tapT=setTimeout(()=>show(!c.classList.contains('show')),220)});
  $('c_play').onclick=()=>{P.toggle();show(true)};
  $('c_prev').innerHTML=ic('prev');$('c_next').innerHTML=ic('next');
  $('c_next').onclick=()=>{show(true);const q=S.queue.length?takeQueue():null;const n=q||P.next[0];
    if(!n)return toast('Chưa có video tiếp theo');goWatch(href(n,q?null:P.list))};
  $('c_prev').onclick=()=>{show(true);let t=0;try{t=P.yt.getCurrentTime()}catch{}
    if(t>5||!(P.stack&&P.stack.length)){try{P.yt.seekTo(0,true);P.yt.playVideo()}catch{}return}
    const v=P.stack.pop();P.goingBack=true;goWatch(href(v,P.list))};
  window.mtSkipUI=()=>{$('c_next').classList.toggle('off',!(S.queue.length||P.next.length))};
  // jump to what's live right now
  $('c_live').onclick=()=>{try{P.yt.seekTo(P.yt.getDuration()+60,true);P.yt.playVideo()}catch{}P.liveGap=null;P.liveGapAt=Date.now()+3000;$('c_live').classList.remove('behind');$('c_prog').style.width='100%';$('c_seek').value=1000;$('c_time').textContent='';toast('Đang xem trực tiếp');show(true)};
  $('c_set').onclick=()=>{show(false);if(FS.on)FS.exit();optionsSheet()};
  $('c_cc').onclick=()=>{show(false);if(FS.on)FS.exit();optionsSheet('cc')};
  $('c_fs').onclick=()=>{FS.on?FS.exit():FS.enter();show(true)};
  $('c_loop').onclick=()=>{O.loop=!O.loop;$('c_loop').classList.toggle('on',O.loop);toast(O.loop?'Đã bật lặp lại video':'Đã tắt lặp lại');show(true)};
  window.mtLoopUI=()=>$('c_loop').classList.toggle('on',O.loop);
  const sk=$('c_seek');
  sk.addEventListener('input',()=>{seeking=true;show(true);try{const d=P.yt.getDuration();$('c_time').textContent=fmtDur(sk.value/1000*d||0.01)+' / '+fmtDur(d);$('c_prog').style.width=sk.value/10+'%'}catch{}});
  sk.addEventListener('change',()=>{try{P.yt.seekTo(sk.value/1000*P.yt.getDuration(),true)}catch{}seeking=false;show(true)});
}

/* ---------- WATCH ---------- */
function fillWatchMeta(){const v=P.v;if(!v||!$('vt'))return;
  $('vt').textContent=v.title||'Video';$('vch').textContent=v.ch||'';
  $('wsub').innerHTML=`${v.handle?`<span class="h">${esc(v.handle)}</span>`:''}<span>${v.live?(v.watching?num(v.watching)+' người đang xem':'Đang phát trực tiếp'):views(v.views)}</span><span>${ago(v.pub)}</span><b>…thêm</b>`}
async function viewWatch(arg){const t=fresh();
  const [id,qs]=arg.split('?');const params=new URLSearchParams(qs||'');const list=params.get('list');
  const v={...(S.meta[id]||S.hist.find(h=>h.id===id)||S.later.find(h=>h.id===id)||{id})};
  const h=S.hist.find(x=>x.id===id);const start=P.id===id||v.live?0:(h&&h.dur&&h.pos>15&&h.pos/h.dur<.95?Math.floor(h.pos):0);
  V.innerHTML=`<div class="watch"><div class="mainc"><div class="pwrap"><div class="ph" id="ph"></div></div><div class="pull" id="pull">Thả ra để thu nhỏ</div>
   <div class="wtop"><h1 class="vt" id="vt">${esc(v.title||'Đang tải…')}</h1></div>
   <div class="wsub" id="wsub"></div>
   <div class="chrow"><a class="chn" id="chlink" ${v.chId?`href="#channel/${esc(v.chId)}"`:''}>${avatar(v.ch,v.chId)}<div class="chname"><span id="vch">${esc(v.ch||'')}</span><small id="vsubs"></small></div></a><button class="subbtn" id="sub">Đăng ký</button>
     <span class="ibar"><button class="rb" id="blike" aria-label="Thích">${ic('like')}<span id="lc">${num(v.likes)}</span></button><button class="rb" id="bdis" aria-label="Không thích">${ic('like','flip')}</button><button class="rb" id="bshare" aria-label="Chia sẻ">${ic('share')}</button><span id="bsave" hidden></span><span id="bsl" hidden></span><button class="rb" id="bmore" aria-label="Tuỳ chọn khác">${ic('more')}</button></span></div>
   <div class="desc" id="desc" hidden></div><div id="chap" hidden></div>
   <div class="cteaser" id="ctz"><b>Bình luận<small id="ctc"></small></b><p id="ctp"><span style="color:var(--dim)">Bấm để xem bình luận</span></p><div class="cfake">${avatar(S.user?.name||'Bạn',null,S.user?.img)}<span>Chia sẻ suy nghĩ của bạn…</span></div></div>
   <section class="cm" id="cm"></section></div>
   <aside class="up"><div id="qbox"></div><div id="plbox"></div><h2 id="uph">Tiếp theo</h2><div id="up">${'<div class="row skel"><div class="th"></div><div><h3></h3><p></p></div></div>'.repeat(5)}</div></aside></div>`;
  scrollTo({top:0});
  if(S.queue.some(x=>x.id===id)){S.queue=S.queue.filter(x=>x.id!==id);saveQ()}renderQueue();
  const isNew=P.id!==id;
  if(isNew&&P.id&&P.v&&!P.goingBack){P.stack=(P.stack||[]).filter(x=>x.id!==P.id);P.stack.push(slim(P.v));if(P.stack.length>50)P.stack.shift()}P.goingBack=false;
  P.setMode('full');requestAnimationFrame(()=>P.layout());
  if(isNew)histAdd({id,title:v.title,ch:v.ch,chId:v.chId,img:v.img,dur:v.dur});
  P.play(v,start,list);P.v={...P.v,...v};P.mini();fillWatchMeta();
  // buttons
  $('bshare').onclick=()=>share(id);
  $('bmore').onclick=()=>optionsSheet();
  $('bsave').onclick=()=>saveDialog(P.v||v);
  const updL=()=>$('bsl').textContent=S.later.some(x=>x.id===id)?'Đã lưu':'Lưu';updL();updSave=updL;
  const openDesc=()=>{const d=$('desc'),c=$('chap');const show=d.hidden;d.hidden=!show;c.hidden=!show||!c.innerHTML;d.classList.add('open');$('vt').classList.toggle('full',show);if(show)d.scrollIntoView({behavior:'smooth',block:'nearest'})};
  $('wsub').onclick=openDesc;$('vt').onclick=openDesc;
  $('ctz').onclick=()=>{$('cm').classList.add('sheet');loadComments(id,t)};
  $('desc').onclick=e=>{const a=e.target.closest('[data-seek]');if(a){e.preventDefault();e.stopPropagation();try{P.yt.seekTo(+a.dataset.seek,true);P.yt.playVideo()}catch{}scrollTo({top:0,behavior:'smooth'})}};
  $('blike').onclick=async()=>{if(!loggedIn())return toast('Cần đăng nhập Google để thích video');const b=$('blike');const on=!b.classList.contains('on');
    try{await api(`videos/rate?id=${id}&rating=${on?'like':'none'}`,{method:'POST',auth:1});b.classList.toggle('on',on);$('bdis')?.classList.remove('on');localStorage.removeItem('mt_c_my_liked');toast(on?'Đã thích':'Đã bỏ thích')}catch(e){toast(errMsg(e))}};
  $('bdis').onclick=async()=>{if(!loggedIn())return toast('Cần đăng nhập Google');const b=$('bdis');const on=!b.classList.contains('on');
    try{await api(`videos/rate?id=${id}&rating=${on?'dislike':'none'}`,{method:'POST',auth:1});b.classList.toggle('on',on);$('blike').classList.remove('on');toast(on?'Đã không thích':'Đã bỏ không thích')}catch(e){toast(errMsg(e))}};
  pullToMin();
  if(!canApi()){$('up').innerHTML=S.hist.filter(x=>x.id!==id&&!x.short).slice(0,15).map(x=>row(x)).join('');P.next=[];$('ctz').hidden=true;return}
  // details
  try{const[d]=await details([{id}],true);if(!alive(t))return;if(d){Object.assign(v,d);P.v={...P.v,...d};P.mini();fillWatchMeta();histUpd(id,{title:d.title,ch:d.ch,chId:d.chId,dur:d.dur,img:d.img});
    $('lc').textContent=num(d.likes);$('ctc').textContent=d.cmts!=null?num(d.cmts):'';
    $('chlink').href='#channel/'+d.chId;$('chlink').querySelector('.av').outerHTML=avatar(d.ch,d.chId);
    const ch=chapters(d.desc);
    $('chap').innerHTML=ch.length?`<div class="chap">${ch.map(c=>`<button data-seek="${c.t}"><b>${c.ts}</b>${esc(c.title)}</button>`).join('')}</div>`:'';
    $('chap').onclick=e=>{const b=e.target.closest('[data-seek]');if(b)try{P.yt.seekTo(+b.dataset.seek,true);P.yt.playVideo()}catch{}};
    $('desc').innerHTML=`<span class="st">${views(d.views)} • ${new Date(d.pub).toLocaleDateString('vi-VN')}${d.tags?.length?' • '+d.tags.slice(0,3).map(x=>'#'+esc(x.replace(/\s/g,''))).join(' '):''}</span>${linkify(d.desc||'Không có mô tả.')}`;
    subButton($('sub'),d.chId,d.ch);
    chanInfo(d.chId).then(c=>{if(!alive(t))return;$('vsubs').textContent=c.subs!=null?num(c.subs):'';P.v.handle=c.handle;fillWatchMeta();if(c.img)$('chlink').querySelector('.av').outerHTML=avatar(c.name,c.id,c.img)}).catch(()=>{});
    if(loggedIn())api(`videos/getRating?id=${id}`,{auth:1}).then(([r])=>{if(alive(t)){$('blike').classList.toggle('on',r?.rating==='like');$('bdis').classList.toggle('on',r?.rating==='dislike')}}).catch(()=>{});
    if(matchMedia('(min-width:1100px)').matches)loadComments(id,t);
    else commentTeaser(id,t)}}catch{}
  // up next
  try{let up=[];
    if(list){const p=await plItems(list);const i=p.items.findIndex(x=>x.id===id);
      $('plbox').innerHTML=`<div class="card2" style="margin:0 0 14px;padding:12px"><b>${esc(p.title)}</b><p style="margin:2px 0 8px">${esc(p.ch||'')} • ${i+1}/${p.items.length}</p><div style="max-height:320px;overflow-y:auto">${p.items.map(x=>row(x,list,x.id===id)).join('')}</div></div>`;
      const shuffle=params.get('shuffle');up=shuffle?p.items.filter(x=>x.id!==id).sort(()=>Math.random()-.5):p.items.slice(i+1);
      requestAnimationFrame(()=>$('plbox').querySelector('.row.cur')?.scrollIntoView({block:'nearest'}))}
    else if(v.chId){const same=(await chanVideos(v.chId)).items.filter(x=>x.id!==id);const rec=(await recommend()).filter(x=>x.id!==id&&x.chId!==v.chId);
      const seen=watched();const a=same.filter(x=>!seen.has(x.id)),b=rec;
      const ids=new Set();for(let i=0;up.length<24&&(i<a.length||i<b.length);i++)for(const x of[a[i],b[i]])if(x&&!ids.has(x.id)){ids.add(x.id);up.push(x)}}
    if(!alive(t))return;up=up.filter(okV);P.next=up.map(x=>x);window.mtSkipUI&&mtSkipUI();
    $('up').innerHTML=up.length?up.map(x=>row(x,list)).join(''):`<p style="color:var(--dim)">Chưa có gợi ý.</p>`}catch(e){if(alive(t))$('up').innerHTML=`<p style="color:var(--dim)">${esc(errMsg(e))}</p>`}}
let updSave=()=>{};
function minimize(){if(depth>0)history.back();else location.hash='#home'}
function pullToMin(){let y0=null;const p=$('pull');
  V.ontouchstart=e=>{y0=scrollY<=0&&!e.target.closest('.cm.sheet')?e.touches[0].clientY:null};
  V.ontouchmove=e=>{if(y0==null)return;const dy=e.touches[0].clientY-y0;p.style.height=Math.max(0,Math.min(dy-10,50))+'px';p.style.lineHeight=p.style.height};
  V.ontouchend=e=>{if(y0==null)return;const dy=e.changedTouches[0].clientY-y0;p.style.height='0';y0=null;if(dy>90)minimize()}}

/* ---------- COMMENTS ---------- */
async function commentTeaser(id,t){try{const[c]=await api(`commentThreads?part=snippet&videoId=${id}&order=relevance&maxResults=1`);if(!alive(t))return;
  if(c){const s=c.snippet.topLevelComment.snippet;$('ctp').innerHTML=`${avatar(s.authorDisplayName,null,s.authorProfileImageUrl)}<span>${esc(s.textOriginal)}</span>`}}
  catch(e){if(alive(t))$('ctp').innerHTML=`<span style="color:var(--dim)">${esc(errMsg(e))}</span>`}}
function cmtHTML(c,rep){const s=c.snippet;return `<div class="c${rep?' rep':''}">${avatar(s.authorDisplayName,s.authorChannelId?.value,s.authorProfileImageUrl)}<div style="flex:1">
  <b>${esc(s.authorDisplayName)}<small>${ago(s.publishedAt)}${s.updatedAt!==s.publishedAt?' (đã chỉnh sửa)':''}</small></b><p>${linkify(s.textOriginal||'')}</p>
  <div class="cf"><span>${ic('like').replace('<svg','<svg style="width:16px;height:16px;vertical-align:-3px"')} ${num(s.likeCount)||''}</span>${rep?'':`<button data-reply="${esc(c.id)}">Phản hồi</button>`}</div></div></div>`}
async function loadComments(id,t,order='relevance'){const cm=$('cm');if(!cm)return;
  cm.innerHTML=`<h3 class="t">Bình luận <small style="color:var(--dim);font-weight:400">${$('ctc')?.textContent||''}</small>
    <select class="chip" id="cord"><option value="relevance"${order==='relevance'?' selected':''}>Hàng đầu</option><option value="time"${order==='time'?' selected':''}>Mới nhất</option></select>
    <button class="ib close" id="cclose" aria-label="Đóng bình luận">${ic('x')}</button></h3>
    ${loggedIn()?`<div class="cbox">${avatar(S.user?.name,null,S.user?.img)}<textarea id="cin" rows="1" placeholder="Viết bình luận…" maxlength="10000"></textarea><button class="btn pri" id="csend">Gửi</button></div>`:`<p style="color:var(--dim);font-size:13px"><button class="btn" data-login>Đăng nhập</button> để bình luận</p>`}
    <div id="clist"><p class="ld" style="color:var(--dim)">Đang tải…</p></div>`;
  $('cclose').onclick=()=>cm.classList.remove('sheet');
  $('cord').onchange=e=>loadComments(id,t,e.target.value);
  let next='';
  const more=async()=>{const j=await api(`commentThreads?part=snippet,replies&videoId=${id}&order=${order}&maxResults=20&textFormat=plainText${next?'&pageToken='+next:''}`,{raw:true});
    if(!alive(t))return;next=j.nextPageToken||'';$('clist').querySelector('.cmore')?.remove();$('clist').querySelector('.ld')?.remove();
    $('clist').insertAdjacentHTML('beforeend',(j.items||[]).map(th=>`<div data-th="${esc(th.id)}">${cmtHTML(th.snippet.topLevelComment)}
      ${th.snippet.totalReplyCount?`<div style="margin-left:48px"><button class="btn" style="height:32px;color:#3ea6ff;background:none;padding:0" data-reps="${esc(th.id)}">${th.snippet.totalReplyCount} phản hồi</button><div class="reps" hidden></div></div>`:''}</div>`).join('')
      +(next?`<div class="cmore" style="text-align:center;margin:12px"><button class="btn">Tải thêm bình luận</button></div>`:'')+((j.items||[]).length||$('clist').children.length?'':'<p style="color:var(--dim)">Chưa có bình luận nào.</p>'))};
  guard(t,$('clist'),more);
  $('clist').onclick=async e=>{
    if(e.target.closest('.cmore button')){e.target.disabled=true;guard(t,null,more);return}
    const r=e.target.closest('[data-reps]');if(r){const box=r.nextElementSibling;if(!box.hidden){box.hidden=true;return}box.hidden=false;box.innerHTML='<p style="color:var(--dim)">Đang tải…</p>';
      try{const items=await api(`comments?part=snippet&parentId=${r.dataset.reps}&maxResults=50&textFormat=plainText`);box.innerHTML=items.reverse().map(c=>cmtHTML(c,1)).join('')}catch(er){box.innerHTML=`<p style="color:var(--dim)">${esc(errMsg(er))}</p>`}return}
    const rp=e.target.closest('[data-reply]');if(rp){if(!loggedIn())return toast('Cần đăng nhập Google để phản hồi');
      const host=rp.closest('[data-th]');if(host.querySelector('.cbox'))return;
      host.insertAdjacentHTML('beforeend',`<div class="cbox" style="margin-left:48px"><textarea rows="1" placeholder="Phản hồi…"></textarea><button class="btn pri">Gửi</button></div>`);
      const bx=host.lastElementChild;bx.querySelector('textarea').focus();
      bx.querySelector('button').onclick=async()=>{const txt=bx.querySelector('textarea').value.trim();if(!txt)return;
        try{const c=await api('comments?part=snippet',{method:'POST',auth:1,raw:true,body:{snippet:{parentId:host.dataset.th,textOriginal:txt}}});bx.outerHTML=cmtHTML(c,1);toast('Đã gửi phản hồi')}catch(er){toast(errMsg(er))}}}};
  $('csend')&&($('csend').onclick=async()=>{const txt=$('cin').value.trim();if(!txt)return;$('csend').disabled=true;
    try{const th=await api('commentThreads?part=snippet',{method:'POST',auth:1,raw:true,body:{snippet:{videoId:id,topLevelComment:{snippet:{textOriginal:txt}}}}});
      $('cin').value='';$('clist').insertAdjacentHTML('afterbegin',`<div data-th="${esc(th.id)}">${cmtHTML(th.snippet.topLevelComment)}</div>`);toast('Đã đăng bình luận')}catch(er){toast(errMsg(er))}$('csend').disabled=false})}

/* ---------- SETTINGS ---------- */
function viewSettings(){fresh();
  const ru=redirectUri();
  V.innerHTML=`<h2 class="sec">Tài khoản &amp; cài đặt</h2>
  <div class="card2"><h3>Tài khoản Google</h3>
   ${loggedIn()?`<div class="who">${avatar(S.user?.name,null,S.user?.img)}<div><b>${esc(S.user?.name||'Đã đăng nhập')}</b><p style="margin:0">Phiên còn hiệu lực đến ${new Date(S.tok.exp).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})}</p></div></div><button class="btn" id="lo">Đăng xuất</button>`
   :`<p>Đăng nhập để xem kênh đăng ký, bấm thích, đăng ký kênh, bình luận và quản lý danh sách phát. Đăng nhập rồi thì không cần API key.</p>
   <input type="text" id="cid" value="${esc(S.cid)}" placeholder="OAuth Client ID (…apps.googleusercontent.com)" autocomplete="off"><button class="btn pri" id="li">Đăng nhập Google</button>
   <details style="margin-top:12px"><summary style="cursor:pointer;font-weight:600">Cách lấy OAuth Client ID</summary><ol>
    <li>Vào <a href="https://console.cloud.google.com/auth/overview" target="_blank" rel="noopener">Google Auth Platform</a> (cùng project với API key), bấm <b>Get started</b>: đặt tên app, email; Audience chọn <b>External</b>.</li>
    <li>Mục <b>Audience → Test users</b>: thêm email Google của bạn.</li>
    <li>Mục <b>Clients → Create client</b>: loại <b>Web application</b>. Ở <b>Authorized redirect URIs</b> thêm: <code>${esc(ru)}</code></li>
    <li>Copy <b>Client ID</b> dán vào ô trên, bấm Đăng nhập. Gặp màn hình “Google chưa xác minh ứng dụng” thì bấm <b>Tiếp tục</b> (app của chính bạn).</li></ol>
    <p>Phiên đăng nhập kéo dài 1 giờ; hết hạn thì bấm đăng nhập lại.</p></details>`}</div>
  <div class="card2"><h3>YouTube API key</h3><p>Dùng khi chưa đăng nhập. Key chỉ lưu trên máy này.</p>
   <input type="password" id="k" value="${esc(S.key)}" placeholder="AIza…" autocomplete="off"><button class="btn" id="ks">Lưu key</button></div>
  <div class="card2"><h3>Phát video</h3>
   <label class="sw"><span>Tự phát video tiếp theo</span><input type="checkbox" id="au" ${S.auto?'checked':''}></label>
   <label class="sw"><span>Lưu lịch sử xem</span><input type="checkbox" id="ph" ${S.pause?'':'checked'}></label></div>
  ${extraSettings()}
  <div class="card2"><h3>Dữ liệu</h3><p>${S.hist.length} video trong lịch sử • ${S.later.length} video xem sau</p><button class="btn" id="cc">Làm mới gợi ý &amp; bộ nhớ đệm</button></div>
  <p style="color:var(--dim);font-size:12.5px;max-width:760px">Phiên bản giao diện: <b>${WEBVER}</b>${app?` • APK: <b>${(()=>{try{return esc(app.version())}catch{return 'cũ (cần cập nhật)'}})()}</b>`:''}. Video phát qua trình phát nhúng chính thức của YouTube; quảng cáo (nếu có) do YouTube quyết định. Video dừng khi tắt màn hình.</p>`;
  $('lo')&&($('lo').onclick=()=>{logout();viewSettings();toast('Đã đăng xuất')});
  $('li')&&($('li').onclick=()=>{S.cid=$('cid').value.trim();save('mt_cid',S.cid);login()});
  $('ks').onclick=()=>{S.key=$('k').value.trim();save('mt_key',S.key);toast('Đã lưu key')};
  $('au').onchange=e=>{S.auto=e.target.checked;save('mt_auto',S.auto)};
  $('ph').onchange=e=>{S.pause=!e.target.checked;save('mt_pausehist',S.pause)};
  $('cc').onclick=()=>{try{Object.keys(localStorage).filter(k=>k.startsWith('mt_c_')).forEach(k=>localStorage.removeItem(k))}catch{}toast('Đã làm mới')};
  bindExtraSettings()}

/* ================= extra features ================= */
/* ---------- preferences, hidden videos, blocked channels, queue, stats ---------- */
const PR=Object.assign({rate:1,cc:'',hideShorts:false,breakMin:0,syncLater:false,laterPl:'',notify:false,notifyH:3},load('mt_prefs',{}));
const savePR=()=>save('mt_prefs',PR);
S.hidden=load('mt_hidden',[]);S.blocked=load('mt_blocked',[]);S.queue=load('mt_queue',[]);S.stats=load('mt_stats',{});
const shortish=v=>(v.dur&&v.dur<=60&&!v.live)||/#shorts?\b/i.test(v.title||'');
function okV(v){return v&&!S.hidden.includes(v.id)&&!(v.chId&&S.blocked.some(b=>b.id===v.chId))&&!(PR.hideShorts&&shortish(v))}
document.body.classList.toggle('noshorts',PR.hideShorts);
const slim=v=>({id:v.id,title:v.title,ch:v.ch,chId:v.chId,img:v.img,dur:v.dur,views:v.views,pub:v.pub});

/* ---------- Xem sau (with optional sync to a private YouTube playlist) ---------- */
const LATER_TITLE='MyTube · Xem sau';
async function laterPl(){if(PR.laterPl)return PR.laterPl;
  const pls=await myPlaylists(true);let p=pls.find(x=>x.title===LATER_TITLE);
  if(!p){const r=await api('playlists?part=snippet,status',{method:'POST',auth:1,raw:true,body:{snippet:{title:LATER_TITLE,description:'Danh sách Xem sau của MyTube'},status:{privacyStatus:'private'}}});p={id:r.id}}
  PR.laterPl=p.id;savePR();return p.id}
async function laterSet(v,on){
  S.later=on?[slim(v),...S.later.filter(x=>x.id!==v.id)]:S.later.filter(x=>x.id!==v.id);save('mt_later',S.later);updSave();
  if(!(PR.syncLater&&loggedIn()))return;
  try{const pl=await laterPl();
    if(on)await api('playlistItems?part=snippet',{method:'POST',auth:1,body:{snippet:{playlistId:pl,resourceId:{kind:'youtube#video',videoId:v.id}}}});
    else{const[it]=await api(`playlistItems?part=id&playlistId=${pl}&videoId=${v.id}`,{auth:1});if(it)await api(`playlistItems?id=${it.id}`,{method:'DELETE',auth:1})}
    localStorage.removeItem('mt_c_pl_'+pl)}catch(e){toast('Chưa đồng bộ được lên YouTube: '+errMsg(e))}}
async function syncLaterNow(){if(!loggedIn())return toast('Cần đăng nhập Google');
  toast('Đang đồng bộ Xem sau…');
  try{const pl=await laterPl();localStorage.removeItem('mt_c_pl_'+pl);const remote=(await plItems(pl,true)).items;
    const rid=new Set(remote.map(x=>x.id)),lid=new Set(S.later.map(x=>x.id));let up=0,down=0;
    for(const v of remote)if(!lid.has(v.id)){S.later.push(slim(v));down++}
    for(const v of S.later)if(!rid.has(v.id)){await api('playlistItems?part=snippet',{method:'POST',auth:1,body:{snippet:{playlistId:pl,resourceId:{kind:'youtube#video',videoId:v.id}}}});up++}
    save('mt_later',S.later);localStorage.removeItem('mt_c_pl_'+pl);toast(`Đã đồng bộ: tải lên ${up}, lấy về ${down} video`)}
  catch(e){toast('Lỗi đồng bộ: '+errMsg(e))}}

/* ---------- queue ---------- */
const saveQ=()=>save('mt_queue',S.queue);
function queueAdd(v,next){S.queue=S.queue.filter(x=>x.id!==v.id);next?S.queue.unshift(slim(v)):S.queue.push(slim(v));saveQ();
  if(!P.id){location.hash=href(S.queue.shift());saveQ();return}
  toast(next?'Sẽ phát tiếp theo':'Đã thêm vào hàng đợi ('+S.queue.length+')');renderQueue()}
function takeQueue(){const v=S.queue.shift();saveQ();return v}
function renderQueue(){const box=$('qbox');if(!box)return;
  box.innerHTML=S.queue.length?`<div class="card2" style="margin:0 0 14px;padding:12px"><div style="display:flex;align-items:center;gap:8px"><b style="margin-right:auto">Hàng đợi · ${S.queue.length} video</b><button class="btn" id="qclr" style="height:32px">Xoá</button></div>
    <div style="margin-top:8px">${S.queue.map((x,i)=>`<div style="display:flex;gap:6px;align-items:center"><div style="flex:1">${row(x)}</div><button class="ib" data-qrm="${i}" aria-label="Bỏ khỏi hàng đợi">${ic('x')}</button></div>`).join('')}</div></div>`:'';
  $('qclr')&&($('qclr').onclick=()=>{S.queue=[];saveQ();renderQueue()});
  box.onclick=e=>{const b=e.target.closest('[data-qrm]');if(b){e.preventDefault();S.queue.splice(+b.dataset.qrm,1);saveQ();renderQueue()}}}

/* ---------- ⋮ menu / long-press on video cards ---------- */
function cardMenu(id){const v=S.meta[id]||S.hist.find(h=>h.id===id)||S.later.find(h=>h.id===id)||{id};
  const inL=S.later.some(x=>x.id===id);
  const o=(a,i,l,sub='')=>`<button class="opt" data-m="${a}">${ic(i)}<span>${l}${sub?`<small>${sub}</small>`:''}</span></button>`;
  const close=dialog(`<div class="grab"></div><p style="margin:0 0 6px;font-weight:600;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(v.title||'Video')}</p>`
    +o('next','play','Phát tiếp theo')+o('queue','list','Thêm vào hàng đợi')+o('later','later',inL?'Bỏ khỏi Xem sau':'Lưu vào Xem sau')
    +o('save','add','Lưu vào danh sách phát')+o('share','share','Chia sẻ')
    +o('hide','x','Không quan tâm','Ẩn video này')+(v.chId?o('block','user','Không đề xuất kênh này',esc(v.ch||'')):''),
    root=>root.addEventListener('click',async e=>{const b=e.target.closest('[data-m]');if(!b)return;const m=b.dataset.m;close();await sleep(200);
      if(m==='next')queueAdd(v,true);else if(m==='queue')queueAdd(v,false);
      else if(m==='later'){await laterSet(v,!inL);toast(inL?'Đã bỏ khỏi Xem sau':'Đã lưu vào Xem sau')}
      else if(m==='save')saveDialog(v);else if(m==='share')share(id,shortish(v));
      else if(m==='hide'){S.hidden=[id,...S.hidden].slice(0,2000);save('mt_hidden',S.hidden);dropCards(x=>x===id);toast('Đã ẩn video. Bỏ ẩn trong Cài đặt')}
      else if(m==='block'){S.blocked=[{id:v.chId,name:v.ch},...S.blocked.filter(x=>x.id!==v.chId)];save('mt_blocked',S.blocked);dropCards(null,v.chId);toast('Sẽ không đề xuất '+(v.ch||'kênh này')+' nữa')}}))}
function dropCards(fid,chId){document.querySelectorAll('#view .card[href^="#watch/"],#view .row[href^="#watch/"]').forEach(c=>{const id=decodeURIComponent(c.getAttribute('href').slice(7).split('?')[0]);
  const v=S.meta[id]||{};if((fid&&fid(id))||(chId&&v.chId===chId))c.remove()})}
{
  let lpT=null,lpFired=false,lpXY=null;
  document.addEventListener('click',e=>{const m=e.target.closest('[data-menu]');if(m){e.preventDefault();e.stopPropagation();cardMenu(m.dataset.menu);return}
    if(lpFired&&e.target.closest('.card,.row')){e.preventDefault();e.stopPropagation();lpFired=false}},true);
  document.addEventListener('pointerdown',e=>{const c=e.target.closest('#view .card[href^="#watch/"],#view .row[href^="#watch/"]');if(!c||e.button>0)return;lpFired=false;lpXY=[e.clientX,e.clientY];
    lpT=setTimeout(()=>{lpFired=true;navigator.vibrate?.(20);cardMenu(decodeURIComponent(c.getAttribute('href').slice(7).split('?')[0]))},550)},true);
  const cancel=e=>{if(lpT&&(!lpXY||e.type!=='pointermove'||Math.hypot(e.clientX-lpXY[0],e.clientY-lpXY[1])>10)){clearTimeout(lpT);lpT=null}};
  for(const ev of['pointerup','pointercancel','pointermove'])document.addEventListener(ev,cancel,true);
  document.addEventListener('contextmenu',e=>{if(e.target.closest('#view .card,#view .row'))e.preventDefault()});
}

/* ---------- search suggestions while typing ---------- */
{
  const box=document.createElement('div');box.className='sugg';box.id='sugg';box.hidden=true;document.body.appendChild(box);
  let tm=null,n=0;
  const render=(items,q)=>{if(!items.length){box.hidden=true;return}
    box.innerHTML=items.map(([t,kind])=>`<div class="sg"><button class="sgt" data-q="${esc(t)}">${ic(kind)}<span>${q&&t.toLowerCase().startsWith(q.toLowerCase())?`${esc(t.slice(0,q.length))}<b>${esc(t.slice(q.length))}</b>`:esc(t)}</span></button><button class="ib sgf" data-f="${esc(t)}" aria-label="Điền vào ô tìm kiếm">${ic('back').replace('<svg','<svg style="transform:rotate(45deg)"')}</button></div>`).join('');
    box.hidden=false};
  const fetchS=q=>new Promise(res=>{const cb='__sg'+(++n);const s=document.createElement('script');const to=setTimeout(()=>{delete window[cb];s.remove();res([])},2500);
    window[cb]=d=>{clearTimeout(to);delete window[cb];s.remove();res((d?.[1]||[]).map(x=>Array.isArray(x)?x[0]:x))};
    s.src=`https://suggestqueries.google.com/complete/search?client=youtube&ds=yt&hl=vi&gl=vn&q=${encodeURIComponent(q)}&callback=${cb}`;s.onerror=()=>{clearTimeout(to);res([])};document.head.appendChild(s)});
  const update=async()=>{const q=$('q').value.trim();if(document.activeElement!==$('q')){box.hidden=true;return}
    const recent=S.qhist.filter(x=>!q||x.toLowerCase().includes(q.toLowerCase())).slice(0,q?3:8).map(x=>[x,'hist']);
    if(!q||idFrom(q))return render(idFrom(q)?[]:recent,q);
    const my=++n;const sg=await fetchS(q);if(my<n-1||$('q').value.trim()!==q)return;
    render([...recent,...sg.filter(x=>!recent.some(r=>r[0]===x)).slice(0,10).map(x=>[x,'search'])],q)};
  $('q').addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(update,160)});
  $('q').addEventListener('focus',()=>setTimeout(update,50));
  $('q').addEventListener('blur',()=>setTimeout(()=>box.hidden=true,180));
  box.addEventListener('pointerdown',e=>e.preventDefault());
  box.addEventListener('click',e=>{const f=e.target.closest('[data-f]');if(f){$('q').value=f.dataset.f+' ';$('q').focus();update();return}
    const t=e.target.closest('[data-q]');if(t){$('q').value=t.dataset.q;box.hidden=true;$('sform').requestSubmit()}});
  window.mtHideSugg=()=>{box.hidden=true};
}

/* ---------- remember speed and captions; apply on every new video ---------- */
let applied=null;
async function applyPrefs(){if(!P.yt||applied===P.id)return;applied=P.id;const yt=P.yt;
  try{if(PR.rate&&PR.rate!==1)yt.setPlaybackRate(PR.rate)}catch{}
  if(PR.cc){try{yt.loadModule('captions');let list=[];for(let i=0;i<12&&!(list=yt.getOption('captions','tracklist')||[]).length;i++)await sleep(300);
    const tr=list.find(x=>x.languageCode===PR.cc)||list.find(x=>x.languageCode.split('-')[0]===PR.cc.split('-')[0]);
    if(tr){yt.setOption('captions','track',{languageCode:tr.languageCode});O.cc=tr.displayName||tr.languageName||tr.languageCode}else yt.unloadModule('captions')}catch{}}}

/* ---------- watch-time stats and break reminder ---------- */
const dayKey=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
let runSec=0,lastPlay=0;
setInterval(()=>{const playing=(P.state===1&&P.id)||(shortP&&location.hash.startsWith('#shorts'));if(!playing)return;
  const k=dayKey();const d=S.stats[k]||(S.stats[k]={s:0,ch:{}});d.s+=5;
  const v=P.v;if(v&&v.chId){const c=d.ch[v.chId]||(d.ch[v.chId]=[v.ch||'',0]);c[1]+=5;if(v.ch)c[0]=v.ch}
  const ks=Object.keys(S.stats).sort();if(ks.length>60)for(const x of ks.slice(0,ks.length-60))delete S.stats[x];
  save('mt_stats',S.stats);
  if(Date.now()-lastPlay>5*6e4)runSec=0;lastPlay=Date.now();runSec+=5;
  if(PR.breakMin&&runSec>=PR.breakMin*60){runSec=0;P.pause();try{shortP?.p.pauseVideo()}catch{}if(FS.on)FS.exit();
    dialog(`<div class="grab"></div><h3>Nghỉ ngơi chút nhé 🌿</h3><p style="color:var(--dim)">Bạn đã xem liên tục ${PR.breakMin} phút. Đứng dậy vươn vai, uống nước rồi xem tiếp.</p><div class="f"><a class="btn" href="#stats" data-close>Xem thống kê</a><button class="btn pri" data-close id="goon">Xem tiếp</button></div>`,
      (root)=>{$('goon').onclick=()=>P.yt&&P.yt.playVideo()})}},5000);
function viewStats(){fresh();
  const days=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return d});
  const mins=days.map(d=>Math.round((S.stats[dayKey(d)]?.s||0)/60));const max=Math.max(30,...mins);
  const today=mins[6],week=mins.reduce((a,b)=>a+b,0);
  const ch={};for(const d of days){const x=S.stats[dayKey(d)];if(x)for(const[id,[nm,s]]of Object.entries(x.ch)){ch[id]=ch[id]||[nm,0];ch[id][1]+=s;if(nm)ch[id][0]=nm}}
  const top=Object.entries(ch).sort((a,b)=>b[1][1]-a[1][1]).slice(0,8);const tmax=top[0]?.[1][1]||1;
  const fm=m=>m>=60?`${Math.floor(m/60)} giờ ${m%60} phút`:`${m} phút`;
  V.innerHTML=`<h2 class="sec">Thời gian xem</h2>
  <div class="stats"><div><small>Hôm nay</small><b>${fm(today)}</b></div><div><small>7 ngày qua</small><b>${fm(week)}</b></div><div><small>Trung bình/ngày</small><b>${fm(Math.round(week/7))}</b></div></div>
  <div class="card2" style="max-width:none"><h3>7 ngày gần đây</h3><div class="bars">${days.map((d,i)=>`<div class="bar"><span>${mins[i]}′</span><i style="height:${mins[i]/max*100}%"></i><small>${i===6?'Nay':d.toLocaleDateString('vi-VN',{weekday:'short'}).replace('Th ','T')}</small></div>`).join('')}</div></div>
  <div class="card2" style="max-width:none"><h3>Kênh xem nhiều nhất tuần này</h3>${top.length?top.map(([id,[nm,s]])=>`<a class="trow" href="#channel/${esc(id)}">${avatar(nm,id)}<span class="tn">${esc(nm||'Kênh')}</span><span class="tb"><i style="width:${s/tmax*100}%"></i></span><b>${fm(Math.round(s/60))}</b></a>`).join(''):'<p>Chưa có dữ liệu. Xem vài video rồi quay lại nhé.</p>'}</div>
  <div class="card2"><h3>Nhắc nghỉ</h3><p>Tự dừng video và nhắc bạn nghỉ sau khi xem liên tục.</p>
   <select class="chip" id="brk">${[[0,'Tắt'],[30,'Sau 30 phút'],[45,'Sau 45 phút'],[60,'Sau 1 giờ'],[90,'Sau 1 giờ 30'],[120,'Sau 2 giờ']].map(([v,l])=>`<option value="${v}"${PR.breakMin===v?' selected':''}>${l}</option>`).join('')}</select></div>`;
  $('brk').onchange=e=>{PR.breakMin=+e.target.value;savePR();runSec=0;toast(PR.breakMin?'Sẽ nhắc nghỉ sau '+PR.breakMin+' phút xem liên tục':'Đã tắt nhắc nghỉ')}}

/* ---------- backup & restore ---------- */
function backupText(){return JSON.stringify({app:'MyTube',v:1,at:new Date().toISOString(),hist:S.hist,later:S.later,qhist:S.qhist,hidden:S.hidden,blocked:S.blocked,stats:S.stats,
  prefs:{...PR,laterPl:''},auto:S.auto})}
function restoreFrom(txt){const d=JSON.parse(txt);if(d.app!=='MyTube')throw new Error('Không phải bản sao lưu MyTube');
  const byId=new Map(S.hist.map(h=>[h.id,h]));for(const h of d.hist||[]){const o=byId.get(h.id);if(!o||h.t>o.t)byId.set(h.id,h)}
  S.hist=[...byId.values()].sort((a,b)=>b.t-a.t).slice(0,500);save('mt_hist2',S.hist);
  const lid=new Set(S.later.map(x=>x.id));S.later=[...S.later,...(d.later||[]).filter(x=>!lid.has(x.id))];save('mt_later',S.later);
  S.qhist=[...new Set([...(S.qhist||[]),...(d.qhist||[])])].slice(0,15);save('mt_qhist',S.qhist);
  S.hidden=[...new Set([...S.hidden,...(d.hidden||[])])];save('mt_hidden',S.hidden);
  for(const b of d.blocked||[])if(!S.blocked.some(x=>x.id===b.id))S.blocked.push(b);save('mt_blocked',S.blocked);
  for(const[k,v]of Object.entries(d.stats||{}))if(!S.stats[k]||v.s>S.stats[k].s)S.stats[k]=v;save('mt_stats',S.stats);
  Object.assign(PR,d.prefs||{},{laterPl:PR.laterPl});savePR();if(typeof d.auto==='boolean'){S.auto=d.auto;save('mt_auto',S.auto)}
  document.body.classList.toggle('noshorts',PR.hideShorts)}

/* ---------- new-video notifications (Android app) ---------- */
async function pushNotifyConfig(){if(!(app&&app.setNotify))return;
  let chans=[];
  if(PR.notify){try{chans=loggedIn()?(await mySubs()).slice(0,40).map(c=>({id:c.id,name:c.name})):topChannels(15).map(c=>({id:c.id,name:c.name}))}catch{chans=topChannels(15)}
    if(chans.length)save('mt_notify_ch',chans);else chans=load('mt_notify_ch',[])}
  try{app.setNotify(JSON.stringify({on:PR.notify&&!!S.key,key:S.key,hours:PR.notifyH,channels:chans}))}catch{}}

/* ---------- extra settings cards ---------- */
function extraSettings(){
  const hasNotify=!!(app&&app.setNotify);
  return `<div class="card2"><h3>Tuỳ chọn xem</h3>
    <label class="sw"><span>Ẩn Shorts<small style="display:block;color:var(--dim)">Bỏ tab Shorts và video ngắn khỏi trang chủ, tìm kiếm</small></span><input type="checkbox" id="hs" ${PR.hideShorts?'checked':''}></label>
    <p style="margin:6px 0 0">Tốc độ mặc định: <b>${PR.rate===1?'Bình thường':PR.rate+'x'}</b> • Phụ đề mặc định: <b>${PR.cc?esc(PR.cc):'Tắt'}</b><br><small>App tự nhớ lựa chọn bạn chọn trong bảng ⋯ khi xem video.</small></p>
    <button class="btn" id="rprefs" style="margin-top:8px">Đặt lại về mặc định</button></div>
  <div class="card2"><h3>Video đã ẩn & kênh đã chặn</h3><p>${S.hidden.length} video đã ẩn • ${S.blocked.length} kênh không đề xuất</p>
    ${S.blocked.map(b=>`<div class="sw"><span>${esc(b.name||b.id)}</span><button class="btn" data-unblock="${esc(b.id)}" style="height:34px">Bỏ chặn</button></div>`).join('')}
    ${S.hidden.length?'<button class="btn" id="unhide">Bỏ ẩn tất cả video</button>':''}</div>
  <div class="card2"><h3>Đồng bộ Xem sau với YouTube</h3><p>Lưu “Xem sau” vào danh sách phát riêng tư <b>${LATER_TITLE}</b> trên tài khoản YouTube của bạn, để mở ở máy khác hay app YouTube đều thấy.</p>
    ${loggedIn()?`<label class="sw"><span>Tự động đồng bộ</span><input type="checkbox" id="sl" ${PR.syncLater?'checked':''}></label><button class="btn" id="slnow">Đồng bộ ngay</button>`:'<button class="btn" data-login>Đăng nhập Google để bật</button>'}</div>
  ${hasNotify?`<div class="card2"><h3>Thông báo video mới</h3><p>App kiểm tra định kỳ ${loggedIn()?'các kênh bạn đăng ký':'các kênh bạn hay xem'} và báo khi có video mới, kể cả khi không mở app. Cần API key (mỗi lần kiểm tra tốn khoảng 1 lượt/kênh).</p>
    <label class="sw"><span>Bật thông báo</span><input type="checkbox" id="nt" ${PR.notify?'checked':''}></label>
    <label class="sw"><span>Kiểm tra mỗi</span><select class="chip" id="nth">${[[1,'1 giờ'],[3,'3 giờ'],[6,'6 giờ'],[12,'12 giờ']].map(([v,l])=>`<option value="${v}"${PR.notifyH===v?' selected':''}>${l}</option>`).join('')}</select></label></div>`:''}
  <div class="card2"><h3>Sao lưu & khôi phục</h3><p>Lịch sử, Xem sau, video đã ẩn, kênh đã chặn, thống kê và tuỳ chọn. Không gồm API key và tài khoản.</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="bkcopy">Sao chép bản sao lưu</button>${app&&app.shareText?'<button class="btn" id="bkshare">Gửi / lưu ra file</button>':''}</div>
    <textarea id="rsin" placeholder="Dán bản sao lưu vào đây để khôi phục…" style="width:100%;min-height:90px;margin-top:12px;border-radius:10px;border:1px solid var(--line);background:var(--bg);padding:10px;font-size:14px"></textarea>
    <button class="btn" id="rsbtn">Khôi phục</button></div>`}
function bindExtraSettings(){
  $('hs').onchange=e=>{PR.hideShorts=e.target.checked;savePR();document.body.classList.toggle('noshorts',PR.hideShorts);toast(PR.hideShorts?'Đã ẩn Shorts':'Đã hiện Shorts')};
  $('rprefs').onclick=()=>{PR.rate=1;PR.cc='';savePR();viewSettings();toast('Đã đặt lại')};
  V.querySelectorAll('[data-unblock]').forEach(b=>b.onclick=()=>{S.blocked=S.blocked.filter(x=>x.id!==b.dataset.unblock);save('mt_blocked',S.blocked);viewSettings();toast('Đã bỏ chặn')});
  $('unhide')&&($('unhide').onclick=()=>{S.hidden=[];save('mt_hidden',S.hidden);viewSettings();toast('Đã bỏ ẩn tất cả')});
  $('sl')&&($('sl').onchange=e=>{PR.syncLater=e.target.checked;savePR();if(PR.syncLater)syncLaterNow()});
  $('slnow')&&($('slnow').onclick=syncLaterNow);
  $('nt')&&($('nt').onchange=async e=>{if(e.target.checked&&!S.key){e.target.checked=false;return toast('Cần nhập API key trước (thông báo chạy cả khi đã hết phiên đăng nhập)')}
    PR.notify=e.target.checked;savePR();await pushNotifyConfig();toast(PR.notify?'Đã bật thông báo video mới':'Đã tắt thông báo')});
  $('nth')&&($('nth').onchange=e=>{PR.notifyH=+e.target.value;savePR();pushNotifyConfig()});
  $('bkcopy').onclick=async()=>{try{await navigator.clipboard.writeText(backupText());toast('Đã sao chép. Dán vào Ghi chú/Zalo/Drive để cất')}catch{$('rsin').value=backupText();$('rsin').select();toast('Hãy sao chép đoạn chữ trong ô bên dưới')}};
  $('bkshare')&&($('bkshare').onclick=()=>{try{app.shareText('MyTube-sao-luu-'+dayKey()+'.json',backupText())}catch{toast('Không mở được chia sẻ')}});
  $('rsbtn').onclick=e=>{const t=$('rsin').value.trim();if(!t)return toast('Dán bản sao lưu vào ô trước');
    if(!e.target.dataset.sure){e.target.dataset.sure=1;e.target.textContent='Bấm lần nữa để khôi phục';return}
    try{restoreFrom(t);toast('Đã khôi phục dữ liệu');viewSettings()}catch(er){toast('Bản sao lưu không hợp lệ: '+er.message);delete e.target.dataset.sure;e.target.textContent='Khôi phục'}}}

/* ---------- pull down to refresh; new suggestions on every start ---------- */
function clearFeeds(all){try{Object.keys(localStorage).filter(k=>k.startsWith('mt_c_')&&(all||/^mt_c_(rec|trend|my_feed|my_liked|ch_|s_|shorts)/.test(k))).forEach(k=>localStorage.removeItem(k))}catch{}}
clearFeeds();
{
  const PTR=['home','subs','library','liked','later','history','search','channel','playlist','stats','settings'];
  const ind=document.createElement('div');ind.className='ptr';ind.innerHTML='<i></i>';document.body.appendChild(ind);
  let y0=null,dy=0,busy=false;
  const page=()=>(location.hash.slice(1)||'home').split('/')[0];
  addEventListener('touchstart',e=>{if(busy||scrollY>0||!PTR.includes(page())||$('dlg').firstChild||e.target.closest('.shorts,.chips,.hscroll,.sugg,#pbox'))return y0=null;y0=e.touches[0].clientY;dy=0},{passive:true});
  addEventListener('touchmove',e=>{if(y0==null)return;dy=e.touches[0].clientY-y0;if(dy<=0||scrollY>0){ind.style.transform='';ind.classList.remove('act');return}
    const d=Math.min(dy*.5,90);ind.classList.add('act');ind.style.transition='none';ind.style.transform=`translate(-50%,${d}px) rotate(${d*4}deg)`;ind.classList.toggle('ready',d>=60)},{passive:true});
  addEventListener('touchend',async()=>{if(y0==null)return;y0=null;ind.style.transition='transform .2s';
    if(Math.min(dy*.5,90)>=60){busy=true;ind.classList.add('spin');ind.style.transform='translate(-50%,64px)';clearFeeds();
      if(page()==='subs'){try{localStorage.removeItem('mt_c_my_subs')}catch{}}
      route();await sleep(900);ind.classList.remove('spin','ready','act');ind.style.transform='';busy=false;toast('Đã tải lại')}
    else{ind.style.transform='';ind.classList.remove('ready','act')}});
}

/* ---------- moving between videos doesn't pile up history (Back / minimise returns to the list) ---------- */
function goWatch(h){if(location.hash.startsWith('#watch/'))location.replace(h);else location.hash=h}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#watch/"]');if(!a||e.defaultPrevented||!location.hash.startsWith('#watch/'))return;
  e.preventDefault();goWatch(a.getAttribute('href'))});

/* ---------- router ---------- */
let depth=0,prevHash=location.hash;
function route(){
  const h=location.hash.slice(1)||'home';const i=h.indexOf('/');const name=i<0?h:h.slice(0,i);const arg=i<0?'':decodeURIComponent(h.slice(i+1));
  document.querySelectorAll('.nav a,.side a').forEach(a=>a.classList.toggle('on',a.dataset.h===name));
  document.body.classList.toggle('watching',name==='watch');
  window.mtHideSugg&&mtHideSugg();if(dlgClose)dlgClose(true);$('dlg').innerHTML='';document.body.classList.remove('hidebars');
  if(name!=='shorts'){stopShort();shortIO?.disconnect()}
  if(name!=='watch')FS.exit();
  if(name!=='watch'){V.ontouchstart=V.ontouchmove=V.ontouchend=null;if(P.id){if(name==='shorts'){P.pause();P.setMode('none')}else P.setMode('mini')}P.mini()}
  if(name!=='search'){$('q').value='';document.querySelector('.top').classList.remove('searching')}else document.querySelector('.top').classList.add('searching');
  const map={watch:()=>viewWatch(arg),search:()=>viewSearch(arg),shorts:viewShorts,subs:viewSubs,library:viewLibrary,history:()=>viewHistory(),later:viewLater,liked:viewLiked,
    settings:viewSettings,stats:viewStats,channel:()=>viewChannel(arg),playlist:()=>viewPlaylist(arg)};
  (map[name]||viewHome)()}
addEventListener('hashchange',()=>{scrollMem[prevHash]=lastY;prevHash=location.hash;depth++;route()});
let lastY=0,barY=0;addEventListener('scroll',()=>{lastY=scrollY;
  const h=location.hash,d=scrollY-barY;
  if(h.startsWith('#watch')||h.startsWith('#shorts')||scrollY<60){document.body.classList.remove('hidebars');barY=scrollY;return}
  if(d>12){document.body.classList.add('hidebars');barY=scrollY}else if(d<-12){document.body.classList.remove('hidebars');barY=scrollY}},{passive:true});
$('sform').onsubmit=e=>{e.preventDefault();const q=$('q').value.trim();if(!q)return;const id=idFrom(q);$('q').blur();
  if(id){location.hash=/shorts\//.test(q)?'#shorts/'+id:'#watch/'+id;return}
  S.qhist=[q,...S.qhist.filter(x=>x!==q)].slice(0,15);save('mt_qhist',S.qhist);
  const nh='#search/'+encodeURIComponent(q);if(location.hash===nh)route();else location.hash=nh};
$('q').onfocus=()=>{if(!location.hash.startsWith('#search'))location.hash='#search'};
$('sopen').innerHTML=ic('search');$('bell').innerHTML=ic('bell');$('sback').innerHTML=ic('back');
$('sopen').onclick=()=>{document.querySelector('.top').classList.add('searching');$('q').focus()};
$('sback').onclick=()=>{document.querySelector('.top').classList.remove('searching');$('q').blur();if(location.hash.startsWith('#search'))history.back()};
$('bell').onclick=()=>{location.hash='#subs'};
/* voice search: Android app uses Google's speech recogniser; Chrome uses the Web Speech API */
{
  const mic=$('mic');mic.innerHTML=ic('mic');
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  const canApp=!!(app&&app.voiceSearch);
  mic.hidden=false;let watchdog=null;
  const done=text=>{mic.classList.remove('on');text=(text||'').trim();if(!text){toast('Không nghe rõ, thử lại nhé');return}$('q').value=text;$('sform').requestSubmit()};
  window.mtVoice=t=>{clearTimeout(watchdog);done(t)};
  window.mtVoicePartial=t=>{$('q').value=t};
  window.mtVoiceState=(st,code)=>{clearTimeout(watchdog);if(st==='listening'){mic.classList.add('on');$('q').value='';$('q').placeholder='Đang nghe…'}
    else{mic.classList.remove('on');$('q').placeholder='Tìm hoặc dán link';
      if(st==='fallback')return;toast(code===-1?'Máy chưa có ứng dụng nhận giọng nói. Cài/cập nhật app Google trên CH Play':code===9?'Cần cho phép dùng micro (Cài đặt điện thoại → Ứng dụng → MyTube → Quyền)':code===7||code===6?'Không nghe thấy gì, thử lại nhé':'Không nhận được giọng nói, thử lại nhé')}};
  let rec=null,sil=null;
  mic.onclick=()=>{
    if(mic.classList.contains('on')){try{canApp?app.voiceStop():rec&&rec.stop()}catch{}return}
    if(app&&!canApp){toast('Cần cập nhật app MyTube (APK) lên bản mới nhất trong Obtainium để dùng micro');return}
    if(canApp){toast('Đang mở micro…');try{app.voiceSearch()}catch(e){toast('Không mở được micro: '+e.message);return}
      clearTimeout(watchdog);watchdog=setTimeout(()=>{if(!mic.classList.contains('on')&&app.voiceDialog){try{app.voiceDialog()}catch{}}},4000);return}
    if(!SR){toast('Trình duyệt này không hỗ trợ tìm bằng giọng nói');return}
    try{rec=new SR();rec.lang='vi-VN';rec.interimResults=true;rec.maxAlternatives=1;let last='';
      mtVoiceState('listening');
      rec.onresult=e=>{const res=e.results[e.results.length-1];last=res[0].transcript;$('q').value=last;clearTimeout(sil);
        if(res.isFinal)done(last);else sil=setTimeout(()=>{try{rec.stop()}catch{}},1500)};
      rec.onerror=e=>{clearTimeout(sil);if(last)return done(last);mic.classList.remove('on');$('q').placeholder='Tìm hoặc dán link';toast(e.error==='not-allowed'?'Cần cho phép dùng micro':'Không nghe rõ, thử lại nhé')};
      rec.onend=()=>{clearTimeout(sil);if(mic.classList.contains('on')){if(last)done(last);else{mic.classList.remove('on');$('q').placeholder='Tìm hoặc dán link'}}};rec.start()}
    catch{mic.classList.remove('on');toast('Trình duyệt không hỗ trợ tìm bằng giọng nói')}};
}
addEventListener('pagehide',()=>P.savePos());
// in the Android app, pausing on leave is done natively (so the floating window keeps playing)
if(!app)document.addEventListener('visibilitychange',()=>{if(document.hidden)window.mtPause()});
window.mtToggle=()=>{const p=shortP&&location.hash.startsWith('#shorts')?shortP.p:P.yt;if(!p)return'';
  let st=-1;try{st=p.getPlayerState()}catch{}
  const playingNow=st===1||st===3;try{playingNow?p.pauseVideo():p.playVideo()}catch{}
  try{app&&app.setPlaying(!playingNow)}catch{}return playingNow?'paused':'playing'};

/* ---------- boot ---------- */
function boot(){
  const frag=location.hash;
  if(/access_token=|error=/.test(frag)){const p=new URLSearchParams(frag.slice(1));history.replaceState(null,'',location.pathname+location.search);
    if(p.get('error')){toast('Đăng nhập bị huỷ');}
    else if((p.get('state')||'').startsWith('app')){
      const intent=`intent://auth?t=${encodeURIComponent(p.get('access_token'))}&e=${encodeURIComponent(p.get('expires_in')||'3600')}#Intent;scheme=mytube;package=${PKG};end`;
      V.innerHTML=`<div class="authok"><h2>Đăng nhập thành công</h2><p style="color:var(--dim)">Quay lại ứng dụng MyTube để tiếp tục.</p><a class="btn pri" href="${esc(intent)}">Mở lại MyTube</a></div>`;
      renderMe();setTimeout(()=>{location.href=intent},300);return}
    else{setToken(p.get('access_token'),p.get('expires_in')).then(()=>{location.hash='#home'});renderMe();return}}
  renderMe();route();if(PR.notify)setTimeout(pushNotifyConfig,3000)}
boot();
}
