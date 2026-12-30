// Angular rates in rad/s. Control authority and lift vary with dynamic pressure.
const responses=[
 // roll rate, pitch rate, response, power spool, load limit
 [1.14,.39,5.1,2.5,3.8],[1.03,.34,3.8,.81,3.1],[.78,.255,3.1,.72,2.5],
 [.94,.32,4.3,2.4,3.4],[4.35,.91,8,3.7,6],[3.46,.88,7.1,1.54,8.4],
 [1.74,.53,5.1,1.2,5.2],[2.01,.64,6.4,2.1,5.8],[.72,.34,3,1.1,2.5],
 [.69,.24,2.8,.7,2.7],[.82,.35,3.8,1.75,3],[.56,.21,2.45,.54,2.5],
 [.89,.33,4.7,1,3],[1.28,.43,5.6,2.6,3.9]
]
let feel='sport',cameraYaw=0,cameraBank=0,cameraPitch=0,cameraPrimed=false,lastBuffet=-20
function selectFeel(){
 let el=$('handling')
 try{let v=localStorage.getItem('strait.feel');if(['sport','manual','classic'].includes(v))feel=v}catch{}
 el.value=feel
 el.onchange=()=>{feel=el.value;try{localStorage.setItem('strait.feel',feel)}catch{}}
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 const camShadow=light.shadow.camera
 Object.assign(camShadow,{near:1,far:82,left:-12,right:12,top:12,bottom:-12});camShadow.updateProjectionMatrix()
 light.shadow.mapSize.set(1024,1024);light.shadow.bias=-.00016;light.shadow.normalBias=.016
 scene.add(light.target)
 plane.traverse(o=>{if(o.isMesh&&o.material.isMeshPhongMaterial&&!o.material.transparent)o.castShadow=o.receiveShadow=true})
}
function dynamicFlight(){
 return feel!=='classic'&&[0,1,4,7,12,16].includes(mission)
}
function curveStick(v){
 let x=clamp((abs(v)-.043)/.957)
 return Math.sign(v)*x*(.48+.52*x*x)
}
function spring(v,target,s,dt){return mix(v,target,1-exp(-dt*s))}
function wingDynamics(dt,roll,up,yaw,cruise){
 let p=plane.position,i=chosenPlane,manual=feel==='manual'
 let [maxRoll,maxPitch,response,spool,maxG]=responses[i]
 const ease=(v,x,k)=>spring(v,x,k,dt)
 let density=airRatio(p.y),q=density*(spd/cruise)**2
 let agl=p.y-Math.max(0,height(p.x,p.z))-clearance(),ref=vFinal[i]
 let onFinal=abs(p.x)<126&&abs(p.z+1050)<2250&&abs(sin(heading))<.42&&spd<ref*1.52&&t-climbTime>12
 let aid=onFinal&&!manual&&(mission||throttle<.8)?clamp((100-agl)/31):0
 let f=flaps/30
 while(flapStep&&spd*1.944>(fast?[0,190,160,145]:[0,110,85,85])[flapStep]+6){flapStep--;message('Flap protection · Retracting')}
 flaps+=clamp(10*flapStep-flaps,-dt*7,dt*7)
 thrust=ease(thrust,powerOn&&!cold&&fuel?throttle:0,spool*aeroData[i][7]*(throttle<thrust?1.19:1))
 let pressure=clamp(sqrt(q)*1.28,.27,1.1)
 let gust=.00031*turb*(.62*sin(3.1*t)+.43*cos(5.3*t)+.21*sin(12.6*t))*clamp(agl/20)
 let alpha=clamp(pitch-gamma+gust,-.81,.81)
 aoa=alpha/rad
 let {critical,loss,neutral:trimAoA,lift,turnDrag,wave}=aeroForces(dt,alpha,f,agl)
 let control=pressure*(1-.55*loss)/Math.sqrt(weightFactor(i))
 aileron=ease(aileron,roll,8.3);rudder=ease(rudder,yaw,5.6);elevator=ease(elevator,up,7.3)
 let adverse=(fast?.021:.046)*aileron*(1+.37*f)
 slip=ease(slip,(rudder*.169-adverse+(manual?0:.013*sin(bank)))*pressure,manual?2.43:3.15)
 let autoLevel=manual||i===4?0:(.27+aid*.58)*sin(bank)*(1-abs(aileron))
 let rate=aileron*maxRoll*control+slip*.98-autoLevel+gust*2.1+loss*.34*sin(4*t)
 rollRate=ease(rollRate,rate,response)
 bank+=rollRate*dt
 if(i===4||i===5||i===7)bank=Math.atan2(sin(bank),cos(bank))
 else{
  let maxBank=manual?1.48:mission===16?1.11:1.26
  bank=clamp(bank,-maxBank,maxBank)
 }
 loadG=clamp(lift,-2.4,maxG)
 let net=excessPower(f,loss,turnDrag,wave)
 let turnCost=clamp(1-cos(bank))
 // In the low-level training course the director offloads sustained back pressure.
 if(mission===16&&!manual){
  let backPressure=(cos(gamma)+clamp((158-p.y)*.004-vertical*.054,-.54,.54)+elevator*.92)/Math.max(.4,cos(bank))
  loadG=clamp(mix(loadG,backPressure,.9),-1.5,maxG)
 }
 let pathRate=9.81*(loadG*cos(bank)-cos(gamma))/Math.max(11,spd)
 // Neutral manual stick leaves the nose where it was set. Sport trims toward a sustainable path.
 
 let trimPower=mission===12?.446:.68
 let stallMoment=loss*.79+clamp((ref*.7-spd)/(ref*.27))*.44
 let desiredRate=elevator*maxPitch*control*(1-.29*f)+gust*1.3+.014*trimDeg
 if(manual){
  // Static pitch stability with a trim reference. Small corrections persist after stick release.
  let neutral=clamp(trimAoA+.11*(speedModel()?Math.min(0,thrust-trimPower):thrust-trimPower)-.032*f,-.12,.17)
  desiredRate+=.162*(neutral-pitch)-.011*trimDeg-.041*pitchRate
 }else desiredRate+=.036*(speedModel()?Math.min(0,thrust-trimPower):thrust-trimPower)-.031*flapStep*.25-.026*turnCost
 if(!manual){
  let balance=trimAoA+.147*(speedModel()?Math.min(0,thrust-trimPower):thrust-trimPower)+.015*trimDeg+.038*clamp(turnCost*3.6)-.023*f
  if(t-climbTime<7)balance=Math.max(balance,.126)
  if(!mission&&climbTime>=0&&thrust>.79){
   // Keep a positive departure path in Sport until the pilot takes over.
   const departure=clamp((t-climbTime-2)/4)*clamp((76-(t-climbTime))/9)*clamp((thrust-.79)/.18)
   const slope=[.102,.187,.252,.102,.166,.28,.202,.193,0,.23,.154,.254,0,.135][i]
   let margin=clamp((spd/vRotate[i]-1)/.33)
   balance+=departure*clamp(trimAoA+slope*(.46+.54*margin)-balance,-.12,.36)
  }
  desiredRate+=clamp(balance-pitch,-.46,.46)*.79*(1-abs(elevator)*.76)
 }
 let rig=i===5?.096:sonic?.26:fast?.56:.48
 let flare=clamp(1-agl/(fast?9:5.4))
 let glide=-.049+.109*(thrust-rig)+.139*elevator+.044*(spd/ref-1)-.116*bank*bank
 let aim=trimAoA+glide+.054*flare
 desiredRate=mix(desiredRate,clamp((aim-pitch)*2.8,-.31,.31),aid)
 if(t-climbTime<4&&up>=0)desiredRate=(Math.max(.136,trimAoA+.06)+.049*up-pitch)*3
 desiredRate-=Math.sign(alpha||1)*stallMoment
 pitchRate=ease(pitchRate,desiredRate,response*.85)
 pitch=clamp(pitch+dt*pitchRate,-1.24,1.24)
 gamma=clamp(gamma+dt*pathRate,-1.38,1.38)
 spd=advanceSpeed(dt,net)
 if(aid>0&&abs(bank)<.48&&spd>ref*.66){
  let target=mix(glide,glide*.54+.008,flare)
  gamma=ease(gamma-dt*pathRate*.91*aid,target,aid*1.72)
  spd=ease(spd-dt*net*.8*aid,ref*(1+.53*(thrust-rig)-.139*elevator),aid*.45)
 }
 yawRate=ease(yawRate,.73*slip-.024*aileron*pressure,4.2)
 heading+=dt*(9.81*loadG*sin(bank)/Math.max(13,spd*cos(gamma))+yawRate)
 vertical=spd*sin(gamma)
 if(!stalled&&alpha>critical){stalled=true;message('STALL · Ease forward and add power')}
 if(alpha<critical-.049&&loss<.15)stalled=false
 if(stalled&&t-lastBuffet>.93){tone(480,442,.27,.046);lastBuffet=t}
}
function flightLens(dt){
 light.castShadow=selectedQuality!=='lite'&&plane.visible&&!crash&&U.day.value>.03
 light.target.position.copy(plane.position);light.position.copy(plane.position).addScaledVector(U.sun.value,40)
 if(atHome||view===1||crash||replaying||photo||drag||!playing||abs(look)>.08){cameraPrimed=false;return}
 let targetYaw=heading+look+slip*.35
 if(!cameraPrimed){cameraPrimed=true;cameraYaw=targetYaw;cameraPitch=pitch;cameraBank=bank}
 cameraYaw+=Math.atan2(sin(targetYaw-cameraYaw),cos(targetYaw-cameraYaw))*(1-exp(-dt*6.6))
 cameraPitch=spring(cameraPitch,.64*pitch+.36*gamma,5.1,dt)
 cameraBank+=Math.atan2(sin(bank-cameraBank),cos(bank-cameraBank))*(1-exp(-dt*5.3))
 let rush=clamp((spd-48)/235),wide=view===2
 let dist=(sonic?22.6:fast?21:16.9)*(wide?2.1:1)*Math.max(1,1.39/cam.aspect)*(1-.104*rush+.027*shove)
 let el=.246+tilt-cameraPitch*.82-.046*rush
 let buffet=(stalled?.008:.00001*turb)*sin(38*t)
 let offset=V(-sin(cameraYaw)*cos(el),sin(el)+buffet,cos(cameraYaw)*cos(el)).multiplyScalar(dist)
 cam.position.copy(plane.position).add(offset)
 let floorY=Math.max(0,height(cam.position.x,cam.position.z))+1.45
 cam.position.y=Math.max(floorY,cam.position.y)
 let sight=Math.atan2(cam.position.y-plane.position.y,Math.max(1,dist*cos(el)))
 cam.rotation.set(-sight+.142,-cameraYaw,-sin(cameraBank)*(wide?.12:.29)+buffet,'YXZ')
}
