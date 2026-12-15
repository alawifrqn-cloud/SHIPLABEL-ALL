{
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rp=n=>Math.round(n||0).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const num=s=>{if(typeof s==='number')return Math.round(s);s=String(s||'').replace(/rp\.?/i,'').replace(/\s/g,'');s=s.replace(/[.,]\d{1,2}$/,'');return Number(s.replace(/[^\d]/g,''))||0};
const ls={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){toast('Penyimpanan browser penuh')}}};
let toastT;function toast(m){const el=$('#toast');el.textContent=m;el.style.display='block';clearTimeout(toastT);toastT=setTimeout(()=>el.style.display='none',Math.min(12000,3000+m.length*40))}
const HARI=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'],BULAN=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const fmtLong=s=>{const d=pd(s);return d?`${HARI[d.getDay()]}, ${pad(d.getDate())} ${BULAN[d.getMonth()]} ${d.getFullYear()}`:''};
const fmtShort=s=>{const d=pd(s);return d?`${pad(d.getDate())} ${BULAN[d.getMonth()].slice(0,3)} ${d.getFullYear()}`:''};
function pd(s){if(!s)return null;const m=String(s).match(/^(\d{4})-(\d{2})-(\d{2})/);return m?new Date(+m[1],m[2]-1,+m[3]):null}
const MON={JAN:0,FEB:1,MAR:2,APR:3,MAY:4,MEI:4,JUN:5,JUL:6,AUG:7,AGU:7,AGT:7,SEP:8,OCT:9,OKT:9,NOV:10,DEC:11,DES:11};
function toYmd(v){
  if(v==null||v==='')return '';
  if(v instanceof Date&&!isNaN(v))return ymd(v);
  if(typeof v==='number'&&v>20000&&v<80000){const d=new Date(Math.round((v-25569)*864e5));return ymd(new Date(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()))}
  const s=String(v).trim();let m;
  if(m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))return `${m[1]}-${pad(m[2])}-${pad(m[3])}`;
  if(m=s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})/)){const y=m[3].length===2?'20'+m[3]:m[3];return `${y}-${pad(m[2])}-${pad(m[1])}`}
  if(m=s.match(/(\d{1,2})\s+([A-Za-z]{3})[A-Za-z]*\s+(\d{4})/)){const mo=MON[m[2].toUpperCase()];if(mo!=null)return `${m[3]}-${pad(mo+1)}-${pad(m[1])}`}
  return '';
}
const cell=v=>v instanceof Date?v:String(v??'').replace(/\s+/g,' ').trim();

/* ---------- katalog harga SRP ---------- */
const PL=window.PRICELIST||{items:[]},BUILTIN=window.BUILTIN||[];
let idx=new Map();
(function(){const manual=ls.get('lrd_prices',[]);const add=(e,keys)=>{for(const k of keys){const kk=String(k||'').trim().toLowerCase();if(kk&&!idx.has(kk))idx.set(kk,e)}};
  for(const p of manual)add({nama:p.nama,harga:p.harga},[p.nama,p.kode]);
  for(const x of PL.items)add({nama:x.n,harga:x.s||0},[x.n,...(x.a||[]),...(x.k||[])]);
  for(const n of BUILTIN)add({nama:n,harga:0},[n]);})();
const price=name=>{const f=idx.get(String(name||'').trim().toLowerCase());return f&&f.harga||0};

/* ---------- nama & pencocokan ---------- */
function norm(s){return String(s||'').toUpperCase().replace(/@/g,'').replace(/[^A-Z]+/g,' ').replace(/\s+/g,' ').trim()}
function cands(remark){
  let r=String(remark||'').trim().replace(/^KOL\s*/i,'');
  const out=[];const main=r.split('(')[0].split(' - ')[0].trim();
  if(main)out.push({s:main,h:/[_.@]|^[a-z0-9]+$/.test(main)&&!/\s/.test(main)});
  for(const m of r.matchAll(/\(([^)]*)\)/g)){const p=m[1].trim();if(!p||/\/|\d{3,}|HARI/i.test(p))continue;out.push({s:p,h:/[_.@]/.test(p)&&!/\s/.test(p)})}
  return out;
}
function bigr(s){const a=[];for(let i=0;i<s.length-1;i++)a.push(s.slice(i,i+2));return a}
function dice(a,b){if(a===b)return 1;if(a.length<2||b.length<2)return 0;const A=bigr(a),B=bigr(b);const m=new Map();A.forEach(x=>m.set(x,(m.get(x)||0)+1));let n=0;B.forEach(x=>{const c=m.get(x);if(c){n++;m.set(x,c-1)}});return 2*n/(A.length+B.length)}
function handlesIn(t){const o=[];const s=String(t||'');for(const m of s.matchAll(/@([A-Za-z0-9_.]{3,})/g))o.push(m[1]);for(const w of s.split(/[\s()]+/))if(/[_.]/.test(w)&&/[a-z]/i.test(w)&&w.length>=4)o.push(w.replace(/^@/,''));return o.map(h=>h.toLowerCase().replace(/[^a-z0-9]/g,''))}
function sim(name,c){
  const a=norm(name),b=norm(c.s);if(!a||!b)return 0;
  const A=a.replace(/ /g,''),B=b.replace(/ /g,'');
  if(c.h){
    const H=c.s.toLowerCase().replace(/[^a-z0-9]/g,''),HL=B;
    if(handlesIn(name).includes(H))return 1;
    if(A===HL)return 1;
    const toks=a.split(' ').filter(t=>t.length>=3);const hit=toks.filter(t=>HL.includes(t));
    let v=0;
    if(hit.length>=2)v=0.93;else if(hit.some(t=>t.length>=5))v=0.88;else if(hit.some(t=>t.length===4))v=0.82;
    if(A.length>=4&&HL.length>=4&&(HL.startsWith(A)||A.startsWith(HL)))v=Math.max(v,0.86);
    return Math.max(v,dice(A,HL)*0.9);
  }
  if(A===B)return 1;
  const ta=a.split(' '),tb=b.split(' ');const [s,l]=ta.length<=tb.length?[ta,tb]:[tb,ta];
  if(s.length>=2&&s.every(t=>l.includes(t)))return 0.92;
  return dice(A,B);
}
let FQ=null,FQn=-1;
function freq(){const n=Object.keys(notes).length;if(FQ&&FQn===n)return FQ;FQ=new Map();FQn=n;for(const x of Object.values(notes))for(const c of cands(x.remark))if(!c.h){const k=norm(c.s);FQ.set(k,(FQ.get(k)||0)+1)}return FQ}
function bestSim(name,remark){let best=0,via='';const f=freq();for(const c of cands(remark)){let v=sim(name,c);if(!c.h&&(f.get(norm(c.s))||0)>=3)v=Math.min(v,0.8);if(v>best){best=v;via=c.h&&v<1?'ig':''}}return {v:best,via}}
const SURE=0.9,MAYBE=0.78;
/* ---------- baca file ---------- */
let xP=null;
function loadXLSX(){if(window.XLSX)return Promise.resolve();return xP||(xP=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';s.onload=ok;s.onerror=()=>{xP=null;no(new Error('Butuh koneksi internet untuk membaca file Excel'))};document.head.appendChild(s)}))}
async function readRows(f){
  const buf=await f.arrayBuffer();
  const head=new TextDecoder().decode(buf.slice(0,2000));
  if(/Excel Workbook Frameset|<frameset/i.test(head))throw new Error(T_FRAMESET());
  if(/^\s*</.test(head)&&/<table|<tr/i.test(head+'<tr')){
    // file .xls dari sistem sebenarnya HTML: baca sendiri tanpa SheetJS
    const doc=new DOMParser().parseFromString(new TextDecoder().decode(buf),'text/html');
    let best=null,bn=0;for(const tb of doc.querySelectorAll('table')){const n=tb.querySelectorAll('tr').length;if(n>bn){bn=n;best=tb}}
    if(best){const rows=[];for(const tr of best.querySelectorAll('tr')){const r=[];for(const c of tr.querySelectorAll('td,th')){r.push(cell(c.textContent));const sp=+c.getAttribute('colspan')||1;for(let i=1;i<sp;i++)r.push('')}rows.push(r)}
      if(detect(rows))return rows}
  }
  await loadXLSX();
  const wb=XLSX.read(buf,{type:'array',cellDates:true});
  const ws=wb.Sheets[wb.SheetNames[0]];
  return XLSX.utils.sheet_to_json(ws,{header:1,raw:true,defval:''}).map(r=>r.map(cell));
}
function findHead(rows,test){for(let i=0;i<Math.min(rows.length,15);i++){const u=rows[i].map(c=>String(c).toUpperCase());if(test(u))return i}return -1}
function detect(rows){
  let h;
  if((h=findHead(rows,u=>u.includes('TI NO')&&u.includes('ITEM NAME')))>=0)return {type:'TS',h};
  if((h=findHead(rows,u=>u.includes('IA_NO')))>=0)return {type:'IO',h};
  if((h=findHead(rows,u=>u.includes('NAMA PENERIMA')&&u.includes('RESI')))>=0)return {type:'RESI',h};
  if((h=findHead(rows,u=>u.some(c=>/^NOMOR\s*#/.test(c))&&u.includes('KETERANGAN')))>=0)return {type:'SI',h};
  return null;
}
function parseFile(rows){
  const d=detect(rows);if(!d)return null;
  const H=rows[d.h].map(c=>String(c).toUpperCase().trim());const col=n=>H.indexOf(n);const body=rows.slice(d.h+1);
  const out=[];
  if(d.type==='TS'){const c={no:col('TI NO'),date:col('TI DATE'),item:col('ITEM NAME'),qty:col('QTY'),rem:col('REMARK'),ref:col('REFERENCE NO')};const by={};
    for(const r of body){const no=r[c.no];if(!/^TS/i.test(no))continue;const n=by[no]||(by[no]={type:'TS',no,date:toYmd(r[c.date]),ref:r[c.ref]||'',remark:r[c.rem]||'',items:[]});
      if(r[c.item])n.items.push({name:r[c.item],qty:num(String(r[c.qty]).replace(/\.0+$/,''))||1})}
    out.push(...Object.values(by))}
  if(d.type==='IO'){const c={no:col('IA_NO'),date:col('IA_DATE'),rem:col('REMARK'),ref:col('REFERENCE_NO')};
    for(const r of body){const no=r[c.no];if(!/^IO/i.test(no))continue;out.push({type:'IO',no,date:toYmd(r[c.date]),ref:r[c.ref]||'',remark:r[c.rem]||'',items:[]})}}
  if(d.type==='SI'){const ci=H.findIndex(x=>/^NOMOR\s*#/.test(x)),cd=col('TANGGAL'),ck=col('KETERANGAN'),cb=col('NAMA BARANG'),cq=col('KUANTITAS');const by={};
    for(const r of body){const no=String(r[ci]||'').trim();if(!/^SI/i.test(no))continue;
      const n=by[no]||(by[no]={type:'SI',no,date:toYmd(r[cd]),ref:'',remark:r[ck]||'',items:[]});
      if(cb>=0&&r[cb])n.items.push({name:r[cb],qty:num(String(r[cq]).replace(/\.0+$/,''))||1})}
    out.push(...Object.values(by))}
  if(d.type==='RESI'){const c={nama:col('NAMA PENERIMA'),resi:col('RESI'),harga:col('HARGA BARANG'),date:col('TANGGAL ENTRY')};
    for(const r of body){const no=r[c.resi];if(!no)continue;out.push({nama:r[c.nama],resi:String(no),harga:num(r[c.harga]),date:toYmd(r[c.date])})}}
  return {type:d.type,rows:out};
}
function addNotes(res,file){for(const n of res.rows){const o=notes[n.no];if(o&&o.items&&o.items.length&&!(n.items&&n.items.length))n.items=o.items;notes[n.no]=n}meta[res.type]={file,at:ymd(new Date()),n:res.rows.length};ls.set('sl_notes',notes);ls.set('sl_meta',meta)}
function addResi(rows,file){for(const r of rows)resi[r.resi]=r;meta.RESI={file,at:ymd(new Date()),n:rows.length};ls.set('sl_resi',resi);ls.set('sl_meta',meta)}

/* ---------- alamat dari WA ---------- */
function splitBlock(t){return String(t||'').replace(/[ \t\u00a0]+(?=(alamat[^:\n]{0,25}:|no\.?\s*(telp|telpon|telepon|tlp|tlpn|hp|wa)\b[^:\n]{0,8}:))/gi,'\n')}
function parseWA(txt){
  const lines=splitBlock(txt).replace(/\r/g,'').split('\n').map(l=>l.replace(/^\s*\[[^\]]*\]\s*[^:]{1,40}:\s*/,'').replace(/^\s*\d{1,2}[.:]\d{2}\s*$/,'').trimEnd());
  const res=[];let cur=null,mode=null;const val=l=>l.slice(l.indexOf(':')+1).trim();
  for(const l of lines){const t=l.trim();if(!t)continue;
    if(/^nama\s*(penerima)?\s*:/i.test(t)){cur={nama:val(t),alamat:[],telp:''};res.push(cur);mode='nama';continue}
    if(!cur)continue;
    if(/^alamat[^:]*:/i.test(t)){const v=val(t);if(v)cur.alamat.push(v);mode='alamat';continue}
    if(/^(no\.?\s*)?(telp|telpon|telepon|hp|wa|tlp|tlpn)[^:]*:/i.test(t)){cur.telp=val(t).replace(/\s+\d{1,2}[.:]\d{2}$/,'');mode='telp';continue}
    if(mode==='alamat')cur.alamat.push(t)}
  return res.filter(p=>p.nama).map(p=>({nama:p.nama,alamat:p.alamat.join(' ').replace(/\s+/g,' ').replace(/\s+,/g,',').trim(),telp:p.telp}));
}
function months(){const s=new Set(allNotes().map(n=>n.date.slice(0,7)).filter(Boolean));return [...s].sort().reverse()}
function assign(list,pre){
  // resi -> nota, satu lawan satu (pre = resi yang sudah dipakai)
  const R=Object.values(resi);const res={};const usedR=new Set(pre||[]);const usedN=new Set();
  for(const [no,r] of Object.entries(manual)){if(r&&!(pre&&pre.has(r))){res[no]={resi:resi[r]||{resi:r,nama:'',date:'',typed:true},why:'manual'};usedR.add(r)}usedN.add(no)}
  const pairs=[];
  for(const n of list){if(usedN.has(n.no))continue;
    const ln=links.filter(l=>l.no===n.no);
    for(const r of R){if(usedR.has(r.resi))continue;
      let v=0,via='';for(const l of ln){const s=sim(r.nama,{s:l.nama});if(s>v){v=s;via='label'}}
      const b=bestSim(r.nama,n.remark);if(b.v>v){v=b.v;via=b.via}
      if(r.date&&n.date&&r.date<n.date)v-=0.05;
      if(v>=MAYBE)pairs.push({no:n.no,r,v,via})}}
  pairs.sort((a,b)=>b.v-a.v);
  for(const p of pairs){if(usedN.has(p.no)||usedR.has(p.r.resi))continue;res[p.no]={resi:p.r,v:p.v,why:p.via};usedN.add(p.no);usedR.add(p.r.resi)}
  return {res,free:R.filter(r=>!usedR.has(r.resi))};
}
function jsonp(url){return new Promise((ok,no)=>{const cb='__sl'+Date.now()+Math.floor(Math.random()*1e4);const sc=document.createElement('script');const t=setTimeout(()=>{clean();no(new Error('tidak ada jawaban'))},10000);
  function clean(){clearTimeout(t);delete window[cb];sc.remove()}
  window[cb]=d=>{clean();ok(d)};sc.onerror=()=>{clean();no(new Error('alamat Web App tidak bisa dibuka'))};sc.src=url+(url.includes('?')?'&':'?')+'cb='+cb+'&_='+Date.now();document.head.appendChild(sc)})}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
