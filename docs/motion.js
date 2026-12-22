// Common motion controls. All interactions also work without WebGL or animations.
const studio=(()=>{
 let transition,frameAnimation,hoverTick,haloX,haloY,viewportObserver
 let lastFrame=-1,downloadTimer=0
 const clamp=n=>Math.max(0,Math.min(1,n))
 const glow=()=>matchMedia('(hover: hover) and (pointer: fine)').matches
 const animate=(el,frames,options)=>canMove()&&el.animate?.(frames,options)
 function drawHalo(){
  hoverTick=0
  if(!canMove()||modal.open)return
  const halo=$('#halo')
  halo.style.transform='translate3d('+haloX+'px,'+haloY+'px,0)'
  halo.classList.add('awake')
 }
 function scroll(){
  const card=feature.getBoundingClientRect()
  const art=$('.sculpture').getBoundingClientRect()
  const doc=document.documentElement
  const read=clamp(scrollY/Math.max(1,doc.scrollHeight-innerHeight))
  $('.reading').style.transform='scaleX('+read+')'
  // Separate the hero flight from the later project border animation.
  const start=Math.max(0,(scrollY+art.top)*.12,scrollY+art.bottom-innerHeight*.95)
  const finish=scrollY+art.bottom-document.querySelector('header').offsetHeight
  const flight=canMove()?clamp((scrollY-start)/Math.max(1,finish-start)):0
  const end=scrollY+card.top-Math.min(206,innerHeight*.25)
  const travel=canMove()?clamp((scrollY-start)/Math.max(1,end-start)):0
  if(flight!==window.portfolioTravel){
   window.portfolioTravel=flight
   window.dispatchEvent(new Event('portfolio-travel'))
  }
  const progress=canMove()?clamp((travel-.47)/.53):1
  if(lastFrame!==progress){
   lastFrame=progress
   $$('.glassLine').forEach(line=>line.style.strokeDashoffset=String(.5*(1-progress)))
   $('.crystalBorder').style.opacity=String(clamp(progress*4)*(.58+.42*Math.sin(progress*Math.PI)))
  }
 }
 function themeSwitch(e){
  const light=!root.classList.contains('light')
  const flip=()=>setTheme(light)
  if(!canMove()||typeof document.startViewTransition!=='function'){flip();return}
  if(transition){transition.skipTransition();return}
  const rect=$('.theme').getBoundingClientRect()
  const x=e.detail?e.clientX:rect.left+rect.width*.5,y=e.detail?e.clientY:rect.top+rect.height*.5
  const radius=Math.ceil(Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y)))
  root.classList.add('themeShift')
  try{transition=document.startViewTransition(flip)}
  catch{root.classList.remove('themeShift');flip();return}
  const anim=transition
  anim.ready.then(()=>{
   if(!canMove()||anim!==transition)return
   const at='px at '+x+'px '+y+'px)'
   root.animate({clipPath:['circle(0'+at,'circle('+radius+at]},{
    duration:595,easing:'cubic-bezier(.25,.78,.26,1)',pseudoElement:'::view-transition-new(root)'})
  }).catch(()=>{})
  anim.finished.catch(()=>flip()).finally(()=>{
   if(transition===anim){transition=null;root.classList.remove('themeShift')}
  })
 }
 function present(p,animateIt){
  modal.dataset.id=p.id
  $('.showcase').dataset.id=p.id
  const hw=$('.hardware')
  hw.hidden=p.id==='pulse'
  for(const a of hw.getAnimations?.({subtree:true})||[])if(a.id==='openLid')a.cancel()
  if(!hw.hidden){
   const panel=$('.panelDisplay img'),mobile=$('.phoneFloat img')
   if(panel.dataset.key!==p.id){
    panel.dataset.key=p.id
    panel.src=asset(p.id==='qei'?'qei-view':p.id)
    mobile.src=asset(p.id)
   }
   if(animateIt){
    const ease='cubic-bezier(.22,.74,.18,1)'
    const duration=p.id==='wise'?1080:860
    animate($('.lid'),[{transform:'rotateX(-83deg)'},{transform:'rotateX(5deg)',offset:.78},{transform:'rotateX(0deg)'}],{duration,easing:ease,id:'openLid'})
    animate($('.panelDisplay'),[{opacity:.04},{opacity:.1,offset:.25},{opacity:1}],{duration:duration*.96,id:'openLid'})
    animate($('.phoneFloat'),[{opacity:0,transform:'translate3d(-12%,18%,36px) rotateY(22deg)'},{opacity:1,transform:'translate3d(0,0,36px) rotateY(0)'}],{duration:duration*.78,delay:duration*.25,fill:'backwards',easing:ease,id:'openLid'})
   }
  }
  scroll()
 }
 function expand(){
  if(!canMove())return
  frameAnimation?.cancel()
  const src=feature.getBoundingClientRect(),dst=modal.getBoundingClientRect()
  if(!dst.width||!dst.height)return
  const dx=src.left+src.width*.5-dst.left-dst.width*.5
  const dy=src.top+src.height*.5-dst.top-dst.height*.5
  const sizeX=Math.min(1,src.width/dst.width),sizeY=Math.min(1,src.height/dst.height)
  frameAnimation=animate(modal,[
   {opacity:.52,transform:'translate('+dx+'px,'+dy+'px) scale('+sizeX+','+sizeY+')',borderRadius:'26px'},
   {opacity:1,transform:'none',borderRadius:'0px'}
  ],{duration:490,easing:'cubic-bezier(.2,.86,.2,1)'})
 }
 function downloaded(event){
  if(event.defaultPrevented)return
  const el=event.currentTarget
  const use=el.querySelector('use')
  clearTimeout(downloadTimer)
  $$('.download').forEach(b=>{b.classList.remove('sent');b.querySelector('use').setAttribute('href','#dl')})
  el.classList.add('sent')
  use.setAttribute('href','#check')
  notify(t('بدأ طلب تحميل ملف PDF','PDF download requested'))
  downloadTimer=setTimeout(()=>{el.classList.remove('sent');use.setAttribute('href','#dl')},2200)
 }
 let visibility,observedDemo
 function observeDemo(){
  if(visibility&&observedDemo)visibility.unobserve(observedDemo)
  const demo=observedDemo=$('.pulseDemo')
  if(visibility&&demo)visibility.observe(demo)
 }
 function init(){
  const back=$('.glassLine').cloneNode(true)
  back.classList.add('glassReturn')
  $('.crystalBorder').append(back)
  $$('.skillList li').forEach((li,k)=>li.style.setProperty('--lag',(k%8)*46+'ms'))
  if(window.IntersectionObserver){
   visibility=new IntersectionObserver(entries=>{
    for(const entry of entries){
     const el=entry.target
     el.classList.toggle('inView',entry.isIntersecting)
     if(el.classList.contains('skillList')&&entry.isIntersecting)el.classList.add('illustrated')
    }
   })
   visibility.observe($('.showcase'));visibility.observe($('.skillList'))
  }

  $$('.download').forEach(el=>el.addEventListener('click',downloaded))
  const halo=$('#halo')
  document.addEventListener('pointermove',e=>{
   if(e.pointerType!=='mouse'||!glow()||!canMove()||modal.open)return
   haloX=e.clientX;haloY=e.clientY
   if(!hoverTick)hoverTick=requestAnimationFrame(drawHalo)
  },{passive:true})
  const dim=()=>halo.classList.remove('awake')
  document.addEventListener('pointerleave',dim)
  window.addEventListener('blur',dim)
  window.addEventListener('resize',scroll)
  window.addEventListener('motionchanged',()=>{
   if(!canMove()){
    dim();transition?.skipTransition();frameAnimation?.cancel()
    for(const a of document.getAnimations?.()||[]){
     if(a.id==='openLid'||a.id==='statTick'||a.id==='projectEnter')a.cancel()
    }
   }
   scroll()
  })
  if(window.ResizeObserver){
   viewportObserver=new ResizeObserver(scroll)
   for(const el of [document.body,feature,$('#home')])viewportObserver.observe(el)
  }
  document.fonts?.ready.then(scroll)
 }
 return {init,observeDemo,themeSwitch,present,scroll,expand}
})()
