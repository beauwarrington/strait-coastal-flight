// North Haven, runway 36 / 18. Local coordinates are metres.
const deck=6.16,field=group(scene,0,deck,-1050)
const stripe=new T.MeshBasicMaterial({color:0xd5d7ce}),asphalt=new T.MeshLambertMaterial({color:0x303439})
// Seeded aggregate and parallel touchdown rubber streaks.
{
 let c=document.createElement('canvas');c.width=512;c.height=2048
 let ctx=c.getContext('2d'),pixels=ctx.createImageData(c.width,c.height),seedRoad=867
 for(let i=0;i<pixels.data.length;i+=4){
  seedRoad=seedRoad*16807%2147483647
  let x=(i/4)%512-256,y=floor(i/2048)
  let v=218+36*seedRoad/2147483647-49*exp(-((abs(x)-21)**2)/290)*(sin(y*.011+x*.72)*.33+.67)
  pixels.data.set([v,v,v,255],i)
 }
 ctx.putImageData(pixels,0,0)
 asphalt.map=new T.CanvasTexture(c);asphalt.map.wrapT=T.RepeatWrapping;asphalt.map.repeat.y=7;asphalt.map.anisotropy=8
}
box(field,asphalt,0,-.12,0,54,.24,1440)
function mark(x,z,w,l){box(field,stripe,x,.019,z,w,.032,l)}
for(let side of [-1,1]){
mark(side*25,0,.55,1435)
for(let i=0;i<5;i++)mark(side*(3+i*4),side*695,2.5,33)
for(let k of [-1,1]){mark(side*13,k*530,5,38);mark(side*13,k*350,2,22)}
let c=document.createElement('canvas');c.width=c.height=256
let ctx=c.getContext('2d');ctx.fillStyle='#e6e5d9';ctx.font='bold 188px Arial';ctx.textAlign='center';ctx.fillText(side>0?'36':'18',128,194)
let sign=mesh(field,new T.PlaneGeometry(21,28),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}),0,.085,side*645)
sign.rotation.x=-PI/2;sign.rotation.z=side>0?0:PI}
for(let z=-585;z<=585;z+=45)mark(0,z,1.1,25)
const lights=[],colors=[]
function bulb(x,z,c,y=.5){lights.push(x,y,z);colors.push(...new T.Color(c).toArray())}
for(let i=-23;i<=23;i++){
for(let s of [-1,1])bulb(s*26,i*30,abs(i)>17?0xffba41:0xfff6df)
bulb(0,i*30,0xfff9e8,.16)}
for(let x=-25;x<=25;x+=5){bulb(x,718,0x36ff94);bulb(x,-718,0xff3624)}
for(let i=0;i<9;i++){let z=743+i*24;for(let x=-3;x<=3;x+=3)bulb(x,z,0xffe5ac);if(i===4)for(let x of [-16,-10,10,16])bulb(x,z,0xffe5ac)
if(i>1)cyl(field,black,0,-3,z,.13,.2,7,6)}
let pins=new T.BufferGeometry
pins.setAttribute('position',new T.Float32BufferAttribute(lights,3));pins.setAttribute('color',new T.Float32BufferAttribute(colors,3))
field.add(new T.Points(pins,new T.ShaderMaterial({uniforms:U,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`
varying vec3 tint;uniform float fog;
void main(){vec4 p=modelViewMatrix*vec4(position,1.);
gl_Position=projectionMatrix*p;gl_PointSize=clamp(7.+900./max(1.,-p.z),7.,28.);
tint=color*exp(-fog*length(p.xyz)*.48);}`,fragmentShader:`
varying vec3 tint;uniform float day,base;uniform sampler2D bankMap;uniform vec2 screen;
void main(){float r=length(gl_PointCoord-.5);
gl_FragColor=vec4(tint*(1.-smoothstep(base,base+75.,cameraPosition.y)*texture2D(bankMap,gl_FragCoord.xy/screen).a),(1.7*exp(-r*r*100.)+.55*exp(-r*r*17.))*(1.32-day*.56));}`})))
veilObjects(field);veilObjects(beacon)
// Landing gear on the jet
let gear=group(jet)
for(let [x,z] of [[-1.8,1.3],[1.8,1.3],[0,-4.5]]){
rod(gear,0x85888b,V(x,-.38,z),V(x,-1.55,z),.072)
cyl(gear,0x191b20,x,-1.58,z,.34,.34,.35).rotation.z=PI/2}
let runwayEnd=36,runwayDir=1,touchTime=0,rollPitch=0,rollBank=0,rollHeading=0,radioFeet=0;let lastSeverity=0,practice=false,landed=false,impactTime=-1,nextWarning=0,previousRA=Infinity,lastSpoken=-10,spoken=new Set(),nextChime=0
const advisory=document.createElement('div')
advisory.style.cssText='position:absolute;top:29%;width:100%;text-align:center;pointer-events:none;color:#ffdc89;font:bold 17px monospace;letter-spacing:2px;text-shadow:0 2px 4px black'
document.body.append(advisory)
let hideAlert
function cueText(s,duration=950){clearTimeout(hideAlert);advisory.innerText=s;hideAlert=setTimeout(()=>advisory.innerText='',duration)}
function activeAudio(){return audio&&!muted&&volume>0}
function tone(start,end,duration,level,delay=0,type='sine'){
if(!activeAudio())return
let src=audio.createOscillator(),g=audio.createGain(),at=audio.currentTime+delay
src.type=type;src.frequency.setValueAtTime(start,at);src.frequency.exponentialRampToValueAtTime(end,at+duration)
g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(level*volume*.01,at+.008);g.gain.exponentialRampToValueAtTime(.0001,at+duration)
src.connect(g).connect(audio.destination);src.start(at);src.stop(at+duration+.01)}
function clack(){tone(860,146,.053,.065,0,'triangle');tone(510,136,.042,.047,.047,'triangle')}
function ding(){tone(770,770,.33,.082);tone(1155,1155,.24,.045,.105)}
let currentVoice=null,voiceUntil=0,alertPriority=0
const decoded={}
function quietVoice(){
if(currentVoice){currentVoice.stop();currentVoice=null}
voiceUntil=0;alertPriority=0}
function announce(word,priority=1){silenceTower();
if(!activeAudio())return
if(currentVoice&&priority<alertPriority&&audio.currentTime<voiceUntil)return
quietVoice()
if(!decoded[word]){
let raw=atob(voiceBank[word]),buf=audio.createBuffer(1,raw.length/2,16000),samples=buf.getChannelData(0),peak=.001
for(let i=0;i<samples.length;i++){
let s=raw.charCodeAt(i*2)+raw.charCodeAt(i*2+1)*256
samples[i]=(s>=32768?s-65536:s)/32768;peak=Math.max(peak,abs(samples[i]))}
for(let i=0;i<samples.length;i++)samples[i]*=.89/peak
decoded[word]=buf}
let src=audio.createBufferSource(),fader=audio.createGain()
src.buffer=decoded[word];src.playbackRate.value=priority===1?clamp(-vertical*.24,1.015,1.26):1
fader.gain.value=Math.min(.91,volume*.0118)
src.connect(fader).connect(audio.destination);currentVoice=src;alertPriority=priority
voiceUntil=audio.currentTime+src.buffer.duration/src.playbackRate.value+.12
src.onended=()=>{if(currentVoice===src)currentVoice=null}
src.start()}
function clearFlight(){
quietVoice();clearImpact();lastSeverity=0;cueText('');landed=false;impactTime=-1;spoken.clear();nextWarning=nextChime=0;previousRA=Infinity;lastSpoken=-10;fire.visible=false;flash.intensity=0
}
function finalApproach(){
let oldView=view;reset();view=oldView;practice=true;setFinal();environment()
pause(false);ding();message('RWY 36 · Approach assist on · Steer to take control')
}
function monitor(dt){
let {x,y,z}=plane.position,base=clearance()
let strip=abs(x)<=27&&abs(z+1050)<=720
let shoulder=abs(x)<=49&&abs(z+1050)<=757
let ground=strip?deck:Math.max(0,height(x,z))
let track=cos(heading)>=0?1:-1
let lateral=spd*sin(heading-slip)*cos(gamma)+windNow*.514
let aligned=abs(sin(heading))<.44
let approach=abs(x)<92&&abs(z+1050)<2250&&aligned&&(shoulder||(z+1050)*track>0)
let ra=Math.max(0,(y-base-(approach?Math.max(deck,ground):ground))*3.28084)
radioFeet=ra
let ref=vFinal[chosenPlane],sink=Math.max(0,-vertical)
let safe=approach&&abs(bank)<.33&&abs(lateral)<(fast?15:10)&&sink<(fast?7.8:6.7)&&pitch>-.19&&pitch<.33&&spd<ref*1.54&&spd>ref*.5
let onWater=[3,10].includes(chosenPlane)&&!shoulder&&height(x,z)<-1
if(onWater&&gearPos<.1&&sink<5.3&&abs(bank)<.25)safe=true
if((x< -98&&x> -142&&abs(z+1050)<165&&y<deck+(hypot(x+109,z+1003)<9?39:14))||(abs(x-810)<20&&abs(z+665)<108&&y<13)){explode();return true}
if(shoulder&&y<=ground+base+.035&&vertical<=(chosenPlane===8?0:.3)){
 let load=(sink/(fast?8.9:7.7))**2+(abs(bank)/.415)**2+(abs(lateral)/(fast?24:17))**2
 load+=(Math.max(0,-pitch-.075)/.2)**2+(Math.max(0,pitch-.22)/.21)**2+(Math.max(0,spd/ref-1.24)/.5)**2
 if(load>1.46||!aligned||abs(bank)>.395||sink>(fast?9.1:8.1)){
  explode();$('note').innerText=sink>6?'Hard impact · Ease the nose up before touchdown':'Unstable touchdown · Level the wings and align with the runway';return true
 }
 if(sink>4.6||gearPos<.98&&retractable())damage(15);landingData={sink,x,z,angle:Math.acos(clamp(cos(heading),-1,1))*180/PI,knots:spd*1.944}
 runwayDir=track;runwayEnd=track>0?36:18;touchTime=t
 brakePressure=0;rollHeading=Math.atan2(sin(heading)*track,cos(heading)*track)
 rollPitch=pitch;rollBank=bank;settleSpeed=sink;sideSpeed=lateral
 belly=retractable()&&gearPos<.985;rough=!strip
 bounceSpeed=belly?0:Math.max(0,sink-2.5)*.54;bounceHeight=0
 if(practice)paidLanding=true;landed=true;practice=false;plane.position.y=ground+base;vertical=throttle=0;power.value=0;radioFeet=0
 cueText((dynamicFlight()&&feel==='manual'&&!belly?'HOLD B TO BRAKE · POWER FOR TOUCH AND GO':belly?'GEAR-UP SLIDE':rough?'GRASS SHOULDER':sink>3.8?'FIRM TOUCHDOWN':'TOUCHDOWN')+'  ·  RWY '+runwayEnd,2300)
 tone(110,37,.43,.1+.033*sink);tone(1030,289,.24,.064,.028,'triangle');return true
}
if(onWater&&y<=1.82&&gearPos<.16&&spd<=51&&sink<5.7&&abs(bank)<.26&&pitch>-.16&&pitch<.34){
 splashdown=landed=true;vertical=throttle=0;power.value=0;plane.position.y=1.59;cueText('WATER LANDING',2300);tone(94,35,.56,.115);return true}
if(y<=ground+base||hypot(x-247,z-200)<10&&y<beacon.position.y+62){explode();return true}
let future=0
for(let s of [1,2,3]){let fx=x+(sin(heading)*spd+wind*.514)*s,fz=z-cos(heading)*spd*s
future=Math.max(future,Math.max(0,height(fx,fz))+base-y-vertical*s)}
let fpm=-vertical*196.85
let danger=!safe&&(vertical<1&&ra<65||future>0&&ra<540)
let severity=danger?4:!safe&&ra<700&&fpm>1450+ra*1.12?3:!safe&&ra<1250&&fpm>895+ra*.63?2:0
if(chosenPlane===10&&tank<1&&height(x,z)<-2)severity=0;
if(severity&&(t>=nextWarning||severity>lastSeverity)){
announce(severity===4?'pull':severity===3?'sink':'rate',severity)
nextWarning=t+(severity===4?2.35:4.3);lastSeverity=severity}
if(!severity&&t>=nextWarning)lastSeverity=0
for(let level of [60,50,40,30,20,10]){
if(ra>level+7)spoken.delete(level)
if(vertical<-.05&&ra<=level&&previousRA>level&&!spoken.has(level)){
spoken.add(level)
if(!severity){if(t-lastSpoken>.42){announce(String(level));lastSpoken=t}}
}}
previousRA=ra
if(!danger&&spd<(fast?54:25)&&t>nextChime){tone(650,620,.48,.08);nextChime=t+2}
return false}
let brakePressure=0
function rollout(dt){
 let pos=plane.position,age=t-touchTime
 let distance=(pos.z+1050)*runwayDir+720
 if(bounceSpeed>0||bounceHeight>0){
  bounceSpeed-=9.81*dt;bounceHeight+=bounceSpeed*dt
  if(bounceHeight<=0){bounceHeight=bounceSpeed=0;tone(92,42,.22,.11)}
 }
 let braking=belly?5.8:rough?3.8:clamp(spd*spd/Math.max(5,2*(distance-55)),fast?2.8:1.72,5.7)
 let manualStop=dynamicFlight()&&feel==='manual'
 if(dynamicFlight()){
  let grip=weather===5?.57:weather>=3?.76:1
  brakePressure=spring(brakePressure,brakeHeld||keys.KeyB?1:0,6,dt)
  if(manualStop&&!rough&&!belly)braking=.28
  braking=mix(braking,6.4*grip,brakePressure)
  if(manualStop&&!mission&&!rough&&!belly&&spd>4){
   throttle=clamp(throttle+dt*.56*((keys.ShiftLeft||keys.Equal||0)-(keys.ControlLeft||keys.Minus||0)))
   if(throttle>.58&&age>.6){
    landed=false;onRoll=true;rollSign=runwayDir;rotateCall=false;pitch=bank=gamma=0
    brakePressure=0;gearCmd=retractable();gearAuto=true;message('Touch and go · Rotate at '+Math.round(vRotate[chosenPlane]*1.944)+' kt');return
   }
  }
 }else if(brakeHeld||keys.KeyB)braking=6.3
 let contact=bounceHeight>.01?0:clamp(age*1.8)
 spd=Math.max(0,spd-dt*(braking*contact+.00022*spd*spd+.12))
 thrust*=exp(-dt*2.2)
 let steer=clamp((keys.KeyE||keys.ArrowRight||keys.KeyD||0)-(keys.KeyQ||keys.ArrowLeft||keys.KeyA||0)+pedal+sx,-1,1)
 sideSpeed=mix(sideSpeed,runwayDir*steer*Math.min(4,spd*.34),1-exp(-dt*contact*(weather>=3?2.65:4.4)))
 pos.x+=sideSpeed*dt;pos.z-=runwayDir*dt*spd
 let settle=exp(-age*3.8)
 heading=(runwayDir>0?0:PI)+rollHeading*settle+steer*.065
 pitch=rollPitch*exp(-Math.max(0,age-.35)*2.8)-.019*brakePressure*clamp(spd/7);bank=rollBank*settle
 rough=abs(pos.x)>27||distance<0
 pos.y=deck+clearance()+bounceHeight-(belly?.98*(1-settle):0)-Math.min(.22,.043*settleSpeed)*sin(age*14)*settle
 loadG=1+settleSpeed*.3*settle;aoa=0
 if(distance< -34||abs(pos.x)>58){
  spd=0;pause(true);if(mission)finishMission(false,'Runway excursion · Touch down earlier and hold B to brake.')
  else $('note').innerText='Runway excursion · Try again';return
 }
 if(spd<.4){
  let earned='';if(!belly&&!rough){earned=payLanding('North Haven');book.landings++;saveBook()}
  spd=0
  if(mission){if(belly||rough)finishMission(false,belly?'Gear-up landing':'Stopped off the runway');else missionStep();return}
  pause(true);ding();$('note').innerText=(belly?'Gear-up landing':rough?'Stopped on grass':'Landed')+' · North Haven, runway '+runwayEnd+earned;fly.innerText='Fly again'
 }
}
function groundShake(){
 if(!onRoll&&!landed)return
 let jolts=landed?settleSpeed*exp(-Math.max(0,t-touchTime)*5):0
 cam.translateY((.003*clamp(spd/36)*(rough||belly?4:1)+.011*jolts)*sin(t*66))
 cam.rotateX(-.009*jolts*sin(t*17))
}
const fire=group(scene),flash=new T.PointLight(0xff7d22,0,85,1.4),pieces=[]
fire.add(flash);flash.position.y=4;fire.visible=false
for(let i=0;i<183;i++){
let smoke=i<52,spark=i>=113
let m=new T.Sprite(new T.SpriteMaterial({map:glowMap,transparent:true,depthWrite:false,blending:smoke?T.NormalBlending:T.AdditiveBlending}))
fire.add(m);let a=rand()*PI*2,v=rand()*24+5
pieces.push({m,smoke,spark,x:cos(a)*v,z:sin(a)*v,y:rand()*23+7,r:rand(),q:rand()})}
function boom(){
if(!activeAudio())return
tone(118,25,1.32,.40);tone(67,29,1.8,.24,.09)
tone(831,87,.125,.108,0,'triangle')
if(strikeEnergy>.65){tone(105,28,1.03,.18,.73);tone(157,42,.52,.12,.85,'triangle')}
let buf=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate),samples=buf.getChannelData(0)
for(let i=0;i<samples.length;i++){
let s=i/audio.sampleRate;samples[i]=(Math.random()*2-1)*(exp(-s*2.6)+.13*exp(-s*1.1)*(1+sin(s*41)))}
let src=audio.createBufferSource(),filter=audio.createBiquadFilter(),g=audio.createGain()
src.buffer=buf;filter.type='lowpass';filter.frequency.setValueAtTime(4600,audio.currentTime);filter.frequency.exponentialRampToValueAtTime(220,audio.currentTime+1.55);g.gain.value=.006*volume*strikeEnergy
src.connect(filter).connect(g).connect(audio.destination);src.start()}
function explode(){damage(36);
practice=false;crash=true;impactTime=0;pause(true);clearTimeout(notifyTimer);quietVoice();cueText('');shatter()
fire.position.copy(plane.position);fire.visible=!waterHit;view=0;tilt=0;look=.44;bank=pitch=vertical=spd=0
$('note').innerText=waterHit?'Water impact · Flight ended':'Impact · Flight ended'}
function burn(dt){
let s=impactTime+=dt;impactStep(s,dt);if(s>3.8)document.body.classList.remove("crashReplay")
let k=exp(-s*4)+.21*exp(-(((s-.87)/.16)**2))
cam.position.copy(fire.position).add(V(-sin(heading+.48)*(24+strikeEnergy*10),10+3*k,cos(heading+.48)*(24+strikeEnergy*10)))
cam.position.y=Math.max(cam.position.y,height(cam.position.x,cam.position.z)+4)
let trail=carry*.37*(1-exp(-s*1.5))
cam.lookAt(fire.position.clone().add(V(k*sin(s*49)+sin(impactDir)*trail,3+k*cos(s*55)+Math.min(s*2,6)*strikeEnergy,-cos(impactDir)*trail)))
if(waterHit)return
blast(s)}
