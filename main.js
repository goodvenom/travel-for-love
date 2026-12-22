
document.querySelector('.menu-btn')?.addEventListener('click',e=>{const n=document.getElementById('mainnav');const open=n.classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',open)});
const search=document.getElementById('search'),cards=[...document.querySelectorAll('[data-search]')],count=document.getElementById('count'),empty=document.getElementById('empty');
let filter='all';
function apply(){if(!cards.length)return;const q=(search?.value||'').toLowerCase().trim();let n=0;
cards.forEach(c=>{const ok=(filter==='all'||c.dataset.tags.includes(filter))&&(!q||c.dataset.search.includes(q));c.style.display=ok?'':'none';if(ok)n++});
if(count)count.textContent=n+(n===1?' story':' stories');if(empty)empty.hidden=n!==0}
search?.addEventListener('input',apply);
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',x===b));apply()}));

// Professional motion: header shadow + scroll reveal
const hdr=document.querySelector('header.site');
addEventListener('scroll',()=>hdr?.classList.toggle('scrolled',scrollY>10),{passive:true});
const revealEls=document.querySelectorAll('section .feature,section .card,section .tip,section .about-strip,section .follow,.section-head,.gallery figure,.prose>*');
revealEls.forEach(el=>el.classList.add('reveal'));
if('IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -40px 0px'});
  revealEls.forEach(el=>io.observe(el));
}else{revealEls.forEach(el=>el.classList.add('in'))}
