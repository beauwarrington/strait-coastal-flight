// The ribbon stays aligned with the optical axis and faces the viewer.
U.tower.value.copy(beacon.position).add(V(0,54,0))
const ribbon=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
 uniforms:U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
 vertexShader:`uniform vec3 tower,sweep;varying vec2 st;
 void main(){st=uv;vec3 across=normalize(cross(sweep,cameraPosition-tower));
 vec3 v=tower+sweep*(uv.x*680.)+across*position.y*(10.+uv.x*126.);
 gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`,
 fragmentShader:`uniform float fog,day,cloud;uniform vec3 tower,sweep;varying vec2 st;
 void main(){float u=st.x,f=abs(st.y-.5)*2.;
 float focus=pow(max(0.,dot(normalize(cameraPosition-tower),sweep)),14.);
 float beam=(.062+.35*(1.-day)+.14*cloud+.42*focus)*exp(-u*3.2)*(1.-smoothstep(.6,1.,u));
 float fade=exp(-fog*length(cameraPosition-tower)*.55);
 gl_FragColor=vec4(1.,.83,.53,beam*fade*(.56*exp(-f*f*19.)+.44*exp(-f*f*4.)));}`}))
ribbon.frustumCulled=false;scene.add(ribbon)
function glowTexture(){
let a=document.createElement('canvas');a.width=a.height=128;let ctx=a.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
for(let [r,k] of [[0,1],[.08,.98],[.18,.48],[.35,.21],[.61,.066],[1,0]])g.addColorStop(r,'rgba(255,255,255,'+k+')')
ctx.fillStyle=g;ctx.fillRect(0,0,128,128);return new T.CanvasTexture(a)}
const glowMap=glowTexture()
function bloom(x,y){let m=new T.Sprite(new T.SpriteMaterial({map:glowMap,color:0xffcb74,blending:T.AdditiveBlending,depthWrite:false,transparent:true,fog:false}));scene.add(m);m.scale.set(x,y,1);return m}
const halo=bloom(68,68),flare=bloom(150,7),lanternLight=new T.PointLight(0xffac53,125,44,1.65)
beam.add(lanternLight);lanternLight.position.set(0,0,5)
const eye=V(),tip=V()
function optics(s){
let a=s*.68;beam.rotation.y=a;U.sweep.value.set(sin(a),-.105,cos(a)).normalize()
eye.copy(cam.position).sub(U.tower.value);let distance=eye.length();eye.normalize()
let aim=Math.pow(Math.max(0,eye.dot(U.sweep.value)),35),dark=1-U.day.value,fade=exp(-distance*U.fog.value*.69)
halo.position.copy(U.tower.value).addScaledVector(eye,5);flare.position.copy(halo.position)
halo.scale.setScalar(37+dark*53+aim*64)
halo.material.opacity=(.43+dark*.58+aim*.95)*fade;flare.material.opacity=(.12+dark*.5+aim)*fade
lanternLight.intensity=15+dark*120+aim*46
lamp.color.setRGB(1,.71+.28*aim,.29+.52*aim)
}
// Sea spray rises at breaking waves. Wing vortices drift away in world space.
let spray=[]
for(let i=0;i<7500;i++){
let x=rand()*3400-1550,z=rand()*3200-1700
if(i<2400){x=rand()*340+77;z=rand()*360+20}
let h=height(x,z)
if(h<0&&h> -7)spray.push([x,z,rand()*8,rand()*5+1])}
function motes(count){
let geo=new T.BufferGeometry
for(let [name,k] of [['position',3],['alpha',1],['size',1]])geo.setAttribute(name,new T.BufferAttribute(new Float32Array(k*count),k))
let m=new T.Points(geo,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,
vertexShader:`attribute float alpha,size;uniform float fog,day;varying float amount;
void main(){vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;
gl_PointSize=clamp(size*880./max(.1,-v.z),1.,105.);amount=alpha*(.15+.85*day)*exp(-length(v.xyz)*fog);}`,
fragmentShader:`varying float amount;void main(){vec2 uv=gl_PointCoord-.5;gl_FragColor=vec4(.88,.955,1.,amount*pow(max(0.,1.-4.*dot(uv,uv)),2.));}`}))
m.frustumCulled=false;scene.add(m);return geo.attributes}
const foam=motes(spray.length),trail=motes(240),mist=motes(460),ages=new Float32Array(240).fill(9)
let head=0,accum=0,lastT=0
const seeds=Array.from({length:460},()=>[rand(),rand(),rand(),rand()])
function effects(s,dt){
optics(s)
spray.forEach(([x,z,offset,size],i)=>{
let f=(s*.56+offset)%1
foam.position.setXYZ(i,x+f*(wind*.23+3),.4+f*(1-f)*size*4,z+sin(offset)*f*6)
foam.alpha.setX(i,sin(f*PI)*.49);foam.size.setX(i,size*(1+f*2))})
seeds.forEach(([x,y,z,r],i)=>{
let drift=wind*.27+2
let X=((x*840+s*drift-cam.position.x)%840+840)%840-420,Z=((z*840-cam.position.z)%840+840)%840-420
let h=weather===2?y*380:y*50+6
mist.position.setXYZ(i,X+cam.position.x,h+sin(r*8+s*.21)*5,Z+cam.position.z)
mist.alpha.setX(i,(weather===2?.23:weather===3?.115:.047)*(1-smoothstepDistance(X,Z)))
mist.size.setX(i,r*88+28)})
if(t<lastT||!t)ages.fill(9);lastT=t
if(playing){
accum+=dt*75
while(accum>=1){accum--
for(let side of [-1,1]){
let i=head++%240,lag=accum/75
tip.set(side*(fast?7.7:5.46),fast?.18:1.12,fast?2.6:.26).applyQuaternion(plane.quaternion).add(plane.position)
trail.position.setXYZ(i,tip.x-lag*spd*sin(heading)*cos(pitch),tip.y-lag*vertical,tip.z+lag*spd*cos(heading)*cos(pitch));ages[i]=lag}}
}
for(let i=0;i<240;i++){
let a=ages[i]+=playing?dt:0
if(a>1.55){trail.alpha.setX(i,0);continue}
if(playing){trail.position.setX(i,trail.position.getX(i)+dt*(wind*.51+sin(i)*.6));trail.position.setY(i,trail.position.getY(i)-dt*.95)}
trail.alpha.setX(i,(.032+.12*abs(bank)+.07*U.cloud.value)*sin(PI*Math.pow(a/1.55,.54)));trail.size.setX(i,(fast?1.6:.85)+a*1.8)}
for(let g of [trail,mist,foam])for(let a of Object.values(g))a.needsUpdate=true
}
function smoothstepDistance(x,z){return clamp((hypot(x,z)-190)/220)}
