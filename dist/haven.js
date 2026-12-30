// A fixed winter sky at 46 degrees north. Rotate the full catalogue as one
// celestial sphere so changing camera, zoom and hour preserves constellations.
function makeStars(){
 const xyz=[],photometry=[],r=PI/180
 for(let i=0;i<brightSky.length;i+=4){
  let a=brightSky[i]*r*.001,d=brightSky[i+1]*r*.001
  xyz.push(cos(d)*cos(a),cos(d)*sin(a),sin(d))
  photometry.push(brightSky[i+2]*.01,brightSky[i+3]*100)
 }
 const pole=V(cos(27.13*r)*cos(192.86*r),cos(27.13*r)*sin(192.86*r),sin(27.13*r))
 // Faint, unresolved stars concentrate towards the galactic plane.
 let seed=1793,roll=()=>((seed=seed*16807%2147483647)/2147483647)
 let u=pole.clone().cross(V(0,0,1)).normalize(),v=pole.clone().cross(u)
 for(let i=0;i<13700;i++){
  let a=roll()*2*PI,d=(roll()+roll()+roll()-1.5)*.25
  xyz.push(...u.clone().multiplyScalar(cos(a)).addScaledVector(v,sin(a)).addScaledVector(pole,d).normalize().toArray())
  photometry.push(6.75+roll()*1.7,3900+roll()*4900)
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('photometry',new T.Float32BufferAttribute(photometry,2))
 let points=new T.Points(geo,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`
 attribute vec2 photometry;
 uniform mat3 celestial; uniform float tm,day,cloud;uniform vec2 screen;
 varying vec3 lightFlux;varying float radius;
 void main(){
  vec3 ray=celestial*position;
  gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*ray*15100.,1.);
  float m=photometry.x,k=photometry.y;
  float br=clamp((6.65-m)*.155,0.,1.);
  float px=clamp(screen.y/865.,.83,1.8);
  radius=(1.63+3.3*br*br)*px;
  gl_PointSize=radius*2.;
  vec3 tint=mix(vec3(1.,.66,.43),vec3(1.,.977,.905),smoothstep(2600.,5800.,k));
  tint=mix(tint,vec3(.653,.814,1.),smoothstep(5800.,12400.,k));
  float scint=1.+(.047+.156*exp(-5.*max(0.,ray.y)))*sin(tm*(2.+fract(position.x*351.)*6.)+position.y*751.);
  float atm=smoothstep(.005,.134,ray.y)*(1.-smoothstep(.03,.54,day))*(1.-.7*cloud);
  atm*=1.-smoothstep(.9997,.99994,dot(ray,normalize(vec3(-.42,.24,-1.))));
  lightFlux=tint*scint*atm*min(2.4,.35*exp2((6.35-m)*.61));
 }`,
 fragmentShader:`
 uniform sampler2D bankMap;uniform vec2 screen;
 varying vec3 lightFlux;varying float radius;
 void main(){
  vec2 delta=gl_PointCoord*2.-1.;
  float r2=dot(delta,delta);
  float core=exp(-r2*(5.6+radius*2.7));
  float glow=.092*exp(-4.1*r2)*smoothstep(2.,4.5,radius);
  float vis=1.-texture2D(bankMap,gl_FragCoord.xy/screen).a;
  gl_FragColor=vec4(lightFlux*(core+glow)*vis*vis,1.);
 }`}))
 points.frustumCulled=false;points.renderOrder=-999;scene.add(points)
 return ()=>{
  points.visible=U.day.value<.54&&!hangarBay.visible
  U.aurora.value=+($('mood').value==='5')
  if(!points.visible)return
  let h=(time+5)*PI/12,b=46*r
  U.celestial.value.set(-sin(h),cos(h),0,cos(h)*cos(b),sin(h)*cos(b),sin(b),cos(h)*sin(b),sin(h)*sin(b),-cos(b))
  U.galacticPole.value.copy(pole).applyMatrix3(U.celestial.value)
 }
}
const celestialFrame=makeStars()

// Six-wheel airport rescue tender. Local forward is -Z.
function makeTender(parent,index){
 const g=group(parent),[add,finish]=scenery(g),red=new T.MeshPhongMaterial({color:0xd52617,shininess:57,specular:0x875846}),
 rubber=0x14191b,steel=0x9ea9ad,trim=0x374049,hi=0xfbed53,ivory=0xf5efdf,
 glass=new T.MeshPhongMaterial({color:0x183448,specular:0x9ebac5,shininess:18})
 const wheels=[],strobes=[]
 add(rubber,0,.77,0,2.4,.57,9.82)
 add(red,0,1.74,-3.42,3,1.32,3.1)
 add(red,0,2.24,1.63,2.96,1.63,6.99)
 add(trim,0,3.12,1.68,2.89,.15,6.85)
 add(glass,0,2.58,-3.39,2.94,1.27,2.73)
 add(glass,0,2.62,-4.85,2.87,1.24,.14,.28)
 add(ivory,0,3.28,-3.32,3.03,.18,2.89)
 add(trim,0,2.63,-4.935,.085,1.26,.07,.28)
 add(rubber,0,.84,-5,3.12,.41,.54)
 add(steel,0,1.09,-5.05,3.16,.09,.46)
 add(trim,0,1.47,-4.99,1.45,.64,.07)
 for(let j=0;j<7;j++)add(steel,0,1.21+j*.081,-5.034,1.33,.021,.025)
 for(let s of [-1,1]){
  for(let z of [-2.05,-3.46])add(red,s*1.475,2.6,z,.082,1.32,.105)
  add(ivory,1.461*s,2.6,-4.8,.098,1.32,.105,.28)
  add(rubber,1.63*s,2.77,-4.29,.42,.057,.08)
  add(trim,1.84*s,2.55,-4.29,.16,.47,.29)
  add(steel,1.52*s,1.04,-4.66,.22,.105,.71)
  add(hi,1.511*s,1.82,-3.41,.035,.18,3.1)
  add(hi,1.498*s,1.68,1.62,.045,.17,6.95)
  add(ivory,1.498*s,1.82,1.62,.044,.052,6.95)
  add(steel,1.505*s,1.61,-3.72,.04,.065,.32)
  add(warmPane,1.14*s,1.43,-4.994,.54,.24,.12)
  add(hi,1.14*s,.84,-5.28,.68,.12,.046)
  add(trim,.69*s,2.29,-5.04,1.2,.042,.043,-.03,0,s*.15)
  for(let z of [-3.42,1.65,3.63]){
   add(rubber,s*1.32,1.405,z,.56,.14,1.61)
   let hub=group(g,s*1.345,.669,z)
   wheels.push(hub)
   cyl(hub,rubber,0,0,0,.668,.668,.51,32).rotation.z=PI/2
   cyl(hub,steel,s*.258,0,0,.385,.385,.04).rotation.z=PI/2
   cyl(hub,trim,s*.291,0,0,.236,.236,.067).rotation.z=PI/2
   cyl(hub,red,s*.33,0,0,.14,.14,.034).rotation.z=PI/2
   for(let j=0;j<8;j++)add(rubber,s*1.632,.669+.301*sin(j*PI/4),z+.301*cos(j*PI/4),.026,.08,.08)
   for(let a of [-1,1])add(trim,1.47*s,1.26,z+a*.77,.28,.12,.47,a*.79)
  }
  // Ribbed equipment shutters, door pulls, pump controls and louvres.
  for(let z of [-.93,.955,2.836]){
   add(trim,s*1.49,2.42,z,.058,1.11,1.8)
   add(steel,s*1.53,2.42,z,.041,1.014,1.68)
   for(let j=-5;j<=5;j++)add(0x606c70,s*1.558,2.42+j*.084,z,.012,.026,1.68)
   add(rubber,s*1.567,2.065,z,.041,.089,.49)
  }
  add(trim,s*1.495,1.02,-1.01,.082,.82,1.97)
  for(let j=0;j<4;j++)cyl(g,j%2?red:steel,s*1.56,1.03,-1.68+j*.43,.134,.134,.16,12).rotation.z=PI/2
  for(let j=0;j<8;j++)add(rubber,s*1.493,2.01+j*.122,4.43,.04,.058,.87)
  add(redMark,s*1.23,1.24,5.14,.35,.22,.1)
  add(steel,s*1.31,3.44,1.64,.05,.055,6.65)
  for(let j=0;j<6;j++)add(steel,1.31*s,3.31,-1.6+j*1.3,.052,.29,.05)
  add(steel,s*.34,2.26,5.21,.055,2.5,.06)
  for(let j=0;j<5;j++)add(hi,s*.7,1.36+j*.354,5.14,1.49,.157,.029,0,0,s*.36)
  add(trim,s*1.09,3.416,-4.12,.7,.12,.41)
 }
 for(let j=0;j<9;j++)add(steel,0,1.1+j*.29,5.23,.72,.035,.035)
 add(ivory,0,3.26,.75,2.1,.175,2.54)
 finish()
 for(let s of [-1,1]){
  decal(g,'R'+(index+1),'#fff9e9',s*1.511,1.48,-2.46,.82,.5,s)
  let bar=group(g,s*1.09,3.55,-4.12)
  box(bar,s<0?redMark:blueEdge,0,0,0,.67,.18,.32)
  let flash=bloom(3.85,2.5);bar.add(flash);flash.material.color.setHex(s<0?0xff2612:0x529bff)
  strobes.push(bar)
 }
 decal(g,'FIRE • RESCUE','#fff9e9',0,1.923,-4.996,2.57,.284,2)
 decal(g,'NORTH HAVEN  /  '+(index+1),'#fff9e9',0,3.358,.77,1.86,.57,0).rotation.x=-PI/2
 cyl(g,trim,0,3.42,-2.44,.43,.48,.28)
 cyl(g,red,0,3.795,-2.44,.17,.17,.58)
 rod(g,red,V(0,3.976,-2.4),V(0,4.16,-4.04),.138)
 rod(g,rubber,V(0,4.145,-3.91),V(0,4.194,-4.365),.158)
 const shadow=mesh(g,new T.PlaneGeometry(6.9,18),new T.MeshBasicMaterial({map:glowMap,transparent:true,color:0x080c0c,opacity:.84,depthWrite:false}),0,.076,0)
 shadow.rotation.x=-PI/2
 g.userData={wheels,strobes,speed:0};return g
}
function rescueFrame(dt,seconds){
 const p=plane.position,respond=!atHome&&(rough||belly||crash||mission===13)&&abs(p.x)<125&&abs(p.z+1050)<940
 trucks.forEach((g,k)=>{
  let d=g.userData,zPark=-1040+k*17
  if(!respond){g.position.set(-59,deck,zPark);g.rotation.y=-PI/2-.44;d.speed=0}
  else{
   let dx=-42-k*6-g.position.x,dz=clamp(p.z,-1725,-390)+k*15-g.position.z
   let dist=hypot(dx,dz),turn=Math.atan2(-dx,-dz)-g.rotation.y
   if(dist>.45)g.rotation.y+=clamp(Math.atan2(sin(turn),cos(turn)),-dt*2,dt*2)
   d.speed=mix(d.speed,Math.min(25,dist*1.16)*Math.max(0,cos(turn)),1-exp(-dt*2))
   let step=d.speed*dt
   g.position.x-=step*sin(g.rotation.y);g.position.z-=step*cos(g.rotation.y)
   for(let wheel of d.wheels)wheel.rotation.x-=step/.669
  }
  g.visible=!hangarBay.visible&&g.position.distanceTo(cam.position)<1250
  d.strobes.forEach((bar,j)=>{let u=(seconds+k*.21+j*.43)%.86;bar.visible=respond&&(u<.106||u>.174&&u<.284)})
 })
}

// The career showroom is local to hangarBay. The apron and aircraft outside
// keep their own time-of-day lighting when the player leaves the showroom.
function buildHangar(){
 const g=hangarBay,[add,finish]=scenery(g)
 const rib=0x435668,navy=0x203443,iron=0x182b37,rail=0xf4a129,red=0xb73121,
 silver=0x94a6ae,wall=0x687e8a,
 lamp=new T.MeshBasicMaterial({color:0xfffae8}),pane=new T.MeshBasicMaterial({color:0xb7d9ed}),
 pane2=new T.MeshBasicMaterial({color:0xe6f4fb})
 add(iron,0,13,0,46,.31,46)
 for(let side of [-1,1]){
  // Side rails, reinforced columns and translucent, divided clerestories.
  for(let axis=0;axis<2;axis++){
   const wallPart=(c,t,y,d,l,h,w)=>axis?add(c,t,y,side*d,l,h,w):add(c,side*d,y,t,w,h,l)
   wallPart(wall,0,6.5,22,44,13,.4)
   for(let i=-69;i<=69;i++)wallPart(rib,i*.312,6.5,21.78,.049,13,.105)
   wallPart(navy,0,2.1,21.69,44,4.2,.17)
   wallPart(rail,0,4.27,21.665,44,.16,.15)
   wallPart(iron,0,.21,21.55,44,.42,.32)
   for(let i=-3;i<=3;i++){
    let z=i*6
    wallPart(iron,z,6.5,21.37,.38,13,.6)
    wallPart(rib,z,6.5,21,.53,13,.15)
    wallPart(rail,z,.88,20.9,.57,1.76,.22)
    if(i===3)continue
    for(let k=0;k<5;k++)for(let j=0;j<3;j++)wallPart(j===2?pane2:pane,z+.84+k*1.08,6.57+j*1.195,21.5,1.01,1.12,.17)
    wallPart(iron,z+3,5.91,21.42,5.68,.15,.32)
    wallPart(iron,z+3,9.61,21.42,5.68,.15,.32)
   }
  }
  for(let i=-3;i<=3;i++){
   add(iron,side*16,11.6,i*6,12,.32,.37)
   add(rib,side*19.74,9.9,i*6,.29,4.35,.28,0,0,side*.64)
  }
 }
 for(let i=-3;i<=3;i++){
  let z=i*6
  for(let y of [10.7,12.66])add(rib,0,y,z,44,.23,.32)
  for(let j=-10;j<=10;j++)add(silver,j*2,11.7,z,.125,2.74,.13,0,0,j%2?.795:-.795)
  for(let x of [-14,-7,0,7,14]){
   add(iron,x,9.92,z,3.84,.24,.66)
   for(let s of [-1,1])add(silver,x+1.53*s,10.32,z,.048,.81,.047)
   add(lamp,x,9.773,z,3.62,.068,.51)
  }
 }
 // Overhead gantry, travelling hoist, maintenance gallery and stairs.
 for(let z of [12.6,13.8])add(rail,0,9.04,z,42,.76,.32)
 add(iron,6,8.72,13.2,2.26,.62,2.09)
 for(let x of [5.7,6.3])add(iron,x,7.14,13.2,.038,3.1,.038)
 add(rail,6,5.61,13.2,.7,.52,.47)
 add(iron,18.7,3.71,1,4.31,.31,35)
 for(let j=-8;j<=9;j++){
  add(rail,16.62,4.44,j*2,.059,1.16,.059)
  if(j%2===0)add(rib,17,1.8,j*2,.26,3.6,.26)
 }
 for(let y of [4.35,5])add(rail,16.62,y,1,.065,.065,35)
 for(let j=0;j<18;j++){
  add(silver,15.56,.203+j*.201,9+j*.296,1.84,.088,.309)
  if(!(j%3))for(let x of [14.68,16.44])add(rail,x,.72+j*.201,9+j*.296,.061,1.13,.065)
 }
 for(let x of [14.68,16.44])for(let y of [1.78,3])add(y>2?rail:iron,x,y,11.58,.107,.105,6.54,-.595)
 // Tool chests, benches, racks of spare parts, service doors and warning posts.
 for(let z of [-12,-7,-2,3,8]){
  add(navy,20.81,2,z,.89,4,4.22)
  for(let j=0;j<3;j++){
   add(silver,20,1+j,z,1.09,.085,4)
   for(let k=-1;k<=1;k++)add([rib,rail,red][(j+k+1)%3],20,1.39+j,z+1.24*k,.88,.69,1.16)
  }
 }
 for(let x of [-16,-5,2,13]){
  add(iron,x,1.08,20.86,4.96,2.16,.82)
  add(lamp,x,2.21,20.36,3.76,.071,.21)
  add(silver,x,1.14,20.31,4.96,.12,.95)
  for(let a of [-1,1])add(rail,x+2.53*a,.58,19.7,.17,1.16,.17)
 }
 for(let [x,z] of [[-7,17],[10,15.75],[12,-5],[13,3],[2,19]]){
  add(red,x,.723,z,2.06,1.19,.824)
  add(iron,x,1.35,z,2.14,.108,.91)
  for(let j=0;j<6;j++)add(silver,x,.295+.177*j,z-.422,1.87,.035,.03)
  for(let s of [-1,1])add(iron,x+.836*s,.11,z,.192,.22,.66)
 }
 for(let z of [-14.8,-3,8.7]){
  add(iron,21.1,1.42,z,.25,2.84,2.14)
  add(pane,20.95,1.86,z,.035,.8,1.65)
 }
 add(navy,10.44,4.14,21.18,10.67,2.99,.36)
 add(navy,20.78,7.71,3.04,.33,3.5,5.64)
 finish()
 decal(g,'NORTH HAVEN','#f3f4ec',10.48,4.33,20.963,9.6,1.77,2)
 decal(g,'FLIGHT SERVICES','#f6b548',10.48,3.25,20.963,6.72,.62,2)
 decal(g,'01','#f6b548',20.58,7.72,3.04,4.67,3.83,-1)
 decal(g,'5 T','#1c2a32',-.6,9,12.41,2.18,.73,2)
 // Textured, satin concrete with expansion joints and painted parking guides.
 let floorMesh=mesh(g,new T.PlaneGeometry(45,45),new T.ShaderMaterial({uniforms:{vapor:U.vapor},
 vertexShader:`varying vec2 st;void main(){st=position.xy*vec2(1.,-1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 st;uniform sampler2D vapor;
 void main(){
  vec2 grid=abs(fract(st*.25)-.5)*4.;
  float noise1=texture2D(vapor,st*.105).r,grain=texture2D(vapor,st*.96).r;
  float seams=1.-smoothstep(.0,.032,min(grid.x,grid.y));
  float r=length(st);
  float ring=1.-smoothstep(.05,.084,abs(r-10.68));
  float dash=step(.37,fract(atan(st.y,st.x)*10.186));
  float guide=1.-smoothstep(.047,.085,abs(abs(st.x)-11.6));
  float paint=max(guide,max(ring*dash,1.-smoothstep(.018,.048,abs(r-11.01))));
  vec3 cement=vec3(.245,.31,.353)*(.76+.29*noise1+.14*grain-.23*seams);
  vec3 col=mix(cement,vec3(.94,.63,.148),paint*.85);
  float reflection=pow(max(0.,cos(st.y*1.047+.09*grain)),7.)+pow(max(0.,cos(st.x*1.047+.12*noise1)),9.);
  col+=vec3(.13,.16,.18)*reflection*(.29+.7*noise1)*smoothstep(2.,14.,r);
  col*=.57+.43*smoothstep(1.,8.,r);
  col*=1.-.64*smoothstep(15.,22.,max(abs(st.x),abs(st.y)));
  gl_FragColor=vec4(col,1.);
 }`}),0,0,0)
 floorMesh.rotation.x=-PI/2
 const lightBay=new T.HemisphereLight(0xe1efff,0x9b9188,1.11)
 g.add(lightBay)
 let key=new T.DirectionalLight(0xffefd5,1.54);key.position.set(-7,12,-4);g.add(key,key.target)
 g.visible=false
}
function standAircraft(){
 // Fit each model to its own lowest solid part, including floats and skids.
 let low=Infinity,pt=V()
 plane.updateMatrixWorld(true)
 fleetModels[chosenPlane].traverseVisible(m=>{
  if(!m.isMesh||m.material.transparent)return
  let a=m.geometry.attributes.position
  for(let j=0;j<a.count;j++)low=Math.min(low,pt.fromBufferAttribute(a,j).applyMatrix4(m.matrixWorld).y)
 })
 if(isFinite(low))plane.position.y+=hangarBay.position.y+.006-low
}
function standShadow(){
 const sun=U.sun.value.clone()
 U.sun.value.set(-.27,1,-.08);paintCast();U.sun.value.copy(sun);castModel=-1
 footprint.position.copy(hangarBay.position);footprint.position.y+=.014;footprint.rotation.y=0
 footprint.scale.set(castSpan,1,castSpan);footprint.material.map=castTexture
 footprint.material.opacity=.46;footprint.visible=true
}

// Stream only nearby sections of the verge. All blades share a single material.
const vergeSections=[]
function plantVerges(){
 let seed=3501,rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const material=new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,
 vertexShader:`attribute vec4 tuft;varying vec3 p;varying float tone;
 uniform float tm,windSpeed;
 void main(){
  vec2 q=tuft.xz;
  float reach=1.-smoothstep(85.,180.,distance(cameraPosition,tuft.xyz));
  float h=tuft.w*reach;
  float gust=sin(dot(q,vec2(.24,.47))+tm*(1.21+windSpeed*.113));
  vec2 sway=vec2(.07+.009*windSpeed,.085)*gust*position.y;
  p=tuft.xyz+h*vec3(position.x+sway.x,position.y,position.z+sway.y);
  tone=.51+.59*position.y+.72*tuft.w;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`,
 fragmentShader:common+`varying float tone;void main(){
  vec3 blade=mix(vec3(.164,.262,.066),vec3(.494,.514,.212),smoothstep(.73,1.6,tone))*tone;
  blade*=vec3(.14,.19,.28)*(1.-day)+day*(.52+.76*max(0.,sun.y));
  blade=mix(blade,vec3(.8,.86,.92),smoothstep(260.,535.,p.y)*packSnow);
  gl_FragColor=vec4(haze(blade,p-cameraPosition),1.);
 }`})
 const a=[]
 for(let j=0;j<7;j++){
  let angle=j*2.4,x=cos(angle),z=sin(angle),r=rnd()*.55
  a.push(r*x-.096*z,-.06,r*z+.096*x,r*x+.096*z,-.06,r*z-.096*x,(r+.32)*x,.62+rnd()*.63,(r+.32)*z)
 }
 let blade=new T.Float32BufferAttribute(a,3)
 for(let [x0,z0,width,len] of [[0,-1050,27,720],[1110,2860,24,258],[-1950,1200,24,258]]){
  for(let side of [-1,1])for(let start=-len;start<len;start+=90){
   let batch=[],end=Math.min(len,start+90)
   for(let j=0;j<31*(end-start);j++){
    let gap=.74+26*rnd()**2,x=x0+side*(gap+width),dz=mix(start,end,rnd()),z=z0+dz
    if(!x0&&x<0&&(x< -36.7&&abs(dz)<298||Math.min(abs(dz),abs(abs(dz)-283))<8.6))continue
    if(x0&&x>x0+39&&abs(dz-55)<35)continue
    let y=surfaceY(groundMeshes[0],x,z)
    if(y<4)continue
    let h=(.094+.143*rnd())*(.64+clamp(gap*.11)*.77)*(.95+.14*sin(z*1.41+x))
    batch.push(x,y-.002,z,h)
   }
   let geom=new T.InstancedBufferGeometry()
   geom.setAttribute('position',blade);geom.setAttribute('tuft',new T.InstancedBufferAttribute(new Float32Array(batch),4))
   geom.instanceCount=batch.length/4
   let patch=new T.Mesh(geom,material);patch.frustumCulled=false;patch.visible=false;scene.add(patch)
   vergeSections.push([patch,V(x0+side*(width+11),x0<0?455:7,z0+(start+end)/2)])
  }
 }
}
plantVerges()
function havenFrame(dt,seconds){
 celestialFrame()
 if(hangarBay.visible)standShadow()
 rescueFrame(dt,seconds)
 for(let [patch,center] of vergeSections)patch.visible=cam.position.distanceToSquared(center)<230*230
}
