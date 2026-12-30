// Pilot log is local to this browser. Each mission awards its own aircraft.
let chosenPlane=0,smoking=false,splashdown=false,landingData=null,storageOK=true
const logKey='strait.pilot.v1',logbook={won:[],scores:[]}
try{
 const saved=JSON.parse(localStorage.getItem(logKey)||'{}')
 if(Array.isArray(saved.won))logbook.won=[1,2,3].filter(i=>saved.won.includes(i))
 if(Array.isArray(saved.scores))logbook.scores=saved.scores.filter(n=>Number.isInteger(n)&&n>=0&&n<=1000).sort((a,b)=>b-a).slice(0,5)
}catch{storageOK=false}
function savePilot(){
 try{localStorage.setItem(logKey,JSON.stringify(logbook))}catch{storageOK=false}
}
function available(i){return Number.isInteger(i)&&i>=0&&i<14&&(i<3||i<6&&logbook.won.includes(i-2)||pilot.owned.includes(i))}
function pilotUI(){
 $('owned').textContent=(3+logbook.won.length+pilot.owned.length)+' / 14 AIRCRAFT'
 for(let i=1;i<=3;i++){
 let unlocked=available(i+2),option=$('plane'+i)
 option.disabled=!unlocked;option.textContent=names[i+2]+(unlocked?'':' · Locked #'+i)
 $('reward'+i).textContent=(unlocked?'✓ Earned · ':'Unlock · ')+names[i+2]
 }
 $('best').textContent=logbook.scores.length?'BEST  '+logbook.scores[0]+' / 1000':'NO SCORES YET'
 $('scores').textContent=logbook.scores.length?'Top five   '+logbook.scores.map((n,i)=>'#'+(i+1)+'  '+n).join('    '):'Manual final · Aim for the white touchdown blocks'
 if(!storageOK)$('scores').textContent+=' · Session only'
}
function award(n){
 if(logbook.won.includes(n))return ''
 logbook.won.push(n);savePilot();pilotUI();$('hangar').value=String(n+2)
 return '\nUnlocked for free flight · '+names[n+2]+(storageOK?'':' (session only)')
}
function landingScore(){
 const {sink,x,z,angle,knots}=landingData
 const parts=[Math.round(400*clamp(1-sink/5)),Math.round(250*clamp(1-abs(x)/26)),Math.round(200*clamp(1-abs(z+520)/260)),Math.round(100*clamp(1-angle/19)),Math.round(50*clamp(1-abs(knots-70)/24))]
 let score=parts.reduce((a,b)=>a+b,0),record=!logbook.scores.length||score>logbook.scores[0]
 logbook.scores.push(score);logbook.scores.sort((a,b)=>b-a);logbook.scores.length=Math.min(5,logbook.scores.length)
 savePilot();pilotUI()
 finishMission(true,(record?'New personal best':'Touchdown')+' · '+score+' / 1000\n'+Math.round(sink*196.85)+' ft/min   ·   '+abs(x).toFixed(1)+' m off center   ·   '+Math.round(knots)+' kt\nSoftness '+parts[0]+'   Line '+parts[1]+'   Zone '+parts[2]+'\nHeading '+parts[3]+'   Speed '+parts[4]+'\n'+$('scores').textContent)
}
const floats=group(plane),stunt=group(plane),fighter=group(plane)
const amber=0xffaf20,teal=0x086779,gunmetal=0x536577
const spinners=[]
for(let [body,color] of [[floats,teal],[stunt,amber]]){
 body.visible=false
 loft(body,[[-2.72,.52,.53,0],[-2,.59,.61,0],[.4,.64,.67,0],[3.84,.1,.13,.24],[4.12,.03,.04,.29]],color)
 oval(body,glass,0,.47,.12,.64,body===floats?.66:.44,1.12)
 let spin=group(body,0,0,-2.83);spinners.push(spin)
 for(let i=0;i<3;i++){let blade=group(spin);blade.rotation.z=i*2*PI/3;oval(blade,black,0,.58,0,.084,.57,.04);oval(blade,white,0,1.07,0,.072,.083,.04)}
 oval(spin,white,0,0,-.11,.21,.21,.32)
 fin(body,color,[[2.35,.32],[3.42,1.69],[3.98,1.53],[4.05,.26]],.14)
 for(let s of [-1,1]){
  let span=body===floats?6:4.47
  wing(body,color,0,span*s,-.3,-.1,1.86,1.22,.12).position.y=1.04
  wing(body,color,0,1.86*s,3.26,3.53,1.26,.76,.06,.075).position.y=.27
  rod(body,white,V(s*.59,.01,-1.83),V(s*.19,.26,3.24),.042)
  oval(body,s>0?lamp:redMark,span*s,1.15,-.11,.085,.07,.12)
  if(body===floats){
   let pontoon=group(body,s*1.1,-1.48,.02)
   loft(pontoon,[[-3.1,.03,.035,.22],[-2.43,.25,.26,.04],[.34,.29,.33,0],[.44,.28,.24,.09],[2.45,.13,.13,.16]],white)
   box(pontoon,teal,0,.18,-.68,.43,.09,3.5)
   for(let z of [-1.21,1.1])rod(body,alloy,V(s*.43,-.28,z*.63),V(s*1.1,-1.34,z),.052)
   rod(body,white,V(.48*s,-.38,.14),V(3.98*s,1.11,-.12),.046)
  }else{
   wing(body,paint,0,4.21*s,.14,.29,1.65,1.18,.09).position.y=-.45
   for(let z of [-.48,.42]){
    rod(body,black,V(3.18*s,-.39,z+.16),V(3.24*s,1.09,z-.12),.047)
    rod(body,black,V(.48*s,.22,z),V(.96*s,1.04,z-.26),.035)}
   rod(body,black,V(.4*s,-.35,-.3),V(.97*s,-1.37,-.68),.07)
   oval(body,black,.97*s,-1.4,-.68,.13,.32,.32)
   rod(body,white,V(.98*s,-.39,.21),V(3.19*s,1.08,-.28),.014)
  }
 }
}
fighter.visible=false
loft(fighter,[[-7.7,.02,.02,.02],[-5,.51,.48,.09],[-2,.88,.65,.1],[1,1.2,.64,0],[5,1.05,.55,.05],[5.65,.88,.36,.08]],gunmetal)
oval(fighter,glass,0,.66,-2.8,.55,.51,1.74)
let fighterFlames=[],fighterGear=group(fighter)
for(let s of [-1,1]){
 wing(fighter,gunmetal,0,s*5.52,-.48,3.32,6.3,1.08,.15,.18)
 wing(fighter,alloy,0,s*3.14,4.73,5.43,2.63,.91,-.27,.09)
 let tail=fin(fighter,gunmetal,[[1.4,.22],[4.22,3.08],[5,3.08],[5.42,.23]],.12)
 tail.position.x=s*.86;tail.rotation.z=-s*.28
 box(fighter,black,s*.85,-.24,-1.55,.76,.67,1.46)
 cyl(fighter,alloy,s*.61,0,5.46,.46,.58,1.47).rotation.x=PI/2
 cyl(fighter,black,s*.61,0,6.22,.417,.417,.13).rotation.x=PI/2
 for(let k=0;k<2;k++){
 let flame=oval(fighter,new T.MeshBasicMaterial({color:k?0xffad52:0x869aff,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),s*.61,0,6.55,.4-k*.16,.4-k*.16,1)
 fighterFlames.push(flame)}
 for(let [x,z] of [[1.06,1.56],[.08,-3.7]]){
 rod(fighterGear,alloy,V(x*s,-.4,z),V(x*s,-1.65,z),.066)
 oval(fighterGear,black,x*s,-1.66,z,.124,.26,.26)}
}
// Graphite skin, swept leading-edge extensions and articulated tail surfaces.
const airfoilSkin=trimMat(0x647987,42,0x8398a7),iron=trimMat(0x253443,32),hotMetal=trimMat(0x776c61,61,0xb1aac1)
let turbineGlow=[]
loft(fighter,[[-7.76,.012,.012,.02],[-6.8,.241,.225,.044],[-5.67,.411,.397,.076]],iron)
rod(fighter,alloy,V(0,.024,-7.5),V(0,.024,-8.24),.019)
oval(fighter,airfoilSkin,0,.49,.91,.475,.266,3.91)
for(let s of [-1,1]){
 let nozzle=group(fighter,s*.61,0,6.305)
 for(let j=0;j<18;j++){
  let k=group(nozzle);k.rotation.z=2*PI*j/18
  box(k,j%2?hotMetal:iron,0,.46,-.28,.15,.052,.71).rotation.x=.099
  box(k,metal,0,.461,-.008,.13,.026,.035)
 }
 ring(nozzle,iron,0,0,.015,.403,.036)
 let glow=new T.MeshBasicMaterial({color:0xff7738,transparent:true,opacity:.1,depthWrite:false,blending:T.AdditiveBlending})
 turbineGlow.push(glow);front(nozzle,glow,0,0,.023,.37,.028);ring(nozzle,glow,0,0,.044,.317,.037)
 wing(fighter,airfoilSkin,s*.52,s*2.11,-1.24,.68,5.83,2.44,.055,.087).position.y=.125
 wing(fighter,iron,s*5.24,s*5.56,3.11,3.35,1.39,1.12,.01,.052).position.y=.15
 rod(fighter,iron,V(s*5.48,.16,2.26),V(s*5.48,.16,4.23),.052)
 oval(fighter,s>0?ledGreen:redMark,s*5.51,.18,3.44,.049,.068,.16)
 for(let i=0;i<4;i++)rod(fighter,iron,V(s*(1.16+i*.94),.211,2.28+i*.34),V(s*(1.21+i*.94),.153,2.75+i*.29),.013)
 rod(fighter,iron,V(s*1.32,.202,2.19),V(s*5.19,.228,3.497),.013)
 rod(fighter,alloy,V(s*.81,.39,1.9),V(s*.91,.39,4.9),.023)
 oval(fighter,airfoilSkin,s*.718,-.148,1.93,.604,.55,3.89)
 box(fighter,iron,s*.887,-.21,-2.27,.78,.64,.12).rotation.z=s*.19
 box(fighter,black,s*.887,-.207,-2.34,.65,.51,.043).rotation.z=s*.19
 let keel=group(fighter,s*.86,0,0);keel.rotation.z=-s*.28
 fin(keel,iron,[[3.92,2.78],[4.21,3.09],[5.01,3.09],[5.06,2.78]],.15)
 fin(keel,0xe2a042,[[3.81,2.69],[3.89,2.76],[5.07,2.76],[5.09,2.69]],.15)
 decal(keel,'107','#e9efe9',s*.087,2.27,4.46,.82,.33,s)
 decal(keel,'STRAIT','#c3d2d9',s*.086,1.89,4.3,1.16,.19,s)
 rod(keel,iron,V(s*.081,.51,4.66),V(s*.081,3.03,4.74),.016)
 tube(fighter,iron,[[s*.01,.64,-4.54],[s*.48,.722,-3.66],[s*.551,.722,-2.8],[s*.41,.71,-1.67],[0,.625,-1.09]],.034)
}
for(let z of [-3.47,-1.96]){
 let f=Math.sqrt(1-((z+2.8)/1.74)**2)
 tube(fighter,iron,Array.from({length:15},(_,i)=>[.555*f*cos(i*PI/14),.66+.516*f*sin(i*PI/14),z]),.022)
}

const smokeTrail=new T.Group();scene.add(smokeTrail)
let smokeIndex=0,smokeNext=0
for(let i=0;i<170;i++){
 let puff=new T.Sprite(new T.SpriteMaterial({map:glowMap,transparent:true,depthWrite:false,color:0xfff6ea}))
 puff.visible=false;smokeTrail.add(puff)
}
function showSmoke(on){smoking=on;$('smoke').textContent=on?'Smoke on':'Smoke off';$('smoke').classList.toggle('selected',on)}
function extrasReset(){
 whaleTime=-20;nextWhale=4;splashdown=false;landingData=null;showSmoke(false);smokeNext=0
 for(let p of smokeTrail.children)p.visible=false
}
function extraFlight(){
 for(let spin of spinners)spin.rotation.z=t*87
 if(chosenPlane===5){
  
  for(let core of turbineGlow)core.opacity=.09+.23*thrust+.64*clamp((thrust-.84)*7)+.038*sin(57*t)
  fighterFlames.forEach((f,i)=>{f.material.opacity=clamp((thrust-.84)*7)*(.69+.11*sin(61*t+i));f.scale.z=(i%2?1.46:2.5)*(.91+.12*sin(t*44+i))})
 }
 if(chosenPlane!==4)return
 if(smoking&&playing&&t>=smokeNext){
  let p=smokeTrail.children[smokeIndex++%170];p.visible=true;p.userData.birth=t;p.position.copy(V(0,.2,4).applyQuaternion(plane.quaternion)).add(plane.position);p.userData.origin=p.position.clone();smokeNext=t+.042
 }
 for(let p of smokeTrail.children)if(p.visible){
  let age=t-p.userData.birth
  p.position.copy(p.userData.origin);p.position.x+=wind*.49*age;p.position.y+=.6*age
  p.material.opacity=.76*clamp(1-age/8);p.scale.setScalar(4.6+age*1.64);if(age>8)p.visible=false
 }
}
function taxiWater(dt){
 spd=Math.max(0,spd-4.8*dt)
 let p=plane.position
 if(height(p.x+sin(heading)*spd*dt,p.z-cos(heading)*spd*dt)<-.5){p.x+=sin(heading)*spd*dt;p.z-=cos(heading)*spd*dt}else spd=0
 p.y=1.59+.11*sin(t*3.1);bank*=exp(-dt*5);pitch*=exp(-dt*3)
 if(!spd){pause(true);message('On the water · Fly again');fly.textContent='Fly again'}
}
// Seaside houses face the water, with a separate promenade and beach.
const walkers=[],village=group(scene),[block,completeTowns]=scenery(village)
function footpath(x,y,z,span,count){
 for(let i=0;i<count;i++)walkers.push({x:x+rand()*1.4,y,z,span,phase:rand()*2*span,pace:1.05+rand()*.63})
}
for(let [x,z,side] of hamlets){
 let shore=u=>x+side*u
 block(0x897f73,shore(22),4.15,z,8,.14,166)
 block(0xd9c5a0,shore(-15),4.16,z,5,.17,162)
 for(let j=-4;j<=4;j++){
  let offset=z+18*j
  for(let row=0;row<2;row++){
   if(rand()<.14)continue
   let u=row*39+rand()*3,b=shore(u),h=rand()<.43?9:5.8,w=9+rand()*4
   let tint=[0xe3b286,0xf3e4c5,0xadcccb,0xe3d9c2][floor(rand()*4)]
   let roof=[0xb15234,0x98432a,0x645451][floor(rand()*3)]
   block(tint,b,4+h/2,offset,12,h,w)
   for(let k of [-1,1])block(roof,shore(u+3.32*k),h+5,offset,7.15,.55,w+1.5,0,0,-side*k*.31)
   for(let floorY=6.4;floorY<h+4;floorY+=3.35)for(let n of [-1,1]){
    block(rand()<.25?warmPane:deepBlue,shore(u-6.08),floorY,offset+n*3,.24,1.8,1.52)
    block(white,shore(u-6.35),floorY-1,offset+n*3,.58,.19,2)}
   block(deepBlue,shore(u-6.07),5.45,offset,.26,2.8,1.44)
   block(roof,shore(u-7),7.18,offset,2,.2,3.4,0,0,side*.25)
   block(tint,shore(u+3),h+5.8,offset+2,1,2.8,1)
  }
  let b=shore(-29),color=j%2?0xe36237:0x3c8d9d
  block(white,b,4.76,offset,.11,2.7,.11)
  for(let k of [-1,1])block(color,b+k*.97,6.1,offset,2.13,.15,3.7,0,0,-k*.25)
  block(white,b-2,3.85,offset,1,.25,2.46)
 }
 footpath(shore(-15),4.27,z,126,4);footpath(shore(-38),2.6,z,120,4)
 footpath(shore(21),4.23,z,141,3)
}
completeTowns()
footpath(-75,deck,-1050,104,5);footpath(-98,deck,-1049,40,4)
const people=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),walkers.length*6)
people.frustumCulled=false;scene.add(people)
const limbPose=new T.Object3D()
for(let i=0;i<walkers.length;i++){
 let skin=[0xcc8659,0xf1bf89,0x78472e][i%3]
 let shirt=[0xe77943,0x287ca3,0xf3cf66,0xf5eedc,0x889054][i%5]
 for(let [j,color] of [skin,shirt,skin,skin,navy,navy].entries())people.setColorAt(i*6+j,new T.Color(color))
}
function stroll(){
 let index=0
 for(let a of walkers){
  if(hypot(plane.position.x-a.x,plane.position.z-a.z)>740)continue
  let u=(a.phase+t*a.pace)%(2*a.span),step=sin(u*4.9)*.52,z=a.z+a.span/2-abs(u-a.span),y=a.y+abs(step)*.066
  function part(x,h,w,l,d,r=0){
   limbPose.position.set(a.x+x,y+h,z+sin(r)*l*.43);limbPose.rotation.x=r
   limbPose.scale.set(w,l,d);limbPose.updateMatrix();people.setMatrixAt(index++,limbPose.matrix)
  }
  part(0,1.64,.31,.34,.3);part(0,1.14,.45,.67,.29)
  for(let side of [-1,1])part(.28*side,1.13,.116,.63,.135,side*step)
  for(let side of [-1,1])part(.119*side,.434,.176,.84,.2,-side*step)
 }
 people.count=index;people.instanceMatrix.needsUpdate=true
}
// A breach follows a ballistic arc. Choose a clear patch ahead of the pilot.
const cetacean=group(scene),hump=group(cetacean),slate=0x293c47
loft(hump,[[-7,.2,.12,.03],[-6,1.31,1,-.1],[-3,1.71,1.52,0],[0,1.58,1.51,0],[3,1,1,.08],[6,.31,.4,-.2],[7,.32,.22,-.32]],slate)
oval(hump,0xbfcacc,0,-.81,-2,.99,.78,4.14)
fin(hump,slate,[[1.8,1],[3.2,1.57],[2.98,.71]],.19)
for(let side of [-1,1]){
 oval(hump,0xced7d7,side*2.96,-.43,-.26,2.5,.22,.57).rotation.y=-side*.47
 oval(hump,slate,side*1.39,-.32,6.86,1.72,.16,.64).rotation.y=-side*.29
}
let whaleTime=-20,nextWhale=4,whaleYaw=0
const plumeRing=mesh(cetacean,new T.RingGeometry(.87,1,64),new T.MeshBasicMaterial({color:0xe5fcff,transparent:true,side:T.DoubleSide,depthWrite:false}),0,.51,-8)
plumeRing.rotation.x=-PI/2
const splashPoints=new T.BufferAttribute(new Float32Array(600*3),3)
const breachMist=new T.Points(new T.BufferGeometry().setAttribute('position',splashPoints),new T.PointsMaterial({map:glowMap,color:0xedffff,size:1.42,transparent:true,depthWrite:false}))
breachMist.frustumCulled=false;cetacean.add(breachMist)
function whaleWatch(){
 if(t>=nextWhale){
  nextWhale=t+24+Math.random()*33
  for(let i=0;i<12;i++){
   let a=heading+(i?Math.random()-.5:-.23),dist=Math.min(1100,Math.max(280,plane.position.y*2.7))+i*14
   let x=plane.position.x+dist*sin(a),z=plane.position.z-dist*cos(a)
   if(height(x,z)>-12||height(x+20,z)>-6||height(x-20,z)>-6)continue
   whaleTime=t;whaleYaw=1.2-heading;cetacean.rotation.y=whaleYaw;cetacean.position.set(x,0,z);break
  }
 }
 let age=t-whaleTime; cetacean.visible=age>=0&&age<6.1
 if(!cetacean.visible)return
 hump.position.set(0,-5.4+16.4*age-4.905*age*age,10-age*6)
 hump.rotation.set(1.1-.58*age,0,.77*age)
 hump.visible=age<3.8
 let s=age>2.75?age-2.75:age-.23
 let out=age>2.75
 plumeRing.position.z=out?-8:8;plumeRing.scale.setScalar(Math.max(.1,3+s*6));plumeRing.material.opacity=.56*clamp(1-s/3)
 for(let i=0;i<600;i++){
  let v=(out?13:7)*(1-(i%13)/21),r=(2+4*s)*(1+sin(i*61)*.31)
  splashPoints.setXYZ(i,r*sin(i*2.4),s*v-4.905*s*s,plumeRing.position.z+r*cos(i*2.4))
 }
 splashPoints.needsUpdate=true;breachMist.material.opacity=.86*clamp(1-s/3)
}
function islandLife(dt){
 if(playing){U.airDrift.value.x+=dt*(4.5+windNow*.67);U.airDrift.value.y+=dt*(2+sin(t*.071)*1.7)}
 stroll();whaleWatch()
}
