// 表示言語の切りかえ。ゲーム本体は日本語のまま動かし、画面に出る直前の文字だけを置きかえる
import D from './lang.js';
export const LANGS=[['ja','日本語'],['en','English'],['ko','한국어']];
const KEY='shiosai-lang',ok=l=>LANGS.some(q=>q[0]===l),J=/[\u3040-\u30ff\u3400-\u9fff]/,root=document.documentElement;
const first=()=>{const u=new URLSearchParams(location.search).get('lang');if(ok(u))return u;try{const s=localStorage.getItem(KEY);if(ok(s))return s}catch(e){}for(const n of navigator.languages||[navigator.language||'ja']){const l=n.slice(0,2);if(ok(l))return l}return'en'};
export let lang=first();
// 差し込みのある文は正規表現にする。決まった文字が長いものから順に当てる
const P=Object.entries(D).filter(([k])=>k.includes('{')).map(([k,v])=>[new RegExp('^'+k.split(/\{\d\}/).map(s=>s.replace(/[.*+?^${}()|[\]\\/]/g,'\\$&')).join('([^。]+?)')+'$'),v,k.replace(/\{\d\}/g,'').length]).sort((a,b)=>b[2]-a[2]);
const X=Object.assign(Object.create(null),D),n1=(n,a,b=a+'s')=>n+' '+(+n===1?a:b);
const EN={o:n=>n+(['th','st','nd','rd'][(n%100-20)%10]||['th','st','nd','rd'][n%100]||'th'),s:n=>n1(n,'shot'),h:n=>n1(n,'hole')+' left.',c:n=>n==='1'?'1 cup width.':n+' cup widths.'};
const fill=(t,a)=>t.replace(/#([oshc])/g,(_,k)=>EN[k](a[0])).replace(/\{(\d)\}/g,(_,i)=>a[i]);
const one=s=>{const i=lang==='en'?0:1,e=X[s];if(e)return e[i];for(const[r,v]of P){const m=r.exec(s);if(m)return fill(v[i],m.slice(1).map(q=>tr(q)))}};
const split=(s,re,join)=>{const a=s.split(re).filter(Boolean);if(a.length<2)return;let hit=0;const o=[];for(let i=0;i<a.length;){let j=a.length,r;for(;j>i;j--){const t=a.slice(i,j).join('').trim();r=one(t);if(r!==undefined)break}if(j>i){hit=1;o.push(r);i=j}else o.push(a[i++].trim())}return hit?o.join(join):undefined};
const memo=new Map();
export function tr(s){if(lang==='ja'||!s||!J.test(s))return s;let r=memo.get(s);if(r!==undefined)return r;const m=/^(\s*)([^]*?)(\s*)$/.exec(s),t=m[2];
  r=X[t]?one(t):undefined;r??=t.includes(' / ')?t.split(' / ').map(q=>tr(q)).join(' / '):undefined;r??=one(t)??split(t,/(?<=[。!?])(?![。!?])/,' ')??(/[・、]/.test(t)?t.split(/([・、])/).map(q=>q==='・'?' · ':q==='、'?', ':tr(q)).join(''):undefined);
  r=r===undefined?s:m[1]+r+m[3];if(memo.size>4000)memo.clear();memo.set(s,r);return r}
// 書きかえた文字は元の日本語を覚えておき、言語を変えたら元から訳し直す
const src=new WeakMap(),AT=['aria-label','placeholder','alt','title'];
const text=n=>{const o=src.get(n),s=o&&o[1]===n.data?o[0]:n.data,t=tr(s);if(t!==n.data){src.set(n,[s,t]);n.data=t}else if(s!==t)src.set(n,[s,t])};
const attr=(e,k)=>{const v=e.getAttribute(k);if(!v)return;const M=src.get(e)||{},o=M[k],s=o&&o[1]===v?o[0]:v,t=tr(s);if(s!==t||o){M[k]=[s,t];src.set(e,M)}if(t!==v)e.setAttribute(k,t)};
const elem=e=>{for(const k of AT)if(e.hasAttribute(k))attr(e,k);if(e.tagName==='INPUT'&&/^プレイヤー\d?$/.test(e.value))e.value=tr(e.value)};
const walk=n=>{if(n.nodeType===3)return text(n);if(n.nodeType!==1||n.closest('[data-notr],script,style'))return;elem(n);const w=document.createTreeWalker(n,5);let q;while(q=w.nextNode())if(q.nodeType===3){if(!q.parentElement.closest('[data-notr]'))text(q)}else elem(q)};
const fonts={};
function apply(){root.lang=lang;document.title=tr('潮騒ゴルフ 18H');if(lang==='ko'&&!fonts.ko){const l=fonts.ko=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@500;700;900&family=Noto+Serif+KR:wght@900&display=swap';document.head.append(l)}}
export function setLang(l){if(!ok(l))return;lang=l;memo.clear();try{localStorage.setItem(KEY,l)}catch(e){}apply();walk(document.body)}
apply();if(lang!=='ja')walk(document.body);
new MutationObserver(L=>{if(lang==='ja')return;for(const m of L){if(m.type==='characterData')text(m.target);else if(m.type==='attributes')attr(m.target,m.attributeName);else for(const n of m.addedNodes)if(n.isConnected)walk(n)}}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:AT});
