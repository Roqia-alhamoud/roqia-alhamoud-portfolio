'use strict'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const root=document.documentElement, feature=$('#feature'),modal=$('#details'),zoom=$('.fullImage'),tabs=$$('.tabs button')
const motionPref=matchMedia('(prefers-reduced-motion: reduce)')
const saved=(key,fallback)=>{try{return localStorage.getItem(key)??fallback}catch{return fallback}}
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}}
let motionOn=saved('roqia-motion','1')==='1'
let english=false,active=0,swiped=0,touch=null,format='desktop',timer
const t=(ar,en)=>english?en:ar
const asset=key=>window.portfolioMedia?.[key]||'assets/'+key+'.webp'
const canMove=()=>!motionPref.matches&&!root.classList.contains('still')
function notify(msg){
 $('#notice').textContent=msg
 clearTimeout(timer);timer=setTimeout(()=>$('#notice').textContent='',2300)
}
const bilingual=[]
const nodes=document.createTreeWalker(document,NodeFilter.SHOW_TEXT)
for(let n=nodes.nextNode(); n; n=nodes.nextNode()){
 if(n.parentElement?.matches('script,style'))continue
 const ar=n.nodeValue, en=translations[ar.trim()]
 if(typeof en==='string')bilingual.push(()=>{n.nodeValue=t(ar,ar.replace(ar.trim(),en))})
}
$$('[aria-label],[title],[alt]').forEach(el=>{
 for (let key of ['aria-label','title','alt']){
  const ar=el.getAttribute(key)
  if(ar&&translations[ar])bilingual.push(()=>el.setAttribute(key,t(ar,translations[ar])))
 }
})
function setLang(en){
 english=en
 root.lang=en?'en':'ar'
 root.dir=en?'ltr':'rtl'
 bilingual.forEach(change=>change())
 const l=$('.locale')
 l.textContent=t('EN','عربي')
 l.lang=t('en','ar')
 l.setAttribute('aria-label',t('English','العربية'))
 save('roqia-language',root.lang)
 setTheme(root.classList.contains('light'))
 menu(false)
 setMotion()
 selectProject(active,false,false)
 renderDemo()
 updateScroll()
}
function setTheme(light){
 root.classList.toggle('light',light)
 $('.theme use').setAttribute('href',light?'#moon':'#sun')
 $('.theme').setAttribute('aria-label',light?t('تفعيل الوضع الداكن','Use dark mode'):t('تفعيل الوضع الفاتح','Use light mode'))
 $('meta[name="theme-color"]').content=light?'#f9f9ff':'#080910'
 save('roqia-light',light?'1':'0')
}
function setMotion(){
 const stopped=motionPref.matches||!motionOn
 root.classList.toggle('still',stopped)
 $('.motion').hidden=motionPref.matches
 $('.motion use').setAttribute('href',stopped?'#play':'#pause')
 const caption=stopped?t('تشغيل الحركة','Play motion'):t('إيقاف الحركة','Pause motion')
 $('.motion').title=caption
 $('.motion').setAttribute('aria-label',caption)
 window.dispatchEvent(new Event('motionchanged'))
 if(stopped){
  window.gsap?.globalTimeline?.getChildren(true,true,false).forEach(a=>{if(a.duration()<2)a.progress(1)})
  untilted()
 }
}
$('.motion').onclick=()=>{motionOn=!motionOn;save('roqia-motion',motionOn?'1':'0');setMotion()}
motionPref.addEventListener?.('change',setMotion)
$('.locale').onclick=()=>setLang(!english)
$('.theme').onclick=e=>studio.themeSwitch(e)
function project(){return {...projects[active],facts:caseNotes[active],...(english?englishProjects[active]:{})}}
function resetZoom(){
 zoom.classList.remove('big')
 zoom.setAttribute('aria-label',t('تكبير صورة المشروع','Enlarge project image'))
 $('.dialogScroll').scrollTop=0
 $('.dialogScroll').scrollLeft=0
}
function selectFormat(f){
 const p=project()
 format=p.id==='pulse'?'desktop':f
 $('.imageSwitcher').hidden=p.id==='pulse'
 $$('[data-format]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.format===format)))
 zoom.dataset.device=format
 $('.fullImage img').src=asset(p.id+(format==='desktop'?'-view':''))
 $('.fullImage img').alt=format==='mobile'?t('واجهة الجوال لمشروع ','Mobile view of ')+p.title:p.view
 resetZoom()
}
function fillModal(){
 const p=project()
 $('#modalTitle').textContent=p.title
 $('.dialogText .caption').textContent=p.caption
 $('.dialogText h3').textContent=p.label
 $('.description').textContent=p.description
 $('.focus').textContent=p.focus
 $('.extra').textContent=p.extra
 $('.challenge').textContent=p.facts[0]
 $('.solution').textContent=p.facts[1]
 $('.stack').textContent=p.facts[2]
 $('.techRow h3').textContent=active===0?t('التقنيات','Technology'):t('مكوّنات المشروع','Project scope')
 selectFormat(format)
}
function selectProject(n,focus=false,animate=true){
 active=(n+projects.length)%projects.length
 const p=project()
 tabs.forEach((b,k)=>{b.setAttribute('aria-selected',String(k===active));b.tabIndex=k===active?0:-1})
 if(focus)tabs[active].focus({preventScroll:true})
 feature.setAttribute('aria-labelledby',tabs[active].id)
 feature.dataset.id=p.id
 $('#poster').src=asset(p.id);$('#poster').alt=p.alt
 $('.kind').textContent=p.kind;$('#projectTitle').textContent=p.title
 $('.story').textContent=p.story
 $('.tags').replaceChildren(...p.tags.map(tag=>{const li=document.createElement('li');li.textContent=tag;return li}))
 $('.carouselBottom .caption').textContent=p.caption
 $('.startDemo').hidden=active>1
 $('.startDemo').textContent=active===0?t('جرّب التطبيق','Try the app'):t('جرّب لوحة التحكّم','Try the dashboard')
 studio.present(p,animate)
 if(modal.open)fillModal()
 if(animate&&canMove()){
  const targets=modal.open?[$('.viewFrame'),$('.dialogText')]:[$('.featureText'),$('#poster')]
  targets.forEach((el,k)=>el.animate?.([{opacity:.5,translate:'0 '+(8+k*6)+'px'},{opacity:1,translate:'0 0'}],{duration:325,easing:'ease-out',id:'projectEnter'}))
 }
}
tabs.forEach((tab,i)=>tab.onclick=()=>selectProject(i))
$('.tabs').onkeydown=e=>{
 const dir=english?1:-1
 const n={ArrowLeft:active-dir,ArrowRight:active+dir,Home:0,End:tabs.length-1}[e.key]
 if(typeof n==='number'){e.preventDefault();selectProject(n,true)}
}
$$('.prev').forEach(el=>el.onclick=()=>selectProject(active-1))
$$('.next').forEach(el=>el.onclick=()=>selectProject(active+1))
$('.startDemo').onclick=()=>chooseDemo(project().id)
feature.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true})
feature.addEventListener('touchend',e=>{
 if(!touch||e.touches.length)return
 const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY
 if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.4){swiped=Date.now();selectProject(active+Math.sign(dx)*(english?-1:1))}
 touch=null
},{passive:true})
const visual=$('.featureVisual')
function untilted(){visual.style.removeProperty('transform')}
visual.addEventListener('pointermove',e=>{
 if(!canMove()||e.pointerType!=='mouse')return
 const r=visual.getBoundingClientRect()
 const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5
 visual.style.transform='perspective(1050px) rotateY('+x*10+'deg) rotateX('+(-y*8)+'deg) scale(1.018)'
})
visual.onpointerleave=untilted
function showDetails(){if(Date.now()-swiped<400)return;format='desktop';fillModal();modal.showModal();$('.close').focus({preventScroll:true});studio.expand()}
$('.showDetails').onclick=visual.onclick=showDetails
$$('[data-format]').forEach(b=>b.onclick=()=>selectFormat(b.dataset.format))
$('.close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal)modal.close()}
modal.onkeydown=e=>{
 if(!zoom.classList.contains('big')&&['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();selectProject(active+(e.key==='ArrowLeft'?1:-1)*(english?-1:1))
 }
}
zoom.onclick=()=>{
 if(zoom.classList.contains('big'))return resetZoom()
 zoom.classList.add('big')
 zoom.setAttribute('aria-label',t('تصغير صورة المشروع','Zoom out'))
}
function menu(open){
 $('.menu').setAttribute('aria-expanded',String(open))
 $('.menu').setAttribute('aria-label',open?t('إغلاق القائمة','Close menu'):t('فتح القائمة','Open menu'))
 $('nav').classList.toggle('shown',open)
 $('.menu svg path').setAttribute('d',open?'M5 5l14 14M5 19 19 5':'M2 8h20M7 16h15')
}
$('.menu').onclick=()=>menu(!$('nav').classList.contains('shown'))
document.addEventListener('click',e=>{if(!e.target.closest('.menu')&&$('nav').classList.contains('shown'))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('nav').classList.contains('shown')){menu(false);$('.menu').focus()}})
const links=$$('nav a')
let currentNav, ticking=false
function updateScroll(){
 const current=links.filter(a=>$(a.hash).getBoundingClientRect().top<=innerHeight*.33).pop()||links[0]
 if(currentNav!==current){
  links.forEach(a=>a===current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
  currentNav=current
 }
 root.classList.toggle('scrolling',scrollY>32)
 studio.scroll()
 ticking=false
}
window.addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(updateScroll)}},{passive:true})
$$('.copy').forEach(b=>b.onclick=async()=>{
 const field=b.parentElement.querySelector('bdi')
 try{await navigator.clipboard.writeText(field.textContent);notify(t('تم النسخ','Copied'))}
 catch{const range=document.createRange();range.selectNodeContents(field);const sel=getSelection();sel.removeAllRanges();sel.addRange(range);notify(t('النص محدّد وجاهز للنسخ','Text selected for copying'))}
})
const symbols=['code','app','chart','db','mobile','code','db','team','tasks','check','db','chart','team','book','tiles']
$$('.skillList li').forEach((item,k)=>{
 item.insertAdjacentHTML('afterbegin',svg(symbols[k]))
 item.onpointerdown=()=>{
  if(canMove())item.querySelector('svg').animate?.([{transform:'scale(1)'},{transform:'scale(1.3) rotate(-12deg)'},{transform:'scale(1)'}],{duration:350})
 }
})
$$('.jobs details').forEach(row=>row.addEventListener('toggle',()=>{
 if(canMove()&&row.open)row.querySelector('p').animate?.([{opacity:.25,translate:'0 -5px'},{opacity:1,translate:'0 0'}],{duration:280})
 window.ScrollTrigger?.refresh()
}))
function setupMotion(){
 if(!window.gsap||!window.ScrollTrigger||!canMove())return
 gsap.registerPlugin(ScrollTrigger)
 gsap.from('.hello, .role, .summary, .cta',{y:17,opacity:.15,stagger:.135,duration:.62,ease:'power3.out',clearProps:'transform,opacity'})
 gsap.from('h1 span',{opacity:.06,stagger:.09,duration:.7,delay:.04,ease:'power2.out',clearProps:'opacity'})
 for(const el of $$('.labHead, .section .side, .jobs details, .skillList>div, .aboutBody, .contactInner')){
  ScrollTrigger.create({trigger:el,start:'top 94%',once:true,onEnter:()=>{
   if(canMove())gsap.fromTo(el,{y:18,opacity:.4},{y:0,opacity:1,duration:.58,ease:'power2.out',clearProps:'transform,opacity'})
  }})
 }
}
studio.init()
wireDemos()
setTheme(saved('roqia-light','0')==='1')
setLang(saved('roqia-language','ar')==='en')
setupMotion()
