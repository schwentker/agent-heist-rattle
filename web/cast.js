// The cast.
const INK = '#0a0d12';
const CAST = [
  { name: 'Bolt', color: '#ff9a3c', w: 62, h: 74, r: 10, eyes: 2, top: 'bolt' },
  { name: 'Dot', color: '#c79bff', w: 66, h: 60, r: 30, eyes: 1, top: 'ball' },
  { name: 'Crate', color: '#d8b073', w: 84, h: 70, r: 3, eyes: 2, top: 'none' },
  { name: 'Pip', color: '#7ee08a', w: 40, h: 52, r: 18, eyes: 2, top: 'leaf' },
  { name: 'Mallory', color: '#ff6f91', w: 54, h: 92, r: 24, eyes: 2, top: 'bow', mask: true },
  { name: 'Tock', color: '#ffe14d', w: 70, h: 80, r: 35, eyes: 1, top: 'bolt' },
];

// A robot customer whose feet stand at (x, y).
function robot(who, x, y, mood = 'plain') {
  const { color, w, h, r, eyes, top, mask } = who, t = y - h - 12, cx = x, s = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  const hat = {
    bolt: `<path d="M${cx} ${t}v-16" ${s}/><circle cx="${cx}" cy="${t - 20}" r="6" fill="#ffe14d" ${s}/>`,
    ball: `<path d="M${cx - 14} ${t + 6}l-10-18M${cx + 14} ${t + 6}l10-18" ${s}/>`,
    leaf: `<path d="M${cx} ${t}q-2-16 14-20q2 16-14 20" fill="#35b34a" ${s}/>`,
    bow: `<path d="M${cx} ${t + 2}l-17-11v18zM${cx} ${t + 2}l17-11v18z" fill="#fff" ${s}/>`,
    none: `<path d="M${cx - w / 2} ${t + 14}h${w}" ${s}/>`,
  }[top];
  const ey = t + h * .34, gap = eyes === 2 ? Math.min(13, w * .22) : 0;
  const eye = ex => `<circle cx="${ex}" cy="${ey}" r="${eyes === 1 ? 11 : 7}" fill="#fff" ${s}/><circle cx="${ex - 2.5}" cy="${ey + 1}" r="3" fill="${INK}"/>`;
  const mouthY = t + h * .62;
  const mouth = { plain: `M${cx - 8} ${mouthY}h16`, glad: `M${cx - 10} ${mouthY - 3}q10 12 20 0`, sad: `M${cx - 9} ${mouthY + 5}q9-11 18 0`, sly: `M${cx - 10} ${mouthY}q12 9 21-5` }[mood];
  return `<g${mask ? ' class="mallory"' : ''}><path d="M${cx - 11} ${y - 13}v12h-7M${cx + 11} ${y - 13}v12h7" fill="none" stroke="#97a1b0" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>${top === 'bow' ? '' : hat}
    <rect x="${cx - w / 2}" y="${t}" width="${w}" height="${h}" rx="${r}" fill="${color}" ${s}/>
    ${mask ? `<rect x="${cx - w / 2}" y="${ey - 12}" width="${w}" height="24" fill="${INK}"/>` : ''}${top === 'bow' ? hat : ''}
    ${eyes === 2 ? eye(cx - gap) + eye(cx + gap) : eye(cx)}<path d="${mouth}" fill="none" ${s}/></g>`;
}

// Shafi, who guards the vault and goes in to look. Her badge is a lamp.
function guard(x, y, look = 0, mood = 'plain', lamp) {
  const s = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  const mouth = { plain: `M${x - 7} ${y - 40}h14`, glad: `M${x - 9} ${y - 43}q9 10 18 0`, shock: '' }[mood];
  return `<g><path d="M${x - 38} ${y}v-54q0-40 38-40t38 40v54z" fill="#4d8dff" ${s}/>
    <path d="M${x - 40} ${y - 74}q0-34 40-34t40 34z" fill="#1f46a8" ${s}/><path d="M${x - 44} ${y - 73}h${88}" stroke="#16337f" stroke-width="7" stroke-linecap="round"/>${lamp ? `<circle cx="${x}" cy="${y - 90}" r="26" fill="#ffe14d" opacity=".12"/><circle cx="${x}" cy="${y - 90}" r="14" fill="#ffe14d" opacity=".28"/>` : ''}<circle cx="${x}" cy="${y - 90}" r="6" fill="#ffe14d"/>
    <circle cx="${x - 12}" cy="${y - 57}" r="8" fill="#fff" ${s}/><circle cx="${x + 12}" cy="${y - 57}" r="8" fill="#fff" ${s}/>
    <circle cx="${x - 12 + look * 3}" cy="${y - 57}" r="3.2" fill="${INK}"/><circle cx="${x + 12 + look * 3}" cy="${y - 57}" r="3.2" fill="${INK}"/>
    <text x="${x}" y="${y - 10}" font-size="19" font-weight="600" text-anchor="middle" class="shafi" style="fill:#fff">Shafi</text>
    ${mood === 'shock' ? `<ellipse cx="${x}" cy="${y - 37}" rx="7" ry="9" fill="${INK}"/>` : `<path d="${mouth}" fill="none" ${s}/>`}</g>`;
}
