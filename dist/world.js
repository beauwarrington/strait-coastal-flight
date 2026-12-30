const T=THREE,V=(...a)=>new T.Vector3(...a),scene=new T.Scene,cam=new T.PerspectiveCamera(53,1,.15,26000),renderer=createRenderer()
function graphicsNotice(text){
 const boot=document.getElementById('boot')
 boot.classList.remove('ready');boot.style.pointerEvents='auto'
 boot.innerHTML='<em>STRAIT</em><span style="text-align:center;max-width:78vw">'+text+'</span><button style="background:#ffca71;color:#102535;padding:12px">Retry graphics</button>'
 boot.querySelector('button').onclick=()=>{try{localStorage.setItem('strait.graphics','lite')}catch{} location.reload()}
}
function createRenderer(){
 let canvas=document.createElement('canvas')
 try{
  const r=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
  canvas.addEventListener('webglcontextlost',e=>{
   e.preventDefault()
   if(playing)pause(true)
   graphicsNotice('Restoring 3D graphics…')
  })
  canvas.addEventListener('webglcontextrestored',()=>{
   quality=.49;selectedQuality='lite';$('qualityMode').value='lite'
   resize();menuRendered=false
   $('boot').style.pointerEvents='none';$('boot').classList.add('ready')
  })
  return r
 }catch(error){
  graphicsNotice('WebGL is unavailable. Close other 3D tabs or restart your browser, then retry.')
  throw error
 }
}
document.body.prepend(renderer.domElement)
let quality=.74,elapsedBudget=0,sampleCount=0
function resize(){cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?69:53;cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(3,Math.max(1.55,devicePixelRatio*1.15),Math.sqrt(8294400/(innerWidth*innerHeight)))*quality);renderer.setSize(innerWidth,innerHeight)}
onresize=resize;resize()
function adaptQuality(ms){
if(document.hidden||ms<=0)return
elapsedBudget+=Math.min(ms,150);sampleCount++
if(ms>180&&sampleCount>1){quality=Math.max(.47,quality*.76);sampleCount=elapsedBudget=0;resize();return}
if(sampleCount<12||elapsedBudget<850)return
let avg=elapsedBudget/sampleCount,old=quality
if(avg>43)quality=Math.max(.47,quality-.08)
else if(avg<24&&sampleCount>35)quality=Math.min(1,quality+.055)
sampleCount=elapsedBudget=0
if(old!==quality)resize()
}
let seed=457
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const {sin,cos,abs,exp,sqrt,PI,floor,hypot}=Math,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t
let data=Uint8Array.from({length:65536},()=>rand()*256),tex=new T.DataTexture(data,256,256,T.RedFormat);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true
function noise(x,z){let i=floor(x),j=floor(z),u=x-i,v=z-j;u*=u*(3-2*u);v*=v*(3-2*v);let a=(j&255)*256,b=((j+1)&255)*256,c=i&255,d=(i+1)&255;return mix(mix(data[a+c],data[a+d],u),mix(data[b+c],data[b+d],u),v)/255}
const islands=[[247,200,142,162,64],[-350,-650,137,240,75],[1180,-680,440,640,250],[820,810,150,230,98],[1840,200,190,136,90],[2400,1320,550,754,310],[-980,2080,830,500,520],[220,2670,290,540,195],[2130,-2270,580,430,330],[3450,-380,590,790,490]]
// A chain of wind-cut offshore stacks, visible on the navigation map.
islands.push([1650,1660,102,114,194],[1530,1740,72,68,132],[1773,1606,57,71,98],[1838,1536,38,56,66],[1505,1853,42,44,69],[3140,2430,437,294,279],[3910,1600,492,615,590],[4320,950,416,498,445])
const hamlets=[[-520,515,-1],[-306,-648,-1],[747,824,1],[886,-282,1],[-895,-1190,-1]]
function settled(x,z){return hamlets.some(([a,b])=>abs(a-x)<83&&abs(b-z)<101)}
function ridgeLine(z){return -3200+190*sin((z+1600)*PI/1200)}
// The breached rim and its drainage channels share one elevation model.
function cinder(x,z,r,base){
 const a=Math.atan2(z,x),rim=131+10*sin(3*a+.7)+6*sin(7*a)+4*cos(13*a)
 const broken=noise(x/34,z/34)-.5, rubble=noise(x/11,z/11)-.5
 const spine=a+.08*sin(r*.015+3*a)+.07*sin(a*4)
 const ribs=abs(sin(9*spine+.6))*.58+abs(sin(17*spine))*.29+abs(sin(31*spine))*.13
 const flank=Math.max(0,r-rim), d=flank/760
 let crest=572+27*sin(a*3-1)+14*cos(a*7)+10*sin(15*a)+28*broken
 let notch=clamp(1-abs(x+.18*z+4)/39)*clamp(z/65)
 crest-=notch*116
 let bowl=471+Math.max(0,r-rim+50)*.12+clamp((r-rim+48)/48)**1.6*(crest-477)
 let cone=(crest-572)*exp(-flank/154)+572-1.15*flank+.00049*flank*flank
 cone+=clamp(flank/90)*((ribs-.53)*105+74*(noise(x/117,z/117)-.5)+42*broken+16*rubble)
 let rock=r<rim?bowl:cone
 let flow=flowValue(x,z)
 rock=mix(rock,471-Math.max(0,r-108)*.93+broken*4,clamp(flow*1.65)*clamp((r-75)/30))
 return mix(base,Math.max(base,rock),clamp((980-r)/160))
}
function flowValue(x,z){
 if(z<68||z>667)return 0
 let axis=-.18*z+14*sin(z*.031)+7*sin(z*.064)+.13*Math.max(0,z-280)
 let v=x-axis, f=noise(x/17,z/13),w=(9+16*f)*(1-.00096*z)
 let l=1-abs(v)/(w*1.95)
 if(z>200)l=Math.max(l,(1-abs(v-(z-200)*.49-9*sin(z*.087))/(w*1.26))*clamp((485-z)/50))
 if(z>315)l=Math.max(l,(1-abs(v+(z-315)*.58-8*sin(z*.058))/w)*clamp((555-z)/60))
 return clamp(l)*clamp((663-z)/70)*clamp((z-68)/18)
}
// Axial distance is measured downstream. The same profiles drive water, terrain and tree exclusion.
const tarns=[
 {name:'Meridian Lake',x:-1940,z:-1170,y:497,rx:262,rz:166,dir:1,run:1100,lip:650,drop:291},
 {name:'Emerald Tarn',x:3470,z:-410,y:264,rx:143,rz:193,dir:-1,run:570,lip:333,drop:145}
]
function channel(l,u){return l.z+29*sin(u*.016)+16*sin(u*.029+.4)}
function riverLevel(l,u){
 let d=Math.max(0,u-l.rx),span=l.run-l.rx
 return l.y-(l.y-l.drop+8)*d/span-l.drop*clamp((u-l.lip)/39)
}
function watershed(x,z,h,f,exclude=false){
 for(let l of tarns){
  let u=(x-l.x)*l.dir
  if(u< -l.rx-135||u>l.run+55||abs(z-l.z)>l.rz+155)continue
  let r=hypot(u/l.rx,(z-l.z)/l.rz)+.17*(f-.5)+.037*sin(z*.047+x*.024)
  let shore=l.y+clamp((r-.96)*l.rz*.49,-6,47)
  let distance=abs(z-channel(l,u))
  if(exclude){if(r<1.1||u>0&&distance<29)return true;continue}
  h=mix(h,shore,clamp((1.55-r)*2.9))
  if(u>0&&distance<111){
    let bed=riverLevel(l,u)-4+Math.max(0,distance-21)*.72
    let influence=clamp((111-distance)/66)*clamp((l.run+55-u)/60)*clamp(u/85)
    h=mix(h,bed,influence)
  }
 }
 return exclude?false:h
}
function height(x,z){if(Math.max(abs(x),abs(z))>5800)return -160;
let n=noise(x/640,z/640),f=noise(x/214,z/214)*.52+noise(x/81,z/81)*.26+noise(x/32,z/32)*.14+noise(x/14,z/14)*.08
let dist=Math.max(-x-760+sin(z*.003)*235-z*.08,-z-2050+420*cos(x*.003)-x*.37, z-3650-355*sin(x*.003))
let h=Math.min(1.14,(dist+(n-.5)*800+(f-.5)*410)/900)*(132+n*425+f*260)-90
if(z< -1250)h=mix(h,Math.min(h,12+Math.pow(abs(x-295-430*sin(z*.003)+120*(n-.5))/920,1.8)*540+f*54),clamp((-z-1250)/600))
if(x< -1350)h=mix(h,Math.min(h,24+Math.pow(abs(z-280-480*sin(x*.003))/750,1.8)*470+f*62),clamp((-x-1350)/650))
for(let i=0;i<islands.length;i++){let [a,b,w,l,m]=islands[i],dx=(x-a)/w,dz=(z-b)/l;if(abs(dx)<1.7&&abs(dz)<1.7)h=Math.max(h,m*(.83-Math.pow(dx*dx+dz*dz,.72)+.54*(f-.43)))}
// Domain-warped ridges and incised gullies, tapering toward the airfield.
if(h>-25){
 let u=x+156*(n-.5),v=z+144*(f-.5)
 let ridge=1-abs(noise(u/295,v/160)*2-1),ridge2=1-abs(noise((u+v)/98,v/81)*2-1)
 let alpine=clamp((h-16)/190)
 h+=alpine*(86*(ridge**1.55-.39)+27*(ridge2**1.7-.41)+9*(noise(u/35,v/26)-.5))
 h+=clamp((h+25)/34)*(1-alpine)*12*(noise(u/42,v/37)-.5)
}
if(abs(x)<310&&abs(z+1050)<950){let edge=Math.max((abs(x)-69)/145,(abs(z+1050)-763)/129);h=mix(6,h,clamp(edge+(f-.5)*.26*clamp(edge*3)))}
// Grade the apron and excavate the tidal basin west of the eastern island.
h=mix(h,6,clamp(Math.min((x+184)/32,(-x+40)/28,(395-abs(z+1050))/68)))
let harborMask=clamp(Math.min((x-550)/45,(906-x)/55,(195-abs(z+665))/55))
h=mix(h,mix(-19,2.8,clamp((x-759)/20)),harborMask)
for(let i=0;i<hamlets.length;i++){
 let v=hamlets[i],u=(x-v[0])*v[2],along=abs(z-v[1])
 if(abs(u)>106||along>134)continue
 let beach=Math.min(4.1,4.1+.116*(u+24))-.018*Math.max(0,-u-49)**2
 h=mix(h,beach,clamp(Math.min((106-abs(u))/35,(134-along)/38)))
}
if(x< -1820){
 let dx=abs(x-ridgeLine(z)),width=clamp((dx-118)/420)
 let ravine=24+f*37+width**1.45*(235+295*n+f*206+140*noise(x/300,z/320))
 h=mix(h,ravine,clamp((1150-abs(x+3200))/380)*clamp((z+2010)/550))
 h=mix(h,-140,clamp((-z-1510)/630)*clamp((-x-1820)/590))
}
if(x> -1670&&x< -650&&abs(z-1080)<170){
 let line=1080+30*sin((x+1580)*.0156)
 let bed=248-.085*(x+1580)-182*clamp((x+1240)/24)-.18*Math.max(0,x+1216)
 h=mix(h,bed,clamp(Math.min((x+1670)/90,(-650-x)/80,(125-abs(z-line))/90)))
}
h=watershed(x,z,h,f)
// Caldera, high alpine landing shelf and southern outpost.
let r=hypot(x-3400,z-2180)
if(r<980)h=cinder(x-3400,z-2180,r,h)
if(abs(x+1950)<410&&abs(z-1200)<780)h=mix(h,455,clamp(Math.min((410-abs(x+1950))/285,(780-abs(z-1200))/280)))
if(abs(x-1110)<540&&abs(z-2860)<520)h=Math.max(h,8-Math.max(0,abs(x-1110)-112,abs(z-2860)-315)*.53)
return Math.max(-160,h)*clamp((5750-Math.max(abs(x),abs(z)))/700)-70*clamp((5300-Math.max(0,10600-Math.max(abs(x),abs(z))))/400)}
// Seamless fractal noise for the small turbulent edges of cloud banks.
let vaporData=new Uint8Array(512*512)
for(let j=0;j<512;j++)for(let i=0;i<512;i++){
let v=0
for(let o=0;o<5;o++){
let n=16<<o,x=i*n/512,z=j*n/512,a=floor(x),b=floor(z),c=(a+1)%n,d=(b+1)%n
let u=x-a,w=z-b;u*=u*(3-2*u);w*=w*(3-2*w)
v+=mix(mix(data[a+256*b],data[c+256*b],u),mix(data[a+256*d],data[c+256*d],u),w)*[.51,.25,.135,.07,.035][o]}
vaporData[i+j*512]=v}
let vapor=new T.DataTexture(vaporData,512,512,T.RedFormat)
vapor.magFilter=vapor.minFilter=T.LinearFilter;vapor.wrapS=vapor.wrapT=T.RepeatWrapping;vapor.needsUpdate=true
const U={blastLight:{value:new T.Vector4()},airDrift:{value:new T.Vector2()},storm:{value:0},flashSky:{value:0},boltDir:{value:V()},strike:{value:new T.Vector3(0,0,-1)},base:{value:355},windSpeed:{value:6},vapor:{value:vapor},coast:{value:null},tower:{value:V()},sweep:{value:V()},tm:{value:0},sun:{value:V()},day:{value:1},dusk:{value:0},cloud:{value:.27},fog:{value:.00024},tex:{value:tex}}
// Seamless signed gradients, ridged relief and fracture masks. Mips suppress distant shimmer.
function reliefMap(){
 const bytes=new Uint8Array(512*512*4)
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){
  let sample=(a,b)=>vaporData[(a&511)+512*(b&511)]/255
  let h=sample(x,y),u=sample(2*x+73,2*y),v=sample(4*y,4*x+91)
  let i=4*(x+512*y)
  bytes[i]=255*clamp(.5+2.8*(sample(x+1,y)-sample(x-1,y)))
  bytes[i+1]=255*clamp(.5+2.8*(sample(x,y+1)-sample(x,y-1)))
  bytes[i+2]=255*clamp(1.-abs(h+.31*(u-.5)-.5)*2.4)
  bytes[i+3]=255*clamp(Math.min(abs(h+.12*v-.56)*24,abs(u+.15*v-.55)*33))
 }
 const map=new T.DataTexture(bytes,512,512)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 map.needsUpdate=true;return map
}
U.reliefMap={value:reliefMap()}
// Poly Haven, Rob Tuytel, CC0. Aerial Rocks 02, Aerial Grass Rock, Coast Sand 01,
// Forest Ground 01. 1K albedos from blackmetaltech/grid godot/world3d/tex.
U.photoReady={value:0};U.packSnow={value:0};U.wetGlass={value:0};U.glassFlow={value:0}
let loadedSurfaces=0
for(let id of ['rock','grass','sand','forest']){
 const texture=new T.TextureLoader().load(id+'.jpg',()=>{
  if(++loadedSurfaces===4){U.photoReady.value=1;if(typeof menuRendered!=='undefined')menuRendered=false}
 })
 texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.anisotropy=4
 U[id+'Photo']={value:texture}
}
const commonSource=`
uniform float packSnow;uniform vec2 airDrift;uniform float tm,day,dusk,cloud,fog,storm,flashSky;uniform vec3 boltDir;
uniform vec3 sun;
uniform sampler2D tex,coast,vapor,reliefMap;
uniform float base,windSpeed;
uniform vec3 tower,sweep;
float ground(vec2 x){return texture2D(coast,(x/11600.+.5)*(724./725.)+.5/725.).r*1020.-170.;}
float shade(vec3 pt){
float v=0.;
for(int i=1;i<=5;i++){
float r=float(i*i)*22.;
v=max(v,(ground(pt.xz+sun.xz*r)-pt.y)/r-sun.y);
}
return 1.-smoothstep(.01,.22,v)*.78;
}
float lantern(vec3 pt){
vec3 l=pt-tower;
return pow(max(dot(normalize(l),sweep),0.),72.)*exp(-length(l)*.003)*(.09+1.7*(1.-day));}

varying vec3 p;
float n(vec2 q){return texture2D(tex,(q+.5)/256.).r;}
float fb(vec2 q){return n(q)*.48+n(q*2.07)*.26+n(q*4.13)*.15+n(q*8.4)*.075+n(q*16.8)*.035;}
vec3 horizon(){return mix(vec3(.108,.17,.274),mix(vec3(.75,.86,.95),vec3(1.,.76,.57),dusk),day);}
vec3 lightColor(){return mix(vec3(1.),vec3(1.18,.876,.68),dusk);}
vec3 haze(vec3 c,vec3 ray){
 float rangeM=length(ray);
 float scatter=pow(max(0.,dot(normalize(ray),sun)),7.);
 float thickness=rangeM*fog*(.72+.67*exp(-max(0.,cameraPosition.y+ray.y)/225.));
 vec3 air=mix(vec3(.045,.091,.16),mix(vec3(.45,.666,.84),vec3(.96,.714,.515),scatter*dusk),day);
 air=mix(air,horizon(),smoothstep(900.,7400.,rangeM)*.77);
 air+=vec3(.28,.174,.075)*scatter*day;
 float mu=max(0.,dot(normalize(ray),sun));
 float forward=.009/pow(max(.037,1.82-1.8*mu),1.32);
 air+=day*(1.-cloud*.83)*lightColor()*min(.76,forward)*(.49+.51*dusk);
 vec3 transmittance=exp(-thickness*vec3(1.17,1.03,.92));
 return mix(air,c,transmittance);}
vec2 drift(){return airDrift;}
float weatherMap(vec2 q){return texture2D(vapor,(q-drift())*.000106).r;}
float cloudShadow(vec3 x){
float altitude=base+165.+cloud*104.-x.y;
vec2 q=x.xz+sun.xz*max(0.,altitude)/max(.32,sun.y);
float mass=weatherMap(q)+cloud*.345-.654;
float detail=texture2D(vapor,(q-drift())*.00053+tm*.00035).r;
float mask=smoothstep(-.128,.083,mass+.29*(detail-.46));
return 1.-(.49-.18*cloud)*day*mask*smoothstep(0.,95.,altitude)*smoothstep(.015,.18,sun.y);}
`
// Periodic cellular volumes. Bake rounded lobes and finer billows once, then
// let the GPU interpolate them continuously in all three spatial dimensions.
function bakeCumulus(){
 const size=120,voxels=size**3,bytes=new Uint8Array(voxels*2)
 let state=2317
 const rng=()=>((state=state*16807%2147483647)/2147483647)
 for(let c=0;c<2;c++){
  let cells=c?13:5,span=size/cells
  for(let z=0;z<cells;z++)for(let y=0;y<cells;y++)for(let x=0;x<cells;x++){
   let cx=(x+.09+.82*rng())*span,cy=(y+.09+.82*rng())*span,cz=(z+.09+.82*rng())*span
   for(let k=floor(cz-span);k<=cz+span;k++)for(let j=floor(cy-span);j<=cy+span;j++){
    let d=(k-cz)**2+(j-cy)**2
    if(d>=span**2)continue
    let baseIndex=(((k+size)%size)*size+(j+size)%size)*size
    for(let i=floor(cx-span);i<=cx+span;i++){
     let idx=(baseIndex+(i+size)%size)*2+c
     let weight=1-(d+(i-cx)**2)/(span*span)
     if(weight>0)bytes[idx]=Math.max(bytes[idx],255*weight*weight)
    }
   }
  }
 }
 let map=new T.Data3DTexture(bytes,size,size,size)
 map.format=T.RGFormat;map.minFilter=map.magFilter=T.LinearFilter
 map.wrapS=map.wrapT=map.wrapR=T.RepeatWrapping;map.needsUpdate=true
 return map
}
const cumulusSource=renderer.capabilities.isWebGL2?`
uniform highp sampler3D billows;
vec2 puff(vec3 position3){return texture(billows,position3).rg;}
`:`
vec2 puff(vec3 v){return vec2(texture2D(vapor,v.xz+v.y*.44).r,texture2D(vapor,v.xy-v.z*.35).r);}
`
const cloudTarget=new T.WebGLRenderTarget(400,250,{depthBuffer:false})
const skyPass=new T.Scene(),screenSize=new T.Vector2()
U.screen={value:screenSize};U.bankMap={value:cloudTarget.texture}
const cloudQuad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
uniforms:{...U,samplesN:{value:44},billows:{value:renderer.capabilities.isWebGL2?bakeCumulus():null},bankMap:{value:null},unproject:{value:cam.projectionMatrixInverse},basis:{value:cam.matrixWorld}},
vertexShader:`uniform mat4 unproject,basis;varying vec3 p;
void main(){gl_Position=vec4(position.xy,0.,1.);
p=mat3(basis)*(unproject*vec4(position.xy,1.,1.)).xyz;}`,
fragmentShader:commonSource+cumulusSource+`uniform float samplesN;
// Wind shear, rising thermals and independent erosion break up regular strata.
float body(vec3 q,float h,float rangeM){
 if(h<=0.||h>=1.)return 0.;
 vec2 xz=q.xz-drift();
 float field=texture2D(vapor,xz*.000106).r;
 float cover=field+.345*cloud-.654-.35*(1.-smoothstep(.01,.15,cloud));
 if(cover<-.215)return 0.;
 vec3 local=vec3(xz.x-h*52.,q.y,xz.y+h*19.);
 vec2 warp=puff(local.zxy*.00052+vec3(.00056,-.00085,.00031)*tm);
 local+=vec3(warp.x-.4,warp.y-.4,warp.x-warp.y)*vec3(98.,57.,64.);
 vec2 lobes=puff(local*vec3(.00083,.00096,.00083)-vec3(.00019,.00093,.00014)*tm);
 float top=.49+.39*lobes.r+.14*warp.x+.21*cover;
 float floorH=.015+.118*warp.y+.05*lobes.g;
 float profile=smoothstep(floorH,floorH+.135,h)*(1.-smoothstep(top-.19,min(.999,top+.1),h));
 float mass=cover+.38*(lobes.r-.39)+.143*(lobes.g-.38)+.095*(warp.y-.38);
 if(mass<-.17||profile<.001)return 0.;
 vec2 curls=puff(local.yzx*.00254+vec3(-.0034,.0011,.00063)*tm);
 mass+=dot(curls-vec2(.38),vec2(.111,.069))*(1.-smoothstep(1800.,6100.,rangeM));
 if(rangeM<1750.&&mass<.18){
  vec2 fine=puff(local.zxy*.00721+vec3(.0047,-.0026,-.0051)*tm);
  mass+=dot(fine-vec2(.38),vec2(.058,.036))*(1.-smoothstep(690.,1750.,rangeM));
 }
 return smoothstep(-.113,.16,mass)*profile;
}
vec4 march(vec3 ray){
 vec3 d=normalize(ray);
 float y=(d.y<0.?-1.:1.)*max(.00001,abs(d.y)),deep=225.+cloud*160.;
 float a=(base-cameraPosition.y)/y,b=a+deep/y;
 float nearD=max(0.,min(a,b)),farD=min(6400.,max(a,b));
 if(farD<=nearD)return vec4(0.);
 float steps=min(samplesN,max(25.,ceil((farD-nearD)/9.)));
 float stride=(farD-nearD)/steps;
 // Interleaved gradient noise stays fixed across frames. Split long segments
 // more finely at the eye when the pilot is passing through a bank.
 float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 float bias=.67*(1.-smoothstep(0.,790.,nearD))*smoothstep(410.,2300.,farD-nearD);
 float transmission=1.;vec3 rgb=vec3(0.);
 float forwardLight=max(0.,dot(d,sun));
 float phase=.37*pow(forwardLight,5.)+.84*pow(forwardLight,32.);
 vec3 warm=mix(vec3(1.,.985,.953),vec3(1.17,.77,.49),dusk);
 for(int i=0;i<84;i++){
  if(float(i)>=steps)break;
  float f=float(i)/steps;
  float span=stride*(1.+bias*(2.*f+1./steps-1.));
  float dist=nearD+f*(farD-nearD)*(1.-bias+bias*f)+span*(.06+.88*fract(jitter+float(i)*.618034));
  vec3 q=cameraPosition+d*dist;
  float h=clamp((q.y-base)/deep,0.,1.);
  float rho=body(q,h,dist);
  if(rho>.003){
   float optical=1.-exp(-rho*min(span,135.)*.023);
   float shadow=body(q+sun*32.,h+sun.y*32./deep,dist)*.79
              +body(q+sun*95.,h+sun.y*95./deep,dist)*1.24+(samplesN>45.?body(q+sun*208.,h+sun.y*208./deep,dist)*1.48:0.);
   float direct=exp(-shadow*1.38);
   vec3 ambient=mix(vec3(.254,.341,.462),vec3(.695,.775,.888),smoothstep(.02,.93,h));
   vec3 color=ambient*(.83+.19*exp(-shadow))+
      warm*(.62*direct+phase*(.21+direct)*(1.04-.68*rho)+.115*(1.-rho)+.065*exp(-shadow*.25));
   color=mix(color*(.10+.94*day),horizon(),1.-exp(-dist*.000135));
   rgb+=color*optical*transmission;transmission*=1.-optical;
   if(transmission<.012)break;
  }
 }
 float fade=1.-smoothstep(4100.,6400.,nearD);
 return vec4(rgb,1.-transmission)*fade;
}
void main(){gl_FragColor=march(normalize(p)*12000.);}`}))
cloudQuad.frustumCulled=false;skyPass.add(cloudQuad)
function renderClouds(){
cam.updateMatrixWorld();renderer.getDrawingBufferSize(screenSize)
cloudQuad.material.uniforms.samplesN.value=quality<.54?34:quality<.85?55:84
let ratio=Math.min(.86,Math.sqrt((quality<.54?106000:quality<.85?366000:900000)/(screenSize.x*screenSize.y)))
cloudTarget.setSize(Math.round(screenSize.x*ratio),Math.round(screenSize.y*ratio))
renderer.setRenderTarget(cloudTarget);renderer.render(skyPass,cam);renderer.setRenderTarget(null)}
const veil=`
uniform sampler2D bankMap;uniform vec2 screen;
vec3 clouds(vec3 bg,vec3 ray){
float len=length(ray),r=ray.y/len;
float y=(r<0.?-1.:1.)*max(.00001,abs(r));
float a=(base-cameraPosition.y)/y,b=a+(225.+cloud*160.)/y;
float entry=max(0.,min(a,b)),exitD=min(6400.,max(a,b));
if(len<=entry||exitD<=entry)return bg;
float weight=smoothstep(0.,min(490.,exitD-entry),len-entry);
vec2 uvCloud=gl_FragCoord.xy/screen;
vec2 stepCloud=vec2(1.08)/screen;
vec4 vaporSample=texture2D(bankMap,uvCloud)*.44;
vaporSample+=.14*(texture2D(bankMap,uvCloud+stepCloud)+texture2D(bankMap,uvCloud-stepCloud)
 +texture2D(bankMap,uvCloud+vec2(stepCloud.x,-stepCloud.y))+texture2D(bankMap,uvCloud+vec2(-stepCloud.x,stepCloud.y)));
return bg*(1.-vaporSample.a*weight)+vaporSample.rgb*weight;}
`
const common=commonSource+veil
function veilObjects(parent){
parent.traverse(o=>{
if(!o.material||o.material.isShaderMaterial)return
o.material.onBeforeCompile=program=>{
Object.assign(program.uniforms,{base:U.base,cloud:U.cloud,bankMap:U.bankMap,screen:U.screen})
program.vertexShader='varying vec3 rayWorld;\n'+program.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nrayWorld=(modelMatrix*vec4(transformed,1.)).xyz-cameraPosition;')
program.fragmentShader='varying vec3 rayWorld; uniform float base,cloud;\n'+veil+program.fragmentShader.replace('#include <fog_fragment>','#include <fog_fragment>\ngl_FragColor.rgb=clouds(gl_FragColor.rgb,rayWorld);')
}
})}
function shader(geo,vert,frag,parent=scene){let m=new T.Mesh(geo,new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexShader:'varying vec3 p;'+(vert?'varying vec3 norm;':'')+(vert.includes('swell')?waveSource:'')+'void main(){p=(modelMatrix*vec4(position,1.)).xyz;'+vert+'gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',fragmentShader:common+frag}));parent.add(m);return m}
U.galacticPole={value:V()};U.celestial={value:new T.Matrix3()};U.aurora={value:0}
let sky=shader(new T.SphereGeometry(18000,32,24),'',`
uniform vec3 galacticPole;uniform mat3 celestial;uniform float aurora;
void main(){
vec3 d=normalize(p-cameraPosition);
float g=max(0.,dot(d,sun)),v=max(0.,d.y);
vec3 c=mix(horizon(),mix(vec3(.015,.023,.074),vec3(.055,.30,.586),day),1.-exp(-v*5.7));
c+=day*vec3(1.,.74,.45)*(.33*pow(g,7.)+.65*pow(g,130.)+3.4*pow(g,1600.)+.37*pow(g,44.)+smoothstep(.99990,.99996,g));
c=mix(c,vec3(.265,.48,.698),day*dusk*smoothstep(.055,.37,v)*.57);
c+=day*vec3(.95,.43,.22)*dusk*pow(g,14.)*.27;
if(d.y>.003){
// Sparse ice wisps sit above the cumulus layer.
vec2 q=mat2(.85,.53,-.53,.85)*d.xz/(v+.085);
vec2 streak=q*.042-airDrift*vec2(.000038,.000027);
streak+=.076*vec2(texture2D(vapor,streak*.57).r,texture2D(vapor,streak.yx*.72).r);
float b=smoothstep(.52,.81,texture2D(vapor,streak+texture2D(vapor,q*.035).rg*.029).r)*smoothstep(.06,.38,v);
c=mix(c,lightColor()*(day*.91+.06),b*.115);
float moon=max(dot(d,normalize(vec3(-.42,.24,-1.))),0.);
if(day<.53){
 vec3 eq=d*celestial;
 vec2 uv=vec2(dot(eq,vec3(1.,.39,.53)),dot(eq,vec3(.23,1.,-.81)));
 float knots=fb(uv*8.)-.5, dust=fb(uv*37.);
 float lat=dot(d,galacticPole)+.068*knots;
 float band=exp(-lat*lat*28.)*(.48+knots+.6*dust);
 float rift=exp(-pow(abs(lat+.04*dust-.04),2.)*670.);
 vec3 stars=mix(vec3(.058,.091,.16),vec3(.18,.148,.136),dust)*band*(1.-.78*rift)*smoothstep(.0,.3,v);
 vec3 lunar=vec3(.75,.86,1.)*(.091*pow(moon,62.)+.19*pow(moon,1230.)+smoothstep(.999952,.999975,moon));
 c+=(1.-smoothstep(.02,.53,day))*(1.-b*.85)*(stars+lunar);
}
}
vec3 overcast=clouds(mix(c,horizon()*.83,cloud*.23),p-cameraPosition);
vec3 haloRay=d-sun;
float flareRay=length(haloRay);
float streakGlow=exp(-abs(haloRay.y)*185.-flareRay*5.7);
float vis=day*(1.-.88*cloud)*(1.-texture2D(bankMap,gl_FragCoord.xy/screen).a);
overcast+=vis*lightColor()*(.44*streakGlow+.21*exp(-flareRay*8.)+.11*exp(-abs(flareRay-.157)*128.));
float front=fb(d.xz/(v+.18)*3.+tm*.029);
overcast=mix(overcast,vec3(.051,.079,.112)*(.53+front)+overcast*vec3(.35,.39,.45),storm);
float az=atan(d.x,-d.z);
float fold=.29+.082*sin(az*6.+tm*.13)+.035*sin(az*16.-tm*.26);
float wave=exp(-abs(d.y-fold)*11.)*smoothstep(.02,.19,d.y)*(.38+.62*texture2D(vapor,vec2(az*.52+tm*.008,.21)).r);
overcast+=mix(vec3(.03,.91,.56),vec3(.45,.18,.79),smoothstep(fold,fold+.12,d.y))*wave*(1.-day)*(1.-cloud)*aurora;
float orbit=smoothstep(9500.,24500.,cameraPosition.y);
overcast=mix(overcast,mix(vec3(.16,.55,.96),vec3(.004,.009,.039),smoothstep(-.16,.14,d.y+.042*d.x*d.x)),orbit*smoothstep(-.21,-.13,d.y));
gl_FragColor=vec4(overcast+flashSky*vec3(.57,.71,1.)*(.19+1.3*pow(max(dot(d,boltDir),0.),9.)),1.);}`)
sky.renderOrder=8
// Nonuniform grid keeps short waves resolved near the aircraft.
let seaGrid=new T.PlaneGeometry(2,2,272,272).rotateX(-PI/2)
let seaPos=seaGrid.attributes.position
function reach(x){return x*(315+13200*x**4)}
for(let i=0;i<seaPos.count;i++)seaPos.setXYZ(i,reach(seaPos.getX(i)),0,reach(seaPos.getZ(i)))
const swellMath=`
vec3 swell(vec2 pos){
pos+=vec2(sin(pos.y*.024+tm*.12)*5.+sin(dot(pos,vec2(.008,.012)))*8.,sin(pos.x*.017-tm*.12)*7.+sin(pos.y*.011)*4.);
vec4 phase=vec4(dot(pos,vec2(.097,.184)),dot(pos,vec2(-.207,.115)),dot(pos,vec2(.296,.217)),dot(pos,vec2(.076,.486)))-tm*vec4(1.43,1.535,1.89,2.197);
vec4 slope=cos(phase)*vec4(.56,.33,.193,.116);
return vec3(dot(sin(phase),vec4(.56,.33,.193,.116)),dot(slope,vec4(.097,-.207,.296,.076)),dot(slope,vec4(.184,.115,.217,.486)));}
`
const waveSource='uniform float tm,windSpeed,cloud;'+swellMath
let water=shader(seaGrid,'p.y=swell(p.xz).x*(.28+.026*windSpeed+.31*cloud)*(1.-smoothstep(600.,1800.,distance(p.xz,cameraPosition.xz)));',swellMath+`
uniform mat4 seaMirror;uniform sampler2D mirrorMap;uniform float mirrorWeight;uniform vec3 strike;
float wave(vec2 q){
return texture2D(vapor,q*.04+tm*vec2(.006,.012)).r*.7+texture2D(vapor,q*.083-tm*vec2(.012,.026)).r*.3;
}
void main(){
vec3 ray=p-cameraPosition,d=normalize(ray);
float dist=length(ray),depth=max(0.,-ground(p.xz)),shoal=exp(-depth*.025);
vec2 q=mat2(.86,.51,-.51,.86)*p.xz*vec2(.072,.22);
float w=wave(q);
vec3 sea=swell(p.xz);
float strength=.28+.026*windSpeed+.31*cloud;
vec2 slopes=sea.yz*strength/(1.+dist*.0022);
vec2 detail=vec2(wave(q+vec2(.073,0)),wave(q+vec2(0,.084)))-w;
vec2 rip=p.xz*vec2(.38,1.22)+tm*vec2(.39,-.86);
// Short directional capillaries breaking across the long swell.
vec2 chop=mat2(.72,-.69,.69,.72)*p.xz;
float filterWidth=max(length(dFdx(p.xz)),length(dFdy(p.xz)));
float smallScale=1.-smoothstep(.14,1.9,filterWidth);
vec2 facets=vec2(texture2D(vapor,chop*vec2(.011,.048)+tm*vec2(.01,.024)).r,
 texture2D(vapor,chop.yx*vec2(.019,.082)-tm*vec2(.015,.031)).r)-.5;
vec2 ribbons=vec2(texture2D(vapor,chop*vec2(.002,.012)+tm*.003).r,
 texture2D(vapor,chop*vec2(.007,.004)-tm*.004).r)-.5;
slopes+=(facets*.32*smallScale+ribbons*.145/(1.+dist*.0012))*(.67+.49*strength);
vec2 micro=vec2(n(rip)-n(rip+vec2(.23,0)),n(rip)-n(rip+vec2(0,.22)));
slopes+=detail*vec2(.48,.81)*(.64+strength)/(1.+dist*.0026)+micro*.32*smallScale/(1.+dist*.006);
// Independently advected wave trains, downwind spindrift and crosswind ripples.
vec2 driftUV=vec2(-.003,-.009)*tm*(.69+.048*windSpeed);
vec4 swellA=texture2D(reliefMap,chop*vec2(.0018,.0051)+driftUV);
vec4 swellB=texture2D(reliefMap,p.xz*vec2(.006,.013)+driftUV.yx*1.9);
vec4 swellC=texture2D(reliefMap,chop.yx*vec2(.031,.058)-driftUV*3.1);
float gust=.54+.78*texture2D(vapor,p.xz*.00063+driftUV*.27).r;
slopes+=(mat2(.72,.69,-.69,.72)*(swellA.rg-.5)*.38+(swellB.rg-.5)*.22+(swellC.gr-.5)*.12)*gust*(.51+.72*strength);
float age=max(0.,strike.z),rad=length(p.xz-strike.xy);
float ring=exp(-abs(rad-8.*age)/(1.2+.64*age))*exp(-age*.29)*step(0.,strike.z);
slopes+=normalize(p.xz-strike.xy+vec2(.001))*.34*ring*sin(rad*2.-age*16.);
vec3 N=normalize(vec3(-slopes.x,1.,-slopes.y));
vec3 r=reflect(d,N);
float sp=max(dot(r,sun),0.),fr=pow(1.-clamp(dot(N,-d),0.,1.),3.7);
float occ=shade(p);
float bank=texture2D(vapor,p.xz*.00029).r;
vec3 deep=mix(vec3(.008,.072,.15),vec3(.016,.223,.322),bank);
vec3 c=mix(deep,vec3(.082,.608,.565),pow(shoal,1.26)*.86)*(.91+.18*w);
float reef=texture2D(vapor,p.xz*.0025+ribbons*.06).r;
vec4 bottom=texture2D(reliefMap,p.xz*.0047+slopes*.012);
c*=1.+shoal*((reef-.47)*.86+.5*(bottom.b-.55));
c+=vec3(.29,.31,.18)*pow(shoal,2.3)*smoothstep(.43,.74,reef+.24*(bottom.b-.5));
c+=vec3(.13,.21,.154)*(1.-swellB.a*swellC.a)*shoal*shoal;
c+=vec3(.08,.13,.10)*pow(shoal,2.)*smoothstep(.35,.75,reef);
vec3 skyLight=mix(mix(vec3(.64,.78,.895),horizon(),.26+.74*pow(max(0.,dot(r,sun)),5.)),vec3(.13,.35,.55),smoothstep(.02,.72,r.y));
// Project the reflected view ray through moving clouds and the coastal height field.
vec2 cloudHit=p.xz+r.xz*clamp((base+90.)/max(.035,r.y),0.,7200.);
float cover=smoothstep(.60-cloud*.30,.81-cloud*.30,weatherMap(cloudHit));
skyLight=mix(skyLight,vec3(.91,.92,.94)*lightColor(),cover*.69*smoothstep(.015,.28,r.y));
float hills=0.;
vec3 reflectedCliff=vec3(.09,.16,.15);
for(int i=1;i<=11;i++){
float s=float(i*i)*21.;
vec2 hit=p.xz+r.xz*s;
float h=ground(hit);
float weight=smoothstep(-.024,.026,h/s-r.y)*exp(-s*.00038);
reflectedCliff=mix(reflectedCliff,mix(vec3(.055,.135,.115),vec3(.38,.40,.27),n(hit*.009)),max(0.,weight-hills));
hills=max(hills,weight);}
vec3 toLamp=tower-p;
float along=max(0.,dot(toLamp,r));
float lampMiss=length(toLamp-r*along);
skyLight+=vec3(1.,.74,.39)*exp(-lampMiss/6.)*2.4;

vec4 projected=seaMirror*vec4(p.x,0.,p.z,1.);
vec2 uvMirror=.5+.5*projected.xy/max(.001,projected.w);
uvMirror+=slopes*vec2(.033,.052)+ribbons*.007;
vec4 mirrored=texture2D(mirrorMap,uvMirror);
float rimFade=smoothstep(.0,.045,min(min(uvMirror.x,uvMirror.y),1.-max(uvMirror.x,uvMirror.y)));
float reflected=mirrorWeight*mirrored.a*rimFade;
vec3 reflectedSky=mix(skyLight,reflectedCliff,hills);
reflectedSky=mix(reflectedSky,mirrored.rgb,reflected);
c=mix(c,reflectedSky,.073+fr*.77+reflected*(1.-fr)*.39)*(.72+.28*occ);
c+=vec3(1.,.84,.63)*(.24*pow(sp,20.)+.59*pow(sp,510.)+1.25*pow(sp,3200.))*(1.-cloud)*occ;
float breaker=texture2D(vapor,p.xz*.026+ribbons*.028+vec2(.012,-.003)*tm).r;
float lace=smoothstep(.28,.61,breaker+.16*ribbons.x);
float glitter=pow(max(0.,dot(r,sun)),750.)*day*(1.-cloud);
c+=vec3(1.,.91,.74)*glitter*lace*1.4;
c*=1.+.19*ribbons.x+.11*ribbons.y;
float froth=texture2D(vapor,p.xz*.012-vec2(.012,.028)*tm).r;
float ridge=sea.x*.65+.19*sin(dot(p.xz,vec2(.067,.66))-tm*2.57+w*3.)+.8*(w-.5)+.38*(froth-.5);
float crest=ridge+.37*(swellA.b-.48)+.23*(gust-.8);
float cap=smoothstep(.72-.11*strength,.96-.11*strength,crest)*smoothstep(.31,.65,froth+.14*(swellB.b-.5))*smoothstep(.12,.94,strength);
cap*=.68+.59*(1.-swellB.a)+.22*lace;
c=mix(c,vec3(.73,.87,.89),clamp(cap*(.52+.82*lace),0.,1.)*(1.-smoothstep(390.,1650.,dist)));
c*=cloudShadow(p);
float surf=sin(.56*depth+tm*1.32+w*1.24+reef*6.+1.7*swellA.b);
float wash=smoothstep(.54,.96,surf)*smoothstep(.24,.62,froth+.2*swellB.b)*exp(-depth*.075);
c=mix(c,vec3(.812,.91,.92),wash*(.38+.54*(1.-swellC.a*swellB.a)));
float fringe=smoothstep(.46,.78,froth+.19*breaker+.09*surf)*exp(-depth*.056);
c+=vec3(.12,.22,.20)*fringe;
float wake=step(0.,strike.z)*exp(-age*.28)*(ring*1.5+1.15*(1.-smoothstep(age*3.,age*7.+4.,rad)));
float foam=(.32+smoothstep(.18,.96,surf)*.68)*exp(-depth*.145)+wake;
c=mix(c,vec3(.82,.95,.975),clamp(foam*smoothstep(.18,.73,froth+.25*w)*(.51+.7*lace),0.,1.));
vec3 lampDir=normalize(tower-p);
float glint=pow(max(0.,dot(r,lampDir)),120.)*exp(-length(tower-p)*.0017);
float silver=pow(max(0.,dot(r,normalize(vec3(-.42,.24,-1.)))),250.);
c=c*(.21+.79*day)+(1.-day)*vec3(.11,.16,.24)*(.18+silver*2.)+vec3(1.,.68,.29)*(lantern(p)*(.26+w)+glint*(1.-day)*2.1);
c*=1.-.57*storm;c+=flashSky*vec3(.53,.68,1.)*(.12+pow(max(0.,dot(r,boltDir)),14.));gl_FragColor=vec4(clouds(haze(c,ray),ray),1.);}`)
water.renderOrder=3;water.material.side=T.FrontSide
const bed=new Uint8Array(512*768)
for(let z=0;z<768;z++)for(let x=0;x<512;x++)bed[z*512+x]=Math.round(flowValue(x-256,z)*255)
let melt=new T.DataTexture(bed,512,768,T.RedFormat)
melt.magFilter=melt.minFilter=T.LinearFilter;melt.needsUpdate=true;U.melt={value:melt}
// Bake canopy coverage into a mipmapped texture, retaining fine contact shadows near the shore.
const canopySize=2048,canopyBytes=new Uint8Array(canopySize**2)
const canopyMap=new T.DataTexture(canopyBytes,canopySize,canopySize,T.RedFormat)
canopyMap.generateMipmaps=true;canopyMap.minFilter=T.LinearMipmapLinearFilter;canopyMap.magFilter=T.LinearFilter
U.canopy={value:canopyMap}
const landFrag=`uniform float photoReady;uniform sampler2D rockPhoto,grassPhoto,sandPhoto,forestPhoto,canopy,melt;varying vec3 norm;uniform vec4 blastLight;
void main(){vec3 N=normalize(norm);vec2 q=p.xz+vec2(.4,1.)*p.y;float a=fb(q*.026),b=n(q*.53),h=p.y;
vec3 grass=mix(vec3(.044,.157,.117),vec3(.58,.64,.315),smoothstep(.27,.8,a));
float seams=texture2D(vapor,vec2(q.x*.0031+q.y*.001,h*.0031+q.x*.0016+a*.026)).r;
vec3 rock=mix(vec3(.169,.196,.214),vec3(.708,.672,.593),.51*a+.23*b+.26*seams);
vec3 c=mix(rock,grass,smoothstep(.63,.87,N.y+(a-.5)*.39));
c=mix(c,vec3(.97,.98,1.),smoothstep(605.,795.,h+a*160.+N.y*180.));
c=mix(vec3(.94,.826,.633),c,smoothstep(1.,6.,h+b*3.));
float closeDetail=1.-smoothstep(35.,550.,distance(p,cameraPosition));
vec2 stone=vec2(q.x+.38*q.y,h*.82+q.y*.63+seams*19.);
float strata=n(stone*.36)*.6+n(stone*1.55)*.4;
float grain=texture2D(vapor,q*.032).r;
float blade=n(q*vec2(5.,2.6));
float relief=mix(strata,grain*.68+blade*.32,smoothstep(.6,.85,N.y));
c*=1.+(relief-.5)*(.34+.72*closeDetail);
c+=vec3(.08,.065,.036)*smoothstep(.61,.81,grain)*N.y;
float slopeMask=1.-smoothstep(.43,.84,N.y);
float ledge=2.*fb(q*.065+seams*1.7)-1.;
c=mix(c,c*vec3(.76,.81,.88)*(.95+.24*ledge+.23*(strata-.5)),slopeMask);
float meadow=smoothstep(.73,.91,N.y)*smoothstep(7.,37.,h)*(1.-smoothstep(330.,540.,h));
c=mix(c,vec3(.49,.455,.197),meadow*smoothstep(.48,.76,grain)*.51);
vec2 local=p.xz-vec2(3400.,2180.);
float radius=length(local);
vec3 thermal=vec3(0.);
if(radius<940.){
 float ash=1.-smoothstep(590.,850.,radius+95.*(a-.5));
 vec3 basalt=mix(vec3(.065,.057,.063),vec3(.35,.307,.272),.52*strata+.32*a+.16*grain);
 basalt+=vec3(.11,.051,.028)*smoothstep(.41,.76,seams);
 c=mix(c,basalt*(.61+.49*ledge+.39*b+.29*relief),ash);
 float pool=(1.-smoothstep(471.4,474.8,h))*(1.-smoothstep(83.,118.,radius+(a-.5)*22.));
 float channel=texture2D(melt,(local+vec2(256.5,.5))/vec2(512.,768.)).r;
 float pulse=.88+.09*sin(tm*2.1)+.03*sin(tm*6.8);
 vec2 stream=local*.091-vec2(.21,1.)*tm*.43;
 float lavaNoise=fb(mix(stream,local*.074+vec2(sin(tm*.34),tm*.13),pool)+a*.6);
 float cracks=1.-smoothstep(.016,.083,abs(lavaNoise-.49));
 float heat=max(pool,channel);
 float activeMelt=smoothstep(.22,.59,heat+(b-.5)*.23+(grain-.5)*.31);
 float temp=clamp(cracks*.78+.25*heat+.43*smoothstep(.4,.67,lavaNoise),0.,1.);
 vec3 lava=mix(vec3(.22,.013,.002),vec3(1.55,.161,.008),smoothstep(.25,.77,temp));
 lava+=vec3(.61,.61,.17)*pow(temp,5.);
 thermal=activeMelt*lava*pulse;
 thermal+=vec3(.62,.086,.012)*pulse*(heat*.59+exp(-abs(radius-75.)*.019)*max(.12,dot(N,normalize(vec3(-local.x,1.,-local.y))))*1.6);
}
// Local relief, fractured cliff layers and skylight occlusion in gullies.
float ridgeStrata=texture2D(vapor,vec2(p.x*.0021+p.z*.0016,h*.017+seams*.13)).r;
float fissure=smoothstep(.54,.72,ridgeStrata+.09*ledge);
float rockFace=smoothstep(.26,.66,1.-N.y);
c*=1.+rockFace*(.35*(ridgeStrata-.5)-.18*fissure);
float cavities=0.;
for(int k=0;k<4;k++){
 vec2 dp=(k==0?vec2(1,0):k==1?vec2(-1,0):k==2?vec2(0,1):vec2(0,-1));
 cavities+=max(0.,ground(p.xz+dp*48.)-h-12.);
}
float ao=.68+.32*exp(-cavities*.017);
float bump=(strata-.5)*.22*(.3+rockFace);
// Blend projections in world space to preserve detail even on sheer rock walls.
vec3 axis=pow(abs(N),vec3(4.));axis/=dot(axis,vec3(1.));
vec3 rp=p*.0019;rp.y=rp.y*1.48+.21*rp.x-.17*rp.z+.027*seams;
vec4 yz=texture2D(reliefMap,rp.zy),xz=texture2D(reliefMap,rp.xz),xy=texture2D(reliefMap,rp.xy);
vec4 macro=yz*axis.x+xz*axis.y+xy*axis.z;
vec4 scree=texture2D(reliefMap,stone*.014);
vec3 grad=vec3(0.,yz.g-.5,yz.r-.5)*axis.x+vec3(xz.r-.5,0.,xz.g-.5)*axis.y+vec3(xy.r-.5,xy.g-.5,0.)*axis.z;
float cliff=smoothstep(.16,.57,1.-N.y);
float inland=smoothstep(5.,28.,h)*(1.-smoothstep(0.,.9,length(thermal)));
float ice=smoothstep(537.,661.,h+145.*N.y+116.*(macro.b-.5)+84.*(seams-.5)-74.*cliff);
float ravine=1.-smoothstep(.28,.72,macro.b);
vec3 granite=mix(vec3(.179,.201,.23),vec3(.59,.537,.448),.6*seams+.4*a);
granite*=.73+.46*macro.b+.26*(scree.b-.5);
c=mix(c,granite,cliff*inland*.8*smoothstep(775.,1020.,radius));
c=mix(c,vec3(.81,.881,.948)*(.86+.19*macro.b),ice*smoothstep(750.,990.,radius));
c*=1.+inland*(.14+.86*cliff)*(.48*(macro.a-.89)+.28*(scree.a-.89)-.18*ravine+.18*(scree.b-.58));
grad+=vec3(scree.r-.5,scree.g-.5,scree.r-.5)*(.24+.29*closeDetail);
vec3 fn=normalize(N-(grad-N*dot(grad,N))*(.21+.96*cliff)*inland+vec3(bump,0.,(grain-.5)*.16));

// Broad and fine photographic layers share a stable world-space origin.
float roots=texture2D(canopy,p.xz/11600.+.5).r;
float rangeToEye=distance(cameraPosition,p);
if(photoReady>.5){
 vec3 uvw=p*.0105;
 vec3 crags=texture2D(rockPhoto,uvw.zy).rgb*axis.x+texture2D(rockPhoto,uvw.xz).rgb*axis.y+texture2D(rockPhoto,uvw.xy).rgb*axis.z;
 vec3 grassland=texture2D(grassPhoto,p.xz*.019).rgb;
 vec3 needlesBed=texture2D(forestPhoto,p.zx*.038).rgb;
 vec3 beach=texture2D(sandPhoto,p.xz*.042).rgb;
 float finer=1.-smoothstep(36.,235.,rangeToEye);
 if(rangeToEye<240.){
  vec3 sub=p*.103;
  vec3 chips=texture2D(rockPhoto,sub.zy).rgb*axis.x+texture2D(rockPhoto,sub.xz).rgb*axis.y+texture2D(rockPhoto,sub.xy).rgb*axis.z;
  crags=mix(crags,chips,.54*finer);
  grassland=mix(grassland,texture2D(grassPhoto,p.zx*.166).rgb,.61*finer);
  needlesBed=mix(needlesBed,texture2D(forestPhoto,p.xz*.22).rgb,.71*finer);
  beach=mix(beach,texture2D(sandPhoto,p.zx*.19).rgb,.64*finer);
 }
 vec3 meadowBed=mix(grassland*vec3(.69,.92,.74),needlesBed*vec3(.72,.83,.78),roots*.94);
 vec3 textureColor=mix(meadowBed,crags*vec3(.87,.94,1.),smoothstep(.12,.68,cliff+.21*(a-.48)));
 textureColor=mix(beach*vec3(1.23,1.16,1.03),textureColor,smoothstep(2.,7.,h+2.*b));
 float blendWeight=(.72-.27*smoothstep(390.,2450.,rangeToEye))*smoothstep(696.,900.,radius)*(1.-ice);
 c=mix(c,textureColor*(.69+.56*macro.b+.31*(macro.a-.88)),blendWeight);
}
// Mown verges fade into the natural meadow beyond each airfield.
vec2 northDist=abs(p.xz-vec2(0.,-1050.))-vec2(27.,720.);
vec2 keyDist=abs(p.xz-vec2(1110.,2860.))-vec2(24.,258.);
vec2 ridgeDist=abs(p.xz-vec2(-1950.,1200.))-vec2(24.,258.);
float apronDist=min(max(northDist.x,northDist.y),min(max(keyDist.x,keyDist.y),max(ridgeDist.x,ridgeDist.y)));
if(apronDist<62.&&N.y>.74){
 float stripe=clamp(2.9*sin(p.x*.72+.14*sin(p.z*.046)),-1.,1.);
 float turf=fb(p.xz*.083);
 vec3 cut=mix(vec3(.153,.249,.078),vec3(.47,.461,.193),smoothstep(.24,.79,turf));
 if(photoReady>.5){
  vec3 sod=texture2D(grassPhoto,p.xz*.068).rgb;
  sod=mix(sod,texture2D(grassPhoto,p.zx*.42).rgb,.64*(1.-smoothstep(13.,100.,rangeToEye)));
  cut=mix(cut,sod*vec3(.92,1.06,.83),.55);
 }
 cut*=.96+.087*stripe+.24*(grain-.5)+.17*(fb(p.zx*1.4)-.5);
 cut=mix(vec3(.41,.365,.238)*(.75+.46*grain),cut,smoothstep(.18,2.6,apronDist+turf-.48));
 c=mix(c,cut,1.-smoothstep(29.,61.,apronDist+13.*(turf-.5)));
}
float snowLine=h+89.*(macro.b-.5)+61.*(seams-.5)+52.*(scree.b-.5)-150.*cliff;
float powder=smoothstep(507.,604.,snowLine+packSnow*391.)*smoothstep(0.,.18,packSnow);
c=mix(c,vec3(.81,.895,.978)*(.94+.12*scree.b),powder*(1.-smoothstep(0.,.15,length(thermal))));
float diffuse=max(0.,dot(fn,sun));
vec3 skylight=mix(vec3(.26,.327,.43),vec3(.51,.603,.685),max(0.,N.y));
c*=ao*(skylight+diffuse*lightColor()*1.04*shade(p));
c+=vec3(.014,.029,.041)*(1.-diffuse)*ao;
vec2 forest=p.xz/11600.+.5;

float canopyShade=texture2D(canopy,forest+sun.xz*.00078/max(.48,sun.y)).r;
c*=1.-.38*roots-.26*canopyShade;
c+=vec3(.01,.039,.029)*roots;
c*=.8+.2*smoothstep(.25,.59,fb(p.xz*.0017+tm*.001));c*=.68+b*.115+n(q*.12)*.27;
if(h<.9)c=mix(vec3(.84,.96,.97),vec3(.04,.61,.61),smoothstep(.0,1.7,.9-h+b*1.2+sin(h*4.+tm)*.48));
vec3 firelight=vec3(1.,.365,.059)*blastLight.w*exp(-length(p-blastLight.xyz)*.053);
gl_FragColor=vec4(clouds(haze(thermal+firelight+c*(1.-.53*storm+flashSky)*cloudShadow(p)*(vec3(.14,.195,.29)*(1.-day)+day)+vec3(1.,.72,.37)*lantern(p),p-cameraPosition),p-cameraPosition),1.);}`
const groundMeshes=[]
function terrain(size,res,x,z){let g=new T.PlaneGeometry(size,size,res,res).rotateX(-PI/2).translate(x,0,z),pos=g.attributes.position
for(let i=0;i<pos.count;i++){let a=pos.getX(i),b=pos.getZ(i);pos.setY(i,height(a,b)+(size<1000?.18:0))}
if(size===11600){
let pixels=Uint8Array.from({length:pos.count},(_,i)=>clamp((pos.getY(i)+170)/1020)*255)
let map=new T.DataTexture(pixels,res+1,res+1,T.RedFormat)
map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true;U.coast.value=map}
groundMeshes.push({pos,size,res,cx:x,cz:z});g.computeVertexNormals()
if(size===11600){
 // Replace just the summit tiles at quadruple density. Stitch the four borders to the parent mesh.
 const step=size/res,cx=212,cz=136,m=48,sub=4,n=m*sub*2,ix=g.index.array
 for(let j=-m;j<m;j++)for(let i=-m;i<m;i++){
  let a=((cz+j+res/2)*res+cx+i+res/2)*6;ix.fill(0,a,a+6)
 }
 let tile=new T.PlaneGeometry(step*m*2,step*m*2,n,n).rotateX(-PI/2).translate(cx*step,0,cz*step)
 let v=tile.attributes.position
 for(let k=0;k<v.count;k++){
  let i=k%(n+1),j=floor(k/(n+1)),a=v.getX(k),b=v.getZ(k)
  let y=height(a,b)
  if(!i||!j||i===n||j===n){
   let start=(cz-m+res/2+floor(j/sub))*(res+1)+cx-m+res/2+floor(i/sub)
   y=mix(pos.getY(start),pos.getY(start+(i%sub?1:res+1)),((i+j)%sub)/sub)
  }
  v.setY(k,y)
 }
 tile.computeVertexNormals();shader(tile,'norm=normal;',landFrag)
}
shader(g,'norm=normal;',landFrag)}
terrain(11600,724,0,0);terrain(495,145,247,200)
// Fractured shoreline boulders batched in a single draw call.
{
 let stone=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),new T.MeshLambertMaterial({flatShading:true}),6200)
 let o=new T.Object3D(),count=0
 for(let i=0;i<110000&&count<6200;i++){
 let x=rand()*6800-3100,z=rand()*6700-3400
 if(abs(x-1110)<95&&abs(z-2860)<335||abs(x+1950)<95&&abs(z-1200)<325||hypot(x-3400,z-2180)<745||settled(x,z)||abs(x)<180&&abs(z+1050)<850||abs(x-766)<120&&abs(z+665)<165)continue
 let y=surfaceY(groundMeshes[0],x,z)
 if(y<-.6||y>12||noise(x/52,z/52)<.45)continue
 let r=.48+rand()**2*4.1;o.position.set(x,y-.29*r,z);o.scale.set(r,r*(.46+.6*rand()),r*(.72+rand()));o.rotation.set(rand(),rand()*6,rand());o.updateMatrix()
 stone.setMatrixAt(count,o.matrix);stone.setColorAt(count++,new T.Color().setHSL(.09,.07,.21+rand()*.22))}
 stone.count=count;scene.add(stone)
}
const hemi=new T.HemisphereLight(0xd7eeff,0x917e69,1.6),light=new T.DirectionalLight(0xfff4de,2.4)
scene.add(hemi,light);scene.fog=new T.FogExp2(0xc1d9ea,.00027)
// Fit roots to the actual triangles under each tree, including the lighthouse inset.
function surfaceY(g,x,z){
let {size,res,cx,cz,pos}=g,u=((x-cx)/size+.5)*res,v=((z-cz)/size+.5)*res
if(u<0||v<0||u>=res||v>=res)return -300
let a=floor(u),b=floor(v),k=b*(res+1)+a,x1=u-a,z1=v-b
return (1-x1-z1>=0?pos.getY(k)*(1-x1-z1):pos.getY(k+res+2)*(x1+z1-1))+pos.getY(k+1)*Math.min(x1,1-z1)+pos.getY(k+res+1)*Math.min(z1,1-x1)}
const groves=new Map(),woodland=new Map()
let treeCount=0
for(let i=0;i<430000;i++){
let x=rand()*9300-4800,z=rand()*9120-4690
if(i<169000){x=rand()*5000-2450;z=rand()*5400-3000}
if(i<1550){x=247+rand()*320-160;z=200+rand()*330-165}
if(abs(x-1110)<95&&abs(z-2860)<335||abs(x+1950)<95&&abs(z-1200)<325||hypot(x-3400,z-2180)<745||settled(x,z)||abs(x)<175&&abs(z+1050)<950||abs(x-777)<100&&abs(z+665)<165||hypot(x-247,z-200)<33)continue
let g=groundMeshes[0],local=groundMeshes[1]
let y=Math.max(surfaceY(g,x,z),surfaceY(local,x,z))
if(watershed(x,z,0,.5,true)||x>-1590&&x< -705&&abs(z-1080-30*sin((x+1580)*.0156))<21||y<6||y>595||noise(x/170,z/170)+noise(x/42,z/42)*.35<.43+(y/730)**3)continue
let slope=hypot(surfaceY(g,x+6,z)-surfaceY(g,x-6,z),surfaceY(g,x,z+6)-surfaceY(g,x,z-6))
if(slope>16)continue
let h=(7+rand()*14)*(1-.34*clamp(y/640))
let ck=floor((x/11600+.5)*canopySize)+canopySize*floor((z/11600+.5)*canopySize)
for(let ix=-1;ix<=1;ix++)for(let iz=-1;iz<=1;iz++){
 let j=ck+iz*canopySize+ix
 canopyBytes[j]=Math.min(255,canopyBytes[j]+h*(ix||iz?3:13))
}
let key=floor(x/640)+','+floor(z/640)
if(!woodland.has(key))woodland.set(key,[])
woodland.get(key).push(x,y-h*.085,z,h,rand(),rand());treeCount++}
// Four independent conifer profiles. Bake branchlets once, filter down to canopy scale.
function firAtlas(){
 const canvas=document.createElement('canvas')
 canvas.width=1536;canvas.height=640
 const ctx=canvas.getContext('2d')
 let seed=778
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 function stroke(x,y,X,Y,w,v){
   ctx.strokeStyle='rgb('+v+','+v+','+v+')';ctx.lineWidth=w
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()
 }
 ctx.lineCap='round'
 for(let k=0;k<4;k++){
  let center=k*384+192
  stroke(center,635,center,210,11,65);stroke(center,400,center,8,5,100)
  for(let i=0;i<195;i++){
   let t=(i+rnd())/195,y=540-t*527,angle=i*2.4+rnd()*.4
   let r=171*(1-t)**(.67+.12*k)*(.54+.42*rnd())+3
   let x=r*cos(angle),drop=r*(.14+.25*rnd()-.31*t)+5
   let v=floor(94+65*t+43*sin(angle)+39*rnd())
   for(let j=0;j<26;j++){
    let f=j/26,X=center+x*f,Y=y+drop*f*(1.62-.84*f)+sin(f*13+i)*2
    let len=(.09+.16*rnd())*r*(1-.65*f)+3
    stroke(X,Y,center+x*(f+.05),Y+drop*.044,4,v)
    for(let u=0;u<5;u++){
     let dx=(rnd()-.39)*len*Math.sign(x),dy=(rnd()-.48-t*.25)*len*1.6
     stroke(X,Y,X+dx,Y+dy,1.5+rnd()*2,Math.min(255,v+floor(53*rnd()-12)))
    }
   }
  }
 }
 let map=new T.CanvasTexture(canvas);map.anisotropy=4;return map
}
U.branches={value:firAtlas()}
let fir=new T.BufferGeometry(),vtx=[],texCoords=[],index=[]
for(let j=0;j<3;j++){
 let a=j*PI/3
 for(let i=0;i<4;i++){
  let t=floor(i/2),s=i%2-.5,offset=(1-t)*.036*(j===1?-1:1)
  vtx.push(s*cos(a)-offset*sin(a),t,s*sin(a)+offset*cos(a))
  texCoords.push(i%2+j*2,t)
 }
 let b=4*j;index.push(b,b+1,b+2,b+2,b+1,b+3)
}
fir.setAttribute('position',new T.Float32BufferAttribute(vtx,3));fir.setAttribute('uv',new T.Float32BufferAttribute(texCoords,2));fir.setIndex(index)
let needles=new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexShader:`
uniform float tm,windSpeed;uniform vec3 sun;
varying vec3 p,pine;varying vec2 st;varying float branchSun;
void main(){
float panel=floor(uv.x*.5);
float tile=mod(panel+floor(instanceColor.b*104.),4.);
st=vec2((tile+uv.x-panel*2.)*.25,uv.y);
pine=instanceColor;
p=(instanceMatrix*vec4(position,1.)).xyz;
vec3 root=instanceMatrix[3].xyz;
branchSun=dot(normalize(vec3(p.x-root.x,.98,p.z-root.z)),sun);
p.xz+=vec2(1.,.38)*uv.y*uv.y*(.04+.014*windSpeed)*sin(tm*1.74+dot(root.xz,vec2(.097,.041)));
gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
fragmentShader:common+`uniform sampler2D branches;uniform vec4 blastLight;
varying vec3 pine;varying vec2 st;varying float branchSun;
void main(){
vec4 leaf=texture2D(branches,st);
if(leaf.a<.34)discard;
float light=.46+.48*st.y+.49*max(0.,branchSun);
vec3 c=mix(vec3(.23,.156,.096),pine,smoothstep(.126,.22,st.y))*light*(.49+1.08*leaf.r);
c+=vec3(.13,.115,.036)*pow(leaf.r,3.)*max(0.,branchSun);
float frost=smoothstep(485.,632.,p.y+packSnow*385.+leaf.r*78.)*smoothstep(.0,.2,packSnow);
c=mix(c,vec3(.69,.81,.91)*light,frost*smoothstep(.33,.76,leaf.r));
vec3 firelight=vec3(1.,.365,.059)*blastLight.w*exp(-length(p-blastLight.xyz)*.053);
gl_FragColor=vec4(clouds(haze(firelight+c*(1.-.53*storm+flashSky)*cloudShadow(p)*lightColor()*(.18+.88*day),p-cameraPosition),p-cameraPosition),1.);
}`})
let obj=new T.Object3D
for(let [cell,batch] of woodland){
 groves.set(cell,new Float32Array(batch))
let trees=new T.InstancedMesh(fir,needles,batch.length/6)
for(let j=0;j<batch.length;j+=6){
let x=batch[j],y=batch[j+1],z=batch[j+2],h=batch[j+3],r=batch[j+4],b=batch[j+5]
obj.position.set(x,y,z);obj.scale.set(h*(.39+r*.25),h,h*(.39+r*.25));obj.rotation.y=b*PI;obj.updateMatrix()
trees.setMatrixAt(j/6,obj.matrix);trees.setColorAt(j/6,new T.Color(.054+r*.179,.169+r*.204,.101+b*.124))}
trees.computeBoundingSphere();scene.add(trees)}
woodland.clear();canopyMap.needsUpdate=true
function group(parent,x=0,y=0,z=0){let g=new T.Group;parent.add(g);g.position.set(x,y,z);return g}
function mesh(g,geo,c,x,y,z){let m=new T.Mesh(geo,c.isMaterial?c:new T.MeshPhongMaterial({color:c,shininess:55}));m.position.set(x,y,z);g.add(m);return m}
function box(g,c,x,y,z,w,h,l){return mesh(g,new T.BoxGeometry(w,h,l),c,x,y,z)}
function cyl(g,c,x,y,z,a,b,h,k=24){return mesh(g,new T.CylinderGeometry(a,b,h,k),c,x,y,z)}
let red=0xc41b16,white=0xfffaf0,black=0x14212b,beacon=group(scene,247,height(247,200)-4,200)
for(let i=0;i<5;i++)cyl(beacon,i%2?red:white,0,5+10*i,0,8-i*.7,8.7-i*.7,10)
cyl(beacon,black,0,50,0,7,6,2);cyl(beacon,black,0,60,0,.1,6,5)
let lamp=new T.MeshBasicMaterial({color:0xffec95});cyl(beacon,lamp,0,54,0,4,4,7)
for(let i=0;i<12;i++){let a=i*PI/6;cyl(beacon,black,4*sin(a),54,4*cos(a),.23,.23,7);cyl(beacon,black,6.7*sin(a),52,6.7*cos(a),.12,.12,2)}
mesh(beacon,new T.TorusGeometry(6.7,.16,5,32),black,0,53,0).rotation.x=PI/2
box(beacon,white,-14,5,0,17,16,13);cyl(beacon,red,-14,15,0,0,14,6,4).rotation.y=PI/4
let beam=group(beacon,0,54,0);
const plane=group(scene),cessna=group(plane),jet=group(plane),glass=new T.MeshPhongMaterial({color:0x16334a,specular:0xaddfff,shininess:12}),paint=new T.MeshPhongMaterial({color:0xe51017,specular:0xffbca9,shininess:40}),navy=0x122f50
function oval(g,c,x,y,z,w,h,l){let m=mesh(g,new T.SphereGeometry(1,40,24),c,x,y,z);m.scale.set(w,h,l);return m}
function rod(g,c,a,b,r){let mid=a.clone().lerp(b,.5),m=cyl(g,c,...mid.toArray(),r,r,a.distanceTo(b),10);m.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());return m}
function loft(g,sections,col){let v=[],idx=[]
sections.forEach(([z,w,h,y],i)=>{for(let j=0;j<80;j++){let a=j*PI/40;v.push(w*cos(a),y+h*sin(a),z);let k=i*80+j,l=i*80+(j+1)%80;if(i)idx.push(k,k-80,l,l,k-80,l-80)}})
let geo=new T.BufferGeometry;geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(idx);geo.computeVertexNormals();return mesh(g,geo,col,0,0,0)}
function fin(g,c,pts,w){let s=new T.Shape;pts.forEach(([z,y],i)=>i?s.lineTo(-z,y):s.moveTo(-z,y));s.closePath();let m=mesh(g,new T.ExtrudeGeometry(s,{depth:w,bevelSize:.015,bevelThickness:.015,bevelSegments:2}),c,-w/2,0,0);m.rotation.y=PI/2;return m}
const hinges=[]
function moveSurfaces(){
 for(let h of hinges){
  let {m,source,angle}=h,a=angle()
  if(abs(a-h.last)<.001)continue
  h.last=a
  let pos=m.geometry.attributes.position
  for(let [i,x,y,z,offset] of source)pos.setXYZ(i,x,y-offset*sin(a),z+offset*(cos(a)-1))
  pos.needsUpdate=true;m.geometry.computeVertexNormals()
 }
}
function wing(g,c,base,tip,a,b,chord,end,up=0,thick=.12){let geo=new T.BufferGeometry,vs=[],ix=[]
for(let i=0;i<=32;i++){let t=i/32;for(let j=0;j<64;j++){let r=j*PI/32;vs.push(mix(base,tip,t),up*t+sin(r)*thick*(1-.55*t)*(1-.33*cos(r)),mix(a,b,t)+cos(r)*mix(chord,end,t)*.5);let k=i*64+j,l=i*64+(j+1)%64;if(i)ix.push(k,l,k-64,l,l-64,k-64)}}
geo.setAttribute('position',new T.Float32BufferAttribute(vs,3));geo.setIndex(ix);if(tip<0){for(let i=0;i<ix.length;i+=3){let a=ix[i];ix[i]=ix[i+1];ix[i+1]=a}geo.setIndex(ix)}geo.computeVertexNormals();let m=mesh(g,geo,c,0,0,0);m.material.side=T.DoubleSide
if(!base){
 let tail=abs(tip)<4
 for(let outer of (tail?[false]:[false,true])){
  let source=[]
  for(let i=0;i<vs.length;i+=3){
   let [x,y,z]=vs.slice(i,i+3),u=x/tip
   if(u<.12||u>.968||(!tail&&outer!==(u>.62)))continue
   let offset=z-mix(a,b,u)-mix(chord,end,u)*(tail?.14:.205)
   if(offset>0)source.push([i/3,x,y,z,offset])
  }
  hinges.push({m,source,last:99,angle:()=>tail?-elevator*.42:outer?-Math.sign(tip)*aileron*.38:flaps*rad})
 }
}
return m}
loft(cessna,[[-3,.02,.02,0],[-2.84,.44,.43,0],[-2.4,.59,.54,0],[-1.55,.65,.59,0],[-.84,.72,.82,.1],[.62,.72,.82,.1],[1.48,.55,.54,.13],[2.5,.34,.32,.22],[4.85,.1,.14,.38],[5,0,0,.4]],paint)
oval(cessna,glass,0,.45,.06,.745,.59,1.5)
oval(cessna,glass,0,.47,.8,.61,.43,.73).rotation.x=.27
let prop=group(cessna,0,0,-3);oval(prop,black,0,0,0,.065,1.06,.046);oval(prop,white,0,0,-.06,.18,.18,.28)
cyl(prop,new T.MeshBasicMaterial({color:0x888888,transparent:true,opacity:.13}),0,0,0,1,1,.014,48).rotation.x=PI/2
fin(cessna,paint,[[2.35,.38],[3.5,.85],[4.35,2.01],[4.95,2.01],[4.93,.36]],.13)
fin(cessna,white,[[3.78,1.27],[4.93,1.54],[4.93,1.72],[3.95,1.49]],.14)
loft(jet,[[-7,0,0,-.22],[-6.4,.59,.5,-.13],[-5.1,.89,.89,0],[-4.1,1,1,0],[2.9,1,1,0],[4,.88,.85,.12],[6,.47,.5,.46],[7.8,0,0,.85]],white)
oval(jet,glass,0,.39,-5.1,.87,.52,1.02)
fin(jet,navy,[[3.7,.69],[6.37,3.56],[7.21,3.56],[7.1,.66]],.19)
fin(jet,0xcfa45c,[[5.7,2.8],[7.2,3.07],[7.2,3.23],[5.9,3]],.21)
for(let s of [-1,1]){
let main=group(cessna,0,.93,-.25)
wing(main,paint,0,5.46*s,0,.18,1.77,1.04,.19)
oval(main,paint,s*5.46,.19,.18,.08,.06,.52)
for(let t of [.78,.84])wing(main,white,s*t*5.46,s*(t+.032)*5.46,.18*t,.18*(t+.032),1.78-.73*t,1.78-.73*(t+.032),.006,.128*(1-.55*t)).position.y=t*.19
rod(main,0x791911,V(s*1.1,.04,.81),V(s*5.4,.19,.7),.014)
rod(cessna,white,V(.53*s,-.48,.12),V(3.55*s,1.04,-.35),.045)
rod(cessna,paint,V(.68*s,-.11,.44),V(.66*s,.92,.44),.052)
rod(cessna,white,V(.68*s,.05,.37),V(.37*s,.27,2.45),.065);rod(cessna,white,V(.37*s,.27,2.45),V(.08*s,.43,4.89),.045)
rod(cessna,white,V(.46*s,-.43,.45),V(1.24*s,-1.37,.57),.058)
for(let [x,z] of [[1.24*s,.57],[0,-2.15]]){
rod(cessna,black,V(x,-1.12,z),V(x,-1.43,z),.04);oval(cessna,black,x,-1.44,z,.105,.245,.244);oval(cessna,paint,x,-1.34,z,.15,.185,.4)}
wing(cessna,paint,0,2.03*s,4.03,4.31,1.55,.84,.04,.069).position.y=.4
wing(cessna,white,1.62*s,1.76*s,4.25,4.275,.99,.94,.003,.045).position.y=.434
for(let i=0;i<6;i++)oval(jet,glass,s*.975,.2,-3.24+.88*i,.055,.24,.155)
rod(jet,navy,V(s*.95,-.28,-4),V(s*.95,-.28,3.8),.09)
wing(jet,white,0,7.7*s,0,2.5,3.9,.77,.59,.19).position.y=-.44
fin(jet,navy,[[2.1,.13],[2.99,1.13],[3.2,1.13],[2.9,.12]],.065).position.x=s*7.68
wing(jet,white,0,3.2*s,6.45,7.32,1.74,.79,.1,.084).position.y=3.5
box(jet,white,s*1.13,.4,3.67,1,.21,1.43)
let motor=group(jet,s*1.63,.55,3.54)
loft(motor,[[-1.32,.47,.47,0],[-1.2,.59,.59,0],[.52,.59,.59,0],[1.36,.39,.39,0]],white)
for(let z of [-1.32,1.36])cyl(motor,black,0,0,z,.4,.42,.17).rotation.x=PI/2
mesh(motor,new T.TorusGeometry(.4,.04,9,32),0x88939d,0,0,1.44)
for(let [g,w,y,z] of [[jet,7.7,.15,2.5],[cessna,5.51,1.12,-.06]])oval(g,new T.MeshBasicMaterial({color:s>0?0x44ff9c:0xff2311}),w*s,y,z,.06,.052,.1)}
let strobe=oval(cessna,lamp,0,2.08,4.8,.06,.071,.071)
let drops=new Float32Array(4200);for(let i=0;i<drops.length;i+=6){for(let j=0;j<3;j++)drops[i+j]=drops[i+3+j]=rand()*70-35;drops[i+4]+=.86;drops[i+5]-=.34}
let rainGeo=new T.BufferGeometry;rainGeo.setAttribute('position',new T.BufferAttribute(drops,3));let rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xbad1e7,transparent:true,opacity:.38}));scene.add(rain)

// Rudders hinge about the vertical stabilizers' trailing edges.
const rudderPivots=[]
for(let [body,z,y,h,w,c] of [[cessna,4.94,.49,1.48,.34,paint],[jet,7.17,.95,2.49,.5,navy]]){
 let pivot=group(body,0,y,z)
 fin(pivot,c,[[-.035,0],[.05,h],[w*.78,h],[w,.13]],.074)
 fin(pivot,body===jet?0xcfa45c:white,[[0,h*.72],[w*.86,h*.72],[w*.84,h*.81],[0,h*.81]],.08)
 rudderPivots.push(pivot)
}
