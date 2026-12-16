/* ---------- Gerak ---------- */
// Semua animasi pindah halaman dan tulisan. Kalau perangkatnya minta gerak dikurangi, semuanya dilewati.
const calm=matchMedia('(prefers-reduced-motion: reduce)');

// Tulisan muncul per kata. Teksnya dipecah jadi span, spasinya dibiarkan di luar supaya barisnya tetap sama.
function perKata(e,mulai=0){
  const p=e.textContent.split(/(\s+)/),j=Math.min(55,900/p.length*2);let n=0;
  e.replaceChildren(...p.map(x=>{if(!x.trim())return x;const s=document.createElement('span');s.className='w';s.textContent=x;s.style.animationDelay=mulai+n++*j+'ms';return s;}));
  return mulai+n*j;
}
const ditulis=new WeakSet(); // cerita yang kartunya sudah pernah tampil: nggak ditulis ulang waktu dikembalikan
function tulisKartu(c,s,depan){
  if(calm.matches||ditulis.has(s))return;
  const t=perKata(c.querySelector('q'),perKata(c.querySelector('.ti')));
  c.querySelectorAll('.cap,.ajak').forEach(x=>x.style.animationDelay=t+'ms');c.classList.add(depan?'tulis':'belum');if(depan)ditulis.add(s);
}
// Paragraf muncul waktu masuk layar.
let pengintip=null;
function tulisHalaman(g,judul,isi){
  pengintip?.disconnect();if(calm.matches)return;
  if(judul)perKata(judul);if(!isi)return;
  pengintip=new IntersectionObserver(a=>{let n=0;for(const x of a)if(x.isIntersecting){x.target.style.animationDelay=n++*110+150+'ms';x.target.classList.add('hadir');pengintip.unobserve(x.target);}},{root:g});
  isi.forEach(p=>{p.classList.add('nanti');pengintip.observe(p);});
}

// Gerbang profil: lingkaran warna membesar dari tombol yang ditekan, lalu isinya menyusul. Keluarnya masuk lagi ke tombol itu.
let tutupan=null;
const titik=e=>{const r=e?.isConnected&&e.getBoundingClientRect();return r&&r.width?[r.left+r.width/2,r.top+r.height/2]:[innerWidth/2,innerHeight/2];};
const bulatan=(p,r)=>`circle(${r}px at ${p[0]}px ${p[1]}px)`,penuh=p=>Math.hypot(Math.max(p[0],innerWidth-p[0]),Math.max(p[1],innerHeight-p[1]))+4;
function masukGerbang(lembar,belakang,asal,warna){
  if(calm.matches)return;
  const g=document.querySelector('#gerbang'),r=penuh(asal),buka=[{clipPath:bulatan(asal,0)},{clipPath:bulatan(asal,r)}];
  g.style.background=`radial-gradient(circle at ${asal[0]}px ${asal[1]}px,${warna[0]},${warna[1]} 70%)`;g.hidden=false;
  g.animate(buka,{duration:620,easing:'cubic-bezier(.5,0,.2,1)',fill:'both'});
  lembar.animate(buka,{duration:640,delay:190,easing:'cubic-bezier(.5,0,.2,1)',fill:'backwards'}).finished.then(()=>g.hidden=true,()=>g.hidden=true);
  belakang.animate([{transformOrigin:`${asal[0]}px ${asal[1]}px`,transform:'none'},{transformOrigin:`${asal[0]}px ${asal[1]}px`,transform:'scale(1.25)'}],{duration:800,easing:'ease-in'});
}
function keluarGerbang(lembar,asal){
  if(calm.matches)return;
  lembar.hidden=false;lembar.inert=true;
  const a=tutupan=lembar.animate([{clipPath:bulatan(asal,penuh(asal))},{clipPath:bulatan(asal,0)}],{duration:460,easing:'cubic-bezier(.5,0,.2,1)',fill:'forwards'});
  a.onfinish=()=>tutupan===a&&batalTutup();
}
// Lembar bawah turun lagi waktu ditutup, dan latarnya kembali terang.
function keluarLembar(lembar,latar){
  if(calm.matches)return;
  lembar.hidden=latar.hidden=false;lembar.inert=latar.inert=true;const o={duration:240,easing:'cubic-bezier(.4,0,.8,.4)',fill:'forwards'};
  const a=tutupan=lembar.animate([{transform:'none'},{transform:'translateY(100%)'}],o),z=latar.animate([{opacity:1},{opacity:0}],o);
  a.lain=()=>{z.cancel();latar.hidden=true;latar.inert=false;};a.onfinish=()=>tutupan===a&&batalTutup();
}
function batalTutup(){if(!tutupan)return;const a=tutupan,e=a.effect.target;tutupan=null;e.hidden=true;e.inert=false;a.lain?.();a.cancel();}

// Isi profil datang berurutan. Kalau digambar ulang di tengah jalan (datanya baru sampai), geraknya lanjut, nggak mengulang.
function hadirkan(l,wadah,tunda){
  if(calm.matches)return;
  l.t0??=performance.now()+tunda;const lewat=performance.now()-l.t0;if(lewat>1500)return;
  const urut=[...wadah.querySelectorAll('.pf,.pf h3,.pf .bio,.angka,.pf>.geser,.aksi,.prf section+section>*')].slice(0,16);
  urut.forEach((e,n)=>e.animate([{opacity:0,transform:`translateY(${n?18:46}px)`},{opacity:1,transform:'none'}],{duration:560,delay:n*65-lewat,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'}));
  wadah.querySelector('.potret svg')?.animate([{transform:'scale(1.5) translateY(8%)'},{transform:'none'}],{duration:1150,delay:-lewat,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'});
  wadah.querySelectorAll('.angka b').forEach(b=>{ // angkanya menghitung naik
    const t=b.lastChild,z=+t.textContent;if(!z)return;let kini=t.textContent='0';
    const f=()=>{if(!b.isConnected||t.textContent!==kini)return;const p=Math.max(0,Math.min(1,(performance.now()-l.t0-250)/800));kini=t.textContent=String(Math.round(z*(1-(1-p)**3)));if(p<1)requestAnimationFrame(f);};f();
  });
}
