{
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rp=n=>Math.round(n||0).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const num=s=>{if(typeof s==='number')return Math.round(s);s=String(s||'').replace(/rp\.?/i,'').replace(/\s/g,'');s=s.replace(/[.,]\d{1,2}$/,'');return Number(s.replace(/[^\d]/g,''))||0};
const ls={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){toast('Penyimpanan browser penuh')}}};
let toastT;function toast(m){const el=$('#status');el.textContent=m;el.style.display='block';clearTimeout(toastT);toastT=setTimeout(()=>el.style.display='none',4000)}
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

/* ---------- penyimpanan ---------- */
let notes=ls.get('sl_notes',{});      // no -> {type,no,date,ref,remark,items:[{name,qty}]}
let meta=ls.get('sl_meta',{});        // TS/IO/SI -> {file,at,n}
let resi=ls.get('sl_resi',{});        // resi -> {nama,resi,harga,date}
let manual=ls.get('sl_manual',{});    // no -> resi | '' (dilepas)
let links=ls.get('sl_links',[]);      // {nama,no,at}
let insOv=ls.get('sl_ins',{});        // key -> angka
let pick=ls.get('sl_pick',{});
let itemsOv=ls.get('sl_items',{}); // key -> [{name,qty}] barang yang diubah manual        // nama alamat -> no nota pilihan manual
let skip=ls.get('sl_skip',{});        // key -> true (tidak dicetak)
let opt=Object.assign({paper:'a5'},ls.get('sl_opt',{}));
let pengirim=ls.get('lrd_pengirim','PT. DENKA PRATAMA INDONESIA\nTelp : (021) 6250277/087861768258');

/* ---------- baca file ---------- */
let xP=null;
function loadXLSX(){if(window.XLSX)return Promise.resolve();return xP||(xP=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';s.onload=ok;s.onerror=()=>{xP=null;no(new Error('Butuh koneksi internet untuk membaca file Excel'))};document.head.appendChild(s)}))}
async function readRows(f){
  await loadXLSX();
  const wb=XLSX.read(await f.arrayBuffer(),{type:'array',cellDates:true});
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
  if(d.type==='SI'){const ci=H.findIndex(x=>/^NOMOR\s*#/.test(x)),cd=col('TANGGAL'),ck=col('KETERANGAN');let grp='';
    for(const r of body){const no=String(r[ci]||'');
      if(!/^SI/i.test(no)){const t=r.filter(x=>x!=='').map(String);if(t.length===1&&!/^\d/.test(t[0]))grp=t[0];continue}
      const k=r[ck]||'';
      out.push({type:'SI',no,date:toYmd(r[cd]),ref:'',remark:k,items:[]})}}
  if(d.type==='RESI'){const c={nama:col('NAMA PENERIMA'),resi:col('RESI'),harga:col('HARGA BARANG'),date:col('TANGGAL ENTRY')};
    for(const r of body){const no=r[c.resi];if(!no)continue;out.push({nama:r[c.nama],resi:String(no),harga:num(r[c.harga]),date:toYmd(r[c.date])})}}
  return {type:d.type,rows:out};
}
async function handleFiles(files,want){
  const msgs=[];const lastBy=[];
  for(const f of files){
    try{
      const res=parseFile(await readRows(f));
      if(!res){msgs.push(`${f.name}: format tidak dikenali`);continue}
      if(want==='nota'&&res.type==='RESI'){addResi(res.rows,f.name);msgs.push(`${f.name}: file resi, dipindah ke Track (${res.rows.length} resi)`);continue}
      if(want==='resi'&&res.type!=='RESI'){addNotes(res,f.name);msgs.push(`${f.name}: file ${res.type}, disimpan sebagai nota`);continue}
      if(res.type==='RESI'){addResi(res.rows,f.name);msgs.push(`✓ ${res.rows.length} resi`)}
      else{addNotes(res,f.name);msgs.push(`✓ ${res.type} · ${res.rows.length} nota`);const ds=res.rows.map(n=>n.date).filter(Boolean).sort();if(ds.length)lastBy.push(ds[ds.length-1])}
    }catch(e){msgs.push(`${f.name}: ${e.message}`)}
  }
  if(lastBy.length){lastBy.sort();opt.from=lastBy[0];opt.to=lastBy[lastBy.length-1];ls.set('sl_opt',opt)}
  renderAll();toast(msgs.join(' · '));
}
function addNotes(res,file){for(const n of res.rows)notes[n.no]=n;meta[res.type]={file,at:ymd(new Date()),n:res.rows.length};ls.set('sl_notes',notes);ls.set('sl_meta',meta)}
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

/* ---------- PRINT ---------- */
const allNotes=()=>Object.values(notes);
const inRange=n=>(!opt.from||n.date>=opt.from)&&(!opt.to||n.date<=opt.to);
function latest(){let m='';for(const n of allNotes())if(n.date>m)m=n.date;return m}
const daysBefore=(s,k)=>{const d=pd(s);if(!d)return '';d.setDate(d.getDate()-k);return ymd(d)};
function buildPreview(){
  const addr=parseWA($('#wa').value);
  const printed=new Map(links.map(l=>[l.no,l.at]));
  const pool=allNotes().filter(inRange);
  const used=new Set();const rows=[];
  // pasangan terbaik dulu supaya satu nota tidak dipakai dua alamat
  const pairs=[];
  addr.forEach((a,i)=>{const pk=pick[a.nama];
    if(pk==='__none')return;
    if(pk&&notes[pk]){pairs.push({i,no:pk,v:3});return}
    for(const n of pool){let v=bestSim(a.nama,n.remark).v;if(printed.has(n.no))v-=0.001;if(v>=MAYBE)pairs.push({i,no:n.no,v})}});
  pairs.sort((x,y)=>y.v-x.v);const got={};
  for(const p of pairs){if(got[p.i]!=null||used.has(p.no))continue;got[p.i]=p;used.add(p.no)}
  addr.forEach((a,i)=>{const p=got[i];const n=p?notes[p.no]:null;
    const st=pick[a.nama]==='__none'?'free':!n?'none':(p.v>=SURE?'ok':'maybe');
    rows.push({key:'a:'+a.nama,a,n,status:st})});
  for(const r of rows){const k=r.key;
    r.items=itemsOv[k]?itemsOv[k].map(x=>({...x})):(r.n?r.n.items.map(x=>({...x})):[]);
    r.auto=r.items.reduce((s,it)=>s+price(it.name)*(Number(it.qty)||1),0);
    r.ins=insOv[k]!=null?insOv[k]:r.auto;
    r.print=!!r.a&&(skip[k]==null?r.status!=='none':!skip[k])}
  const free=pool.filter(n=>!used.has(n.no)).sort((a,b)=>a.date===b.date?(a.no<b.no?1:-1):(a.date<b.date?1:-1)).slice(0,250);
  return {rows,addr,free,printed};
}
let PV={rows:[]};
const ST={ok:['g','Sesuai'],maybe:['y','Perlu dicek'],none:['r','Nota tidak ditemukan'],wait:['y','Menunggu alamat'],free:['n','Tanpa nota']};
const optNote=(n,sel)=>`<option value="${esc(n.no)}"${sel?' selected':''}>${esc(n.no)} · ${esc(fmtShort(n.date))} · ${esc(String(n.remark).replace(/^KOL\s*/i,'').slice(0,38))}</option>`;
function renderPrint(){
  PV=buildPreview();const {rows,addr}=PV;
  const nA=rows.filter(r=>r.status==='ok').length;
  $('#wa-st').innerHTML=addr.length?`<span class="ok">✓ ${nA}</span> <span class="hint">dari ${addr.length} alamat</span>`:'';
  const m=['TS','IO','SI'].filter(t=>meta[t]);
  const cnt={TS:0,IO:0,SI:0};for(const n of allNotes())if(inRange(n))cnt[n.type]++;
  $('#nota-st').innerHTML=m.length?`<span class="ok">✓ ${['TS','IO','SI'].map(t=>meta[t]?t+' '+cnt[t]:'').filter(Boolean).join(' · ')}</span> <span class="hint">nota dalam rentang</span>`:'';
  $('#rng').style.display=m.length?'flex':'none';$('#d-from').value=opt.from||'';$('#d-to').value=opt.to||'';
  const tb=$('#pv');
  if(!rows.length){tb.innerHTML=`<tr><td colspan="6" class="hint" style="padding:16px 8px">Paste alamat dan drop file TS / IO / SI untuk mulai.</td></tr>`}
  else tb.innerHTML=rows.map((r,i)=>{const [c,t]=ST[r.status];
    const nm=r.a?esc(r.a.nama):esc(cands(r.n.remark).map(c=>c.s).join(' / ')||r.n.remark);
    let notaCell,barang;
    if(r.a){
      notaCell=`<select data-i="${i}" class="pk" aria-label="Nota untuk ${esc(r.a.nama)}" style="width:100%">${r.n?'':'<option value="">Pilih nota…</option>'}${r.n?optNote(r.n,true):''}<option value="__none"${r.status==='free'?' selected':''}>Tanpa nota</option>${PV.free.map(n=>optNote(n,false)).join('')}</select>${r.n?`<div class="sub">${esc(r.n.no)}${PV.printed.has(r.n.no)?' · sudah dicetak '+esc(fmtShort(PV.printed.get(r.n.no))):''}</div>`:''}`;
      if(!r.items.length)r.items.push({name:'',qty:1});
      barang=r.items.map((it,j)=>{const h=price(it.name);return `<div class="it"><input list="dl-barang" class="bi" data-i="${i}" data-j="${j}" value="${esc(it.name)}" aria-label="Nama barang" placeholder="Ketik nama barang"><input class="bq" type="number" min="1" data-i="${i}" data-j="${j}" value="${esc(it.qty||1)}" aria-label="Jumlah"><button type="button" class="sm bx" data-i="${i}" data-j="${j}" aria-label="Hapus barang">×</button></div><div class="sub" style="margin:-2px 0 6px">${it.name?(h?'SRP Rp '+rp(h):'<span class="err">harga belum ada, isi asuransi manual</span>'):''}</div>`}).join('')+`<button type="button" class="sm ba" data-i="${i}">+ barang</button>`;
    }else{
      notaCell=`${esc(r.n.no)}<div class="sub">${esc(fmtShort(r.n.date))}</div>`;
      barang=`<div class="sub">${r.items.map(it=>esc(it.name)+(it.qty>1?' × '+it.qty:'')).join('<br>')}</div>`;
    }
    return `<tr><td>${r.a?`<input type="checkbox" data-i="${i}" class="ck" ${r.print?'checked':''} aria-label="Cetak ${esc(r.a.nama)}" style="width:20px;height:20px">`:''}</td>
      <th scope="row">${nm}${r.a?`<div class="sub">${esc(r.a.alamat.slice(0,70))}${r.a.alamat.length>70?'…':''}</div>`:''}</th>
      <td>${notaCell}</td><td>${barang}</td>
      <td class="num">${r.a?`<input class="ins" data-i="${i}" inputmode="numeric" value="${rp(r.ins)}" aria-label="Asuransi">${insOv[r.key]!=null?`<div><button type="button" class="sm rs-ins" data-i="${i}" style="margin-top:4px">Hitung ulang</button></div>`:''}`:(r.ins?rp(r.ins):'')}</td>
      <td><span class="st ${c}">${t}</span></td></tr>`}).join('');
  const nP=rows.filter(r=>r.print).length;
  $('#pv-info').textContent=rows.length?`${nP} label dicetak`:'';
  renderPages();
}
function paper(){return opt.paper==='th'?{W:150,H:100,per:1}:{W:148,H:210,per:3}}
function labelHTML(r){
  return `<div class="lbl"><div class="top"><div class="from"><b>PENGIRIM :</b><br>${esc(pengirim).replace(/\n/g,'<br>')}</div>
  <div class="asr"><small>ASURANSI</small><b>${rp(r.ins)}</b></div></div>
  <div class="to"><div class="tag">PENERIMA :</div><div class="nm">${esc(r.a.nama)}</div><div>${esc(r.a.alamat)}</div><div class="tl">Telp: ${esc(r.a.telp)}</div></div></div>`;
}
function renderPages(){
  const {W,H,per}=paper();$('#pagesize').textContent=`@page{size:${W}mm ${H}mm;margin:0}`;
  $('#p-a5').classList.toggle('on',opt.paper!=='th');$('#p-th').classList.toggle('on',opt.paper==='th');
  const list=PV.rows.filter(r=>r.print);const el=$('#pages');
  if(!list.length){el.innerHTML='<p class="hint">Label muncul di sini.</p>';el.style.zoom=1;$('#print-info').textContent='';return}
  const fs=(opt.paper==='th'?4.3:4.1).toFixed(2);let out='';
  for(let i=0;i<list.length;i+=per){const g=list.slice(i,i+per);
    out+=`<div class="page" style="width:${W}mm;height:${H}mm;padding:4mm;gap:4mm;--fs:${fs}mm">${g.map(labelHTML).join(per>1?'<div class="cut"></div>':'')}${per>1&&g.length<per?'<div class="cut"></div><div style="flex:'+(per-g.length)+'"></div>':''}</div>`}
  el.innerHTML=out;
  const box=$('#scale').clientWidth||360;const pw=W*3.78;el.style.zoom=Math.min(1,(box-4)/pw);
  const n=Math.ceil(list.length/per);$('#print-info').textContent=`${list.length} label · ${n} lembar ${opt.paper==='th'?'thermal 150 × 100 mm':'A5'}`;
}
$('#wa').value=ls.get('sl_wa','');
$('#wa').addEventListener('input',()=>{ls.set('sl_wa',$('#wa').value);renderPrint()});
$('#wa-clear').onclick=()=>{$('#wa').value='';ls.set('sl_wa','');insOv={};skip={};pick={};itemsOv={};ls.set('sl_ins',insOv);ls.set('sl_skip',skip);ls.set('sl_pick',pick);ls.set('sl_items',itemsOv);renderPrint()};
const saveItems=r=>{itemsOv[r.key]=r.items.filter(x=>x.name||x.qty);ls.set('sl_items',itemsOv)};
$('#pv').addEventListener('change',e=>{const t=e.target;const r=PV.rows[+t.dataset.i];if(!r)return;
  if(t.classList.contains('ck')){skip[r.key]=!t.checked;ls.set('sl_skip',skip);renderPrint()}
  if(t.classList.contains('pk')){if(t.value)pick[r.a.nama]=t.value;else delete pick[r.a.nama];delete itemsOv[r.key];delete insOv[r.key];delete skip[r.key];ls.set('sl_pick',pick);ls.set('sl_items',itemsOv);ls.set('sl_ins',insOv);ls.set('sl_skip',skip);renderPrint()}
  if(t.classList.contains('bi')){r.items[+t.dataset.j].name=t.value.trim();saveItems(r);delete insOv[r.key];ls.set('sl_ins',insOv);renderPrint()}
  if(t.classList.contains('bq')){r.items[+t.dataset.j].qty=Math.max(1,num(t.value));saveItems(r);delete insOv[r.key];ls.set('sl_ins',insOv);renderPrint()}
  if(t.classList.contains('ins')){insOv[r.key]=num(t.value);ls.set('sl_ins',insOv);renderPrint()}});
$('#pv').addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const r=PV.rows[+t.dataset.i];if(!r)return;
  if(t.classList.contains('ba')){r.items.push({name:'',qty:1});itemsOv[r.key]=r.items;ls.set('sl_items',itemsOv);if(skip[r.key]==null){skip[r.key]=false;ls.set('sl_skip',skip)}renderPrint();const ins=document.querySelectorAll(`.bi[data-i="${t.dataset.i}"]`);ins[ins.length-1]?.focus()}
  if(t.classList.contains('bx')){r.items.splice(+t.dataset.j,1);itemsOv[r.key]=r.items;ls.set('sl_items',itemsOv);delete insOv[r.key];ls.set('sl_ins',insOv);renderPrint()}
  if(t.classList.contains('rs-ins')){delete insOv[r.key];ls.set('sl_ins',insOv);renderPrint()}});
['d-from','d-to'].forEach(id=>$('#'+id).addEventListener('change',e=>{opt[id==='d-from'?'from':'to']=e.target.value;ls.set('sl_opt',opt);renderPrint()}));
$('#p-a5').onclick=()=>{opt.paper='a5';ls.set('sl_opt',opt);renderPages()};
$('#p-th').onclick=()=>{opt.paper='th';ls.set('sl_opt',opt);renderPages()};
$('#pengirim').value=pengirim;$('#pengirim').addEventListener('input',e=>{pengirim=e.target.value;ls.set('lrd_pengirim',pengirim);renderPages()});
const inFrame=(()=>{try{return window.top!==window.self}catch(e){return true}})();
$('#btn-print').onclick=()=>{
  const list=PV.rows.filter(r=>r.print);if(!list.length){toast('Belum ada label untuk dicetak');return}
  if(inFrame){toast('Print tidak jalan di preview. Buka link SHIPLABEL langsung di Chrome.');return}
  $('#pages').style.zoom=1;window.print();renderPages();
  const at=ymd(new Date());for(const r of list)if(r.n)links.push({nama:r.a.nama,no:r.n.no,at});
  links=links.slice(-500);ls.set('sl_links',links);toast(`${list.length} label dicetak`);
};
$('#btn-word').onclick=()=>{
  const list=PV.rows.filter(r=>r.print);if(!list.length){toast('Belum ada label');return}
  const td='font-family:Calibri,Arial,sans-serif;font-size:10.5pt;vertical-align:top;color:#000;';
  const body=list.map(r=>`<table style="border-collapse:collapse;width:12.8cm;margin:0 0 10pt 0;border:1px solid #000;page-break-inside:avoid" cellpadding="0" cellspacing="0"><tr><td style="${td}padding:4pt 6pt"><b>PENGIRIM :</b><br>${esc(pengirim).replace(/\n/g,'<br>')}</td><td style="${td}width:3cm;padding:4pt 6pt;border-left:1px solid #000;border-bottom:1px solid #000">ASURANSI<br>${rp(r.ins)}</td></tr><tr><td colspan="2" style="${td}padding:0 6pt 6pt 6pt"><b>PENERIMA :</b><br>Nama : ${esc(r.a.nama)}<br>Alamat Pengiriman : ${esc(r.a.alamat)}<br>No Telpon : ${esc(r.a.telp)}</td></tr></table>`).join('');
  const doc=`<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><style>@page WordSection1{size:14.8cm 21.0cm;margin:1cm}div.WordSection1{page:WordSection1}</style></head><body><div class="WordSection1">${body}</div></body></html>`;
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+doc],{type:'application/msword'}));a.download=`Label Resi ${ymd(new Date())}.doc`;a.click();
};

/* ---------- TRACK ---------- */
function months(){const s=new Set(allNotes().map(n=>n.date.slice(0,7)).filter(Boolean));return [...s].sort().reverse()}
function assign(list){
  // resi -> nota, satu lawan satu
  const R=Object.values(resi);const res={};const usedR=new Set();const usedN=new Set();
  for(const [no,r] of Object.entries(manual)){if(r&&resi[r]){res[no]={resi:resi[r],why:'manual'};usedR.add(r)}usedN.add(no)}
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
let TR=null;
function trackData(){
  const mo=$('#month').value;const list=allNotes().filter(n=>n.date.startsWith(mo)).sort((a,b)=>a.date===b.date?(a.no<b.no?-1:1):(a.date<b.date?-1:1));
  const {res,free}=assign(list);
  const last=list.length?list[list.length-1].date:'';const from=opt.range==='all'?'':daysBefore(last,6);
  const rows=list.filter(n=>!from||n.date>=from||res[n.no]).map(n=>{const m=res[n.no];let st;
    if(m){if(m.why==='manual'||m.v>=SURE)st=m.why==='ig'?['y','Sesuai via akun IG: '+m.resi.nama]:['g','Sesuai'];else st=m.why==='ig'?['y','Sesuai via akun IG: '+m.resi.nama]:['y','Nama mirip: '+m.resi.nama]}
    else st=/^KOL/i.test(n.remark)?['n','Belum ada resi']:['n','Isi manual'];
    return {n,resi:m?m.resi.resi:'',eksp:m?'JNE':'',st}});
  return {mo,rows,free};
}
function renderTrack(){
  const ms=months();const cur=$('#month').value;
  $('#month').innerHTML=ms.map(m=>{const [y,mm]=m.split('-');return `<option value="${m}">${BULAN[mm-1]} ${y}</option>`}).join('')||'<option value="">—</option>';
  if(ms.includes(cur))$('#month').value=cur;
  const m=['TS','IO','SI'].filter(t=>meta[t]);
  $('#nota-sum').textContent=m.length?`${m.join(' · ')} sudah tersimpan`:'Belum ada nota';
  $('#nota-sum2').textContent=m.length?`Diupload di menu Print, ${fmtShort(m.map(t=>meta[t].at).sort().pop())}. Tidak perlu upload ulang.`:'Upload file TS / IO / SI di menu Print.';
  const nR=Object.keys(resi).length;$('#resi-st').innerHTML=nR?`<span class="ok">✓ ${nR} resi</span>`:'';
  TR=trackData();const {rows,free}=TR;
  const c={g:0,y:0,n:0};rows.forEach(r=>c[r.st[0]]++);
  $('#sum').innerHTML=`<span><b>${c.g}</b> resi sesuai</span><span><b style="color:#6b4b00">${c.y}</b> perlu dicek</span><span><b>${c.n}</b> belum ada resi</span><span><b>${free.length}</b> resi belum terpakai</span>`;
  const sel=r=>`<select data-no="${esc(r.n.no)}" class="rs" aria-label="Pilih resi"><option value="">${r.resi?'Ganti / lepas…':'Pilih resi…'}</option>${r.resi?'<option value="-">Lepas resi</option>':''}${free.map(f=>`<option value="${esc(f.resi)}">${esc(f.nama)} · ${esc(f.resi)}</option>`).join('')}</select>`;
  const tbl=(type,title,sub,withRef)=>{const rs=rows.filter(r=>r.n.type===type);
    const head=['Tanggal','No nota',...(withRef?['Reference no']:[]),'Remark','No resi','Ekspedisi','Status'];
    const w=withRef?[12,14,11,27,15,7,14]:[13,16,32,16,8,15];
    const body=rs.map(r=>`<tr><td>${esc(fmtShort(r.n.date))}</td><th scope="row">${esc(r.n.no)}</th>${withRef?`<td>${esc(r.n.ref)}</td>`:''}<td>${esc(r.n.remark)}</td><td style="font-variant-numeric:tabular-nums">${esc(r.resi)}${(r.st[0]!=='g'&&(free.length||r.resi))?'<div>'+sel(r)+'</div>':''}</td><td>${esc(r.eksp)}</td><td><span class="st ${r.st[0]}">${esc(r.st[1])}</span></td></tr>`).join('')||`<tr><td colspan="${head.length}" class="hint">Belum ada nota ${type} bulan ini.</td></tr>`;
    return `<div style="display:flex;flex-direction:column;gap:8px;margin-top:20px"><div class="head" style="align-items:center"><div><h2>${title}</h2><span class="hint">${sub}</span></div><button type="button" data-copy="${type}">Salin manual</button></div>
      <div class="scroll"><table class="t" style="min-width:900px"><thead><tr>${head.map((h,i)=>`<th scope="col" style="width:${w[i]}%">${h}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div></div>`};
  $('#tables').innerHTML=tbl('IO','Tabel IO',`${rows.filter(r=>r.n.type==='IO').length} nota`,true)+tbl('TS','Tabel TS (peminjaman)',`${rows.filter(r=>r.n.type==='TS').length} nota`,true)+tbl('SI','Tabel SI (faktur)',`${rows.filter(r=>r.n.type==='SI').length} nota`,false);
}
function sheetRows(type){return TR.rows.filter(r=>r.n.type===type).map(r=>type==='SI'?[fmtLong(r.n.date),r.n.no,r.n.remark,r.resi,r.eksp]:[fmtLong(r.n.date),r.n.no,r.n.ref,r.n.remark,r.resi,r.eksp])}
$('#tables').addEventListener('click',async e=>{const b=e.target.closest('[data-copy]');if(!b)return;
  const tsv=sheetRows(b.dataset.copy).map(r=>r.map(v=>String(v).replace(/\t|\n/g,' ')).join('\t')).join('\n');
  try{await navigator.clipboard.writeText(tsv);toast('Tersalin. Tempel di REPORT KOL (Ctrl+V)')}catch(err){toast('Gagal menyalin')}});
$('#tables').addEventListener('change',e=>{const s=e.target.closest('.rs');if(!s||!s.value)return;manual[s.dataset.no]=s.value==='-'?'':s.value;ls.set('sl_manual',manual);renderTrack()});
$('#month').addEventListener('change',renderTrack);
$('#range').value=opt.range||'7';$('#range').addEventListener('change',e=>{opt.range=e.target.value;ls.set('sl_opt',opt);renderTrack()});
$('#gs-url').value=ls.get('sl_gs','');
$('#gs-save').onclick=()=>{ls.set('sl_gs',$('#gs-url').value.trim());toast('Alamat Google Sheet disimpan')};
function jsonp(url){return new Promise((ok,no)=>{const cb='__sl'+Date.now()+Math.floor(Math.random()*1e4);const sc=document.createElement('script');const t=setTimeout(()=>{clean();no(new Error('tidak ada jawaban'))},10000);
  function clean(){clearTimeout(t);delete window[cb];sc.remove()}
  window[cb]=d=>{clean();ok(d)};sc.onerror=()=>{clean();no(new Error('alamat Web App tidak bisa dibuka'))};sc.src=url+(url.includes('?')?'&':'?')+'cb='+cb+'&_='+Date.now();document.head.appendChild(sc)})}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
$('#btn-send').onclick=async()=>{
  const url=ls.get('sl_gs','');if(!/^https:\/\/script\.google\.com\/.+\/exec/.test(url)){$('#gs-det').open=true;toast('Isi dulu alamat Web App (…/exec) di Pengaturan Google Sheet');return}
  const mo=$('#month').value;const [y,mm]=mo.split('-');const id=String(Date.now());
  const payload={id,sheet:BULAN[mm-1].toUpperCase(),year:y,IO:sheetRows('IO'),TS:sheetRows('TS'),SI:sheetRows('SI')};
  const body=JSON.stringify(payload);const info=$('#send-info');const btn=$('#btn-send');
  const done=j=>{if(!j.ok)throw new Error(j.error||'gagal');info.textContent=`Terkirim ke tab ${j.sheet}: ${j.added} baris baru, ${j.updated} resi diisi.`;toast('Terkirim ke REPORT KOL')};
  btn.disabled=true;info.textContent='Mengirim…';
  try{
    let j=null;
    try{const r=await fetch(url,{method:'POST',body});j=await r.json();if(!j||typeof j.ok!=='boolean')j=null}catch(e){j=null}
    if(!j){
      await fetch(url,{method:'POST',mode:'no-cors',body}).catch(()=>{});
      for(let k=0;k<6&&!j;k++){await sleep(1500);const s=await jsonp(url);if(s.last&&s.last.id===id)j=s.last}
      if(!j)throw new Error('data terkirim tapi belum ada konfirmasi dari sheet. Cek tab '+payload.sheet+'. Kalau kosong, pastikan Web App memakai kode terbaru (Versi baru).');
    }
    done(j);
  }catch(err){info.textContent='Gagal kirim: '+err.message}
  btn.disabled=false;
};

/* ---------- umum ---------- */
function show(v){$('#view-print').classList.toggle('show',v==='print');$('#view-track').classList.toggle('show',v==='track');$('#tab-print').classList.toggle('on',v==='print');$('#tab-track').classList.toggle('on',v==='track');try{history.replaceState(null,'',v==='track'?'#track':'#print')}catch(e){}if(v==='track')renderTrack();else renderPages()}
$('#tab-print').onclick=()=>show('print');$('#tab-track').onclick=()=>show('track');
function wireDrop(el,input,want){
  input.addEventListener('change',e=>{const f=[...e.target.files];e.target.value='';if(f.length)handleFiles(f,want)});
  el.addEventListener('dragover',e=>{e.preventDefault();el.classList.add('over')});
  el.addEventListener('dragleave',()=>el.classList.remove('over'));
  el.addEventListener('drop',e=>{e.preventDefault();el.classList.remove('over');const f=[...e.dataTransfer.files];if(f.length)handleFiles(f,want)});
}
wireDrop($('#drop-nota'),$('#f-nota'),'nota');wireDrop($('#drop-resi'),$('#f-resi'),'resi');
function renderAll(){renderPrint();if($('#view-track').classList.contains('show'))renderTrack()}
window.addEventListener('resize',()=>renderPages());
(()=>{const seen=new Set(),o=[];for(const x of PL.items){const k=x.n.toLowerCase();if(!seen.has(k)){seen.add(k);o.push(x.n)}}for(const n of BUILTIN){const k=n.toLowerCase();if(!seen.has(k)){seen.add(k);o.push(n)}}const dl=document.createElement('datalist');dl.id='dl-barang';dl.innerHTML=o.map(n=>`<option value="${esc(n)}">`).join('');document.body.appendChild(dl)})();
renderPrint();if(location.hash==='#track')show('track');
}
