// North Haven regional airport and East Inlet. Batch repeated scenery by material.
function scenery(root){
 const batches=new Map()
 function add(color,x,y,z,w,h,l,rx=0,ry=0,rz=0){
  if(!batches.has(color))batches.set(color,[])
  let o=new T.Object3D();o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(w,h,l);o.updateMatrix()
  batches.get(color).push(o.matrix)
 }
 function finish(){
  for(let [c,list] of batches){
   let m=new T.InstancedMesh(new T.BoxGeometry(),c.isMaterial?c:new T.MeshLambertMaterial({color:c}),list.length)
   list.forEach((a,i)=>m.setMatrixAt(i,a));root.add(m)
  }
  veilObjects(root)
 }
 return [add,finish]
}
const apron=group(field,-91,0,0),harbor=group(scene,779,0,-665)
const warmPane=new T.MeshBasicMaterial({color:0xffcd85}),blueEdge=new T.MeshBasicMaterial({color:0x549cff}),redMark=new T.MeshBasicMaterial({color:0xff3021})
const concrete=0x777d79,metalRoof=0x596978,facade=0xcec5ae,deepBlue=0x223d50
{
 const [add,finish]=scenery(apron)
 add(concrete,-4,-.16,0,96,.31,340)
 add(0x40474a,46,-.08,0,16,.16,589)
 for(let z of [-283,0,283]){
 add(0x43484c,59,-.09,z,23,.17,16)
 add(0xffbc3e,58,.04,z,24,.025,.45)}
 add(0xffbc3e,46,.05,0,.35,.025,567)
 for(let i=-14;i<=14;i++)for(let x of [38,54])add(blueEdge,x,.28,i*20,.56,.52,.56)
 for(let z of [-111,-62,81,133]){
 add(facade,-28,6,z,36,12,42)
 add(deepBlue,-9.9,5,z,.25,10,37)
 for(let j=-16;j<=16;j+=4)add(metalRoof,-9.6,5,z+j,.35,10,.14)
 for(let k of [-1,1])add(metalRoof,-28,13.5,z+k*11,39,.8,22.6,k*.15)
 add(0xe9b551,14,.04,z,37,.05,.32)
 add(white,3,.04,z,.28,.05,12)}
 add(facade,-25,4,4,29,8,58)
 add(metalRoof,-24,8.4,4,34,.85,61)
 for(let i=0;i<16;i++)add(i%5?deepBlue:warmPane,-10.38,5.2,i*3.4-22,.34,3.8,3)
 for(let i=-3;i<=3;i++)add(white,-5,2.2,4+i*8,.38,4.4,.38)
 add(metalRoof,-8,4.48,4,9,.32,51)
 for(let i=0;i<3;i++){
 let x=i*5+1;add(i===1?0xe9a338:white,x,1,27,2.6,2,6);add(deepBlue,x,1.6,30,2.3,.9,.16)}
 const towerCab=group(apron,-18,0,47)
 cyl(towerCab,facade,0,13,0,3,4.2,26,8)
 for(let [y,a,b,h,c] of [[23,5,4,2,deepBlue],[25,7,6,1,metalRoof],[28,6.6,5.1,5,glass],[30.8,7,7,.8,white],[31.5,3,4,.9,metalRoof],[35,.16,.16,7,black]]){
 cyl(towerCab,c,0,y,0,a,b,h,10)}
 for(let i=0;i<10;i++){
 let x=cos(i*PI/5),z=sin(i*PI/5)
 rod(towerCab,white,V(x*5.1,25,z*5.1),V(x*6.65,30.5,z*6.65),.12)
 oval(towerCab,warmPane,6.95*x,25,6.95*z,.25,.18,.25)}
 oval(towerCab,redMark,0,38.7,0,.45,.4,.45)
 finish()
}
const radarBar=box(apron,white,-18,34,47,8,1,.55)
function localAircraft(parent,color){
 let g=group(parent)
 oval(g,white,0,0,0,.74,.82,4.8);oval(g,glass,0,.42,-1.7,.72,.63,1.4)
 box(g,color,0,.86,0,12,.19,1.55);box(g,color,0,.35,3.6,4,.16,1.1)
 fin(g,color,[[2.7,.34],[4,2.1],[4.56,2.1],[4.56,.1]],.16)
 for(let k of [-1,1]){
 rod(g,metalRoof,V(.55*k,-.35,0),V(4*k,.76,0),.054)
 oval(g,k>0?lamp:redMark,6*k,.86,0,.12,.12,.12)
 cyl(g,black,k,-.97,0,.28,.28,.22).rotation.z=PI/2}
 oval(g,lamp,0,.04,-4.8,.22,.22,.15);return g
}
for(let i=0;i<3;i++){
 let parked=localAircraft(apron,[0xf3ab36,0x3078bb,0xbd4541][i])
 parked.position.set(9,1.25,[-111,-62,133][i]);parked.rotation.y=-1.31
}
const traffic=localAircraft(scene,0xe39a2e)
{
 const [add,finish]=scenery(harbor)
 add(concrete,22,1.2,0,70,4,216)
 for(let z of [-81,-28,25,78]){
 add(0x846449,-49,1.4,z,78,1.4,6)
 for(let i=0;i<7;i++)for(let j of [-1,1])add(0x372e27,-16-11*i,.2,z+j*2.7,.8,4,.8)
 add(warmPane,-87,3,z,.8,1.2,.8)
 add(facade,32,7,z,36,8,37)
 add(z<0?0x9f513d:metalRoof,32,11.5,z,39,1.2,39)
 for(let j=-2;j<=2;j++)add(deepBlue,13.9,6,z+j*6,.3,5,4)}
 for(let z of [-59,50]){
 add(0xe69c35,0,17,z,2,28,2);add(0xe69c35,-10,31,z,46,2,2)
 add(black,-29,24,z,.2,13,.2);add(deepBlue,6,30,z,9,6,5)
 add(0xe69c35,4,19,z,1,25,1,0,0,-.42)}
 for(let i=0;i<21;i++)add([0xb84d37,0x295b6d,0xaa803d][i%3],5,4.7+3*floor(i/7),-43+13*(i%7),4,2.9,12)
 finish()
}
function vessel(size,cargo){
 let g=group(scene),[add,finish]=scenery(g)
 loft(g,[[-13,.05,.15,1.7],[-10,2.8,1.8,.32],[-7,3.2,1.85,.31],[11,3.2,1.8,.26],[12,2.6,1.55,.3]],cargo?navy:white)
 add(0x85422d,0,1.65,1,5.75,.38,20)
 add(white,0,3,7,5,3,5);add(deepBlue,0,4.6,7,5.2,.97,5.2);add(white,0,5.22,7,5.4,.33,5.45)
 add(white,0,6.5,7,.23,3,.23);add(warmPane,0,8,7,.4,.4,.4)
 if(cargo)for(let i=0;i<6;i++)add([0x975139,0x486d82,0xa7864a][i%3],i%2?1.34:-1.34,3,-7+floor(i/2)*4,2.5,2.6,3.8)
 else add(white,0,4.4,-3,.18,9,.18)
 finish();g.scale.setScalar(size);return g
}
const fleet=[vessel(2.65,true),vessel(1.1,false),vessel(.86,false)]
for(let i=0;i<6;i++){
 let boat=vessel(.62,false);boat.position.set(-38-(i%3)*18,0,i<3?-72:34);harbor.add(boat)
}
for(let ship of fleet)for(let side of [-1,1]){
 let wake=mesh(ship,new T.PlaneGeometry(2.3,35),new T.MeshBasicMaterial({color:0xbbeeff,transparent:true,opacity:.38,depthWrite:false,side:T.DoubleSide}),side*5.3,.22,24)
 wake.rotation.set(-PI/2,0,side*.21)
}
let towerLast=-100,arrivalSent=false,trafficSent=false
function silenceTower(){
 if(window.speechSynthesis&&(window.speechSynthesis.speaking||window.speechSynthesis.pending))window.speechSynthesis.cancel()
 $('towerCall').textContent=''
}
function towerCall(text){
 if(!playing||crash||finished)return
 towerLast=t;$('towerCall').textContent='118.700  /  TOWER   ·   '+text
 if(!activeAudio()||audio.currentTime<voiceUntil)return
 tone(1080,820,.08,.025)
 if(window.speechSynthesis&&window.SpeechSynthesisUtterance){
 let voice=new SpeechSynthesisUtterance(text);voice.lang='en-US';voice.rate=1.05;voice.volume=volume*.007
 window.speechSynthesis.cancel();window.speechSynthesis.speak(voice)}
}
function requestTower(){
 let p=plane.position,range=hypot(p.x,p.z+1050),aligned=abs(sin(heading))<.36&&abs(p.x)<210
 let runway=cos(heading)>0?'three six':'one eight'
 if(range>5000)towerCall('Leaving North Haven airspace. Frequency change approved.')
 else if(landed)towerCall('Welcome to North Haven. Hold position.')
 else if(aligned&&mission!==1&&p.y<150)towerCall('Runway '+runway+', cleared to land. Crosswind '+Math.round(abs(windNow))+' knots.')
 else towerCall('North Haven tower. Runway three six active. Wind from the west, '+Math.round(abs(windNow))+' knots.')
}
function coastalActivity(){
 let a=t*.043
 radarBar.rotation.y=t*1.8
 traffic.position.set(1030*cos(a+.66),305+26*sin(a),-760+1220*sin(a+.66))
 traffic.rotation.set(0,Math.atan2(1030*sin(a+.66),-1220*cos(a+.66)),.21,'YXZ')
 let tracks=[[517,-419,68,908,.009],[0,1260,595,122,.018],[-110,620,75,300,.023]]
 fleet.forEach((g,i)=>{
 let [x,z,w,l,s]=tracks[i],r=s*t+[1.32,.72,2.2][i]
 g.position.set(x+w*cos(r),.24*sin(t*1.46+i),z+l*sin(r))
 g.rotation.set(.021*sin(t*1.61+i),Math.atan2(w*sin(r),-l*cos(r)),.036*cos(t*1.13+i),'YXZ')
 })
 if(!playing)return
 if(t<towerLast){arrivalSent=trafficSent=false;towerLast=-100}
 if(t-towerLast>6)$('towerCall').textContent=''
 if(t-towerLast<9||radioFeet<125)return
 if(!arrivalSent&&t>1&&plane.position.y<150&&abs(plane.position.x)<190&&abs(sin(heading))<.36&&mission!==1){
 arrivalSent=true;requestTower()
 }else if(!trafficSent&&t>2&&traffic.position.distanceTo(plane.position)<1080){
 trafficSent=true;towerCall('Traffic advisory. Light aircraft circling the field at one thousand feet.')}
}
