/* ---------- Gambar profil ---------- */
// Semua digambar dari kode, jadi nggak ada berkas foto. Urutannya = nomor yang tersimpan di database: tambah di belakang, jangan diacak.
const TOKOH=[
  {n:'Rambut ikal dan kacamata',r:'ikal',kc:1,bg:['#dde7ea','#9fb3bb'],h:'#33241f',hl:'#7a5443',b:'#7d858c',bs:'#555c63'},
  {n:'Rambut sebahu',r:'bob',bg:['#f6e2d6','#dba994'],h:'#2b2230',hl:'#59465c',b:'#e7a08b',bs:'#c97765'},
  {n:'Kerudung',r:'kerudung',bg:['#e3e9dc','#a9bb9d'],h:'#4d6b57',hl:'#7e9c83',b:'#e9dfcc',bs:'#cbbd9f'},
  {n:'Rambut pendek',r:'cepak',bg:['#d8e0f2','#98a9d3'],h:'#1d191c',hl:'#463c42',b:'#f0b96b',bs:'#cf9144',k:'#c88d63',ks:'#a66f49'},
  {n:'Rambut panjang',r:'panjang',bg:['#f4dfe6','#cf9db1'],h:'#5a3221',hl:'#96604a',b:'#5f7fa8',bs:'#446187'},
  {n:'Kupluk',r:'kupluk',bg:['#f3e7c9','#d6b978'],h:'#b4493c',hl:'#d9776a',b:'#3f5a56',bs:'#2b403d'},
  {n:'Rambut pendek dan kacamata',r:'cepak',kc:1,bg:['#e5def2','#ab9bd0'],h:'#6b6470',hl:'#a19aa6',b:'#4a4463',bs:'#332e48'},
  {n:'Kucing',r:'kucing',bg:['#ffe3c9','#e8a97a']}];
let nomorGambar=0;
function tokoh(x){ // bulat atau kotak, terserah wadahnya
  const t=TOKOH[x]||TOKOH[0],n='g'+nomorGambar++,k=t.k||'#f2c19d',ks=t.ks||'#dd9f78';
  const g=(id,a,b)=>`<linearGradient id="${n+id}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset=".7" stop-color="${b}"/></linearGradient>`;
  const awal=`<svg viewBox="16 8 170 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${g('l',...t.bg)}`;
  if(t.r==='kucing')return awal+`${g('h','#6d6a72','#3d3a42')}</defs><path d="M0 0h200v200H0z" fill="url(#${n}l)"/><path d="M42 200c-4-40 18-62 59-62s63 22 59 62Z" fill="url(#${n}h)"/><path d="M76 200c0-26 8-40 25-40s25 14 25 40Z" fill="#f4efe9"/>
    <path d="M47 100 44 36c0-5 5-6 8-3l27 24c14-4 30-4 44 0l27-24c3-3 8-2 8 3l-3 64c0 34-24 52-54 52s-54-18-54-52Z" fill="url(#${n}h)"/><path d="m54 48 2 24 16-11ZM148 48l-2 24-16-11Z" fill="#e9a6a0"/><path d="M101 106c-16 0-28 10-28 23 0 14 13 22 28 22s28-8 28-22c0-13-12-23-28-23Z" fill="#f4efe9"/>
    <ellipse cx="78" cy="95" rx="10" ry="11" fill="#f3d36b"/><ellipse cx="124" cy="95" rx="10" ry="11" fill="#f3d36b"/><ellipse cx="78" cy="95" rx="3.5" ry="9" fill="#1d1a20"/><ellipse cx="124" cy="95" rx="3.5" ry="9" fill="#1d1a20"/><path d="M94 116h14l-7 7Z" fill="#d98079"/><path d="M101 123v5c-3 6-12 6-15 1M101 128c3 6 12 6 15 1M66 122l-24-5M66 130l-24 4M136 122l24-5M136 130l24 4" stroke="#3d3a42" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>`;
  const H=`fill="url(#${n}h)"`,kilau=d=>`<path d="${d}" stroke="${t.hl}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>`;
  const belakang={bob:`<path d="M50 128C42 70 58 30 101 30s59 40 50 98c-10 14-26 16-50 16s-42-2-51-16Z" fill="${t.h}"/>`,panjang:`<path d="M42 190C34 100 44 26 101 26s67 74 59 164c-30 8-88 8-118 0Z" fill="${t.h}"/>`,kerudung:`<path d="M22 200c2-52 16-62 24-78C42 56 64 22 101 22s59 34 55 100c8 16 22 26 24 78Z" ${H}/>`}[t.r]||'';
  const depan={ikal:`<path d="M54 94C42 78 48 56 62 48 64 30 84 22 98 27 112 16 136 24 140 42 156 50 158 76 146 94 146 84 142 76 136 71 126 74 119 70 114 64 106 73 94 74 86 68 80 76 70 78 64 76 58 80 56 86 54 94Z" ${H}/>${kilau('M70 46c8-10 20-12 30-8M112 36c10-2 18 4 22 12')}`,
    bob:`<path d="M50 130C40 70 58 28 101 28s60 42 50 102c-8 8-17 7-20 3 7-20 8-42 2-62-18 4-38-3-48-17-5 12-14 18-20 22-3 18-2 38 5 56-4 6-13 6-20-2Z" ${H}/>${kilau('M64 66C70 48 84 38 99 37M140 76c5 16 4 32 2 46')}`,
    cepak:`<path d="M57 92C47 52 70 28 102 28s54 22 43 64c-5-5-7-14-8-24-9-9-22-11-37-10-13 0-25 2-33 9-2 10-5 19-10 25Z" ${H}/>${kilau('M72 46c9-7 20-10 32-9')}`,
    panjang:`<path d="M56 150C44 70 62 30 101 30s58 40 46 120c-9-20-8-54-14-76-16-4-28-14-34-27-8 16-20 24-31 28-5 22-3 54-12 75Z" ${H}/>${kilau('M66 70c5-16 17-27 31-31M146 88c3 18 3 34 1 50')}`,
    kupluk:`<path d="M60 84c-2 8-2 12-1 18l6-14h72l6 14c1-6 1-10-1-18Z" fill="#3a2a24"/><path d="M55 76C52 40 74 20 101 20s50 20 46 56Z" ${H}/><rect x="50" y="64" width="102" height="21" rx="10" fill="${t.hl}"/><path d="M64 67v15M78 67v15M92 67v15M106 67v15M120 67v15M134 67v15" stroke="${t.h}" stroke-width="2.5" opacity=".55"/>`,
    kerudung:`<path d="M58 116c8 26 24 34 43 34s35-8 43-34c20 12 30 34 32 60-38 26-112 26-150 0 2-26 12-48 32-60Z" ${H}/><path d="M60 92c0-34 16-50 41-50s41 16 41 50" stroke="${t.hl}" stroke-width="5" fill="none" stroke-linecap="round"/>${kilau('M62 148c18 16 52 18 78 4')}`}[t.r];
  return awal+`${g('h',t.hl,t.h)}${g('s',k,ks)}${g('b',t.b,t.bs)}</defs><path d="M0 0h200v200H0z" fill="url(#${n}l)"/>${belakang}
    <path d="M14 240C16 172 52 156 82 150h36c30 6 66 22 68 90Z" fill="url(#${n}b)"/><path d="M83 118h34v30c0 10-8 16-17 16s-17-6-17-16Z" fill="${ks}"/><path d="M76 146c10 13 38 13 48 0l5 9c-13 17-45 17-58 0Z" fill="${t.b}"/><path d="M71 155c13 17 45 17 58 0" stroke="${t.bs}" stroke-width="2" fill="none"/>
    ${/ikal|cepak|kupluk/.test(t.r)?`<circle cx="60" cy="97" r="9" fill="${k}"/><circle cx="141" cy="97" r="9" fill="${ks}"/>`:''}<path d="M62 86c0-28 16-42 39-42s38 14 38 42c0 32-17 52-38 52S62 118 62 86Z" fill="url(#${n}s)"/>
    <ellipse cx="76" cy="112" rx="8" ry="5" fill="#ee8d78" opacity=".38"/><ellipse cx="126" cy="112" rx="8" ry="5" fill="#ee8d78" opacity=".38"/><ellipse cx="84" cy="97" rx="3.8" ry="4.8" fill="#2a1d1a"/><ellipse cx="118" cy="97" rx="3.8" ry="4.8" fill="#2a1d1a"/><circle cx="85.5" cy="95" r="1.3" fill="#fff"/><circle cx="119.5" cy="95" r="1.300" fill="#fff"/>
    <path d="M76 84c4-3 10-4 15-2M111 82c5-2 11-1 15 2" stroke="#3a2a24" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M101 99c3 5 3 9-1 10" stroke="#a8663f" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M91 120c6 6 14 6 20 0" stroke="#a24b3c" stroke-width="2.8" fill="none" stroke-linecap="round"/>${depan}
    ${t.kc?'<g fill="#ffffff26" stroke="#2d2523" stroke-width="3"><circle cx="83" cy="97" r="14"/><circle cx="119" cy="97" r="14"/><path d="M97 95q4-3 8 0M69 94l-8-2M133 94l8-2" fill="none"/></g>':''}</svg>`;
}

/* ---------- Sampul cerita ---------- */
// Pola tinta dari noise. Warnanya ikut jenis cerita, bentuknya ikut id cerita, jadi tiap cerita punya sampul tetap.
const WARNA={curhat:['#1b2a6b','#2f52c4','#5c8df0','#e58fb4','#f0a27c','#3a3f9c'],fiksi:['#173b3a','#2c6b62','#8fb48a','#1f4f50','#d9c58a','#2a5c57'],horor:['#140d16','#3a1420','#7c2432','#1d1220','#a8473f','#22131d'],romansa:['#b8506a','#e88aa0','#f7c1b0','#c879a8','#f6d9c4','#d4607e'],lucu:['#f2b23c','#f28a3c','#e4573d','#f9dc95','#ef7d52','#fbeccb']};
const sampulJadi=new Map();
const antre=[];let antreT=0;
const cicil=()=>{antre.shift()?.();antreT=antre.length?setTimeout(cicil):0;}; // satu per satu, supaya daftar panjang nggak bikin layar macet
function sampul(id,jenis){
  const ada=sampulJadi.get(id+jenis);if(ada)return ada;
  const w=88,h=116,c=document.createElement('canvas'),x=c.getContext('2d'),d=x.createImageData(w,h),P=WARNA[jenis].map(a=>[1,3,5].map(i=>parseInt(a.substr(i,2),16)));
  let s=0;for(const z of id)s=(s*31+z.charCodeAt(0))%997;
  const acak=(a,b,n)=>{const v=Math.sin(a*127.1+b*311.7+n*74.7)*43758.5453;return v-Math.floor(v);},halus=t=>t*t*(3-2*t),antara=(a,b,t)=>a+(b-a)*t;
  const ns=(a,b,n)=>{const i=Math.floor(a),j=Math.floor(b),u=halus(a-i),v=halus(b-j);return antara(antara(acak(i,j,n),acak(i+1,j,n),u),antara(acak(i,j+1,n),acak(i+1,j+1,n),u),v);},fb=(a,b,n)=>(ns(a,b,n)*2+ns(a*2+1.7,b*2+9.2,n+1))/3;
  c.width=w;c.height=h;c.setAttribute('aria-hidden','true');
  x.fillStyle=WARNA[jenis][0];x.fillRect(0,0,w,h);sampulJadi.set(id+jenis,c);
  antre.push(()=>{
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const u=i/110,v=j/110,a=fb(u*1.5,v*1.5,s),b=fb(u*1.5+4,v*1.5+2,s+5),q=fb(u*1.3+a*2.6,v*1.3+b*2.6,s+9),t=Math.min(.9999,.5+.5*Math.sin(q*9+a*3))*5,k=t|0,o=(j*w+i)*4,g=(acak(i,j,9)-.5)*8;
    for(let m=0;m<3;m++)d.data[o+m]=antara(P[k][m],P[k+1][m],t-k)+g;d.data[o+3]=255;
  }
  x.putImageData(d,0,0);});
  antreT||=setTimeout(cicil);return c;
}
