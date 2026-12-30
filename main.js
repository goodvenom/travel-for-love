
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
// Travel for love visitor chatbot (answers from site content only)
(function(){
  const KB=[
    [/kolukkumalai|kolukumalai/, 'Kolukkumalai Peak: best November to May (misty Aug–Oct monsoon). Jeep ride about 1 hour each way — we started at 3 AM for sunrise. Plan 3–4 hours, or stay overnight. Full story: trips/kolukkumalai.html'],
    [/munnar/, 'Munnar is Kerala tea country at 1,600 m in Idukki district — tea gardens, morning mist, slow travel. Full story: trips/munnar.html'],
    [/guna|cave/, 'Guna Caves, Kodaikanal: timing 8 AM–4 PM, entry ₹10 (₹20 camera). Caves are fenced off, viewed from a distance. Full story: trips/guna-caves.html'],
    [/dolphin|vattakanal/, 'Dolphin Nose, Vattakanal: 8 km from Kodaikanal Lake, moderate 3 km trek through pines, no entrance or parking fees. Full story: trips/dolphin-nose-vattakanal.html'],
    [/dhanushkodi/, 'Dhanushkodi: ruined church, Ashoka pillar, shell stalls and sunset over the sand spit. The town was largely left after the 1964 cyclone. Full story: trips/dhanushkodi.html'],
    [/mallalli|falls|waterfall/, 'Mallalli Falls is seen from the Kote Betta side in Coorg. Fullest after rain; quieter in dry months. Full story: trips/mallalli-falls.html'],
    [/neelakurinji|kote|flower|bloom/, 'Neelakurinji blooms once every 12 years in the Western Ghats Shola forests. Swasthik saw it at Kote Betta, Kodagu. Full story: trips/neelakurinji-kote-betta.html'],
    [/maidadi|kalasa/, 'Maidadi View Point near Kalasa: cars and bikes can drive straight to the summit for sea-of-clouds sunset views. Full story: trips/maidadi-view-point.html'],
    [/ooty|nilgiri|toy train/, 'Ooty, Tamilnadu: the Nilgiri Toy Train climbing through misty Nilgiri forests — Ooty at its most magical. Full story: trips/ooty-nilgiri-toy-train.html'],
    [/best time|when.*visit|season/, 'Best times: Kolukkumalai Nov–May, waterfalls fullest after rain, hill stations like Munnar reward slow mornings. Tell me a place name and I will give its details.'],
    [/fee|ticket|entry|price|cost/, 'Known fees: Guna Caves ₹10 (₹20 camera), Dolphin Nose free entry and parking. Other trips on this blog have no entry fee mentioned.'],
    [/tour|package|book|trip.*organ|send.*people/, 'This is Swasthik’s personal travel blog — he does not organise tours or send people on trips. The stories and tips here help you plan your own visit.'],
    [/instagram|follow|reel/, 'Follow Swasthik on Instagram: @in_finite_killer (9 posts · 972 followers). Link is in the footer of every page.'],
    [/contact|email|mail/, 'You can email Swasthik at Travelfor-love@hotmail.com or message on Instagram @in_finite_killer.'],
    [/who|about|swasthik/, 'Swasthik is a South India rider and photographer. This blog is his personal journal of 9 trips across Kerala, Karnataka and Tamil Nadu.'],
    [/hi|hello|hey/, 'Hello! Ask me about any place on the blog — Kolukkumalai, Munnar, Guna Caves, Dhanushkodi and more.']
  ];
  const fab=document.createElement('button'); fab.className='chat-fab'; fab.textContent='💬 Chat with Monica';
  const box=document.createElement('div'); box.className='chat-box';
  box.innerHTML='<div class="chat-head">Monica<small>Travel for love assistant · answers from Swasthik’s stories + web search</small></div><div class="chat-log"></div><div class="chat-chips"></div><form class="chat-form"><input placeholder="Ask: best time for Kolukkumalai?" aria-label="Ask a question"><button>Send</button></form>';
  document.body.append(fab,box);
  const log=box.querySelector('.chat-log'), chips=box.querySelector('.chat-chips'), form=box.querySelector('form'), input=box.querySelector('input');
  const base=location.pathname.includes('/trips/')?'../':'';
  function add(t,who){const d=document.createElement('div');d.className='chat-msg '+who;d.innerHTML=t.replace(/(trips\/[a-z-]+\.html)/g,'<a href="'+base+'$1">$1</a>');log.append(d);log.scrollTop=log.scrollHeight}
  async function webAnswer(q){
    try{
      const d=await fetch('https://api.duckduckgo.com/?q='+encodeURIComponent(q)+'&format=json&no_html=1&skip_disambig=1');
      const dj=await d.json();
      const txt=dj.AbstractText||dj.Answer||(dj.RelatedTopics&&dj.RelatedTopics[0]&&dj.RelatedTopics[0].Text);
      if(txt) return txt+' <br><small>Source: <a href="'+(dj.AbstractURL||'https://duckduckgo.com/?q='+encodeURIComponent(q))+'" target="_blank" rel="noopener">'+(dj.AbstractSource||'DuckDuckGo')+'</a> — checked online for you.</small>';
    }catch(e){}
    try{
      const cap=q.toLowerCase().match(/capital(?: city)? of ([a-z ]+?)[?.!]*$/);
      let kw=cap?cap[1].trim():q.toLowerCase().replace(/\b(what|who|where|when|why|how|is|are|the|a|an|of|in|to|tell|me|about|please)\b/g,' ').replace(/\s+/g,' ').trim()||q;
      const r=await fetch('https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch='+encodeURIComponent(kw)+'&srlimit=1&format=json&origin=*');
      const j=await r.json(); const hit=j.query&&j.query.search&&j.query.search[0];
      if(!hit) return null;
      const r2=await fetch('https://en.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(hit.title));
      const j2=await r2.json();
      if(j2.extract){let ex=j2.extract; if(cap){const sent=ex.split('. ').find(x=>/capital/i.test(x)); if(sent) ex=sent+'.'} else ex=ex.split('. ').slice(0,3).join('. ')+'.'; return ex+' <br><small>Source: <a href="https://en.wikipedia.org/wiki/'+encodeURIComponent(hit.title)+'" target="_blank" rel="noopener">Wikipedia</a> — checked online for you.</small>';}
    }catch(e){}
    return null;
  }
  function travelAnswer(q,s){
    let m=s.match(/how far is (.+?) from (.+)/)||s.match(/distance (?:from )?(.+?) to (.+)/);
    if(m){const a=m[1].trim(),b=m[2].trim().replace(/[?.]/g,'');
      return 'Distance depends on the exact route — tap here for live distance, time and directions: <a href="https://www.google.com/maps/dir/'+encodeURIComponent(a)+'/'+encodeURIComponent(b)+'" target="_blank" rel="noopener">Google Maps: '+a+' → '+b+'</a>. Tell me your starting city and I can help plan the trip.'}
    m=s.match(/(?:how to (?:(?:reach|go to|get to|travel to)\s+)?|how do i (?:reach|go to|get to)\s+|route to\s+|directions to\s+)(.+)/);
    if(m){const dest=m[1].trim().replace(/[?.]/g,'');
      return 'To reach <b>'+dest+'</b>, distance and time depend on where you start from. Tap for live route, distance and travel time: <a href="https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(dest)+'" target="_blank" rel="noopener">Directions to '+dest+' on Google Maps</a>. Tell me your starting city (example: “Bangalore to '+dest+'”) and I will give the route plan.'}
    return null}
  function answer(q){add(q,'me');const s=q.toLowerCase();const trav=travelAnswer(q,s);
    if(trav){setTimeout(()=>add(trav,'bot'),250);return}
    const hit=KB.find(([re])=>re.test(s));
    if(hit){setTimeout(()=>add(hit[1],'bot'),250);return}
    add('Let me check online for you…','bot');
    webAnswer(q).then(a=>add(a||'I couldn’t find a clear answer online. Try a place name from the blog, or email Travelfor-love@hotmail.com.','bot'))}
  ['Best time for Kolukkumalai?','Guna Caves fee?','How to reach Dolphin Nose?','Do you organise tours?'].forEach(q=>{
    const b=document.createElement('button');b.type='button';b.textContent=q;b.onclick=()=>answer(q);chips.append(b)});
  let greeted=false;
  fab.onclick=()=>{box.classList.toggle('open');if(!greeted){greeted=true;add('Hi! I’m Monica, your Travel for love assistant. Ask me about best time, fees, or how to reach any place on the blog.','bot')}input.focus()};
  form.onsubmit=e=>{e.preventDefault();if(input.value.trim()){answer(input.value.trim());input.value=''}};
})();
// One video at a time: pause others when a video plays
document.addEventListener('play',function(e){if(e.target.tagName==='VIDEO'){document.querySelectorAll('video').forEach(function(v){if(v!==e.target&&!v.paused)v.pause()})}},true);
// Christmas theme until 30 Dec 2026, then normal automatically
(function(){var end=new Date('2026-12-30T00:00:00+05:30');if(new Date()>=end)return;if(!/(^\/$|index\.html$)/.test(location.pathname))return;
var b=document.createElement('div');b.textContent='🎄 Merry Christmas from Travel for love! Wishing you happy journeys 🎅';
b.style.cssText='background:linear-gradient(90deg,#7a1020,#0B3D2C);color:#fff;text-align:center;padding:10px 14px;font-weight:700;font-size:15px';
document.body.prepend(b);
var c=document.createElement('canvas');c.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:9998';document.body.appendChild(c);
var x=c.getContext('2d'),W,H,flakes=[];function rs(){W=c.width=innerWidth;H=c.height=innerHeight}rs();addEventListener('resize',rs);
for(var i=0;i<90;i++)flakes.push({x:Math.random()*2000,y:Math.random()*1200,r:1+Math.random()*2.5,s:.4+Math.random()});
(function snow(){x.clearRect(0,0,W,H);x.fillStyle='rgba(255,255,255,.9)';flakes.forEach(function(f){x.beginPath();x.arc(f.x%W,f.y%H,f.r,0,7);x.fill();f.y+=f.s;f.x+=Math.sin(f.y/40)*.4});requestAnimationFrame(snow)})();
})();
// Santa sleigh (Sample 2) homepage, transparent, till Dec 30
(function(){if(new Date()>=new Date('2026-12-30T00:00:00+05:30'))return;if(!/(^\/$|index\.html$)/.test(location.pathname))return;
var sc=document.createElement('script');sc.src='https://unpkg.com/@lottiefiles/dotlottie-wc@0.9.3/dist/dotlottie-wc.js';sc.type='module';document.head.appendChild(sc);
var s=document.createElement('dotlottie-wc');s.setAttribute('src','https://assets-v2.lottiefiles.com/a/19519b2a-1183-11ee-9c4e-536644d06dd7/nGNG9LAinm.lottie');s.setAttribute('autoplay','');s.setAttribute('loop','');
s.style.cssText='position:fixed;top:80px;left:-540px;width:520px;height:340px;z-index:9999;pointer-events:none;background:transparent';document.body.appendChild(s);
function fly(){s.style.transition='none';s.style.left='-320px';requestAnimationFrame(function(){requestAnimationFrame(function(){s.style.transition='left 12s linear';s.style.left='110vw'})})}
fly();setInterval(fly,30000);
})();

// New Year countdown + fireworks
(function(){var target=new Date('2027-01-01T00:00:00+05:30').getTime(),now=Date.now();
if(now>target+86400000)return;
var bar=document.createElement('div');bar.id='nyBar';
bar.style.cssText='position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:9998;background:linear-gradient(90deg,#1a1033,#4a148c);color:#ffd700;padding:10px 18px;border-radius:999px;font:700 15px Inter,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.35);text-align:center;white-space:nowrap';
document.body.appendChild(bar);
function tick(){var d=target-Date.now();
if(d<=0){bar.textContent='🎆 Happy New Year 2027! 🎉';fireworks();clearInterval(iv);return;}
var days=Math.floor(d/86400000),h=Math.floor(d/3600000)%24,m=Math.floor(d/60000)%60,s=Math.floor(d/1000)%60;
bar.textContent='🎆 New Year in '+days+'d '+String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');}
var iv=setInterval(tick,1000);tick();
function fireworks(){var c=document.createElement('canvas');c.style.cssText='position:fixed;inset:0;z-index:9997;pointer-events:none';c.width=innerWidth;c.height=innerHeight;document.body.appendChild(c);var x=c.getContext('2d'),parts=[];
function burst(){var bx=Math.random()*c.width,by=Math.random()*c.height*0.5+50,col='hsl('+Math.random()*360+',100%,65%)';
for(var i=0;i<80;i++){var a=Math.random()*6.28,v=Math.random()*5+1;parts.push({x:bx,y:by,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:70,col:col});}}
var bi=setInterval(burst,600);burst();
(function anim(){x.clearRect(0,0,c.width,c.height);parts=parts.filter(function(p){return p.life>0});
parts.forEach(function(p){p.x+=p.vx;p.y+=p.vy;p.vy+=0.05;p.life--;x.globalAlpha=p.life/70;x.fillStyle=p.col;x.beginPath();x.arc(p.x,p.y,2.5,0,6.28);x.fill();});
x.globalAlpha=1;if(parts.length||bi)requestAnimationFrame(anim);})();
setTimeout(function(){clearInterval(bi);bi=null;setTimeout(function(){c.remove()},4000)},30000);}
})();

// Premium slider + scroll reveal
(function(){var track=document.querySelector('.ps-track');if(track){var slides=track.children,dots=document.querySelector('.ps-dots'),i=0;
for(var k=0;k<slides.length;k++){var d=document.createElement('i');if(k===0)d.className='on';dots.appendChild(d);}
setInterval(function(){i=(i+1)%slides.length;track.style.transform='translateX(-'+(i*100)+'%)';
Array.prototype.forEach.call(dots.children,function(d,k){d.className=k===i?'on':''});},4200);}
var els=document.querySelectorAll('.card,section h2');
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
els.forEach(function(el){el.classList.add('reveal');io.observe(el)});}
})();
// Google Analytics (GTM)
(function(){var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=G-S4TZHYFCVY';document.head.appendChild(s);window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config','G-S4TZHYFCVY');})();
