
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

// Instagram-style story viewer
(function(){
  const viewer=document.getElementById('storyViewer'); if(!viewer||!window.STORIES) return;
  const img=viewer.querySelector('.sv-img'), txt=viewer.querySelector('.sv-text'),
        bars=viewer.querySelector('.sv-bars'),
        mute=viewer.querySelector('.sv-mute');
  let story=0, frame=0, timer=null;
  function show(){
    const s=STORIES[story];
    img.src='assets/'+s.frames[frame];
    txt.textContent=s.label.replace(/[❤️♥️🏔️🏍️🌊💀🥀]/gu,'').trim()||s.label;
    bars.innerHTML=s.frames.map((_,i)=>`<i class="${i<frame?'done':i===frame?'now':''}"><b></b></i>`).join('');
    clearTimeout(timer); timer=setTimeout(()=>step(1),4000);
  }
  function step(d){
    frame+=d;
    if(frame>=STORIES[story].frames.length){story=(story+1)%STORIES.length;frame=0}
    if(frame<0){story=(story-1+STORIES.length)%STORIES.length;frame=STORIES[story].frames.length-1}
    show();
  }
  function open(i){story=i;frame=0;viewer.hidden=false;document.body.style.overflow='hidden';show();startMusic()}
  function close(){viewer.hidden=true;document.body.style.overflow='';clearTimeout(timer);stopMusic()}
  document.querySelectorAll('[data-story]').forEach(b=>b.addEventListener('click',()=>open(+b.dataset.story)));
  viewer.querySelector('.sv-close').addEventListener('click',close);
  viewer.querySelector('.sv-next').addEventListener('click',()=>step(1));
  viewer.querySelector('.sv-prev').addEventListener('click',()=>step(-1));
  viewer.querySelector('.sv-card').addEventListener('click',e=>{if(e.target.closest('.sv-mute'))return;step(e.offsetX>e.currentTarget.clientWidth/2?1:-1)});
  let actx=null,again=null,muted=false;
  function startMusic(){ if(muted) return; try{
    actx=actx||new (window.AudioContext||window.webkitAudioContext)();
    stopMusic(true);
    again=actx.createGain(); again.gain.value=0; again.connect(actx.destination);
    again.gain.linearRampToValueAtTime(.14,actx.currentTime+1.5);
    [[220,'sine'],[261.63,'sine'],[329.63,'sine'],[440,'triangle']].forEach(([f,t],i)=>{
      const o=actx.createOscillator(),g=actx.createGain(),lfo=actx.createOscillator(),lg=actx.createGain();
      o.type=t;o.frequency.value=f;g.gain.value=.16/(i+1);
      lfo.frequency.value=.12+i*.05;lg.gain.value=.05;lfo.connect(lg);lg.connect(g.gain);
      o.connect(g);g.connect(again);o.start();lfo.start();});
  }catch(e){} }
  function stopMusic(keep){ if(again&&actx){const g=again;g.gain.linearRampToValueAtTime(0,actx.currentTime+.6);setTimeout(()=>g.disconnect(),800);again=null} }
  mute.addEventListener('click',()=>{muted=!muted;mute.classList.toggle('off',muted);if(muted)stopMusic();else startMusic()});
  addEventListener('keydown',e=>{if(viewer.hidden)return;if(e.key==='Escape')close();if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)});
})();
