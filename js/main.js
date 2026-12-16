const kinds={curhat:['Curhat'],fiksi:['Fiksi'],horor:['Horor'],romansa:['Romansa'],lucu:['Lucu']};
const $=s=>document.querySelector(s);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const teks=(t,c,x)=>{const e=el(t,c,x);e.dir='auto';return e}; // tulisan orang, bisa saja Arab
const tanda=(e,f)=>{e.dataset.f=f;return e}; // kunci fokus yang tetap sama walaupun elemennya digambar ulang
const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5S3.5 15.4 3.5 9.3A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8.5 2.5c0 6.1-8.5 11.2-8.5 11.2z"/></svg>';
const TALK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11h-9l-4.5 4v-4H4z"/></svg>';
const UNDO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5L4 10l5 5M4 10h10a5.5 5.5 0 0 1 0 11h-3" stroke-linecap="round"/></svg>';
const MARK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12v16.5l-6-4.5-6 4.5z"/></svg>';
const CROSS='<svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg>';
let i=0,busy=false,sudahMulai=false;
const past=[]; // kartu yang sudah lewat: {s, dir, fresh}
// Cerita Private nggak pernah jadi kartu, adanya di Profil. i boleh menunjuk ke sana; yang tampil kartu berikutnya.
const tampak=s=>s.v!=='private'&&!s.hilang,cur=()=>stories.slice(i).find(tampak),balik=()=>past.findLastIndex(x=>tampak(x.s));
// Label penulis dihitung waktu menggambar, jadi ikut berubah kalau nama pena atau privasinya diganti.
const nama=s=>!s.me?s.a:s.v==='private'?'Hanya Anda yang dapat melihat':'Anda, sebagai '+(s.v==='anon'?'Anonim':namaku());
const centang=n=>{if(!lencana.get(n)?.sah)return[];const c=el('span','sah');c.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 1.500l2.900 2.200 3.600-.1 1 3.500 3 2-1.200 3.400 1.200 3.400-3 2-1 3.500-3.600-.1L12 23.500l-2.900-2.200-3.600.1-1-3.500-3-2 1.200-3.400-1.200-3.400 3-2 1-3.500 3.600.1z"/><path d="M7.700 12.500l3 3 5.600-6"/></svg>';c.setAttribute('role','img');c.setAttribute('aria-label','Terverifikasi');return[c];};
const namaku=()=>who?.name||'nama pena Anda';
const tint=(e,s)=>{e.style.setProperty('--bg',`var(--k-${s.k})`);e.style.setProperty('--fg',`var(--t-${s.k})`);};

/* ---------- Lapisan ---------- */
// Semua yang terbuka di atas halaman depan ada di sini. Menutup apa pun = history.back(), jadi tombol kembali HP ikut jalan.
const tumpuk=[],alas={}; // {jenis,data,gulir,fokus}; alas = halaman depan
const LAPIS={ // [wadah, bagian yang menggulir, fokus awal, penggambar]
  baca:['#page','#page','.bar .link',s=>read(s)],komentar:['#talk','#list','#say',s=>talk(s)],simpanan:['#keep','#kept','.x',()=>keep()],bagian:['#parts','#partl','.x',s=>daftarBagian(s)],
  profil:['#me','#mine','#mx',()=>me()],ubahProfil:['#me','#mine','#mx',()=>meEdit()],aturCerita:['#me','#mine','#mx',s=>meStory(s)],orang:['#me','#mine','#mx',n=>person(n)],laporan:['#me','#mine','#mx',()=>laporan()],pengaturan:['#me','#mine','#mx',()=>pengaturan()],lapor:['#me','#mine','#mx',d=>lapor(d)],masuk:['#login','#login','.x',()=>masuk()],
  tulis1:['#write','#wb','#wt',s=>tulis1(s)],tulis2:['#write','#s2','#wx',s=>tulis2(s)]};
const atas=()=>tumpuk.at(-1)||alas,wadah=l=>l.jenis?LAPIS[l.jenis][0]:'#home';
const kunci=e=>e?.id?'#'+e.id:e?.dataset?.f?`[data-f="${e.dataset.f}"]`:'';
// Lapisan mati dilewati waktu mundur: ceritanya dihapus, atau komentarnya sudah nggak ada.
const mati=l=>typeof l.data==='object'&&(l.data.hilang||l.jenis==='komentar'&&(l.data.v==='private'||!!l.data.off));
let punya=true,nanti=null,tunggu,jaga=0,ketuk=null,pudar=null; // punya = riwayat browser bisa dipakai; nanti = mundur yang belum dibalas popstate
try{history.replaceState({d:0},'');}catch{punya=false;}
function simpan(){const l=atas();if(l.jenis)l.gulir=$(LAPIS[l.jenis][1]).scrollTop;if(l.jenis==='baca')l.data.sampai=l.gulir/($('#page').scrollHeight-$('#page').clientHeight||1);l.fokus=kunci(document.activeElement)||kunci(ketuk);} // Safari nggak memfokus tombol yang diketuk
function buka(jenis,data){
  if(nanti)return;
  const dari=ketuk?.isConnected?ketuk:document.activeElement,dulu=wadah(atas()),asal=/^(profil|orang)$/.test(jenis)&&dulu!=='#me'?titik(dari):null;
  simpan();toastOff();tumpuk.push({jenis,data,gulir:0,fokus:'',baru:true,asal});
  if(punya)try{history.pushState({d:tumpuk.length},'');}catch{punya=false;}
  jaga=performance.now()+350;if(jenis==='tulis1')muat(data);if(jenis==='baca')pernah=true;tampil();ambil(atas());
  if(asal){const t=TOKOH[jenis==='profil'?who.avatar:orang.get(data)?.avatar]||TOKOH[0];masukGerbang($('#me'),$(dulu),asal,t.bg);}
  else if(!calm.matches&&wadah(atas())==='#me')$('#mine').animate([{opacity:0,transform:'translateX(28px)'},{opacity:1,transform:'none'}],{duration:300,easing:'cubic-bezier(.2,.8,.2,1)'});
  else if(!calm.matches&&jenis==='tulis1')$('#write').animate([{opacity:0,transform:'translateY(48px)'},{opacity:1,transform:'none'}],{duration:340,easing:'cubic-bezier(.2,.8,.2,1)'});
  if(jenis==='baca'){const g=$('#page'),r=data.sampai;if(r>=.1&&r<=.9)g.scrollTop=r*(g.scrollHeight-g.clientHeight); // lanjut dari posisi baca terakhir
    g.animate([{opacity:0},{opacity:1}],{duration:200,easing:'ease-out'});}
}
function mundur(n=1,lalu){if(nanti||!tumpuk.length)return;nanti={lalu};pergi(n);}
function pergi(n){
  const d=tumpuk.length-n;nanti??={};if(!punya)return turun(d);
  tunggu=setTimeout(()=>{punya=false;turun(d);},800); // riwayat nggak menjawab: lanjut pakai tumpukan di memori
  history.go(-n);
}
function turun(d){ // satu-satunya tempat lapisan dibuang
  clearTimeout(tunggu);simpan();const dulu=wadah(atas()),asal=dulu==='#me'&&tumpuk.slice(d).find(l=>l.asal)?.asal;
  while(tumpuk.length>d){const l=tumpuk.pop();if(l.jenis==='tulis1')titip(l.data);if(l.jenis==='ubahProfil'&&drafProfil)toast('Perubahan profil belum disimpan.');}
  let n=0;while(n<tumpuk.length&&mati(tumpuk.at(-1-n)))n++;
  if(n)return pergi(n);
  const lalu=nanti?.lalu;nanti=null;jaga=performance.now()+350;tampil();if(asal&&wadah(atas())!=='#me')keluarGerbang($('#me'),asal);lalu?.();
}
addEventListener('popstate',e=>{
  const d=e.state?.d||0,n=tumpuk.length;punya=true;
  if(d>n)history.go(n-d); // tombol maju: lapisan yang sudah ditutup nggak dibuka ulang
  else if(d<n)turun(d);
});
// Menggambar semuanya dari data terbaru. Panggil segar() kalau lapisannya nggak berganti, supaya gulir dan fokusnya ikut.
function tampil(){
  const l=atas(),r=tumpuk.findLast(x=>x.jenis==='baca'&&!mati(x)),g=$('#page'),lembar=l.jenis&&l!==r?wadah(l):'';
  batalTutup();const turunan=['#talk','#keep','#parts','#login'].find(q=>!$(q).hidden);if(pudar){pudar.cancel();pudar=null;g.hidden=true;}
  ['#talk','#keep','#parts','#me','#login','#write'].forEach(q=>$(q).hidden=q!==lembar);
  $('.shade').hidden=!lembar;if(turunan&&!lembar)keluarLembar($(turunan),$('.shade'));$('#home').inert=!!l.jenis;g.inert=!r||!!lembar;
  if(r){g.hidden=false;read(r.data);g.scrollTop=r.gulir;}
  else if(!g.hidden){pudar=g.animate([{opacity:1},{opacity:0}],{duration:200,easing:'ease-in',fill:'forwards'});pudar.onfinish=()=>{g.hidden=true;pudar.cancel();pudar=null;};}
  if(!busy)draw();
  if(lembar){LAPIS[l.jenis][3](l.data);$(LAPIS[l.jenis][1]).scrollTop=l.gulir;}
  const w=$(wadah(l)),f=l.jenis!=='tulis1'&&l.fokus&&w.querySelector(l.fokus); // tulis1 selalu balik ke tulisannya
  const awal=!l.jenis?(cur()?'.card':'#again'):l.jenis==='tulis1'&&$('#wt').value?'#wb':LAPIS[l.jenis][2];
  (f&&!f.disabled&&f.offsetParent?f:w.querySelector(awal)).focus({preventScroll:true});
}
const segar=()=>{simpan();tampil();};
// Isi lapisan yang baru dibuka diambil di belakang, lalu digambar ulang kalau lapisannya masih di atas.
const AMBIL={baca:s=>s.b==null&&muatIsi(s),komentar:s=>muatKomentar(s),orang:n=>muatOrang(n),profil:()=>who&&muatProfil(),laporan:()=>muatAduan()};
async function ambil(l){
  const p=AMBIL[l.jenis]?.(l.data);if(!p)return;l.gagal='';
  try{await p;}catch(e){
    l.gagal=pesan(e);
    if(e.message==='NOT_FOUND'&&typeof l.data==='object'){l.data.hilang=true;if(atas()===l)mundur();toast(l.gagal);return;}
  }
  if(tumpuk.includes(l)&&!nanti)segar();
}
const tungguan=l=>{const d=el('div','tunggu');d.setAttribute('role','status');d.append(el('p','hint',l.gagal||'Memuat…'));if(l.gagal){const b=el('button','pill','Coba lagi');b.onclick=()=>{l.gagal='';segar();ambil(l);};d.append(b);}return d;};
const lapisan=(jenis,data)=>tumpuk.findLast(l=>l.jenis===jenis&&l.data===data)||{};
// Tombol yang menunggu jawaban server: nggak bisa diketuk dua kali, gagalnya selalu diberitahu.
async function kerja(b,f){if(b.disabled)return;b.disabled=true;try{await f();}catch(e){toast(pesan(e));}b.disabled=false;}
function siap(){ // boleh nulis, suka, simpan, komentar? Kalau belum, diarahkan ke langkah berikutnya
  if(uid&&who)return true;
  if(!sb||!sudahMulai||uid&&who===undefined){toast(sb?'Sedang menghubungkan. Silakan coba lagi.':PESAN.PUTUS);if(sudahMulai&&uid)muatAkun().then(segar,()=>{});return false;}
  awet();buka(uid?'ubahProfil':'masuk');return false;
}
// Ketukan dobel: yang kedua jangan sampai menembus ke lapisan yang baru terbuka. Klik dari keyboard (detail 0) nggak kena.
addEventListener('click',e=>{if(e.detail>0&&(nanti||performance.now()<jaga)){e.stopPropagation();e.preventDefault();}else ketuk=e.target.closest?.('button');},true);
addEventListener('keydown',e=>{
  if(e.repeat||e.isComposing)return;
  if(e.key==='Escape')return mundur();
  const dir={ArrowLeft:-1,ArrowRight:1}[e.key];
  if(dir&&!tumpuk.length&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.shiftKey&&!e.target.closest?.('input,textarea')){e.preventDefault();fly(dir);}
});

/* ---------- Tumpukan kartu ---------- */
const STAIN='<svg class="stain" viewBox="0 0 150 150" aria-hidden="true"><path d="M150 34C132 30 128 44 114 42S98 52 100 64 82 72 80 84 92 98 90 110 106 122 116 118 136 132 150 126Z"/><ellipse cx="66" cy="62" rx="7" ry="5" transform="rotate(28 66 62)"/><circle cx="52" cy="48" r="2.6"/><ellipse cx="70" cy="122" rx="5" ry="3.6" transform="rotate(-34 70 122)"/><circle cx="58" cy="134" r="2"/><circle cx="84" cy="36" r="3.4"/><circle cx="104" cy="22" r="2"/></svg>';
let pernah=false; // sudah pernah membuka cerita: petunjuk di kartu nggak perlu lagi
function card(s){
  const b=el('button','card'),n=s.cut.length;tint(b,s);b.dataset.z=n>150?19:n>90?23:26;
  if(s.k==='horor')b.innerHTML=STAIN;
  const ket=el('span','cap',(s.seri?ketBagian(s)+', ':'')+nama(s));ket.append(...(s.v==='public'?centang(s.me?who?.name:s.a):[]),', '+kinds[s.k][0]+', '+s.w);
  b.append(teks('span','ti',s.t),teks('q','',s.cut),ket);if(!pernah)b.append(el('span','ajak','Ketuk untuk membaca'));
  b.setAttribute('aria-label','Baca cerita '+s.t+': '+s.cut);return tanda(b,'kartu');
}
// Muat di antara tombol atas dan bawah yang sebenarnya: petunjuknya disembunyikan dulu, lalu hurufnya dikecilkan dulu, baru barisnya dibatasi.
function pas(){
  const h=$('#home'),a=$('#acts');if(a.hidden)return;
  h.style.setProperty('--atas',$('.hd').offsetHeight+'px');h.style.setProperty('--bawah',h.clientHeight-a.offsetTop+$('#peek').offsetHeight+'px');
  for(const c of $('#pile').children){
    const ti=c.querySelector('.ti'),cap=c.querySelector('.cap'),aj=c.querySelector('.ajak'),cs=getComputedStyle(c),ruang=c.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
    const lebih=()=>{const x=aj&&!aj.hidden?aj:cap;return x.offsetTop+x.offsetHeight-ti.offsetTop-ruang;};
    let z=Math.round(c.dataset.z*(h.clientWidth>=760&&h.clientHeight>=480?1.3:1));c.classList.remove('sesak');c.style.setProperty('--z',z+'px');
    if(aj){aj.hidden=false;aj.hidden=lebih()>0;}
    while(lebih()>0&&z>17)c.style.setProperty('--z',--z+'px');
    if(lebih()>0){c.style.setProperty('--n',1);c.classList.add('sesak');c.style.setProperty('--n',1+Math.max(0,Math.floor(-lebih()/(z*1.6))));}
  }
}
const chrome=q=>$('#home').style.setProperty('--q',q); // tombol memudar selama halaman digeser
const paint=s=>$('#home').style.setProperty('--fg',s?`var(--t-${s.k})`:'var(--plum)');
function draw(){
  const end=!cur(),ada=document.activeElement,f=!tumpuk.length&&$('#home').contains(ada)&&kunci(ada);paint(cur());chrome(1);suasana();
  $('#prof').innerHTML=who?`<span class="pot">${tokoh(who.avatar)}</span>`:USER;['pile','peek','acts'].forEach(x=>$('#'+x).hidden=end);$('#done').hidden=!end;$('#later').hidden=!tersimpan().length;$('#undoEnd').hidden=balik()<0;count();
  if(stories.slice(i).filter(tampak).length<8)lanjutFeed();
  if(end){
    const [h,p,b]=umpan.gagal?['Cerita gagal dimuat','Periksa koneksi internet Anda, lalu coba lagi.','Coba lagi']:umpan.jalan||!sudahMulai?['Memuat cerita…','','']:stories.some(tampak)?['Anda sudah sampai di akhir','Cerita baru akan muncul di sini.','Baca dari awal']:['Belum ada cerita','Jadilah yang pertama menulis di sini.',''];
    $('#done h2').textContent=h;$('#done p').textContent=p;$('#again').textContent=b;$('#again').hidden=!b;
    return tumpuk.length||$('#again').focus({preventScroll:true});
  }
  const els=stories.slice(i).filter(tampak).slice(0,2).map((s,n)=>{const c=card(s);c.style.zIndex=2-n;if(n){c.tabIndex=-1;c.setAttribute('aria-hidden','true');}tulisKartu(c,s,!n);return c;});
  $('#pile').replaceChildren(...els);drag(els[0]);meta();pas();
  if(f){const e=$('#home').querySelector(f);(e?.offsetParent&&!e.disabled?e:els[0]).focus({preventScroll:true});} // fokus jangan jatuh waktu tombolnya digambar ulang
}
// Muatan berikutnya. Kartu yang lagi dipegang nggak digambar ulang, kecuali memang kurang.
function lanjutFeed(){
  if(!sudahMulai||umpan.jalan||umpan.habis||umpan.gagal)return;
  muatFeed().then(()=>{if($('#pile').childElementCount<2||$('#pile').hidden)segar();});
}
const suasana=()=>{const s=tumpuk.findLast(l=>l.jenis==='baca')?.data||cur();if(s)mood(s.k);};
function buttons(s){
  const like=tanda(el('button','ic'),'suka'),say=tanda(el('button','ic'),'komentar');
  const show=()=>{like.innerHTML=HEART;like.append(el('span','',s.l+(s.on?1:0)));like.setAttribute('aria-pressed',!!s.on);like.setAttribute('aria-label','Suka, '+(s.l+(s.on?1:0)));};
  like.onclick=()=>{if(!siap())return;s.on=!s.on;show();kirimTanda(s,'on');if(s.on&&!calm.matches)like.firstChild.animate([{transform:'scale(1)'},{transform:'scale(1.35)'},{transform:'scale(1)'}],{duration:260,easing:'ease-out'});};show();
  say.innerHTML=TALK;say.append(el('span','',s.off?'':s.n));say.disabled=!!s.off;say.setAttribute('aria-label',s.off?'Komentar dinonaktifkan penulis':'Komentar, '+s.n);say.onclick=()=>buka('komentar',s);
  const bm=tanda(el('button','ic bm'),'simpan');bm.innerHTML=MARK;
  const mark=()=>{bm.setAttribute('aria-pressed',!!s.sv);bm.setAttribute('aria-label',s.sv?'Hapus dari simpanan':'Simpan untuk nanti');};mark();
  bm.onclick=()=>{if(!siap())return;s.sv=!s.sv;kirimTanda(s,'sv');mark();count();s.sv?toast('Disimpan untuk nanti'):toastOff();};
  return s.v==='private'?[bm]:[like,say,bm];
}
function count(){const n=tersimpan().length,b=$('#saved');b.innerHTML=MARK;if(n)b.append(el('span','',n));b.setAttribute('aria-label','Baca nanti, '+n+' cerita');}
let toastT;
function toastOff(){clearTimeout(toastT);$('#toast').hidden=true;$('#peek').style.visibility='';}
function toast(t,batal){ // batal: aksi tombol Batal, boleh kosong
  const x=$('#toast');toastOff();x.hidden=false;x.firstChild.textContent=t;x.lastChild.hidden=!batal;x.lastChild.onclick=batal;
  const h=$('#home'),k=$('#acts'); // tombol bisa turun jadi dua baris di layar sempit
  x.style.bottom=(tumpuk.length||k.hidden?84:Math.max(84,h.clientHeight-k.offsetTop+8))+'px';
  $('#peek').style.visibility='hidden';toastT=setTimeout(toastOff,4000);
}
function meta(){
  const s=cur();if(!s)return;
  const un=el('button','ic');un.id='undo';un.innerHTML=UNDO;un.disabled=balik()<0;un.setAttribute('aria-label','Kembalikan kartu terakhir');un.onclick=undo;
  const nx=el('button','link','Berikutnya');nx.id='next';nx.onclick=()=>fly(-1);
  const jalan=el('span','jalan');jalan.append(un,nx);$('#acts').replaceChildren(...buttons(s),jalan);
  const pk=$('#peek');
  if(s.off)pk.replaceChildren(el('p','','Penulis menonaktifkan komentar untuk cerita ini.'));
  else if(!s.c0)pk.replaceChildren(el('p','','Belum ada komentar.'));
  else{const n=sebut(s.c0),t=s.c0.t,b=tanda(el('button'),'intip');b.append(el('span','av',n[0]),teks('span','tx',n+': '+t));b.onclick=()=>buka('komentar',s);pk.replaceChildren(b);}
  if(sudahMulai)muatIsi(s).catch(()=>{}); // isi kartu yang tampil disiapkan, jadi langsung kebuka waktu diketuk
}
const sebut=k=>k.pen?'Penulis':k.me?'Anda':k.n;
function fly(dir){
  if(busy||!cur())return;
  if(dir>0&&!cur().sv&&!siap()){$('#pile').firstChild.style.transform='none';return chrome(1);}
  busy=true;
  // Kanan menyimpan, kiri cuma lanjut.
  const s=cur(),fresh=dir>0&&!s.sv;toastOff();if(fresh){s.sv=true;kirimTanda(s,'sv');}
  const c=$('#pile').firstChild;chrome(0);
  c.style.transform=`translateX(${dir*108}%)`;
  past.push({s,dir,fresh});
  setTimeout(()=>{i=stories.indexOf(s)+1;busy=false;draw();if(fresh&&!tumpuk.length)toast('Disimpan untuk nanti',undo);},calm.matches?0:280);
}
// Ikon besar: masuk dari sisi asal kartu, membesar sampai batas lepas (80px).
const bigAt=(dir,p)=>calm.matches?'none':`scale(${.6+.4*p})`;
function big(dx){
  const b=$('#big'),dir=dx>0?1:-1,p=Math.min(1,Math.abs(dx)/80),k=dir>0?'save':'skip';
  if(b.className!==k){b.className=k;b.innerHTML=dir>0?MARK:CROSS;}
  b.style.opacity=p;b.style.transform=bigAt(dir,p);
}
function bigEnd(done){
  const b=$('#big'),from=b.style.transform||'none',o=b.style.opacity;b.style.opacity=0;
  b.animate(done&&!calm.matches?[{opacity:1},{opacity:1,offset:.4},{opacity:0}]:[{transform:from,opacity:o},{transform:from,opacity:0}],{duration:done?380:140,easing:'ease-out'});
}
// Mundur satu kartu. Simpanan ikut dibatalkan kalau geseran itu yang menyimpannya.
function undo(){
  const n=balik();if(busy||n<0)return;
  const [{s,dir,fresh}]=past.splice(n,1);toastOff();
  if(fresh&&s.sv){s.sv=false;kirimTanda(s,'sv');}
  i=stories.indexOf(s);draw();
  if(!calm.matches)$('#pile').firstChild.animate([{transform:`translateX(${dir*108}%)`},{transform:'none'}],{duration:280,easing:'cubic-bezier(.25,.7,.3,1)'});
  ($('#undo:not(:disabled)')||$('#pile').firstChild).focus({preventScroll:true});
}
$('#undoEnd').onclick=undo;
function drag(c){
  let x0=null,dx=0,moved=false;
  c.onpointerdown=e=>{x0=e.clientX;dx=0;moved=false;c.setPointerCapture(e.pointerId);};
  c.onpointermove=e=>{if(x0==null)return;dx=e.clientX-x0;if(Math.abs(dx)>12)moved=true;if(moved){c.style.transition='none';c.style.transform=`translateX(${dx}px)`;big(dx);chrome(Math.max(0,1-Math.abs(dx)/50));}};
  const up=()=>{if(x0==null)return;x0=null;c.style.transition='';const go=Math.abs(dx)>80;if(moved)bigEnd(go);if(go)fly(dx<0?-1:1);else{c.style.transform='none';chrome(1);}};
  c.onpointerup=up;c.onpointercancel=()=>{dx=0;up();};
  c.onclick=()=>{if(!moved&&!busy)buka('baca',cur());moved=false;};
}
$('#again').onclick=()=>{if(!umpan.gagal){i=0;past.length=0;stories=[];umpan.akhir=null;umpan.habis=false;}umpan.gagal=false;draw();};

/* ---------- Musik ---------- */
// Dibuat langsung di browser, jadi nggak ada berkas lagu. Tiap jenis cerita punya akor dan tempo sendiri.
const MOODS={
  curhat:{step:.62,pat:[0,1,2,3,2,1],bars:[[45,57,60,64],[41,57,60,65],[48,55,60,64],[43,55,59,62]]},
  fiksi:{step:.5,pat:[0,2,1,3,2,4,3,1],bars:[[48,55,59,64,71],[50,57,62,66,69],[45,57,60,64,71],[43,55,59,62,66]]},
  horor:{step:1.5,pat:[],bars:[[45,57,58],[45,57,63],[44,56,57],[45,57,62]]},
  romansa:{step:.7,pat:[0,2,3,1,3,2],bars:[[41,57,60,64],[40,55,59,62],[38,53,57,60],[48,55,59,64]]},
  lucu:{step:.3,pat:[0,2,3,2,1,2,3,2],bars:[[48,60,64,67],[45,60,64,69],[41,60,65,69],[43,59,62,67]],short:1}};
const hz=m=>440*2**((m-69)/12);
function tone(ac,out,m,t,len,vol,rise=.012){
  const g=ac.createGain(),f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=Math.min(2600,hz(m)*5);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+rise);g.gain.exponentialRampToValueAtTime(.0001,t+len);
  [['sine',1,1],['triangle',2.001,.22]].forEach(([y,k,v])=>{const o=ac.createOscillator(),a=ac.createGain();o.type=y;o.frequency.value=hz(m)*k;a.gain.value=v;o.connect(a).connect(f);o.start(t);o.stop(t+len+.05);});
  f.connect(g).connect(out);
}
function bar(ac,out,k,n,t){ // satu birama, mengembalikan panjangnya
  const m=MOODS[k],c=m.bars[n%m.bars.length],len=m.step*(m.pat.length||5);
  c.slice(0,k==='horor'?3:4).forEach((x,j)=>tone(ac,out,x,t,len*1.35,k==='horor'?.11:m.short?.018:.035,len*.4));
  if(k==='horor'){if(n%2)tone(ac,out,[81,82,75,76][(n>>1)%4],t+len*.45,4.5,.035,.05);}
  else m.pat.forEach((p,j)=>tone(ac,out,c[p%c.length]+(m.short&&p?12:0),t+j*m.step+Math.random()*.018,m.short?.45:2.6,(j?.085:.12)*(m.short?1.3:1)*(.85+Math.random()*.3)));
  return len;
}
function room(ac){ // keluaran bersama dengan gema lembut
  const inp=ac.createGain(),vol=ac.createGain(),wet=ac.createGain(),cv=ac.createConvolver(),n=ac.sampleRate*2.4|0,b=ac.createBuffer(2,n,ac.sampleRate);
  for(let h=0;h<2;h++){const d=b.getChannelData(h);for(let j=0;j<n;j++)d[j]=(Math.random()*2-1)*(1-j/n)**3;}
  cv.buffer=b;wet.gain.value=.3;inp.connect(vol);inp.connect(cv).connect(wet).connect(vol);vol.connect(ac.destination);return{inp,vol};
}
let ac=null,rm,bus,playing=false,now='curhat',beatN=0,nextT=0,loopT,offT;
function newBus(){const o=bus;bus=ac.createGain();bus.gain.setValueAtTime(0,ac.currentTime);bus.gain.linearRampToValueAtTime(1,ac.currentTime+1);bus.connect(rm.inp);beatN=0;nextT=ac.currentTime+.15;
  if(o){o.gain.cancelScheduledValues(ac.currentTime);o.gain.setTargetAtTime(0,ac.currentTime,.35);setTimeout(()=>o.disconnect(),2500);}}
const pump=()=>{while(nextT<ac.currentTime+1.2)nextT+=bar(ac,bus,now,beatN++,nextT);};
function mood(k){if(k===now)return;now=k;if(playing){newBus();pump();}}
async function music(on){
  playing=on;clearInterval(loopT);clearTimeout(offT);syncMusic();
  if(on){if(!ac){ac=new AudioContext();rm=room(ac);}await ac.resume();if(!playing)return;rm.vol.gain.cancelScheduledValues(ac.currentTime);rm.vol.gain.setTargetAtTime(.8,ac.currentTime,.2);newBus();pump();loopT=setInterval(pump,300);}
  else if(ac){rm.vol.gain.cancelScheduledValues(ac.currentTime);rm.vol.gain.setTargetAtTime(0,ac.currentTime,.12);offT=setTimeout(()=>ac.suspend(),700);}
}
const NOTE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17.5V5.5l10-2v12"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/></svg>';
function musicBtn(b){b.innerHTML=NOTE;b.append(el('span','',playing?'Musik aktif':'Musik mati'));b.setAttribute('aria-pressed',playing);b.setAttribute('aria-label','Musik');b.onclick=()=>music(!playing);return b;}
const syncMusic=()=>document.querySelectorAll('.mus').forEach(musicBtn);
syncMusic();
const SURYA='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.700M16.8 16.8l1.700 1.700M18.500 5.500l-1.700 1.700M7.200 16.800l-1.700 1.700" stroke-linecap="round"/></svg>',BULAN='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.2A8.300 8.300 0 0 1 9.800 4a8.300 8.300 0 1 0 10.200 10.200z"/></svg>';
// Tombol di halaman depan selalu menawarkan kebalikan dari yang sedang tampil.
function tombolTema(){const g=document.documentElement.dataset.tema==='gelap',b=$('#tema');b.innerHTML=g?SURYA:BULAN;b.setAttribute('aria-label',g?'Gunakan tampilan terang':'Gunakan tampilan gelap');b.onclick=()=>gantiTema(g?'terang':'gelap',b);}
new MutationObserver(tombolTema).observe(document.documentElement,{attributeFilter:['data-tema']});tombolTema();
// Mati waktu pindah tab atau layar dikunci, dan nggak bunyi lagi sendiri
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)music(false);});

/* ---------- Kalimat dan paragraf ---------- */
const rapi=t=>t.replace(/\r\n?/g,'\n').trim(); // sama dengan clean_body di database
const SINGKAT=/(?:^|[\s("“])(?:dr|drg|prof|ir|hj?|bpk|sdr|tn|ny|jl|jln|gg|no|kec|kab|hlm|pt|cv|st|a\.n|u\.p|s\.\p{L}+|m\.\p{L}+|\p{Lu})\.$/iu,ISI=/[\p{L}\p{N}]/u;
function baris(b,awal,akhir,kutip){ // satu baris jadi rentang kalimat
  const t=b.slice(awal,akhir),out=[];let mulai=0,dalam=false;
  for(const m of t.matchAll(/["“”]|[.!?…]+["”’')\]»]*(?=\s|$)/g)){
    const x=m[0],q=x.match(/["“”]/g)||[];
    if(kutip)for(const c of q)dalam=c==='“'?true:c==='”'?false:!dalam;
    if(/^["“”]$/.test(x))continue;
    const e=m.index+x.length,sambung=/^\p{Ll}/u.test(t.slice(e).trimStart());
    if(dalam||(sambung&&(q.length||/^(…|\.{2,})/.test(x)))||(x==='.'&&SINGKAT.test(t.slice(mulai,e))))continue;
    out.push([mulai,e]);mulai=e;
  }
  if(dalam)return baris(b,awal,akhir,false); // kutipan nggak ditutup: abaikan tanda kutipnya
  if(t.slice(mulai).trim())out.push([mulai,t.length]);
  return out.map(([s,e])=>{while(/\s/.test(t[s]))s++;while(/\s/.test(t[e-1]))e--;return[awal+s,awal+e];});
}
function kalimat(b){ // [{at,end,teks}], nggak pernah menyeberang baris; pecahan di bawah 20 huruf nempel ke tetangganya
  const out=[];let at=0;
  for(const l of b.split('\n')){
    const g=[];
    for(const x of baris(b,at,at+l.length,true)){const p=g.at(-1);if(p&&(p[1]-p[0]<20||!ISI.test(b.slice(...x))))p[1]=x[1];else g.push(x);}
    if(g.length>1&&g.at(-1)[1]-g.at(-1)[0]<20){const z=g.pop();g.at(-1)[1]=z[1];}
    out.push(...g.filter(x=>ISI.test(b.slice(...x))));at+=l.length+1;
  }
  if(!out.length&&b)out.push([0,(b+'\n').indexOf('\n')]); // isinya cuma tanda baca atau emoji
  return out.map(([s,e])=>({at:s,end:e,teks:b.slice(s,e)}));
}
// Cuma buat tampilan; rentang aslinya tetap utuh.
const pendek=(t,n=200)=>{t=t.replace(/\s+/g,' ');const c=[...t];if(c.length<=n)return t;const p=c.slice(0,n-1).join(''),k=p.lastIndexOf(' ');return(k>n/2?p.slice(0,k):p).replace(/[\s,;:]+$/,'')+'…';};
function paragraf(s){
  const out=[];let at=0;
  for(const m of [...s.b.matchAll(/\n\s*\n/g),{index:s.b.length,0:''}]){
    const p=teks('p'),z=m.index,a=Math.max(at,s.at),e=Math.min(z,s.end);
    if(a<e)p.append(s.b.slice(at,a),el('mark','',s.b.slice(a,e)),s.b.slice(e,z));else p.textContent=s.b.slice(at,z);
    out.push(p);at=z+m[0].length;
  }
  return out;
}

/* ---------- Cerita berseri ---------- */
const nomor=s=>s.seri.findIndex(x=>x.id===s.id),ketBagian=s=>'Bagian '+(nomor(s)+1)+' dari '+s.seri.length;
const TURUN='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.500l6 6 6-6"/></svg>';
// Pindah bagian mengganti halaman yang sedang dibaca, bukan menumpuk, jadi Kembali langsung ke tempat awal.
async function pindah(id,arah){
  const l=atas(),s=await cariCerita(id);if(atas()!==l||nanti)return;
  const ganti=()=>{const r=atas();if(r.jenis!=='baca')return buka('baca',s);
    toastOff();Object.assign(r,{data:s,gulir:0,fokus:'',baru:true});jaga=performance.now()+350;tampil();$('#page').scrollTop=0;
    if(!calm.matches)$('#page').animate([{opacity:0,transform:`translateX(${arah*36}px)`},{opacity:1,transform:'none'}],{duration:320,easing:'cubic-bezier(.2,.8,.2,1)'});};
  l.jenis==='bagian'&&tumpuk.at(-2)?.jenis==='baca'?mundur(1,ganti):(l.jenis==='baca'&&simpan(),ganti());
}
function kepalaBagian(s){
  const d=el('div','seri'),b=tanda(el('button','pilih'),'bagian');b.append(teks('span','',ketBagian(s)+(nomor(s)?' · '+s.seri[0].t:'')));b.insertAdjacentHTML('beforeend',TURUN);b.setAttribute('aria-haspopup','dialog');b.onclick=()=>buka('bagian',s);d.append(b);return d;
}
function kakiBagian(s){ // di akhir cerita: langsung ke bagian berikutnya
  const out=[],n=s.seri?nomor(s):-1,z=s.seri?.[n+1],a=s.seri?.[n-1];
  if(z){const b=tanda(el('button','lanjut'),'lanjut'),t=el('span','ket');t.append(el('span','','Bagian '+(n+2)),teks('strong','',z.t));b.append(sampul(z.id,s.k),t);b.insertAdjacentHTML('beforeend',garis('M5 12h14M13 6l6 6-6 6'));b.onclick=()=>kerja(b,()=>pindah(z.id,1));out.push(b);}
  else if(s.seri&&!s.me)out.push(el('p','hint','Anda sudah sampai di bagian terakhir saat ini.'));
  if(s.me&&!z){const b=tanda(el('button','pill','Tulis bagian berikutnya'),'sambung');b.onclick=()=>tulisLanjut(s);out.push(b);}
  if(a){const b=tanda(el('button','link','‹ Bagian '+n),'sebelum');b.setAttribute('aria-label','Kembali ke bagian '+n+': '+a.t);b.onclick=()=>kerja(b,()=>pindah(a.id,-1));out.push(b);}
  if(!out.length)return[];const d=el('div','kaki');d.append(...out);return[d];
}
function daftarBagian(s){
  if(!s.seri)s={...s,seri:[{id:s.id,t:s.t}]};
  const baca=tumpuk.at(-2)?.jenis==='baca'?s.id:'';$('#parth').textContent=s.seri[0].t;
  const rows=s.seri.map((x,n)=>{const k=el('div','k'),g=tanda(el('button','go'),'bagian'+x.id),z=tahu.get(x.id),no=el('span','no',n+1),t=el('span','ket');
    t.append(teks('strong','',x.t));if(s.me&&z)t.append(el('span','',SEEN[z.v]));else if(x.id===baca)t.append(el('span','','Sedang dibaca'));
    if(x.id===baca)g.setAttribute('aria-current','true');g.append(no,t);g.onclick=()=>x.id===baca?mundur():kerja(g,()=>pindah(x.id,n<nomor(s)?-1:1));k.append(g);
    if(s.me&&z){const b=tanda(el('button','link','Atur'),'atur'+x.id);b.setAttribute('aria-label','Atur '+x.t);b.onclick=()=>buka('aturCerita',z);k.append(b);}return k;});
  if(s.me){const b=tanda(el('button','pill wide','Tulis bagian berikutnya'),'sambung');b.onclick=()=>tulisLanjut(tahu.get(s.seri.at(-1).id)||s);rows.push(b);}
  $('#partl').replaceChildren(...rows);
}
// Satu seri cukup satu baris di daftar profil.
function rak(l,satu){
  const ada=new Set();
  return l.flatMap(s=>{
    if(!s.seri)return[satu(s)];const a=s.seri[0];if(ada.has(a.id))return[];ada.add(a.id);
    const z=tahu.get(a.id)||s,b=buku({...z,t:a.t,id:a.id},s.seri.length+' bagian, '+kinds[s.k][0]);b.classList.add('susun');b.querySelector('.go').onclick=()=>buka('bagian',s);return[b];
  });
}
function tulisLanjut(s){
  if(!siap())return;
  if(!berisi(draf))draf={...kosong(),k:s.k,v:s.v}; // draf yang sudah ada isinya dipakai sebagai lanjutannya
  draf.lanjut={id:s.id,t:s.seri?.[0].t||s.t};buka('tulis1');
}

/* ---------- Baca lengkap ---------- */
function read(s){
  const g=$('#page');tint(g,s);g.className=s.k==='horor'?'gelap':'';const l=lapisan('baca',s),judul=l.baru?teks('h2','',s.t):null,baru=l.baru||l.kosong;l.baru=false;l.kosong=baru&&s.b==null;
  const bar=el('div','bar'),x=tanda(el('button','link','‹ Kembali'),'kembali'),row=el('div','row');
  bar.append(x,tanda(musicBtn(el('button','ic mus')),'musik'));x.onclick=()=>mundur();row.append(...buttons(s));
  if(!s.me){const b=tanda(el('button','link lapor','Laporkan'),'lapor');b.setAttribute('aria-label','Laporkan cerita ini');b.onclick=()=>laporkan(s);row.append(b);}
  if(!s.me&&who?.admin)row.append(hapusAdmin(s));
  const isi=s.b==null?[]:paragraf(s);g.replaceChildren(bar,...(s.seri?[kepalaBagian(s)]:[]),judul||teks('h2','',s.t),byline(s),...(s.b==null?[tungguan(l)]:[...isi,...kakiBagian(s)]),row);
  if(baru)tulisHalaman(g,judul,isi);
}

// Admin menghapus cerita orang langsung dari halamannya, ditanya dulu.
function hapusAdmin(s){
  const d=el('div','adm'),h=tanda(el('button','link bad','Hapus sebagai admin'),'hapusAdmin');d.append(h);
  h.onclick=()=>{jaga=performance.now()+350;d.replaceChildren(...tanya('Cerita “'+s.t+'” akan dihapus permanen dari web, termasuk suka dan komentarnya.','Ya, hapus',e=>kerja(e.currentTarget,async()=>{await drop(s,'admin_delete_story');toast('Cerita sudah dihapus.');}),()=>{d.replaceChildren(h);h.focus();}));d.querySelector('.link').focus();d.scrollIntoView({block:'nearest'});};
  return d;
}

/* ---------- Lembar bawah ---------- */
document.querySelectorAll('.x,.shade').forEach(b=>b.onclick=()=>mundur());
function keep(){
  const l=tersimpan();
  $('#kept').replaceChildren(...(l.length?l.map(s=>{const k=el('div','k'),g=tanda(el('button','go'),'baca'+s.id),x=tanda(el('button','link','Hapus'),'hapus'+s.id);
    g.append(teks('strong','',s.t),el('span','',nama(s)+', '+kinds[s.k][0]));x.setAttribute('aria-label','Hapus '+s.t+' dari simpanan');
    g.onclick=()=>buka('baca',s);x.onclick=()=>{s.sv=false;kirimTanda(s,'sv');segar();};k.append(g,x);return k;}):[el('p','hint','Belum ada cerita yang disimpan. Geser kartu ke kanan atau ketuk ikon pembatas buku.')]));
}
$('#saved').onclick=$('#later').onclick=()=>siap()&&buka('simpanan');
const drafKomentar=new Map(); // cerita -> komentar yang belum dikirim
function talk(s){
  $('#list').replaceChildren(...(!s.c?[tungguan(lapisan('komentar',s))]:s.c.length?s.c.map((k,x)=>{const n=sebut(k),t=k.t,p=el('div','c'),go=open1(k,s),b=el(go?'button':'div','nm');b.append(el('span','av',n[0]),el('span','',n),...(k.pen?[]:centang(k.me?who?.name:k.n)));if(go){tanda(b,'nama'+x).onclick=go;b.setAttribute('aria-label','Buka profil '+n);}
    const r=el('div','sisi');r.append(b,tarik(s,k,x));p.append(r,teks('span','',t));return p;}):[el('p','hint','Belum ada komentar. Jadilah yang pertama.')]));
  $('#as').textContent=!who?'Silakan masuk untuk berkomentar.':'Tampil sebagai '+(!s.me?who.name+'.':s.v==='anon'?'Penulis. Nama Anda tidak ditampilkan.':'Penulis, terhubung ke profil '+who.name+'.');
  $('#say').value=drafKomentar.get(s)||'';$('#say').oninput=()=>drafKomentar.set(s,$('#say').value);
}
// Hapus (komentar sendiri, atau komentar apa pun di cerita sendiri) ditanya dulu di tempat yang sama. Laporkan untuk komentar orang.
// k = komentarnya, bukan nomornya, supaya nggak ketukar.
function tarik(s,k,x){
  const r=el('div'),h=tanda(el('button','link','Hapus'),'tarik'+x),y=el('button','link bad','Ya, hapus'),n=el('button','link','Batal');
  const siapa=k.me?'Anda':sebut(k),lp=tanda(el('button','link lapor','Laporkan'),'lapor'+x),awal=[...(k.me?[]:[lp]),...(k.me||s.me||who?.admin?[h]:[])];
  h.setAttribute('aria-label','Hapus komentar '+siapa);lp.setAttribute('aria-label','Laporkan komentar '+siapa);r.setAttribute('role','group');r.setAttribute('aria-label','Pilihan komentar '+siapa);r.append(...awal);
  const tukar=(...b)=>{jaga=performance.now()+350;r.replaceChildren(...b);b.at(-1).focus();}; // ketukan dobel jangan langsung kena Ya
  h.onclick=()=>tukar(y,n);n.onclick=()=>tukar(...awal);lp.onclick=()=>laporkan(s,k);
  y.onclick=()=>kerja(y,async()=>{await hapusKomentar(s,k);simpan();if(atas().jenis==='komentar')atas().fokus='#say';tampil();});return r;
}
$('#talk form').onsubmit=e=>{e.preventDefault();const s=atas().data,v=$('#say').value.trim();if(!v||nanti||!siap())return;
  kerja($('#talk .pill'),async()=>{await kirimKomentar(s,v);if(drafKomentar.get(s)?.trim()===v)drafKomentar.delete(s);segar();$('#list').scrollTop=1e6;});};

/* ---------- Lapor ---------- */
const ALASAN={spam:'Spam atau promosi',data_pribadi:'Menyebarkan data pribadi',kebencian:'Kebencian atau perundungan',seksual:'Konten seksual',dalam_bahaya:'Seseorang mungkin dalam bahaya',lainnya:'Alasan lain'};
// k = komentarnya; kosong berarti yang dilaporkan ceritanya. Pilihannya disimpan di d, jadi tahan digambar ulang.
const laporkan=(s,k)=>siap()&&buka('lapor',{s,k,alasan:'',catatan:''});
function lapor(d){
  const f=el('form'),set=el('fieldset'),darurat=el('p','hint','Dalam keadaan darurat, segera hubungi 112.'),err=el('p','hint bad'),go=el('button','pill wide','Kirim laporan'),isi=[];
  f.noValidate=true;err.setAttribute('role','alert');set.append(el('legend','','Apa alasannya?'));darurat.hidden=d.alasan!=='dalam_bahaya';
  Object.entries(ALASAN).forEach(([v,x])=>{const l=el('label','opt'),r=tanda(el('input'),'a-'+v);r.type='radio';r.name='a';r.checked=d.alasan===v;r.onchange=()=>{d.alasan=v;err.textContent='';darurat.hidden=v!=='dalam_bahaya';};l.append(r,x);set.append(l);});
  if(!d.k){const c=el('label','f','Keterangan (opsional)'),o=tanda(el('textarea'),'catatan');o.rows=3;o.maxLength=500;o.value=d.catatan;o.oninput=()=>d.catatan=o.value;c.append(o);isi.push(c);}
  f.append(set,darurat,...isi,err,go);
  f.onsubmit=e=>{e.preventDefault();if(!d.alasan){err.textContent='Pilih salah satu alasan.';return set.querySelector('input').focus();}
    const l=atas();kerja(go,async()=>{
      let kabar='Laporan terkirim. Terima kasih.';
      try{await kirimLaporan(d);}catch(x){if(!['ALREADY_REPORTED','COMMENT_GONE'].includes(x.message))throw x;kabar=pesan(x);if(x.message==='COMMENT_GONE')buangKomentar(d.s,d.k);}
      if(atas()===l)mundur(1,()=>toast(kabar));else toast(kabar);
    });};
  view('',null,el('h3','',d.k?'Laporkan komentar':'Laporkan cerita'),teks('p','bio',d.k?pendek(d.k.t,120):d.s.t),el('p','hint','Penulisnya tidak akan tahu siapa yang melaporkan.'),f);
}

/* ---------- Tulis dan pilih potongan ---------- */
let lanjut=null; // cerita baru ini lanjutan dari {id,t}
let pilih=null,kini=null; // pilih = kalimat yang diingat {teks,ke}; kini = rentang yang dipakai sekarang
const kata=t=>t.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[];
function mirip(a,b){const x=kata(a),y=kata(b),n=x.length+y.length;let k=0;for(const w of x){const j=y.indexOf(w);if(j>=0){k++;y.splice(j,1);}}return n?2*k/n:0;} // Dice
const ingat=(p,k)=>({teks:k.teks,ke:p.filter(x=>x.teks===k.teks&&x.at<k.at).length});
function cuts(){
  const p=kalimat(rapi($('#wb').value)),sama=p.filter(x=>x.teks===pilih?.teks);
  kini=sama[Math.min(pilih?.ke||0,sama.length-1)];
  if(!kini&&pilih){const n=p.map(x=>mirip(x.teks,pilih.teks)),m=Math.max(...n);if(m>=.5)kini=p[n.indexOf(m)];}
  // Kalau nggak ketemu, pilihan lama tetap diingat sampai orangnya memilih sendiri.
  const hilang=!kini&&!!pilih;kini??=p[0];if(!hilang&&pilih)pilih=ingat(p,kini);
  $('#ganti').textContent=hilang?'Kalimat pilihan Anda sudah tidak ada. Untuk sementara digunakan kalimat pertama.':'';
  const els=p.map(k=>{const l=el('label'),r=el('input');r.type='radio';r.name='p';r.checked=k===kini;
    r.onclick=e=>{kini=k;pilih=ingat(p,k);$('#ganti').textContent='';$('#depan').textContent=pendek(k.teks);if(e.detail>0){daftar(false);$('#gk').focus();}};l.append(r,teks('span','',pendek(k.teks)));return l;});
  $('#cuts').replaceChildren(...els);$('#depan').textContent=pendek(kini.teks);daftar(false);
}
function daftar(on){ // daftar kalimat dibuka atau ditutup di tempat
  const c=$('#cuts');jaga=performance.now()+350;c.hidden=!on;$('#gk').setAttribute('aria-expanded',on); // isi di bawahnya bergeser: ketukan dobel jangan sampai mengganti privasi
  if(on){const l=c.querySelector(':checked').parentNode;c.scrollTop=l.offsetTop-Math.max(0,(270-l.offsetHeight)/2);c.scrollIntoView({block:'nearest'});}
}
$('#gk').onclick=()=>daftar($('#cuts').hidden);
// Langkah 1 nulis, langkah 2 pengaturan. s = cerita lama yang lagi diubah, kosong kalau cerita baru.
function langkah(n){$('#s1').hidden=n===2;$('#s2').hidden=n===1;$('#wn').hidden=n===2;$('#wx').textContent=n===1?'Tutup':'‹ Kembali menulis';}
function tulis1(s){langkah(1);$('#tunda').hidden=!s?.ubahan;$('#sambung').hidden=!!s||!lanjut;$('#sambung span').textContent=lanjut?'Lanjutan dari “'+lanjut.t+'”.':'';cekJudul();}
function tulis2(s){langkah(2);$('#siapa').hidden=!!s;$('#pn').textContent='Publik, atas nama '+namaku();cuts();tombol(s);}
function tombol(s){
  const v=s?s.v:F.elements.v.value,seb=!s&&lanjut&&tahu.get(lanjut.id);$('#beda').hidden=!seb||v==='private'||v===seb.v;$('#pnh').hidden=v!=='public';$('#wc').closest('label').hidden=v==='private';
  $('#kini').hidden=!s;$('#kini').textContent=v==='private'?'Cerita ini Private. Hanya Anda yang dapat membacanya.':v==='anon'?'Cerita ini sudah terbit sebagai Anonim. Perubahan akan langsung terlihat oleh pembaca.':'Cerita ini sudah terbit atas nama '+who.name+'. Perubahan akan langsung terlihat oleh pembaca.';
  $('#send').textContent=s?'Simpan perubahan':v==='private'?'Simpan untuk saya sendiri':'Terbitkan sebagai '+(v==='anon'?'Anonim':namaku());
}
const kabar=v=>toast(v==='private'?'Tersimpan di Profil. Hanya Anda yang dapat membacanya.':v==='anon'?'Cerita terbit sebagai Anonim.':'Cerita terbit atas nama '+who.name+'.');
function perlu(t){$('#need').textContent=t;$('#need').hidden=!t;}
const cekJudul=()=>perlu($('#wt').value.length>=80?'Judul maksimal 80 huruf.':'');
function next(){
  const isi=q=>/[^\s\p{C}]/u.test($(q).value); // karakter tak terlihat dihitung kosong
  const miss=!isi('#wb')?['#wb','Cerita masih kosong.']:!isi('#wt')?['#wt','Judul belum diisi.']:[...rapi($('#wb').value)].length>50000?['#wb','Cerita terlalu panjang. Maksimal 50.000 huruf.']:null;
  if(!miss)return buka('tulis2',atas().data);
  perlu(miss[1]);$(miss[0]).focus();
}
const F=$('#write form');
// Isi formulir: draf cerita baru, atau s.ubahan selama ubahan cerita lama belum disimpan. Privasi cerita lama cuma diatur di Atur cerita.
const kosong=()=>({t:'',b:'',k:'curhat',off:false,pilih:null,v:'private',lanjut:null});
const asli=s=>({t:s.t,b:s.b,k:s.k,off:!!s.off,pilih:ingat(kalimat(s.b),{teks:s.b.slice(s.at,s.end),at:s.at})});
// Draf cerita baru tahan refresh. sessionStorage, bukan localStorage: curhat mentah jangan tertinggal di HP atau laptop bersama.
const LACI='tenang-draf';let draf=ambilDraf(),awetT;
function ambilDraf(){ // simpanannya bisa nggak ada, dilarang (halaman data:), atau rusak
  try{const {t,b,k,off,v,pilih:p,lanjut:j}=JSON.parse(sessionStorage.getItem(LACI));
    if(typeof t==='string'&&typeof b==='string'&&Object.hasOwn(kinds,k)&&['private','anon','public'].includes(v)&&(p===null||typeof p.teks==='string'&&Number.isInteger(p.ke)&&p.ke>=0))
      return{t,b,k,off:!!off,v,pilih:p&&{teks:p.teks,ke:p.ke},lanjut:typeof j?.id==='string'&&typeof j.t==='string'?{id:j.id,t:j.t}:null};
  }catch{}
  return kosong();
}
const berisi=o=>!!(o.t.trim()||o.b.trim());
function awet(){ // cuma draf cerita baru; formulir yang lagi memuat cerita lama nggak pernah disimpan
  clearTimeout(awetT);const l=atas();if(/^tulis/.test(l.jenis)&&!l.data)draf=grab();
  try{berisi(draf)?sessionStorage.setItem(LACI,JSON.stringify(draf)):sessionStorage.removeItem(LACI);}catch{}
}
addEventListener('pagehide',awet);
const grab=s=>({t:$('#wt').value,b:$('#wb').value,k:F.elements.k.value,off:!$('#wc').checked,pilih,...(s?{}:{v:F.elements.v.value,lanjut})});
function fill(o){$('#wt').value=o.t;$('#wb').value=o.b;F.elements.k.value=o.k;$('#wc').checked=!o.off;pilih=o.pilih;lanjut=o.lanjut||null;if(o.v)F.elements.v.value=o.v;}
const muat=s=>fill(s?s.ubahan||asli(s):draf);
function titip(s){ // formulir ditutup dengan cara apa pun
  const o=grab(s);if(!s){if(!berisi(o))o.lanjut=null;draf=o;awet();if(berisi(o))toast('Draf tersimpan selama tab ini terbuka. Pilih Tulis untuk melanjutkan.');return;}
  if(JSON.stringify({...o,t:o.t.trim(),b:rapi(o.b)})===JSON.stringify(asli(s)))delete s.ubahan;
  else{s.ubahan=o;toast('Perubahan belum disimpan ke cerita.');}
}
$('#wn').onclick=next;$('#wx').onclick=()=>mundur();
$('#sambung button').onclick=()=>{lanjut=null;awet();tulis1();$('#wt').focus();};
$('#tunda button').onclick=()=>{const s=atas().data;delete s.ubahan;muat(s);tampil();};
$('#wt').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('#wb').focus();}};
$('#s2').onkeydown=e=>{if(e.key==='Enter'&&e.target.matches('input'))e.preventDefault();}; // Enter di pilihan jangan sampai menerbitkan
$('#wt').oninput=$('#wb').oninput=cekJudul;
$('#siapa').onchange=()=>tombol();
F.oninput=()=>{clearTimeout(awetT);if(!atas().data)awetT=setTimeout(awet,300);};
$('#open').onclick=()=>buka('tulis1');
F.onsubmit=e=>{e.preventDefault();if(nanti||atas().jenis!=='tulis2')return;
  if(!siap())return;
  const l=atas(),s=l.data,{t,b,k,off,v,lanjut:j}=grab(s),isi={t:t.trim(),b:rapi(b),k,off,at:kini.at,end:kini.end,cut:pendek(kini.teks)};
  kerja($('#send'),async()=>{
    if(s){await panggil('update_story',{p_id:s.id,...isiCerita(isi)});Object.assign(s,isi);if(off)Object.assign(s,{n:0,c0:null,c:null});delete s.ubahan;}
    else{const z=await buatCerita({...isi,v,lanjut:j});if(v!=='private')stories.splice(i,0,z);draf=kosong();}
    const beres=()=>s?toast('Perubahan tersimpan.'):kabar(v);
    if(atas()!==l){segar();return beres();} // lembarnya keburu ditutup
    s?muat(s):fill(kosong());awet();mundur(2,beres);
  });};
Object.entries(kinds).forEach(([k,[n]],x)=>{const l=el('label','opt'),r=el('input');r.type='radio';r.name='k';r.value=k;r.defaultChecked=!x;l.append(r,n);$('#kinds').append(l);});

/* ---------- Profil orang lain ---------- */
function byline(s){
  const p=el('p','m');if(s.me||s.v!=='public'){p.textContent=(s.me?'':'oleh ')+nama(s)+', '+kinds[s.k][0];return p;}
  const b=tanda(el('button','by',s.a),'penulis');b.setAttribute('aria-label','Buka profil '+s.a);b.onclick=()=>buka('orang',s.a);p.append('oleh ',b,...centang(s.a),', '+kinds[s.k][0]);return p;
}
// Nama di komentar. Penulis cerita Anonim sengaja nggak punya tautan ke profilnya.
function open1(k,s){
  if(k.me&&(!k.pen||s.v==='public'))return()=>siap()&&buka('profil');
  const name=k.pen?(s.v==='public'&&!s.me?s.a:null):k.n;return name?()=>buka('orang',name):null;
}
// Kartu profil, dipakai bersama oleh profil sendiri dan profil orang lain.
const garis=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const BUKU=garis('M12 6.500C10 5 7 4.500 3.500 4.800v13.400c3.500-.3 6.500.2 8.500 1.800 2-1.600 5-2.100 8.500-1.800V4.800C17 4.500 14 5 12 6.500zM12 6.500V20'),USER='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20.5c.8-4 4-6 8-6s7.2 2 8 6" stroke-linecap="round"/></svg>';
const nomorAnggota=n=>n==null?'…':String(n).padStart(5,'0');
function kartu(name,bio,avatar,no,angka,...aksi){
  const c=el('section','pf'),g=el('div','potret'),st=el('div','angka');g.innerHTML=tokoh(avatar);
  [BUKU,HEART,USER].forEach((ikon,x)=>{const d=el('div'),b=el('b');b.innerHTML=ikon;b.append(angka[x]??'…');d.append(b,el('span','',['Cerita','Suka','Pengikut'][x]));st.append(d);});
  const h=el('h3','',name),a=el('div','anggota');h.append(...centang(name));a.append(el('span','','Anggota '+nomorAnggota(no)));if(lencana.get(name)?.admin)a.append(el('b','','Admin'));
  c.append(g,h,a,...(bio?[teks('p','bio',bio)]:[]),st,...aksi);return c;
}
function buku(s,ket,...aksi){ // satu baris cerita dengan sampulnya
  const k=el('div','k'),g=tanda(el('button','go'),'baca'+s.id),t=el('span','ket');
  t.append(teks('strong','',s.t),el('span','',ket));g.append(sampul(s.id,s.k),t);g.onclick=()=>buka('baca',s);k.append(g,...aksi);return k;
}
const suka=s=>s.l+(s.on?1:0);
// Geser penuh, ketuk, atau Enter. Geseran yang tanggung kembali ke tempatnya.
function geser(name,o){
  const b=tanda(el('button','geser'),'ikuti'),i=el('i'),t=el('span');b.setAttribute('role','switch');b.append(i,t);
  const jarak=()=>b.clientWidth-i.offsetWidth-12;
  const gambar=()=>{b.setAttribute('aria-checked',o.ikut);b.setAttribute('aria-label','Ikuti '+name);t.textContent=o.ikut?'Mengikuti':'Geser untuk mengikuti';i.innerHTML=garis(o.ikut?'M5 12.500l4.500 4.500L19 7.500':'M5 12h14M13 6l6 6-6 6');b.style.removeProperty('--x');t.style.opacity='';};
  const ganti=()=>{
    if(siap()){o.ikut=!o.ikut;o.pengikut+=o.ikut?1:-1;const n=b.parentNode.querySelector('.angka div:last-child b');n.lastChild.textContent=o.pengikut;kirimIkuti(name,o);}
    gambar();
  };
  let x0=null,dx=0,tarik=false;
  b.onpointerdown=e=>{if(e.button)return;x0=e.clientX;dx=0;tarik=false;b.setPointerCapture(e.pointerId);};
  b.onpointermove=e=>{if(x0==null)return;dx=e.clientX-x0;if(Math.abs(dx)>5)tarik=true;if(!tarik)return;
    const j=jarak(),p=Math.max(0,Math.min(j,(o.ikut?j:0)+dx));b.classList.add('tarik');b.style.setProperty('--x',p+6+'px');t.style.opacity=o.ikut?p/j:1-p/j;};
  const lepas=batal=>{if(x0==null)return;x0=null;b.classList.remove('tarik');if(tarik){if(!batal&&(o.ikut?-dx:dx)>jarak()*.6)ganti();else gambar();}};
  b.onpointerup=()=>lepas();b.onpointercancel=()=>lepas(true);
  b.onclick=e=>{if(e.detail>0&&tarik)return;ganti();};gambar();return b;
}
const TULIS=['Tulis cerita',()=>buka('tulis1')];
function person(name){
  const o=orang.get(name);
  if(!o)return view('',null,el('h3','',name),o===null?el('p','hint','Profil ini tidak ditemukan. Mungkin namanya sudah diganti.'):tungguan(lapisan('orang',name)));
  const rows=rak(o.isi.filter(s=>!s.hilang),s=>buku(s,kinds[s.k][0]+', '+s.w+', '+suka(s)+' suka')),r=el('section');
  const lg=el('button','link','Muat lainnya');lg.onclick=()=>kerja(lg,async()=>{await muatOrang(name,true);segar();});
  r.append(el('h4','','Cerita '+name),...(rows.length?rows:[el('p','hint','Belum ada cerita Publik.')]),...(o.lagi?[lg]:[]));
  view(...TULIS,kartu(name,o.bio,o.avatar,o.no,[o.cerita,o.suka,o.pengikut],...(o.aku?[]:[geser(name,o)])),r);hadirkan(lapisan('orang',name),$('#mine'),lapisan('orang',name).asal?380:0);
}

/* ---------- Profil ---------- */
const SEEN={private:'Private',anon:'Anonim',public:'Publik'};
const KIRI={komentar:'Kembali ke komentar',profil:'Kembali ke profil',baca:'Kembali ke cerita',bagian:'Kembali ke daftar bagian'},PANAH=garis('M15 5l-7 7 7 7'),PLUS=garis('M12 5v14M5 12h14'),PILAH=garis('M4 8h9M19 8h1M4 16h1M11 16h9M13 8a3 3 0 1 0 6 0a3 3 0 1 0-6 0M5 16a3 3 0 1 0 6 0a3 3 0 1 0-6 0');
// Satu lembar, isinya berganti: profil, ubah profil, atur cerita, profil orang.
function view(kanan,aksi,...nodes){ // kanan: label tombol +, cuma di halaman profil
  const x=$('#mx'),r=$('#mr');x.innerHTML=PANAH;x.setAttribute('aria-label',KIRI[tumpuk.slice(0,-1).findLast(l=>!mati(l))?.jenis]||'Tutup');
  r.innerHTML=PLUS;r.setAttribute('aria-label',kanan);r.hidden=!kanan;r.onclick=aksi;
  $('#mine').className=kanan?'prf':'';$('#mine').replaceChildren(...nodes);
}
$('#mx').onclick=()=>mundur();
// Pertanyaan sebelum sesuatu yang nggak bisa ditarik lagi
function tanya(isi,ya,aksi,batal){
  const p=el('p','hint tanya',isi),row=el('div','jawab'),y=el('button','pill',ya),n=el('button','link','Batal');
  p.setAttribute('role','alert');y.onclick=aksi;n.onclick=batal;row.append(y,n);return[p,row];
}
let tabProfil='cerita';
function me(){
  const own=punyaku(),aksi=el('div','aksi'),u=tanda(el('button','pill','Ubah profil'),'ubahProfil'),sv=tanda(el('button','bulat'),'simpanan'),pg=tanda(el('button','bulat'),'pengaturan');
  u.onclick=()=>buka('ubahProfil');sv.innerHTML=MARK;sv.setAttribute('aria-label','Baca nanti, '+tersimpan().length+' cerita');sv.onclick=()=>buka('simpanan');
  pg.innerHTML=PILAH;pg.setAttribute('aria-label','Pengaturan');pg.onclick=()=>buka('pengaturan');aksi.append(u,sv,pg);
  if(who.admin){const b=tanda(el('button','bulat'),'laporan'),n=aduan?aduanBaru():0;b.innerHTML=BENDERA;if(n)b.append(el('span','jml',n));b.setAttribute('aria-label','Laporan, '+n+' menunggu');b.onclick=()=>buka('laporan');aksi.append(b);}
  const r=el('section'),tab=el('div','tab');
  [['cerita','Cerita Anda'],['ikutan','Diikuti']].forEach(([k,x])=>{const b=tanda(el('button','',x),'tab-'+k);b.setAttribute('aria-pressed',tabProfil===k);b.onclick=()=>{tabProfil=k;segar();};tab.append(b);});
  r.append(tab,...(tabProfil==='cerita'?ceritaku(own):diikuti()));
  view(...TULIS,kartu(who.name,who.bio,who.avatar,who.no,[own.length,own.reduce((n,s)=>n+suka(s),0),who.pengikut],aksi),r);hadirkan(lapisan('profil'),$('#mine'),380);
}
function ceritaku(own){
  if(!own.length)return[el('p','hint','Belum ada cerita. Gunakan tombol + untuk mulai menulis.')];
  return[...rak(own,s=>{const x=tanda(el('button','link','Atur'),'atur'+s.id);x.setAttribute('aria-label','Atur '+s.t);x.onclick=()=>buka('aturCerita',s);
    return buku(s,SEEN[s.v]+', '+kinds[s.k][0]+(s.v==='private'?'':', '+suka(s)+' suka'),x);}),el('p','hint','Di profil Anda, orang lain hanya melihat cerita Publik.')];
}
function diikuti(){
  if(!ikutan)return[tungguan(lapisan('profil'))];
  if(!ikutan.orang.length)return[el('p','hint','Anda belum mengikuti siapa pun. Buka profil penulis, lalu geser tombolnya untuk mengikuti.')];
  const d=el('div','teman'),isi=ikutan.isi.filter(s=>!s.hilang);
  d.append(...ikutan.orang.map(o=>{const b=tanda(el('button'),'teman'+o.name),g=el('span','pot');g.innerHTML=tokoh(o.avatar);b.append(g,el('span','',o.name));b.onclick=()=>buka('orang',o.name);return b;}));
  return[d,...(isi.length?isi.map(s=>buku(s,(s.seri?ketBagian(s)+', ':'')+'oleh '+s.a+', '+kinds[s.k][0]+', '+s.w)):[el('p','hint','Belum ada cerita Publik dari penulis yang Anda ikuti.')])];
}
/* ---------- Laporan (khusus admin) ---------- */
const BENDERA=garis('M6 21V4M6 5h12l-2.500 4L18 13H6');
const aduanBaru=()=>aduan.cerita.filter(x=>x.open_count).length+aduan.komentar.length;
// Isinya dibaca di sini juga: cerita yang sedang disembunyikan nggak bisa dibuka lewat halaman biasa.
function laporan(){
  const kepala=el('h3','','Laporan'),l=lapisan('laporan');
  if(!aduan||l.gagal)return view('',null,kepala,tungguan(l));
  const satu=(x,judul,ket,isi,aksi)=>{
    const k=el('article','adu'),b=el('div','jawab'),buka=el('details');buka.append(el('summary','','Baca isinya'),teks('p','',isi));
    const awal=()=>b.replaceChildren(...aksi.map(([nama,tanyaan,ya,f,kabar],n)=>{
      const t=tanda(el('button','link'+(n?'':' bad'),nama),'adu'+n+x.id);
      const jalan=e=>kerja(e.currentTarget,async()=>{await f();await muatAduan();toast(kabar);if(atas()===l)segar();});
      t.onclick=tanyaan?()=>{jaga=performance.now()+350;b.replaceChildren(...tanya(tanyaan,ya,jalan,()=>{awal();b.querySelector('button').focus();}));b.querySelector('.link').focus();}:jalan;return t;}));
    k.append(teks('strong','',judul),el('p','hint',ket+'. '+x.report_count+' laporan: '+x.reasons.map(r=>ALASAN[r]||r).join(', ')+'.'),...(x.notes||[]).map(t=>teks('p','hint','“'+t+'”')),buka,b);awal();return k;};
  const sembunyi=x=>x.hidden?', sedang disembunyikan':'',act=(x,a)=>()=>panggil('admin_act',{p_id:x.id,p_action:a});
  const cerita=aduan.cerita.map(x=>satu(x,x.title,'Cerita '+(x.visibility==='anon'?'Anonim':'oleh '+x.pen_name)+sembunyi(x)+(x.author_blocked?', penulis diblokir':''),x.body,[
    ['Hapus cerita','Cerita ini akan dihapus permanen dari web.','Ya, hapus',async()=>{const s=tahu.get(x.id);await(s&&!s.hilang?drop(s,'admin_delete_story'):panggil('admin_delete_story',{p_id:x.id}));},'Cerita sudah dihapus.'],
    x.author_blocked?['Buka blokir penulis','','',act(x,'unblock_author'),'Penulis dapat menulis lagi.']:['Blokir penulis','Penulisnya tidak akan dapat menulis cerita atau komentar, dan cerita ini disembunyikan.','Ya, blokir',act(x,'block_author'),'Penulis sudah diblokir.'],
    ['Abaikan laporan','','',act(x,'dismiss'),'Laporan diabaikan.']]));
  const komentar=aduan.komentar.map(x=>satu(x,pendek(x.body,80),'Komentar '+(x.pen_name||'Penulis')+' di “'+x.story_title+'”'+sembunyi(x),x.body,[
    ['Hapus komentar','Komentar ini akan dihapus permanen.','Ya, hapus',()=>panggil('delete_comment',{p_id:x.id}),'Komentar sudah dihapus.'],
    ['Abaikan laporan','','',()=>panggil('admin_clear_comment',{p_id:x.id}),'Laporan diabaikan.']]));
  const bagian=(j,r)=>r.length?[el('h4','',j),...r]:[];
  view('',null,kepala,...(cerita.length+komentar.length?[...bagian('Cerita',cerita),...bagian('Komentar',komentar)]:[el('p','hint','Tidak ada laporan saat ini.')]));
}
function pengaturan(){
  const set=el('fieldset');set.append(el('legend','','Tampilan'));
  [['','Ikuti perangkat'],['terang','Terang'],['gelap','Gelap']].forEach(([v,x])=>{const l=el('label','opt'),q=tanda(el('input'),'tema-'+v);q.type='radio';q.name='tema';q.checked=temaku()===v;q.onchange=()=>gantiTema(v,l);l.append(q,x);set.append(l);});
  view('',null,el('h3','','Pengaturan'),set,keluar(),hapusAkun(),privasi());
}
function keluar(){
  const d=el('div'),b=el('button','link','Keluar dari akun');d.style.marginTop='24px';d.append(b);
  const ya=async()=>{draf=kosong();awet();await keluarAkun();};
  b.onclick=()=>{if(!berisi(draf)&&!punyaku().some(s=>s.ubahan))return kerja(b,ya);
    d.replaceChildren(...tanya('Tulisan yang belum disimpan akan hilang.','Ya, keluar',ya,()=>{d.replaceChildren(b);b.focus();}));d.querySelector('.link').focus();};
  return d;
}
function hapusAkun(){
  const d=el('div'),b=el('button','link bad','Hapus akun');d.append(b);
  b.onclick=()=>{d.replaceChildren(...tanya('Akun beserta semua cerita, komentar, suka, simpanan, dan daftar ikuti Anda akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.','Ya, hapus akun',
    e=>kerja(e.currentTarget,async()=>{await panggil('delete_account');draf=kosong();awet();await keluarAkun();}),()=>{d.replaceChildren(b);b.focus();}));d.querySelector('.link').focus();d.scrollIntoView({block:'nearest'});};
  return d;
}
function privasi(){const p=el('p','hint'),a=el('a','','Kebijakan privasi');a.href='privasi.html';p.append(a);return p;}
async function sudahMasuk(token){
  const l=atas(),b=$('#login .google');b.replaceChildren(el('p','hint','Sedang masuk…'));l.tombol=false;
  try{await masukToken(token);}catch{
    if(!uid){if(tumpuk.includes(l))segar();return toast('Belum berhasil masuk. Silakan coba lagi.');}
  }
  const lalu=()=>{tumpuk.slice().forEach(ambil);return who===null?buka('ubahProfil'):toast(who?'Anda sudah masuk.':'Anda sudah masuk, tetapi profil gagal dimuat. Silakan coba lagi.');}; // isi lapisan yang masih terbuka dimuat ulang sebagai akun ini
  if(l.jenis==='masuk'&&atas()===l)mundur(1,lalu);else{segar();lalu();}
}
function masuk(){ // ukuran sedang: tombolnya polos, tanpa nama dan email akun
  const b=$('#login .google'),l=atas();if(l.tombol)return;l.tombol=true; // digambar sekali per pembukaan, supaya tombolnya nggak berkedip
  const tunggu=el('p','hint','Memuat…'),w=el('div','gsi');b.replaceChildren(tunggu);
  siapGoogle(sudahMasuk).then(()=>{
    if(atas()!==l)return;b.append(w);google.accounts.id.renderButton(w,{theme:'outline',size:'medium',shape:'pill',text:'continue_with',locale:'id'});
    // Google mengganti tombolnya di tengah jalan dan ukurannya sempat berubah: ditampilkan setelah tenang.
    let sudah=false;const tampilkan=()=>{if(sudah)return;sudah=true;tunggu.remove();w.classList.add('jadi');};
    w.querySelector('iframe')?.addEventListener('load',()=>setTimeout(tampilkan,200));setTimeout(tampilkan,1500);
  },()=>{const c=el('button','pill','Masuk dengan Google');c.onclick=()=>kerja(c,masukGoogle);b.replaceChildren(c);});
}
let drafProfil=null; // ketikan di Ubah profil yang belum disimpan
function meEdit(){
  const f=el('form'),a=el('label','f','Nama pena'),n=el('input'),b=el('label','f','Tentang Anda'),o=el('textarea'),err=el('p','hint bad'),go=el('button','pill wide','Simpan profil');
  const lm=who||{name:'',bio:'',avatar:0},rupa=el('fieldset','rupa');let av=(drafProfil||lm).avatar;rupa.append(el('legend','','Gambar profil'));
  TOKOH.forEach((t,x)=>{const l=el('label'),q=tanda(el('input'),'rupa'+x),g=el('span','pot');q.type='radio';q.name='rupa';q.checked=av===x;q.setAttribute('aria-label',t.n);q.onchange=()=>av=x;g.innerHTML=tokoh(x);l.append(q,g);rupa.append(l);});
  f.noValidate=true;n.value=(drafProfil||lm).name;n.maxLength=20;n.autocomplete='off';o.value=(drafProfil||lm).bio;o.maxLength=200;o.rows=4;err.setAttribute('role','alert');
  a.append(n);b.append(o);f.append(rupa,a,el('p','hint','Nama ini tampil di cerita Publik. Tidak harus nama asli.'),b,err,go);
  f.oninput=()=>drafProfil=n.value===lm.name&&o.value===lm.bio&&av===lm.avatar?null:{name:n.value,bio:o.value,avatar:av};
  // Aturannya sama dengan save_profile di database.
  f.onsubmit=e=>{e.preventDefault();const v=n.value.trim(),bare=v.toLowerCase().replace(/[^a-z0-9]/g,'');
    const bad=v.length<3?'Nama pena minimal 3 karakter.':!/^[A-Za-z0-9_. ]+$/.test(v)?'Nama pena hanya boleh berisi huruf, angka, titik, garis bawah, dan spasi.':['','anonim','admin','penulis','grupcerita'].includes(bare)?'Nama itu tidak dapat digunakan. Silakan pilih nama lain.':'';
    if(bad){err.textContent=bad;return n.focus();}
    const bio=o.value.trim(),l=atas();
    kerja(go,async()=>{
      try{await panggil('save_profile',{p_pen_name:v,p_bio:bio,p_avatar:av});}catch(x){err.textContent=pesan(x);return;}
      const baru=!who;who={admin:false,...who,name:v,bio,avatar:av};drafProfil=null;muatLencana().then(segar);if(atas()===l)mundur(1,()=>baru&&toast(berisi(draf)?'Nama pena tersimpan. Pilih Tulis untuk melanjutkan draf.':'Nama pena tersimpan.'));else segar();
    });};
  view('',null,el('h3','',who?'Ubah profil':'Pilih nama pena'),f);
}
const BUKA={private:0,anon:1,public:2}; // makin besar makin terbuka
function meStory(s){
  const set=el('fieldset'),yakin=el('div');set.append(el('legend','','Siapa yang dapat membaca?'));
  const gambar=()=>{simpan();if(atas().jenis==='aturCerita')atas().fokus=`[data-f="v-${s.v}"]`;tampil();};
  // Baru dianggap berubah setelah database bilang iya.
  const ganti=async(v,lalu)=>{
    set.disabled=true;yakin.replaceChildren();
    try{if(v!==s.v)await panggil('set_visibility',{p_id:s.id,p_visibility:v});}catch(e){gambar();return toast(v==='private'||v==='anon'&&s.v==='public'?'Gagal diubah, cerita masih '+SEEN[s.v]+'. '+pesan(e):pesan(e));}
    s.v=v;s.bekas={...s.bekas,...(v==='private'?{}:{[v]:true})};if(v!=='private'&&!stories.includes(s))stories.splice(i,0,s);
    gambar();lalu?.();if(s.seri)muatBagian(punyaku()).then(segar);
  };
  [['private','Private, hanya saya'],['anon','Anonim, nama saya disembunyikan'],['public','Publik, atas nama '+who.name]].forEach(([v,x])=>{
    const l=el('label','opt'),q=tanda(el('input'),'v-'+v);q.type='radio';q.name='sv';q.checked=s.v===v;l.append(q,x);set.append(l);
    q.onchange=()=>{
      if(v===s.v)return yakin.replaceChildren();
      if(BUKA[v]<BUKA[s.v])return ganti(v,()=>toast(v==='private'?'Sekarang hanya Anda yang dapat membacanya.':'Nama Anda sudah disembunyikan. Pembaca yang pernah melihatnya mungkin masih ingat.'));
      // Lebih terbuka: belum berlaku sebelum dijawab Ya.
      // bekas = pernah terbit sebagai apa: lewat Private dulu jangan sampai menghapus peringatannya.
      toastOff();const buka1=v==='public'&&(s.v==='anon'||s.bekas?.anon);
      const isi=buka1?'Nama '+who.name+' akan tampil di cerita ini. Pembaca sebelumnya akan tahu bahwa ini tulisan Anda.':'Semua orang akan dapat membaca cerita ini'+(v==='public'?', atas nama '+who.name+'.':s.bekas?.public?' tanpa nama Anda. Namun, pembaca yang pernah melihat nama Anda mungkin masih ingat.':'. Nama Anda tidak ditampilkan.');
      yakin.replaceChildren(...tanya(isi+(v==='public'&&s.n?' Komentar Anda sebagai Penulis juga akan terhubung ke profil Anda.':'')+(s.ubahan?' Pembaca akan melihat versi lama karena perubahan Anda belum disimpan.':''),
        buka1?'Ya, gunakan nama saya':'Ya, terbitkan',()=>ganti(v,()=>kabar(v)),()=>ganti(s.v)));
      yakin.lastChild.scrollIntoView({block:'nearest'});
    };});
  const sb=tanda(el('button','link','Tulis bagian berikutnya'),'sambung');sb.onclick=()=>tulisLanjut(s);
  const beda=s.seri?.some(x=>{const z=tahu.get(x.id);return z&&z.v!==s.v;})?[el('p','hint tanya','Bagian lain dari cerita ini memiliki privasi berbeda. Pembaca hanya melihat bagian dengan privasi yang sama sebagai satu cerita.')]:[];
  const ed=tanda(el('button','pill wide','Ubah tulisan'),'ubah'),del=el('button','link bad','Hapus cerita'),ask=el('div');ed.onclick=()=>kerja(ed,async()=>{const l=atas();await muatIsi(s);if(atas()===l)buka('tulis1',s);});
  del.style.marginTop='14px';ask.append(del);
  del.onclick=()=>{ask.replaceChildren(...tanya('Cerita ini akan dihapus permanen, termasuk suka dan komentarnya.','Ya, hapus',e=>kerja(e.currentTarget,()=>drop(s)),()=>{ask.replaceChildren(del);del.focus();}));ask.querySelector('.link').focus();};
  view('',null,teks('h3','',s.t),el('p','hint',(s.seri?ketBagian(s)+', ':'')+kinds[s.k][0]+', '+s.w),...(s.tutup?[el('p','hint tanya','Cerita ini sedang disembunyikan karena dilaporkan. Hanya Anda yang dapat melihatnya.')]:[]),set,yakin,...beda,...(s.ubahan?[el('p','hint tanya','Ada perubahan yang belum disimpan.')]:[]),ed,sb,ask);
}
async function drop(s,cara='delete_story'){
  const l=atas(),saudara=s.seri?.map(x=>tahu.get(x.id)).filter(x=>x&&x!==s);await panggil(cara,{p_id:s.id});
  const at=stories.indexOf(s);s.hilang=true;tahu.delete(s.id);if(at>=0){stories.splice(at,1);if(at<i)i--;}
  for(let n=past.length;n--;)if(past[n].s===s)past.splice(n,1);
  drafKomentar.delete(s);if(atas()===l&&l.data===s)mundur();else segar();if(saudara?.length)muatBagian(saudara).then(segar);
}
$('#prof').onclick=()=>siap()&&buka('profil');
draw();
const ukur=new ResizeObserver(pas);['#home','.hd','#peek','#acts'].forEach(q=>ukur.observe($(q)));document.fonts.addEventListener('loadingdone',pas);

/* ---------- Mulai ---------- */
async function mulai(){
  if(!sb){sudahMulai=true;umpan.gagal=true;return draw();}
  try{uid=(await sb.auth.getSession()).data.session?.user.id||null;}catch{}
  const akun=uid?muatAkun().catch(()=>{}):null;
  await Promise.all([muatFeed(),akun,muatLencana()]);
  sudahMulai=true;segar();
  // Ganti akun atau keluar dari tab lain: mulai bersih, jangan sampai data akun lama tertinggal di layar.
  sb.auth.onAuthStateChange((_,x)=>{if(!lagiMasuk&&(x?.user.id||null)!==uid){awet();location.reload();}});
  if(gagalMasuk){history.replaceState(history.state,'',location.pathname);toast('Proses masuk dibatalkan. Silakan coba lagi.');}
  else if(pulang&&!uid)toast('Belum berhasil masuk. Silakan coba lagi.');
  else if(uid&&who===null&&!tumpuk.length)buka('ubahProfil');
  else if(pulang)toast(berisi(draf)?'Anda sudah masuk. Pilih Tulis untuk melanjutkan draf.':'Anda sudah masuk.');
}
mulai();
