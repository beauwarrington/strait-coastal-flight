const landmarks=[
 ['North Haven',0,-1050],['Beacon Point',247,200],['East Inlet',779,-665],['Kestrel Pass',-3200,180],['The Needles',1650,1660],['Crescent Bay',-518,513],['High Sound',3450,-380]
]
const profiles=[[16.78,0,4,4,94,2330],[12.8,0,3,2,99,1840],[6.98,1,9,10,79,1570],[18.34,0,5,4,83,1260],[16.4,4,34,80,53,745],[23,0,2,0,99,2900],[15,1,10,15,89,1240],[14,5,23,37,54,1550],[0.25,0,2,0,100,4700]]
let photo=false,mapActive=false,reopen=false,destination=-1,selectedQuality='auto',book={miles:0,landings:0,visited:[]},nextStore=0
function saveBook(){
 try{localStorage.setItem('strait.journal',JSON.stringify(book))}catch{}
}
function refreshBook(){
 $('stats').textContent=book.miles.toFixed(1)+' NM   ·   '+book.landings+' landings'
 $('visits').innerHTML=landmarks.map(([name],i)=>'<div>'+name+'<span>'+(book.visited.includes(i)?'✓ VISITED':'—')+'</span></div>').join('')
}
function launchWeather(){
 const set=profiles[+$('mood').value]||profiles[0]
 ;[time,weather,wind,turb,visibility,cloudBase]=set
 environment()
}
function previewName(){
 $('airName').textContent=names[chosenPlane]
 $('airType').textContent=['High wing · Piston','Twin turbofan','Supersonic · Delta','Amphibious · Piston','Aerobatic · Smoke','Supersonic · Reheat',...specs.map(x=>x[1])][chosenPlane]+' · '+envelope[chosenPlane][5]
}
function previewCamera(){
 const portrait=innerWidth<=650&&cam.aspect<1
 const span=[11,15.5,14,12,9,13.8,15,11,14,16,15,17,19,11][chosenPlane]
 const p=plane.position
 cam.fov=portrait?58:44;cam.updateProjectionMatrix()
 let distance=span*(portrait?1.35/cam.aspect:Math.max(1.5,2.2/cam.aspect))
 if(careerMode)distance=Math.min(distance,23)
 let dir=V(-.8,careerMode?.205:.285,-.55).normalize()
 if(careerMode&&garageOpen){
  dir.copy(bayAngles[bayView]).normalize()
  distance=Math.min(distance,19.6/abs(dir.x),19.6/abs(dir.z),(9.2-p.y+hangarBay.position.y)/dir.y)
 }
 if(!careerMode&&U.day.value<.18)dir.set(-.574,-.105,-.812).normalize()
 cam.position.copy(p).addScaledVector(dir,distance);cam.lookAt(p);cam.updateMatrixWorld()
 plane.updateMatrixWorld(true)
 // Frame the actual wings and tail within the clear portion of each screen.
 const bounds=new T.Box3(),pt=V()
 fleetModels[chosenPlane].traverseVisible(m=>{
  if(!m.isMesh)return
  let pos=m.geometry.attributes.position
  for(let i=0;i<pos.count;i+=5)bounds.expandByPoint(pt.fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld).project(cam))
 })
 let size=bounds.getSize(V()),center=bounds.getCenter(V())
 let scale=Math.min((portrait?1.68:innerWidth<840?.79:.96)/size.x,(portrait?.38:1.15)/size.y)
 let projection=cam.projectionMatrix,mat=projection.elements
 mat[0]*=scale;mat[5]*=scale
 mat[8]=center.x*scale-(portrait?0:innerWidth<840?.539:.435)
 mat[9]=center.y*scale-(portrait?.571:.015)
 cam.projectionMatrixInverse.copy(projection).invert()
}
function toggleScenic(){
 if(atHome||finished||crash||mapActive)return
 if(photo){photo=false;document.body.classList.remove('scenic');if(reopen)pause(false);return}
 reopen=playing;pause(true);photo=true;document.body.classList.add('scenic')
}
function mapDelta(i){
 let [name,x,z]=landmarks[i],dx=x-plane.position.x,dz=z-plane.position.z
 return {name,dist:hypot(dx,dz),bearing:(Math.atan2(dx,-dz)/rad+360)%360}
}
function closeChart(){
 mapActive=false;panel.innerHTML=''
 if(reopen&&!atHome&&!finished&&!crash)pause(false)
}
function openChart(){
 if(atHome||mission||crash||photo||landed&&!spd)return
 if(mapActive){closeChart();return}
 reopen=playing;pause(true);mapActive=true
 openMenu('North Haven','<canvas id="chart" width="580" height="408"></canvas><div id="destinations"></div>')
 $('close').onclick=closeChart
 let c=$('chart').getContext('2d'),k=.062
 c.fillStyle='#10324c';c.fillRect(0,0,580,408)
 c.save();c.translate(290,204)
 c.drawImage(navTile,-5760*k,-5760*k,11520*k,11520*k)
 c.lineWidth=1;c.strokeStyle='#d9eff225'
 for(let i=-4;i<=4;i++){c.beginPath();c.moveTo(i*72,-204);c.lineTo(i*72,204);c.moveTo(-290,i*72);c.lineTo(290,i*72);c.stroke()}
 c.font='bold 16px monospace';c.textAlign='center';c.textBaseline='middle'
 landmarks.forEach(([name,x,z],i)=>{
  c.fillStyle=destination===i?'#ffbe59':'#e9f9f1';c.beginPath();c.arc(x*k,z*k,14,0,2*PI);c.fill()
  c.fillStyle='#03152a';c.fillText(i+1,x*k,z*k)
 })
 c.translate(clamp(plane.position.x*k,-279,279),clamp(plane.position.z*k,-190,190));c.rotate(heading)
 c.fillStyle='#ff9d3e';c.strokeStyle='#2b1c04';c.lineWidth=2;c.beginPath();c.moveTo(0,-16);c.lineTo(10,11);c.lineTo(0,6);c.lineTo(-10,11);c.closePath();c.fill();c.stroke();c.restore()
 c.fillStyle='white';c.fillText('↑ N',526,40)
 for(let i=0;i<landmarks.length;i++){
  let b=document.createElement('button'),{name,bearing,dist}=mapDelta(i)
  b.innerHTML=(i+1)+'　'+name+'<span>'+(destination===i?'Clear':tape(bearing)+'° · '+(dist/1852).toFixed(2)+' NM')+'</span>'
  b.onclick=()=>{destination=destination===i?-1:i;closeChart();navigation(0)}
  $('destinations').append(b)
 }
}
function navigation(dt){
 if(atHome||finished||crash){$('guideMark').textContent='';return}
 if(playing&&!landed&&!onRoll){
  book.miles+=dt*spd/1852
  if(t>nextStore){saveBook();nextStore=t+12}
  if(!mission)landmarks.forEach((l,i)=>{
   if(mapDelta(i).dist<260&&plane.position.y<1150&&!book.visited.includes(i)){
    book.visited.push(i);saveBook();message('Discovered · '+l[0])
   }
  })
 }
 if(destination<0||mission){$('guideMark').textContent='';return}
 let {name,dist,bearing}=mapDelta(destination),delta=Math.atan2(sin(bearing*rad-heading),cos(bearing*rad-heading))
 let label=name+' · '+(dist<260?'Overhead':(delta<-.07?'← ':delta>.07?'→ ':'↑ ')+tape(bearing)+'° · '+(dist/1852).toFixed(2)+' NM')
 if($('guideMark').textContent!==label)$('guideMark').textContent=label
}
function resetPanels(){
 cam.updateProjectionMatrix()
 photo=mapActive=reopen=false;nextStore=0
 document.body.classList.remove('scenic');$('guideMark').textContent=''
 saveBook()
}
function setupRelease(){
 try{
 let data=JSON.parse(localStorage.getItem('strait.journal')||'null')
 if(data&&Number.isFinite(data.miles)&&Number.isInteger(data.landings)&&Array.isArray(data.visited))book=data
 $('qualityMode').value=localStorage.getItem('strait.graphics')||'auto'
 }catch{}
 function qualityChange(){
  selectedQuality=$('qualityMode').value;quality=selectedQuality==='fine'?1.1:selectedQuality==='lite'?.49:.63
  try{localStorage.setItem('strait.graphics',selectedQuality)}catch{}
  resize();menuRendered=false
 }
 $('qualityMode').onchange=qualityChange;qualityChange()
 $('learn').onclick=()=>$('guide').showModal()
 $('dismiss').onclick=()=>$('guide').close()
 $('mood').onchange=()=>{launchWeather();menuRendered=false}
 for(let b of document.querySelectorAll('#modes button'))b.onclick=()=>{
  for(let other of document.querySelectorAll('#modes button')){
   other.setAttribute('aria-pressed',String(other===b));$(other.dataset.mode).hidden=other!==b
  }
  garageOpen=false;bayView=0;refreshBook();careerUI()
  if(b.dataset.mode==='credits'){refreshWallet();$('crResult').textContent=''}
 }
 for(let step of [-1,1])$(step<0?'prevPlane':'nextPlane').onclick=()=>{
  if(careerMode){$(step<0?'backJet':'upJet').click();return}let n=chosenPlane;do{n=(n+14+step)%14}while(!available(n))
  $('hangar').value=n;$('hangar').onchange()
 }
 $('mapKey').onclick=openChart;$('photoKey').onclick=toggleScenic
 let start=null
 surface.addEventListener('pointerdown',e=>{start=[e.clientX,e.clientY]})
 surface.addEventListener('pointerup',e=>{if(photo&&start&&hypot(start[0]-e.clientX,start[1]-e.clientY)<6)toggleScenic()})
 addEventListener('pagehide',saveBook)
 addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause(true)})
 for(let id of ['help','weather','craft'])$(id).addEventListener('click',()=>{if(mapActive){mapActive=false;panel.innerHTML=''}},true)
 previewName();launchWeather();refreshBook()
}
