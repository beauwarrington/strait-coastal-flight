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
function announce(word,priority=1){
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
let oldView=view;reset();view=oldView;practice=true;plane.position.set(0,54,650);bank=look=0;wind=0;turb=0;environment()
spd=fast?65:36;throttle=fast?.29:.39;pitch=-.041;power.value=throttle*100
pause(false);ding();message('RWY 36 · Approach assist on · Steer to take control')
}
function monitor(dt){
let {x,y,z}=plane.position,base=fast?1.92:1.68
let strip=abs(x)<=26&&abs(z+1050)<=720
let ground=strip?deck:Math.max(0,height(x,z))
let track=cos(heading)>=0?1:-1
let slopeOK=vertical>=-(fast?5.4:4.9)&&pitch>=-.165&&pitch<.255
let level=abs(bank)<(fast?.22:.265)
let aligned=abs(sin(heading))<.32
let runwayZone=abs(x)<58&&abs(z+1050)<1830&&aligned
let approach=runwayZone&&(strip||(z+1050)*track>0)
let ra=Math.max(0,(y-base-(approach?Math.max(deck,ground):ground))*3.28084)
radioFeet=ra
let speedOK=spd<=(fast?88:51)
let safe=approach&&slopeOK&&level&&speedOK
if(fast&&!gear.visible&&ra<380){clack();tone(145,74,.77,.086,.1,'triangle');tone(185,90,.12,.1,.75)}
gear.visible=ra<380
if(strip&&y<=deck+base+.025&&safe){
runwayDir=track;runwayEnd=track>0?36:18;touchTime=t
rollHeading=Math.atan2(sin(heading)*track,cos(heading)*track)
rollPitch=pitch;rollBank=bank
landed=true;practice=false;plane.position.y=deck+base;vertical=throttle=0;power.value=0;radioFeet=0
cueText('TOUCHDOWN  ·  RWY '+runwayEnd,2200);tone(110,37,.5,.22);tone(830,290,.17,.045,.03);return true}
if(y<=ground+base||hypot(x-247,z-200)<10&&y<beacon.position.y+62){explode();return true}
let future=0
for(let s of [1,2,3]){let fx=x+(sin(heading)*spd+wind*.514)*s,fz=z-cos(heading)*spd*s
future=Math.max(future,Math.max(0,height(fx,fz))+base-y-vertical*s)}
let fpm=-vertical*196.85
let danger=!safe&&(vertical<1&&ra<65||future>0&&ra<540)
let severity=danger?4:!safe&&ra<700&&fpm>1450+ra*1.12?3:!safe&&ra<1250&&fpm>895+ra*.63?2:0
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
function rollout(dt){
let pos=plane.position,age=t-touchTime
let distance=Math.max(0,(pos.z+1050)*runwayDir+720)
let braking=Math.max(fast?4.45:3.35,spd*spd/Math.max(2,2*(distance-6)))
spd=Math.max(0,spd-dt*braking)
pos.z-=runwayDir*Math.min(distance,dt*spd)
pos.x*=Math.exp(-dt*.19*clamp(spd/12))
let settle=Math.exp(-age*3.4)
heading=(runwayDir>0?0:PI)+rollHeading*settle;pitch=rollPitch*settle;bank=rollBank*settle
pos.y=deck+(fast?1.92:1.68)-.125*Math.sin(age*13)*settle
power.value=0
if(spd<.4){spd=0;pause(true);ding();$('note').innerText='Landed · North Haven, runway '+runwayEnd;fly.innerText='Fly again'}}
const fire=group(scene),flash=new T.PointLight(0xff7d22,0,85,1.4),pieces=[]
fire.add(flash);flash.position.y=4;fire.visible=false
for(let i=0;i<152;i++){
let smoke=i<32,spark=i>=86
let m=new T.Sprite(new T.SpriteMaterial({map:glowMap,transparent:true,depthWrite:false,blending:smoke?T.NormalBlending:T.AdditiveBlending}))
fire.add(m);let a=rand()*PI*2,v=rand()*24+5
pieces.push({m,smoke,spark,x:cos(a)*v,z:sin(a)*v,y:rand()*23+7,r:rand(),q:rand()})}
function boom(){
if(!activeAudio())return
tone(118,25,1.32,.46);tone(67,29,1.8,.25,.09)
let buf=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate),samples=buf.getChannelData(0)
for(let i=0;i<samples.length;i++){
let s=i/audio.sampleRate;samples[i]=(Math.random()*2-1)*(exp(-s*2.6)+.13*exp(-s*1.1)*(1+sin(s*41)))}
let src=audio.createBufferSource(),filter=audio.createBiquadFilter(),g=audio.createGain()
src.buffer=buf;filter.type='lowpass';filter.frequency.setValueAtTime(4600,audio.currentTime);filter.frequency.exponentialRampToValueAtTime(220,audio.currentTime+1.55);g.gain.value=.008*volume
src.connect(filter).connect(g).connect(audio.destination);src.start()}
function explode(){
practice=false;crash=true;impactTime=0;pause(true);clearTimeout(notifyTimer);quietVoice();cueText('');shatter()
fire.position.copy(plane.position);fire.visible=!waterHit;view=0;tilt=0;look=.44;bank=pitch=vertical=spd=0
$('note').innerText=waterHit?'Water impact · Flight ended':'Impact · Flight ended'}
function burn(dt){
let s=impactTime+=dt;impactStep(s,dt)
let k=exp(-s*4)
cam.position.copy(fire.position).add(V(-sin(heading+.48)*28,10+3*k,cos(heading+.48)*28))
cam.position.y=Math.max(cam.position.y,height(cam.position.x,cam.position.z)+4)
cam.lookAt(fire.position.clone().add(V(k*sin(s*49),3+k*cos(s*55),0)))
if(waterHit)return
flash.intensity=1700*k+155*(1+sin(s*19)*.26)*clamp(6-s)
for(let {m,smoke,spark,x,z,y,r,q} of pieces){
let a=smoke?(s*.32+r)%1:(s*1.28+r)%1,fade=clamp((smoke?9:6)-s)
if(spark){
m.position.set(x*s,y*s-15*s*s,z*s);m.scale.set(.28,.76,1);m.material.color.setRGB(1,.34+r*.56,.06);m.material.opacity=clamp(1.45-s);m.visible=m.position.y>-.8&&s<1.5;continue}
let spread=smoke?.18:.085+.22*k
m.position.set(x*spread+a*wind*.16,a*(smoke?22:8)+q*2,z*spread)
m.material.rotation=q*6+s*(r-.5)
m.scale.setScalar(smoke?9+15*a:8+12*k+4*q)
if(smoke){m.material.color.setScalar(.025+.095*q);m.material.opacity=clamp(s*3)*sin(PI*a)*.72*fade}
else{m.material.color.setRGB(1,.12+.58*(1-a),.012+.08*k);m.material.opacity=(1-a)*fade}}
if(s>9)fire.visible=false}
