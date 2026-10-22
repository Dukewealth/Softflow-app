import { tx } from '../i18n.js'
import { useLayoutEffect, useRef, useState } from 'react'
// Demo illustrations for the relief guides, drawn in code (original to Softflow).
// Each figure is drawn from joint points: h=head, n=neck, p=hip, k/f=knee/foot, e/w=elbow/wrist. "1" = near side, "2" = far side.
const B = '#6633D1', F = '#A58BE8', PINK = '#F4A6C0', SAGE = '#9ED9B5', SAND = '#F2C98B', W = '#FFFFFF'
const L = (a, b, c, col, w = 9) => <path d={`M${a}L${b}${c ? 'L' + c : ''}`} stroke={col} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
function Fig({ h, n, p, k1, f1, k2, f2, e1, w1, e2, w2, r = 11 }) {
  return <g>
    {k2 && L(p, k2, f2, F)}{e2 && L(n, e2, w2, F, 8)}
    {L(n, p, null, B, 17)}
    {k1 && L(p, k1, f1, B)}{e1 && L(n, e1, w1, B, 8)}
    <circle cx={h.split(',')[0]} cy={h.split(',')[1]} r={r} fill={B} />
  </g>
}
const Floor = ({ y = 138, x1 = 20, x2 = 220 }) => <rect x={x1} y={y} width={x2 - x1} height={7} rx={3.5} fill={W} opacity=".9" />
const Mat = ({ x = 30, w = 180 }) => <rect x={x} y={134} width={w} height={8} rx={4} fill={SAGE} />
const Pad = ({ x, y, w = 30, h = 16, r = 0, c = PINK }) => <g transform={`rotate(${r} ${x + w / 2} ${y + h / 2})`}><rect x={x} y={y} width={w} height={h} rx={6} fill={c} stroke={W} strokeWidth={2.5} /><path d={`M${x + 7} ${y + h / 2}h${w - 14}`} stroke={W} strokeWidth={2} strokeDasharray="3 4" /></g>
const Steam = ({ x, y }) => <g stroke={F} strokeWidth={2.5} fill="none" strokeLinecap="round"><path d={`M${x} ${y}c-4-6 4-8 0-14`} /><path d={`M${x + 8} ${y}c-4-6 4-8 0-14`} /></g>
const Mug = ({ x, y, c = SAND }) => <g><rect x={x} y={y} width={22} height={22} rx={5} fill={c} /><path d={`M${x + 22} ${y + 6}h4a5 5 0 0 1 0 10h-4`} stroke={c} strokeWidth={3.5} fill="none" /><Steam x={x + 7} y={y - 4} /></g>
const Glass = ({ x, y }) => <g><path d={`M${x} ${y}h18l-3 28h-12z`} fill="#CFE9F7" stroke={W} strokeWidth={2.5} /><path d={`M${x + 2} ${y + 10}h14`} stroke="#8CC6E6" strokeWidth={2.5} /></g>
const Arrow = ({ d, c = '#C2416B' }) => <g><path d={d} stroke={c} strokeWidth={3} fill="none" strokeLinecap="round" strokeDasharray="1 6" /></g>
const Breath = ({ x, y, dir = 1 }) => <g stroke={SAGE} strokeWidth={3} fill="none" strokeLinecap="round"><path d={`M${x} ${y}q${10 * dir} -6 ${20 * dir} 0`} /><path d={`M${x} ${y + 8}q${12 * dir} -6 ${26 * dir} 0`} /></g>
const Sun = ({ x, y }) => <g><circle cx={x} cy={y} r={11} fill={SAND} />{[0, 45, 90, 135, 180, 225, 270, 315].map(a => <path key={a} d={`M${x + Math.cos(a * Math.PI / 180) * 15} ${y + Math.sin(a * Math.PI / 180) * 15}l${Math.cos(a * Math.PI / 180) * 5} ${Math.sin(a * Math.PI / 180) * 5}`} stroke={SAND} strokeWidth={3} strokeLinecap="round" />)}</g>
const Window = ({ x, y }) => <g><rect x={x} y={y} width={54} height={62} rx={6} fill="#DDF0FA" stroke={W} strokeWidth={4} /><path d={`M${x + 27} ${y}v62M${x} ${y + 31}h54`} stroke={W} strokeWidth={3} /></g>
const Pillow = ({ x, y, w = 36, h = 14 }) => <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={W} stroke="#E9E3F7" strokeWidth={2} />
const Sofa = () => <g><rect x={40} y={96} width={160} height={38} rx={12} fill="#D9CCF5" /><rect x={40} y={70} width={160} height={34} rx={12} fill="#E4D8FF" /></g>
const Bed = () => <g><rect x={24} y={112} width={192} height={22} rx={8} fill="#E4D8FF" /><rect x={24} y={96} width={12} height={40} rx={5} fill="#D9CCF5" /></g>
const Wall = () => <rect x={186} y={20} width={12} height={118} rx={4} fill={W} opacity=".9" />
const Chair = () => <g><rect x={78} y={96} width={56} height={10} rx={5} fill="#D9CCF5" /><rect x={122} y={54} width={10} height={50} rx={5} fill="#D9CCF5" /><path d="M84 106v32M128 106v32" stroke="#D9CCF5" strokeWidth={6} strokeLinecap="round" /></g>
const Heart = ({ x, y, s = 1, c = PINK }) => <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 4C0-2 8-3 10 2c2-5 10-4 10 2 0 6-10 12-10 12S0 10 0 4z" fill={c} />
const Pill = ({ x, y }) => <g><rect x={x} y={y} width={26} height={34} rx={6} fill={W} /><rect x={x - 2} y={y - 6} width={30} height={9} rx={3} fill={F} /><rect x={x + 5} y={y + 10} width={16} height={12} rx={3} fill={PINK} /></g>
const Plate = ({ x, y }) => <g><ellipse cx={x} cy={y} rx={24} ry={7} fill={W} /><circle cx={x - 8} cy={y - 4} r={5} fill="#8B5A3C" /><circle cx={x + 2} cy={y - 5} r={5} fill={SAGE} /><circle cx={x + 11} cy={y - 3} r={4} fill="#C2416B" /></g>
const Phone = ({ x, y, r = 0 }) => <g transform={`rotate(${r} ${x} ${y})`}><rect x={x} y={y} width={16} height={28} rx={4} fill={B} /><rect x={x + 2.5} y={y + 4} width={11} height={17} rx={2} fill="#E4D8FF" /></g>
const Bubble = ({ x, y, t }) => <g><rect x={x} y={y} width={46} height={24} rx={12} fill={W} /><path d={`M${x + 10} ${y + 22}l-4 8 10-7`} fill={W} />{t}</g>
const Ginger = ({ x, y }) => <g fill={SAND}><ellipse cx={x} cy={y} rx={12} ry={7} /><ellipse cx={x + 12} cy={y - 5} rx={7} ry={5} /><ellipse cx={x - 10} cy={y - 6} rx={6} ry={4} /></g>
const Shaker = ({ x, y }) => <g><rect x={x} y={y} width={18} height={28} rx={5} fill={W} /><path d={`M${x + 2} ${y + 2}h14`} stroke={F} strokeWidth={5} strokeLinecap="round" /><path d={`M${x - 6} ${y - 8}l32 44`} stroke="#C2416B" strokeWidth={4} strokeLinecap="round" /></g>
const Leaf = ({ x, y, r = 0 }) => <path transform={`rotate(${r} ${x} ${y})`} d={`M${x} ${y}c8-14 22-14 26-14-2 12-12 22-26 14z`} fill={SAGE} />
const Ice = ({ x, y, w = 30 }) => <Pad x={x} y={y} w={w} h={14} c="#BFE3F5" />
const Moon = ({ x, y }) => <path d={`M${x} ${y}a14 14 0 1 0 14 18a11 11 0 0 1-14-18z`} fill={SAND} />
const Zz = ({ x, y }) => <text x={x} y={y} fontSize={14} fontWeight={800} fill={F}>{tx("z z")}</text>
const Clock = ({ x, y }) => <g><circle cx={x} cy={y} r={13} fill={W} /><path d={`M${x} ${y - 7}v7l5 4`} stroke={B} strokeWidth={3} fill="none" strokeLinecap="round" /></g>
const Bra = ({ x, y }) => <g stroke={B} strokeWidth={3.5} fill={PINK}><path d={`M${x} ${y}q14 22 28 0z`} /><path d={`M${x + 30} ${y}q14 22 28 0z`} /><path d={`M${x} ${y}l-6-18M${x + 58} ${y}l6-18`} fill="none" /></g>
const Cup = ({ x, y }) => <g><rect x={x} y={y} width={20} height={20} rx={4} fill="#8B5A3C" /><path d={`M${x + 20} ${y + 5}h3a4 4 0 0 1 0 9h-3`} stroke="#8B5A3C" strokeWidth={3} fill="none" /><path d={`M${x - 4} ${y - 6}l28 32`} stroke="#C2416B" strokeWidth={4} strokeLinecap="round" /></g>

export const ART = {
  // Cramps
  heatBelly: [<Mat />, <Pillow x={34} y={106} />, <Fig h="50,108" n="66,114" p="122,118" k1="150,96" f1="176,130" k2="146,100" f2="170,132" e1="86,100" w1="108,106" e2="84,124" w2="104,120" />, <Pad x={92} y={98} r={-6} />, <Steam x={100} y={92} />],
  childPose: [<Mat />, <Fig h="70,122" n="88,116" p="150,106" k1="128,130" f1="172,132" k2="124,128" f2="168,134" e1="66,128" w1="38,130" e2="62,126" w2="34,128" />, <Breath x={58} y={96} dir={-1} />],
  kneesChest: [<Mat />, <Fig h="46,122" n="62,124" p="122,126" k1="106,88" f1="134,92" k2="112,92" f2="140,96" e1="80,104" w1="100,92" e2="76,108" w2="96,96" />, <Arrow d="M130 70q-14-10-28 0" />, <Arrow d="M102 70q14-10 28 0" />],
  catCow: [<Mat />, <Fig h="60,82" n="76,82" p="146,82" k1="146,130" f1="176,132" k2="140,128" f2="170,132" e1="76,106" w1="76,130" e2="70,106" w2="70,130" />, <path d="M84 66q32-22 58 0" stroke={F} strokeWidth={3} fill="none" strokeDasharray="4 5" />, <path d="M84 96q32 20 58 0" stroke={SAGE} strokeWidth={3} fill="none" strokeDasharray="4 5" />],
  massageCw: [<Mat />, <Pillow x={34} y={108} />, <Fig h="50,110" n="66,116" p="130,120" k1="160,96" f1="184,130" k2="154,100" f2="178,132" e1="84,100" w1="106,102" e2="86,122" w2="108,110" />, <circle cx={106} cy={106} r={15} stroke="#C2416B" strokeWidth={3} fill="none" strokeDasharray="1 6" strokeLinecap="round" />, <path d="M118 96l4 6-7 1" stroke="#C2416B" strokeWidth={3} fill="none" strokeLinecap="round" />],
  nsaid: [<Floor />, <Pill x={70} y={98} />, <Plate x={140} y={128} />, <Glass x={178} y={104} />, <Clock x={110} y={60} />],
  gingerTea: [<Floor />, <Mug x={82} y={110} />, <Ginger x={150} y={126} />, <Leaf x={160} y={104} r={-20} />],
  // Back
  heatBack: [<Chair />, <Fig h="104,40" n="108,56" p="118,98" k1="80,100" f1="80,136" k2="86,100" f2="88,136" e1="96,78" w1="84,92" e2="116,74" w2="98,90" />, <Pad x={120} y={70} w={14} h={30} />, <Steam x={138} y={64} />, <Floor />],
  pelvicTilt: [<Mat />, <Fig h="44,124" n="60,126" p="120,124" k1="150,96" f1="168,132" k2="146,98" f2="162,132" e1="80,132" w1="100,132" />, <Arrow d="M108 100q12-12 24 0" c={B} />, <path d="M70 118q24-6 48 4" stroke={SAGE} strokeWidth={3} fill="none" />],
  supineTwist: [<Mat />, <Fig h="44,122" n="60,124" p="120,126" k1="146,104" f1="152,132" k2="150,108" f2="160,132" e1="64,100" w1="56,80" e2="80,126" w2="100,128" />, <Pillow x={140} y={122} w={30} h={12} />, <Arrow d="M156 80q14 10 6 24" />],
  sideReach: [<Mat />, <Fig h="78,118" n="96,114" p="150,106" k1="128,130" f1="172,132" k2="124,128" f2="168,134" e1="74,104" w1="48,98" e2="70,100" w2="46,92" />, <Arrow d="M64 80q-16 0-22 14" />],
  backWalk: [<Floor />, <Fig h="118,30" n="118,46" p="120,88" k1="136,112" f1="128,136" k2="106,110" f2="96,134" e1="104,66" w1="100,86" e2="132,66" w2="140,82" />, <Leaf x={170} y={120} r={-30} />, <Leaf x={44} y={126} r={10} />, <Sun x={190} y={34} />],
  sideSleep: [<Bed />, <Pillow x={30} y={98} w={30} h={14} />, <Fig h="50,96" n="66,102" p="122,104" k1="150,90" f1="176,108" k2="150,98" f2="176,112" e1="84,94" w1="96,100" />, <Pillow x={140} y={92} w={20} h={16} />, <Zz x={64} y={74} />],
  // Fatigue
  ironSnack: [<Floor />, <Plate x={90} y={128} />, <Glass x={140} y={102} />, <Leaf x={170} y={118} r={-10} />, <Leaf x={180} y={112} r={30} />],
  daylight: [<Floor />, <Window x={134} y={28} />, <Sun x={176} y={22} />, <Fig h="96,34" n="96,50" p="98,92" k1="104,114" f1="102,136" k2="92,114" f2="90,136" e1="112,56" w1="130,44" e2="80,66" w2="78,88" />],
  legsUp: [<Mat x={20} w={170} />, <Wall />, <Fig h="60,124" n="76,126" p="176,126" k1="180,92" f1="182,52" k2="178,90" f2="178,50" e1="90,110" w1="104,112" e2="96,132" w2="114,130" />],
  slowBreath: [<Floor />, <Fig h="120,42" n="120,58" p="120,100" k1="148,116" f1="96,124" k2="94,118" f2="146,128" e1="104,80" w1="104,96" e2="136,80" w2="136,96" />, <Breath x={140} y={36} />, <Breath x={100} y={36} dir={-1} />],
  nap: [<Sofa />, <Pillow x={48} y={78} w={28} h={20} />, <Fig h="62,80" n="78,86" p="134,92" k1="160,82" f1="188,92" k2="160,90" f2="188,98" e1="96,96" w1="114,92" />, <Clock x={180} y={40} />, <Zz x={70} y={56} />],
  // Bloating
  lessSalt: [<Floor />, <Shaker x={64} y={102} />, <Glass x={116} y={104} />, <Leaf x={160} y={120} r={-20} />, <circle cx={190} cy={124} r={10} fill={SAGE} />],
  peppermint: [<Floor />, <Mug x={96} y={110} c={SAGE} />, <Leaf x={146} y={122} r={-15} />, <Leaf x={152} y={114} r={25} />, <Leaf x={60} y={124} r={-40} />],
  iluMassage: [<Floor />, <Fig h="120,22" n="120,38" p="120,106" k1="138,120" f1="136,136" k2="104,120" f2="104,136" e1="106,62" w1="124,72" e2="134,62" w2="126,74" r={12} />, <path d="M98 80v24M98 80h44v24" stroke="#C2416B" strokeWidth={3} fill="none" strokeDasharray="1 6" strokeLinecap="round" />, <path d="M136 98l6 8 5-8" stroke="#C2416B" strokeWidth={3} fill="none" strokeLinecap="round" transform="translate(-5 0) rotate(0)" />],
  gentleWalk: [<Floor />, <Fig h="100,30" n="102,46" p="108,88" k1="122,112" f1="132,136" k2="96,112" f2="84,136" e1="90,64" w1="96,84" e2="116,64" w2="124,82" />, <path d="M150 136q20-12 50 0" stroke={SAGE} strokeWidth={4} fill="none" />, <Sun x={56} y={34} />],
  windRelief: [<Mat />, <Fig h="44,122" n="60,124" p="122,126" k1="110,90" f1="136,94" k2="164,124" f2="196,128" e1="80,102" w1="104,92" e2="78,108" w2="100,96" />],
  seatedTwist: [<Mat />, <Fig h="118,48" n="118,64" p="118,124" k1="148,104" f1="132,130" k2="92,126" f2="70,130" e1="138,80" w1="150,102" e2="100,78" w2="88,98" />, <Arrow d="M96 40q22-14 44 0" />],
  leftSide: [<Mat />, <Pillow x={34} y={110} w={28} h={14} />, <Fig h="52,110" n="68,116" p="126,118" k1="150,104" f1="176,124" k2="150,112" f2="178,130" e1="84,106" w1="98,116" />, <path d="M84 96q10-10 22 0" stroke={F} strokeWidth={2.5} fill="none" />],
  // Headache
  water: [<Floor />, <Fig h="110,30" n="110,46" p="112,90" k1="118,112" f1="116,136" k2="106,112" f2="104,136" e1="126,62" w1="122,40" e2="96,66" w2="94,88" />, <Glass x={114} y={18} />],
  coldForehead: [<Sofa />, <Pillow x={48} y={78} w={28} h={20} />, <Fig h="62,80" n="78,86" p="134,92" k1="160,80" f1="188,92" k2="160,88" f2="188,98" e1="70,66" w1="62,68" />, <Ice x={48} y={62} w={28} />],
  darkRoom: [<rect x={20} y={16} width={200} height={122} rx={16} fill="#3D3550" opacity=".85" />, <Bed />, <Pillow x={30} y={98} w={30} h={14} />, <Fig h="50,100" n="66,106" p="124,110" k1="150,104" f1="180,110" k2="150,108" f2="182,114" e1="84,98" w1="100,104" />, <Moon x={176} y={30} />, <Phone x={196} y={80} r={20} />],
  neckRoll: [<Floor />, <Fig h="128,26" n="120,44" p="120,96" k1="138,116" f1="136,136" k2="102,116" f2="104,136" e1="104,66" w1="98,90" e2="136,66" w2="142,88" />, <Arrow d="M100 22q20-24 44 0" />],
  headPain: [<Floor />, <Chair />, <Fig h="104,40" n="108,56" p="118,98" k1="80,100" f1="80,136" k2="86,100" f2="88,136" e1="92,60" w1="98,40" e2="122,60" w2="112,38" />, <path d="M88 24l-6-6M120 24l6-6M104 18v-8" stroke="#C2416B" strokeWidth={3} strokeLinecap="round" />, <Pill x={160} y={104} />],
  // Low mood
  journal: [<Floor />, <Chair />, <Fig h="104,40" n="108,56" p="116,98" k1="82,100" f1="80,136" k2="88,100" f2="90,136" e1="96,76" w1="74,84" e2="104,78" w2="78,90" />, <rect x={56} y={80} width={26} height={18} rx={3} fill={W} transform="rotate(-15 69 89)" />, <Heart x={150} y={40} />],
  moodBreath: [<Floor />, <Fig h="120,44" n="120,60" p="120,102" k1="150,118" f1="96,126" k2="92,120" f2="146,130" e1="102,74" w1="116,72" e2="138,90" w2="124,94" />, <Heart x={110} y={62} s={.6} c={W} />, <Breath x={140} y={38} />],
  outsideWalk: [<Floor />, <rect x={160} y={60} width={10} height={78} rx={4} fill="#B88A6A" />, <circle cx={165} cy={52} r={26} fill={SAGE} />, <Fig h="86,30" n="88,46" p="94,88" k1="108,112" f1="118,136" k2="82,112" f2="70,136" e1="76,64" w1="82,84" e2="102,64" w2="110,82" />, <Sun x={40} y={30} />],
  textFriend: [<Floor />, <Sofa />, <Fig h="104,46" n="106,62" p="112,102" k1="140,104" f1="144,134" k2="134,106" f2="136,134" e1="118,82" w1="126,66" />, <Phone x={124} y={54} />, <Bubble x={140} y={20} t={<Heart x={153} y={24} s={.7} />} />],
  comfort: [<Floor />, <Mug x={60} y={110} c={PINK} />, <rect x={110} y={96} width={70} height={42} rx={12} fill="#E4D8FF" />, <path d="M118 108h54M118 120h54" stroke={W} strokeWidth={4} />, <Moon x={182} y={30} />],
  // Nausea
  sips: [<Floor />, <Mug x={86} y={110} c={SAND} />, <Ginger x={150} y={128} />, <Glass x={180} y={106} />],
  freshAir: [<Floor />, <Window x={130} y={30} />, <path d="M120 60q-14-4-26 4M120 74q-16-2-30 8" stroke={SAGE} strokeWidth={3} fill="none" strokeLinecap="round" />, <Chair />, <Fig h="100,40" n="104,56" p="114,98" k1="80,100" f1="80,136" k2="86,100" f2="88,136" e1="92,76" w1="84,94" e2="112,78" w2="96,94" />],
  p6: [<path d="M30 110q60-30 180-34v40q-120 4-180 24z" fill="#E4D8FF" />, <path d="M184 76q18 2 26 10v30q-12 6-26 2" fill="#D9CCF5" />, <circle cx={150} cy={96} r={7} fill="#C2416B" />, <path d="M160 96h22M166 90v12" stroke={B} strokeWidth={0} />, <path d="M126 70l10 14" stroke={B} strokeWidth={5} strokeLinecap="round" />, <text x={86} y={72} fontSize={11} fontWeight={800} fill={B}>{tx("3 fingers")}</text>, <path d="M150 96L190 96" stroke={F} strokeWidth={2.5} strokeDasharray="3 4" />],
  crackers: [<Floor />, <Plate x={110} y={128} />, <rect x={150} y={104} width={22} height={22} rx={3} fill={SAND} />, <rect x={160} y={96} width={22} height={22} rx={3} fill={SAND} opacity=".85" />, <circle cx={166} cy={110} r={1.6} fill="#8B5A3C" />],
  propped: [<Bed />, <path d="M36 112l20-36 22 6-16 30z" fill={W} />, <Fig h="62,74" n="70,88" p="110,112" k1="140,100" f1="170,112" k2="140,104" f2="172,116" e1="86,104" w1="100,108" />, <Clock x={190} y={60} />],
  // Breasts
  bra: [<Floor />, <Bra x={92} y={70} />, <Heart x={170} y={42} />],
  chestCompress: [<Sofa />, <Fig h="96,44" n="100,60" p="110,102" k1="140,104" f1="142,134" k2="134,106" f2="134,134" e1="116,78" w1="110,72" e2="88,82" w2="100,74" />, <Ice x={94} y={64} w={26} />],
  lessCaffeine: [<Floor />, <Cup x={80} y={110} />, <Glass x={134} y={104} />, <Leaf x={170} y={122} r={-15} />],
  chestOpen: [<Floor />, <Fig h="120,30" n="120,48" p="120,98" k1="132,118" f1="134,136" k2="108,118" f2="106,136" e1="98,48" w1="88,30" e2="142,48" w2="152,30" />, <Arrow d="M84 60q-12 10 0 22" />, <Arrow d="M156 60q12 10 0 22" />],
  sleepSupport: [<Bed />, <Pillow x={30} y={98} w={30} h={14} />, <Fig h="50,96" n="66,102" p="122,104" k1="150,94" f1="176,110" k2="150,100" f2="176,114" e1="78,112" w1="96,110" />, <Pillow x={70} y={110} w={26} h={14} />, <Moon x={186} y={30} />],
}
// Frame each drawing to its own content: the scenes sit low in a 240x160 canvas, which left the figure small
// and bottom-heavy on the step card. We measure the drawing and fit the viewBox to it (with breathing room),
// so the action fills and centres the stage at every breakpoint. Aspect is kept between 4:3 and 2:1.
export default function StepArt({ k, title }) {
  const ref = useRef(null), [vb, setVb] = useState('0 0 240 160')
  useLayoutEffect(() => { const g = ref.current; if (!g?.getBBox) return; try {
    const b = g.getBBox(); if (!b.width || !b.height) return
    const pad = 14; let x = b.x - pad, y = b.y - pad, w = b.width + pad * 2, h = b.height + pad * 2
    if (w / h > 2) { const nh = w / 2; y -= (nh - h) / 2; h = nh } else if (w / h < 4 / 3) { const nw = h * 4 / 3; x -= (nw - w) / 2; w = nw }
    setVb(`${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`) } catch {} }, [k])
  return <svg viewBox={vb} preserveAspectRatio="xMidYMid meet" role="img" aria-label={title} className="block w-full h-full"><g ref={ref}>{(ART[k] || []).map((el, i) => <g key={i}>{el}</g>)}</g></svg>
}
