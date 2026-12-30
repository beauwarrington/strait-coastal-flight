// Physical attachments and deformable flying surfaces in each model's local space.
const rigs=[]
function buildAirframes(){
 const steel=0xb2bec5,dark=0x22323c,brass=0xf4a62f,rubber=0x11171c,slate=0x526574
 const block=new T.BoxGeometry(),pin=new T.CylinderGeometry(1,1,1,8),bead=new T.SphereGeometry(1,12,8)
 const skin=new T.MeshPhongMaterial({vertexColors:true,specular:0x515660,shininess:64})
 for(let [i,g] of fleetModels.entries()){
  const rotors=[],surfaces=[],attachments=[],struts=[],discs=[]
  rigs.push({rotors,surfaces,attachments,struts,discs})
  const span=[5.46,7.7,3,6,4.47,5.52,7.5,5.5,1,5.013,7.9,8.9,9.7,5.1][i]
  // Assemble the small fixtures into a single indexed draw call per airframe.
  let pos=[],norm=[],rgb=[],indices=[]
  const temp=new T.Object3D(),point=V(),normal=new T.Matrix3(),col=new T.Color()
  function stamp(geo,color,x,y,z,w,h,d,angle=0){
   temp.position.set(x,y,z);temp.scale.set(w,h,d)
   if(typeof angle==='number')temp.rotation.set(0,0,angle)
   else temp.quaternion.copy(angle)
   temp.updateMatrix();normal.getNormalMatrix(temp.matrix);col.setHex(color)
   let start=pos.length/3,a=geo.attributes
   for(let j=0;j<a.position.count;j++){
    point.fromBufferAttribute(a.position,j).applyMatrix4(temp.matrix);pos.push(point.x,point.y,point.z)
    point.fromBufferAttribute(a.normal,j).applyNormalMatrix(normal);norm.push(point.x,point.y,point.z)
    rgb.push(col.r,col.g,col.b)
   }
   for(let n of geo.index.array)indices.push(n+start)
  }
  const plate=(...a)=>stamp(block,...a),bulb=(...a)=>stamp(bead,...a)
  function link(c,x,y,z,X,Y,Z,r=.016){
   let v=V(X-x,Y-y,Z-z),l=v.length()
   stamp(pin,c,(x+X)/2,(y+Y)/2,(z+Z)/2,r,l,r,new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()))
  }
  function nozzle(x,y,z,r){
   for(let j=0;j<24;j++){
    let a=PI*j/12
    plate([slate,0x80796f,0x50555b,0x363b42][j%4],x-r*sin(a),y+r*cos(a),z,r*.246,r*.085,r*.6,a)
    plate(steel,x-r*1.05*sin(a),y+r*1.05*cos(a),z+r*.18,r*.052,r*.035,r*.065,a)
   }
  }
  function door(x,y,z,w,h,s){
   const radius=abs(x),shape=i===8||i===10?.65:1
   const sideAt=v=>s*(.008+radius*Math.max(0,1-(abs(v)/radius)**(2/shape))**(shape/2))
   for(let u of [-1,1]){
    plate(slate,sideAt(y+u*h*.5),y+u*h*.5,z,.019,.017,w)
    for(let j=0;j<12;j++){
     let v=y+(j/12-.5)*h,b=v+h/12
     link(slate,sideAt(v),v,z+u*w*.5,sideAt(b),b,z+u*w*.5,.011)
    }
    plate(steel,sideAt(y+u*h*.31)+.01*s,y+u*h*.31,z+w*.5,.03,h*.11,.038)
   }
   plate(dark,x+.016*s,y-.075,z-w*.24,.026,.052,w*.32)
   plate(steel,x+.032*s,y-.068,z-w*.24,.025,.024,w*.26)
  }
  // Reference the original station data, even for compound wings and painted bands.
  const sections=[]
  g.traverse(m=>{
   if(m.userData.section){
    const sec=m.userData.section,tail=sec.a>1.5&&abs(sec.tip)<3.7
    let y=0,z=0
    for(let o=m;o!==g;o=o.parent){y+=o.position.y;z+=o.position.z}
    sections.push({...sec,m,tail,y,z})
   }
   if(m.isMesh&&m.geometry.attributes.position.count===144&&!m.geometry.index&&m.parent.position.x!==0&&[6,8,9,10,11].includes(i))rotors.push([m,1])
   if(m.material===rotorBlur||m.parent===prop&&m.material?.transparent)discs.push(m)
  })
  function bind(m,sec){
   let a=m.geometry.attributes.position,raw=a.array.slice(),pts=[]
   for(let k=0;k<a.count;k++){
    let x=a.getX(k),y=a.getY(k),z=a.getZ(k),b=sec
    if(!b){
     b=sections.find(r=>{
      let u=(x-r.base)/(r.tip-r.base)
      return u>=-.001&&u<=1.001&&abs(y-r.y-r.up*u)<r.thick+.017&&abs(z-r.z-mix(r.a,r.b,u))<=.512*mix(r.chord,r.end,u)+.01
     })
     if(!b)continue
     z-=b.z
    }
    let u=(x-b.base)/(b.tip-b.base),p=abs(x)/(b.tail?abs(b.tip):span)
    let chord=mix(b.chord,b.end,u),delta=z-mix(b.a,b.b,u)
    let outer=p>.62,angle=b.tail?0:outer?(x>0?1:2):3
    let edge=clamp((p-.127)*32)*clamp((.98-p)*32)
    let offset=Math.max(0,delta-chord*(b.tail?.135:.21))*edge
    let flex=b.tail?0:Math.max(0,(p-.12)/.88)**2
    if(flex||offset)pts.push(k*3,flex,angle,offset)
   }
   if(pts.length)surfaces.push({m,a,raw,pts:new Float32Array(pts),solid:!!sec})
  }
  for(let sec of sections)bind(sec.m,sec)
  for(let o of g.children){
   if((o.isLineSegments||o.isPoints)&&o.geometry.attributes.position.count>100)bind(o)
   if(o.isMesh&&abs(o.position.x)>span*.92&&i!==8)attachments.push([o,o.position.y])
  }
  if(i===0)rotors.push([prop,1])
  if(i===3||i===4)rotors.push([spinners[i-3],1])
  for(let [hub,k,heli] of motors)if(k===i)rotors.push([hub,heli?(hub.position.z>0?-.28:.28):1])
  for(let s of [-1,1]){
   if([0,3,4,7,13].includes(i)){
    const z=[-2.56,0,0,-2.62,-2.62,0,0,-3.51,0,0,0,0,0,-3.21][i]
    const x=(i===0?.565:i===3||i===4?.564:.481)*s
    for(let j=0;j<6;j++)plate(j%2?dark:slate,x+s*j*.006,-.125,z+.061*j,.045,.193,.039,.21*s)
    link(steel,.29*s,-.34,z+.24,.33*s,-.595,z+.52,.052)
    link(dark,.33*s,-.595,z+.52,.33*s,-.624,z+.56,.042)
    if(i===0||i===13){
     let side=(i===0?.717:.534)*s
     plate(dark,side,.018,.12,.049,.058,.23)
     plate(steel,side+s*.021,.032,.12,.047,.031,.198)
     link(slate,.49*s,-.39,.05,.85*s,-.73,-.03,.024)
     plate(dark,.86*s,-.73,-.03,.168,.034,.49)
     for(let j=0;j<6;j++)plate(steel,.86*s,-.708,-.22+.074*j,.133,.009,.018)
    }
    if(i===0){
     bulb(dark,s*.321,.031,-2.855,.163,.116,.05)
     for(let j=-1;j<=1;j++)plate(slate,.321*s,.031+j*.046,-2.9,.24,.014,.01)
     oval(prop,brass,0,s*.956,0,.047,.065,.051)
    }
    if(i===3){
     if(s>0)link(steel,s*1.1,-1.2,-1.16,-s*1.1,-1.2,-1.16,.037)
     if(s>0)link(steel,s*1.1,-1.2,1.09,-s*1.1,-1.2,1.09,.037)
     link(slate,s*.42,-.34,-.79,s*1.1,-1.22,1.09,.014)
     for(let j=0;j<5;j++)plate(slate,1.1*s,-1.155,-1.9+j*.45,.186,.022,.24)
     plate(slate,1.1*s,-1.419,2.49,.062,.355,.195)
     link(steel,1.1*s,-1.13,2.49,1.1*s,-1.52,2.49,.024)
    }
    if(i===4){
     for(let z of [-.49,.36])link(steel,.99*s,1.01,z-.28,3.17*s,-.39,z+.15,.012)
     link(slate,.43*s,-.42,.19,.98*s,-1.39,-.67,.034)
     bulb(steel,1.098*s,-1.39,-.68,.038,.144,.144)
    }
    if(i===7){
     for(let j=0;j<6;j++)link(dark,s*.542,.14,-2.63+j*.137,s*.637,.134,-2.56+j*.137,.044)
     link(slate,.404*s,-.45,-.68,.334*s,-.87,.44,.018)
    }
   }
   if(i===1){
    door(.995*s,.04,-3.92,.68,1.28,s)
    let fan=group(g,1.63*s,.55,2.123);rotors.push([fan,1])
    let verts=[]
    for(let j=0;j<30;j++){
     let a=PI*j/15
     for(let [u,r,h] of [[0,.09,0],[.23,.39,0],[.365,.39,-.019],[0,.09,0],[.365,.39,-.019],[.115,.09,-.019]])verts.push(r*cos(a+u),r*sin(a+u),h)
    }
    let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.computeVertexNormals()
    mesh(fan,geo,new T.MeshPhongMaterial({color:slate,side:T.DoubleSide,shininess:93}),0,0,0)
    oval(fan,steel,0,0,-.01,.104,.104,.154)
    ring(g,alloy,1.63*s,.55,2.111,.412,.023)
    nozzle(s*1.63,.55,4.957,.409)
    bulb(slate,1.63*s,.55,4.978,.154,.154,.228)
   }
   if(i===2){
    for(let x of [.99,1.43]){
     nozzle(x*s,-.35,4.262,.218)
     for(let j=-1;j<=1;j++)plate(slate,x*s,-.36+j*.105,1.194,.361,.013,.032)
    }
    link(steel,.3*s,.166,-4.71,.157*s,.275,-4.38,.011)
   }
   if(i===5||i===9){
    let f=i===5
    for(let j=0;j<9;j++){
     let a=.31+j*.071
     plate(slate,s*(f?.34:.275),f?.675:.52,(f?.02:1.28)+a*1.9,.175,.051,.057,-s*.41)
    }
    if(f){
     for(let j=0;j<3;j++)plate(slate,s*(.724+j*.15),-.21,-2.368,.017,.473,.06,.19*s)
     link(steel,s*.44,.115,-5.44,s*.584,.109,-5.89,.016)
     for(let j=-1;j<=1;j++)plate(0xe5ba4d,s*(1.04+.095*j),.54,2.54,.054,.018,.13)
    }else{
     nozzle(s*2.59,.032,6.306,.49)
     for(let j=0;j<12;j++)plate(0x434a50,s*2.59,.703,-1.72+.092*j,.354,.026,.047)
    }
   }
   if(i===6){
    nozzle(1.551*s,.913,3.667,.501)
    for(let z of [1.994,2.67,3.047])ring(g,steel,s*1.551,.913,z,z<2.67?.702:z===2.67?.696:.636,.009)
    for(let k=0;k<6;k++)plate(dark,s*.614,.091,-2.42+k*.074,.025,.225,.037)
    link(steel,s*2.43,2.27,4.83,s*2.43,2.31,5.44,.017)
   }
   if(i===8){
    door(.987*s,.02,-3.388,.77,1.39,s)
    for(let j=0;j<6;j++)link(slate,.998*s,.916,1.3+j*.122,1.11*s,.697,1.32+j*.122,.022)
    link(steel,s*.747,-.46,4.63,s*.747,.398,5.22,.031)
    plate(dark,s*.986,-.66,-3.4,.38,.064,.787)
    nozzle(s*1.06,.882,4.26,.252)
   }
   if(i===10){
    door(.701*s,.09,2.08,.586,.822,s)
    for(let j=0;j<7;j++)plate(slate,s*2.156,1.281,-1.92+.097*j,.263,.012,.048)
    link(steel,.61*s,-.831,-2.51,.61*s,-.83,1.02,.026)
    decal(g,'415','#981e15',.09*s,2.114,4.282,.76,.316,s)
   }
   if(i===11){
    for(let k=0;k<5;k++)door(.838*s,.04,-7.33+k*2.739,.345,.651,s)
    for(let u of [2.92,5.35])nozzle(s*u,-.94+u*.102,u*.515-1.969,.33)
    decal(g,'S','#ecbd6c',.083*s,2.279,7.259,1.161,1.127,s)
   }
   if(i===12){
    link(slate,s*.28,.236,-2.45,s*.319,.272,-1.26,.012)
    decal(g,'A7','#263c4d',s*.058,.962,3.481,.493,.262,s)
   }
  }
  if(i===8)for(let [hub,k] of motors)if(k===i){
   for(let j=0;j<3;j++){
    let a=2*PI*j/3
    link(steel,0,hub.position.y-.34,hub.position.z,-sin(a)*.391,hub.position.y,hub.position.z+cos(a)*.391,.038)
   }
  }
  if(i===0||i===7||i===13||i===1||i===11){
   let [y,z]=i===0?[.515,1.94]:i===1?[1,1.83]:i===11?[.83,1.48]:i===13?[.526,.887]:[.514,1.322]
   link(slate,0,y-.13,z,0,y+.415,z+.173,.033)
   bulb(steel,0,y,z,.075,.061,.176)
  }
  for(let {root,joint,z,x} of legs){
   if(root!==[null,gear,sstGear,beachGear,null,fighterGear][i])continue
   let y=joint.children[1].position.y
   struts.push([joint,joint.position.y])
   cyl(joint,steel,0,y*.65,0,.081,.078,-y*.25,14)
   rod(joint,iron,V(0,y*.43,0),V(0,y*.65,.18),.027)
   rod(joint,iron,V(0,y*.65,.18),V(0,y*.86,0),.027)
  }
  if(i>=6)struts.push([legsWild[i-6],0])
  let geo=new T.BufferGeometry()
  for(let [attr,values] of [['position',pos],['normal',norm],['color',rgb]])geo.setAttribute(attr,new T.Float32BufferAttribute(values,3))
  geo.setIndex(indices)
  mesh(g,geo,skin,0,0,0)
 }
}
function animateAirframes(dt){
 const i=chosenPlane,rig=rigs[i]
 if(!rig)return
 const parked=atHome||cold||!powerOn||!fuel
 let rpm=parked?0:clamp(.19+thrust*.81)
 if(playing||replaying)bladePhase=(bladePhase+dt*rpm*113)%(PI*100)
 for(let [hub,ratio] of rig.rotors)hub.rotation.z=(atHome?.63:bladePhase)*ratio+(i===8&&ratio<0?PI/3:0)
 for(let disc of rig.discs)disc.visible=rpm>.26
 rotorBlur.opacity=.105*rpm
 let contact=!atHome&&(landed||onRoll)&&!splashdown
 let impulse=landed?Math.min(.14,settleSpeed*.028)*exp(-Math.max(0,t-touchTime)*5):0
 compression=atHome?0:spring(compression,contact&&!bounceHeight?.034+impulse:0,16,dt)
 for(let [joint,y] of rig.struts)joint.position.y=y+compression
 if(!rig.surfaces.length)return
 flexLoad=atHome?1:spring(flexLoad,contact?.26:clamp(loadG+turb*.001*sin(t*6),-1.5,4),6,dt)
 let flex=(flexLoad-1)*[.032,.055,0,.025,.012,.033,.036,.033,0,.021,.053,.169,.228,.024][i]
 let a=atHome?0:aileron*.395,e=atHome?0:-elevator*.43,f=atHome?0:flaps*rad
 let prev=rig.prev
 if(prev&&abs(flex-prev[0])<.001&&abs(a-prev[1])<.002&&abs(e-prev[2])<.002&&abs(f-prev[3])<.001)return
 rig.prev=[flex,a,e,f]
 for(let [o,y] of rig.attachments)o.position.y=y+flex
 // Differential ailerons, mixed elevons on the Blackbird, no high-lift flaps on the sailplane.
 let offsets=[e,-a+(i===9?e:0),a+(i===9?e:0),i===9?e:i===12?0:f]
 let down=offsets.map(v=>-sin(v)),aft=offsets.map(v=>cos(v)-1)
 for(let {m,a,raw,pts,solid} of rig.surfaces){
  for(let j=0;j<pts.length;j+=4){
   let k=pts[j],idx=pts[j+2],delta=pts[j+3]
   a.array[k+1]=raw[k+1]+flex*pts[j+1]+down[idx]*delta
   a.array[k+2]=raw[k+2]+aft[idx]*delta
  }
  a.needsUpdate=true
  if(solid)m.geometry.computeVertexNormals()
 }
}
