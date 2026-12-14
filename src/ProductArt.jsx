import React from 'react'

const pink = '#e7a4a7', light = '#f8deda', cream = '#fffaed', gold = '#dcba79'
const plum = '#844958', lilac = '#e1b3ae', red = '#af4e64', peach = '#edbca4'

function box(x,y,w,h,r,fill) {
  return <rect x={x} y={y} width={w} height={h} rx={r} fill={fill}/>
}
function flower(x,y) {
  return <g transform={`translate(${x} ${y})`} stroke="none">
    {[0,72,144,216,288].map(a => <circle key={a} cy="-4" r="3.3" fill={red} transform={`rotate(${a})`}/>)}
    <circle r="2.6" fill={cream}/>
  </g>
}
const gloss = <path d="M26 31v14" stroke="white" strokeWidth="3" opacity=".75"/>
const art = {
  jar: <>{box(11,28,50,30,9,light)}{box(10,20,52,12,4,pink)}
    <path d="M14 28h44" stroke={cream}/>{box(18,37,36,16,5,cream)}{flower(36,45)}</>,
  bottle: <>{box(25,9,22,13,4,plum)}{box(19,19,34,44,9,lilac)}
    {box(23,32,26,21,4,cream)}{flower(36,42)}<path d="M25 24h9" stroke="white"/></>,
  pump: <><path d="M36 20V9h16l5 3M27 9h10" fill="none" strokeWidth="4"/>
    {box(28,15,16,9,2,gold)}{box(18,23,36,40,8,light)}
    {box(22,34,28,20,3,cream)}{flower(36,44)}</>,
  dropper: <>{box(31,6,10,19,5,cream)}{box(26,18,20,10,2,gold)}
    {box(20,28,32,35,8,pink)}{box(22,36,28,18,2,cream)}{flower(36,45)}</>,
  tube: <><path d="M16 10h40l-7 44H23Z" fill={light}/><path d="M17 16h38M23 48h26"/>
    {box(23,54,26,9,2,gold)}{flower(36,32)}</>,
  sun: <><path d="M15 10h42l-7 44H22Z" fill={cream}/><path d="M16 16h40"/>
    {box(22,54,28,9,2,peach)}<circle cx="36" cy="33" r="8" fill={gold}/>
    <path d="M36 20v2m0 22v2M23 33h2m22 0h2M27 24l1 1m16 16 1 1m-18 0 1-1m16-16 1-1"/></>,
  spray: <>{box(29,8,14,14,3,gold)}<circle cx="39" cy="13" r="1"/>
    {box(25,19,22,8,2,cream)}{box(22,25,28,39,5,lilac)}{gloss}{flower(37,45)}
    <path d="M49 12h8m-9-4 5-3m-5 11 5 3" stroke={pink}/></>,
  balm: <>{box(27,9,18,28,8,peach)}{box(24,25,24,35,3,light)}{box(24,54,24,8,2,pink)}{flower(36,39)}</>,
  foundation: <>{box(23,9,26,20,3,plum)}{box(19,27,34,36,5,peach)}
    {box(21,28,30,5,1,gold)}{box(27,38,18,17,3,cream)}{flower(36,46)}</>,
  gloss: <g transform="rotate(12 36 36)">{box(26,8,20,24,3,plum)}
    {box(26,31,20,33,4,pink)}{box(26,29,20,5,1,gold)}<path d="M31 39v17" stroke={cream} strokeWidth="3"/></g>,
  compact: <><ellipse cx="36" cy="27" rx="24" ry="19" fill={pink}/>
    <ellipse cx="36" cy="27" rx="19" ry="15" fill="#fff9ed"/>
    <path d="M25 29l12-12m-7 15 8-8" stroke="white" strokeWidth="3"/>
    <ellipse cx="36" cy="48" rx="27" ry="15" fill={light}/><ellipse cx="36" cy="47" rx="21" ry="10" fill={peach}/>
    {box(32,59,8,4,1,gold)}</>,
  mascara: <>{box(14,23,20,40,5,plum)}{box(17,17,14,7,1,gold)}{flower(24,44)}
    <g transform="rotate(12 49 36)"><path d="M49 10v38" strokeWidth="3"/>
    {box(41,39,16,24,3,pink)}{box(41,39,16,5,1,gold)}
    <path d="M46 9h6m-8 4h10m-10 4h10m-10 4h10m-9 4h8" strokeWidth="3"/></g></>,
  pencil: <g transform="rotate(28 36 36)"><path d="M30 21l6-16 6 16" fill={cream}/>
    <path d="M34 12l2-7 2 7Z" fill={plum}/>{box(30,21,12,43,2,plum)}{box(30,50,12,14,2,pink)}{box(30,48,12,5,1,gold)}</g>,
  palette: <g transform="rotate(-10 36 36)">{box(8,15,56,42,6,light)}
    {[peach,pink,lilac,gold,red,plum].map((c,i) => <circle key={i} cx={20+i%3*16} cy={i<3?28:44} r="6.5" fill={c}/>)}</g>,
  lipstick: <g transform="rotate(-10 36 36)"><path d="M22 36V10Q22 4 28 7L39 15V36" fill={red}/>
    <path d="M26 11l8 6" stroke={light} strokeWidth="3"/>{box(19,27,23,18,2,gold)}
    {box(16,37,29,26,3,plum)}{box(16,37,29,5,1,light)}{box(46,32,15,31,4,pink)}</g>,
  sponge: <><path d="M36 8C27 22 13 30 15 45C18 69 54 69 57 45C59 30 45 22 36 8Z" fill={pink}/>
    <path d="M31 26q-10 10-8 18" stroke={light} strokeWidth="5" fill="none"/></>,
  brush: <g transform="rotate(23 36 36)">{box(30,32,12,33,5,plum)}
    <path d="M26 30C22 25 13 11 29 7Q36 4 43 7C59 11 50 25 46 30Z" fill={pink}/>
    <path d="M26 28h20l-2 12H28Z" fill={gold}/></g>,
  lashes: <>{box(7,15,58,42,8,light)}{box(11,20,50,32,5,cream)}
    {[25,39].map(y => <g key={y} transform={`translate(0 ${y})`} strokeWidth="2.4">
      <path d="M19 0q17 12 34 0M22 2l-4 4m10-2-2 5m10-3v5m8-7 2 5m4-7 4 4" fill="none"/></g>)}</>,
  soap: <g transform="rotate(-15 36 36)">{box(10,23,52,33,14,pink)}{box(10,17,52,32,14,light)}
    {flower(36,33)}<circle cx="56" cy="14" r="6" fill={cream}/><circle cx="44" cy="9" r="3" fill={cream}/></g>,
  roll: <>{box(21,9,30,40,15,lilac)}{box(19,31,34,32,10,cream)}{flower(36,46)}</>,
  polish: <>{box(27,8,18,30,3,plum)}{box(17,33,38,30,7,cream)}{box(21,37,30,21,4,red)}
    <path d="M26 42v8" stroke={light} strokeWidth="3"/></>,
  perfume: <>{box(25,8,22,10,3,light)}{box(29,18,14,9,1,gold)}
    {box(12,26,48,36,11,pink)}{box(17,30,38,27,8,light)}{box(24,34,24,19,4,cream)}{flower(36,43)}
    <path d="M36 25L19 17v12Zm0 0 17-8v12Z" fill={pink}/></>,
  generic: <>{box(14,19,44,40,6,light)}{box(12,14,48,11,3,pink)}
    {box(23,30,26,23,4,cream)}{flower(36,41)}</>,
}

export default function ProductArt({ type }) {
  return <svg viewBox="0 0 72 72" className="product-art" aria-hidden="true"
    stroke="#805145" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" fill={plum}>
    <ellipse cx="36" cy="63" rx="24" ry="3.5" fill="#d8b8ab" opacity=".45" stroke="none"/>
    {art[type] || art.generic}
    <path d="M12 6q0 6 5 6-5 0-5 6 0-6-5-6 5 0 5-6Z" fill="#b98740" stroke="none"/>
  </svg>
}
