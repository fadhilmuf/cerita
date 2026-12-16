// Terang atau gelap. Dimuat paling awal supaya halamannya nggak berkedip putih. Kosong = ikut perangkat.
const gelapkah=matchMedia('(prefers-color-scheme: dark)');
const temaku=()=>{try{const t=localStorage.getItem('tema');return t==='terang'||t==='gelap'?t:'';}catch{return'';}};
const pasangTema=()=>{document.documentElement.dataset.tema=temaku()||(gelapkah.matches?'gelap':'terang');};
function gantiTema(t){try{t?localStorage.setItem('tema',t):localStorage.removeItem('tema');}catch{}pasangTema();}
gelapkah.addEventListener('change',pasangTema);addEventListener('storage',pasangTema);pasangTema();
