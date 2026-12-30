// STRAIT • Coastal Flight. Local forest detail, planar reflection, runoff and winter weather.
const alpineFrame=(()=>{
 // A separate, low-resolution view across sea level. Only reflect the moving fleet,
 // airframe and a terrain proxy. Never draw the water into its own texture.
 const eye=new T.PerspectiveCamera(),mirror=new T.WebGLRenderTarget(512,288)
 U.mirrorMap={value:mirror.texture};U.seaMirror={value:new T.Matrix4()};U.mirrorWeight={value:0}
 let prepared=false
 for(let root of [carrier,...fleet,hemi,light])root.traverse(m=>m.layers.enable(3))
 let relief=new T.PlaneGeometry(11600,11600,181,181).rotateX(-PI/2),rp=relief.attributes.position
 for(let j=0;j<rp.count;j++)rp.setY(j,groundMeshes[0].pos.getY(floor(j/182)*4*725+(j%182)*4))
 relief.computeVertexNormals()
 const reflectionLand=shader(relief,'norm=normal;',`
 varying vec3 norm;
 void main(){
 if(p.y<0.)discard;
 float cliff=1.-smoothstep(.35,.85,norm.y);
 vec3 color=mix(vec3(.065,.17,.126),vec3(.28,.30,.34),cliff);
 color=mix(color,vec3(.72,.81,.88),smoothstep(495.,650.,p.y+packSnow*343.-125.*cliff));
 color*=.54+.53*max(0.,dot(sun,normalize(norm)))+.18*n(p.xz*.04);
 gl_FragColor=vec4(haze(color,p-cameraPosition),1.);}`)
 reflectionLand.layers.set(3)
 const direction=V(),savedColor=new T.Color()
 function reflectSea(){
  if(!prepared){plane.traverse(m=>m.layers.enable(3));prepared=true}
  const y=cam.position.y
  U.mirrorWeight.value=clamp((1450-y)/460)
  if(y<=0||!U.mirrorWeight.value){U.mirrorWeight.value=0;return}
  const w=selectedQuality==='fine'?768:selectedQuality==='lite'?288:512
  mirror.setSize(w,Math.round(w/clamp(cam.aspect,.74,2.3)))
  eye.copy(cam,false);eye.layers.set(3)
  eye.position.y=-y
  cam.getWorldDirection(direction);direction.y*=-1
  eye.up.set(0,1,0).applyQuaternion(cam.quaternion);eye.up.y*=-1
  eye.lookAt(direction.add(eye.position));eye.updateMatrixWorld()
  U.seaMirror.value.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse)
  const alpha=renderer.getClearAlpha(),shadows=renderer.shadowMap.enabled,shown=plane.visible
  renderer.getClearColor(savedColor);renderer.setClearColor(0,0);renderer.shadowMap.enabled=false
  plane.visible=!crash
  renderer.setRenderTarget(mirror);renderer.render(scene,eye);renderer.setRenderTarget(null)
  plane.visible=shown;renderer.shadowMap.enabled=shadows;renderer.setClearColor(savedColor,alpha)
 }

 // Solid tapered trunks and whorls of radial boughs grow through the far canopy
 // on approach. Reuse a fixed instance pool and stable tree transforms.
 const verts=[],indices=[],colors=[]
 function tri(a,b,c,tint){
  let first=verts.length/3
  verts.push(...a,...b,...c);indices.push(first,first+1,first+2)
  for(let k=0;k<3;k++)colors.push(...tint)
 }
 for(let i=0;i<7;i++){
  let a=i*2*PI/7,b=(i+1)*2*PI/7
  tri([.046*cos(a),0,.046*sin(a)],[0,.98,0],[.046*cos(b),0,.046*sin(b)],[1.27,.52,.33])
 }
 for(let k=0;k<12;k++)for(let j=0;j<8;j++){
  let a=2.4*k+j*.7854+.11*sin(j+k),h=.25+k*.062+.014*cos(a*3),r=.551*(1-h)**.73*(.83+.22*sin(31*a))
  let point=(f,u,y)=>[r*(cos(a)*f-sin(a)*u),h+r*y,r*(sin(a)*f+cos(a)*u)]
  let start=point(0,0,.15),ridge=point(.66,0,.001),tip=point(1,0,-.083+.07*sin(a))
  for(let side of [-1,1]){
   let edge=point(.49,side*.255,-.114),end=point(.86,side*.14,-.17)
   tri(start,edge,ridge,[.61,.61,.64])
   tri(ridge,edge,end,[.83,.89,.85])
   tri(ridge,end,tip,[1.18,1.12,.98])
  }
 }
 const crown=new T.BufferGeometry()
 crown.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 crown.setAttribute('tint',new T.Float32BufferAttribute(colors,3));crown.setIndex(indices)
 const bark=new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexShader:`
 attribute vec3 tint;uniform float tm,windSpeed;varying vec3 p,albedo;
 void main(){
 vec3 center=instanceMatrix[3].xyz;
 float fade=1.-smoothstep(117.,213.,distance(center,cameraPosition));
 vec3 local=position;local.xz*=fade;
 p=(instanceMatrix*vec4(local,1.)).xyz;
 p.xz+=vec2(1.,.38)*local.y*local.y*(.04+.014*windSpeed)*sin(tm*1.74+dot(center.xz,vec2(.097,.041)));
 albedo=instanceColor*tint*(.57+.62*position.y);
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:common+`varying vec3 albedo;
 void main(){
 vec3 normal=normalize(cross(dFdx(p),dFdy(p)));
 float grit=n(p.xz*9.+p.y*6.);
 vec3 c=mix(albedo,vec3(.74,.83,.93),smoothstep(470.,630.,p.y+packSnow*380.+grit*44.)*smoothstep(.0,.22,packSnow)*abs(normal.y));
 c*=.53+.62*max(0.,dot(normal,sun))+.27*grit;
 gl_FragColor=vec4(clouds(haze(c*cloudShadow(p)*lightColor()*(.18+.88*day),p-cameraPosition),p-cameraPosition),1.);}`})
 const closeTrees=new T.InstancedMesh(crown,bark,1600),transform=new T.Object3D(),color=new T.Color(),last=V(1e6,0,0)
 closeTrees.setColorAt(0,color);closeTrees.frustumCulled=false;closeTrees.count=0;scene.add(closeTrees)
 function forestPass(){
  let p=cam.position
  if(last.distanceToSquared(p)<196)return
  last.copy(p);let choices=[]
  for(let i=floor((p.x-235)/640);i<=floor((p.x+235)/640);i++)for(let j=floor((p.z-235)/640);j<=floor((p.z+235)/640);j++){
   let b=groves.get(i+','+j);if(!b)continue
   for(let k=0;k<b.length;k+=6){
    let d=(b[k]-p.x)**2+(b[k+1]-p.y)**2+(b[k+2]-p.z)**2
    if(d<231**2)choices.push([d,b,k])
   }
  }
  let max=selectedQuality==='lite'?420:1600
  if(choices.length>max)choices.sort((a,b)=>a[0]-b[0])
  closeTrees.count=Math.min(choices.length,max)
  for(let i=0;i<closeTrees.count;i++){
   let [,b,k]=choices[i],h=b[k+3],r=b[k+4],v=b[k+5],w=h*(.39+r*.25)
   transform.position.fromArray(b,k);transform.rotation.y=v*PI;transform.scale.set(w,h,w);transform.updateMatrix()
   closeTrees.setMatrixAt(i,transform.matrix)
   closeTrees.setColorAt(i,color.setRGB(.054+r*.179,.169+r*.204,.101+v*.124))
  }
  closeTrees.instanceMatrix.needsUpdate=true
  if(closeTrees.instanceColor)closeTrees.instanceColor.needsUpdate=true
 }
 // Basin spillways. Sample the triangulated bed so cascades follow the rendered
 // cliff at the lip. Accumulated path length keeps foam moving downstream.
 const current=new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexShader:`
 varying vec3 p,flow;
 attribute vec3 stream;
 void main(){
 flow=stream;p=position;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:common+`
 varying vec3 flow;
 void main(){
 float fall=max(0.,flow.z);
 vec2 q=vec2(flow.x*2.9,(flow.y-tm*9.)*.036);
 float ripple=texture2D(vapor,q*.24).r;
 float lace=texture2D(vapor,vec2(q.x*.43,flow.y*.003-tm*.073)+ripple*.022).r;
 float white=smoothstep(.48,.76,lace+.21*ripple+.11*abs(flow.x)+.27*fall);
 vec3 d=normalize(p-cameraPosition);
 vec2 chop=texture2D(reliefMap,p.xz*.017+vec2(tm*.019,-tm*.015)).rg-.5;
 vec3 r=reflect(d,normalize(vec3(chop.x*.22,1.,chop.y*.24)));
 float gloss=pow(1.-abs(d.y),3.);
 vec3 c=mix(vec3(.028,.212,.243),vec3(.11,.58,.564),.41+.53*ripple);
 if(flow.z<0.){
  float h=ground(p.xz);
  c=mix(vec3(.017,.175,.218),vec3(.16,.63,.57),smoothstep(p.y-7.,p.y+1.,h)+.12*chop.x);
  white=0.;
 }
 float cover=weatherMap(p.xz+r.xz*545.);
 c=mix(c,mix(vec3(.22,.44,.585),horizon(),cover),.13+.63*gloss);
 c+=lightColor()*pow(max(dot(sun,r),0.),540.)*1.8*(1.-cloud);
 c=mix(c,vec3(.81,.94,.96),white*.73);
 // Broken curtains of spray, with independent sheets and narrow vertical threads.
 if(fall>.001){
  float f=flow.y*.007;
  float a=flow.x+.028*sin(f*9.+flow.x*12.)+.025*(ripple-.5);
  float sheets=texture2D(vapor,vec2(a*.31+.16,f*.146-tm*.036)).r;
  float threads=texture2D(vapor,vec2(a*1.27,f*.38-tm*.089)).r;
  float coverage=.54*sheets+.46*threads-.34*smoothstep(.58,1.,abs(a));
  if(coverage<.29*fall)discard;
  float foam=smoothstep(.24,.71,coverage+.07*lace);
  vec3 foamTint=mix(vec3(.062,.17,.19),vec3(.94,.99,1.),foam)*(.62+.64*threads);
  c=mix(c,foamTint,fall);
 }
 c*=cloudShadow(p)*(.22+.78*day)*(.6+.4*shade(p));
 gl_FragColor=vec4(clouds(haze(c,p-cameraPosition),p-cameraPosition),1.);
 }`})
 function streamMesh(geo,values){
  geo.setAttribute('stream',new T.Float32BufferAttribute(values,3))
  let m=new T.Mesh(geo,current);scene.add(m)
 }
 const spray=[]
 for(let l of [...tarns,{x:-1580,z:1080,dir:1,lip:340,run:550,rx:0}]){
  if(l.rx){
   let pool=new T.CircleGeometry(1,96).rotateX(-PI/2).scale(l.rx*1.13,1,l.rz*1.13).translate(l.x,l.y,l.z)
   streamMesh(pool,Array.from(pool.attributes.position.array,(_,k)=>k%3===2?-1:0))
  }
  let start=l.rx*.65,rows=Math.ceil((l.run-start)/3),cols=42,values=[],length=0,previous
  let geo=new T.PlaneGeometry(1,1,cols,rows),pos=geo.attributes.position
  for(let i=0;i<=rows;i++){
   let u=mix(start,l.run,i/rows),x=l.x+u*l.dir,z=l.rx?channel(l,u):1080+30*sin(u*.0156)
   let cliff=clamp((u-l.lip+15)/23)*clamp((l.lip+62-u)/24)
   let width=(l.rx?21:14)+3*sin(u*.059)+3*cos(u*.117)-cliff*2
   let ground=surfaceY(groundMeshes[0],x,z)
   let y=l.rx?Math.max(riverLevel(l,u),ground+2.4):ground+2.1
   if(previous)length+=hypot(x-previous.x,y-previous.y,z-previous.z)
   previous=V(x,y,z)
   for(let j=0;j<=cols;j++){
    let k=i*(cols+1)+j,side=j/cols*2-1,sz=z+side*width
    let level=mix(y,surfaceY(groundMeshes[0],x,sz)+1.8,cliff*.93)
    let plume=cliff*(5.4+1.45*sin(side*24+u*.035)+1.04*cos(side*12))
    pos.setXYZ(k,x+plume*l.dir,level+.21*sin(8*side+u*.18)-1.34*side**6,sz)
    values.push(side,length,cliff)
   }
   if(u>l.lip+41&&u<l.lip+82)spray.push([x,y+11,z])
  }
  streamMesh(geo,values)
 }
 let mist=[]
 function cascades(now){
  if(!mist.length&&cloudInk)mist=spray.map(([x,y,z])=>hazeSprite(scene,x,y,z,38,0xddefff,.35))
  mist.forEach((m,i)=>{
   let f=(now*.37+i*.618)%1,[x,y,z]=spray[i]
   m.position.set(x+f*8,y+19*f,z+sin(i*9+f)*19)
   m.scale.setScalar(24+55*f);m.material.opacity=.61*sin(PI*f)*(.25+.75*U.day.value)
  })
 }
 // A camera-relative volume with world-anchored flakes. Wrap at the invisible perimeter.
 const snowGeo=new T.BufferGeometry(),flakes=new Float32Array(8500*3)
 for(let i=0;i<flakes.length;i++)flakes[i]=(i*.754877666+sin(i*56.73)*813.5)%1
 snowGeo.setAttribute('position',new T.BufferAttribute(flakes,3))
 U.flurry={value:0}
 const snow=new T.Points(snowGeo,new T.ShaderMaterial({uniforms:U,depthWrite:false,transparent:true,
 vertexShader:`
 uniform float tm,flurry,day;uniform vec2 airDrift,screen;varying float opacity;
 void main(){
 vec3 q=position*59.+vec3(airDrift.x*.68+sin(tm+position.z*37.),-tm*(1.6+abs(position.x)*2.6),airDrift.y*.77+cos(tm*.9+position.y*31.));
 vec3 local=mod(q-cameraPosition+29.5,59.)-29.5;
 vec4 v=viewMatrix*vec4(cameraPosition+local,1.);
 gl_Position=projectionMatrix*v;
 gl_PointSize=clamp(screen.y*.042/max(.32,-v.z),1.2,8.);
 opacity=(.32+.55*day)*flurry*(1.-smoothstep(18.,29.,length(local)))*smoothstep(.8,3.,length(local));}`,
 fragmentShader:`varying float opacity;void main(){
 gl_FragColor=vec4(.9,.96,1.,opacity*(1.-smoothstep(.11,.5,length(gl_PointCoord-.5))));}`}))
 snow.frustumCulled=false;scene.add(snow)
 return dt=>{
  let snowy=weather===5,step=playing?dt:0
  U.flurry.value=snowy?clamp((U.base.value+364-cam.position.y)/113):0
  snow.visible=U.flurry.value>.001
  U.packSnow.value=clamp(U.packSnow.value+step*(snowy?.024:-.007))
  U.wetGlass.value=mix(U.wetGlass.value,rain.visible?1:0,1-exp(-step*(rain.visible?2.1:.58)))
  U.glassFlow.value+=step*(.53+clamp(spd/130)*1.6)
  forestPass();cascades(U.tm.value);reflectSea()
 }
})()
