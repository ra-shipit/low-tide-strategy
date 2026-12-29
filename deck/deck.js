const slides=[...document.querySelectorAll('.slide')],root=document.documentElement;
let i=Math.min(Math.max((parseInt(location.hash.slice(1))||1)-1,0),slides.length-1);
const prev=document.querySelector('#prev'),next=document.querySelector('#next'),count=document.querySelector('#count');
const staged=()=>getComputedStyle(document.querySelector('.nav')).display!=='none';
const side=document.querySelector('.side'),menu=document.querySelector('#menu');
function fit(){const w=staged()&&root.classList.contains('menu')?244:0,s=Math.min((innerWidth-w)/1280,(innerHeight-48)/720);root.style.setProperty('--s',s);root.style.setProperty('--x',w/2+'px');root.style.setProperty('--y',Math.max(0,(innerHeight-48-720*s)/2)+'px')}
function setMenu(on){root.classList.toggle('menu',on);menu.textContent=on?'Hide menu':'Show menu';fit()}
menu.onclick=()=>setMenu(!root.classList.contains('menu'));setMenu(innerWidth>=1100);
function show(n,push=true){i=Math.min(Math.max(n,0),slides.length-1);slides.forEach((s,k)=>s.classList.toggle('on',k===i));count.textContent=`${i+1} of ${slides.length}`;prev.disabled=i===0;const m=[...document.querySelectorAll('.tabs a')];m.forEach((a,k)=>a.toggleAttribute('aria-current',i+1>=+a.dataset.n&&(!m[k+1]||i+1<+m[k+1].dataset.n)));document.querySelectorAll('[data-dot]').forEach(e=>e.classList.toggle('on',+e.dataset.dot===i+1));next.disabled=i===slides.length-1;const now=side.querySelector('.sub a.on');if(now&&side.scrollHeight>side.clientHeight){const t=now.offsetTop;if(t<side.scrollTop+40||t>side.scrollTop+side.clientHeight-60)side.scrollTop=t-side.clientHeight/2}if(push)history.replaceState(null,'','#'+(i+1))}
prev.onclick=()=>show(i-1);next.onclick=()=>show(i+1);
addEventListener('keydown',e=>{if(!staged()||e.target.closest('input')||e.metaKey||e.ctrlKey||e.altKey||(e.key===' '&&e.target.closest('button,a')))return;const d={ArrowRight:1,PageDown:1,' ':1,ArrowLeft:-1,PageUp:-1}[e.key];if(d){e.preventDefault();show(i+d)}if(e.key==='m')setMenu(!root.classList.contains('menu'));if(e.key==='Home')show(0);if(e.key==='End')show(slides.length-1)});
addEventListener('hashchange',()=>show((parseInt(location.hash.slice(1))||1)-1,false));addEventListener('resize',fit);fit();show(i,false);
const tip=document.querySelector('.tip');
document.querySelectorAll('[data-tip]').forEach(el=>{const on=()=>{const r=el.getBoundingClientRect();tip.textContent=el.dataset.tip;tip.style.opacity=1;tip.style.left=Math.max(8,Math.min(innerWidth-270,r.left+r.width/2-80))+'px';tip.style.top=Math.max(8,r.top-44)+'px'},off=()=>tip.style.opacity=0;el.addEventListener('pointerenter',on);el.addEventListener('pointerleave',off);el.addEventListener('focus',on);el.addEventListener('blur',off)});

const over=document.querySelector('#over'),all=document.querySelector('#all');
function panel(open){over.hidden=!open;all.setAttribute('aria-expanded',open);if(open)document.querySelector('#close').focus()}
all.onclick=()=>panel(over.hidden);document.querySelector('#close').onclick=()=>panel(false);
document.querySelectorAll('[data-go]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();panel(false);if(staged())show(+a.dataset.go-1);else document.querySelector('#s'+a.dataset.go).scrollIntoView({behavior:'smooth'})}));
addEventListener('keydown',e=>{if(e.key==='Escape')panel(false)});
