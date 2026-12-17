/* ---------- penyimpanan ---------- */
let notes=ls.get('sl_notes',{});      // no -> {type,no,date,ref,remark,items:[{name,qty}]}
let meta=ls.get('sl_meta',{});        // TS/IO/SI/RESI -> {file,at,n}
let resi=ls.get('sl_resi',{});        // resi -> {nama,resi,harga,date}
let manual=ls.get('sl_manual',{});    // no -> resi | '' (dilepas)
let links=ls.get('sl_links',[]);      // riwayat cetak {nama,no,at}
let insOv=ls.get('sl_ins',{});        // asuransi manual per baris
let pick=ls.get('sl_pick',{});        // nama alamat -> no nota pilihan manual
let ekspOv=ls.get('sl_eksp',{});     // no -> {e:'GOJEK',r:'catatan/no resi'} kiriman non-JNE
let itemsOv=ls.get('sl_items',{});    // barang yang diubah manual
let skip=ls.get('sl_skip',{});        // baris yang tidak dicetak
let opt=Object.assign({paper:'a5',lang:'id',fs:12,fsDef:12,preset:'7d',tpreset:'7d',showItems:false},ls.get('sl_opt',{}));
if(opt.paperDef)opt.paper=opt.paperDef;
const saveOpt=()=>ls.set('sl_opt',opt);
let sender=ls.get('sl_sender',null);
if(!sender){const old=String(ls.get('lrd_pengirim','PT. DENKA PRATAMA INDONESIA\nTelp : (021) 6250277/087861768258')).split('\n');sender={nm:old[0]||'',tl:(old[1]||'').replace(/^\s*telp\s*:?\s*/i,'')}}
const pengirim=()=>sender.nm+(sender.tl?'\nTelp : '+sender.tl:'');

/* ---------- bahasa ---------- */
const TX={
id:{nav_home:'Beranda',nav_settings:'Pengaturan',pending:'Kiriman pending',pending_sub:'Belum ada resi, 7 hari terakhir',more:'Tampilkan semua ({n})',less:'Tampilkan lebih sedikit',c_type:'Jenis',c_nota:'No nota',c_date:'Tanggal',c_resi:'Resi',c_action:'Aksi',go_print:'Mulai cetak',go_track:'Update resi',
 print_title:'Print label',paste_ph:'Paste chat alamat di sini',clear:'Kosongkan',drop_nota:'Drop file TS / IO / SI',drop_hint:'Drop banyak file sekaligus di sini (TS, IO, SI), atau',range:'Tanggal nota',r_today:'Hari ini',r_yest:'Kemarin',r_7d:'7 hari terakhir',r_30d:'30 hari terakhir',r_month:'Bulan ini',r_lastmonth:'Bulan kemarin',r_custom:'Pilih tanggal sendiri',r_fullmonth:'Sebulan penuh',
 c_print:'Cetak',c_kol:'Nama KOL',c_nota2:'No nota (TS / IO / SI)',c_item:'Barang',c_ins:'Asuransi',word:'Download Word A5',edit_label:'Atur teks label',
 track_title:'Update resi',month:'Bulan',show:'Tampilkan',drop_resi:'Drop file resi JNE',drop_resi_hint:'Laporan Resi Riwayat .xlsx, atau',send_title:'Kirim ke REPORT KOL 2026',send:'Kirim ke Google Sheet',send_note:'Status tidak ikut disalin atau dikirim. Yang dipakai hanya kolom yang sama dengan REPORT KOL.',
 s_label:'Teks label',s_name:'Nama pengirim',s_phone:'Telepon pengirim',s_fs:'Ukuran huruf awal',s_items:'Tulis nama barang di label',s_sample:'Contoh label',s_paper:'Kertas default',s_a5:'A5 · 3 alamat',s_th:'Thermal · 1 alamat',s_gs:'Alamat Web App (…/exec)',s_test:'Tes koneksi',save:'Simpan',s_data:'Data tersimpan',s_data_note:'Data hanya tersimpan di browser komputer ini.',
 h_yest:'Kiriman kemarin',h_last:'Kiriman terakhir',with_resi:'Sudah ada resi',no_resi:'Belum ada resi',printed:'Label sudah dicetak',p_count:'{n} perlu ditindak',p_none:'Semua beres. Tidak ada kiriman pending.',p_empty:'Belum ada nota. Upload file TS / IO / SI di menu Print.',
 lab_printed:'Sudah dicetak',lab_not:'Belum dicetak',resi_none:'Belum ada',act_print:'Cetak label',act_track:'Isi resi',
 wa_of:'dari {b} alamat',in_range:'nota dalam rentang',pv_empty:'Paste alamat dan drop file TS / IO / SI untuk mulai.',st_ok:'Sesuai',st_maybe:'Perlu dicek',st_none:'Nota tidak ditemukan',st_free:'Tanpa nota',
 pick:'Pilih nota…',none_opt:'Tanpa nota',printed_on:'sudah dicetak {d}',item_ph:'Ketik nama barang',add_item:'+ barang',no_price:'harga belum ada, isi asuransi manual',recalc:'Hitung ulang',
 pv_info:'{n} label dicetak',pages_empty:'Label muncul di sini.',print_info:'{n} label · {p} lembar',print_btn:'Print {n} label',no_label:'Belum ada label untuk dicetak',in_frame:'Print tidak jalan di preview. Buka link SHIPLABEL langsung di Chrome.',printed_toast:'{n} label dicetak',
 kpi_ok:'resi sesuai',kpi_check:'perlu dicek',kpi_none:'belum ada resi',kpi_free:'resi belum terpakai',t_io:'Tabel IO',t_ts:'Tabel TS (peminjaman)',t_si:'Tabel SI (faktur)',n_notes:'{n} nota',copy:'Salin manual',
 col_date:'Tanggal',col_nota:'No nota',col_ref:'Reference no',col_resi:'No resi',col_eksp:'Ekspedisi',empty_type:'Belum ada nota {t} di rentang ini.',ig:'Sesuai via akun IG: {x}',similar:'Nama mirip: {x}',fill:'Isi manual',
 sel_pick:'Pilih resi…',sel_change:'Ganti / lepas…',sel_remove:'Lepas resi',copied:'Tersalin. Tempel di REPORT KOL (Ctrl+V)',copy_fail:'Gagal menyalin',
 conn:'● Terhubung ke Web App',notconn:'Belum terhubung. Atur alamat Web App di Pengaturan.',sending:'Mengirim…',sent:'Terkirim ke tab {s}: {a} baris baru, {u} resi diisi.',send_fail:'Gagal kirim: ',need_url:'Isi dulu alamat Web App (…/exec) di Pengaturan',sent_toast:'Terkirim ke REPORT KOL',last_send:'Terakhir kirim {d}: {a} baris baru, {u} resi diisi.',
 del_notes:'Hapus nota tersimpan ({n})',del_resi:'Hapus resi tersimpan ({n})',del_links:'Hapus riwayat cetak ({n})',sure:'Yakin? Klik lagi',saved:'Tersimpan',test_ok:'✓ Terhubung ke REPORT KOL',test_fail:'Tidak bisa terhubung: ',testing:'Mengecek…',deleted:'Dihapus',
 f_unknown:'{f}: format tidak dikenali',f_resi_moved:'{f}: file resi, dipindah ke Track ({n} resi)',f_nota_moved:'{f}: file {t}, disimpan sebagai nota',f_resi:'✓ {n} resi',f_nota:'✓ {t} · {n} nota',range_moved:'Rentang tanggal disesuaikan dengan isi file',
 nav_data:'Data',d_nota:'Nota',d_resi:'Resi',d_links:'Riwayat cetak',d_all_type:'Semua jenis',d_all_st:'Semua status',d_q:'Cari nama, no nota, resi…',d_reset:'Reset',d_count:'{n} baris',d_empty:'Tidak ada data yang cocok.',d_from:'Dari',d_to:'Sampai',not_printed:'Belum dicetak',c_items:'Barang',c_name:'Nama',c_price:'Harga',c_used:'Dipakai di nota',c_printed_at:'Tanggal cetak',unused:'Belum terpakai',view_notes:'Lihat nota ({n})',view_resi:'Lihat resi ({n})',view_links:'Lihat riwayat cetak ({n})',open_note:'Buka',
 nothing_send:'Tidak ada nota di rentang ini',gap:'Ruang kosong',gap_area:'area kosong (tidak dicetak)',g_r:'Kanan',g_l:'Kiri',g_t:'Atas',g_b:'Bawah',gap_hint:'Untuk stiker yang sudah ada gambar (Fragile / Wajib video unboxing), supaya tulisan tidak menimpa.',st_courier:'Sesuai · dikirim {e}',cr_pick:'Kurir lain…',cr_ph:'No resi / catatan (boleh kosong)',tq_ph:'Cari nota, nama, resi…',tf_on:'Filter: {x}',tf_clear:'Tampilkan semua',rs_ph:'Ketik nama / no resi…',attach_to:'Pasang ke nota',fa_ph:'Ketik no nota / nama…',rs_many:'Ada {n} resi dengan nama itu, pilih dari daftar',rs_unknown:'Resi tidak ditemukan. Ketik no resi lengkap atau pilih dari daftar',rs_set:'{r} dipasang ke {n}',rs_nonote:'No nota tidak ditemukan',rs_many_n:'Ada {n} nota yang cocok, pilih dari daftar',drop_all:'Lepas file di sini',drop_all_sub:'TS, IO, SI, dan resi JNE bisa sekaligus',frameset:'file ini kosong karena sudah dibuka lalu disimpan ulang di Excel. Upload file asli hasil download dari sistem, atau drop file sheet001.htm dari folder …_files di sebelahnya',IO:'Inventory Out',TS:'Item Transfer',SI:'Sales Invoice',sheets:'lembar',th_paper:'thermal 150 × 100 mm'},
en:{nav_home:'Home',nav_settings:'Settings',pending:'Pending shipments',pending_sub:'No tracking no. yet, last 7 days',more:'Show all ({n})',less:'Show less',c_type:'Type',c_nota:'Note no.',c_date:'Date',c_resi:'Tracking',c_action:'Action',go_print:'Start printing',go_track:'Update tracking',
 print_title:'Print labels',paste_ph:'Paste the address chat here',clear:'Clear',drop_nota:'Drop TS / IO / SI files',drop_hint:'Drop several files at once here (TS, IO, SI), or',range:'Note date',r_today:'Today',r_yest:'Yesterday',r_7d:'Last 7 days',r_30d:'Last 30 days',r_month:'This month',r_lastmonth:'Last month',r_custom:'Custom range',r_fullmonth:'Whole month',
 c_print:'Print',c_kol:'KOL name',c_nota2:'Note no. (TS / IO / SI)',c_item:'Items',c_ins:'Insurance',word:'Download Word A5',edit_label:'Edit label text',
 track_title:'Update tracking',month:'Month',show:'Show',drop_resi:'Drop JNE tracking file',drop_resi_hint:'Laporan Resi Riwayat .xlsx, or',send_title:'Send to REPORT KOL 2026',send:'Send to Google Sheet',send_note:'Status is not copied or sent. Only the columns that match REPORT KOL are used.',
 s_label:'Label text',s_name:'Sender name',s_phone:'Sender phone',s_fs:'Default font size',s_items:'Print item names on the label',s_sample:'Sample label',s_paper:'Default paper',s_a5:'A5 · 3 addresses',s_th:'Thermal · 1 address',s_gs:'Web App address (…/exec)',s_test:'Test connection',save:'Save',s_data:'Saved data',s_data_note:'Data is stored in this computer\'s browser only.',
 h_yest:"Yesterday's shipments",h_last:'Latest shipments',with_resi:'With tracking no.',no_resi:'No tracking no. yet',printed:'Labels printed',p_count:'{n} need action',p_none:'All clear. No pending shipments.',p_empty:'No notes yet. Upload TS / IO / SI files in Print.',
 lab_printed:'Printed',lab_not:'Not printed',resi_none:'None yet',act_print:'Print label',act_track:'Add tracking',
 wa_of:'of {b} addresses',in_range:'notes in range',pv_empty:'Paste addresses and drop TS / IO / SI files to start.',st_ok:'Matched',st_maybe:'Check this',st_none:'No note found',st_free:'No note',
 pick:'Choose note…',none_opt:'No note',printed_on:'printed {d}',item_ph:'Type item name',add_item:'+ item',no_price:'no price yet, enter insurance manually',recalc:'Recalculate',
 pv_info:'{n} labels to print',pages_empty:'Labels appear here.',print_info:'{n} labels · {p} sheets',print_btn:'Print {n} labels',no_label:'No labels to print',in_frame:'Printing does not work in the preview. Open the SHIPLABEL link directly in Chrome.',printed_toast:'{n} labels printed',
 kpi_ok:'matched',kpi_check:'to check',kpi_none:'no tracking yet',kpi_free:'unused tracking nos.',t_io:'IO table',t_ts:'TS table (loans)',t_si:'SI table (invoices)',n_notes:'{n} notes',copy:'Copy',
 col_date:'Date',col_nota:'Note no.',col_ref:'Reference no',col_resi:'Tracking no.',col_eksp:'Courier',empty_type:'No {t} notes in this range.',ig:'Matched via IG: {x}',similar:'Similar name: {x}',fill:'Fill manually',
 sel_pick:'Choose tracking no.…',sel_change:'Change / remove…',sel_remove:'Remove tracking no.',copied:'Copied. Paste into REPORT KOL (Ctrl+V)',copy_fail:'Copy failed',
 conn:'● Connected to Web App',notconn:'Not connected. Set the Web App address in Settings.',sending:'Sending…',sent:'Sent to tab {s}: {a} new rows, {u} tracking nos. filled.',send_fail:'Send failed: ',need_url:'Set the Web App address (…/exec) in Settings first',sent_toast:'Sent to REPORT KOL',last_send:'Last sent {d}: {a} new rows, {u} tracking nos. filled.',
 del_notes:'Delete saved notes ({n})',del_resi:'Delete saved tracking nos. ({n})',del_links:'Delete print history ({n})',sure:'Sure? Click again',saved:'Saved',test_ok:'✓ Connected to REPORT KOL',test_fail:'Cannot connect: ',testing:'Checking…',deleted:'Deleted',
 f_unknown:'{f}: unknown format',f_resi_moved:'{f}: tracking file, moved to Track ({n})',f_nota_moved:'{f}: {t} file, saved as notes',f_resi:'✓ {n} tracking nos.',f_nota:'✓ {t} · {n} notes',range_moved:'Date range adjusted to the files',
 nav_data:'Data',d_nota:'Notes',d_resi:'Tracking',d_links:'Print history',d_all_type:'All types',d_all_st:'All statuses',d_q:'Search name, note no., tracking…',d_reset:'Reset',d_count:'{n} rows',d_empty:'No matching data.',d_from:'From',d_to:'To',not_printed:'Not printed',c_items:'Items',c_name:'Name',c_price:'Price',c_used:'Used on note',c_printed_at:'Printed on',unused:'Unused',view_notes:'View notes ({n})',view_resi:'View tracking nos. ({n})',view_links:'View print history ({n})',open_note:'Open',
 nothing_send:'No notes in this range',gap:'Blank area',gap_area:'blank area (not printed)',g_r:'Right',g_l:'Left',g_t:'Top',g_b:'Bottom',gap_hint:'For pre-printed stickers (Fragile / unboxing video), so text does not overlap.',st_courier:'Done · sent by {e}',cr_pick:'Other courier…',cr_ph:'Tracking no. / note (optional)',tq_ph:'Search note, name, tracking…',tf_on:'Filter: {x}',tf_clear:'Show all',rs_ph:'Type name / tracking no.…',attach_to:'Attach to note',fa_ph:'Type note no. / name…',rs_many:'{n} tracking nos. match that name, pick from the list',rs_unknown:'Tracking no. not found. Type the full number or pick from the list',rs_set:'{r} attached to {n}',rs_nonote:'Note no. not found',rs_many_n:'{n} notes match, pick from the list',drop_all:'Drop files here',drop_all_sub:'TS, IO, SI and JNE tracking files, all at once',frameset:'this file is empty because it was opened and re-saved in Excel. Upload the original download from the system, or drop sheet001.htm from the …_files folder next to it',IO:'Inventory Out',TS:'Item Transfer',SI:'Sales Invoice',sheets:'sheets',th_paper:'thermal 150 × 100 mm'}};
const t=(k,v)=>{let s=(TX[opt.lang]||TX.id)[k]??TX.id[k]??k;if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s};
const MON_EN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],MONL_EN=['January','February','March','April','May','June','July','August','September','October','November','December'],DAY_EN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const fmtD=s=>{const d=pd(s);if(!d)return '';return opt.lang==='en'?`${pad(d.getDate())} ${MON_EN[d.getMonth()]} ${d.getFullYear()}`:fmtShort(s)};
const fmtDay=s=>{const d=pd(s);if(!d)return '';return opt.lang==='en'?`${DAY_EN[d.getDay()]}, ${pad(d.getDate())} ${MON_EN[d.getMonth()]} ${d.getFullYear()}`:`${HARI[d.getDay()]}, ${fmtShort(s)}`};
const monName=m=>{const [y,mm]=m.split('-');return `${(opt.lang==='en'?MONL_EN:BULAN)[mm-1]} ${y}`};
function applyLang(){
  document.documentElement.lang=opt.lang;
  document.querySelectorAll('[data-t]').forEach(e=>{e.textContent=t(e.dataset.t)});
  document.querySelectorAll('[data-tp]').forEach(e=>{e.placeholder=t(e.dataset.tp)});
  document.querySelectorAll('[data-lang]').forEach(b=>b.classList.toggle('on',b.dataset.lang===opt.lang));
}

/* ---------- umum ---------- */
window.T_FRAMESET=()=>t('frameset');
const today=()=>ymd(new Date());
const allNotes=()=>Object.values(notes);
const daysBefore=(s,k)=>{const d=pd(s);if(!d)return '';d.setDate(d.getDate()-k);return ymd(d)};
function latest(){let m='';for(const n of allNotes())if(n.date>m)m=n.date;return m}
const printedMap=()=>new Map(links.map(l=>[l.no,l.at]));
function resAll(){const all=allNotes();const lim=daysBefore(latest()||today(),30);
  const win=all.filter(n=>n.date>=lim),old=all.filter(n=>n.date<lim);
  const a=assign(win);const used=new Set(Object.values(a.res).map(m=>m.resi.resi));
  const b=old.length?assign(old,used):{res:{}};const res=Object.assign({},b.res,a.res);
  for(const [no,o] of Object.entries(ekspOv))if(o&&o.e)res[no]={resi:{resi:o.r||'',nama:''},why:'courier',eksp:o.e};
  const usedAll=new Set(Object.values(res).map(m=>m.resi.resi));const byResi={};for(const [no,m] of Object.entries(res))if(m.resi.resi)byResi[m.resi.resi]=no;
  return {res,byResi,free:Object.values(resi).filter(r=>!usedAll.has(r.resi))}}
const dataLink=o=>'#data?'+Object.entries(o).filter(([k,v])=>v).map(([k,v])=>k+'='+encodeURIComponent(v)).join('&');
async function handleFiles(files,want){
  const msgs=[];const dates=[];
  for(const f of files){
    try{
      const res=parseFile(await readRows(f));
      if(!res){msgs.push(t('f_unknown',{f:f.name}));continue}
      if(res.type==='RESI'){addResi(res.rows,f.name);msgs.push(want==='nota'?t('f_resi_moved',{f:f.name,n:res.rows.length}):t('f_resi',{n:res.rows.length}));continue}
      addNotes(res,f.name);msgs.push(want==='resi'?t('f_nota_moved',{f:f.name,t:res.type}):t('f_nota',{t:res.type,n:res.rows.length}));
      const ds=res.rows.map(n=>n.date).filter(Boolean).sort();if(ds.length)dates.push(ds[ds.length-1]);
    }catch(e){msgs.push(`${f.name}: ${e.message}`)}
  }
  if(dates.length){dates.sort();const [f,tt]=range();const inR=allNotes().filter(n=>n.date>=f&&n.date<=tt).length;
    if(!inR){opt.preset='custom';opt.from=dates[0];opt.to=dates[dates.length-1];saveOpt();msgs.push(t('range_moved'))}}
  render();toast(msgs.join(' · '));
}

/* ---------- PRINT ---------- */
function range(){return rangeOf(opt.preset,opt.from,opt.to)}
function rangeOf(preset,from,to){
  const td=today(),d=new Date();const first=ymd(new Date(d.getFullYear(),d.getMonth(),1));
  switch(preset){
    case 'today':return [td,td];
    case 'yesterday':{const y=daysBefore(td,1);return [y,y]}
    case '30d':return [daysBefore(td,29),td];
    case 'month':return [first,td];
    case 'lastmonth':{const a=new Date(d.getFullYear(),d.getMonth()-1,1),b=new Date(d.getFullYear(),d.getMonth(),0);return [ymd(a),ymd(b)]}
    case 'custom':return [from||'0000-00-00',to||'9999-99-99'];
    default:return [daysBefore(td,6),td];
  }
}
const inRange=n=>{const [f,tt]=range();return n.date>=f&&n.date<=tt};
function buildPreview(){
  const addr=parseWA($('#wa').value);
  const printed=printedMap();
  const pool=allNotes().filter(inRange);
  const used=new Set();const rows=[];const pairs=[];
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
    r.print=skip[k]==null?r.status!=='none':!skip[k]}
  const free=pool.filter(n=>!used.has(n.no)).sort((a,b)=>a.date===b.date?(a.no<b.no?1:-1):(a.date<b.date?1:-1)).slice(0,250);
  return {rows,addr,free,printed};
}
let PV={rows:[],free:[],printed:new Map()};
const ST={ok:['g','st_ok'],maybe:['y','st_maybe'],none:['r','st_none'],free:['n','st_free']};
const optNote=(n,sel)=>`<option value="${esc(n.no)}"${sel?' selected':''}>${esc(n.no)} · ${esc(fmtD(n.date))} · ${esc(String(n.remark).replace(/^KOL\s*/i,'').slice(0,38))}</option>`;
function renderPrint(){
  PV=buildPreview();const {rows,addr}=PV;
  const nA=rows.filter(r=>r.status==='ok').length;
  $('#wa-st').innerHTML=addr.length?`<span class="ok">✓ ${nA}</span> <span class="hint">${esc(t('wa_of',{b:addr.length}))}</span>`:'';
  const cnt={TS:0,IO:0,SI:0};for(const n of allNotes())if(inRange(n))cnt[n.type]++;
  const m=['TS','IO','SI'].filter(x=>meta[x]);
  $('#nota-st').innerHTML=m.length?`<span class="ok">✓ ${m.map(x=>x+' '+cnt[x]).join(' · ')}</span> <span class="hint">${esc(t('in_range'))}</span>`:'';
  $('#rng').value=opt.preset;$('#rng-custom').style.display=opt.preset==='custom'?'inline-flex':'none';
  const [f,tt]=range();$('#rng-text').textContent=opt.preset==='custom'?'':(f===tt?fmtD(f):`${fmtD(f)} – ${fmtD(tt)}`);
  if(opt.preset==='custom'){$('#d-from').value=opt.from||'';$('#d-to').value=opt.to||''}
  const tb=$('#pv');
  if(!rows.length){tb.innerHTML=`<tr><td colspan="6" class="hint" style="padding:18px 10px">${esc(t('pv_empty'))}</td></tr>`}
  else tb.innerHTML=rows.map((r,i)=>{const [c,k]=ST[r.status];
    const notaCell=`<select data-i="${i}" class="pk" aria-label="${esc(t('c_nota'))} ${esc(r.a.nama)}" style="width:100%">${r.n?'':`<option value="">${esc(t('pick'))}</option>`}${r.n?optNote(r.n,true):''}<option value="__none"${r.status==='free'?' selected':''}>${esc(t('none_opt'))}</option>${PV.free.map(n=>optNote(n,false)).join('')}</select>${r.n?`<div class="sub">${esc(r.n.no)}${PV.printed.has(r.n.no)?' · '+esc(t('printed_on',{d:fmtD(PV.printed.get(r.n.no))})):''}</div>`:''}`;
    if(!r.items.length)r.items.push({name:'',qty:1});
    const barang=r.items.map((it,j)=>{const h=price(it.name);return `<div class="it"><input list="dl-barang" class="bi" data-i="${i}" data-j="${j}" value="${esc(it.name)}" aria-label="${esc(t('c_item'))}" placeholder="${esc(t('item_ph'))}"><input class="bq" type="number" min="1" data-i="${i}" data-j="${j}" value="${esc(it.qty||1)}" aria-label="Qty"><button type="button" class="sm bx" data-i="${i}" data-j="${j}" aria-label="×">×</button></div><div class="sub" style="margin:-2px 0 6px">${it.name?(h?'SRP Rp '+rp(h):`<span class="err">${esc(t('no_price'))}</span>`):''}</div>`}).join('')+`<button type="button" class="sm ba" data-i="${i}">${esc(t('add_item'))}</button>`;
    return `<tr><td><input type="checkbox" data-i="${i}" class="ck" ${r.print?'checked':''} aria-label="${esc(t('c_print'))} ${esc(r.a.nama)}" style="width:18px;height:18px;accent-color:var(--acc)"></td>
      <th scope="row">${esc(r.a.nama)}<div class="sub">${esc(r.a.alamat.slice(0,70))}${r.a.alamat.length>70?'…':''}</div></th>
      <td>${notaCell}</td><td>${barang}</td>
      <td class="num"><input class="ins" data-i="${i}" inputmode="numeric" value="${rp(r.ins)}" aria-label="${esc(t('c_ins'))}">${insOv[r.key]!=null?`<div><button type="button" class="sm rs-ins" data-i="${i}" style="margin-top:4px">${esc(t('recalc'))}</button></div>`:''}</td>
      <td><span class="st ${c}">${esc(t(k))}</span></td></tr>`}).join('');
  const nP=rows.filter(r=>r.print).length;
  $('#pv-info').textContent=rows.length?t('pv_info',{n:nP}):'';
  renderPages();
}
function paper(){return opt.paper==='th'?{W:150,H:100,per:1}:{W:148,H:210,per:3}}
function labelHTML(r){
  const isi=opt.showItems&&r.items&&r.items.some(x=>x.name)?`<div class="isi">Isi: ${r.items.filter(x=>x.name).map(x=>esc(x.name)+(x.qty>1?' ×'+x.qty:'')).join(', ')}</div>`:'';
  return `<div class="lbl"><div class="top"><div class="from"><b>PENGIRIM :</b><br>${esc(pengirim()).replace(/\n/g,'<br>')}</div>
  <div class="asr"><small>ASURANSI</small><b>${rp(r.ins)}</b></div></div>
  <div class="to"><div class="tag">PENERIMA :</div><div class="nm">${esc(r.a.nama)}</div><div>${esc(r.a.alamat)}</div><div class="tl">Telp: ${esc(r.a.telp)}</div></div>${isi}</div>`;
}
const FS=[8,9,10,11,12,13,14,16,18,20,22,24];
function pagesHTML(list,W,H,per,fsPt){
  const fs=(fsPt*0.3528).toFixed(2);let out='';
  for(let i=0;i<list.length;i+=per){const g=list.slice(i,i+per);
    const g0=per===1&&opt.gapMm>0?{side:opt.gapSide||'r',mm:+opt.gapMm}:null;const P={t:4,r:4,b:4,l:4};if(g0)P[g0.side]+=g0.mm;
    const SD={t:'top',r:'right',b:'bottom',l:'left'};
    const rsv=g0?`<div class="rsv" style="${g0.side==='t'||g0.side==='b'?`left:0;right:0;height:${g0.mm}mm`:`top:0;bottom:0;width:${g0.mm}mm`};${SD[g0.side]}:0"><span style="writing-mode:${g0.side==='t'||g0.side==='b'?'horizontal-tb':'vertical-rl'}">${esc(t('gap_area'))}</span></div>`:'';
    out+=`<div class="page" style="width:${W}mm;height:${H}mm;padding:${P.t}mm ${P.r}mm ${P.b}mm ${P.l}mm;gap:4mm;--fs:${fs}mm;position:relative">${rsv}${g.map(labelHTML).join(per>1?'<div class="cut"></div>':'')}${per>1&&g.length<per?'<div class="cut"></div><div style="flex:'+(per-g.length)+'"></div>':''}</div>`}
  return out;
}
function renderPages(){
  const {W,H,per}=paper();$('#pagesize').textContent=`@page{size:${W}mm ${H}mm;margin:0}`;
  $('#p-a5').classList.toggle('on',opt.paper!=='th');$('#p-th').classList.toggle('on',opt.paper==='th');
  $('#gap-w').style.display=opt.paper==='th'?'inline-flex':'none';$('#gap-w').title=t('gap_hint');$('#gap-side').value=opt.gapSide||'r';$('#gap-mm').value=opt.gapMm||0;
  $('#fs').innerHTML=FS.map(x=>`<option${x===opt.fs?' selected':''}>${x}</option>`).join('');
  const list=PV.rows.filter(r=>r.print);const el=$('#pages');
  $('#btn-print-t').textContent=list.length?t('print_btn',{n:list.length}):'Print';
  if(!list.length){el.innerHTML=`<p class="hint" style="padding:30px 0">${esc(t('pages_empty'))}</p>`;el.style.zoom=1;$('#print-info').textContent='';return}
  el.innerHTML=pagesHTML(list,W,H,per,opt.fs);
  const box=$('#scale').clientWidth||340;el.style.zoom=Math.min(1,(box-16)/(W*3.7795));
  $('#print-info').textContent=t('print_info',{n:list.length,p:Math.ceil(list.length/per)})+' '+(opt.paper==='th'?t('th_paper'):'A5');
}
$('#gap-side').onchange=e=>{opt.gapSide=e.target.value;saveOpt();renderPages()};
$('#gap-mm').oninput=e=>{opt.gapMm=Math.max(0,Math.min(80,num(e.target.value)||0));saveOpt();renderPages()};
$('#wa').value=ls.get('sl_wa','');
$('#wa').addEventListener('input',()=>{ls.set('sl_wa',$('#wa').value);renderPrint()});
$('#wa-clear').onclick=()=>{$('#wa').value='';ls.set('sl_wa','');insOv={};skip={};pick={};itemsOv={};ls.set('sl_ins',insOv);ls.set('sl_skip',skip);ls.set('sl_pick',pick);ls.set('sl_items',itemsOv);renderPrint()};
const saveItems=r=>{itemsOv[r.key]=r.items.filter(x=>x.name||x.qty);ls.set('sl_items',itemsOv)};
$('#pv').addEventListener('change',e=>{const el=e.target;const r=PV.rows[+el.dataset.i];if(!r)return;
  if(el.classList.contains('ck')){skip[r.key]=!el.checked;ls.set('sl_skip',skip);renderPrint()}
  if(el.classList.contains('pk')){if(el.value)pick[r.a.nama]=el.value;else delete pick[r.a.nama];delete itemsOv[r.key];delete insOv[r.key];delete skip[r.key];ls.set('sl_pick',pick);ls.set('sl_items',itemsOv);ls.set('sl_ins',insOv);ls.set('sl_skip',skip);renderPrint()}
  if(el.classList.contains('bi')){r.items[+el.dataset.j].name=el.value.trim();saveItems(r);delete insOv[r.key];ls.set('sl_ins',insOv);renderPrint()}
  if(el.classList.contains('bq')){r.items[+el.dataset.j].qty=Math.max(1,num(el.value));saveItems(r);delete insOv[r.key];ls.set('sl_ins',insOv);renderPrint()}
  if(el.classList.contains('ins')){insOv[r.key]=num(el.value);ls.set('sl_ins',insOv);renderPrint()}});
$('#pv').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const r=PV.rows[+b.dataset.i];if(!r)return;
  if(b.classList.contains('ba')){r.items.push({name:'',qty:1});itemsOv[r.key]=r.items;ls.set('sl_items',itemsOv);if(skip[r.key]==null){skip[r.key]=false;ls.set('sl_skip',skip)}renderPrint();const ins=document.querySelectorAll(`.bi[data-i="${b.dataset.i}"]`);ins[ins.length-1]?.focus()}
  if(b.classList.contains('bx')){r.items.splice(+b.dataset.j,1);itemsOv[r.key]=r.items;ls.set('sl_items',itemsOv);delete insOv[r.key];ls.set('sl_ins',insOv);renderPrint()}
  if(b.classList.contains('rs-ins')){delete insOv[r.key];ls.set('sl_ins',insOv);renderPrint()}});
$('#rng').addEventListener('change',e=>{opt.preset=e.target.value;if(opt.preset==='custom'&&!opt.from){const [f,tt]=[daysBefore(today(),6),today()];opt.from=f;opt.to=tt}saveOpt();renderPrint()});
['d-from','d-to'].forEach(id=>$('#'+id).addEventListener('change',e=>{opt[id==='d-from'?'from':'to']=e.target.value;saveOpt();renderPrint()}));
$('#p-a5').onclick=()=>{opt.paper='a5';saveOpt();renderPages()};
$('#p-th').onclick=()=>{opt.paper='th';saveOpt();renderPages()};
$('#fs').addEventListener('change',e=>{opt.fs=+e.target.value;saveOpt();renderPages()});
$('#fs-dn').onclick=()=>{const i=FS.indexOf(opt.fs);opt.fs=FS[Math.max(0,(i<0?4:i)-1)];saveOpt();renderPages()};
$('#fs-up').onclick=()=>{const i=FS.indexOf(opt.fs);opt.fs=FS[Math.min(FS.length-1,(i<0?4:i)+1)];saveOpt();renderPages()};
const inFrame=(()=>{try{return window.top!==window.self}catch(e){return true}})();
$('#btn-print').onclick=()=>{
  const list=PV.rows.filter(r=>r.print);if(!list.length){toast(t('no_label'));return}
  if(inFrame){toast(t('in_frame'));return}
  $('#pages').style.zoom=1;window.print();renderPages();
  const at=today();for(const r of list)if(r.n)links.push({nama:r.a.nama,no:r.n.no,at});
  links=links.slice(-1000);ls.set('sl_links',links);toast(t('printed_toast',{n:list.length}));
};
$('#btn-word').onclick=()=>{
  const list=PV.rows.filter(r=>r.print);if(!list.length){toast(t('no_label'));return}
  const td='font-family:Calibri,Arial,sans-serif;font-size:10.5pt;vertical-align:top;color:#000;';
  const body=list.map(r=>`<table style="border-collapse:collapse;width:12.8cm;margin:0 0 10pt 0;border:1px solid #000;page-break-inside:avoid" cellpadding="0" cellspacing="0"><tr><td style="${td}padding:4pt 6pt"><b>PENGIRIM :</b><br>${esc(pengirim()).replace(/\n/g,'<br>')}</td><td style="${td}width:3cm;padding:4pt 6pt;border-left:1px solid #000;border-bottom:1px solid #000">ASURANSI<br>${rp(r.ins)}</td></tr><tr><td colspan="2" style="${td}padding:0 6pt 6pt 6pt"><b>PENERIMA :</b><br>Nama : ${esc(r.a.nama)}<br>Alamat Pengiriman : ${esc(r.a.alamat)}<br>No Telpon : ${esc(r.a.telp)}</td></tr></table>`).join('');
  const doc=`<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><style>@page WordSection1{size:14.8cm 21.0cm;margin:1cm}div.WordSection1{page:WordSection1}</style></head><body><div class="WordSection1">${body}</div></body></html>`;
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+doc],{type:'application/msword'}));a.download=`Label Resi ${today()}.doc`;a.click();
};

/* ---------- TRACK ---------- */
let TR=null;let tf='';const tq={};const COURIERS=['GOJEK','GRAB','KURIR','LALAMOVE','LAINNYA'];
function applyTq(inp){const q=inp.value.trim().toLowerCase();tq[inp.dataset.type]=inp.value;const card=inp.closest('.card');let n=0;
  card.querySelectorAll('tbody tr[data-s]').forEach(tr=>{const ok=!q||q.split(/\s+/).every(w=>tr.dataset.s.includes(w));tr.style.display=ok?'':'none';if(ok)n++});
  let em=card.querySelector('.tq-empty');if(!n&&q){if(!em){em=document.createElement('p');em.className='hint tq-empty';card.appendChild(em)}em.textContent=t('d_empty')}else if(em)em.remove()}
function trackData(){
  const [f,tt]=rangeOf(opt.tpreset,opt.tfrom,opt.tto);
  const list=allNotes().filter(n=>n.date>=f&&n.date<=tt).sort((a,b)=>a.date===b.date?(a.no<b.no?-1:1):(a.date<b.date?-1:1));
  const {res,free}=resAll();
  const rows=list.map(n=>{const m=res[n.no];let st;
    if(m){if(m.why==='courier')st=['g',t('st_courier',{e:m.eksp})];else if(m.why==='ig')st=['g',t('ig',{x:m.resi.nama})];else if(m.why==='manual'||m.v>=SURE)st=['g',t('st_ok')];else st=['y',t('similar',{x:m.resi.nama})]}
    else st=/^KOL/i.test(n.remark)?['n',t('no_resi')]:['n',t('fill')];
    return {n,resi:m?m.resi.resi:'',eksp:m?(m.eksp||'JNE'):'',courier:!!(m&&m.why==='courier'),st}});
  return {rows,free};
}
function renderTrack(){
  $('#trng').value=opt.tpreset;$('#trng-custom').style.display=opt.tpreset==='custom'?'inline-flex':'none';
  const [f,tt]=rangeOf(opt.tpreset,opt.tfrom,opt.tto);$('#trng-text').textContent=opt.tpreset==='custom'?'':(f===tt?fmtD(f):`${fmtD(f)} – ${fmtD(tt)}`);
  if(opt.tpreset==='custom'){$('#t-from').value=opt.tfrom||'';$('#t-to').value=opt.tto||''}
  const nR=Object.keys(resi).length;$('#resi-st').innerHTML=nR?`<span class="ok">${esc(t('f_resi',{n:nR}))}</span>`:'';
  TR=trackData();const {rows,free}=TR;
  const c={g:0,y:0,n:0};rows.forEach(r=>c[r.st[0]]++);
  const kpi=(f,n,k,col)=>`<button type="button" class="card kpi${tf===f?' on':''}" data-f="${f}" aria-pressed="${tf===f}"><b style="color:${col}">${n}</b><span class="hint">${esc(t(k))}</span></button>`;
  $('#sum').innerHTML=kpi('g',c.g,'kpi_ok','var(--ok)')+kpi('y',c.y,'kpi_check','var(--y)')+kpi('n',c.n,'kpi_none','var(--ink)')+kpi('free',free.length,'kpi_free','var(--ink)');
  $('#tf-info').innerHTML=tf?`${esc(t('tf_on',{x:t({g:'kpi_ok',y:'kpi_check',n:'kpi_none',free:'kpi_free'}[tf])}))} <button type="button" class="sm" id="tf-clear">${esc(t('tf_clear'))}</button>`:'';
  const dl=$('#dl-free');dl.innerHTML=free.map(f=>`<option value="${esc(f.resi)}" label="${esc([f.nama,f.harga?rp(num(f.harga)):'',fmtD(f.date||'')].filter(Boolean).join(' · '))}">`).join('');
  const inp=r=>`<div class="rsw"><input class="rs" list="dl-free" data-no="${esc(r.n.no)}" placeholder="${esc(t('rs_ph'))}" aria-label="${esc(t('sel_pick'))} ${esc(r.n.no)}" autocomplete="off">${r.resi?`<button type="button" class="sm rx" data-no="${esc(r.n.no)}" title="${esc(t('sel_remove'))}" aria-label="${esc(t('sel_remove'))}">✕</button>`:''}</div>`;
  const ORD={y:0,n:1,g:2};
  if(tf==='free'){
    const noteDl=rows.filter(r=>!r.resi).map(r=>`<option value="${esc(r.n.no)}" label="${esc((r.n.remark||'').slice(0,70))}">`).join('');
    $('#tables').innerHTML=`<datalist id="dl-open">${noteDl}</datalist><div class="card pad box"><div class="head"><h2>${esc(t('kpi_free'))} <span class="hint" style="font-weight:500">${free.length}</span></h2></div><div class="scroll"><table class="t" style="min-width:820px"><thead><tr><th scope="col">${esc(t('col_resi'))}</th><th scope="col">${esc(t('c_name'))}</th><th scope="col">${esc(t('c_date'))}</th><th scope="col">${esc(t('c_price'))}</th><th scope="col" style="width:30%">${esc(t('attach_to'))}</th></tr></thead><tbody>${free.map(f=>`<tr><th scope="row" style="font-variant-numeric:tabular-nums">${esc(f.resi)}</th><td>${esc(f.nama||'')}</td><td style="white-space:nowrap">${esc(fmtD(f.date||''))}</td><td>${f.harga?esc(rp(num(f.harga))):''}</td><td><input class="fa" list="dl-open" data-resi="${esc(f.resi)}" placeholder="${esc(t('fa_ph'))}" autocomplete="off" style="width:100%"></td></tr>`).join('')||`<tr><td colspan="5" class="hint">${esc(t('d_empty'))}</td></tr>`}</tbody></table></div></div>`;
    sendInfo();return}
  const tbl=(type,title,withRef)=>{const rs=rows.filter(r=>r.n.type===type&&(!tf||r.st[0]===tf)).sort((a,b)=>ORD[a.st[0]]-ORD[b.st[0]]||(a.n.date<b.n.date?-1:a.n.date>b.n.date?1:0));
    if(tf&&!rs.length)return '';
    const head=[t('col_date'),t('col_nota'),...(withRef?[t('col_ref')]:[]),'Remark',t('col_resi'),t('col_eksp'),'Status'];
    const w=withRef?[10,14,10,24,20,9,13]:[11,16,29,22,9,13];
    const body=rs.map(r=>`<tr class="${r.st[0]==='g'?'':'need'}" data-s="${esc([r.n.no,r.n.ref,r.n.remark,r.resi,r.eksp].join(' ').toLowerCase())}"><td style="white-space:nowrap">${esc(fmtD(r.n.date))}</td><th scope="row">${esc(r.n.no)}</th>${withRef?`<td>${esc(r.n.ref)}</td>`:''}<td>${esc(r.n.remark)}</td><td style="font-variant-numeric:tabular-nums">${r.courier?`<div class="rsw"><input class="cr" data-no="${esc(r.n.no)}" value="${esc(r.resi)}" placeholder="${esc(t('cr_ph'))}" aria-label="${esc(t('cr_ph'))}" autocomplete="off"><button type="button" class="sm rx" data-no="${esc(r.n.no)}" title="${esc(t('sel_remove'))}" aria-label="${esc(t('sel_remove'))}">✕</button></div>`:`${r.resi?`<div class="rsv">${esc(r.resi)}${r.st[0]==='g'?`<button type="button" class="sm rx" data-no="${esc(r.n.no)}" title="${esc(t('sel_remove'))}" aria-label="${esc(t('sel_remove'))}">✕</button>`:''}</div>`:''}${r.st[0]!=='g'?inp(r):''}`}</td><td>${r.courier||!r.resi?`<select class="ek" data-no="${esc(r.n.no)}" aria-label="${esc(t('col_eksp'))}"><option value="">${r.resi?'JNE':esc(t('cr_pick'))}</option>${COURIERS.map(c=>`<option${r.courier&&r.eksp===c?' selected':''}>${c}</option>`).join('')}</select>`:esc(r.eksp)}</td><td><span class="st ${r.st[0]}">${esc(r.st[1])}</span></td></tr>`).join('')||`<tr><td colspan="${head.length}" class="hint">${esc(t('empty_type',{t:type}))}</td></tr>`;
    return `<div class="card pad box"><div class="head" style="align-items:center"><h2>${esc(title)} <span class="hint" style="font-weight:500">${esc(t('n_notes',{n:rs.length}))}</span></h2><input type="search" class="tq" data-type="${type}" value="${esc(tq[type]||'')}" placeholder="${esc(t('tq_ph'))}" aria-label="${esc(t('tq_ph'))} ${type}" style="flex:1 1 220px;max-width:340px;width:auto;margin-left:auto;padding:6px 10px;font-size:14px"><button type="button" data-copy="${type}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>${esc(t('copy'))}</button></div>
      <div class="scroll"><table class="t" style="min-width:900px"><thead><tr>${head.map((h,i)=>`<th scope="col" style="width:${w[i]}%">${esc(h)}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div></div>`};
  $('#tables').innerHTML=(tbl('IO',t('t_io'),true)+tbl('TS',t('t_ts'),true)+tbl('SI',t('t_si'),false))||`<div class="card pad hint">${esc(t('d_empty'))}</div>`;
  document.querySelectorAll('#tables .tq').forEach(applyTq);
  sendInfo();
}
function sendInfo(){const url=ls.get('sl_gs','');const last=ls.get('sl_lastsend',null);const el=$('#send-info');
  if(!url){el.innerHTML=`<a href="#settings">${esc(t('notconn'))}</a>`;return}
  el.innerHTML=`<span class="ok">${esc(t('conn'))}</span>${last?' · '+esc(t('last_send',{d:fmtD(last.at.slice(0,10))+' '+last.at.slice(11,16),a:last.added,u:last.updated})):''}`}
function sheetRows(type,mo){return TR.rows.filter(r=>r.n.type===type&&(!mo||r.n.date.startsWith(mo))).map(r=>type==='SI'?[fmtLong(r.n.date),r.n.no,r.n.remark,r.resi,r.eksp]:[fmtLong(r.n.date),r.n.no,r.n.ref,r.n.remark,r.resi,r.eksp])}
$('#tables').addEventListener('click',async e=>{const b=e.target.closest('[data-copy]');if(!b)return;
  const tsv=sheetRows(b.dataset.copy).map(r=>r.map(v=>String(v).replace(/\t|\n/g,' ')).join('\t')).join('\n');
  try{await navigator.clipboard.writeText(tsv);toast(t('copied'))}catch(err){toast(t('copy_fail'))}});
function pickResi(v){v=String(v||'').trim();if(!v)return '';const F=TR.free;
  const A=Object.values(resi);const ex=A.find(f=>f.resi.toUpperCase()===v.toUpperCase());if(ex)return ex.resi;
  let nm=F.filter(f=>(f.nama||'').toLowerCase().includes(v.toLowerCase()));if(!nm.length)nm=A.filter(f=>(f.nama||'').toLowerCase().includes(v.toLowerCase()));if(nm.length===1)return nm[0].resi;
  if(nm.length>1){toast(t('rs_many',{n:nm.length}));return null}
  if(/^[A-Z0-9-]{8,}$/i.test(v.replace(/\s/g,'')))return v.replace(/\s/g,'').toUpperCase();
  toast(t('rs_unknown'));return null}
$('#tables').addEventListener('change',e=>{
  const ek=e.target.closest('.ek');if(ek){const no=ek.dataset.no;if(ek.value){ekspOv[no]={e:ek.value,r:(ekspOv[no]&&ekspOv[no].r)||''};delete manual[no]}else delete ekspOv[no];ls.set('sl_eksp',ekspOv);ls.set('sl_manual',manual);renderTrack();return}
  const cr=e.target.closest('.cr');if(cr){const o=ekspOv[cr.dataset.no];if(o){o.r=cr.value.trim();ls.set('sl_eksp',ekspOv);TR=trackData();toast(t('saved'))}return}
  const s=e.target.closest('.rs');if(s){const r=pickResi(s.value);if(!r){if(r===null)s.select();return}manual[s.dataset.no]=r;ls.set('sl_manual',manual);toast(t('rs_set',{r,n:s.dataset.no}));renderTrack();return}
  const a=e.target.closest('.fa');if(a){let no=a.value.trim();if(!no)return;if(!notes[no]){const q=no.toLowerCase();const m=TR.rows.filter(r=>!r.resi&&((r.n.remark||'').toLowerCase().includes(q)||r.n.no.toLowerCase().includes(q)));if(m.length===1)no=m[0].n.no;else{toast(m.length?t('rs_many_n',{n:m.length}):t('rs_nonote'));a.select();return}}manual[no]=a.dataset.resi;ls.set('sl_manual',manual);toast(t('rs_set',{r:a.dataset.resi,n:no}));renderTrack()}});
$('#tables').addEventListener('input',e=>{if(e.target.matches('.tq'))applyTq(e.target)});
$('#tables').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('.rs,.fa,.cr')){e.preventDefault();e.target.dispatchEvent(new Event('change',{bubbles:true}))}});
$('#tables').addEventListener('click',e=>{const x=e.target.closest('.rx');if(!x)return;const no=x.dataset.no;if(ekspOv[no]){delete ekspOv[no];ls.set('sl_eksp',ekspOv)}else{manual[no]='';ls.set('sl_manual',manual)}renderTrack()});
$('#sum').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b)return;tf=tf===b.dataset.f?'':b.dataset.f;renderTrack()});
$('#tf-info').addEventListener('click',e=>{if(e.target.id==='tf-clear'){tf='';renderTrack()}});
$('#trng').addEventListener('change',e=>{opt.tpreset=e.target.value;if(opt.tpreset==='custom'&&!opt.tfrom){opt.tfrom=daysBefore(today(),6);opt.tto=today()}saveOpt();renderTrack()});
['t-from','t-to'].forEach(id=>$('#'+id).addEventListener('change',e=>{opt[id==='t-from'?'tfrom':'tto']=e.target.value;saveOpt();renderTrack()}));
$('#btn-send').onclick=async()=>{
  const url=ls.get('sl_gs','');if(!/^https:\/\/script\.google\.com\/.+\/exec/.test(url)){toast(t('need_url'));location.hash='#settings';return}
  const mos=[...new Set(TR.rows.map(r=>r.n.date.slice(0,7)))].sort();if(!mos.length){toast(t('nothing_send'));return}
  const info=$('#send-info');const btn=$('#btn-send');
  btn.disabled=true;info.textContent=t('sending');
  try{
    let j={ok:true,added:0,updated:0,sheet:''};const sheets=[];
    for(const mo of mos){const [y,mm]=mo.split('-');const id=String(Date.now())+mo.replace('-','');
      const payload={id,sheet:BULAN[mm-1].toUpperCase(),year:y,IO:sheetRows('IO',mo),TS:sheetRows('TS',mo),SI:sheetRows('SI',mo)};
      const body=JSON.stringify(payload);let r1=null;
      try{const r=await fetch(url,{method:'POST',body});r1=await r.json();if(!r1||typeof r1.ok!=='boolean')r1=null}catch(e){r1=null}
      if(!r1){
        await fetch(url,{method:'POST',mode:'no-cors',body}).catch(()=>{});
        for(let k=0;k<6&&!r1;k++){await sleep(1500);const st=await jsonp(url);if(st.last&&st.last.id===id)r1=st.last}
        if(!r1)throw new Error(payload.sheet+'?');
      }
      if(!r1.ok)throw new Error(r1.error||'');
      j.added+=r1.added||0;j.updated+=r1.updated||0;sheets.push(r1.sheet);
    }
    j.sheet=sheets.join(', ');
    const d=new Date();ls.set('sl_lastsend',{at:`${ymd(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}`,added:j.added,updated:j.updated,sheet:j.sheet});
    info.innerHTML=`<span class="ok">${esc(t('sent',{s:j.sheet,a:j.added,u:j.updated}))}</span>`;toast(t('sent_toast'));
  }catch(err){info.textContent=t('send_fail')+err.message}
  btn.disabled=false;
};

/* ---------- BERANDA ---------- */
let showAllPend=false;
const TYPEC={IO:['#206bc4','<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>'],TS:['#7c3aed','<path d="M7 7h13M16 3l4 4-4 4"/><path d="M17 17H4M8 13l-4 4 4 4"/>'],SI:['#ea7317','<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>']};
function renderHome(){
  const all=allNotes();const td=today(),yest=daysBefore(td,1);
  let target=all.some(n=>n.date===yest)?yest:'';
  if(!target){let m='';for(const n of all)if(n.date<td&&n.date>m)m=n.date;target=m||latest()}
  $('#h-title').textContent=target===yest?t('h_yest'):t('h_last');$('#h-date').textContent=target?fmtDay(target):'';
  const anchor=latest();const win=all.filter(n=>n.date>=daysBefore(anchor||td,30));
  const {res}=resAll();const printed=printedMap();
  $('#h-stats').innerHTML=['IO','TS','SI'].map(ty=>{const ns=all.filter(n=>n.type===ty&&n.date===target);const wr=ns.filter(n=>res[n.no]).length;const pr=ns.filter(n=>printed.has(n.no)).length;const [col,path]=TYPEC[ty];
    const L=st=>dataLink({tab:'nota',type:ty,st,from:target,to:target});
    const row=(st,lbl,v,c)=>`<a class="srow" href="${L(st)}"><span>${esc(t(lbl))}</span><b style="color:${c}">${v} <i aria-hidden="true">›</i></b></a>`;
    return `<div class="card stat"><a class="top" href="${L('')}"><span class="ic" style="background:${col}1a;color:${col}"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg></span><div><div class="lbl2">${ty} · ${esc(t(ty))}</div><div class="big">${ns.length}</div></div></a>
    <div style="display:flex;flex-direction:column;gap:6px">${row('resi','with_resi',wr,'var(--ok)')}${row('noresi','no_resi',ns.length-wr,ns.length-wr?'var(--y)':'var(--ink)')}${row('printed','printed',pr,'var(--ink)')}${row('notprinted','not_printed',ns.length-pr,ns.length-pr?'var(--r)':'var(--ink)')}</div></div>`}).join('');
  const from=daysBefore(anchor||td,6);
  const pend=win.filter(n=>n.date>=from&&/KOL/i.test(n.remark)&&!res[n.no]).sort((a,b)=>a.date===b.date?(a.no<b.no?1:-1):(a.date<b.date?1:-1));
  $('#p-count').textContent=pend.length?t('p_count',{n:pend.length}):'';
  $('#p-more').style.display=pend.length>10?'':'none';$('#p-more').textContent=showAllPend?t('less'):t('more',{n:pend.length});
  const pill=(txt,c)=>`<span class="st ${c}">${esc(txt)}</span>`;
  $('#p-rows').innerHTML=!all.length?`<tr><td colspan="7" class="hint" style="padding:18px 10px">${esc(t('p_empty'))}</td></tr>`:!pend.length?`<tr><td colspan="7" class="hint" style="padding:18px 10px">${esc(t('p_none'))}</td></tr>`:
    pend.slice(0,showAllPend?200:10).map(n=>{const pr=printed.has(n.no),r=res[n.no];const col=TYPEC[n.type][0];
      return `<tr><td><b style="color:${col};font-size:12px">${n.type}</b></td><th scope="row" style="font-variant-numeric:tabular-nums">${esc(n.no)}</th><td>${esc(cands(n.remark).map(c=>c.s).join(' / ')||n.remark)}</td><td style="white-space:nowrap">${esc(fmtD(n.date))}</td><td>${pr?pill(t('lab_printed'),'g'):pill(t('lab_not'),'r')}</td><td>${r?`<span style="font-variant-numeric:tabular-nums;font-size:13px">${esc(r.resi.resi)}</span>`:pill(t('resi_none'),'y')}</td><td style="text-align:right"><a href="${!pr?'#print?date='+n.date:'#track?date='+n.date}" style="font-weight:600;text-decoration:none;white-space:nowrap">${esc(!pr?t('act_print'):t('act_track'))} →</a></td></tr>`}).join('');
}

$('#p-more').onclick=()=>{showAllPend=!showAllPend;renderHome()};
/* ---------- PENGATURAN ---------- */
function renderSettings(){
  $('#s-nm').value=sender.nm;$('#s-tl').value=sender.tl;
  $('#s-fs').innerHTML=FS.map(x=>`<option${x===opt.fsDef?' selected':''}>${x}</option>`).join('');
  $('#s-items').checked=!!opt.showItems;
  const pd2=opt.paperDef||'a5';$('#s-a5').classList.toggle('on',pd2==='a5');$('#s-th').classList.toggle('on',pd2==='th');
  $('#gs-url').value=ls.get('sl_gs','');const last=ls.get('sl_lastsend',null);
  $('#gs-st').innerHTML=ls.get('sl_gs','')?`<span class="ok">${esc(t('conn'))}</span>${last?' · '+esc(t('last_send',{d:fmtD(last.at.slice(0,10))+' '+last.at.slice(11,16),a:last.added,u:last.updated})):''}`:'';
  $('#v-notes').textContent=t('view_notes',{n:Object.keys(notes).length});$('#v-resi').textContent=t('view_resi',{n:Object.keys(resi).length});$('#v-links').textContent=t('view_links',{n:links.length});
  $('#del-notes').textContent=t('del_notes',{n:Object.keys(notes).length});$('#del-resi').textContent=t('del_resi',{n:Object.keys(resi).length});$('#del-links').textContent=t('del_links',{n:links.length});
  sample();
}
function sample(){const r={a:{nama:'M. Rizki Al Mukarom',alamat:'Jalan Rasamala III, Utan Kayu Selatan, Matraman, Jakarta Timur 13120',telp:'0881080281766'},ins:7499000,items:[{name:'ROKID AI GLASSES NEO RV203',qty:1}]};
  const el=$('#s-sample');el.innerHTML=pagesHTML([r],150,100,1,opt.fsDef);const pg=el.firstElementChild;const w=el.clientWidth||300;if(pg)pg.style.zoom=Math.min(1,(w-16)/(150*3.7795))}
$('#s-nm').addEventListener('input',e=>{sender.nm=e.target.value;ls.set('sl_sender',sender);sample()});
$('#s-tl').addEventListener('input',e=>{sender.tl=e.target.value;ls.set('sl_sender',sender);sample()});
$('#s-fs').addEventListener('change',e=>{opt.fsDef=+e.target.value;opt.fs=opt.fsDef;saveOpt();sample()});
$('#s-items').addEventListener('change',e=>{opt.showItems=e.target.checked;saveOpt();sample()});
$('#s-a5').onclick=()=>{opt.paperDef='a5';opt.paper='a5';saveOpt();renderSettings()};
$('#s-th').onclick=()=>{opt.paperDef='th';opt.paper='th';saveOpt();renderSettings()};
$('#gs-save').onclick=()=>{ls.set('sl_gs',$('#gs-url').value.trim());toast(t('saved'));renderSettings()};
$('#gs-test').onclick=async()=>{const url=$('#gs-url').value.trim();const st=$('#gs-st');if(!/^https:\/\/script\.google\.com\/.+\/exec/.test(url)){st.textContent=t('need_url');return}
  st.textContent=t('testing');try{const r=await jsonp(url);st.innerHTML=r&&r.ok?`<span class="ok">${esc(t('test_ok'))}</span>`:esc(t('test_fail'))}catch(e){st.textContent=t('test_fail')+e.message}};
function twoClick(id,fn){const b=$(id);b.onclick=()=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent=t('sure');setTimeout(()=>{delete b.dataset.sure;renderSettings()},3000);return}delete b.dataset.sure;fn();toast(t('deleted'));render()}}
twoClick('#del-notes',()=>{notes={};meta={};ls.set('sl_notes',notes);ls.set('sl_meta',meta)});
twoClick('#del-resi',()=>{resi={};manual={};ls.set('sl_resi',resi);ls.set('sl_manual',manual)});
twoClick('#del-links',()=>{links=[];ls.set('sl_links',links)});


/* ---------- DATA ---------- */
let dv={tab:'nota',type:'',st:'',from:'',to:'',q:''};let dvAll=false;
function renderData(){
  document.querySelectorAll('#d-tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===dv.tab));
  $('#x-type').innerHTML=[['',t('d_all_type')],['IO','IO · '+t('IO')],['TS','TS · '+t('TS')],['SI','SI · '+t('SI')]].map(([v,l])=>`<option value="${v}"${v===dv.type?' selected':''}>${esc(l)}</option>`).join('');
  $('#x-st').innerHTML=[['',t('d_all_st')],['resi',t('with_resi')],['noresi',t('no_resi')],['printed',t('lab_printed')],['notprinted',t('not_printed')]].map(([v,l])=>`<option value="${v}"${v===dv.st?' selected':''}>${esc(l)}</option>`).join('');
  $('#x-type').style.display=$('#x-st').style.display=dv.tab==='nota'?'':'none';
  $('#x-from').value=dv.from;$('#x-to').value=dv.to;$('#x-q').value=dv.q;
  const {res,byResi}=resAll();const printed=printedMap();const q=dv.q.trim().toLowerCase();
  const inD=d=>(!dv.from||d>=dv.from)&&(!dv.to||d<=dv.to);
  const pill=(txt,c)=>`<span class="st ${c}">${esc(txt)}</span>`;
  const desc=(a,b)=>a<b?1:a>b?-1:0;
  let head,rows;
  if(dv.tab==='nota'){
    head=[t('c_type'),t('c_nota'),t('c_date'),'KOL',t('c_items'),'Label',t('c_resi'),''];
    let L=allNotes().filter(n=>(!dv.type||n.type===dv.type)&&inD(n.date));
    if(dv.st==='resi')L=L.filter(n=>res[n.no]);if(dv.st==='noresi')L=L.filter(n=>!res[n.no]);
    if(dv.st==='printed')L=L.filter(n=>printed.has(n.no));if(dv.st==='notprinted')L=L.filter(n=>!printed.has(n.no));
    if(q)L=L.filter(n=>[n.no,n.remark,n.ref,res[n.no]&&res[n.no].resi.resi,res[n.no]&&res[n.no].resi.nama,...(n.items||[]).map(i=>i.name)].join(' ').toLowerCase().includes(q));
    L.sort((a,b)=>desc(a.date,b.date)||desc(a.no,b.no));
    rows=L.map(n=>{const pr=printed.get(n.no),r=res[n.no];const col=TYPEC[n.type][0];const it=n.items||[];
      const act=!pr?`<a href="#print?date=${n.date}">${esc(t('act_print'))} →</a>`:!r?`<a href="#track?date=${n.date}">${esc(t('act_track'))} →</a>`:'';
      return `<tr><td><b style="color:${col};font-size:12px">${n.type}</b></td><th scope="row" style="font-variant-numeric:tabular-nums;white-space:nowrap">${esc(n.no)}</th><td style="white-space:nowrap">${esc(fmtD(n.date))}</td><td>${esc(n.remark||'')}</td><td title="${esc(it.map(i=>i.qty+'× '+i.name).join('\n'))}">${it.length?esc(it[0].name)+(it.length>1?` <span class="hint">+${it.length-1}</span>`:''):'<span class="hint">—</span>'}</td><td>${pr?pill(t('lab_printed'),'g')+`<div class="hint" style="font-size:12px">${esc(fmtD(pr))}</div>`:pill(t('lab_not'),'r')}</td><td>${r?`<span style="font-variant-numeric:tabular-nums">${esc(r.why==='courier'?(r.eksp+(r.resi.resi?' · '+r.resi.resi:'')):r.resi.resi)}</span>`:pill(t('resi_none'),'y')}</td><td style="text-align:right;white-space:nowrap;font-weight:600">${act}</td></tr>`});
  }else if(dv.tab==='resi'){
    head=[t('c_resi'),t('c_name'),t('c_date'),t('c_price'),t('c_used')];
    let L=Object.values(resi).filter(r=>inD(r.date||''));
    if(q)L=L.filter(r=>[r.resi,r.nama,byResi[r.resi]].join(' ').toLowerCase().includes(q));
    L.sort((a,b)=>desc(a.date||'',b.date||'')||desc(a.resi,b.resi));
    rows=L.map(r=>{const no=byResi[r.resi];return `<tr><th scope="row" style="font-variant-numeric:tabular-nums">${esc(r.resi)}</th><td>${esc(r.nama||'')}</td><td style="white-space:nowrap">${esc(fmtD(r.date||''))}</td><td style="font-variant-numeric:tabular-nums">${r.harga?esc(rp(num(r.harga))):''}</td><td>${no?`<a href="${dataLink({tab:'nota',q:no})}">${esc(no)}</a>`:pill(t('unused'),'n')}</td></tr>`});
  }else{
    head=[t('c_printed_at'),t('c_name'),t('c_nota'),t('c_resi')];
    let L=links.map((l,i)=>Object.assign({i},l)).filter(l=>inD(l.at||''));
    if(q)L=L.filter(l=>[l.nama,l.no].join(' ').toLowerCase().includes(q));
    L.sort((a,b)=>desc(a.at||'',b.at||'')||b.i-a.i);
    rows=L.map(l=>{const r=res[l.no];return `<tr><td style="white-space:nowrap">${esc(fmtD(l.at||''))}</td><th scope="row">${esc(l.nama||'')}</th><td><a href="${dataLink({tab:'nota',q:l.no})}" style="font-variant-numeric:tabular-nums">${esc(l.no)}</a></td><td>${r?esc(r.why==='courier'?r.eksp:r.resi.resi):pill(t('resi_none'),'y')}</td></tr>`});
  }
  $('#d-head').innerHTML='<tr>'+head.map(h=>`<th scope="col">${esc(h)}</th>`).join('')+'</tr>';
  $('#d-count').textContent=t('d_count',{n:rows.length});
  $('#d-rows').innerHTML=rows.length?rows.slice(0,dvAll?5000:100).join(''):`<tr><td colspan="${head.length}" class="hint" style="padding:18px 10px">${esc(t('d_empty'))}</td></tr>`;
  $('#d-more').style.display=rows.length>100?'':'none';$('#d-more').textContent=dvAll?t('less'):t('more',{n:rows.length});
}
const dvSet=o=>{Object.assign(dv,o);dvAll=false;history.replaceState(null,'',dataLink(dv));renderData()};
document.querySelectorAll('#d-tabs button').forEach(b=>b.onclick=()=>dvSet({tab:b.dataset.tab}));
$('#x-type').onchange=e=>dvSet({type:e.target.value});$('#x-st').onchange=e=>dvSet({st:e.target.value});
$('#x-from').onchange=e=>dvSet({from:e.target.value});$('#x-to').onchange=e=>dvSet({to:e.target.value});
$('#x-q').oninput=e=>{dv.q=e.target.value;dvAll=false;history.replaceState(null,'',dataLink(dv));renderData();$('#x-q').focus()};
$('#d-reset').onclick=()=>dvSet({type:'',st:'',from:'',to:'',q:''});
$('#d-more').onclick=()=>{dvAll=!dvAll;renderData()};

/* ---------- navigasi ---------- */
let view='home';
function render(){
  applyLang();
  ['home','print','track','data','settings'].forEach(v=>$('#view-'+v).classList.toggle('show',v===view));
  document.querySelectorAll('.nav a').forEach(a=>a.classList.toggle('on',a.dataset.v===view));
  if(view==='home')renderHome();if(view==='print')renderPrint();if(view==='track')renderTrack();if(view==='settings')renderSettings();if(view==='data')renderData();
}
function route(){const [h,qs]=location.hash.replace('#','').split('?');const P=new URLSearchParams(qs||'');
  view=['home','print','track','data','settings'].includes(h)?h:'home';
  if(view==='data'){dv={tab:P.get('tab')||'nota',type:P.get('type')||'',st:P.get('st')||'',from:P.get('from')||'',to:P.get('to')||'',q:P.get('q')||''};dvAll=false}
  if(view==='print'&&P.get('date')){opt.preset='custom';opt.from=opt.to=P.get('date');saveOpt();history.replaceState(null,'','#print')}
  if(view==='track'&&P.get('date')){opt.tpreset='custom';opt.tfrom=opt.tto=P.get('date');saveOpt();history.replaceState(null,'','#track')}
  render();window.scrollTo(0,0)}
window.addEventListener('hashchange',route);
document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{opt.lang=b.dataset.lang;saveOpt();render()});
function wireDrop(el,input,want){
  input.addEventListener('change',e=>{const f=[...e.target.files];e.target.value='';if(f.length)handleFiles(f,want)});
  el.addEventListener('dragover',e=>{e.preventDefault();el.classList.add('over')});
  el.addEventListener('dragleave',()=>el.classList.remove('over'));
  el.addEventListener('drop',e=>{e.preventDefault();el.classList.remove('over');const f=[...e.dataTransfer.files];if(f.length)handleFiles(f,want)});
}
wireDrop($('#drop-nota'),$('#f-nota'),'nota');
// drop di mana saja di halaman
(()=>{let dc=0;const ov=$('#dropall');const isF=e=>[...(e.dataTransfer&&e.dataTransfer.types||[])].includes('Files');
  window.addEventListener('dragenter',e=>{if(!isF(e))return;dc++;ov.classList.add('show')});
  window.addEventListener('dragleave',()=>{if(--dc<=0){dc=0;ov.classList.remove('show')}});
  window.addEventListener('dragover',e=>{if(isF(e))e.preventDefault()});
  window.addEventListener('drop',e=>{if(!isF(e))return;e.preventDefault();dc=0;ov.classList.remove('show');document.querySelectorAll('.over').forEach(x=>x.classList.remove('over'));
    if(e.defaultPrevented&&e.target.closest&&e.target.closest('#drop-nota,#drop-resi'))return;
    const f=[...e.dataTransfer.files];if(f.length)handleFiles(f,view==='track'?'resi':'nota')});
})();wireDrop($('#drop-resi'),$('#f-resi'),'resi');
window.addEventListener('resize',()=>{if(view==='print')renderPages();if(view==='settings')sample()});
(()=>{const seen=new Set(),o=[];for(const x of PL.items){const k=x.n.toLowerCase();if(!seen.has(k)){seen.add(k);o.push(x.n)}}for(const n of BUILTIN){const k=n.toLowerCase();if(!seen.has(k)){seen.add(k);o.push(n)}}const dl=document.createElement('datalist');dl.id='dl-barang';dl.innerHTML=o.map(n=>`<option value="${esc(n)}">`).join('');document.body.appendChild(dl)})();
route();
}
