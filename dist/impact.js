const wreck=group(scene),wreckPart=[],foamMaterial=new T.PointsMaterial({map:glowMap,size:2.7,transparent:true,depthWrite:false,opacity:.82,color:0xe1f8ff})
let waterHit=false
const droplets=2200,dropletGeo=new T.BufferGeometry(),sprayXYZ=new T.BufferAttribute(new Float32Array(droplets*3),3)
dropletGeo.setAttribute('position',sprayXYZ)
let plume=new T.Points(dropletGeo,foamMaterial);plume.frustumCulled=false;wreck.add(plume)
const launches=Array.from({length:droplets},(_,i)=>{
let a=2*PI*rand(),v=2+rand()**2*17,h=(.5+rand()*.5)*(22-.72*v)
return [v*sin(a),h,v*cos(a),rand()*.27]})
let shardGeo=new T.BoxGeometry(1,1,1)
for(let i=0;i<54;i++){
let part=mesh(wreck,i===0?new T.CylinderGeometry(.5,.5,1,20):shardGeo,new T.MeshPhongMaterial({color:0xbbbbbb,shininess:60}),0,0,0)
wreckPart.push({part})}
function clearImpact(){wreck.visible=false;U.strike.value.z=-1;waterHit=false}
function shatter(){
let {x,y,z}=plane.position
waterHit=height(x,z)<0&&y<=2.25
wreck.visible=true;wreck.position.set(x,waterHit?0:y,z)
plume.visible=waterHit
if(waterHit)U.strike.value.set(x,z,0)
for(let [i,f] of wreckPart.entries()){
let a=rand()*2*PI,v=(3+rand()*14)*(fast?1.31:1),push=Math.min(15,spd*.16)
let h=i<5?1.5+rand()*2:.13+rand()*.68
f.part.scale.set(h,.055+rand()*.15,h*(.18+rand()*.39))
f.part.material.color.set([fast?white:0xd91e1c,0x2d353b,fast?navy:white,0x8a9294][i%4])
f.part.position.set(rand()*3-1.5,waterHit?1:0,rand()*3-1.5)
f.part.rotation.set(pitch,-heading,bank)
f.v=V(cos(a)*v+sin(heading)*push,3+rand()*(waterHit?7:12),sin(a)*v-cos(heading)*push)
f.spin=V(rand()*7-3.5,rand()*8-4,rand()*9-4.5)
f.float=i%3!==1;f.landed=false;f.part.visible=true}
if(waterHit)splashAudio();else boom()}
function splashAudio(){
if(!activeAudio())return
tone(88,24,.85,.38)
let buf=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate),a=buf.getChannelData(0)
for(let i=0;i<a.length;i++){
let t=i/audio.sampleRate;a[i]=(Math.random()*2-1)*(.6*exp(-t*2)+.75*sin(Math.min(1,t)*2.5)*exp(-t*.85)+.32*exp(-((t-1.65)**2)*3))}
let src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain()
filter.type='lowpass';filter.frequency.setValueAtTime(390,audio.currentTime);filter.frequency.linearRampToValueAtTime(5300,audio.currentTime+.44);filter.frequency.exponentialRampToValueAtTime(360,audio.currentTime+3.7)
src.buffer=buf;gain.gain.value=.006*volume;src.connect(filter).connect(gain).connect(audio.destination);src.start()}
function impactStep(s,dt){
let origin=wreck.position
if(waterHit){
U.strike.value.z=s
plume.visible=s<4.7
if(plume.visible){
for(let i=0;i<droplets;i++){
let [vx,vy,vz,delay]=launches[i],age=s-delay,d=(1-exp(-age*.66))*1.52
let h=age*(vy-4.905*age)
sprayXYZ.setXYZ(i,(vx+sin(heading)*5)*d,h<0?-30:h,(vz-cos(heading)*5)*d)}
sprayXYZ.needsUpdate=true;foamMaterial.opacity=.86*clamp((4.6-s)*.55);foamMaterial.size=1.45+1.38*exp(-s*.83)}
}
if(s>19){wreck.visible=false;U.strike.value.z=-1;return}
for(let f of wreckPart){
let part=f.part,p=part.position
if(!part.visible)continue
if(f.landed){
if(f.float&&waterHit){p.y=.09+.19*sin(U.tm.value*1.76+p.x*.16)+.095*cos(U.tm.value*1.13+p.z*.18);part.rotation.z=.16*sin(s*1.5+p.x);p.x+=dt*wind*.023}
continue}
f.v.y-=dt*9.81;p.addScaledVector(f.v,dt)
part.rotation.x+=dt*f.spin.x;part.rotation.y+=dt*f.spin.y;part.rotation.z+=dt*f.spin.z
let bed=Math.max(0,height(origin.x+p.x,origin.z+p.z))-origin.y
if(p.y<bed+.08&&f.v.y<0){
if(waterHit&&bed===0){f.landed=true;part.rotation.x=0;part.visible=f.float}
else{p.y=bed+.1;f.v.y*=-.27;f.v.x*=.53;f.v.z*=.53;f.spin.multiplyScalar(.42)
if(f.v.y<1){f.landed=true;part.rotation.x=part.rotation.z=0}}
}}
}
