// Local demonstrations. No account, external service, storage or real customer records.
const svg=(id)=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>'
const esc=s=>String(s).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]))
let demoMode='pulse',screenIndex=0,city=0,club=0,course=0,pending=false,query=''
const gymNames=[
 [['الرياض','Riyadh'],['نادي المسار','Track Club'],['استوديو الحركة','Motion Studio']],
 [['دبي','Dubai'],['نادي المرسى','Marina Club'],['استوديو النخيل','Palm Studio']],
 [['عمّان','Amman'],['نادي القمّة','Summit Club'],['استوديو التلال','Hills Studio']]
]
const statusStrip='<div class="phoneStatus" dir="ltr">9:41<span></span><i></i></div>'
function passCard(){
 const hint=t('اقلب بطاقة العضوية','Flip membership card')
 return '<button class="flipPass" type="button" aria-label="'+hint+'" aria-pressed="false"><span class="passWrap"><span class="passCard frontPass"><i class="orb"></i><small>'+svg('ticket')+t('عضوية دولية','International membership')+'</small><strong dir="ltr">GLOBAL<br>PASS</strong><span>'+t('عضوية تجريبية','Demo membership')+'</span><i class="turnHint">'+svg('reset')+'</i></span><span class="passCard rearPass" aria-hidden="true"><small>'+svg('pin')+t('الوجهات المتاحة','Destinations')+'</small><b>'+gymNames.map(g=>t(...g[0])).join(' · ')+'</b><span>'+t('٣ مدن · ٦ أندية','3 cities · 6 gyms')+'</span><i class="turnHint">'+svg('reset')+'</i></span></span></button>'
}
const destinations=[[46.6753,24.7136],[55.2708,25.2048],[35.9106,31.9539]]
function network(){
 const pts=destinations.map(([lon,lat])=>[(lon+180)*2,(85-lat)*2])
 const [x,y]=pts[city]
 const regional=screenIndex!==0
 const scale=regional?5:1
 const dx=regional?360-x*5:0,dy=regional?144-y*5:0
 const locations=pts.map(([u,v])=>[u*scale+dx,v*scale+dy])
 const [a,b]=locations[city]
 const routes=locations.map(([u,v],i)=>{
  if(city===i)return ''
  const h=regional?Math.min(b,v)-Math.max(64,Math.abs(u-a)*.58):Math.min(b,v)-20
  return '<path pathLength="1" d="M'+a+' '+b+' Q'+(u+a)/2+' '+h+' '+u+' '+v+'"/>'
 }).join('')
 const pins=locations.map(([u,v],k)=>'<circle class="'+(k===city?'routeNow':'')+'" cx="'+u+'" cy="'+v+'" r="'+(k===city?7:4)+'"/>').join('')
 const buttons=gymNames.map((g,k)=>'<button data-trip="'+k+'" aria-pressed="'+(k===city)+'">'+svg('pin')+t(...g[0])+'</button>').join('')
 return '<div class="network"><div class="mapWorld" aria-hidden="true"><div class="mapLand" style="transform:translate('+dx/7.2+'%,'+dy/2.88+'%) scale('+scale+')"></div><svg viewBox="0 0 720 288" class="flightPaths">'+routes+pins+'</svg></div><div class="mapPlaces" role="group" aria-label="'+t('استكشف أندية كل مدينة','Explore gyms by city')+'">'+buttons+'</div></div>'
}
function renderFit(){
 const scenes=[
  [t('عضويتك','Membership'),t('استعرض بطاقة العضوية الدولية وابدأ البحث عن نادٍ مشارك.','View the international pass and start exploring partner gyms.')],
  [t('الأندية الشريكة','Partner gyms'),t('اختر وجهة من ثلاث مدن ثم اختر النادي الذي تود زيارته.','Choose a city and select a gym to visit.')],
  [t('بطاقة الدخول','Entry pass'),t('شاهد كيف تتغيّر بطاقة الدخول حسب النادي الذي اخترته.','See the entry pass update for your selected gym.')]
 ]
 const current=gymNames[city]
 let interior=''
 if(screenIndex===0){
  interior=passCard()+'<div class="fitPhoto"><b>'+t('تمرّن أينما كنت','Train wherever you go')+'</b></div><button class="lime" data-scene="1">'+t('استكشف الأندية','Explore gyms')+'</button>'
 }else if(screenIndex===1){
  interior='<h4>'+t('اختر وجهتك','Choose a destination')+'</h4><div class="cities">'+gymNames.map((row,k)=>'<button data-city="'+k+'" aria-pressed="'+(city===k)+'">'+t(...row[0])+'</button>').join('')+'</div><div class="gymPhoto"></div><h4>'+t('الأندية المتاحة','Available gyms')+'</h4><div class="gyms">'+current.slice(1).map((name,k)=>'<button data-club="'+k+'">'+svg('pin')+'<span>'+t(...name)+'</span><small>'+t('اختيار','Select')+'</small></button>').join('')+'</div>'
 }else{
  interior='<div class="entry"><div class="stamp">'+svg('check')+'</div><h4>'+t(...current[club+1])+'</h4><p>'+t(...current[0])+'</p><div class="barcode"></div><small dir="ltr">PULSEFIT · DEMO</small></div><p class="passNote">'+t('بطاقة للعرض فقط','Demo pass only')+'</p><button class="lime" data-scene="1">'+t('تغيير النادي','Change gym')+'</button>'
 }
 return '<div class="pulseDemo"><div class="fitInfo"><div class="demoLabel">'+t('نموذج تفاعلي','Interactive prototype')+'</div><h3 dir="ltr">PulseFit</h3><p>'+t('جرّب رحلة المشترك من اختيار نادٍ في وجهة السفر إلى عرض بطاقة الدخول.','Follow a member’s journey from choosing a gym abroad to showing an entry pass.')+'</p>'+network()+'<div class="steps">'+scenes.map(([a,b],n)=>'<button data-scene="'+n+'" aria-pressed="'+(screenIndex===n)+'">'+svg(['ticket','pin','mobile'][n])+'<span><b>'+a+'</b><small>'+b+'</small></span></button>').join('')+'</div></div><div class="fitStage"><div class="handset" dir="'+(english?'ltr':'rtl')+'">'+statusStrip+'<div class="fitLogo" dir="ltr"><svg viewBox="0 0 62 46"><path d="M4 25H15L28 6l-2 32 15-26-1 13h18"/></svg>PulseFit</div><div class="fitScreen" aria-live="polite">'+interior+'</div><div class="fitNav">'+scenes.map(([n],k)=>'<button aria-label="'+n+'" data-scene="'+k+'" aria-pressed="'+(k===screenIndex)+'">'+svg(['ticket','pin','mobile'][k])+'</button>').join('')+'</div></div></div></div>'
}
const courses=[['جميع البرامج','All programs'],['إدارة المشاريع','Project management'],['تحليل البيانات','Data analysis'],['إدارة الجودة','Quality management']]
const records=[
 ['نورة','Noura',1,false],['ريم','Reem',3,true],['مها','Maha',2,false],['هند','Hind',1,true],
 ['عبير','Abeer',2,true],['دانا','Dana',3,false],['سارة','Sara',1,true],['رنا','Rana',3,true]
]
let registered=records.map(row=>row[3])
// Keep the searched programs comparable when a single course is selected.
// Only the list is narrowed by "pending only", leaving the totals comparable.
function updateChart(filtered){
 const region=$('.countsByCourse')
 if(!region)return
 const bars=[1,2,3].map(c=>{
  const rows=filtered.filter(({row})=>row[2]===c)
  const accepted=rows.filter(({id})=>registered[id]).length
  const percent=rows.length?accepted/rows.length*100:0
  return {c,accepted,total:rows.length,percent}
 })
 const previous=[...region.querySelectorAll('.plotFill')].map(v=>parseFloat(v.style.width)||0)
 region.innerHTML=bars.map(({c,accepted,total})=>'<button type="button" data-filter="'+c+'" aria-pressed="'+(course===c)+'"><span>'+t(...courses[c])+'</span><b dir="ltr">'+accepted+' / '+total+'</b><span class="plotTrack" aria-hidden="true"><i class="plotFill"></i></span></button>').join('')
 const reduce=!canMove()
 region.querySelectorAll('.plotFill').forEach((el,k)=>{
  const to=bars[k].percent
  el.style.width=to+'%'
  if(!reduce&&previous[k]!==to)el.animate?.([{width:(previous[k]||0)+'%'},{width:to+'%'}],{duration:540,easing:'cubic-bezier(.22,.8,.2,1)',id:'statTick'})
 })
}
function countMotion(previous){
 if(!canMove())return
 $$('#stats b').forEach((el,k)=>{
  const from=previous[k]??0,to=Number(el.textContent)
  if(from===to)return
  const start=performance.now()
  const show=stamp=>{
   if(!el.isConnected)return
   const f=Math.min(1,Math.max(0,(stamp-start)/440))
   if(!canMove()||f>=1){el.removeAttribute('data-count');return}
   const n=Math.round(from+(to-from)*(1-(1-f)**3))
   el.dataset.count=String(n)
   requestAnimationFrame(show)
  }
  requestAnimationFrame(show)
  el.animate?.([{transform:'translateY('+(to>from?'8px':'-8px')+')',opacity:.45},{opacity:1,transform:'translateY(0)'}],{duration:365,easing:'ease-out',id:'statTick'})
 })
}
function updateTable(){
 const previous=$$('#stats b').map(el=>Number(el.textContent))
 const matches=records.map((row,id)=>({row,id})).filter(({row:[a,b,c]})=>[a,b,...courses[c]].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
 const filtered=course?matches.filter(({row})=>row[2]===course):matches
 const enrolled=filtered.filter(({id})=>registered[id]).length
 const waiting=filtered.length-enrolled
 const list=filtered.filter(({id})=>!pending||!registered[id])
 const stats=[[t('طلبات التسجيل','Requests'),filtered.length],[t('مقبولة','Approved'),enrolled],[t('قيد المراجعة','Pending'),waiting]]
 $('#stats').innerHTML=stats.map(([label,v],k)=>'<div>'+svg(['book','check','tasks'][k])+'<span>'+label+'</span><b>'+v+'</b></div>').join('')
 countMotion(previous)
 updateChart(matches)
 $('#meter').style.width=(filtered.length?100*enrolled/filtered.length:0)+'%'
 $('#records').innerHTML=list.map(({id,row})=>'<div class="record"><span><b>'+t(row[0],row[1])+'</b><small>'+t(...courses[row[2]])+'</small></span><span class="state '+(registered[id]?'ok':'')+'">'+(registered[id]?t('مقبول','Approved'):t('قيد المراجعة','Pending'))+'</span><button data-accept="'+id+'" aria-label="'+(registered[id]?t('تراجع عن قبول طلب ','Undo approval for '):t('قبول طلب ','Approve request for '))+t(row[0],row[1])+'">'+(registered[id]?t('تراجع','Undo'):t('اعتماد','Approve'))+'</button></div>').join('') || '<p class="nodata">'+t('لا توجد طلبات مطابقة.','No matching requests.')+'</p>'
 $('#count').textContent=t('الطلبات المعروضة','Requests shown')+' ('+list.length+')'
}
function renderQei(){
 return '<div class="qeiDemo"><div class="dashboardIntro"><div><div class="demoLabel">'+t('معهد خبراء الجودة للتدريب','Quality Experts Training Institute')+'</div><h3>'+t('إدارة طلبات التسجيل','Enrollment requests')+'</h3><p>'+t('اختر برنامجًا واعتمد طلبًا لترى كيف تتغيّر أعداد المسجّلين.','Filter by program and approve a request to see the totals change.')+'</p></div><button id="resetDemo">'+svg('reset')+t('إعادة ضبط','Reset data')+'</button></div><div class="board"><div class="qeiBar">'+svg('book')+' <b dir="ltr">QEINST</b><span>'+t('لوحة التحكّم','Dashboard')+'</span><small>'+t('بيانات تجريبية','Sample data')+'</small></div><div class="boardBody"><div class="filterRow"><label class="lookup">'+svg('find')+'<input type="search" id="query" autocomplete="off" aria-label="'+t('البحث في الطلبات','Search requests')+'" placeholder="'+t('بحث بالاسم أو البرنامج','Name or program')+'" value="'+esc(query)+'"></label><label class="selectbox"><select aria-label="'+t('البرنامج التدريبي','Program')+'" id="course">'+courses.map((v,k)=>'<option value="'+k+'" '+(k===course?'selected':'')+'>'+t(...v)+'</option>').join('')+'</select><svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></label></div><div id="stats" aria-live="polite"></div><div class="meter"><div id="meter"></div></div><div class="requestHead"><b id="count"></b><label><input id="pending" type="checkbox" '+(pending?'checked':'')+'>'+t('قيد المراجعة فقط','Pending only')+'</label></div><div id="records"></div><div class="courseChart"><h4>'+t('المقبولون من إجمالي الطلبات لكل برنامج','Approved requests by program')+'</h4><div class="countsByCourse"></div></div></div></div></div>'
}
function renderDemo(focusKey){
 const area=$('#demo')
 area.dataset.mode=demoMode
 area.innerHTML=demoMode==='qei'?renderQei():renderFit()
 if(demoMode==='qei')updateTable()
 studio.observeDemo()
 $$('[data-demo]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.demo===demoMode)))
 if(focusKey)area.querySelector(focusKey)?.focus({preventScroll:true})
 window.ScrollTrigger?.refresh()
}
function chooseDemo(id){
 demoMode=id
 renderDemo()
}
function focusPhone(){
 if(matchMedia('(max-width:740px)').matches)$('.handset').scrollIntoView?.({block:'center',behavior:canMove()?'smooth':'instant'})
}
function wireDemos(){
 $$('[data-demo]').forEach(el=>el.onclick=()=>chooseDemo(el.dataset.demo))
 const area=$('#demo')
 area.addEventListener('input',e=>{if(e.target.id==='query'){query=e.target.value;updateTable()}})
 area.addEventListener('change',e=>{
  if(e.target.id==='course'){course=+e.target.value;updateTable()}
  if(e.target.id==='pending'){pending=e.target.checked;updateTable()}
 })
 area.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  const d=b.dataset
  if(b.classList.contains('flipPass')){
   const flipped=b.getAttribute('aria-pressed')!=='true'
   b.setAttribute('aria-pressed',String(flipped))
   b.querySelector('.frontPass').setAttribute('aria-hidden',String(flipped))
   b.querySelector('.rearPass').setAttribute('aria-hidden',String(!flipped))
   b.setAttribute('aria-label',flipped?t('الرياض ودبي وعمّان، ٦ أندية تجريبية. عرض وجه البطاقة','Riyadh, Dubai and Amman, six demo gyms. Show front of card'):t('اقلب بطاقة العضوية','Flip membership card'))
  }else if('trip'in d){
   city=+d.trip;club=0;screenIndex=1
   renderDemo('[data-trip="'+city+'"]')
   focusPhone()
  }else if('filter'in d){
   course=course===+d.filter?0:+d.filter
   $('#course').value=String(course)
   updateTable()
   $('[data-filter="'+d.filter+'"]').focus({preventScroll:true})
  }else if('scene'in d){
   let inSteps=b.closest('.steps')
   screenIndex=+d.scene;renderDemo((inSteps?'.steps':'.fitNav')+' [data-scene="'+screenIndex+'"]')
   if(inSteps)focusPhone()
  }else if('city'in d){
   city=+d.city;club=0;renderDemo('[data-city="'+city+'"]')
  }else if('club'in d){
   club=+d.club;screenIndex=2;renderDemo('.lime')
  }else if('accept'in d){
   const k=+d.accept
   registered[k]=!registered[k]
   updateTable()
   const again=$('[data-accept="'+k+'"]')||$('#records button')||$('#pending')
   again.focus({preventScroll:true})
   notify(registered[k]?t('تم اعتماد الطلب التجريبي','Sample request approved'):t('عاد الطلب إلى المراجعة','Request moved to pending'))
  }else if(b.id==='resetDemo'){
   registered=records.map(row=>row[3]);course=0;pending=false;query='';renderDemo('#resetDemo');notify(t('استعدت البيانات التجريبية','Sample data restored'))
  }
 })
}
