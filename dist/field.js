// Ground operations. Speeds and distances are in SI units.
const vRotate=[30,62,85,32,28,72],vFinal=[35,65,83,34,31,73]
let onRoll=false,waterStart=false,climbTime=-20,rollSign=1,rotateCall=false
let gearPos=0,gearCmd=false,gearAuto=true,gearWarn=false,brakeHeld=false
let settleSpeed=0,sideSpeed=0,bounceHeight=0,bounceSpeed=0,belly=false,rough=false
const retractable=()=>fast||[3,7,10].includes(chosenPlane)
const clearance=()=>chosenPlane===3?1.81+.28*gearPos:fast?1.92:chosenPlane===4?1.72:1.68
const beachGear=group(floats)
for(let s of [-1,1])for(let z of [-1.75,.48]){
 rod(beachGear,alloy,V(s*1.31,-1.43,z),V(s*1.43,-1.89,z),.045)
 oval(beachGear,black,s*1.43,-1.89,z,.079,.2,.2)
}
let legs=[]
for(let root of [gear,sstGear,fighterGear,beachGear]){
 const parts=root.children.slice()
 for(let i=0;i<parts.length;i+=2){
  let tire=parts[i+1],{x,z}=tire.position,anchor=root===beachGear?-1.43:root===sstGear?-.18:-.39
  let joint=group(root,x,anchor,z)
  for(let obj of [parts[i],tire]){obj.position.sub(joint.position);joint.add(obj)}
  let r=root===gear?.15:.094
  cyl(joint,alloy,0,tire.position.y,0,r,r,root===gear?.37:.26,18).rotation.z=PI/2
  legs.push({root,joint,x,z})
 }
}
function gearFrame(){
 let active=chosenPlane===3?beachGear:chosenPlane===5?fighterGear:chosenPlane===2?sstGear:gear
 for(let {root,joint,x,z} of legs){
  root.visible=root===active&&gearPos>.01
  if(!root.visible)continue
  let a=(1-gearPos)*1.51
  joint.rotation.x=z<0||root===beachGear?-a:0
  joint.rotation.z=z>=0&&root!==beachGear?-Math.sign(x)*a:0
 }
 let btn=$('undercarriage')
 btn.hidden=!retractable()
 let state=gearPos===1?'DOWN':gearPos===0?'UP':gearCmd?'EXTENDING':'RETRACTING'
 if(btn.textContent!=='Gear '+state)btn.textContent='Gear '+state
 btn.classList.toggle('locked',gearPos===1)
 $('launch').hidden=!onRoll
 if(onRoll){
  let label=throttle<.98?'Takeoff power':rotateCall?'Pull back ↓':'VR '+Math.round(vRotate[chosenPlane]*1.944)+' kt'
  if($('launch').textContent!==label)$('launch').textContent=label
 }
 $('brakes').hidden=!(onRoll||landed||caught)||waterStart||splashdown||!!caught
}
function gearSet(down){
 if(gearCmd===down)return
 gearCmd=down;gearWarn=false;clack();tone(145,74,.65,.073,.07,'triangle')
}
function toggleGear(){
 if(!retractable()||crash||finished)return
 if(onRoll||landed||caught||contactAge>=0){message('Gear locked on the ground');return}
 if(gearCmd&&plane.position.y-Math.max(0,height(plane.position.x,plane.position.z))<3){message('Gear locked near ground');return}
 if(mission===13){message("Hydraulic failure · Use AUX in Systems");return}
 if(!gearCmd&&spd>(fast?143:65)){message('Slow below '+(fast?278:126)+' kt for gear');return}
 gearAuto=false;gearSet(!gearCmd);gearFrame()
}
function gearStep(dt){
 if(!retractable())return
 let p=plane.position,agl=p.y-Math.max(0,height(p.x,p.z))
 if(gearAuto){
  if(mission===5)gearSet(finalLeg&&navGuide().d<1850)
  else if(agl>245||spd>(fast?126:60)||vertical>1.2&&agl>14)gearSet(false)
  else if(agl<185&&spd<(fast?111:52)&&vertical<-.15&&(![3,10].includes(chosenPlane)||abs(p.x)<105&&abs(p.z+1050)<1620))gearSet(true)
 }
 if(gearPos!==+gearCmd){
  gearPos=clamp(gearPos+(gearCmd?1:-1)*dt/(sonic?3.5:2.8))
  if(gearPos===+gearCmd){tone(225,46,.19,.128);clack()}
 }
 if(!gearCmd&&!gearWarn&&vertical<-.7&&((mission===5&&finalLeg&&navGuide().d<670)||(mission!==5&&agl<42&&abs(p.x)<72&&abs(p.z+1050)<1460))){
  gearWarn=true;cueText('GEAR UP  ·  G TO EXTEND',2100);tone(430,430,.26,.095)
 }
}
function fieldReset(){
 onRoll=waterStart=rotateCall=gearWarn=brakeHeld=rough=belly=false
 climbTime=-20;gearAuto=true;gearCmd=mission===3;gearPos=+gearCmd
 settleSpeed=sideSpeed=bounceHeight=bounceSpeed=0
 gearFrame()
}
function spawnFlight(){
 let start=$('startAt').value,p=plane.position
 if(start==='water'&&![3,10].includes(chosenPlane))start='36'
 if(start==='36'||start==='18'||start==='water'){
  waterStart=start==='water';onRoll=true;rollSign=start==='18'?-1:1
  gearCmd=retractable()&&!waterStart;gearPos=+gearCmd
  p.set(0,waterStart?1.59:deck+clearance(),waterStart?1270:-1050+rollSign*683)
  heading=rollSign>0?0:PI;bank=look=throttle=thrust=spd=radioFeet=0
  flapStep=sonic?0:1;flaps=flapStep*10
  gearFrame();return
 }
 if(start==='final'){
  setFinal();return
 }
 if(start==='isles'){p.set(2650,sonic?980:710,3520);heading=-.31}
 if(start==='ridge'){p.set(-3200,sonic?945:732,4180);heading=.15}
 if(start==='high'){p.set(0,sonic?5500:1620,1100);heading=1.15}
 if(chosenPlane===5){spd=294;throttle=thrust=1}
}
function setFinal(){
 plane.position.set(0,62,650);bank=look=0;wind=windNow=turb=0
 heading=0;gearCmd=retractable();gearPos=+gearCmd;spd=vFinal[chosenPlane];pitch=.037;gamma=-.047
 throttle=thrust=chosenPlane===5?.096:sonic?.26:fast?.56:.48;flapStep=sonic?0:2;flaps=flapStep*10
 power.value=throttle*100;gearFrame()
}
function startInfo(){
 if(onRoll)return 'Takeoff power · Pull back at '+Math.round(vRotate[chosenPlane]*1.944)+' kt'
 if($('startAt').value==='final')return 'RWY 36 · Hold '+Math.round(vFinal[chosenPlane]*1.944)+' kt · Ease back to flare'
 return ''
}
function groundRun(dt,up,steer){
 let p=plane.position,vr=vRotate[chosenPlane],brake=brakeHeld||keys.KeyB
 thrust=mix(thrust,throttle,1-exp(-dt*(responses[chosenPlane][3]*1.48)))
 let ratio=spd/vr,drive=envelope[chosenPlane][4]*engineGain()*powerFactor()/weightFactor(chosenPlane)
 let bearing=.195+.075*clamp(ratio)+.038*abs(steer)
 let resistance=waterStart?.36+.64*sin(PI*clamp(ratio))**2:bearing
 let grip=weather===5?.57:weather>=3?.77:1
 spd=Math.max(0,spd+dt*(drive*thrust-resistance-.37*ratio*ratio-(brake?14*grip:0)))
 let steerMax=.26/(1+ratio*4)
 yawRate=mix(yawRate,steer*steerMax*clamp(spd/4)*grip,1-exp(-dt*4))
 heading+=yawRate*dt
 p.x+=sin(heading)*spd*dt;p.z-=cos(heading)*spd*dt
 p.y=waterStart?1.59+.13*clamp(ratio)+.045*sin(5*t):deck+clearance()+.009*sin(p.z*2)*clamp(ratio)
 elevator=mix(elevator,up,1-exp(-dt*5))
 pitch=mix(pitch,clamp(elevator,0,1)*.162*clamp((ratio-.59)*2.7),1-exp(-dt*3))
 if(!rotateCall&&ratio>=1){rotateCall=true;cueText('ROTATE  ·  PULL BACK',2500);ding()}
 if(ratio>=1&&pitch>.064){
  onRoll=false;climbTime=t;vertical=Math.max(2.1,spd*.062);gamma=Math.asin(vertical/spd)
  pitch=Math.max(.127,pitch);p.y+=.25;yawRate=0
  cueText(feel==='sport'?'CLIMB · TURN AWAY FROM RIDGES':'POSITIVE CLIMB',2400);gearFrame();return
 }
 if(waterStart?height(p.x,p.z)>-.4:abs(p.x)>29||abs(p.z+1050)>730){
  explode();$('note').innerText='Takeoff aborted · Rotate at '+Math.round(vr*1.944)+' kt'
 }
}
function bindGround(){
$('undercarriage').onclick=toggleGear
$('launch').onclick=()=>{throttle=1;power.value=100;clack()}
$('brakes').onpointerdown=e=>{$('brakes').setPointerCapture(e.pointerId);brakeHeld=true}
$('brakes').onlostpointercapture=()=>brakeHeld=false
}
function startChoices(){
 let water=$('waterOption');water.disabled=water.hidden=![3,10].includes(chosenPlane)
 if(water.hidden&&$('startAt').value==='water')$('startAt').value='36'
}
