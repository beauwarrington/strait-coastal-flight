// Cockpit surface treatments, trim and curved glazing, in millimetres.
const hideMat=trimMat(0x222625,12,0x393f42),brass=trimMat(0xad864a,47,0xeee1cc)
const edgePaint=trimMat(0xda9f33),coolTrim=trimMat(0x53616a,33),darkTrim=trimMat(0x171c21,20)
let detailSeed=7821
function speck(){detailSeed=detailSeed*16807%2147483647;return detailSeed/2147483647}
const etched=surfaceMap(512,512,(c,w,h)=>{
 let pixels=c.createImageData(w,h)
 for(let i=0;i<w*h;i++){
  let x=i%w,y=floor(i/w),v=speck(),p=90+122*v
  pixels.data.set([p,125+63*sin(.71*x+.24*sin(y))+.22*p,v>0.995?245:0,255],4*i)
 }
 c.putImageData(pixels,0,0)
 c.strokeStyle='rgba(255,255,230,.26)';c.lineWidth=.74
 for(let j=0;j<360;j++){
  let x=speck()*w,y=speck()*h
  c.beginPath();c.moveTo(x,y);c.lineTo(x+speck()*18,y+speck()*2);c.stroke()
 }
})
etched.colorSpace=T.NoColorSpace;etched.wrapS=etched.wrapT=T.RepeatWrapping
for(let m of [hideMat,leather,carbon,steel,nightBlue,metal,faceMetal,cream,coolTrim,darkTrim]){
 let brushed=m===metal||m===steel||m===coolTrim
 m.map=null;m.bumpMap=null
 m.onBeforeCompile=program=>{
  program.uniforms.finishTex={value:etched}
  program.vertexShader='varying vec2 trimCoord;\n'+program.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec3 major=abs(normal);
   trimCoord=(major.y>major.x&&major.y>major.z?position.xz:major.x>major.z?position.zy:position.xy);`)
  program.fragmentShader='varying vec2 trimCoord;uniform sampler2D finishTex;\n'+program.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 finish=texture2D(finishTex,trimCoord*${brushed?'vec2(.0015,.012)':'vec2(.0037)'}).rgb;
   diffuseColor.rgb*=${brushed?'(.78+.32*finish.g+.14*finish.r)':'(.69+.5*finish.r)'};
   diffuseColor.rgb+=.022*finish.b;`)
 }
 m.customProgramCacheKey=()=>brushed?'machined':'grained';m.needsUpdate=true
}
function cabinTrim(root,jet,mil){
 const trim=group(root)
 let width=mil?329:671
 for(let side of [-1,1]){
  const rail=group(trim,side*width,mil?-167:-148,mil?-519:-672)
  rail.rotation.y=-side*(mil?.28:.17)
  // Recessed master caution switch, guarded toggles and knurled fasteners.
  rounded(rail,seal,0,0,-19,77,46,19,7)
  rounded(rail,coolTrim,0,0,0,71,40,4,6)
  rounded(rail,darkTrim,0,0,5,63,32,4,4)
  labelStrip(rail,0,7,10,52,10,side<0?'MASTER':'ICE',true)
  plaque(rail,0,-7,11,53,10,side<0?'CAUTION':'PROTECT','#fff2d8',side<0?'#8a4815':'#194439')
  for(let k of [-1,1])stud(rail,32*k,0,7,2.5)
  const sidewall=group(trim,side*(mil?392:685),mil?-225:-282,mil?-357:-482)
  sidewall.rotation.y=-side*1.18
  rounded(sidewall,hideMat,0,0,-32,297,91,28,18)
  tube(sidewall,metal,[[-92,-6,3],[-75,9,36],[0,9,42],[75,9,36],[92,-6,3]],6)
  rod(sidewall,seal,V(-58,10,42),V(58,10,42),9)
  for(let j=-6;j<=6;j++)ring(sidewall,steel,j*8,10,42,9,.78).rotation.y=PI/2
  for(let k of [-1,1]){front(sidewall,steel,k*94,-6,1,14,8);stud(sidewall,k*94,-6,7,5)}
  let base=group(trim,side*(mil?407:631),mil?-320:-344,mil?-490:-705)
  base.rotation.y=-side*.4
  rounded(base,carbon,0,0,-23,68,120,21,8)
  for(let j=0;j<3;j++){
   let y=34-j*34
   front(base,steel,-12,y,3,9,5,6);rod(base,metal,V(-12,y,5),V(-12,y+7,24),2.5)
   front(base,j===1?redSwitch:cream,-12,y+7,24,4,9)
   plaque(base,13,y,4,23,8,['BUS','PITOT','NAV'][j])
  }
  for(let k of [-1,1])rod(base,metal,V(k*29,-50,5),V(k*29,50,5),2.5)
  if(!mil){
   const visor=group(trim,side*365,277,-593)
   tube(visor,steel,[[-112,45,0],[-92,13,0],[95,13,0],[115,45,0]],5)
   rounded(visor,hideMat,0,9,-16,342,55,16,12)
   labelStrip(visor,0,9,4,145,19,jet?'OXYGEN   /   AUTO':'CABIN   /   AIR')
   for(let k of [-1,1])dialKnob(visor,k*126,6,6,14)
   let pillar=group(trim,side*666,36,-725)
   pillar.rotation.x=.56
   rounded(pillar,hideMat,0,0,-22,53,324,38,21)
   for(let j=-2;j<=2;j++){front(pillar,metal,0,j*68,18,7,3);stud(pillar,0,j*68,20,5)}
  }else{
   tube(trim,metal,[[side*345,-157,-565],[side*365,-111,-598],[side*374,-53,-620]],4)
   for(let i=0;i<5;i++)rod(trim,i%2?edgePaint:seal,V(side*346,-151+i*9,-554-i*6),V(side*351,-142+i*9,-560-i*6),5)
  }
 }
 // Segmented stitching and dash defroster slots.
 for(let s of [-1,1]){
  for(let i=0;i<(mil?22:42);i++){
   let x=s*(18+13*i),y=mil?-177-10*(i/22)**3:-159-26*(i/42)**4
   box(trim,jet?coolTrim:brass,x,y,mil?-539:-686-30*(i/42)**2,7,1.2,1.6)
  }
  let vent=group(trim,s*(mil?255:409),mil?-157:-142,mil?-681:-806)
  rounded(vent,steel,0,0,-18,124,25,24,6)
  for(let j=-7;j<=7;j++)box(vent,seal,j*7,0,8,3,15,4).rotation.z=.23
 }
 batchCabin(trim)
}
cabinTrim(trainer,false,false);cabinTrim(executive,true,false);cabinTrim(navalPit,true,true)
const solarPower={value:0},sunUV={value:new T.Vector2()},glassPanes=[]
function windscreen(root,mil,jet){
 const geo=new T.PlaneGeometry(1,1,84,25),pos=geo.attributes.position,uv=geo.attributes.uv
 for(let i=0;i<pos.count;i++){
  let a=(uv.getX(i)-.5)*3.94,v=uv.getY(i),y=mix(-269,mil?525:395,v)
  let radius=mil?535-131*v*v:754-35*v
  let z=mil?1075-405*v*v:(jet?1320:1100)-485*v
  pos.setXYZ(i,sin(a)*radius,y,-z*cos(a))
 }
 geo.computeVertexNormals()
 let instrument=null
 root.traverse(m=>{
  let map=m.material?.map
  if(map&&m.material.isMeshBasicMaterial&&!m.material.transparent&&map.image?.width>300&&(!instrument||map.image.width>instrument.image.width))instrument=map
 })
 const mat=new T.ShaderMaterial({
 uniforms:{...U,solarPower,sunUV,etch:{value:etched},refPanel:{value:instrument||grain},military:{value:+mil}},
 transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
 vertexShader:`varying vec3 wPos,wNormal;varying vec2 st;
 void main(){st=uv;vec4 w=modelMatrix*vec4(position,1.);wPos=w.xyz;wNormal=mat3(modelMatrix)*normal;
 gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`varying vec3 wPos,wNormal;varying vec2 st;
 uniform vec3 sun;uniform vec2 sunUV,screen,airDrift;uniform sampler2D etch,refPanel,bankMap,vapor;
 uniform float day,dusk,solarPower,military,wetGlass,glassFlow;
 // Pane-space rivulets with a bright meniscus, dark lower edge and fading trails.
 float hashDrop(vec2 a){return fract(sin(dot(a,vec2(43.179,89.21)))*17239.73);}
 vec3 droplets(vec2 uv,float speed){
  float lane=floor(uv.x);
  float phase=glassFlow*speed*(.36+.96*hashDrop(vec2(lane,1.)));
  uv.y+=phase;
  vec2 id=floor(uv),q=fract(uv)-.5;
  float seed=hashDrop(id);
  q.x+=.49*(seed-.5)+.059*sin(phase*2.+id.x+q.y*3.);
  q.y+=.29*(hashDrop(id.yx+5.)-.5);
  float size=.047+.098*seed;
  vec2 pos=q*vec2(1.,.78)/size;
  float radius=length(pos);
  float drop=(1.-smoothstep(.83,1.05,radius))*smoothstep(.16,.36,seed);
  float edge=smoothstep(.52,.98,radius);
  float shine=exp(-19.*dot(pos-vec2(-.29,.41),pos-vec2(-.29,.41)))+.48*edge*max(0.,-pos.y);
  float trail=(1.-smoothstep(.015,.043,abs(q.x)))*smoothstep(.0,.18,q.y)*(1.-smoothstep(.2,.48,q.y))*smoothstep(.6,.91,seed);
  return vec3(shine*drop+.072*trail,drop*(.13+.48*edge)+.12*trail,drop);
 }

 void main(){
 vec3 ray=normalize(wPos-cameraPosition),N=normalize(wNormal);
 vec3 reflected=reflect(ray,N);
 float edge=pow(1.-min(1.,abs(dot(ray,N))),2.);
 vec2 xy=gl_FragCoord.xy/screen;
 float alignment=max(dot(ray,sun),0.);
 float sunVis=solarPower*(1.-texture2D(bankMap,clamp(sunUV,vec2(.001),vec2(.999))).a);
 vec2 q=reflected.xz/(.2+abs(reflected.y))*.064-airDrift*.000106;
 float bank=smoothstep(.37,.77,texture2D(vapor,q).r);
 vec3 skyTint=mix(vec3(.17,.42,.69),vec3(.92,.92,.88),bank);
 vec3 environment=mix(vec3(.085,.145,.14),skyTint,smoothstep(-.11,.24,reflected.y));
 vec3 scratch=texture2D(etch,st*vec2(4.6,1.7)).rgb;
 vec2 panel=vec2((st.x-.5)*(military>.5?4.2:5.6)+.5,1.26-st.y*3.1);
 panel+=.11*(ray.xy+reflected.xy);
 vec2 falloff=smoothstep(vec2(0.),vec2(.13),panel)*smoothstep(vec2(0.),vec2(.13),1.-panel);
 vec3 instruments=texture2D(refPanel,vec2(1.-panel.x,panel.y)).rgb*falloff.x*falloff.y;
 vec3 tint=mix(vec3(.7,.87,1.),vec3(1.,.61,.26),dusk);
 vec3 value=environment*(.025+edge*.23)*day+instruments*(.095+.08*(1.-day));
 float glare=pow(alignment,13.)*.17+pow(alignment,105.)*.43+pow(alignment,950.)*1.08;
 float glint=pow(max(0.,dot(reflected,sun)),260.);
 vec2 delta=(xy-sunUV)*vec2(screen.x/screen.y,1.);
 float star=exp(-abs(delta.y)*440.-abs(delta.x)*6.)+.55*exp(-abs(delta.x)*490.-abs(delta.y)*14.);
 vec2 ghost=xy-.5+(sunUV-.5)*.51;
 float halo=exp(-abs(length(ghost*vec2(screen.x/screen.y,1.))-.054)*300.);
 value+=tint*sunVis*(glare*(.8+.47*scratch.r+1.7*scratch.b)+.44*star+glint*.38+.027*halo);
 value+=vec3(.34,.66,.94)*.022*sunVis*exp(-length(ghost)*12.);
 float alpha=.028+edge*.14;
 if(wetGlass>.001){
  vec3 bead=droplets(st*vec2(116.,28.),1.)+.64*droplets(st*vec2(218.,51.)+7.52,.57);
  value+=wetGlass*(bead.x*vec3(.81,.93,1.)*(.24+.76*day)+bead.z*environment*.115);
  alpha=min(.9,alpha+wetGlass*bead.y);
 }
 gl_FragColor=vec4(value,alpha);
 }`,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor
 })
 const pane=mesh(root,geo,mat,0,0,0)
 pane.renderOrder=-3;glassPanes.push(pane)
}
windscreen(trainer,false,false);windscreen(executive,false,true);windscreen(navalPit,true,true)
function glazingStep(dt){
 if(!cabin.visible)return
 let sun=U.sun.value,p=cam.position,screenSun=p.clone().addScaledVector(sun,5000).project(cam)
 sunUV.value.set(.5+.5*screenSun.x,.5+.5*screenSun.y)
 let bright=U.day.value*clamp(sun.y*15)*(1-.81*U.cloud.value)
 if(screenSun.z>1||!Number.isFinite(screenSun.x)){bright=0;sunUV.value.set(-3,-3)}
 for(let r=8;bright>0&&r<5200;r*=1.36){
  if(height(p.x+sun.x*r,p.z+sun.z*r)>p.y+sun.y*r){bright=0;break}
 }
 solarPower.value=mix(solarPower.value,bright,1-exp(-dt*14))
}
// The attitude glass and display covers catch a moving strip of sky.
const opticCover=new T.ShaderMaterial({
 uniforms:{sun:U.sun,solarPower,day:U.day},
 transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`varying vec3 eyeRay,wn;varying vec2 st;
 void main(){st=uv;vec4 w=modelMatrix*vec4(position,1.);eyeRay=w.xyz-cameraPosition;wn=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`uniform vec3 sun;uniform float solarPower,day;varying vec3 eyeRay,wn;varying vec2 st;
 void main(){
 vec3 n=normalize(wn+length(wn)*vec3(st-.5,0.)*.17),v=normalize(eyeRay);
 vec3 r=reflect(v,n);
 float horizon=smoothstep(.0,.23,r.y);
 float sheen=pow(max(0.,dot(r,sun)),105.)*solarPower;
 float strip=exp(-abs(st.y-st.x*.21-.61-r.y*.39)*11.);
 gl_FragColor=vec4(vec3(.49,.73,.92)*(.021+.072*horizon+.069*strip)*day+vec3(.71,.51,.28)*sheen,1.);
 }`})
cabin.traverse(part=>{if(part.material===lens)part.material=opticCover})
