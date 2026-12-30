const wreck=group(scene),wreckPart=[],foamMaterial=new T.PointsMaterial({map:glowMap,size:2.7,transparent:true,depthWrite:false,opacity:.82,color:0xe1f8ff})
let waterHit=false
const droplets=2200,dropletGeo=new T.BufferGeometry(),sprayXYZ=new T.BufferAttribute(new Float32Array(droplets*3),3)
dropletGeo.setAttribute('position',sprayXYZ)
let plume=new T.Points(dropletGeo,foamMaterial);plume.frustumCulled=false;wreck.add(plume)
const launches=Array.from({length:droplets},(_,i)=>{
let a=2*PI*rand(),v=2+rand()**2*17,h=(.5+rand()*.5)*(22-.72*v)
return [v*sin(a),h,v*cos(a),rand()*.27]})
let shardGeo=new T.BoxGeometry(1,1,1)
const rotorRim=new T.TorusGeometry(.38,.115,8,22),cowling=new T.CylinderGeometry(.42,.49,1,14,1,true,0,4.8)
let torn=new T.Shape()
torn.moveTo(-.52,-.3);torn.lineTo(.24,-.46);torn.lineTo(.55,.38);torn.lineTo(-.21,.5);torn.lineTo(-.33,.13);torn.lineTo(-.43,.21);torn.closePath()
let airfoilShard=new T.ExtrudeGeometry(torn,{depth:.065,bevelEnabled:false})
airfoilShard.rotateX(PI/2)

for(let i=0;i<93;i++){
let part=mesh(wreck,i===0?cowling:i===1?rotorRim:i<19?airfoilShard:shardGeo,new T.MeshPhongMaterial({color:0xbbbbbb,shininess:60,side:T.DoubleSide}),0,0,0)
wreckPart.push({part})}
function clearImpact(){U.blastLight.value.w=0;wreck.visible=false;U.strike.value.z=-1;waterHit=false}
function shatter(){
 strikeEnergy=clamp(.26+Math.hypot(spd,vertical*1.8)/85+(fast?.16:0),.4,1.74)
 carry=clamp(spd*.29,1,34);impactDir=heading-slip
let {x,y,z}=plane.position
waterHit=height(x,z)<0&&y<=2.25
wreck.visible=true;wreck.position.set(x,waterHit?0:y,z)
embers.forEach(m=>m.visible=!waterHit);plume.visible=waterHit
if(waterHit)U.strike.value.set(x,z,0)
for(let [i,f] of wreckPart.entries()){
let a=rand()*2*PI,v=(3+rand()*14)*strikeEnergy,push=carry*(.4+.6*rand())
let h=i<5?1.5+rand()*2:.13+rand()*.68
f.part.scale.set(h,i<19?h*.71:.055+rand()*.15,h*(.18+rand()*.39))
if(i===1)f.part.scale.setScalar(.86)
if(i===0)f.part.scale.setScalar(fast?1.66:.94)
f.part.material.color.set(i<2?0x424348:[[0xd91e1c,white,white,0x086779,0xffae32,0x536577][chosenPlane]??0x839498,0x2d353b,fast?navy:white,0x8a9294][i%4])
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
plume.visible=s<5.8
if(plume.visible){
for(let i=0;i<droplets;i++){
let [vx,vy,vz,delay]=launches[i],age=s-delay,d=(1-exp(-age*.66))*1.52
let h=age*(vy*sqrt(strikeEnergy)-4.905*age)
sprayXYZ.setXYZ(i,(vx+sin(impactDir)*carry*.65)*d,h<0?-30:h,(vz-cos(impactDir)*carry*.65)*d)}
sprayXYZ.needsUpdate=true;foamMaterial.opacity=.86*clamp((5.75-s)*.55);foamMaterial.size=1.45+1.38*exp(-s*.83)}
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
// Fractal alpha masks break up the edge of each rolling fire and soot plume.
function plumeMask(offset){
 let canvas=document.createElement('canvas');canvas.width=canvas.height=192
 let ctx=canvas.getContext('2d'),image=ctx.createImageData(192,192)
 for(let y=0;y<192;y++)for(let x=0;x<192;x++){
 let u=x/96-1,v=y/96-1
 let n=.48*noise(u*3+offset,v*3)+.27*noise(u*7,v*7+offset)+.16*noise(u*16,v*16)+.09*noise(u*39+offset,v*39)
 let alpha=clamp((1-hypot(u,v))*2.9+1.7*(n-.72))*clamp((1-hypot(u,v))*6)
 image.data.set([255,255,255,255*alpha*(.32+.68*n)],4*(y*192+x))}
 ctx.putImageData(image,0,0);return new T.CanvasTexture(canvas)
}
const plumeTextures=[plumeMask(8),plumeMask(31),plumeMask(54)]
pieces.forEach(({m,spark},i)=>{if(!spark)m.material.map=plumeTextures[i%3]})
const groundDust=[]
for(let i=0;i<36;i++){
 let m=new T.Sprite(new T.SpriteMaterial({map:plumeTextures[i%3],color:0xb79c76,opacity:0,transparent:true,depthWrite:false}))
 fire.add(m);groundDust.push(m)}
let strikeEnergy=1,carry=0,impactDir=0
function blast(s){
 let e=strikeEnergy,flashPeak=exp(-s*8),fuel=clamp((e-.48)*1.8)
 flash.intensity=e*(2700*flashPeak+fuel*(144+50*sin(19*s)+37*sin(43*s))*clamp(7-s))
 for(let i=0;i<groundDust.length;i++){
 let m=groundDust[i],a=i*2.39996,r=(1-exp(-s*2.1))*(8+i%9)*e,travel=carry*(1-exp(-s*.86))
 m.position.set(sin(a)*r+sin(impactDir)*travel+wind*.08*s,s*(.45+i%4*.36)-.7,cos(a)*r-cos(impactDir)*travel)
 m.scale.setScalar(e*(1+s*3.2));m.material.opacity=.54*exp(-s*.8)*clamp(s*12)
 }
 for(let {m,smoke,spark,x,z,y,r,q} of pieces){
 let spread=e*(1-exp(-s*4)),drift=carry*(1-exp(-1.2*s))
 if(spark){
 let age=Math.max(0,s-r*.14),d=(1-exp(-age*1.35))*.74
 m.position.set((x*e+sin(impactDir)*carry)*d,y*age*e-6.4*age*age,(z*e-cos(impactDir)*carry)*d)
 m.scale.set(.12,.15+.84*exp(-age*1.2),1);m.material.rotation=-x*.068
 m.material.color.setRGB(1,.25+.72*exp(-age*2),.08);m.material.opacity=clamp(2-age);m.visible=m.position.y>-.68&&age<2;continue}
 let age=Math.max(0,s-.13*q),duration=smoke?5.45:1.18
 let cycle=(r+age/duration)%1,rise=Math.min(cycle,age/duration)
 let cone=smoke?.12+.42*rise:.12+.16*exp(-age*3)
 let travel=drift*(.15+.77*q),gust=windNow*.23*rise*duration
 m.position.set(x*cone*spread+sin(impactDir)*travel+gust+sin(q*17+age)*rise,
  spread*(q*2+rise*(smoke?29:9)),z*cone*spread-cos(impactDir)*travel)
 m.material.rotation=q*6+age*(r-.48)*1.6
 m.scale.setScalar(e*(smoke?4+16*rise:2+6*exp(-age*2)+4*q)*clamp(age*12))
 if(smoke){
 let gray=.045+.12*q+.11*rise
 m.material.color.setRGB(gray+.55*exp(-age*2),gray+.12*exp(-age*3),gray*.95)
 m.material.opacity=clamp(s*2)*sin(PI*cycle)*.81*clamp((15-s)/6)*(.55+.45*fuel)
 }else{
 let hot=exp(-age*4)
 m.material.color.setRGB(1,.12+.56*(1-cycle)+.31*hot,.03+.63*hot)
 m.material.opacity=(1-cycle)*clamp((10-s)/5)*(.52+.48*clamp(s-1))*(.7+.3*sin(19*s+x))*fuel
 }}
 ignition(s);if(s>15){fire.visible=false;U.blastLight.value.w=0}
}

// A rolling combustion front with cooler carbon pockets and ballistic cinders.
const blastGeo=new T.IcosahedronGeometry(1,9)
const blastVertex=`uniform float age,phase;varying vec3 localP,faceN;
void main(){
 vec3 p=position;
 float t=age*2.7+phase;
 float swirl=sin(p.y*5.+t)*sin(p.x*7.+p.z*3.+t*.3)*cos(p.z*5.-t);
 float billow=sin(12.*p.z+t)*sin(p.y*14.-t)*sin(p.x*10.);
 p*=1.+.18*swirl+.079*billow;
 localP=p;faceN=normalMatrix*normal;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`
const blastFragment=`uniform float age,phase,life;uniform sampler2D noiseTex;varying vec3 localP,faceN;
void main(){
 float a=age/life;
 vec3 p=localP*.161-vec3(0.,age*.19,0.);
 vec2 uv=p.xy+p.z*vec2(.67,-.53)+phase;
 vec2 warp=vec2(texture2D(noiseTex,uv*.82).r,texture2D(noiseTex,p.zy+phase).r)-.5;
 float field=texture2D(noiseTex,uv+warp*.096).r*.55+texture2D(noiseTex,p.zy*2.34+warp*.17).r*.32+texture2D(noiseTex,p.xz*5.3+age*.14).r*.13;
 float rim=1.-abs(normalize(faceN).z);
 float heat=clamp(.98-1.13*a+(field-.49)*2.2-.24*rim-.10*localP.y,0.,1.);
 vec3 soot=vec3(.058,.047,.044)+vec3(.14,.125,.112)*(.5+.5*localP.y)*field;
 vec3 c=mix(soot,vec3(.85,.105,.01),smoothstep(.04,.45,heat));
 c=mix(c,vec3(1.,.69,.09),smoothstep(.37,.77,heat));
 c=mix(c,vec3(1.,.986,.81),smoothstep(.72,.99,heat));
 float opacity=smoothstep(.0,.05,a)*(1.-smoothstep(.57,1.,a))*(1.-smoothstep(.54,.99,rim+.29*(.5-field)));
 gl_FragColor=vec4(c,opacity);
}`
const rollingFire=Array.from({length:12},(_,i)=>{
 let mat=new T.ShaderMaterial({uniforms:{age:{value:0},phase:{value:.27*i},life:{value:1.3+.39*(i%4)},noiseTex:U.vapor},
 vertexShader:blastVertex,fragmentShader:blastFragment,transparent:true,depthWrite:false})
 let m=mesh(fire,blastGeo,mat,0,0,0)
 m.renderOrder=1;return m
})
const coreFlash=new T.Sprite(new T.SpriteMaterial({map:glowMap,transparent:true,blending:T.AdditiveBlending,depthWrite:false,color:0xffc36a}))
fire.add(coreFlash);coreFlash.renderOrder=3
const sparksN=320,sparkField=new T.BufferGeometry()
const sparkPos=new T.BufferAttribute(new Float32Array(sparksN*6),3)
const sparkCol=new T.BufferAttribute(new Float32Array(sparksN*6),3)
sparkField.setAttribute('position',sparkPos);sparkField.setAttribute('color',sparkCol)
const splinters=new T.LineSegments(sparkField,new T.LineBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
splinters.frustumCulled=false;splinters.renderOrder=2;fire.add(splinters)
const jetsOfSparks=Array.from({length:sparksN},(_,i)=>{
 let angle=i*2.399963,r=9+rand()*44
 return [sin(angle)*r,rand()**2*33+2,cos(angle)*r,rand()*.35,.45+rand()*1.67]
})
const embers=Array.from({length:16},(_,i)=>{
 let m=new T.Sprite(new T.SpriteMaterial({map:glowMap,color:0xff802b,blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
 m.renderOrder=2;wreck.add(m);return m
})
function ignition(s){
 let e=strikeEnergy,dirX=sin(impactDir),dirZ=-cos(impactDir),fuel=clamp((e-.35)*1.9)
 let secondary=exp(-(((s-.82)/.17)**2))*fuel
 let burst=exp(-s*8.2)+.33*secondary
 flash.intensity+=e*(5400*burst+490*exp(-s*1.6))*fuel
 coreFlash.position.set(dirX*carry*.2,e*2.8,dirZ*carry*.2)
 coreFlash.scale.setScalar(e*(26+21*exp(-s*4)));coreFlash.material.opacity=fuel*burst*1.96
 U.blastLight.value.set(fire.position.x,fire.position.y+2,fire.position.z,fuel*e*(burst*2.7+.41*exp(-s*.68)))
 for(let [i,m] of rollingFire.entries()){
  let a=i*2.39996,age=s-(i<8?.023*i:.57+.062*(i-8))
  m.visible=fuel>.02&&age>0&&age<m.material.uniforms.life.value
  if(!m.visible)continue
  m.material.uniforms.age.value=age
  let swell=1-exp(-age*5),radius=e*(i?2.45+i%4*.74:5.3)*swell*(1+age*.32)*(.55+.45*fuel)
  let drift=carry*swell*(i<8?.17+.063*i:.81),r=i?swell*e*(2+i%5):0
  m.position.set(dirX*drift+sin(a)*r+windNow*.14*age,e*(.38+age*(2.2+i%4)+swell*(i%3)),dirZ*drift+cos(a)*r)
  m.rotation.set(a+age*.77,age*(i%2?1:-1)*.56,age*.41)
  m.scale.set(radius,radius*(.92+age*.24),radius)
 }
 splinters.visible=s<2.6
 if(splinters.visible){
 for(let i=0;i<sparksN;i++){
  let [x,y,z,delay,lifetime]=jetsOfSparks[i],age=s-delay
  for(let j=0;j<2;j++){
   let a=Math.max(0,age-j*.044),drag=(1-exp(-a*1.5))/1.5,h=y*a*sqrt(e)-6.2*a*a
   let intensity=age<0||h< -1?0:clamp((lifetime-age)*2)*(j?.08:1)
   sparkPos.setXYZ(i*2+j,(x*e+dirX*carry)*drag,h,(z*e+dirZ*carry)*drag)
   sparkCol.setXYZ(i*2+j,intensity,intensity*(.28+.62*exp(-age*3)),intensity*.17)
  }
 }
 sparkPos.needsUpdate=sparkCol.needsUpdate=true
 }
 for(let [i,m] of embers.entries()){
  let f=wreckPart[i];m.position.copy(f.part.position)
  m.material.opacity=fuel*clamp(3+i%3-s)*(.73+.24*sin(41*s+i))
  m.scale.setScalar((1.1+i%4*.44)*e)
 }
}
