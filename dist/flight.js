const $=s=>document.getElementById(s),icon=p=>'<svg viewBox="0 0 24 24">'+p+'</svg>',path=d=>icon('<path d="'+d+'"/>')
const sunIcon=icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>')
$('viewBtn').innerHTML=icon('<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/>')
$('help').innerHTML=icon('<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.6 2.6 0 1 1 4 2.2Q12 12 12 14m0 3v.1"/>')
const panel=$('panel'),fly=$('fly'),power=$('power'),stick=$('stick')
let cloudBase=1150,playing=false,fast=false,crash=false,time=16.75,weather=0,wind=6,turb=5,visibility=85,heading=0,pitch=0,bank=0,spd=0,throttle=.68,vertical=0,t=0,view=0,keys={},sx=0,sy=0,look=.035,tilt=0,drag=null,audio,volume=54,engine,muted=false,notifyTimer
const names=['Cessna 172','Charter Jet','Concorde','Floatplane','Stunt Biplane','Fighter Jet'],conditions=['Clear','Cloudy','Fog','Rain','Storm','Snowstorm']
function message(s){$('note').innerText=s;clearTimeout(notifyTimer);notifyTimer=setTimeout(()=>$('note').innerText='',2600)}
function environment(){resetStorm();U.storm.value=+(weather===4);windNow=wind;
let a=(time-6)*PI/12,b=clamp(sin(a)*3+.25),d=clamp(1.2-sin(a)*2)*b,c=[.01+.16*b,.81,.67,.97,1,.94][weather],f=.00012+(100-visibility)*.000006+[0,.00014,.0015,.00055,.00085,.00115][weather]
U.base.value=cloudBase/3.281;U.windSpeed.value=wind;U.sun.value.set(-cos(a)*.66,sin(a),-.8).normalize();U.day.value=b*(1-c*.32);U.dusk.value=d;U.cloud.value=c;U.fog.value=f
light.position.copy(U.sun.value).multiplyScalar(100);light.color.setRGB(1,.94-.42*d,.86-.57*d);light.intensity=b*2.83*(1-c*.8);hemi.intensity=.36+1.27*b*(1-.42*c)
scene.fog.color.setRGB(.02+.58*b,.035+.7*b-.25*d,.07+.76*b-.5*d);scene.fog.density=f*.73
rain.visible=(weather===3||weather===4)
$('weather').innerHTML=(weather?path('M7 19a5 5 0 0 1-1-10 6 6 0 0 1 12 1 4.5 4.5 0 0 1 0 9Z'):sunIcon)+'<span>'+conditions[weather]+'　'+clock()+'</span>'}
function clock(){return String(floor(time)).padStart(2,'0')+':'+String(Math.round(time%1*60)).padStart(2,'0')}
function pause(on){if(on){flightFX.cancel();silenceTower()}stopPreview();if(on)quietVoice();playing=!on;document.body.classList.toggle('active',playing);fly.innerHTML=playing?path('M8 5v14m8-14v14')+'Pause':(crash?'Try again':t?'Resume':'Start flight')+path('M4 12h16m-7-7 7 7-7 7');panel.innerHTML='';sx=sy=0;stick.firstChild.style.transform='';keys={}}
function reset(){flightFX.reset();deckReset();extrasReset();fieldReset();clearFlight();practice=false;clearTimeout(notifyTimer);crash=false;t=0;heading=pitch=vertical=0;bank=.21;plane.position.set(0,162,700);look=.035;tilt=0;view=0;throttle=.68;spd=fast?119:54;power.value=68;configureFlight();pause(true);$('note').innerText='';$('craft').innerHTML=path('M11 3Q12 0 13 3l1 6 8 5v2l-8-2-1 5 3 2v1l-4-1-4 1v-1l3-2-1-5-8 2v-2l8-5Z')+'<div><small>Aircraft</small>'+names[chosenPlane]+'</div>'+path('m7 10 5 5 5-5')}
function toggle(){if(!mission&&(crash||landed&&!spd)){dispatch(0);return}if(mission&&(crash||finished)){dispatch(mission);return}pause(playing);if(playing)ding()}
fly.onclick=toggle
function openMenu(title,content){stopPreview();clack();
if(panel.innerHTML&&panel.dataset.title===title){panel.innerHTML='';return}
panel.dataset.title=title;panel.innerHTML='<div class="row"><h2>'+title+'</h2><button id="close">✕</button></div>'+content;$('close').onclick=()=>panel.innerHTML=''}
function choices(arr,i){return '<div class="row" style="flex-wrap:wrap">'+arr.map((s,j)=>'<button class="'+(i===j?'selected':'')+'" data-choice="'+j+'">'+s+'</button>').join('')+'</div>'}
$('craft').onclick=()=>{openMenu('Aircraft',choices(names,chosenPlane)+'<p>Complete each mission to unlock its aircraft.</p>');panel.querySelectorAll('[data-choice]').forEach(b=>{if(!available(+b.dataset.choice))b.disabled=true});panel.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{selectAircraft(+b.dataset.choice);$("hangar").value=b.dataset.choice;dispatch(0);pause(true)})}
$('weather').onclick=()=>{let controls=[['Time of day',time,23.75,.25,clock()],['Crosswind',wind,40,1,wind+' kt'],['Turbulence',turb,100,1,turb+'%'],['Visibility',visibility,100,1,visibility+'%'],['Cloud base',cloudBase,4000,50,cloudBase+' ft']]
openMenu('Conditions','<label>Weather</label>'+choices(conditions,weather)+controls.map(([name,v,max,step,txt],i)=>'<label>'+name+'<output>'+txt+'</output></label><input type="range" aria-label="'+name+'" min="'+(i===4?500:0)+'" max="'+max+'" step="'+step+'" value="'+v+'">').join('')+'<button id="cloudFlight" style="margin-top:14px">Fly above clouds</button>')
if($('cloudFlight'))$('cloudFlight').onclick=()=>{reset();if(sonic){spd=275;throttle=thrust=1;heading=PI/2}plane.position.y=U.base.value+225+U.cloud.value*160+125;look=.14;tilt=.33;bank=.08;message('Above the clouds · Start flight, then pitch down to descend')}
panel.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{let wasSnow=weather===5;weather=+b.dataset.choice;if(weather===4){wind=36;turb=84;cloudBase=780}else if(weather===5){wind=23;turb=37;cloudBase=1550}else if(wind>=32||wasSnow){wind=6;turb=5;cloudBase=1150}panel.innerHTML="";panel.querySelectorAll('[data-choice]').forEach(el=>el.classList.toggle('selected',el===b));environment()})
panel.querySelectorAll('input').forEach((el,i)=>el.oninput=()=>{let v=+el.value;if(i===0)time=v;if(i===1)wind=v;if(i===2)turb=v;if(i===3)visibility=v;if(i===4)cloudBase=v;el.previousSibling.firstElementChild.innerText=i===0?clock():v+(i===1?' kt':i===4?' ft':'%');environment()})}
$('help').onclick=()=>{openMenu('Flight controls','<p>↑ / W · Nose down<br>↓ / S · Nose up<br>← → / A D · Bank to turn<br>M · Navigation map<br>P · Scenic view · Tap to exit<br>G · Landing gear　 B · Hold brakes<br>H · Toggle carrier hook<br>X · Biplane smoke<br>Z · Hold to fire military guns in flight<br>Full thrust · Cross Mach 1 for vapor cone and boom<br>T · Contact tower<br>Q / E · Rudder left / right<br>[ / ] · Retract / extend flaps<br>, / . · Trim nose down / up<br>Shift / + · Increase throttle<br>Ctrl / − · Reduce throttle<br>C · Cockpit / chase　 Space · Pause<br>R · Restart　 L · Practice landing</p><p>Drag to look around. In the cockpit, press F or tap the dial icon for a closer view. On touchscreens, pull the left stick down to climb. Use the right slider for power. Pause to change planes. Runway 36 lies due north. Land on 36 heading north or 18 heading south. Keep wings nearly level, descend below 900 ft/min and aim for 70 kt in the Cessna or 125 kt in the jet. Practice sets calm winds and assists until you steer or adjust power.</p><label>Sound level <output id="volText">'+volume+'%</output></label><input id="vol" type="range" aria-label="Sound level" value="'+volume+'"><button id="audition" style="width:100%;margin:8px 0">Test landing callouts</button><div class="row"><button id="approach">Practice landing</button><button id="restart">Restart flight</button></div>');if($('vol'))$('vol').oninput=e=>{volume=+e.target.value;$('volText').innerText=volume+'%';if(muted&&volume)$('sound').click()};if($('restart')){$('audition').onclick=previewCallouts;$('restart').onclick=()=>dispatch(mission);$('approach').onclick=finalApproach}}
function camera(){clack();zoomSeat=false;view=(view+1)%3;look=0;tilt=0;message(['Chase view','Cockpit','Wide view'][view])}
$('viewBtn').onclick=camera
function audioIcon(){$('sound').innerHTML=path('M3 9h4l5-4v14l-5-4H3Z '+(muted?'M16 9l6 6m0-6-6 6':'M16 9q3 3 0 6m3-9q6 6 0 12'))}
$('sound').onclick=()=>{readyAudio();if(audio)audio.resume();muted=!muted;if(muted){silenceTower();quietVoice();}else clack();audioIcon();message(muted?'Sound off':playing?'Sound on':'Sound on · Starts with flight')}
onkeydown=e=>{if(e.target.id==='crCode')return;if(wildKeys(e)||atHome||finished)return;if(e.code==='KeyP'||photo&&e.code==='Escape'){if(!e.repeat)toggleScenic();return}if(photo)return;if(e.code==='KeyM'||mapActive&&['Escape','Space'].includes(e.code)){e.preventDefault();if(!e.repeat)openChart();return}if(mapActive)return;if(mission&&e.code==='KeyL')return;if(e.target.tagName==='INPUT'&&panel.contains(e.target))return;let k=e.code;if(k==='KeyZ'&&playing){e.preventDefault();if(e.repeat)return}
if(k==='KeyX'&&!e.repeat&&chosenPlane===4)showSmoke(!smoking);if(k==='KeyG'&&!e.repeat)toggleGear();if(k==='KeyH'&&!e.repeat)switchHook();if(k==='KeyT'&&!e.repeat)requestTower();if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ControlLeft','ShiftLeft'].includes(k))e.preventDefault();if(!e.repeat){if(k==='BracketLeft')adjustFlaps(-1);if(k==='BracketRight')adjustFlaps(1);if(k==='Comma')adjustTrim(-1);if(k==='Period')adjustTrim(1);if(k==='Space')toggle();if(k==='KeyC')camera();if(k==='KeyF'&&view===1)focusDials();if(k==='KeyR')dispatch(mission);if(k==='KeyL')finalApproach();if(k==='Escape'&&playing)pause(true)}keys[k]=1}
onkeyup=e=>keys[e.code]=0;onblur=()=>{if(playing)pause(true);brakeHeld=false;pedal=0}
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stick.onpointermove(e)}
stick.onpointermove=e=>{if(!stick.hasPointerCapture(e.pointerId))return;let r=stick.getBoundingClientRect();sx=clamp((e.clientX-r.x-r.width/2)/(r.width*.39),-1,1);sy=clamp((e.clientY-r.y-r.height/2)/(r.height*.39),-1,1);stick.firstChild.style.transform='translate('+sx*34+'px,'+sy*34+'px)'}
stick.onlostpointercapture=()=>{sx=sy=0;stick.firstChild.style.transform=''}
power.oninput=()=>{if(!onRoll&&!landed)pilotTime+=.08;practice=false;throttle=power.value/100}
let surface=renderer.domElement
function focusDials(){zoomSeat=!zoomSeat;look=tilt=0;clack()}
$('inspect').onclick=focusDials
surface.onpointerdown=e=>{if(mapActive){closeChart();return}panel.innerHTML='';drag=[e.clientX,e.clientY,look,tilt];surface.setPointerCapture(e.pointerId)}
surface.onpointermove=e=>{if(drag){if(view===1){look=clamp(drag[2]-(e.clientX-drag[0])*.0035,-1.37,1.37);tilt=clamp(drag[3]-(e.clientY-drag[1])*.003,-.48,.71)}else{look=drag[2]+(e.clientX-drag[0])*.006;tilt=clamp(drag[3]-(e.clientY-drag[1])*.004,-.42,.93)}}}
surface.onlostpointercapture=()=>drag=null
// Body and velocity axes are independent. SI units, angles in radians.
let flapStep=0,flaps=0,trimDeg=0,pedal=0,slip=0,gamma=0,rollRate=0,pitchRate=0,thrust=0,elevator=0,aileron=0,rudder=0,stalled=false
const rad=PI/180
let yawRate=0,loadG=1,aoa=0
function configureFlight(){
 cameraPrimed=false;lastBuffet=-20;resetAero();resetRush();resetPods();
 yawRate=aoa=0;loadG=1;arrivalSent=trafficSent=false;towerLast=-100
 document.body.classList.remove('crashReplay')

 flapStep=flaps=trimDeg=pedal=slip=gamma=rollRate=pitchRate=elevator=aileron=rudder=0
 thrust=throttle;stalled=false;readControls()
}
function adjustFlaps(step){
 if(sonic){message("Delta wing · No flaps");return}if(landed||crash)return
 let next=clamp(flapStep+step,0,3),limit=(fast?[0,190,160,145]:[0,110,85,85])[next]
 if(step>0&&spd*1.944>limit){message('Slow below '+limit+' kt for more flap');return}
 practice=false;flapStep=next;clack();readControls()
}
function adjustTrim(delta){
 practice=false;trimDeg=clamp(trimDeg+delta,-8,8);readControls()
}
function readControls(){
 $('flapVal').textContent=Math.round(flaps)+'°'+(abs(flaps-10*flapStep)>.4?' → '+10*flapStep+'°':'')
 $('trimVal').textContent=(trimDeg>0?'+':'')+trimDeg+'°'
 $('ball').style.transform='translateX('+clamp(slip*84,-13,13)+'px)'
}
for(let id of ['lessFlap','moreFlap','noseDown','noseUp']){
 $(id).onclick=()=>id.includes('Flap')?adjustFlaps(id==='lessFlap'?-1:1):adjustTrim(id==='noseUp'?1:-1)
}
for(let dir of [-1,1]){
 let b=$(dir<0?'yawL':'yawR')
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);pedal=dir}
 b.onlostpointercapture=()=>{if(pedal===dir)pedal=0}
}
function physics(dt){
 t+=dt;rumbling*=exp(-dt*1.35)
 if(dt<=0)return
 if(!mission&&!practice&&!landed&&!onRoll&&(abs(sx)+abs(sy)+abs(pedal)>.07||keys.ArrowUp||keys.ArrowDown||keys.ArrowLeft||keys.ArrowRight||keys.KeyA||keys.KeyD||keys.KeyW||keys.KeyS||keys.KeyQ||keys.KeyE||keys.ShiftLeft||keys.ControlLeft))pilotTime+=dt
 if(wildPhysics(dt))return;
 if(landed){if(splashdown)taxiWater(dt);else rollout(dt);return}
 let k=(a,b)=>keys[a]||keys[b]||0
 let roll=clamp(k('ArrowRight','KeyD')-k('ArrowLeft','KeyA')+sx,-1,1)
 let up=clamp(k('ArrowDown','KeyS')-k('ArrowUp','KeyW')+sy,-1,1)
 let yaw=clamp(k('KeyE')-k('KeyQ')+pedal,-1,1)
 let powerInput=k('ShiftLeft','Equal')-k('ControlLeft','Minus')
 throttle=clamp(throttle+dt*.52*powerInput);power.value=100*throttle
 if(dynamicFlight()){roll=curveStick(roll);up=curveStick(up);yaw=curveStick(yaw)}
 if(feel==='sport'&&!mission&&climbTime>=0&&t-climbTime>4&&(up||throttle<.78||trimDeg!==0))climbTime=-20
 if(onRoll){groundRun(dt,up,clamp(yaw+roll,-1,1));return}
 gearStep(dt)
 if(mission===5){navalStep(dt,roll,up,yaw);return}
 if(practice&&(up||roll||yaw||powerInput)){practice=false;message('Manual control')}
 let pos=plane.position,cruise=specs[chosenPlane-6]?.[3]||(sonic?230:fast?119:54)
 if(practice){
  spd=vFinal[chosenPlane];heading=bank=slip=0;thrust=throttle
  flaps=sonic?0:30;flapStep=sonic?0:3
  let dist=pos.z+500
  vertical=dist>105?-(pos.y-deck-clearance())*spd/dist:-(fast?1.93:1.13)
  gamma=Math.asin(vertical/spd);pitch=dist>105?gamma+.054:.065
 }else if(dynamicFlight()){wingDynamics(dt,roll,up,yaw,cruise)}else{
  let initialPath=gamma,initialSpeed=spd
  let knots=spd*1.944
  while(flapStep&&knots>(fast?[0,190,160,145]:[0,110,85,85])[flapStep]+6){
   flapStep--;message('Flap protection · Retracting')
  }
  flaps+=clamp(10*flapStep-flaps,-dt*7,dt*7)
  let f=flaps/30,windGust=turb*.00032*(sin(t*3.4)+.6*sin(t*7.2))
  let densityRatio=exp(-Math.max(0,pos.y)/9600),q=densityRatio*(spd/cruise)**2
  let authority=clamp(sqrt(q)*1.45,.2,1.12)
  let airflow=clamp(1-abs(slip)*.5-(stalled?.39:0),.42,1)
  let inertia=chosenPlane===11?.43:chosenPlane===7?1.36:chosenPlane===5?1.16:sonic?.51:fast?.8:1
  let gustLift=windGust*(sin(t*1.6)+.3*cos(t*4.13))*clamp(pos.y/35)

  let smooth=(a,b,rate)=>mix(a,b,1-exp(-dt*rate))
  thrust=smooth(thrust,failedEngine?mission===2?0:throttle*.54:throttle,fast?.72:2.4)
  aileron=smooth(aileron,roll,6);rudder=smooth(rudder,yaw,5)
  elevator=smooth(elevator,up+trimDeg/24,5)
  slip=smooth(slip,(rudder*.16-.034*aileron)*authority,2.4)
  rollRate=smooth(rollRate,authority*(aileron*1.18*airflow+slip*1.5)-bank*.51+windGust*2+(stalled?.34*sin(5*t):0),4*inertia)
  if(chosenPlane===4){
   rollRate=smooth(rollRate,aileron*4.6,10)
   bank=Math.atan2(sin(bank+rollRate*dt),cos(bank+rollRate*dt))
  }else bank=clamp(bank+rollRate*dt,chosenPlane===5?-1.55:-1.38,chosenPlane===5?1.55:1.38)
  let alpha=pitch-gamma+gustLift*.42;aoa=alpha/rad
  let critical=(fast?.235:.26)-.035*f
  let separated=clamp((alpha-critical)/.105)
  let cl=clamp(1+(fast?15:16)*Math.min(alpha,critical)+1.6*f,-2.4,6.4)*(1-.56*separated)
  let groundClearance=pos.y-Math.max(0,height(pos.x,pos.z))-clearance()
  let cushion=clamp(1-groundClearance/(fast?13:8))
  let lift=9.81*q*cl*(1+.115*cushion*cushion)
  let dragAccel=q*((fast?2.05:1.72)+.36*cl*cl*(1-.45*cushion)+3.1*f*f+18*slip*slip+4*separated)
  let engineAccel=(fast?2.41:2.08)*thrust/.68*densityRatio**.7*clamp((cruise/spd)**(fast?.18:.65),.62,1.55)
  if(sonic){
   let m=mach()
   dragAccel=.68+.91*m*m+.72*exp(-(((m-1)/.15)**2))+.32*q*cl*cl
   engineAccel=thrust*(chosenPlane===5?12+14*clamp((thrust-.79)*5):4.55+1.96*clamp((thrust-.9)*10))
   lift=9.81*(1+clamp(q,.35,2.2)*alpha*7)*clamp(spd/(chosenPlane===5?74:87),.12,1)
  }
  // Lift vector and pitching moment: stick pressure commands rotation, trim biases equilibrium.
  if(chosenPlane===3)dragAccel+=.32*q
  engineAccel*=powerFactor();if(chosenPlane===12)dragAccel*=.48;
  let limit=chosenPlane===5?7:sonic?2.5:fast?3.1:3.8
  lift=clamp(lift,-1.6*9.81,limit*9.81)
  loadG=lift/9.81
  let induced=.14*Math.max(0,loadG*loadG-1)
  dragAccel+=induced+q*(.15*abs(aileron)+.2*abs(rudder))+(retractable()?gearPos:0)*(fast?.49*(spd/90)**2:.15*q)
  let target=elevator*(.43-.21*f)*airflow+.026*f+windGust-.23*separated
  let moment=1.65*(target-pitch)-.45*alpha*clamp(q-.5)+.042*(thrust-.68)*clamp(q-.52)
  moment-=.21*Math.max(0,loadG-limit+.16)

  let approaching=groundClearance<83&&spd<vFinal[chosenPlane]*1.56&&vertical<3&&abs(pos.x)<155&&abs(pos.z+1050)<2100
  if(approaching&&abs(bank)<.58&&t-climbTime>13){
   let ref=vFinal[chosenPlane],speedRatio=clamp((ref-spd)/ref,-.3,.32)
   let trim=sonic?.036:clamp((1/q-1-1.6*f)/(fast?15:16)-.047,-.05,.13)
   let flare=clamp(1-groundClearance/(fast?8:5))
   let aimPitch=trim+elevator*.153+flare*.047+speedRatio*.08
   moment=mix(moment,(aimPitch-pitch)*2.7,clamp((83-groundClearance)/18))
   rollRate*=exp(-dt*.95)
  }
  if(t-climbTime<10&&up>=0){moment=(.143+.06*up-pitch)*3;authority=1}
  pitchRate=smooth(pitchRate,moment*authority-.32*separated,4.5*inertia)
  pitch=clamp(pitch+dt*pitchRate,-1.12,1.12)
  gamma=clamp(gamma+dt*(lift*cos(bank)-9.81*cos(gamma))/spd,-1.25,1.25)
  yawRate=smooth(yawRate,(failedEngine&&mission===3?-.009:0)+slip*.78-.019*aileron*authority,5*inertia)
  heading+=dt*(lift*sin(bank)/Math.max(12,spd*cos(gamma))+yawRate)
  spd=advanceSpeed(dt,speedModel()?excessPower(f,separated):engineAccel-dragAccel-9.81*sin(gamma))
  // Damped short-final response. Throttle changes flight path, stick changes AoA.
  if(approaching&&abs(bank)<.46&&spd>vFinal[chosenPlane]*.65&&t-climbTime>13){
   let ref=vFinal[chosenPlane],flare=clamp(1-groundClearance/(fast?10:6))
   let rig=chosenPlane===5?.096:sonic?.26:fast?.56:.48
   let glide=-.048+(failedEngine?.046:.109)*(thrust-rig)+.124*elevator+.047*(spd/ref-1)-.12*bank*bank
   let flightPath=mix(glide,glide*.51+.009,flare)
   let gain=clamp((83-groundClearance)/25)
   gamma=smooth(mix(gamma,initialPath,.94*gain),flightPath,gain*1.75)
   if(!failedEngine)spd=smooth(mix(spd,initialSpeed,.8*gain),ref*(1+.54*(thrust-rig)-.14*elevator),gain*.42)
  }
  vertical=spd*sin(gamma)
  if(!stalled&&alpha>critical){stalled=true;message('STALL · Lower nose and add power')}
  if(alpha<critical-.045)stalled=false
 }
 let track=heading-slip
 pos.x+=dt*(sin(track)*spd*cos(gamma)+windNow*.514);pos.z-=dt*cos(track)*spd*cos(gamma);pos.y+=dt*vertical
 if(sonic&&pos.y>(chosenPlane===9?25000:18500)){pos.y=chosenPlane===9?25000:18500;gamma=Math.min(0,gamma)}
 if(monitor(dt)){missionStep();return}
 missionStep()
 if(!sonic&&Math.max(abs(pos.x),abs(pos.z))>5600){if(mission){finishMission(false,"Left the mission area");return}reset();message('Edge of flight area · Back at the coast')}
}
let ticks=Array.from({length:31},(_,i)=>{let e=document.createElement(i%3?'i':'span');$('tape').append(e);return e})
function hud(){
 let ref=vFinal[chosenPlane],agl=plane.position.y-Math.max(0,height(plane.position.x,plane.position.z))-clearance()
 let caution=stalled?'STALL · LOWER NOSE':!onRoll&&!landed&&spd<ref*.81&&chosenPlane!==8?'LOW AIRSPEED':''
 let final=abs(plane.position.x)<105&&abs(plane.position.z+1050)<2150&&abs(sin(heading))<.36&&agl<100&&vertical<0&&!landed
 $('energy').textContent=caution||(final?(agl<5?'FLARE':'FINAL · '+Math.round(ref*1.944)+' KT  /  '+Math.round(agl*3.281)+' FT AGL'):'')
 let bars=document.querySelectorAll('.bar > div')
 ;[abs(spd)/ratedSpeed(chosenPlane,plane.position.y),plane.position.y/(sonic?12000:1200),abs(vertical)/12,throttle].forEach((v,i)=>bars[i]?.style.setProperty('--fill',clamp(v).toFixed(2)))
 objective();$('loads').textContent=caught?deckG.toFixed(1)+' G BRAKE':playing&&!landed?loadG.toFixed(1)+' G  ·  α '+aoa.toFixed(1)+'°':'';readControls();let h=(heading*180/PI%360+360)%360;$('hdg').innerText=('00'+(Math.round(h)%360)).slice(-3)+'°'
ticks.forEach((e,i)=>{let v=floor(h/15)*15+(i-15)*5;e.style.left='calc(50% + '+(v-h)*3.55+'px)';if(i%3===0)e.innerText=['N','E','S','W'][((v+360)%360)/90]??(v+360)%360})
$('speed').innerText=Math.round(spd/knot);$('alt').innerText=Math.round(plane.position.y*3.281).toLocaleString('en-US');$('vs').innerText=Math.round(vertical*19.685)*10;$('th').innerText=Math.round(throttle*100)}
$('landing').onclick=finalApproach
let auditionTimer=null
function previewCallouts(){
let el=$('audition');if(!el)return
if(auditionTimer){stopPreview();return}
if(playing){pause(true);$("help").click();el=$("audition")}
muted=false;audioIcon();readyAudio()
if(!activeAudio()){el.innerText='Raise the sound level first';return}
let sequence=['60','50','40','30','20','10']
el.innerText='Stop test'
function playNext(){
if(!el.isConnected||playing||muted||!sequence.length){stopPreview();return}
announce(sequence.shift());auditionTimer=setTimeout(playNext,915)}
playNext()}
function stopPreview(){if(auditionTimer){clearTimeout(auditionTimer);auditionTimer=null;quietVoice();if($('audition'))$('audition').innerText='Test landing callouts'}}
function readyAudio(){
if(!audio&&window.AudioContext){audio=new AudioContext();engine=soundscape(audio);audioIcon()}
if(audio&&!muted)audio.resume()
}
document.addEventListener('click',e=>{if(e.target.closest('#landing,#approach,#fly'))readyAudio()},true)
document.addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='KeyL')readyAudio()},true)
let last=performance.now(),prev=0
let menuRendered=false,menuIndex=-1
function frame(now){
 if(renderer.getContext?.().isContextLost()){last=now;requestAnimationFrame(frame);return}
 if(atHome&&menuRendered&&menuIndex===$('hangar').value){last=now;requestAnimationFrame(frame);return}
 menuRendered=atHome;menuIndex=$('hangar').value
 if(!atHome&&playing&&selectedQuality==='auto')adaptQuality(now-last);let dt=clamp((now-last)*.001,0,.25);last=now;let seconds=now*.001
if(atHome){bank=careerMode?0:-.175;gearPos=+careerMode;plane.position.set(-326,210,-176);pitch=careerMode?0:.025;heading=0;}if(playing&&!replaying){if(!drag){look*=exp(-dt*1.45);tilt*=exp(-dt*2)}let steps=Math.max(1,Math.ceil(dt*100));for(let i=0;i<steps&&playing;i++)physics(dt/steps)}
atmosphereStep();supersonic();coastalActivity();extraFlight();deckFrame();gearFrame();islandLife(dt);if(audio)engine()
for(let pivot of rudderPivots)pivot.rotation.y=rudder*.52;plane.rotation.set(pitch,-heading,-bank,'YXZ');strobe.visible=seconds%1.4<.17
plane.visible=!crash&&view!==1
let scale=(sonic?1.55:fast?1.44:1)*Math.max(1,1.44/cam.aspect)*(view===2?2:1),angle=heading+look,elev=.27+tilt-pitch*.82
cam.position.copy(plane.position)
if(view===1){cam.rotation.set(pitch-.136,-heading,-bank,'YXZ')}
else{cam.position.addScaledVector(V(-sin(angle)*cos(elev),sin(elev),cos(angle)*cos(elev)),scale*16.6);cam.rotation.set(-elev+.112,-angle,-bank*.18,'YXZ')}
cabinCamera(now,dt);flightLens(dt);speedCamera(dt);deckShake();groundShake();
wildFrame(dt,seconds);animateAirframes(dt);if(atHome&&careerMode)standAircraft();if(atHome)previewCamera();trackShadow();havenFrame(dt,seconds);sceneryStep(dt);navigation(dt)
if(crash&&!replaying)burn(dt);sky.position.copy(cam.position);water.position.x=cam.position.x;water.position.z=cam.position.z;beam.rotation.y=seconds*.88;U.tm.value=seconds
rain.visible=(weather===3||weather===4)&&cam.position.y<U.base.value+275;if(rain.visible){rain.position.copy(cam.position);rain.rotation.z=weather===4?-.52:0;let a=rainGeo.attributes.position;for(let i=0;i<a.count;i+=2){let y=a.getY(i)-dt*(weather===4?54:34);if(y< -35)y+=70;a.setY(i,y);a.setY(i+1,y+.86)}a.needsUpdate=true}
let q=cam.position,high=clamp((q.y-U.base.value)/(225+U.cloud.value*160))
let density=clamp((.09+U.cloud.value*.40)*sin(PI*high))
scene.fog.density=U.fog.value*.73+.007*density
if(now-prev>120){hud();prev=now}effects(seconds,dt);cam.updateMatrixWorld();flightFX.frame();podFrame(dt)
 if(hangarBay.visible){
  // Opaque maintenance bay: skip miles of hidden terrain, cloud and reflection work.
  const hidden=[]
  for(let obj of scene.children){
   if(!obj.visible||obj===plane||obj===hangarBay||obj===footprint||obj===light||obj===light.target||obj===hemi)continue
   hidden.push(obj);obj.visible=false
  }
  renderer.getDrawingBufferSize(screenSize)
  try{renderer.render(scene,cam)}finally{for(let obj of hidden)obj.visible=true}
 }else{
  renderClouds();glazingStep(dt);alpineFrame(dt);renderer.render(scene,cam);exposeMotion()
 }
 if(atHome)$('boot').classList.add('ready');requestAnimationFrame(frame)}
setupWild();setupGarage();buildAirframes();const flightFX=installFlightFX();selectFeel();audioIcon();setupDispatch();setupRelease();setupWallet();hud();requestAnimationFrame(frame)

$('com').onclick=requestTower;addEventListener('resize',()=>menuRendered=false)
