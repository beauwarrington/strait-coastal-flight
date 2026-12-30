// Exterior paint, tinted glazing and metal use the same moving environment as the coast.
const fleetModels=[cessna,jet,sst,floats,stunt,fighter]
const clearcoat=new Map()
function coatedSkin(source){
 if(clearcoat.has(source))return clearcoat.get(source)
 const m=source.clone(),windowPane=source===glass,metallic=source===alloy||source===metal||source===hotMetal
 m.shininess=windowPane?152:metallic?86:67
 m.specular.setHex(windowPane?0x90b9db:metallic?0x838890:0x393632)
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{coastMap:U.coast,cloudMap:U.vapor,shiftSky:U.airDrift,solar:U.sun,skyTime:U.day,amberSky:U.dusk,skyBase:U.base,skyCloud:U.cloud,skinKind:{value:windowPane?2:metallic?1:0}})
  shader.fragmentShader=`uniform sampler2D coastMap,cloudMap;
uniform vec2 shiftSky;uniform vec3 solar;
uniform float skyTime,amberSky,skyBase,skyCloud,skinKind;
`+shader.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 E=normalize(vViewPosition);
 vec3 R=inverseTransformDirection(reflect(-E,normal),viewMatrix);
 vec3 P=cameraPosition-inverseTransformDirection(E,viewMatrix)*length(vViewPosition);
 float fresnel=pow(1.-clamp(dot(E,normal),0.,1.),4.);
 vec3 warmth=mix(vec3(1.,.93,.82),vec3(1.,.52,.22),amberSky);
 vec3 reflectedSky=mix(vec3(.84,.9,.98)*warmth,vec3(.055,.246,.52),smoothstep(.015,.8,R.y));
 vec2 viewCloud=P.xz+R.xz*clamp((skyBase+107.-P.y)/max(.05,R.y),0.,6400.);
 float cloudBody=texture2D(cloudMap,(viewCloud-shiftSky)*.000106).r;
 reflectedSky=mix(reflectedSky,vec3(.95,.97,1.)*warmth,smoothstep(.65-.29*skyCloud,.79-.29*skyCloud,cloudBody)*smoothstep(.005,.23,R.y));
 vec3 scenery=mix(vec3(.014,.157,.196),reflectedSky,smoothstep(-.07,.09,R.y));
 for(int j=5;j>=1;j--){
  float d=float(j*j)*max(44.,P.y*.13);
  vec2 loc=P.xz+d*R.xz;
  float alt=texture2D(coastMap,loc/11600.+.5).r*1020.-170.;
  float silhouette=smoothstep(-.034,.034,(alt-P.y)/d-R.y)*smoothstep(-2.,11.,alt);
  scenery=mix(scenery,mix(vec3(.025,.106,.072),vec3(.49,.57,.61),smoothstep(60.,700.,alt)),silhouette);
 }
 float spec=max(0.,dot(R,solar));
 float gloss=skinKind>1.5?.61:skinKind>.5?.41:.137;
 vec3 basePaint=outgoingLight;
 outgoingLight=mix(basePaint,scenery*(.06+skyTime),min(.93,gloss+(.62-.58*gloss)*fresnel));
 outgoingLight+=warmth*skyTime*(.12+.84*gloss)*(.68*pow(spec,41.)+4.7*pow(spec,560.))*(1.-skyCloud*.79);
 #include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=>'strait-coat-10';clearcoat.set(source,m);return m
}
// Fit seams directly to the fuselage stations and wing airfoils, including tapered sections.
for(let [id,body] of fleetModels.entries()){
 let shellLines=[],studPoints=[],brights=[]
 body.traverse(o=>{
  if(!o.isMesh||!o.material.isMeshPhongMaterial)return
  let geo=o.geometry,attr=geo.attributes.position
  if(!attr)return
  if(attr.count>=280||o.material===alloy||o.material===glass)o.material=coatedSkin(o.material)
  if(geo.type!=='BufferGeometry'||!geo.index)return
  const wingSkin=attr.count===33*64
  if(!wingSkin&&(attr.count%80!==0||attr.count<240))return
  let stride=wingSkin?64:80,sections=attr.count/stride
  let sample=(i,j)=>{
   let a=floor(i),b=Math.min(a+1,sections-1),k=(j+stride)%stride
   const read=idx=>V().fromBufferAttribute(attr,idx).addScaledVector(V().fromBufferAttribute(geo.attributes.normal,idx),.006)
   let p=read(stride*a+k).lerp(read(stride*b+k),i-a)
   for(let node=o;node&&node!==body;node=node.parent){node.updateMatrix();p.applyMatrix4(node.matrix)}
   return p
  }
  let ribs=wingSkin?[6,13,20,25,30]:[]
  if(!wingSkin)for(let k=1;k<sections;k++){
   let n=Math.max(1,Math.round(abs(attr.getZ(k*80)-attr.getZ((k-1)*80))/1.27))
   for(let u=1;u<=n;u++)ribs.push(k-1+u/n)
  }
  for(let rib of ribs)for(let j=0;j<stride;j++){
   shellLines.push(sample(rib,j),sample(rib,j+1))
   if(j%3===0)studPoints.push(sample(Math.max(0,rib-(wingSkin?.21:.022)),j))
  }
  for(let j of wingSkin?[10,24,42,54]:[5,27,46,72])for(let i=0;i<sections-1;i++)shellLines.push(sample(i,j),sample(i+1,j))
  if(wingSkin)for(let i=3;i<32;i++)brights.push(sample(i,32),sample(i+1,32))
 })
 const wire=(list,color,opacity)=>body.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(list),new T.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false})))
 wire(shellLines,0x101922,id===5?.43:.27);wire(brights,0xe8f1ec,.56)
 body.add(new T.Points(new T.BufferGeometry().setFromPoints(studPoints),new T.PointsMaterial({size:.012,color:0xeae7db,transparent:true,depthWrite:false,opacity:.47})))
}
for(let s of [-1,1]){
 // Windshield pillars, recessed latch, fuel caps, pitot tubes, wing inspections.
 rod(cessna,paint,V(s*.691,.12,-.47),V(s*.627,.84,-.47),.027)
 rod(cessna,paint,V(s*.63,.13,-.84),V(s*.55,.86,-.7),.039)
 rod(cessna,alloy,V(s*.733,.065,.25),V(s*.738,.065,.03),.018)
 oval(cessna,black,s*.712,.022,.147,.025,.05,.152)
 for(let x of [1.6,3.16]){
  let y=1.045+.023*x
  cyl(cessna,alloy,x*s,y,-.26,.092,.092,.022,28)
  cyl(cessna,black,x*s,y+.014,-.26,.061,.061,.011,24)
 }
 rod(cessna,alloy,V(s*4.26,1,-.51),V(s*4.26,.9,-1.14),.014)
 oval(cessna,glass,s*4.76,1.09,-.613,.15,.065,.06)
 for(let z of [-.8,.04,.88])oval(cessna,alloy,s*.726,.126,z,.014,.014,.014)
 for(let b of [floats,stunt]){
  let span=b===floats?6:4.47,shade=b===floats?teal:amber
  rod(b,shade,V(.637*s,.42,-.13),V(.46*s,.99,-.12),.031)
  rod(b,shade,V(.52*s,.42,-.51),V(.33*s,.89,-.53),.026)
  wing(b,white,span*.79*s,span*.855*s,-.14,-.128,1.36,1.32,.008,.083).position.y=1.14
  decal(b,b===floats?'N40FH':'N8AR','#fff6dc',.106*s,1.03,3.44,.63,.19,s)
 }
 decal(floats,'NORTH HAVEN','#17404c',1.363*s,-1.43,-1.13,1.43,.18,s)
 rod(floats,alloy,V(.84*s,-1.31,-1.2),V(.84*s,-1.31,1.13),.021)
 rod(jet,0xd9b462,V(.981*s,-.168,-3.86),V(.981*s,-.168,3.23),.025)
 decal(sst,'G-NHAV','#183b60',.36*s,-.065,2.06,.91,.127,s)
 for(let x of [.99,1.43])mesh(sst,new T.TorusGeometry(.19,.021,8,36),hotMetal,s*x,-.36,4.307)
 for(let j=0;j<7;j++)rod(fighter,alloy,V(s*.97,.48,.12+j*.091),V(s*1.23,.26,.25+j*.091),.012)
}
const rotorBlur=new T.MeshBasicMaterial({color:0x788994,opacity:.1,transparent:true,depthWrite:false,side:T.DoubleSide})
for(let spin of spinners)mesh(spin,new T.CircleGeometry(1.13,48),rotorBlur,0,0,0)
// Soft footprint beneath the wheels, becoming more diffuse as the plane climbs.
let footprint=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.MeshBasicMaterial({map:glowMap,transparent:true,color:0x02070e,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}))
scene.add(footprint)
// Project individual aircraft parts along the solar vector. Refresh only near a surface.
let castCanvas=document.createElement('canvas')
castCanvas.width=castCanvas.height=256
let castTexture=new T.CanvasTexture(castCanvas),castTime=-1,castModel=-1,castSpan=32
function paintCast(){
 let ink=castCanvas.getContext('2d')
 ink.clearRect(0,0,256,256);ink.fillStyle='#fff'
 const sun=U.sun.value,pt=V(),sx=sun.x/Math.max(.32,sun.y),sz=sun.z/Math.max(.32,sun.y)
 const size=256/castSpan
 plane.updateMatrixWorld(true)
 let cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
 fleetModels[chosenPlane].traverseVisible(m=>{
  if(!m.isMesh||m.material.transparent)return
  let v=m.geometry.attributes.position,pts=[],skip=Math.max(1,floor(v.count/94))
  for(let k=0;k<v.count;k+=skip){
   pt.fromBufferAttribute(v,k).applyMatrix4(m.matrixWorld).sub(plane.position)
   pts.push([128+(pt.x-pt.y*sx)*size,128+(pt.z-pt.y*sz)*size])
  }
  pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
  const hull=[]
  for(let j=0;j<2;j++){
   let cut=hull.length
   for(let p of pts){while(hull.length>cut+1&&cross(hull.at(-2),hull.at(-1),p)<=0)hull.pop();hull.push(p)}
   hull.pop();pts.reverse()
  }
  ink.beginPath();for(let p of hull)ink.lineTo(...p);ink.closePath();ink.fill()
 })
 castTexture.needsUpdate=true
}
function trackShadow(){
 const p=plane.position,overStrip=abs(p.x)<27&&abs(p.z+1050)<720
 let surface=overStrip?deck:Math.max(0,height(p.x,p.z))
 if(mission===5&&abs(p.z-seaZ)<158&&abs(p.x-seaX)<35)surface=shipY()
 let h=Math.max(0,p.y-surface)
 footprint.visible=!crash&&h<68&&U.day.value>.005
 if(!footprint.visible)return
 let accurate=h<27&&selectedQuality!=='lite'
 if(accurate&&(castModel!==chosenPlane||t<castTime||t-castTime>.12)){
  castTime=t;castModel=chosenPlane;paintCast()
 }
 footprint.material.map=accurate?castTexture:glowMap
 let drift=Math.min(h/Math.max(.32,U.sun.value.y),56)
 footprint.position.set(p.x-U.sun.value.x*drift,surface+.12,p.z-U.sun.value.z*drift)
 footprint.material.opacity=.73*exp(-h/23)*U.day.value
 footprint.scale.set(13+(fast?7:0)+h*.38,1,10+(fast?8:0)+h*.46)
 footprint.rotation.y=-heading
 if(accurate){
  footprint.scale.set(castSpan,1,castSpan);footprint.rotation.y=0
  footprint.material.opacity=.54*exp(-h/19)*U.day.value
 }
}
