// Kestrel Run: valley route, carrier and arresting gear. World units are metres.
const seaX=-3200,seaZ=-4350,carrier=group(scene,seaX,18,seaZ),wireZ=[103,90,77,64]
let finalLeg=false,hookDown=false,hookTravel=0,caught=0,runout=0,trapAge=0,contactAge=-1,trapSpeed=0,trapSink=0,trapLine=0,approachSaved=false
let director=true,deckCall=0,deckG=0,trapForce=0,touchAt=0
const canyonGates=[3800,2600,1400,200,-1000].map((z,i)=>{
 let g=group(scene,ridgeLine(z),164,z)
 for(let k=0;k<16;k++){
 let hoop=mesh(g,new T.TorusGeometry(1,.012,5,12,.338),new T.MeshBasicMaterial({color:k%4===0?0xffd797:0x7efbef}),0,0,0)
 hoop.rotation.z=k*PI/8
 }
 g.scale.set(108,78,1);g.visible=false
 return g
})
const deckGray=0x45525c,deckWhite=0xeee9d9,deckGold=0xfeb93e
const [naval,finishShip]=scenery(carrier)
loft(carrier,[[-171,1,5,-10],[-144,22,11,-11],[-96,29,13,-12],[94,29,13,-12],[151,24,11,-11],[157,18,9,-11]],0x566676)
naval(deckGray,4,-1.4,0,78,2.8,316)
naval(0x353e44,0,.025,4,34,.05,299)
for(let s of [-1,1]){
 naval(deckWhite,s*16.7,.08,4,.48,.06,298)
 naval(deckGold,s*18,.08,4,.25,.06,298)
 naval(0x83919a,4+s*39,-2,0,2,.28,304)
 for(let i=-14;i<=14;i++){
  naval(0x667782,4+39*s,-4,i*10,3,3,6)
  naval(lamp,s*16.7,.19,i*10,.48,.34,.6)
  naval(blueEdge,4+38*s,.14,i*10,.55,.35,.65)
 }
 for(let i=0;i<32;i++)naval(0x242b30,s*(2.8+rand()*.45),.071,99-rand()*43,.11,.02,21+rand()*33)
 for(let x=0;x<2;x++)naval(0x232d32,24*s+x*3,.08,-81,.29,.05,136)
 for(let i=0;i<5;i++)naval(deckWhite,s*(3+i*2.5),.09,144,1.3,.05,9)
}
for(let i=-12;i<=12;i++){
 naval(deckGold,0,.1,i*12,.52,.07,8)
 for(let s of [-1,1])naval(0x788187,s*27,.07,i*12,12,.04,.3)
}
for(let i=-14;i<=14;i+=2)naval(i<0?ledGreen:lamp,i,.3,156,.95,.52,.62)
for(let i=0;i<5;i++)naval(redMark,-32+i*16,-1,158,.6,.63,.42)
for(let [x,y,z,w,h,l,c] of [[31,7,-6,14,14,44,0x81929d],[30,16,-8,18,5,35,0xb1b8b9],[30,19,-10,19,2,33,deepBlue],[30,20.5,-10,20,1,34,0x7f8b8d],[31,24,-6,11,7,17,0x88979c],[31,28,-6,13,1,18,metalRoof]]){
 naval(c,x,y,z,w,h,l)
}
for(let i=-3;i<=3;i++)naval(warmPane,30+i*2.3,19,6.6,1.86,1.1,.21)
for(let i=0;i<7;i++)naval(deckWhite,20.43,19,-23+4*i,.22,2,.18)
for(let z of [-12,2]){
 cyl(carrier,alloy,31,35,z,.36,1.1,20)
 for(let j of [30,35,39])naval(steel,31,j,z,11,.32,.55)
 oval(carrier,redMark,31,45,z,.42,.5,.42)
 oval(carrier,white,26,32,z,2.1,2.1,2.1)
}
const scanner=box(carrier,deepBlue,31,42,-12,11,2,.8)
for(let z of [-112,-79,55,89,123]){
 let parked=group(carrier,30,1.84,z);parked.rotation.y=-1.03
 oval(parked,gunmetal,0,0,0,.95,.85,7.2);oval(parked,glass,0,.71,-2.5,.53,.55,1.74)
 for(let k of [-1,1]){
  box(parked,gunmetal,k*2.31,.05,1.4,5.6,.23,3.35).rotation.y=-k*.52
  fin(parked,gunmetal,[[2.5,.1],[4.8,2.7],[5.4,2.7],[5.5,.1]],.12).position.x=k*.72
  cyl(parked,black,k*.62,.01,5.46,.45,.5,1.5).rotation.x=PI/2
  naval(black,30+2*k,.78,z,1,1.56,1.1)
 }
}
for(let i=0;i<8;i++){
 let x=-25-rand()*5,z=-55+rand()*115
 naval(i%2?0xffbe24:0xe9543e,x,1.18,z,.6,.78,.38)
 naval(navy,x,.43,z,.46,.86,.29);naval(deckWhite,x,1.75,z,.41,.38,.38)
}
naval(steel,-20,2,105,.54,4,.6)
for(let k=-4;k<=4;k++)naval(ledGreen,-20+k*.83,4,105,.64,.45,.52)
finishShip()
const meatball=oval(carrier,ledAmber,-20,4.5,105,.69,.69,.69)
const deckNum=mesh(carrier,new T.PlaneGeometry(19,24),new T.MeshBasicMaterial({map:labelTexture('74','#e4e2ce'),transparent:true}),-25,.18,115)
deckNum.rotation.x=-PI/2
const wires=wireZ.map(z=>{
 let a=V(-16,.26,z),b=V(0,.26,z),c=V(16,.26,z)
 for(let s of [-1,1])box(carrier,amber,16*s,.2,z,1,.4,1.7)
 return [rod(carrier,black,a,b,.135),rod(carrier,black,b,c,.135)]
})
function bendWire(i,x,z){
 for(let j=0;j<2;j++){
 let a=V(j?16:-16,.26,wireZ[i]),b=V(x,.26,z),m=wires[i][j]
 m.position.copy(a).lerp(b,.5);m.scale.y=b.distanceTo(a)/16
 m.quaternion.setFromUnitVectors(V(0,1,0),b.sub(a).normalize())
 }}
const tailHook=group(fighter,0,-.44,3.5)
rod(tailHook,white,V(),V(0,0,3.3),.086)
for(let i=0;i<4;i++)rod(tailHook,black,V(0,0,i*.8),V(0,0,i*.8+.39),.091)
rod(tailHook,black,V(0,0,3.3),V(0,-.24,3.04),.12)
function shipY(){return 18+.29*sin(t*.77)+.13*sin(t*1.65)}
function navGuide(){
 let p=plane.position,d=p.z-seaZ-104
 return {x:p.x-seaX,d,h:p.y-shipY()-1.92,aim:Math.max(0,d)*.061}
}
function deckReset(){
 finalLeg=hookDown=false;caught=trapAge=runout=deckG=trapForce=hookTravel=deckCall=0;contactAge=-1;director=true
 tailHook.visible=carrier.visible=mission===5;$('hookBtn').classList.remove('selected')
 document.body.classList.toggle('naval',mission===5)
 for(let i=0;i<4;i++)bendWire(i,0,wireZ[i])
 canyonGates.forEach(g=>g.visible=false);$('hookBtn').textContent='Hook ↑'
 $('assist').textContent='Glide assist on';$('assist').classList.add('selected')
 $('retry').textContent='Fly again'
}
function startKestrel(retryFinal){
 deckReset();zoomSeat=false;view=1;look=tilt=0;wind=windNow=turb=0;visibility=96;cloudBase=1860;time=15.6;environment()
 plane.position.set(seaX,164,4600);heading=0;spd=165;throttle=thrust=.69
 if(retryFinal){
  checkpoint=5;finalLeg=approachSaved=true
  plane.position.set(seaX,175,-1700);spd=104;throttle=thrust=.55
 }else{approachSaved=false;canyonGates[0].visible=true}
}
function switchHook(){
 if(mission!==5||caught||finished)return
 hookDown=!hookDown;clack();$('hookBtn').textContent=hookDown?'Hook ↓':'Hook ↑'
 $('hookBtn').classList.toggle('selected',hookDown);tone(160,59,.49,.11)
}
function carrierInfo(){
 let p=plane.position,{x,d,h,aim}=navGuide()
 if(!finalLeg){
 let g=canyonGates[checkpoint],dx=g.position.x-p.x
 return 'PASS '+(checkpoint+1)+'/5  ·  '+Math.max(0,Math.round(p.z-g.position.z))+' m   '+(dx>0?'→':'←')+Math.round(abs(dx))+' m'
 }
 if(caught)return 'WIRE '+caught+'  ·  '+Math.round(runout)+' m  ·  '+deckG.toFixed(1)+' G'
 return (hookTravel>.96?'HOOK DOWN':'H • LOWER HOOK')+'   '+Math.round(Math.max(0,d))+' m   '+(abs(x)<3?'ON LINE':(x>0?'← ':'→ ')+Math.round(abs(x))+' m')
}
function carrierEnd(ok,why){
 $('retry').textContent=approachSaved?'Retry final':'Retry route'
 finishMission(ok,why)
 $('verdict').textContent=ok?'Cable caught':'Recovery missed'
}
function diskImpact(reason){explode();carrierEnd(false,reason)}
function snatch(i){
 caught=i+1;trapSpeed=spd;trapLine=plane.position.x-seaX
 throttle=0;power.value=0;trapForce=trapSpeed*trapSpeed/186
 if(typeof navigator!=='undefined'&&navigator.vibrate)navigator.vibrate([85,32,50,43,24])
 tone(1460,118,.19,.17,0,'triangle');tone(330,44,.47,.23,.038);tone(740,97,.44,.068,.13,'triangle')
 cueText('WIRE '+caught+'  ·  ARRESTED',1650)
}
function trapStep(dt){
 let p=plane.position
 trapAge+=dt
 let decel=trapForce*(1-exp(-trapAge*30))*(1+.09*sin(trapAge*11))
 let lastSpeed=spd;spd=Math.max(0,spd-dt*decel)
 let dist=(lastSpeed+spd)*.5*dt;runout+=dist;p.z-=dist
 deckG=spd>0?decel/9.81:0;thrust*=exp(-dt*2.5)
 pitch=.047*exp(-4*trapAge)*cos(trapAge*9)-.03*exp(-trapAge*2)*sin(trapAge*10)
 heading*=exp(-dt*3);bank*=exp(-dt*6);p.y=shipY()+1.92-.17*exp(-trapAge*5)
 bendWire(caught-1,trapLine,p.z-seaZ+6.4)
 if(spd===0&&trapAge>trapSpeed/trapForce+1.1){
  carrierEnd(true,'Wire '+caught+'   ·   '+Math.round(trapSpeed*1.944)+' kt   ·   '+Math.round(runout)+' m rollout\n'+Math.round(trapSink*196.85)+' ft/min at touchdown   ·   '+(trapForce/9.81).toFixed(1)+' G braking\nFive valley passes complete. Welcome aboard.')
 }
}
// Flight director stabilizes bank, speed and flight path. Lateral control stays with the pilot.
function navalStep(dt,roll,up,yaw){
 if(caught){trapStep(dt);return}
 const p=plane.position,{x,d,h,aim}=navGuide(),previousZ=p.z
 const smooth=(a,b,r)=>mix(a,b,1-exp(-dt*r))
 hookTravel=clamp(hookTravel+(hookDown?1:-1)*dt*.94)
 let near=finalLeg?clamp(1-d/2100):0,gearDown=gearPos>.98
 let targetSpeed=finalLeg?74+clamp((d-850)/1950)*64:165
 if(director&&finalLeg){throttle=clamp(.46+(targetSpeed-spd)*.026,.12,.82);power.value=throttle*100}
 thrust=smooth(thrust,throttle,1.77)
 let targetBank=clamp(roll,-1,1)*(finalLeg?mix(.97,.23,near):1.275)
 aileron=smooth(aileron,roll,6);rudder=smooth(rudder,yaw,5);elevator=smooth(elevator,up,5)
 rollRate=smooth(rollRate,(targetBank-bank)*3.35,6)
 bank+=rollRate*dt
 let accel=9.81*Math.tan(bank)*(finalLeg?1:1.24)
 yawRate=smooth(yawRate,accel/spd+rudder*.125-heading*(finalLeg?.94:.6),5)
 heading=clamp(heading+yawRate*dt,-.73,.73)
 let wanted=director&&finalLeg?clamp(-.061*spd+(aim-h)*.83,-11,8):0
 wanted+=elevator*(finalLeg?10:48)+trimDeg*.48
 let lastV=vertical
 vertical=smooth(vertical,wanted,finalLeg?2.6:1.16)
 loadG=clamp((1+(vertical-lastV)/(9.81*Math.max(dt,.00001)))/Math.max(.24,cos(bank)),-1.6,8)
 if(spd<59)vertical-=dt*(59-spd)*.8
 gamma=Math.asin(clamp(vertical/spd,-.78,.78))
 aoa=gearDown?6.7:2.6+abs(loadG-1)*1.3
 pitch=smooth(pitch,gamma+aoa*rad,4.2)
 if(director&&finalLeg)spd=smooth(spd,targetSpeed,.52)
 else spd=clamp(spd+dt*((thrust-(gearDown?.46:.69))*(finalLeg?19:46)-(spd-targetSpeed)*.15-.15*(loadG*loadG-1)-9.81*sin(gamma)),43,222)
 p.x+=sin(heading)*spd*dt;p.z-=cos(heading)*spd*cos(gamma)*dt;p.y+=vertical*dt
 let z=p.z-seaZ,offset=p.x-seaX,ag=p.y-shipY()-1.92
 radioFeet=Math.max(0,(finalLeg?p.y-shipY()-1.92:p.y-Math.max(0,height(p.x,p.z)))*3.281)
 if(!finalLeg){
  if(p.y<Math.max(0,height(p.x,p.z))+2.1){diskImpact('Terrain impact · Hold the valley floor at 540 ft.');return}
  let g=canyonGates[checkpoint]
  if(p.z<=g.position.z){
   if(hypot((p.x-g.position.x)/108,(p.y-164)/78)>1){carrierEnd(false,'Missed pass '+(checkpoint+1)+' · Turn toward the next gate as you cross.');return}
   g.visible=false;checkpoint++;ding()
   if(checkpoint<5)canyonGates[checkpoint].visible=true
   else{approachSaved=finalLeg=true;deckCall=0;towerCall('Kestrel one, valley clear. Turn to the carrier. Lower your hook.')}
  }
  return
 }
 if(d<1550&&deckCall===0){deckCall++;towerCall('Kestrel one, check gear and hook. Cleared to recover.');clack()}
 if(d<655&&deckCall===1){deckCall++;towerCall(hookDown?'On final. Hold the ball.':'Hook up! Lower the hook.')}
 for(let level of [60,50,40,30,20,10]){
  if(radioFeet<=level&&vertical<0&&!spoken.has(level)&&contactAge<0){
   spoken.add(level);if(t-lastSpoken>.47){announce(String(level));lastSpoken=t}
  }
 }
 if(p.y<1.96){diskImpact('Water impact · Hold the glide path.');return}
 if(z<=158&&z>=-158&&offset>=-35&&offset<43){
  if(ag<-.6&&contactAge<0){diskImpact('Ramp strike · Approach above the stern.');return}
  if(offset>19&&z<18&&z>-33&&ag<30){diskImpact('Island impact · Stay on the landing stripe.');return}
  if(ag<=0||contactAge>=0){
   if(contactAge<0){
    if(!gearDown){diskImpact('Gear up · Extend with G before landing.');return}
    if(abs(offset)>15||vertical< -8.6||abs(bank)>.28||abs(heading)>.21||spd>91||spd<57){
     diskImpact('Unsafe touchdown · Center the jet at 135–155 kt with wings level.');return}
    contactAge=0;trapSink=abs(vertical);touchAt=t;tone(116,31,.34,.24);tone(1030,220,.22,.068,.025,'triangle')
   }
   contactAge+=dt;p.y=shipY()+1.92;vertical=0;pitch*=exp(-dt*3)
   let tip=z+6.4
   for(let i=0;i<wireZ.length;i++){
    if(hookTravel>.97&&abs(offset)<14&&tip<=wireZ[i]&&previousZ-seaZ+6.4>=wireZ[i]){
     snatch(i);return
    }
   }
  }
 }
 if(z<49&&!caught){
  towerCall('Bolter, bolter. Power up.')
  carrierEnd(false,hookTravel<.97?'Bolter · Lower the tailhook before touchdown.':'Bolter · Line up and touch down before the last wire.')
 }
}
function deckFrame(){
 tailHook.rotation.x=mission===5?.43*hookTravel:0
 if(mission!==5)return
 
 carrier.position.y=shipY();scanner.rotation.y=2.4*t
 let {aim,h}=navGuide();meatball.position.y=4+clamp((h-aim)*.28,-2.6,2.6)
 if(t-towerLast>5)$('towerCall').textContent=''
}
function deckShake(){
 if(mission!==5||crash)return
 let hit=contactAge>=0?exp(-Math.max(0,t-touchAt)*7):0
 let yank=caught?(1-exp(-trapAge*24))*exp(-trapAge*2.9):0
 cam.translateZ(-yank*(view===1?.128:1.8));cam.translateY(.038*hit*sin(t*76))
 cam.rotateX(-.091*yank+.018*hit*sin(t*48)+.002*deckG*sin(t*43))
}
// Fighter cockpit: physical shell, multi-function displays and collimator.
const navalPit=group(cabin),pitMFDStart=digitDisplays.length
navalPit.visible=false
const pitLime='#a2ff9e'
function recoveryScreen(w,h){
 rect(0,0,w,h,'#031615')
 for(let i=0;i<5;i++){
  line(0,i*h/5,w,i*h/5,'#14372d');line(i*w/5,0,i*w/5,h,'#14372d')
 }
 let {d,x,h:above,aim}=navGuide()
 ink('FCS     '+(finalLeg?'CARRIER':'NAV')+'    01',w/2,10,10,pitLime)
 for(let s of [-1,1]){
  let x=w/2+s*33
  disc(x,51,27,'#2f5148');disc(x,51,25,'#081e1c')
  for(let i=0;i<11;i++){
   let a=-2.3+i*.46
   line(x+21*sin(a),51-21*cos(a),x+24*sin(a),51-24*cos(a),pitLime)
  }
  let n=thrust*.74+.25+.005*sin(t*13+s)
  line(x,51,x+19*sin(4.6*n-2.3),51-19*cos(4.6*n-2.3),'#fffaba',2)
  ink(Math.round(n*100),x,64,11)
 }
 ink('N1   ENGINE   N1',w/2,88,10,pitLime)
 ink('AOA '+aoa.toFixed(1)+'   '+loadG.toFixed(1)+' G',w/2,105,11)
 ink((gearPos===1?'GEAR DN':gearPos?'TRANSIT':'GEAR UP')+'  '+(hookTravel>.97?'HK DN':'HK UP'),w/2,122,11,hookTravel>.97?pitLime:'#ffbb63')
 ink(finalLeg?'GS '+(above-aim).toFixed(1)+'  LOC '+Math.round(x):'M '+mach().toFixed(2)+'   '+Math.round(throttle*100)+'%',w/2,140,10,pitLime)
}
rounded(navalPit,carbon,0,-427,-734,916,478,105,42)
rounded(navalPit,steel,0,-338,-631,821,257,17,30)
box(navalPit,seal,0,-187,-713,820,36,257)
for(let side of [-1,1]){
 tube(navalPit,carbon,[[side*430,-245,130],[side*430,-179,-485],[side*363,-152,-880],[side*292,-103,-1090]],33)
 tube(navalPit,steel,[[side*430,-245,130],[side*430,-150,-485],[side*363,-124,-880]],9)
 tube(navalPit,seal,[[side*391,-181,-745],[side*390,144,-710],[side*251,362,-656],[0,436,-639]],21)
 tube(navalPit,metal,[[side*391,-181,-745],[side*390,144,-710],[side*251,362,-656],[0,436,-639]],6)
 for(let i=0;i<11;i++)stud(navalPit,side*371,-179+i*28,-701,4)
 box(navalPit,carbon,side*399,-455,-253,183,175,603)
 for(let k=0;k<8;k++){
  let z=-490+k*46
  box(navalPit,steel,side*383,-358,z,99,14,39)
  for(let j=0;j<3;j++)cyl(navalPit,j===0?metal:charcoal,side*(354+28*j),-341,z,8,10,22,12)
 }
 radialVent(navalPit,side*345,-331,-598,31)
 labelStrip(navalPit,side*340,-267,-597,73,15,side>0?'HOOK':'GEAR',true)
 for(let j=0;j<3;j++){dialKnob(navalPit,side*(311+j*31),-397,-599,10)}
 for(let j=0;j<4;j++){
  box(navalPit,seal,side*341,-207+j*14,-588,97,12,7)
  labelStrip(navalPit,side*341,-207+j*14,-582,81,10,(side<0?['AUX AIR','GEN 1','HYD A','FCS']:['OXYGEN','GEN 2','HYD B','CANOPY'])[j],j===0)
 }
}
// Panoramic display in the recessed instrument bay.
function widePanel(w,h){
 const cyan='#79eaff',lime='#91ffb7',amber='#ffc070',muted='#7291a4'
 rect(0,0,w,h,'#030e17')
 for(let i=0;i<9;i++){
  let x=4+i*62
  rect(x,3,60,15,i===3?'#145266':'#112a38')
  ink(['TAC','MAP','DATA','PFD','FCS','ILS','ENG','SYS','COM'][i],x+30,11,9,i===3?'white':cyan)
 }
 function pane(x,y,pw,ph,fn){
  ctx.save();ctx.beginPath();ctx.rect(x,y,pw,ph);ctx.clip();ctx.translate(x,y);fn(pw,ph);ctx.restore()
 }
 pane(5,22,169,147,movingMap)
 pane(180,22,202,147,primary)
 pane(390,22,167,147,recoveryScreen)
 for(let x of [177,386])line(x,22,x,170,muted,.6)
 let d=mission===5?navGuide().d:(plane.position.z+1050)*Math.sign(cos(heading))-720
 let drift=mission===5?plane.position.x-seaX:plane.position.x
 let active=mission===5?finalLeg:abs(drift)<150&&d<2400&&d>0
 rect(5,171,w-10,19,'#102838')
 ink('M '+mach().toFixed(2),32,181,11,cyan)
 ink('G '+(caught?deckG:loadG).toFixed(1),94,181,11,lime)
 ink(onRoll?'ROTATE  '+Math.round(vRotate[chosenPlane]*1.944)+' KT':active?'LOC '+Math.round(drift)+' M':mission===5?'GATE 0'+(checkpoint+1):'NAV   INS',170,181,11,amber)
 ink('RA '+Math.round(radioFeet)+' FT',277,181,11,cyan)
 ink('GEAR '+(gearPos===1?'DN':gearPos===0?'UP':'MOV'),371,181,11,gearPos===1?lime:amber)
 ink(thrust>.84?'REHEAT':thrust>.58?'MIL PWR':'CRUISE',454,181,11,thrust>.84?amber:lime)
 ink(clock(),526,181,11,cyan)
}
rounded(navalPit,nightBlue,0,-317,-604,621,244,14,23)
rounded(navalPit,carbon,0,-317,-586,610,231,13,19)
rounded(navalPit,seal,0,-317,-569,576,203,5,11)
screenFace(navalPit,0,-317,-561,562,192,widePanel)
mesh(navalPit,new T.PlaneGeometry(562,192),lens,0,-317,-560)
for(let s of [-1,1]){
 for(let j=0;j<7;j++){
  let y=-235-j*27
  box(navalPit,steel,s*295,y,-558,14,19,13)
  box(navalPit,metal,s*295,y,-550,8,1,2)
 }
 for(let j=0;j<9;j++){
  let x=s*(19+j*32)
  box(navalPit,charcoal,x,-424,-556,27,13,18)
  box(navalPit,faceMetal,x,-423,-546,18,3,2)
 }
 // Stitching, upper coaming, curved rails and recessed fasteners.
 tube(navalPit,leather,[[0,-180,-552],[s*168,-180,-552],[s*296,-189,-555],[s*366,-220,-534],[s*395,-271,-482]],14)
 tube(navalPit,faceMetal,[[0,-174,-541],[s*172,-174,-541],[s*296,-184,-543],[s*363,-212,-524]],1.45)
 tube(navalPit,nightBlue,[[s*441,-202,-410],[s*430,-80,-570],[s*374,117,-657],[s*284,292,-641],[s*142,403,-630],[0,435,-623]],16)
 for(let j=0;j<8;j++)stud(navalPit,s*(421-7*j),-85+j*24,-562-j*10,4)
 for(let j=0;j<4;j++){
  let z=-458+j*49
  box(navalPit,carbon,s*325,-345,z,49,24,43)
  cyl(navalPit,metal,s*325,-324,z,5,7,23)
  box(navalPit,j===1?redSwitch:seal,s*325,-311,z,17,12,19)
 }
 dialKnob(navalPit,s*295,-426,-557,9)
 ring(navalPit,faceMetal,s*344,-331,-565,32,2)
 for(let j=0;j<5;j++)stud(navalPit,s*(80+j*45),-189,-534,2.8)
}
radio(navalPit,0,-465,-568,244,'127.800   243.000','UHF')
leverRow(navalPit,-191,-517,-550)
labelStrip(navalPit,0,-192,-535,114,11,'KESTREL   107',true)
for(let j=0;j<6;j++){
 let x=(j<3?-1:1)*(129+j%3*63)
 labelStrip(navalPit,x,-202,-536,52,10,['OXY','FCS','INS','HYD','GEN','APU'][j],j===0)
}
const sightGlass=mesh(navalPit,new T.PlaneGeometry(427,333),new T.MeshBasicMaterial({color:0x74f1de,transparent:true,opacity:.053,depthWrite:false}),0,4,-777)
sightGlass.rotation.x=-.12
for(let s of [-1,1]){
 rod(navalPit,steel,V(219*s,-174,-688),V(219*s,168,-794),5)
 rod(navalPit,carbon,V(255*s,-169,-686),V(219*s,-40,-728),10)
}
const hudTex=surfaceMap(1024,800),collimator=mesh(navalPit,new T.PlaneGeometry(426,333),new T.MeshBasicMaterial({map:hudTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),0,4,-746)
hudTex.generateMipmaps=false;hudTex.minFilter=T.LinearFilter
function paintSight(){
 ctx=hudTex.image.getContext('2d');ctx.clearRect(0,0,1024,800)
 ctx.save();ctx.shadowBlur=4;ctx.shadowColor='#48ff82'
 const green='#6cffb0',w=512
 ctx.translate(w,400);ctx.rotate(-bank)
 for(let j=-30;j<=30;j+=5){
 let y=(pitch-j*rad)*1790
 if(abs(y)>250)continue
 let a=j===0?251:160
 for(let s of [-1,1]){line(s*59,y,s*a,y,green,3);line(s*a,y,s*a,y+Math.sign(j)*12,green,3);ink(j,s*(a+34),y,20,green)}
 }
 ctx.restore()
 let fy=400+clamp((pitch-gamma)*1730,-157,218)
 ctx.beginPath();ctx.arc(w,fy,22,0,PI*2);ctx.lineWidth=4;ctx.strokeStyle=green;ctx.stroke()
 line(w-60,fy,w-22,fy,green,4);line(w+22,fy,w+60,fy,green,4);line(w,fy-22,w,fy-42,green,4)
 for(let s of [-1,1]){
 let x=w+s*413
 rect(x-76,357,152,69,'#032d2480');ctx.strokeStyle=green;ctx.strokeRect(x-76,357,152,69)
 ink(s<0?Math.round(spd*1.944):Math.round(plane.position.y*3.281),x,392,45,green)
 ink(s<0?'KTS':'FT',x,458,22,green)
 }
 ink(tape((heading/rad+360)%360)+'°',w,63,37,green)
 for(let i=-7;i<=7;i++)line(w+i*41,96,w+i*41,96+(i%3?12:25),green,3)
 ink(loadG.toFixed(1)+' G',102,652,32,green);ink('M '+mach().toFixed(2),908,652,29,green)
 if(mission===5){
 let {x,h,aim,d}=navGuide(),target=finalLeg?seaX:canyonGates[checkpoint].position.x
 let z=finalLeg?d:plane.position.z-canyonGates[checkpoint].position.z
 let dx=clamp((Math.atan2(target-plane.position.x,Math.max(20,z))-heading)*1660,-330,330)
 let dy=clamp((finalLeg?h-aim:plane.position.y-164)*3,-126,126)
 let cx=w+dx,cy=fy+dy
 ctx.beginPath();ctx.moveTo(cx,cy-32);ctx.lineTo(cx+32,cy);ctx.lineTo(cx,cy+32);ctx.lineTo(cx-32,cy);ctx.closePath();ctx.stroke()
 ink(finalLeg?(hookTravel>.97?'HOOK DN':'HOOK UP'):'GATE '+(checkpoint+1),w,730,32,hookTravel>.97||!finalLeg?green:'#ffbd60')
 }else{
 ink(onRoll?'VR '+Math.round(vRotate[5]*1.944)+' KTS':gearPos>0?'GEAR '+(gearPos===1?'DN':'TRANSIT'):'NAV    '+Math.round(vertical*196.85)+' FPM',w,723,30,green)
 if(gearPos===1&&!onRoll&&abs(plane.position.x)<150&&!landed){
  let x=w-clamp(plane.position.x*2.6,-245,245)
  line(x,fy-50,x,fy+50,'#ffeb9e',5)
 }
}
if(thrust>.84)ink('AB',113,526,26,green)
for(let s of [-1,1])for(let j=-4;j<=4;j++){
 let x=w+319*s;line(x,393+j*24,x-(j%2?12:23)*s,393+j*24,green,2)
}
 hudTex.needsUpdate=true
}
// Drinks secured in the side console. Stick and throttle move independently.
for(let i=0;i<4;i++){
 let x=(i<2?-1:1)*(345+i%2*63),z=-213
 cyl(navalPit,seal,x,-324,z,34,34,62)
 cyl(navalPit,[0x20668b,0x9c3427,0x328b77,0x656983][i],x,-261,z,27,28,112)
 cyl(navalPit,metal,x,-202,z,28,28,6)
 cyl(navalPit,black,x,-197,z,11,11,4)
 plaque(navalPit,x,-245,z+29,47,15,['H2O','COLA','LIME','ICE'][i])
}
batchCabin(navalPit)
const jetStick=group(navalPit,0,-536,-388)
cyl(jetStick,carbon,0,81,0,17,27,162);rounded(jetStick,seal,0,173,0,65,79,43,21)
front(jetStick,redSwitch,14,187,43,11,8);front(jetStick,metal,-13,166,43,13,12)
const twinThrottle=group(navalPit,-283,-483,-303)
for(let side of [-1,1]){box(twinThrottle,metal,side*22,58,0,13,121,15);cyl(twinThrottle,carbon,side*22,121,0,23,23,41).rotation.z=PI/2}
function fighterCamera(now){
 trainer.visible=executive.visible=false;navalPit.visible=true
 cabin.position.copy(plane.position);cabin.quaternion.copy(plane.quaternion)
 let aim=clamp(look,-1.25,1.25),nod=clamp(tilt,-.6,.6)
 let pressure=clamp((loadG-2)/5)
 let pos=V(.043*sin(aim)+.019*bank,-.023*pressure+.0014*sin(t*51),zoomSeat?-.084:.024+.019*clamp((thrust-.78)*5))
 cam.position.copy(pos.applyQuaternion(plane.quaternion)).add(plane.position)
 cam.quaternion.copy(plane.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(-.158-nod-(zoomSeat?.32:0),-aim,-.012*bank,'YXZ')))
 jetStick.rotation.set(-elevator*.22,0,-aileron*.35);twinThrottle.rotation.x=.5-throttle
 pinLight.intensity=.17+.086*(1-U.day.value)
 if(now-prevDeck>45){for(let d of digitDisplays.slice(pitMFDStart))d.update();paintSight();prevDeck=now}
}
