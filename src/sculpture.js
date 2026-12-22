import {WebGLRenderer, Scene, OrthographicCamera, Group, ExtrudeGeometry, Mesh, ShaderMaterial, Shape, Vector2, Vector3} from 'three'
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const mount=document.querySelector('.sculpture')
const canvas=mount.querySelector('canvas')
const page=document.documentElement
const media=matchMedia('(prefers-reduced-motion: reduce)')
const stop=()=>page.classList.contains('still')||media.matches

function outline(points,r){
  const s=new Shape()
  const v=points.map(p=>new Vector2(...p))
  v.forEach((p,i)=>{
    const a=v[(i+v.length-1)%v.length],b=v[(i+1)%v.length]
    const d=Math.min(r,.44*p.distanceTo(a),.44*p.distanceTo(b))
    const u=p.clone().lerp(a,d/p.distanceTo(a))
    const w=p.clone().lerp(b,d/p.distanceTo(b))
    if(i===0)s.moveTo(u.x,u.y)
    else s.lineTo(u.x,u.y)
    s.quadraticCurveTo(p.x,p.y,w.x,w.y)
  })
  s.closePath()
  return s
}
const vertexShader=`
attribute vec3 strokePosition;
varying vec3 vN;
varying vec3 vP;
varying vec3 vWorld;
void main(){
  vP=strokePosition;
  vN=normalize(normalMatrix*normal);
  vec4 mv=modelViewMatrix*vec4(position,1.);
  vWorld=mv.xyz/max(1.,length(modelViewMatrix[0].xyz));
  gl_Position=projectionMatrix*mv;
}`
// A pair of studio strip lights and a violet-tinted environment are evaluated
// analytically. No external textures, render targets or camera permissions.
const fragmentShader=`
varying vec3 vN;
varying vec3 vP;
varying vec3 vWorld;
uniform float uTime;
uniform float uDay;
uniform float uIndex;
float line(float x,float width){return exp(-x*x/(width*width));}
vec3 studio(vec3 r){
  float k=dot(r,normalize(vec3(.63,.88,.14)));
  float l=dot(r,normalize(vec3(-.8,.52,.28)));
  float a=line(k-.61,.072)+.55*line(k+.32,.028);
  float b=line(l-.3,.15)+line(l+.56,.042);
  float c=line(r.y+.52,.085)*smoothstep(.0,.8,abs(r.x));
  return a*vec3(.93,.99,1.)+b*vec3(.21,.53,1.)+c*vec3(1.,.41,.29);
}
void main(){
  vec3 n=normalize(vN);
  vec3 v=normalize(vec3(-.022*vWorld.xy,1.));
  float ca=clamp(dot(n,v),.0,1.);
  float edge=pow(1.-ca,2.);
  vec3 r=reflect(-v,n);
  vec3 t=refract(-v,n,.646);
  float y=vP.y, x=vP.x;
  float w=.16*sin(uTime*.46+uIndex)+.5*r.y-.3*r.x;
  float wave=y*.61-x*.21+.26*sin(y*1.6+x*.6)+w;
  float fx=sin(wave*2.1+.3*uIndex);
  float face=abs(normalize(cross(dFdx(vP),dFdy(vP))).z);
  float broad=smoothstep(.12,.90,face);
  vec3 shadow=mix(vec3(.065,.031,.32),vec3(.22,.115,.65),.5+.5*sin(x*2.+y*1.8));
  vec3 violet=mix(vec3(.29,.16,.88),vec3(.58,.72,1.),.48+.48*fx);
  vec3 inner=mix(violet,vec3(.047,.032,.26),.70*line(wave+.48,.49));
  inner+=vec3(.32,.29,.45)*line(wave-.67,.43);
  inner+=vec3(.19,.13,.54)*line(wave+1.1,.15);
  vec3 color=mix(shadow,inner,.12+.82*broad);
  vec3 glint=studio(r+vec3(.06*sin(y+x),.08*cos(x-y),0.));
  color+=glint*(.38+.55*(1.-broad))+.33*studio(t+vec3(.12,.23,.1));
  color+=vec3(.50,.59,.98)*line(ca-.72,.065);
  color+=vec3(.87,.97,1.)*line(ca-.91,.019);
  color+=vec3(.12,.41,.89)*line(ca-.5,.11);
  color+=edge*vec3(.30,.19,.76);
  color+=vec3(.76,.84,.97)*line(ca-.12,.08);
  color+=vec3(.89,.29,.19)*line(ca-.32,.084)*smoothstep(.34,.98,sin((x+y)*2.1));
  color=mix(color,color*vec3(.73,.72,.87)+vec3(.04,.02,.05),uDay);
  gl_FragColor=vec4(color,1.);
}`
// Clip each extruded stroke into contiguous, bevelled sections. The pieces
// inherit the current 3D pose before travelling to the edges of the hero.
function section(poly,y,above){
 const within=p=>above?p[1]>=y:p[1]<=y
 const out=[]
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length]
  if(within(a))out.push(a)
  if(within(a)!==within(b))out.push([a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]),y])
 }
 return out
}
function crystalSections(forms,group){
 const field=new Scene(),items=[]
 forms.forEach((poly,k)=>{
  const h=k===1?2.29:1.72
  const ys=[-h,-h*.66,-h*.30,h*.15,h*.61,h]
  for(let i=0;i<ys.length-1;i++){
   const points=section(section(poly,ys[i],true),ys[i+1],false)
   const shape=outline(points,.083)
   const raw=new ExtrudeGeometry(shape,{depth:.56,bevelEnabled:true,bevelThickness:.125,bevelSize:.048,bevelSegments:4,curveSegments:5})
   raw.deleteAttribute('normal');raw.deleteAttribute('uv')
   const geo=mergeVertices(raw,.0001);raw.dispose()
   geo.computeBoundingBox()
   const center=geo.boundingBox.getCenter(new Vector3())
   geo.setAttribute("strokePosition",geo.attributes.position.clone())
   geo.translate(-center.x,-center.y,-center.z);geo.computeVertexNormals()
   center.z=0
   const part=new Mesh(geo,group.children[k].material)
   part.userData.contour=shape.getPoints(3).map(v=>v.sub(center))
   const idx=k*5+i
   items.push({part,k,i,center,idx})
   field.add(part)
  }
 })
 return {field,items}
}
const saturate=v=>Math.max(0,Math.min(1,v))
const smooth=v=>{const t=saturate(v);return t*t*(3-2*t)}
function placeSections(shards,group,bounds,target,travel,width,height,burst){
 group.updateMatrixWorld(true)
 const scale=bounds.width/12
 const x0=bounds.left+bounds.width*.5-width/2,y0=height/2-bounds.top-bounds.height*.5
 for(const {part,k,i,center,idx} of shards.items){
  const parent=group.children[k],world=center.clone().applyMatrix4(parent.matrixWorld)
  const side=k===0?-1:k===2?1:(i%2?1:-1)
  const step=(idx*7%13)/13
  const f=saturate((travel-step*.1)/.9)
  const t=smooth(f),arc=Math.sin(Math.PI*t)
  const tx=(side<0?target.left:target.right)-width/2+side*4
  const ty=height/2-target.top-14-step*Math.min(target.height*.52,220)
  const bend=(.025+step*.05)*bounds.width
  const x=x0+world.x*scale,y=y0+world.y*scale
  part.position.set(x+(tx-x)*t+side*arc*bend,y+(ty-y)*t+arc*(i-2)*scale*.84,world.z*scale+arc*scale*step)
  const scatter=burst*(1-t)
  part.position.x+=scatter*scale*(side*(.7+step)+Math.sin(idx*4)*.8)
  part.position.y+=scatter*scale*((i-2)*.52+Math.cos(idx*3)*.65)
  part.position.z+=scatter*scale*step
  parent.getWorldQuaternion(part.quaternion)
  part.rotateY(scatter*side*(1.1+step*2))
  part.rotateZ(scatter*Math.sin(idx*5)*1.4)
  part.rotateX((i%2?1:-1)*t*(2.1+step*4))
  part.rotateY(t*side*(2.85+step*3))
  part.rotateZ(t*(idx%2?1:-1)*(1.6+step*3))
  // Shrink the pieces before the next section comes into view.
  const size=scale*group.scale.x*(1-.3*scatter)*(1-.84*smooth(f*1.84))*(1-smooth((f-.79)/.21))
  part.scale.setScalar(Math.max(.00001,size));part.visible=size>.11
 }
}

// Lightweight software renderer for browsers without WebGL2. Use the same
// object transforms and camera as the shader renderer, with simpler lighting.
function vectorRenderer(){
 const ctx=canvas.getContext('2d')
 if(!ctx)throw Error('Canvas unavailable')
 let ratio=1
 const point=new Vector3()
 return {
  debug:{},setClearColor(){},setPixelRatio(value){ratio=value},
  setSize(w,h){canvas.width=Math.round(ratio*w);canvas.height=Math.round(ratio*h)},
  render(scene,camera){
   const w=canvas.width,h=canvas.height
   ctx.clearRect(0,0,w,h)
   scene.updateMatrixWorld();camera.updateMatrixWorld()
   const meshes=[]
   scene.traverseVisible(m=>{if(m.isMesh)meshes.push(m)})
   meshes.sort((a,b)=>a.matrixWorld.elements[14]-b.matrixWorld.elements[14])
   for(const m of meshes){
    const dir=m.matrixWorld.elements[10]>0?1:-1
    for(let z=-4;z<=4;z++){
     let top=Infinity,bottom=-Infinity
     ctx.beginPath()
     for(const v of m.userData.contour){
      point.set(v.x,v.y,z*dir*.085).applyMatrix4(m.matrixWorld).project(camera)
      const y=(1-point.y)*h/2
      top=Math.min(top,y);bottom=Math.max(bottom,y)
      ctx.lineTo((1+point.x)*w/2,y)
     }
     ctx.closePath()
     const glow=ctx.createLinearGradient(0,top,0,bottom)
     const palette=z===4?['#cabaff','#6066ef','#cffaff','#5543c4','#170f55','#918bff']:['#392888','#776aff','#261849']
     palette.forEach((color,j)=>glow.addColorStop(j/(palette.length-1),color))
     ctx.fillStyle=glow;ctx.fill()
     ctx.lineWidth=ratio*(z===4?1.6:1)
     ctx.strokeStyle=z===4?'#d3deff':'#6350c4';ctx.stroke()
    }
   }
  }
 }
}
function start(){
 const context=!navigator.connection?.saveData&&window.WebGL2RenderingContext&&canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
 const renderer=!context?vectorRenderer():new WebGLRenderer({canvas,context,alpha:true,antialias:true,powerPreference:'low-power'})
 renderer.setClearColor(0,0)
 const scene=new Scene(), cam=new OrthographicCamera(-6,6,4,-4,.1,50)
 cam.position.set(0,0,15)
 const group=new Group()
 scene.add(group)
 const chevron=[[-1.23,.22],[.67,1.72],[1.20,1.03],[-.18,0],[1.20,-1.03],[.67,-1.72],[-1.23,-.22]]
 const forms=[chevron,[[-1.38,-2.29],[-.43,-2.29],[1.38,2.29],[.43,2.29]],chevron.map(([x,y])=>[-x,y])]
 const time={value:0}, day={value:0}
 forms.forEach((points,k)=>{
   const shape=outline(points,k===1?.16:.19)
   const raw=new ExtrudeGeometry(shape,{depth:.54,bevelEnabled:true,bevelThickness:.155,bevelSize:.115,bevelSegments:8,curveSegments:9,steps:1})
   raw.deleteAttribute('normal');raw.deleteAttribute('uv')
   const geo=mergeVertices(raw,.0001)
   geo.translate(0,0,-.27);geo.computeVertexNormals();raw.dispose()
   geo.setAttribute("strokePosition",geo.attributes.position)
   const mat=new ShaderMaterial({vertexShader,fragmentShader,uniforms:{uTime:time,uDay:day,uIndex:{value:k}}})
   const mesh=new Mesh(geo,mat)
   mesh.userData.contour=shape.getPoints(5)
   mesh.position.x=(k-1)*3.03;mesh.rotation.y=(1-k)*.145
   group.add(mesh)
 })
 let pointer=new Vector2(),now=new Vector2(),isVisible=true,raf=0,last=0,failed=false
 const hero=document.getElementById('home')
 const art=mount.parentElement
 let drag=null,pull=0,burst=0
 function release(){
   drag=null;pull=0;art.classList.remove('grabbing');play()
 }
 art.addEventListener('pointerdown',e=>{
   if(stop()||!e.isPrimary||e.button!==0||e.target.closest('button'))return
   drag={id:e.pointerId,x:e.clientX,y:e.clientY}
   art.setPointerCapture(e.pointerId)
   art.classList.add('grabbing')
 })
 art.addEventListener('pointermove',e=>{
   if(drag?.id!==e.pointerId)return
   pull=saturate((Math.hypot(e.clientX-drag.x,e.clientY-drag.y)-4)/(mount.clientWidth*.3))
   play()
 })
 for(const event of ['pointerup','pointercancel','lostpointercapture']){
   art.addEventListener(event,e=>{if(e.pointerId===drag?.id)release()})
 }
 window.addEventListener('blur',release)
 const flightCam=new OrthographicCamera(-1,1,1,-1,1,5000)
 flightCam.position.z=2200
 let shards=null,mode='none',travel=0,refresh=true
 const disable=()=>{
  failed=true;mount.classList.remove('ready','breaking');canvas.hidden=true;cancelAnimationFrame(raf)
 }
 canvas.addEventListener('webglcontextlost',disable)
 renderer.debug.onShaderError=disable
 function resize(flying){
   const w=Math.max(1,flying?innerWidth:mount.clientWidth),h=flying?innerHeight:Math.round(w*2/3)
   const cap=flying?Math.min(1.3,Math.sqrt(1500000/(w*h))):Math.min(1.8,1250/w)
   renderer.setPixelRatio(Math.min(devicePixelRatio||1,cap))
   renderer.setSize(w,h,false)
   if(flying){
    flightCam.left=-w/2;flightCam.right=w/2;flightCam.top=h/2;flightCam.bottom=-h/2
    flightCam.updateProjectionMatrix()
   }
 }
 function setStage(next){
   if(next===mode&&!refresh)return
   refresh=false;mode=next
   const flying=next==='flight'
   const holder=flying?document.body:mount
   mount.classList.toggle('breaking',next!=='home')
   canvas.classList.toggle('crystalFlight',flying)
   canvas.hidden=next==='rest'
   if(canvas.parentElement!==holder)holder.append(canvas)
   if(next!=='rest')resize(flying)
 }
 function play(){
    if(!raf&&!failed&&!document.hidden&&!stop()&&(isVisible||travel<1||mode!=='rest'))raf=requestAnimationFrame(tick)
 }
 function tick(stamp){
   raf=0
   if(failed||document.hidden||stop())return
   if(travel>=1){setStage('rest');return}
   if(!isVisible&&travel===0){setStage('home');return}
   const dt=Math.min(.08,(stamp-last)/1000)
   if(dt<1/42){play();return}
   last=stamp
   now.lerp(pointer,1-Math.exp(-dt*5.8))
   const t=time.value+=dt
   day.value=page.classList.contains('light')?1:0
   group.rotation.set(-.17+.09*Math.sin(.58*t)+now.y*.35,-.23+.12*Math.sin(t*.64)+now.x*.54,.078+.027*Math.sin(t*.5)-now.x*.055)
   group.position.set(now.x*.12,.16+Math.sin(t*1.06)*.105+now.y*.085,0)
   group.children.forEach((m,k)=>{m.position.y=.064*Math.sin(t*1.23+k*2);m.rotation.x=.05*Math.sin(.7*t+k)})
   const entrance=1-smooth(t/1.05)
   group.rotation.y+=entrance*.85
   group.rotation.z-=entrance*.18
   group.scale.setScalar(1-.22*entrance)
   group.children.forEach((mesh,k)=>{mesh.position.x=(k-1)*(3.03-entrance*1.2)})
   burst+=(pull-burst)*(1-Math.exp(-dt*11))
   if(travel>.034||burst>.015){
     setStage('flight')
     if(!shards)shards=crystalSections(forms,group)
     const bounds=mount.getBoundingClientRect()
     const target={left:bounds.left+bounds.width*.07,right:bounds.right-bounds.width*.07,top:hero.getBoundingClientRect().bottom-30,height:120}
     placeSections(shards,group,bounds,target,travel,innerWidth,innerHeight,burst)
     renderer.render(shards.field,flightCam)
   }else{
     setStage('home')
     renderer.render(scene,cam)
   }
   if(!failed)mount.classList.add('ready')
   if(mode==='home'||drag||burst>.015)play()
 }
 function pointerMove(e){
   const r=mount.getBoundingClientRect()
   if(drag||travel<.035)play()
   pointer.set(Math.max(-1,Math.min(1,(e.clientX-r.left)/r.width*2-1)),Math.max(-1,Math.min(1,1-(e.clientY-r.top)/r.height*2)))
 }
 hero.addEventListener('pointermove',pointerMove,{passive:true})
 hero.addEventListener('pointerdown',pointerMove,{passive:true})
 const zero=()=>pointer.set(0,0)
 hero.addEventListener('pointerleave',zero);hero.addEventListener('pointercancel',zero)
 hero.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')zero()})
 const vis=new IntersectionObserver(entries=>{isVisible=entries[0].isIntersecting;play()})
 vis.observe(mount)
 const reset=()=>{refresh=true;play()}
 new ResizeObserver(reset).observe(mount)
 window.addEventListener('resize',reset)
 function update(){
   travel=window.portfolioTravel||0
   play()
 }
 window.addEventListener('portfolio-travel',update)
 document.addEventListener('visibilitychange',play)
 window.addEventListener('motionchanged',()=>{
   if(stop()){release();burst=0;setStage('rest');mount.classList.remove('ready','breaking')}
   else {refresh=true;update()}
 })
 update()
}
function boot(){
 if(stop()){window.addEventListener('motionchanged',boot,{once:true});return}
 if(!window.ResizeObserver||!window.IntersectionObserver)return
 try{start()}catch{mount.classList.remove('ready')}
}
if('requestIdleCallback' in window)requestIdleCallback(boot,{timeout:1000})
else setTimeout(boot,100)
