// Dispatch, mission state and weather effects.
let mission=0,checkpoint=0,failedEngine=false,finished=false,sonic=false,atHome=true
const routes=[[0,162,240],[107,156,-380],[75,171,-1110]]
const gates=routes.map(([x,y,z])=>{
 let g=group(scene,x,y,z)
 for(let i=0;i<12;i++){
 let m=mesh(g,new T.TorusGeometry(80,1.5,6,14,.46),new T.MeshBasicMaterial({color:0xffcc65,transparent:true,opacity:.86}),0,0,0)
 m.rotation.z=i*PI/6}
 g.visible=false;return g
})
function selectAircraft(i){
 if(!available(i)&&!(mission>=6&&i===jobs[mission-6]?.[1])&&!(mission===5&&i===5))i=0
 chosenPlane=i;sonic=i===2||i===5||i===9;floats.visible=i===3;stunt.visible=i===4;fighter.visible=i===5
 document.body.classList.toggle('biplane',i===4)
 document.body.classList.toggle('delta',sonic);fast=i===1||sonic||i===6||i===11;sst.visible=i===2;jet.visible=i===1;cessna.visible=i===0;fleetModels.forEach((m,j)=>m.visible=i===j)
}
function dispatch(n,resumeFinal=false){
 wildReset(n);resetPanels();crossedMach=false;mission=n;checkpoint=0;failedEngine=finished=false
 atHome=false;document.body.classList.remove('home')
 document.body.classList.toggle('mission',!!n)
 document.body.classList.remove('complete')
 gates.forEach((g,i)=>g.visible=n===1&&i===0)
 selectAircraft(n>=6?jobs[n-6][1]:n===5?5:n===3?1:n?0:+$('hangar').value)
 time=n===3?17.85:n===2?17.25:16.75
 weather=n===3?4:0;wind=n===3?32:n?0:6;turb=n===3?74:5;visibility=n===3?52:85;cloudBase=n===3?780:1150
 reset();bank=0;environment();resetStorm()
 if(sonic){plane.position.set(0,2700,700);heading=PI/2;spd=275;throttle=thrust=1}
 if(!n){launchWeather();spawnFlight();if($('startAt').value==='final')environment()}
 if(n===5)startKestrel(midnight||resumeFinal)
 if(n===4){plane.position.set(-17,61,615);heading=.045;spd=36;pitch=.016;gamma=-.047;throttle=thrust=.46;flapStep=1;flaps=10;turb=0}
 if(n===2){plane.position.set(-46,84,530);spd=45;throttle=thrust=.4}
 if(n===3){plane.position.set(0,82,860);spd=73;heading=-.23;flapStep=2;flaps=20;throttle=thrust=.53;pitch=.002}
 wildStart();power.value=throttle*100;hud();objective()
 readyAudio();pause(false);ding()
 if(n>=6||midnight||!n&&chosenPlane>=6){message(briefing());return}
 if(n===2)message('Align with runway 36 · Glide without power')
 if(n===3)message('Hold the centerline · Gusting crosswind')
 if(n===4)message('Manual landing · Aim for 70 kt and flare gently')
 if(!n&&cold){message("Cold start · I or tap Start engine");return}
 if(!n&&startInfo())message(startInfo())
 else if(n===5)message(resumeFinal?'Final · Center the jet and lower hook':'Bank through five gates · Hold 540 ft · H for hook')
 else if(sonic)message(names[chosenPlane]+' · Reheat · Hold level to accelerate')
 if(chosenPlane===4&&!onRoll)message('Smoke · X or tap Smoke   /   Hold bank to roll')
 if(chosenPlane===3&&!onRoll)message('Alight on open water · 45–82 kt, level wings')
}
function homeScreen(){
 wildReset(0);resetPanels();pause(true);mission=0;atHome=true;finished=failedEngine=false
 document.body.className='home';gates.forEach(g=>g.visible=false)
 selectAircraft(+$('hangar').value);startChoices();time=17.2;weather=0;wind=6;turb=5;visibility=85;cloudBase=1150;reset();if(sonic)spd=275;environment();resetStorm()
 $('task').textContent='';$('mach').textContent='';previewName();refreshBook();if(careerMode)careerUI();launchWeather();menuRendered=false
}
function objective(){
 if(atHome)return
 if(mission===5){$('mach').textContent='';$('task').textContent=carrierInfo();return}
 $('mach').textContent=sonic?'M '+mach().toFixed(2)+(thrust>.9?'  ·  REHEAT':''):''
 if(mission>=6){wildObjective();return}
 if(!mission||finished||mission===5)return
 let p=plane.position
 $('task').textContent=mission===1?'SURVEY   '+(checkpoint+1)+'/3   ·   '+Math.round(p.distanceTo(gates[checkpoint].position))+' m   ·   '+Math.round(routes[checkpoint][1]*3.281)+' ft':
 (failedEngine?(mission===2?'ENGINE OUT':'LEFT ENGINE OUT'):'RWY 36')+'   ·   '+Math.max(0,Math.round(p.z+330))+' m   ·   '+Math.round(abs(p.x))+' m '+(p.x>0?'RIGHT':'LEFT')
}
function finishMission(win,reason){
 if(finished)return;reason+=payout(win);if(win&&mission>=1&&mission<=3)reason+=award(mission)

 finished=true;pause(true);if(crash)document.body.classList.add('crashReplay');gates.forEach(g=>g.visible=false)
 $('verdict').textContent=mission===4?(win?'Landing score':'Attempt ended'):win?'Mission complete':'Mission failed'
 $('debrief').textContent=reason;document.body.classList.add('complete')
 if(win)ding()
}
function missionStep(){
 if(!mission||finished||mission===5||landed&&spd>.1)return
 let p=plane.position
 if(crash){finishMission(false,waterHit?'Water impact':'Aircraft impact');return}
 if(mission>=6){wildCheck();return}
 if(mission===4){
 if(landed){if(runwayEnd===36)landingScore();else finishMission(false,'Use runway 36 for a scored landing')}
 else if(p.z< -1780||t>110)finishMission(false,'Approach missed · Return to runway 36')
 return
 }
 if(mission===1){
 let gate=gates[checkpoint]
 if(p.z<=gate.position.z){
 if(hypot(p.x-gate.position.x,p.y-gate.position.y)>80){finishMission(false,'Missed survey gate '+(checkpoint+1));return}
 gate.visible=false;checkpoint++;ding()
 if(checkpoint===3){finishMission(true,'All three survey gates logged in '+t.toFixed(1)+' seconds.');return}
 gates[checkpoint].visible=true}
 }else{
 if(!failedEngine&&t>=3){failedEngine=true;message(mission===2?'Engine failure · Glide to runway 36':'Left engine failure · Correct with rudder');tone(550,360,.39,.09)}
 if(landed)finishMission(runwayEnd===36,'Touchdown on runway '+runwayEnd+' at '+Math.round(landingData.knots)+' kt')
 }
}
function mach(){return spd/Math.sqrt(401.87*Math.max(216.65,288.15-.0065*plane.position.y))}
const sst=group(plane),ivory=new T.MeshPhongMaterial({color:0xf7f6ef,specular:0x999999,shininess:98}),visor=group(sst,0,0,-4.65)
sst.visible=false
// Ogival delta in model units. Chord, thickness and sweep vary across the span.
loft(sst,[[-4.66,.328,.32,0],[-3.6,.36,.37,0],[2.8,.36,.37,0],[4.6,.29,.31,.05],[6.6,.12,.115,.19],[7.1,.01,.02,.235]],ivory)
loft(visor,[[-7.18,.008,.008,-.21],[-6.5,.113,.109,-.18],[-5.32,.258,.23,-.09],[-4.64,.328,.32,0]].map(([z,...v])=>[z+4.65,...v]),ivory)
oval(sst,glass,0,.189,-4.47,.313,.134,.49)
fin(sst,ivory,[[2.4,.32],[4.93,2.6],[5.6,2.6],[5.88,.2]],.12)
fin(sst,0x193b66,[[3.28,1.06],[4.97,2.56],[5.55,2.56],[5.71,1.06]],.133)
fin(sst,0xbb1926,[[3.32,1.06],[5.58,2.3],[5.59,2.04],[3.69,1.06]],.15)
const burners=[],deltaTabs=[],sstGear=group(sst)
for(let side of [-1,1]){
 let shape=new T.Shape()
 shape.moveTo(.18,-3.24);shape.bezierCurveTo(.76,-1.33,.96,.38,2.28,1.24);shape.quadraticCurveTo(2.94,1.73,3.03,2.4);shape.lineTo(2.94,3.38);shape.lineTo(.18,4.13);shape.closePath()
 let foil=mesh(sst,new T.ExtrudeGeometry(shape,{depth:.062,bevelThickness:.035,bevelSize:.033,bevelSegments:3}),ivory,0,-.1,0)
 foil.rotation.x=PI/2;foil.scale.x=side
 let tab=group(sst,side*2.27,-.13,3.56);tab.rotation.y=side*.258;box(tab,ivory,0,0,.13,1.29,.065,.29);deltaTabs.push(tab)
 rod(sst,navy,V(.36*side,.045,-3.78),V(.36*side,.045,2.91),.024)
 for(let i=0;i<35;i++)oval(sst,glass,.35*side,.099,-3.55+i*.176,.018,.048,.029)
 decal(sst,'CONCORDE','#19304c',.347*side,.19,-2.39,1.52,.18,side)
 for(let x of [.99,1.43]){
 box(sst,alloy,x*side,-.365,2.6,.43,.45,2.74)
 box(sst,black,x*side,-.36,1.22,.39,.39,.045)
 cyl(sst,black,x*side,-.35,4.01,.22,.195,.51,32).rotation.x=PI/2
 mesh(sst,new T.TorusGeometry(.197,.019,8,32),alloy,x*side,-.35,4.264)
 burners.push(oval(sst,new T.MeshBasicMaterial({color:0xff8434,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),x*side,-.35,4.33,.167,.167,.45))}
 for(let [x,z] of [[.87,1.93],[.07,-3.72]]){
 rod(sstGear,alloy,V(x*side,-.18,z),V(x*side,-1.7,z),.051)
 cyl(sstGear,black,x*side,-1.73,z,.18,.18,.18).rotation.z=PI/2}
}
const shock=mesh(sst,new T.ConeGeometry(4,6,48,1,true),new T.MeshBasicMaterial({color:0xe9faff,transparent:true,depthWrite:false,side:T.DoubleSide}),0,0,1)
shock.rotation.x=-PI/2
function supersonic(){
 if(!sonic)return
 let m=mach();sonicTransition(m)
 visor.rotation.x=-.215*clamp((120-spd)/44)
 shock.material.opacity=.22*exp(-(((m-1)/.034)**2))
 burners.forEach((b,i)=>{b.material.opacity=clamp((thrust-.88)*8)*(.67+.15*sin(61*t+i));b.scale.z=.45+.18*sin(t*42+i)})
 deltaTabs.forEach((tab,i)=>tab.rotation.x=-elevator*.32+(i?1:-1)*aileron*.29)
}
// Forked strokes and delayed, filtered thunder.
const bolt=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xe5efff,transparent:true,fog:false}))
bolt.visible=false;scene.add(bolt)
let nextBolt=2,lastBolt=-10,thunderAt=Infinity,windNow=0,rumbling=0
function resetStorm(){bolt.visible=false;nextBolt=2;lastBolt=-10;thunderAt=Infinity;rumbling=0;U.flashSky.value=0}
function atmosphereStep(){
 if(weather!==4){windNow=wind;return}
 windNow=wind+9*sin(t*.87)+6*sin(t*2.3)+4*cos(t*4.7)
 U.windSpeed.value=windNow
 if(t>=nextBolt){
 let angle=heading+(Math.random()-.5)*1.55,range=520+Math.random()*980
 let x=plane.position.x+sin(angle)*range,z=plane.position.z-cos(angle)*range
 let lines=[],pt=V(x,cloudBase*.305+215,z)
 for(let i=0;i<34;i++){
 let end=pt.clone().add(V(Math.random()*47-23,-(cloudBase*.305+240)/34,Math.random()*39-20))
 lines.push(...pt.toArray(),...end.toArray())
 if(i%7===1){let branch=pt
 for(let j=0;j<7;j++){let q=branch.clone().add(V(19*Math.sign(sin(i))+Math.random()*18-9,-Math.random()*22,14));lines.push(...branch.toArray(),...q.toArray());branch=q}}
 pt=end}
 bolt.geometry.dispose();bolt.geometry=new T.BufferGeometry();bolt.geometry.setAttribute('position',new T.Float32BufferAttribute(lines,3))
 lastBolt=t;nextBolt=t+6+Math.random()*7;thunderAt=t+range/343;U.boltDir.value.set(sin(angle),.13,-cos(angle)).normalize()
 }
 let age=t-lastBolt,k=exp(-age*6)*(.68+.32*cos(age*31))
 bolt.visible=age<.68;bolt.material.opacity=clamp(k*3)
 U.flashSky.value=k;light.intensity=.25+3*k;hemi.intensity=.62+1.5*k
 if(t>=thunderAt){rumbling=1;thunderAt=Infinity}
}
function setupDispatch(){bindGround();
 $('sortie5').onclick=()=>{midnight=false;dispatch(5)}
 $('hookBtn').onclick=switchHook
 $('assist').onclick=()=>{if(caught)return;director=!director;$('assist').textContent=director?'Glide assist on':'Manual glide';$('assist').classList.toggle('selected',director);clack()}
 pilotUI();$('scoreRun').onclick=()=>dispatch(4)
 $('smoke').onclick=()=>showSmoke(!smoking)

 $('hangar').onchange=()=>{selectAircraft(+$('hangar').value);startChoices();gearFrame();previewName();spd=sonic?275:fast?119:54}

 $('homeBtn').onclick=homeScreen;$('returnBase').onclick=homeScreen
 $('retry').onclick=()=>dispatch(mission,mission===5&&approachSaved)
 $('free').onclick=()=>dispatch(0)
 for(let n=1;n<=3;n++)$('sortie'+n).onclick=()=>dispatch(n)
 homeScreen()
}
let crossedMach=false
function sonicTransition(m){
 if(m<.93)crossedMach=false
 if(m<1||crossedMach)return
 crossedMach=true
 message('Mach 1 · Supersonic')
 if(view!==1&&activeAudio()){
  tone(101,26,.41,.22);tone(68,25,.64,.19,.14)
 }
}
