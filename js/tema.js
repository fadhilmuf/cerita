// Terang atau gelap. Dimuat paling awal supaya halamannya nggak berkedip putih. Kosong = ikut perangkat.
const gelapkah=matchMedia('(prefers-color-scheme: dark)');
const temaku=()=>{try{const t=localStorage.getItem('tema');return t==='terang'||t==='gelap'?t:'';}catch{return'';}};
const pasangTema=t=>{document.documentElement.dataset.tema=typeof t==='string'?t:temaku()||(gelapkah.matches?'gelap':'terang');};
// Tema baru merambat dari tombol yang ditekan, dengan tepi yang membaur.
function gantiTema(t,dari){
  const akar=document.documentElement,lama=akar.dataset.tema;
  try{t?localStorage.setItem('tema',t):localStorage.removeItem('tema');}catch{}
  const baru=t||(gelapkah.matches?'gelap':'terang');
  if(lama===baru||!document.startViewTransition||matchMedia('(prefers-reduced-motion: reduce)').matches)return pasangTema(baru);
  const r=dari?.getBoundingClientRect();akar.style.setProperty('--tx',(r?r.left+r.width/2:innerWidth/2)+'px');akar.style.setProperty('--ty',(r?r.top+r.height/2:0)+'px');
  document.startViewTransition(()=>pasangTema(baru)).ready.catch(()=>{}); // ditekan lagi sebelum selesai: yang lama dilewati
}
gelapkah.addEventListener('change',pasangTema);addEventListener('storage',pasangTema);pasangTema();
