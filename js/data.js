/* ---------- Penyimpanan ---------- */
// Semua hubungan ke Supabase ada di sini. Tampilannya di main.js.
const alamat=new URLSearchParams(location.search),pulang=alamat.has('code'),gagalMasuk=alamat.has('error'); // dibaca sebelum Supabase membersihkan alamatnya
const sb=SUPABASE.url?supabase.createClient(SUPABASE.url,SUPABASE.key,{auth:{flowType:'pkce'}}):null;
const tahu=new Map(); // semua cerita yang pernah diterima, per id
let stories=[]; // tumpukan kartu di halaman depan
let uid=null,who; // who: undefined = belum tahu, null = belum punya nama pena, {name,bio} = siap

const PESAN={LOGIN_REQUIRED:'Silakan masuk terlebih dahulu.',NO_PROFILE:'Silakan pilih nama pena terlebih dahulu.',PEN_INVALID:'Nama itu tidak dapat digunakan. Silakan pilih nama lain.',PEN_TAKEN:'Nama pena itu sudah digunakan. Silakan pilih nama lain.',
  FORBIDDEN:'Hanya admin yang dapat melakukan ini.',INVALID_INPUT:'Isian belum sesuai. Silakan periksa kembali.',PROFILE_GONE:'Profil ini tidak ditemukan. Mungkin namanya sudah diganti.',NOT_FOUND:'Cerita ini sudah dihapus atau ditutup oleh penulisnya.',BLOCKED:'Akun Anda sedang dibatasi, sehingga belum dapat menulis.',
  DAILY_LIMIT:'Batasnya 10 cerita per hari. Silakan lanjutkan besok.',COMMENT_LIMIT:'Batas komentar hari ini sudah tercapai. Silakan lanjutkan besok.',COMMENT_GONE:'Komentar ini sudah dihapus.',ALREADY_REPORTED:'Anda sudah pernah melaporkan ini.',PUTUS:'Belum terhubung. Silakan coba beberapa saat lagi.'};
const pesan=e=>PESAN[e.message]||'Koneksi gagal dan perubahan belum tersimpan. Silakan coba lagi.';
async function panggil(nama,isi){
  if(!sb)throw Error('PUTUS');
  const {data,error}=await sb.rpc(nama,isi);if(error)throw Error(error.message);return data;
}
// Id yang sama dipakai lagi selama isinya sama, supaya kirim ulang setelah koneksi putus nggak jadi dobel.
const kiriman={};
function idUlang(jenis,isi){const j=JSON.stringify(isi);if(kiriman[jenis]?.j!==j)kiriman[jenis]={j,id:crypto.randomUUID()};return kiriman[jenis].id;}

// Database menghitung emoji satu huruf, JavaScript bisa dua. Rentang potongan diterjemahkan di sini.
const keHuruf=(b,n)=>[...b.slice(0,n)].length,keIndeks=(b,n)=>[...b].slice(0,n).join('').length;
function lama(iso){
  const m=Math.max(0,(Date.now()-new Date(iso))/6e4);
  return m<1?'baru saja':m<60?Math.floor(m)+' menit':m<1440?Math.floor(m/60)+' jam':m<43200?Math.floor(m/1440)+' hari':new Date(iso).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'});
}
const komen=c=>({id:c.id,n:c.pen_name,t:c.body,pen:c.is_author,me:c.is_mine});
function kenal(r){ // baris database jadi cerita; cerita yang sama selalu objek yang sama
  const s=tahu.get(r.id)||{id:r.id,b:null,c:null};tahu.set(r.id,s);
  Object.assign(s,{t:r.title,a:r.pen_name||'Anonim',me:r.is_mine,k:r.category,v:r.visibility,w:lama(r.sort_at),wkt:r.sort_at,cut:pendek(r.cut),off:!r.comments_on,n:r.comment_count,c0:r.first_comment&&komen(r.first_comment),tutup:r.hidden});
  if(!s.kirim?.on){s.on=r.liked;s.l=r.like_count-r.liked;}
  if(!s.kirim?.sv)s.sv=r.saved;
  if('was_anon' in r)s.bekas={anon:r.was_anon,public:r.was_public};
  if('body' in r){s.b=r.body;s.at=keIndeks(r.body,r.cut_at);s.end=keIndeks(r.body,r.cut_end);}
  return s;
}
const punyaku=()=>[...tahu.values()].filter(s=>s.me).sort((a,b)=>a.wkt<b.wkt?1:-1),tersimpan=()=>[...tahu.values()].filter(s=>s.sv);

// Cerita berseri: s.seri = [{id,t}] berurutan, atau null kalau tunggal. Gagal memuatnya nggak menghalangi membaca.
async function muatBagian(l){
  l=l.filter(s=>!s.hilang);if(!l.length)return;
  try{
    const p=[];for(let n=0;n<l.length;n+=100)p.push(panggil('story_parts',{p_ids:l.slice(n,n+100).map(s=>s.id)}));
    const m=new Map();for(const r of (await Promise.all(p)).flat()){if(!m.has(r.story_id))m.set(r.story_id,[]);m.get(r.story_id).push({id:r.id,t:r.title});}
    for(const s of l)s.seri=m.get(s.id)||null;
  }catch{}
}
async function cariCerita(id){ // bagian lain yang mungkin belum pernah dimuat, lengkap dengan isinya
  let s=tahu.get(id);
  if(!s||s.b==null){const [r]=await panggil('get_story',{p_id:id});if(!r)throw Error('NOT_FOUND');s=kenal(r);}
  if(!s.seri)await muatBagian([s]);return s;
}
// Nama yang bercentang atau admin, diambil sekali. Gagal memuatnya cuma membuat centangnya nggak tampil.
const lencana=new Map();
async function muatLencana(){try{const r=await panggil('badges');lencana.clear();for(const x of r)lencana.set(x.pen_name,{sah:x.verified,admin:x.is_admin});}catch{}}
let aduan=null; // khusus admin: {cerita:[...],komentar:[...]} yang dilaporkan
async function muatAduan(){const [cerita,komentar]=await Promise.all([panggil('admin_reports'),panggil('admin_comment_reports')]);aduan={cerita,komentar};}
const umpan={akhir:null,habis:false,gagal:false,jalan:null};
function muatFeed(){
  if(umpan.jalan||umpan.habis)return umpan.jalan;
  umpan.gagal=false;
  return umpan.jalan=(async()=>{
    try{
      const r=await panggil('feed_page',umpan.akhir?{p_before_at:umpan.akhir.sort_at,p_before_id:umpan.akhir.id}:{});
      umpan.akhir=r.at(-1)||umpan.akhir;umpan.habis=r.length<30;
      const l=r.map(kenal);await muatBagian(l);
      for(const s of l)if(!stories.includes(s))stories.push(s);
    }catch{umpan.gagal=true;}
    umpan.jalan=null;
  })();
}
async function muatAkun(){
  const {data,error}=await sb.from('profiles').select('pen_name,bio,avatar').maybeSingle();if(error)throw Error(error.message);
  who=data?{name:data.pen_name,bio:data.bio,avatar:data.avatar,pengikut:null}:null;
  if(who)who.admin=await panggil('is_admin').then(x=>x===true,()=>false);
  if(who)await Promise.all([muatPunya(),panggil('my_saves').then(r=>muatBagian(r.map(kenal)))]);
}
const muatPunya=async()=>muatBagian((await panggil('my_stories')).map(kenal));
let ikutan=null; // {orang:[{name,avatar}],isi:[cerita Publik mereka]}
async function muatIkutan(){
  const [o,r]=await Promise.all([panggil('my_follows'),panggil('followed_stories')]);
  const isi=r.map(kenal);await muatBagian(isi);ikutan={orang:o.map(x=>({name:x.pen_name,avatar:x.avatar})),isi};
}
async function muatProfil(){
  const [p]=await Promise.all([panggil('get_profile',{p_pen_name:who.name}),muatPunya(),muatIkutan(),who.admin&&muatAduan()]);
  if(p[0]){who.pengikut=p[0].follower_count;who.no=p[0].member_no;}
}
// Sama seperti suka: tampil dulu, dikirim di belakang, dan geseran cepat cukup mengirim keadaan terakhirnya.
async function kirimIkuti(name,o){
  if(o.kirim)return;o.kirim=true;let v;
  try{do{v=o.ikut;await panggil('set_follow',{p_pen_name:name,p_on:v});}while(v!==o.ikut);muatIkutan().catch(()=>{});}
  catch(e){if(o.ikut===v){o.ikut=!v;o.pengikut+=v?-1:1;}segar();toast(pesan(e));}
  o.kirim=false;
}
async function muatIsi(s){
  if(s.b!=null)return;
  await (s.ambil??=(async()=>{
    try{const [r]=await panggil('get_story',{p_id:s.id});if(!r)throw Error('NOT_FOUND');kenal(r);}finally{s.ambil=null;}
  })());
}
async function muatKomentar(s){s.c=(await panggil('get_comments',{p_id:s.id})).map(komen);hitung(s);}
const hitung=s=>{s.n=s.c.length;s.c0=s.c[0]||null;};
const orang=new Map(); // nama pena -> {bio,isi,lagi}, atau null kalau nggak ketemu
async function muatOrang(n,lanjut){
  const o=lanjut&&orang.get(n),z=o&&o.isi.at(-1);
  const [p,r]=await Promise.all([o?[o]:panggil('get_profile',{p_pen_name:n}),panggil('author_stories',{p_pen_name:n,...(z?{p_before_at:z.wkt,p_before_id:z.id}:{})})]);
  const baru=r.map(kenal);await muatBagian(baru);
  orang.set(n,p[0]?{...(o||{bio:p[0].bio,avatar:p[0].avatar,cerita:p[0].story_count,suka:p[0].like_count,pengikut:p[0].follower_count,ikut:p[0].is_following,no:p[0].member_no,aku:p[0].is_me}),isi:[...(o?o.isi:[]),...baru],lagi:r.length===30}:null);
}
// Suka dan simpanan: tampil dulu, dikirim di belakang. Ketukan cepat cukup mengirim keadaan terakhirnya.
async function kirimTanda(s,f){
  s.kirim??={};if(s.kirim[f])return;s.kirim[f]=true;let v;
  try{do{v=!!s[f];await panggil(f==='on'?'set_like':'set_saved',{p_id:s.id,p_on:v});}while(v!==!!s[f]);}
  catch(e){s[f]=!v;segar();toast(pesan(e));}
  s.kirim[f]=false;
}
const isiCerita=o=>({p_title:o.t,p_body:o.b,p_category:o.k,p_cut_at:keHuruf(o.b,o.at),p_cut_end:keHuruf(o.b,o.end),p_comments_on:!o.off});
async function buatCerita(o){
  const isi={...isiCerita(o),p_visibility:o.v,...(o.lanjut?{p_after:o.lanjut.id}:{})},id=idUlang('cerita',isi);await panggil('create_story',{p_id:id,...isi});delete kiriman.cerita;
  const s=kenal({id,title:o.t,cut:o.b.slice(o.at,o.end),category:o.k,visibility:o.v,pen_name:who.name,sort_at:new Date().toISOString(),is_mine:true,hidden:false,comments_on:!o.off,like_count:0,liked:false,saved:false,comment_count:0,first_comment:null,was_anon:o.v==='anon',was_public:o.v==='public'});
  Object.assign(s,{b:o.b,at:o.at,end:o.end});if(o.lanjut)await muatBagian(punyaku());return s;
}
async function kirimKomentar(s,t){
  const isi={p_story_id:s.id,p_body:t},id=idUlang('komentar',isi);await panggil('add_comment',{p_id:id,...isi});delete kiriman.komentar;
  if(!s.c)return muatKomentar(s);
  s.c.push({id,n:s.me?null:who.name,t,pen:s.me,me:true});hitung(s);
}
const hapusKomentar=async(s,k)=>{await panggil('delete_comment',{p_id:k.id});buangKomentar(s,k);};
const buangKomentar=(s,k)=>{if(s.c){s.c=s.c.filter(z=>z.id!==k.id);hitung(s);}};
const kirimLaporan=d=>d.k?panggil('report_comment',{p_id:d.k.id,p_reason:d.alasan}):panggil('report_story',{p_id:d.s.id,p_reason:d.alasan,p_note:d.catatan.trim()});
async function keluarAkun(){
  await sb.auth.signOut({scope:'local'});
  for(const k of Object.keys(localStorage))if(/^sb-.+-auth-token/.test(k))localStorage.removeItem(k); // tetap keluar walaupun akunnya sudah dihapus atau internet putus
  location.reload();
}
// Tombol resmi Google: loginnya langsung dari alamat web ini, nggak lewat alamat Supabase.
// Skripnya baru diambil waktu lembar masuk dibuka. Google menerima nonce yang sudah di-hash, Supabase yang mentah.
let gis=null,nonce;
const siapGoogle=selesai=>gis??=(async()=>{
  try{
    await new Promise((ya,gagal)=>{const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.onload=ya;s.onerror=gagal;document.head.append(s);});
    nonce=crypto.randomUUID();
    const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(nonce)))].map(b=>b.toString(16).padStart(2,'0')).join('');
    google.accounts.id.initialize({client_id:GOOGLE,callback:r=>selesai(r.credential),nonce:h});
  }catch(e){gis=null;throw e;}
})();
let lagiMasuk=false;
async function masukToken(token){
  lagiMasuk=true;
  try{
    const {data,error}=await sb.auth.signInWithIdToken({provider:'google',token,nonce});if(error)throw error;
    uid=data.user.id;
  }finally{lagiMasuk=false;}
  await segarkanAkun();
}
// Yang sudah terlanjur dimuat sebagai tamu diambil ulang, supaya tanda suka, simpanan, dan cerita sendiri benar.
async function segarkanAkun(){
  const n=stories.length;let sudah=0;
  for(const s of tahu.values())s.c=null;orang.clear();ikutan=null;
  await Promise.all([muatAkun(),(async()=>{await umpan.jalan;Object.assign(umpan,{akhir:null,habis:false});do{await muatFeed();sudah+=30;}while(sudah<n&&!umpan.habis&&!umpan.gagal);})()]);
}
// Cadangan kalau skrip Google diblokir: pindah halaman lewat Supabase.
async function masukGoogle(){
  const {error}=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}});if(error)throw error;
}
