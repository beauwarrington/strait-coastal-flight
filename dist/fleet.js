// Airframes in local metres. Nose points toward -Z. Station profiles define the
// cross section independently of wing planform, landing gear and moving parts.
function rebuildFleet(){
 const sides=[-1,1],dark=0x1b242c,carbon=0x30383d,steel=coatedSkin(alloy),pane=coatedSkin(glass)
 const skin=color=>coatedSkin(new T.MeshPhongMaterial({color}))
 function shell(g,mat,stations,shape=1){
  let m=loft(g,stations,mat),a=m.geometry.attributes.position
  for(let i=0;i<a.count;i++){
   let [,w,h,y]=stations[floor(i/80)],u=i*PI/40
   let soft=x=>Math.sign(x)*abs(x)**shape
   a.setXYZ(i,w*soft(cos(u)),y+h*soft(sin(u)),a.getZ(i))
  }
  m.geometry.computeVertexNormals()
  return m
 }
 function panel(g,mat,corners){
  let geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(corners.flat(),3))
  geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals()
  let m=mesh(g,geo,mat,0,0,0);m.material.side=T.DoubleSide
  corners.forEach((p,i)=>rod(g,carbon,V(...p),V(...corners[(i+1)%4]),.014))
 }
 function fan(g,x,y,z,r,l,c,spike=false){
  let b=group(g,x,y,z)
  shell(b,c,[[-l,.89*r,.89*r,0],[-l*.87,r,r,0],[l*.29,r,r,0],[l*.78,.86*r,.86*r,0],[l,.73*r,.73*r,0]])
  for(let sign of sides){
   let rad=r*(sign>0?.71:.89)
   ring(b,steel,0,0,sign*l,rad,r*.053)
   front(b,dark,0,0,sign*l,rad,.025)
   ring(b,carbon,0,0,sign*(l+.02),rad*.74,.028)
  }
  // Curved vanes share one buffer per intake.
  let v=[]
  for(let j=0;j<24;j++){
   let a=PI*j/12
   for(let [u,h] of [[a,.22],[a+.26,.83],[a+.37,.83],[a,.22],[a+.37,.83],[a+.14,.22]])v.push(r*h*cos(u),r*h*sin(u),-l-.023)
  }
  let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.computeVertexNormals()
  mesh(b,geo,new T.MeshPhongMaterial({color:0x66717a,side:T.DoubleSide}),0,0,0)
  front(b,carbon,0,0,l+.024,.45*r,.02)
  ring(b,hotMetal,0,0,l+.054,r*.446,r*.046)
  oval(b,iron,0,0,l+.03,.248*r,.248*r,r*.52)
  for(let f of [-.72,.36])ring(b,carbon,0,0,l*f,r*(f<0?1:.987),r*.009)
  if(spike)cyl(b,carbon,0,0,-l-.58,0,r*.6,1.2,32).rotation.x=-PI/2
  else oval(b,steel,0,0,-l,r*.23,r*.23,r*.37)
 }
 function screw(g,i,x,y,z,r,blades){
  let hub=group(g,x,y,z),heli=i===8
  motors.push([hub,i,heli])
  if(heli)hub.rotation.x=PI/2
  for(let j=0;j<blades;j++){
   let root=group(hub);root.rotation.z=j*PI*2/blades
   let blade=box(root,dark,0,r*.53,0,r*(heli?.061:.098),r*.93,.042)
   blade.rotation.y=.26
   box(root,0xf1b940,0,r*.96,0,r*.087,r*.052,.05)
  }
  oval(hub,steel,0,0,0,.198,.198,.29)
  mesh(hub,new T.CircleGeometry(r,64),rotorBlur,0,0,0)
 }
 function nav(g,s,w,y,z){oval(g,s<0?redMark:ledGreen,s*w,y,z,.058,.052,.105)}
 function cockpit(g,x,y,z,w,h,l){
  oval(g,pane,x,y,z,w,h,l)
  for(let u of [-.55,.48]){
   let v=sqrt(1-u*u)
   tube(g,carbon,Array.from({length:13},(_,j)=>[x+(w+.009)*v*cos(j*PI/12),y+(h+.009)*v*sin(j*PI/12),z+u*l]),.019)
  }
 }
 function cabin(g,w,bot,top,z,back){
  for(let s of sides){
   let a=s*w
   panel(g,pane,[[0,bot,z-.48],[a,bot,z],[a*.85,top,z+.36],[0,top,z+.25]])
   panel(g,pane,[[a,bot,z],[a*1.01,bot,back],[a*.85,top,back-.19],[a*.85,top,z+.36]])
   rod(g,carbon,V(a*1.01,bot,(back+z)/2),V(a*.86,top,(back+z)/2+.09),.033)
  }
 }
 // Replace bubble windscreens with framed, raked panels on the cabin types.
 for(let [g,z] of [[cessna,.06],[cessna,.8],[jet,-5.1],[floats,.12],[stunt,.12],[sst,-4.47]]){
  for(let child of g.children)if(child.geometry?.type==='SphereGeometry'&&child.position.x===0&&child.position.z===z&&child.position.y>0)child.visible=false
 }
 // Nose oleo, fork and front torque link.
 rod(cessna,steel,V(0,-.382,-2.08),V(0,-1.224,-2.15),.056)
 rod(cessna,carbon,V(0,-.49,-2.085),V(0,-.894,-2.124),.086)
 for(let side of sides)rod(cessna,steel,V(0,-1.193,-2.147),V(.114*side,-1.43,-2.15),.024)
 cabin(cessna,.728,.195,.905,-.89,.88)
 cabin(floats,.63,.19,.995,-.85,.95)
 cabin(jet,.858,.37,.851,-5.27,-4.32)
 cabin(sst,.31,.115,.339,-4.58,-3.92)
 cockpit(stunt,0,.54,.24,.47,.45,.98)
 for(let s of sides){
  // Cowling apertures, boots, fairings, rigging and wing fences.
  oval(cessna,dark,.273*s,.01,-2.868,.136,.079,.05)
  oval(cessna,white,.546*s,.28,1.17,.062,.203,.238).rotation.y=s*.22
  tube(floats,teal,[[s*1.13,-1.29,-2.86],[s*1.35,-1.36,-2.37],[s*1.397,-1.39,.27],[s*1.22,-1.26,2.38]],.026)
  rod(stunt,steel,V(.96*s,1.03,-.3),V(3.18*s,-.36,.54),.014)
  oval(stunt,amber,s*.97,-1.31,-.66,.18,.246,.425)
  for(let j=0;j<6;j++)oval(stunt,dark,s*.56,.01,-2.32+j*.099,.052,.134,.034)
  for(let j=0;j<3;j++)oval(jet,white,s*(2.22+1.53*j),-.39+.117*j,1.82+.26*j,.081,.093,.55)
  for(let j=0;j<4;j++)rod(sst,carbon,V(s*(.61+j*.58),-.07,3.06),V(s*(.61+j*.58),-.07,3.96-j*.152),.011)
  // Blend the twin engine bays into the spine and sharpen the intake lips.
  let bay=group(fighter,s*.667,0,0)
  shell(bay,airfoilSkin,[[-2.18,.33,.26,-.135],[-1.05,.58,.51,-.068],[1.1,.66,.63,.012],[4.15,.58,.59,.02],[5.24,.53,.52,0]],.86)
  panel(fighter,iron,[[s*.56,.08,-2.48],[s*1.29,.204,-2.36],[s*1.32,.26,-1.6],[s*.48,.53,-1.8]])
  for(let j=0;j<3;j++)rod(fighter,carbon,V(s*(.77+.11*j),.58,1.63),V(s*(.77+.11*j),.54,2.21),.018)
 }
 // Individually lofted airframes. Front, wing box, empennage, tail cone.
 for(let [j,[name,type,price,speed,col,w,l]] of specs.entries()){
  let i=j+6,g=group(plane),c=skin(col)
  g.visible=false;fleetModels.push(g);names.push(name)
  if(i===6){
   shell(g,c,[[-5.65,.14,.22,-.21],[-5.39,.425,.405,-.12],[-4.32,.57,.66,-.015],[-3.13,.61,.71,0],[-1.2,.61,.68,0],[1,.52,.59,.02],[3.3,.36,.4,.36],[5.42,.105,.177,.48]],.77)
   cockpit(g,0,.516,-3.29,.49,.611,1.26)
   for(let k=0;k<8;k++)rod(g,carbon,V(-.522,.142,-4.49+k*.054),V(-.57,-.16,-4.39+k*.054),.014)
   oval(g,c,0,.592,-1.85,.465,.339,1.32)
   for(let s of sides){
    wing(g,c,0,s*3,-.17,-.16,2.26,2.05,0,.174).position.y=-.31
    wing(g,c,s*3,s*w,-.16,.056,2.05,1.41,.35,.142).position.y=-.31
    oval(g,c,s*2.63,-.39,.07,.31,.374,1.32)
    wing(g,c,0,s*2.89,4.63,4.64,1.45,1.29,.026,.085).position.y=.44
    let keel=group(g,s*2.43,0,0)
    fin(keel,c,[[3.67,.06],[4.1,2.29],[5.18,2.29],[5.42,.02]],.118)
    fin(keel,carbon,[[4.05,2.03],[4.11,2.305],[5.19,2.305],[5.24,2.03]],.136)
    decal(keel,'ST  021','#202a31',s*.089,1.61,4.69,1.04,.27,s)
    box(g,c,s*.971,.56,2.36,1.26,.226,1.55)
    fan(g,s*1.551,.913,2.24,.702,1.425,c)
    for(let u of [1.12,1.89,3.57,4.61,5.65,6.58]){
     let mount=group(g,s*u,-.534+Math.max(0,u-3)*.079,.08)
     fin(mount,carbon,[[-.73,.17],[-.38,-.26],[.51,-.26],[.67,.17]],.067)
    }
    nav(g,s,w,.047,.04)
   }
  }
  if(i===7||i===13){
   let cub=i===13
   shell(g,c,[[-l,.27,.32,-.028],[-l+.34,.465,.479,0],[-1.49,.526,.591,0],[-.43,.543,.718,0],[.55,.49,.584,.035],[l-.65,.128,.197,.208],[l,.047,.066,.255]],cub?.61:.87)
   if(cub)cabin(g,.542,.147,.89,-1,.48)
   else{cockpit(g,0,.543,.01,.468,.565,1.09);oval(g,c,0,-.601,.37,.414,.32,1.23);oval(g,dark,0,-.7,-.733,.318,.16,.083)}
   screw(g,i,0,0,-l-.023,1.285,cub?2:4)
   fin(g,c,[[l-2.3,.29],[l-1.09,.74],[l-.73,1.67],[l-.18,1.68],[l,.28]],.103)
   for(let s of sides){
    let y=cub?.936:-.302
    wing(g,c,0,s*w,-.27,cub?-.23:.132,cub?1.53:2.41,cub?1.28:.97,.24).position.y=y
    wing(g,c,0,s*1.89,l-.79,l-.54,1.17,.58,.028,.071).position.y=.295
    if(cub)for(let z of [-.78,.31])rod(g,dark,V(.484*s,-.414,-.44),V(3.49*s,1.07,z),.032)
    else for(let k=0;k<6;k++)oval(g,carbon,.521*s,.139,-2.62+k*.137,.094,.054,.064)
    decal(g,cub?'NC 9':'43',cub?'#fbf0dc':'#19273b',.078*s,1.232,l-.596,.56,.254,s)
    nav(g,s,w,y+.24,cub?-.23:.132)
   }
  }
  if(i===8){
   shell(g,c,[[-5.56,.115,.186,-.28],[-5.21,.793,.659,-.13],[-4.58,.94,.973,.021],[-3.65,.982,1.07,0],[3.13,.981,1.05,0],[4.75,.87,.791,.224],[5.55,.448,.42,.57]],.64)
   cabin(g,.904,-.012,.881,-5.002,-3.91)
   for(let s of sides){
    oval(g,c,.95*s,-.47,.18,.222,.376,4.21)
    for(let k=0;k<6;k++)oval(g,pane,s*.981,.213,-2.78+k*1.011,.054,.168,.168)
    fan(g,s*1.06,.882,3.33,.352,.93,c)
    let y=s>0?2.6:1.77,z=s*3.94
    let tower=group(g,0,0,z)
    fin(tower,c,[[-1.04,.81],[-.47,y-.33],[.4,y-.33],[.9,.82]],.81)
    cyl(g,steel,0,y-.25,z,.105,.161,.71)
    screw(g,i,0,y+.079,z,4.98,3)
   }
  }
  if(i===9){
   shell(g,c,[[-8.42,0,0,.01],[-6.94,.51,.361,0],[-5.47,.689,.469,0],[-3,.697,.507,0],[1,.752,.66,0],[4.6,.591,.529,0],[8,.039,.082,0]])
   cockpit(g,0,.403,-5.05,.392,.422,1.23)
   for(let s of sides){
    wing(g,c,0,2.66*s,-.37,2.54,13.65,7.44,.028,.183)
    wing(g,c,2.66*s,5.013*s,2.54,5.15,7.44,1.197,-.06,.104)
    fan(g,s*2.59,.032,1.77,.678,4.53,c,true)
    let tail=fin(g,c,[[2.71,.43],[4.55,2.26],[5.39,2.26],[5.9,.42]],.112)
    tail.position.x=s*2.59-.056;tail.rotation.z=s*.205
    rod(g,0xc54230,V(s*.995,.218,-2.46),V(s*1.52,.202,4.73),.021)
    nav(g,s,5.013,-.044,5.15)
   }
  }
  if(i===10||i===11){
   let heavy=i===11,r=heavy?.84:.706
   shell(g,c,[[-l,.055,.061,-.16],[-l+.284,.59*r,.48,-.091],[-l+1.12,r,r,0],[l*.39,r,r,0],[l*.72,r*.6,r*.59,.269],[l,.07,.075,.516]],heavy?.99:.66)
   if(heavy){
    shell(g,c,[[-8.56,.201,.13,.358],[-7.69,.567,.462,.594],[-5.1,.61,.447,.613],[-3,.47,.229,.717],[-1,.31,.14,.659]])
    cabin(g,.539,.63,.972,-7.858,-7.14)
   }else{
    cabin(g,.69,.123,.807,-4.46,-3.55)
    oval(g,0xbd2421,0,-.597,-.48,.681,.478,3.99)
   }
   fin(g,heavy?navy:c,[[l*.435,.58],[l*.847,heavy?3.55:2.67],[l*.945,heavy?3.55:2.67],[l,.5]],.13)
   for(let s of sides){
    let y=heavy?-.34:.865,tip=heavy?3.11:.075
    wing(g,c,0,s*w,heavy?-.88:-.33,tip,heavy?4.16:2.51,heavy?.63:1.21,heavy?.956:.241,.158).position.y=y
    wing(g,c,0,s*3.36,l*.713,l*.9,1.82,.74,.32).position.y=heavy?.637:1.638
    for(let u of heavy?[2.92,5.35]:[2.156]){
     let z=heavy?u*.515-2.79:-1.31,h=heavy?-.94+u*.102:.893
     fan(g,s*u,h,z,heavy?.47:.393,heavy?.821:1.04,c)
     if(heavy)box(g,c,s*u,h+.406,z+.636,.159,.549,1.43)
     else screw(g,i,s*u,h,z-1.116,1.183,4)
    }
    if(heavy){
     for(let k=0;k<47;k++)if(k%11!==0)oval(g,pane,s*.837,.105,-7.33+.249*k,.019,.074,.053)
     for(let k=0;k<11;k++)oval(g,pane,s*.575,.754,-6.86+.249*k,.023,.059,.046)
     fin(g,navy,[[2.8,.579],[3.26,1.26],[3.52,1.26],[3.47,.579]],.039).position.x=s*w
     decal(g,'STRAIT AIR','#182e49',.846*s,.291,-4.73,2.86,.224,s)
    }else{
     oval(g,0xb61d18,s*6,-.15,0,.32,.39,1.4)
     for(let k of [-1,1])rod(g,c,V(s*6,.05,k*.52),V(s*6,1.06,k*.32),.068)
     for(let k=0;k<5;k++)oval(g,pane,s*.709,.226,-2.86+k*1.13,.026,.147,.141)
    }
    nav(g,s,w,y+(heavy?.95:.241),tip)
   }
  }
  if(i===12){
   shell(g,c,[[-3.26,.01,.021,-.089],[-2.69,.294,.266,-.085],[-1.47,.378,.341,0],[-.11,.257,.25,.02],[1,.114,.125,.048],[3.81,.059,.072,.11]])
   cockpit(g,0,.187,-1.74,.353,.372,1.204)
   fin(g,c,[[2.58,.09],[3.28,1.39],[3.87,1.39],[3.88,.03]],.083)
   for(let s of sides){
    wing(g,c,0,s*w,-.41,.197,1.13,.282,.545,.059).position.y=.078
    wing(g,c,0,s*1.537,3.495,3.653,.694,.281,.035,.042).position.y=1.401
    fin(g,0xe85328,[[.05,.62],[.35,1.07],[.447,1.07],[.35,.62]],.023).position.x=s*w
   }
  }
  let wheels=group(g);legsWild.push(wheels)
  for(let [x,z] of i===12?[[0,-.41],[0,3.53]]:i===8?[[-1,-3],[1,-3],[-1,3],[1,3]]:[[-1,i===7||i===13?-.91:.87],[1,i===7||i===13?-.91:.87],[0,i===7||i===13?l-.53:-l*.66]]){
   let r=i===13&&x?.418:i===12?.141:!x&&z>0?.143:.252,y=-(i===11||i===9||i===6?1.92:1.68)+r
   if(i===6&&x)x*=2.63
   if(i===12)y=z>0?-.129:-.368
   rod(wheels,steel,V(i===6?x:.39*x,-.162,z),V(x,y,z),.064)
   cyl(wheels,dark,x,y,z,r,r,.196).rotation.z=PI/2;cyl(wheels,steel,x,y,z,r*.45,r*.45,.208).rotation.z=PI/2
  }
 }
 // Use the same vertex stations for paint breaks, maintenance panels and fasteners.
 for(let body of fleetModels.slice(6)){
  let seams=[],caps=[]
  body.traverse(o=>{
   if(o.geometry?.type!=='BufferGeometry'||!o.geometry.index)return
   let a=o.geometry.attributes.position,n=o.geometry.attributes.normal
   let wing=a.count===2112,stride=wing?64:80
   if(a.count%stride||!n)return
   let rows=a.count/stride
   let pt=(j,k)=>{
    let i=j*stride+k%stride
    let v=V().fromBufferAttribute(a,i).addScaledVector(V().fromBufferAttribute(n,i),.005)
    for(let obj=o;obj!==body;obj=obj.parent){obj.updateMatrix();v.applyMatrix4(obj.matrix)}
    return v
   }
   for(let j=1;j<rows-1;j++){
    if(wing&&![5,13,20,26,30].includes(j))continue
    for(let k=0;k<stride;k+=2){
     seams.push(pt(j,k),pt(j,k+2))
     if(k%8===0)caps.push(pt(j,k))
    }
   }
   for(let k of wing?[8,32,56]:[9,30,46,68])for(let j=0;j<rows-1;j++)seams.push(pt(j,k),pt(j+1,k))
  })
  body.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(seams),new T.LineBasicMaterial({color:0x080f14,transparent:true,opacity:.27,depthWrite:false})))
  body.add(new T.Points(new T.BufferGeometry().setFromPoints(caps),new T.PointsMaterial({color:0xe0e5e0,size:.013,transparent:true,opacity:.34,depthWrite:false})))
 }
 // Fit opaque end ribs on the open airfoil ends. Follow the animated tips.
 for(let g of fleetModels)g.traverse(m=>{
  let a=m.geometry?.attributes.position
  if(!m.isMesh||a?.count!==2112||!m.geometry.index)return
  let geo=m.geometry,ix=Array.from(geo.index.array)
  for(let j=1;j<63;j++)ix.push(2048,2048+j,2049+j)
  geo.setIndex(ix)
 })
}
