// Wild Horizons. Flight plans use metres, m/s and radians.
const specs=[
 ['A-10','Twin fan · Precision',650,110,0x72827a,7.5,5.6],
 ['P-51 Mustang','V12 · Racer',500,78,0xacb6bc,5.5,4.4],
 ['CH-47 Chinook','Tandem rotor · Cargo',800,45,0x64664c,1,5.7],
 ['SR-71 Blackbird','High altitude · Mach 3',1250,230,0x22252a,6.8,8],
 ['CL-415','Water bomber · Amphibian',700,57,0xffbd18,7.9,5.3],
 ['Boeing 747','Heavy · Four engines',1100,135,0xe0e5ea,8.9,9],
 ['Alpine Glider','Thermal soaring',300,32,0xf7f3ed,9.7,3.8],
 ['Tundra Cub','Bush · Short field',350,41,0xd85822,5.1,3.7]]
const jobs=[
 ['Ember Bay',10,'Skim below 40 ft to fill. Drop over the burning island with J.'],
 ['Needle Sprint',7,'Race six gates. Beat your ghost through the strait.'],
 ['Coast Guard',3,'Find the orange flare. Pass below 330 ft within 100 m.'],
 ['Eye of the storm',6,'Cross the rotating wall and hold inside the eye for 5 seconds.'],
 ['Island Express',13,'Land on the hidden strip heading south. Keep passengers happy.'],
 ['Mountain Rescue',13,'Land on the alpine shelf at 1,500 ft heading north.'],
 ['Close formation',6,'Stay within 65 m of the lead for 14 seconds.'],
 ['Emergency diversion',11,'Hydraulic failure. Use AUX in Systems, then land on 36.'],
 ['Sling load',8,'Fly cargo to the pad. Hover below 65 ft and release with J.'],
 ['Alpine lift',12,'Circle in the amber thermal. Reach 1,300 ft.'],
 ['Ridge runner',6,'Thread five gates along the valley floor.'],
 ['Black sky',9,'Climb to 60,000 ft and exceed Mach 3. Retract gear and hold full power.'],
 ['Last light',0,'Power loss over the ridge. Glide south to the mountain strip.']]
let pilot={credits:400,xp:0,owned:[],wear:{},paint:{},medals:{},best:0,ghost:[],day:'',badges:[],fuel:{}}
try{Object.assign(pilot,JSON.parse(localStorage.getItem('strait.wild')||'{}'))}catch{}
function saveWild(){try{localStorage.setItem('strait.wild',JSON.stringify(pilot))}catch{message('Storage full · Career in memory only')}}
let midnight=false,replaying=false,cold=false,aux=false,fuel=100,comfort=100,jobTime=0,tank=0,track=[],lastSample=-1,paintable=[],motors=[],trucks=[],legsWild=[],race=[],ghostRun=[],sprayAt=-20,dropPoint=V(),frontWet=false,dayKey=new Date().toISOString().slice(0,10),daily=6+Math.floor(Date.now()/86400000)%jobs.length
let startAtTime=-1,commAt=8,hangarIndex=0,powerOn=true,lightOn=true,radioOn=true,careerMode=false,repairDue=false
const skins=[0,0xba2724,0x128684,0x133451,0xe2ac37,0xeae8e2],skinNames=['Factory','Vermilion','Lagoon','Midnight','Sunburst','Pearl']
vRotate.push(56,36,5,82,33,72,21,20);vFinal.push(61,43,15,80,37,75,23,24)
function makeFleet(){
 for(let [j,[name,type,price,speed,col,w,l]] of specs.entries()){
  let i=j+6,g=group(plane),painted=coatedSkin(new T.MeshPhongMaterial({color:col})),dark=0x25292c
  g.visible=false;fleetModels.push(g);names.push(name)
  let wide=i===11?1.04:i===12?.28:i===9?.56:i===8?.93:.7,h=wide*(i===10?1.4:1.04)
  let shell=loft(g,[[-l,.02,.04,-.1],[-l*.91,.56*wide,.59*h,0],[-l*.68,wide,h,0],[.32*l,wide,h,0],[.72*l,.53*wide,.55*h,.21],[l,.06,.08,.4]],painted)
  shell.material.side=T.DoubleSide
  oval(g,coatedSkin(glass),0,h*.66,-l*.62,wide*.91,.5,l*.214)
  if(i===11)oval(g,painted,0,.65,-4,.95,.78,3.45)
  if(i===8||i===11||i===10)for(let s of [-1,1])for(let z=-l*.56;z<l*.39;z+=i===11?.39:.97)oval(g,glass,s*wide,.19,z,.04,.105,.08)
  function screw(x,y,z,rad,heli=false){
   let m=group(g,x,y,z);motors.push([m,i,heli]);oval(m,dark,0,0,0,.19,.19,.28)
   for(let a=0;a<3;a++){let b=group(m);b.rotation.z=a*PI*2/3;box(b,dark,0,rad*.5,0,.13,rad,.055);box(b,0xf7c34a,0,rad*.95,0,.14,rad*.08,.06)}
  }
  if(i===8){
   for(let s of [-1,1]){let y=s>0?2.3:1.65;box(g,painted,0,y/2,s*3.6,1.1,y,1.47);screw(0,y+.12,s*3.6,4.2,true)}
  }else{
   if(i!==6&&i!==9)fin(g,i===11?navy:painted,[[l*.41,.38],[l*.86,i===11?3.5:1.94],[l,.38]],.12)
   for(let s of [-1,1]){
    let high=[10,13].includes(i)?.8:0
    let foil=wing(g,painted,0,s*w,i===9?1:-.53,i===9?5:i===11?2.55:.18,i===9?11:i===11?4:2,i===12?.31:1,i===11?.78:.29)
    foil.position.y=high
    if(i!==9)wing(g,painted,0,s*Math.min(3,w*.36),l*.74,l*.89,1.3,.64,.13).position.y=.39
    if(i===6||i===9)fin(g,painted,[[l*.42,.26],[l*.83,2],[l,.19]],.13).position.x=s*2.25
    oval(g,new T.MeshBasicMaterial({color:s<0?0xff2417:0x64ffc2}),s*w,high+(i===11?.78:.29),i===9?5:i===11?2.55:.18,.09,.07,.09)
    if([6,9,10,11].includes(i))for(let x of i===11?[2.8,5.7]:[2.2]){
     let z=i===6?2.2:i===9?2.6:-1.18,y=i===6?.89:i===11?-.54:high,r=i===9?.61:.52
     cyl(g,painted,s*x,y,z,r,r*.86,i===9?7:2.2).rotation.x=PI/2
     for(let d of [-1,1]){let end=z+d*(i===9?3.52:1.12);cyl(g,dark,s*x,y,end,r*.8,r*.8,.05).rotation.x=PI/2;oval(g,alloy,s*x,y,end,.17,.17,.3)}
     if(i===10)screw(s*x,y,z-1.29,1.28)
    }
    if(i===10){
     oval(g,0xb61d18,s*6,-.2,0,.32,.39,1.4)
     for(let k of [-1,1])rod(g,painted,V(s*6,.05,k*.52),V(s*6,1.06,k*.32),.068)
     rod(g,alloy,V(s*6,.08,-.21),V(s*5.47,.98,.04),.04)
     oval(g,0xb62921,s*w,1.09,.18,.21,.088,.54)
     box(g,0xb62519,s*1.25,.366,4.06,.23,.17,1.15)
    }
    if(i===6){
     box(g,painted,s*1.42,.58,2.26,2,.24,.91)
     box(g,painted,s*2.25,.37,4.53,.25,.31,1.92)
    }
    if(i===11)for(let x of [2.8,5.7]){
     let edge=-.53+3.08*x/w
     rod(g,painted,V(s*x,-.53,-1.1),V(s*x,.78*x/w,edge),.155)
     rod(g,painted,V(s*x,-.4,-.57),V(s*x,.78*x/w,edge+.48),.125)
    }
    if(i===9)rod(g,painted,V(s*2.25,.16,4.8),V(s*2.25,.44,6.36),.17)
    let a=foil.geometry.attributes.position,lines=[]
    for(let n of [5,12,20,25,29,31]){
     for(let v=0;v<64;v++){
      for(let u of [v,(v+1)%64]){let q=n*64+u;lines.push(a.getX(q),a.getY(q)+.003,a.getZ(q))}
     }
    }
    for(let n=3;n<31;n++)for(let v of [7,56])for(let u of [n,n+1]){
     let q=u*64+v;lines.push(a.getX(q),a.getY(q)+(v===7?.006:-.006),a.getZ(q))
    }
    let seams=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(lines,3)),new T.LineBasicMaterial({color:0x1b252c,transparent:true,opacity:.32}))
    foil.add(seams)
    if(i===13)rod(g,alloy,V(.4*s,-.5,-.21),V(s*4,1,-.1),.048)
   }
   if(i===7||i===13)screw(0,0,-l,1.29)
  }
  if(i===10){
   oval(g,0xbe2e23,0,-.57,-.56,.63,.59,3.59)
   fin(g,0xca3427,[[3.53,1.43],[4.56,1.98],[4.89,1.45]],.154)
  }
  let wheels=group(g);legsWild.push(wheels)
  for(let x of [-1,0,1]){
   let r=i===13?.43:.255,z=x?.87:-l*.66,y=-(i===11||i===9||i===6?1.92:1.68)+r
   rod(wheels,alloy,V(.3*x,-.18,z),V(x,y,z),.067);cyl(wheels,dark,x,y,z,r,r,.23).rotation.z=PI/2;cyl(wheels,alloy,x,y,z,r*.45,r*.45,.25).rotation.z=PI/2
  }
 }
 fleetModels.forEach((g,i)=>{
  let made=new Map();paintable[i]=[]
  g.traverse(o=>{
   if(!o.isMesh||!o.material.isMeshPhongMaterial||o.geometry.type!=='BufferGeometry'||o.geometry.attributes.position.count<240)return
   let src=o.material
   if(!made.has(src)){let m=src.clone();m.onBeforeCompile=src.onBeforeCompile;m.side=T.DoubleSide;made.set(src,m);paintable[i].push([m,m.color.clone()])}
   o.material=made.get(src)
  });repaint(i)
 })
}
function repaint(i){for(let [m,c] of paintable[i]){m.color.copy(c);if(pilot.paint[i])m.color.setHex(skins[pilot.paint[i]])}}
function fleetUI(){
 for(let [j,[name,,cost]] of specs.entries()){
 let i=j+6,opt=$('extra'+i)
 if(!opt){opt=document.createElement('option');opt.id='extra'+i;opt.value=i;$('hangar').append(opt)}
 opt.disabled=!available(i);opt.textContent=name+(opt.disabled?' · '+cost+' cr':'')
 }
 pilotUI()
}
function rank(){return ['Cadet','Aviator','Captain','Commander','Ace'][Math.min(4,floor(pilot.xp/500))]}
function careerUI(){
 let i=hangarIndex,owned=available(i),cost=specs[i-6]?.[2],wear=pilot.wear[i]||0
 $('career').innerHTML='<small>'+rank()+'　 /　'+pilot.xp+' XP　 /　'+pilot.credits+' CR</small><h2>'+names[i]+'</h2><div class="whrow"><button id="backJet">‹</button><select id="fleetList">'+names.map((n,k)=>'<option value="'+k+'" '+(i===k?'selected':'')+'>'+n+(available(k)?' ✓':'')+'</option>').join('')+'</select><button id="upJet">›</button></div><p>'+(specs[i-6]?.[1]||['Trainer','Charter','Supersonic','Amphibian','Aerobatic','Fighter'][i])+' · '+(owned?(100-wear)+'% airframe · '+Math.ceil(pilot.fuel[i]??100)+'% fuel':cost?cost+' credits':'Complete mission 0'+(i-2))+'</p><div class="whrow">'+(owned?'<button id="maintain">Repair · '+wear*2+' cr</button><button id="refill">Refuel free</button>':cost?'<button id="purchase">Buy for '+cost+' cr</button>':'')+'</div><div class="whrow">'+(owned?'<button id="paintJet">Paint · '+skinNames[pilot.paint[i]||0]+'</button><button id="chooseJet">Select ↗</button>':'')+'</div><p>Licenses · '+(pilot.xp>=1000?'Commercial':pilot.xp>=500?'Private':'Student')+' · '+Object.keys(pilot.medals).length+' medals<br>Badges · '+(pilot.badges.join(' · ')||'Visit new landmarks')+'</p><button id="today">'+(pilot.day===dayKey?'✓ Daily':'+300 CR daily')+' · '+jobs[daily-6][0]+'</button><button id="linkPilot">Wingman · LAN</button>'
 const change=n=>{hangarIndex=(n+14)%14;careerUI()}
 $('fleetList').onchange=e=>change(+e.target.value);$('upJet').onclick=()=>change(i+1);$('backJet').onclick=()=>change(i-1)
 $('today').onclick=()=>dispatch(daily);$('linkPilot').onclick=networkUI
 if(owned){
 $('paintJet').onclick=()=>{pilot.paint[i]=((pilot.paint[i]||0)+1)%skins.length;repaint(i);saveWild();careerUI()}
 $('maintain').onclick=()=>{if(pilot.credits<wear*2){$('maintain').textContent='Need more credits';return}pilot.credits-=wear*2;pilot.wear[i]=0;saveWild();careerUI()}
 $('refill').onclick=()=>{pilot.fuel[i]=100;saveWild();careerUI()}
 $('chooseJet').onclick=()=>{$('hangar').value=i;$('hangar').onchange();document.querySelector('[data-mode=plan]').click()}
 }else if(cost)$('purchase').onclick=()=>{if(pilot.credits<cost){$('purchase').textContent='Fly missions to earn credits';return}pilot.credits-=cost;pilot.owned.push(i);saveWild();fleetUI();careerUI()}
 if(careerMode){
 fleetModels.forEach((g,k)=>g.visible=k===i);chosenPlane=i;previewName();menuRendered=false
 }
}
function damage(n){if(!mission&&!repairDue){pilot.wear[chosenPlane]=Math.min(80,(pilot.wear[chosenPlane]||0)+n);repairDue=true;saveWild()}}
function civilPay(){if(!mission&&!repairDue){pilot.credits+=55;pilot.xp+=25;saveWild()}}
function payout(win){
 if(!win)return ''
 for(let [yes,title] of [[mission===6,'Fire watch'],[mission===7,'Speedster'],[mission===17,'Stratosphere'],[midnight,'Night trap'],[mission===11,'Summit']])if(yes&&!pilot.badges.includes(title))pilot.badges.push(title)
 let key=midnight?'night':mission,grade=comfort>86&&t<100?3:comfort>58?2:1
 let reward=120+grade*40+(mission===daily&&pilot.day!==dayKey?300:0)
 if(mission===daily)pilot.day=dayKey
 pilot.credits+=reward;pilot.xp+=grade*50;pilot.medals[key]=Math.max(grade,pilot.medals[key]||0)
 if(mission===7&&(!pilot.best||t<pilot.best)){pilot.best=t;pilot.ghost=ghostRun.slice()}
 saveWild();return ' · '+['','Bronze','Silver','Gold'][grade]+' +'+reward+' cr'
}
const wildScene=group(scene),smokes=[],burns=[],falls=[],stormCells=group(scene),leaders=group(scene),runner=localAircraft(scene,0x35e7ef),rescue=group(scene,500,1,170),loadBox=group(plane),vent=group(scene,3400,472,2180)
let pad,ghostPlane,cloudInk,foamInk,wingMist,lead,burst,readyWild=false,hiddenField=null
function hazeSprite(root,x,y,z,size,color,opacity,add=false){
 let m=new T.Sprite(new T.SpriteMaterial({map:cloudInk,color,opacity,transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending}))
 m.scale.setScalar(size);m.position.set(x,y,z);root.add(m);return m
}
function buildWild(){
 let canvas=document.createElement('canvas');canvas.width=canvas.height=128
 let c=canvas.getContext('2d'),grad=c.createRadialGradient(64,64,1,64,64,64)
 grad.addColorStop(0,'#ffffffff');grad.addColorStop(.45,'#ffffff83');grad.addColorStop(1,'#ffffff00');c.fillStyle=grad;c.fillRect(0,0,128,128)
 cloudInk=new T.CanvasTexture(canvas)
 landmarks.push(['Cinder Peak',3400,2180],['Drift Key',1110,2860],['Cloudrest',-1950,1200],['Silver Falls',-1200,1080])
 for(let [x,y,z] of [[1110,8,2860],[-1950,455,1200]]){
  let field=group(scene,x,y+.25,z)
  box(field,0x635949,0,0,0,48,.45,516)
  for(let d=-236;d<=236;d+=36){box(field,0xece0ba,0,.26,d,1,.12,18);for(let s of [-1,1])oval(field,lamp,s*23,1,d,.65,.7,.65)}
  for(let s of [-1,1])box(field,white,0,.28,245*s,39,.1,4)
  box(field,0x344048,63,5,73,40,10,24);box(field,0x88574b,63,11,73,43,2,27)
  let wrecked=localAircraft(field,0xad7857);wrecked.position.set(48,1,36);wrecked.rotation.set(.22,1,.25)
 }
 // A glacial stream following the actual height mesh, crossing a steep exposed face.
 let path=[]
 for(let n=0;n<=150;n++){let x=-1580+n*5,z=1080+30*sin(n*.078);path.push(V(x,Math.max(0,height(x,z))+2,z))}
 let river=mesh(scene,new T.TubeGeometry(new T.CatmullRomCurve3(path),220,5,7,false),0x6daebb,0,0,0)
 for(let n=2;n<path.length;n+=3){let p=path[n];if(p.y>3)falls.push(hazeSprite(scene,p.x,p.y+3,p.z,19,0xe6ffff,.66))}
 buildColumn()
 for(let i=0;i<22;i++){
  let x=820+48*sin(i*2.4),z=810+62*cos(i*1.7),g=group(scene,x,height(x,z),z)
  hazeSprite(g,0,9,0,54,0xff4700,.95,true);hazeSprite(g,0,6,0,21,0xffce53,.95,true);hazeSprite(g,4,26,0,54,0x392824,.72)
  burns.push(g)
 }
 for(let i=0;i<48;i++){let a=i*2.4,r=500+170*sin(i);hazeSprite(stormCells,r*sin(a),195+145*cos(i*3),r*cos(a),560,0x455465,.88)}
 pad=group(scene,500,1.6,-690);box(pad,0x243c44,0,0,0,60,3,60);box(pad,white,0,1.6,0,15,.1,3)
 for(let s of [-1,1])box(pad,white,7*s,1.6,0,3,.1,20)
 box(loadBox,0xe88428,0,-6,0,2,1.7,2)
 for(let s of [-1,1])rod(loadBox,black,V(0,-.3,s),V(s,-6,0),.035)
 oval(rescue,0xff7923,0,0,0,4,.8,3);for(let x of [-1,1])oval(rescue,darkSuit(),x,1,0,.54,1,.55)
 function darkSuit(){return 0x292726}
 hazeSprite(rescue,0,48,0,68,0xff420d,1,true);cyl(rescue,new T.MeshBasicMaterial({color:0xff6834}),0,27,0,.8,1,52)
 for(let i=0;i<7;i++)hazeSprite(rescue,i,14+i*7,0,26,0xff6321,.81)
 lead=localAircraft(leaders,0xffab17)
 localAircraft(leaders,0xeeb728).position.set(29,3,13)
 runner.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.transparent=true;m.material.opacity=.38;m.material.depthWrite=false}})
 for(let i=0;i<6;i++){let ring=mesh(scene,new T.TorusGeometry(1,.028,6,48),new T.MeshBasicMaterial({color:0xffbe48}),0,0,0);race.push(ring)}
 burst=group(scene)
 for(let i=0;i<24;i++)hazeSprite(burst,0,0,0,26,0xc5efff,.68)
 wingMist=group(plane)
 for(let s of [-1,1])hazeSprite(wingMist,3*s,.31,.8,4,0xf3ffff,.55).scale.y=1.2
 for(let i=0;i<2;i++){
 let g=group(scene);box(g,0xbc3720,0,1.5,0,3,3,7);box(g,lamp,0,3.2,-1,1.9,.4,.7)
 for(let s of [-1,1])for(let z of [-2,2])oval(g,black,1.5*s,.68,z,.35,.65,.65)
 trucks.push(g)
 }
 readyWild=true
}
function wildReset(n){
 if(n!==5)midnight=false
 seaX=-3200;seaZ=-4350;carrier.position.set(seaX,18,seaZ)
 replaying=false;document.body.classList.remove('review');track=[];ghostRun=[];lastSample=-1;jobTime=0;comfort=100;tank=0;aux=false;repairDue=false;commAt=8;startAtTime=-1;frontWet=false;hiddenField=null;sprayAt=-20;cold=false;powerOn=true
}
function wildStart(){
 let p=plane.position,i=chosenPlane
 fuel=mission?100:(pilot.fuel[i]??100)
 if(!mission){
  if(onRoll&&i!==12){cold=true;powerOn=false;message('Start engine · I or Systems')}
  if(i>=6&&!onRoll&&$('startAt').value!=='final'){
   spd=specs[i-6][3];if(i===9){spd=430;thrust=throttle=1}
   if(i===12){p.set(500,330,1000);thrust=throttle=0}
   if(i===8)throttle=thrust=.5
  }
  if($('startAt').value==='peak'){
   p.set(3220,752,3640);heading=.092;pitch=bank=gamma=0
   if(sonic){spd=180;thrust=throttle=.56}
   if(weather<3){cloudBase=4600;visibility=97;environment()}
  }
  if(!fuel)message('Refuel from Systems on the ground or in Career')
 }
 if(midnight){time=0;weather=4;wind=17;turb=57;visibility=62;cloudBase=840;environment()}
 if(mission<6)return
 time=16.65;weather=0;wind=turb=0;visibility=96
 let starts=[[820,8,1760,57],[500,142,1790,78],[500,145,1540,54],[500,265,1780,110],[1110,41,1970,25],[-1950,476,1645,25],[500,260,1900,110],[0,91,1150,78],[500,52,560,22],[500,255,1000,32],[ridgeLine(3600),166,3600,94],[0,11900,900,697],[-1950,526,360,43]]
 let [x,y,z,v]=starts[mission-6];p.set(x,y,z);spd=v;bank=pitch=heading=gamma=0
 if(mission===16)heading=.22;
 if(mission===7||mission===16||mission===15){
 let route=mission===7?[[500,142,1340],[404,148,770],[495,158,179],[585,160,-380],[455,128,-900],[500,120,-1510]]:mission===15?[[500,270,620]]:Array.from({length:5},(_,j)=>[ridgeLine(2950-j*770),158,2950-j*770])
 route.forEach((pos,j)=>{race[j].position.set(...pos);race[j].scale.setScalar(mission===15?265:mission===7?85:143)})
 }
 if(mission===9){weather=4;turb=51;wind=9;time=13}
 if(mission===10||mission===18)heading=PI
 if([10,11,13,18].includes(mission)){flapStep=2;flaps=20;throttle=thrust=mission===13?.55:.42;gamma=-.039;pitch=.023}
 if(mission===13){gearAuto=false;fuel=6}
 if(mission===14)throttle=thrust=.5
 if(mission===17)throttle=thrust=1
 if(mission===18){failedEngine=true;throttle=thrust=0}
 environment()
}
function briefing(){return midnight?'Night recovery · H for hook · Watch deck drift':mission>=6?jobs[mission-6][2]:cold?'Cold start · I or Systems → Ignition':chosenPlane===8?'Collective 50% to hover · Pitch forward to accelerate':chosenPlane===12?'Glide · Look for rising air at 500 E, 620 S':names[chosenPlane]}
function powerFactor(){
 if(cold||!powerOn||!fuel||chosenPlane===12||mission===18)return 0
 return (mission?1:1-(pilot.wear[chosenPlane]||0)*.005)*(chosenPlane===9?3.15:chosenPlane===7?1.31:1)
}
function special(){
 let p=plane.position
 if(chosenPlane===10&&tank>=.85){
 tank=0;sprayAt=t;dropPoint.copy(p);tone(230,39,1,.15)
 if(hypot(p.x-820,p.z-810)<182&&p.y<278&&p.y>height(p.x,p.z)){
 jobTime=999;if(mission===6)finishMission(true,'Ember Bay contained · 6,000 litres released');else message('Fire contained')
 }else message('Drop missed · Skim the bay to refill')
 }else if(mission===14){
 if(p.distanceTo(pad.position)<32&&p.y<22&&abs(spd)<9)finishMission(true,'Cargo delivered to the offshore platform')
 else message('Center over H · Below 65 ft and 17 kt')
 }else message('Skim open water below 40 ft with gear up')
}
function wildObjective(){
 let p=plane.position,goal,tip='',r=mission
 if(r===7||r===16){goal=race[checkpoint]?.position;tip='Gate '+(checkpoint+1)+' · '+t.toFixed(1)+'s'}
 if(r===6){goal=V(820,150,810);tip=tank>=.85?'Climb 490 ft · J drop':'Skim · '+Math.round(tank*100)+'%'}
 if(r===8){goal=rescue.position;tip='Flare · Below 330 ft'}
 if(r===9){goal=V(500,265,0);tip='Eye · '+jobTime.toFixed(1)+'/5 s'}
 if(r===10||r===11||r===18){goal=r===10?V(1110,8,2860):V(-1950,455,1200);tip=(r===10?'26 ft': '1,493 ft')+' · '+(r===18?'70':'47')+' kt'}
 if(r===12){goal=leaders.position;tip='Formation · '+floor(jobTime)+'/14 s'}
 if(r===13)tip=aux?'RWY 36 · 145 kt':'SYSTEMS → AUX gear'
 if(r===14){goal=pad.position;tip='Hover · J release'}
 if(r===15){goal=V(500,270,620);tip='Thermal · 1,300 ft'}
 if(r===17)tip='60,000 ft · M '+mach().toFixed(2)+' / 3'
 if(goal){let x=goal.x-p.x,z=goal.z-p.z;tip+=' · '+tape((Math.atan2(x,-z)/rad+360)%360)+'° '+Math.round(hypot(x,z))+' m'}
 $('task').textContent=tip
}
function wildCheck(){
 let p=plane.position,r=mission
 if(r===7||r===16){
 let g=race[checkpoint]
 if(p.z<=g.position.z){
 if(hypot(p.x-g.position.x,p.y-g.position.y)>g.scale.x)return finishMission(false,'Missed gate '+(checkpoint+1))
 ding();if(++checkpoint===(r===7?6:5))return finishMission(true,t.toFixed(2)+' s'+(r===7&&(!pilot.best||t<pilot.best)?' · Personal best':''))
 }}
 if(r===8&&p.distanceTo(rescue.position)<139&&p.y<101)return finishMission(true,'Survivors located · Rescue boat dispatched')
 if(r===9&&jobTime>=5)return finishMission(true,'Pressure data recorded inside the eye')
 if(r===12&&jobTime>=14)return finishMission(true,'Formation held for fourteen seconds')
 if(r===13&&landed)return finishMission(aux&&runwayEnd===36,aux?'Diversion complete':'Auxiliary gear required')
 if(r===15&&p.y>396.3)return finishMission(true,'Thermal climb complete')
 if(r===17&&p.y>18288&&mach()>=3)return finishMission(true,'Black sky · Mach '+mach().toFixed(2))
 if(landed||t>230)finishMission(false,'Return to your objective before touchdown')
}
function wildPhysics(dt){
 let p=plane.position,r=mission,i=chosenPlane,control=clamp((keys.ArrowDown||keys.KeyS||0)-(keys.ArrowUp||keys.KeyW||0)+sy,-1,1)
 if(midnight){seaX=-3200+9*sin(t*.14);seaZ=-4350-t*2;carrier.position.x=seaX;carrier.position.z=seaZ}
 if(!r&&$('mood').value==='6'){
 let wet=abs(p.z-1800+t*36)<610
 if(wet!==frontWet){frontWet=wet;weather=wet?3:1;wind=wet?21:7;turb=wet?42:4;environment()}
 }
 if(cold&&startAtTime>=0&&t-startAtTime>2.3){cold=false;powerOn=true;startAtTime=-1;message('Engine running · Advance power')}
 if(i!==12&&!cold&&powerOn){
 fuel=Math.max(0,fuel-dt*(.013+throttle*(sonic?.18:.086)))
 if(!r){pilot.fuel[i]=fuel;if(floor(t)!==floor(t-dt))saveWild()}
 if(!fuel){powerOn=false;message('Fuel empty · Glide to landing')}
 }
 if(cold||!powerOn){thrust=0;if(onRoll)return true}
 comfort=clamp(comfort-dt*(Math.max(0,abs(loadG-1)-.23)*8+Math.max(0,abs(bank)-.52)*3),0,100)
 if(!r&&abs(loadG)>4.8&&t>2)damage(8)
 if(onRoll&&i===12){spd=Math.min(23,spd+dt*6);p.z-=spd*dt*cos(heading);if(spd>22){onRoll=false;p.y+=8;gamma=.2;climbTime=t}return true}
 if(i===8&&!landed){
 let turn=(keys.ArrowRight||keys.KeyD||0)-(keys.ArrowLeft||keys.KeyA||0)+sx
 throttle=clamp(throttle+((keys.ShiftLeft||keys.Equal||0)-(keys.ControlLeft||keys.Minus||0))*dt*.3);power.value=100*throttle;thrust=throttle
 heading+=dt*turn*.72;pitch=mix(pitch,.26*control,dt*3);bank=mix(bank,turn*.33,dt*3)
 spd=mix(spd,-control*51,dt*.84);vertical=mix(vertical,(throttle*powerFactor()-.5)*29,dt*1.9)
 p.x+=sin(heading)*spd*dt;p.z-=cos(heading)*spd*dt;p.y+=vertical*dt
 if(onRoll&&vertical<=0){p.y=deck+clearance();spd=vertical=0;return true}
 onRoll=false;if(vertical<=0&&p.y<Math.max(0,height(p.x,p.z))+clearance()&&abs(spd)<9&&abs(vertical)<4&&height(p.x,p.z)>0){pause(true);landed=true;spd=0;message('Helicopter landed');return true}
 monitor(dt);missionStep();return true
 }
 if(landed||onRoll)return false
 if(r===16){let dx=ridgeLine(p.z)-p.x
  if(abs(dx)>260&&p.y<height(p.x,p.z)+35)message('Valley wall · Climb')
 }
 if(i===10&&height(p.x,p.z)<-2&&p.y<12.3&&gearPos<.1&&spd<74&&tank<1){
 tank=clamp(tank+dt*.52)
 if(tank===1){message('Tank full · Climb to 490 ft');ding()}
 }
 if(r===6&&p.z>1010&&abs(control)<.1){let target=tank>.85?161:8;p.y+=dt*clamp((target-p.y)*1.4,-10,16);gamma*=exp(-dt*8);pitch*=exp(-dt*3)}
 if(r===12){leaders.position.set(524+32*sin(t*.2),263,1864-110*t);jobTime=p.distanceTo(leaders.position)<65?jobTime+dt:Math.max(0,jobTime-dt)}
 if(r===9){let d=hypot(p.x-500,p.z);if(d<353){jobTime+=dt;windNow=0;turb=1}else{jobTime=0;windNow=21*sin(t*1.2);turb=55}}
 if(i===12){
 let d=hypot(p.x-500,p.z-620)
 let turn=clamp((keys.ArrowRight||keys.KeyD||0)-(keys.ArrowLeft||keys.KeyA||0)+sx,-1,1)
 bank=mix(bank,.86*turn,dt*2.8);heading+=dt*9.81*Math.tan(bank)/spd
 pitch=mix(pitch,.23*control,dt*2);spd=mix(spd,31-8*control,dt*1.2);thrust=0
 vertical=clamp(1-d/400)*14-1.1+control*3-abs(bank)*1.7
 p.y+=vertical*dt;p.x+=spd*sin(heading)*dt;p.z-=spd*cos(heading)*dt
 monitor(dt);missionStep();return true
 }
 if(r===13&&!aux){gearCmd=false;gearAuto=false}
 if([10,11,18].includes(r)||!r&&abs(p.x-1110)<65&&abs(p.z-2860)<380||!r&&abs(p.x+1950)<65&&abs(p.z-1200)<380){
 let island=r===10||p.x>0,x=island?1110:-1950,z=island?2860:1200,y=island?8:455,h=p.y-y-clearance(),direction=island||r===18?1:-1
 if(r&&abs(p.x-x)<100){
 let dist=(z-p.z)*direction-140
 let desired=clamp(-h/Math.max(40,dist)+control*.095+(throttle-(r===18?0:.42))*.11,-.17,.1)
 gamma=mix(gamma,desired,clamp(dt*13));spd=mix(spd,(r===18?36:24)+7*(throttle-.42),dt*2)
 if(dist<40&&h>0)gamma=mix(gamma,-.054+control*.09,dt*20)
 }
 if(h<.42&&abs(p.x-x)<26&&abs(p.z-z)<257&&abs(bank)<.39&&abs(vertical)<6.6&&spd<48&&abs(sin(heading))<.34){
 landed=true;p.y=y+clearance();throttle=0;spd=0;vertical=0;tone(113,32,.39,.13);book.landings++;saveBook()
 if(r)finishMission(comfort>30&&cos(heading)*direction<0,r===10?'Island Express · Comfort '+Math.round(comfort)+'%':'Cloudrest · Landing recorded')
 else{civilPay();pause(true);message('Outpost landing · Refuel in Systems')}
 return true}
 }
 if(t>commAt&&radioOn&&!r){commAt=t+29;towerCall(t<23?'Haven traffic, Sierra Three turning base, runway three six.':'Coastal departure, traffic in sight. Climbing through two thousand.')}
 return false
}
function ignite(){
 if(chosenPlane===12||mission||startAtTime>=0)return
 if(!fuel){message('Refuel first');return}
 if(!cold&&powerOn){cold=true;powerOn=false;message('Engine off');return}
 startAtTime=t;tone(33,156,2.2,.09,0,'triangle');tone(63,212,2,.05,.14);message('Starter engaged')
}
function wildKeys(e){
 if($('whDialog').open)return true
 if(replaying){if(e.code==='Escape'||e.code==='KeyV')endReplay();return true}
 if(!atHome&&!e.repeat){
 if(e.code==='KeyV'){playback();return true}
 if(e.code==='KeyI'){ignite();return true}
 if(e.code==='KeyJ'){special();return true}
 if(e.code==='KeyU'){systems();return true}
 }
 return false
}
let replayTime=0,restorePose,wasRunning,viewShot=0
const pose=()=>[t,...plane.position.toArray(),pitch,heading,bank,gearPos]
function playback(){
 if(track.length<3){message('Fly a few seconds to record a replay');return}
 wasRunning=playing;restorePose=pose();pause(true);replaying=true;replayTime=track[0][0];viewShot=0;document.body.classList.add('review')
}
function endReplay(){
 replaying=false;document.body.classList.remove('review')
 plane.position.fromArray(restorePose,1);[pitch,heading,bank,gearPos]=restorePose.slice(4)
 wreck.visible=fire.visible=crash&&!waterHit
 if(wasRunning)pause(false)
}
function replayStep(dt){
 replayTime+=dt*.72
 if(replayTime>=track.at(-1)[0]){endReplay();return}
 let b=track.findIndex(v=>v[0]>replayTime),a=track[b-1],z=track[b],f=(replayTime-a[0])/(z[0]-a[0]),v=a.map((n,j)=>mix(n,z[j],f))
 plane.position.fromArray(v,1);plane.rotation.set(v[4],-v[5],-v[6],'YXZ');gearPos=v[7];plane.visible=true;cabin.visible=wreck.visible=fire.visible=false
 let ang=-v[5]+(viewShot===1?0:viewShot===2?1.57:(replayTime-track[0][0])*.25),d=viewShot===2?44:25
 cam.position.copy(plane.position).add(V(d*sin(ang),viewShot===2?25:6,d*cos(ang)));cam.lookAt(plane.position)
 $('reClock').textContent=(replayTime-track[0][0]).toFixed(1)+' s · '+['Orbit','Chase','Wide'][viewShot]
}
function wildFrame(dt,seconds){
 let p=plane.position,i=chosenPlane,r=mission
 if(replaying)replayStep(dt)
 if(playing&&!atHome&&t-lastSample>=.095){
 lastSample=t;track.push(pose());if(track.length>240)track.shift()
 if(r===7)ghostRun.push(pose())
 }
 landingBeam.visible=lightOn&&!atHome&&p.y<240
 motors.forEach(([g,k,heli])=>{if(i!==k)return;if(heli)g.rotation.x=PI/2;if(!cold)g.rotation.z=t*(heli?29:69)})
 legsWild.forEach((m,k)=>m.visible=![6,7,9,10,11].includes(k+6)||gearPos>.4)
 wingMist.visible=!atHome&&(i===5||i===6||sonic)&&abs(loadG)>1.79
 for(let h of hinges)if(h.m.parent?.visible&&h.m.geometry.attributes.position.count===2112){
 let mag=clamp((loadG-1)*.017+turb*.00017*sin(t*5),-.06,.095)
 if(h.m.userData.flex===undefined)h.m.userData.flex=h.m.rotation.z
 h.m.rotation.z=h.m.userData.flex+Math.sign(h.m.geometry.attributes.position.getX(2100))*mag
 }
 surfaceEffects(seconds);columnStep(seconds)
 for(let [k,m] of falls.entries()){m.material.opacity=.48+.24*sin(seconds*6-k);m.position.y=(m.userData.y??=m.position.y)+.45*sin(seconds*7-k)}
 burns.forEach((g,k)=>{g.visible=(r===6||!r)&&jobTime!==999&&k<8+t*.4;g.scale.y=1+.26*sin(k+seconds*7)})
 stormCells.visible=r===9||!r&&$('mood').value==='6'
 stormCells.position.set(r===9?500:p.x,0,r===9?0:1800-36*t);stormCells.rotation.y=t*.066
 rescue.visible=r===8;rescue.position.y=.43*sin(t*2)+1;leaders.visible=r===12;loadBox.visible=pad.visible=r===14
 loadBox.rotation.z=bank*.68;loadBox.rotation.x=-pitch*.72
 race.forEach((g,k)=>{g.visible=(r===7||r===16)&&k>=checkpoint&&k<(r===7?6:5)||r===15&&k===0;g.rotation.x=r===15?PI/2:0;g.material.color.setHex(k===checkpoint?0xffc24d:0x70dedb)})
 runner.visible=r===7&&pilot.ghost.length>1&&t<pilot.best
 if(runner.visible){let a=pilot.ghost.find(v=>v[0]>=t)||pilot.ghost.at(-1);runner.position.fromArray(a,1);runner.rotation.set(a[4],-a[5],-a[6],'YXZ')}
 if(finished&&jobTime===999)sprayAt-=dt;let age=t-sprayAt;burst.visible=age<2.5
 if(burst.visible)burst.children.forEach((m,k)=>{m.position.copy(dropPoint).add(V(sin(k)*age*28,-age*(25+k*2),cos(k)*age*32));m.material.opacity=clamp(1-age*.38);m.scale.setScalar(9+34*age)})
 trucks.forEach((g,k)=>{g.visible=(rough||belly||crash||r===13)&&abs(p.x)<125&&abs(p.z+1050)<940;g.position.set(-52-k*6,6,clamp(-1050+(p.z+1050)*clamp((landed?t-touchTime:impactTime)/5),-1740,-370));g.children[1].visible=sin(seconds*12+k)>0})
 hangarBay.visible=atHome&&careerMode
 if(atHome)return
 if(!r&&book.visited.length>=3&&!pilot.badges.includes('Explorer')){pilot.badges.push('Explorer');saveWild();message('Badge earned · Explorer')}
 $('jAction').hidden=![8,10].includes(i)||i===8&&r!==14
 $('jAction').textContent=i===8?'Release':'Drop '+Math.round(tank*100)+'%'
 $('systems').textContent=cold?(startAtTime>=0?'Starting…':'Start engine'):'SYS · '+(i===12?'Glide':Math.ceil(fuel)+'%')
 $('whReplay').hidden=playing||finished
 $('glassRain').hidden=view!==1||weather<3||replaying
 $('whFlash').style.opacity=view===1?U.flashSky.value*.47:0
 if(!r&&peer?.readyState==='open'&&!replaying)networkStep()
 else if(otherPilot)otherPilot.visible=false
}
function systems(){
 if(atHome||finished||replaying)return
 let resume=playing;pause(true)
 let d=$('whDialog');d.innerHTML='<h2>Flight systems</h2><p>'+names[chosenPlane]+' · '+Math.round(comfort)+'% comfort<br>'+Math.ceil(fuel)+'% fuel · '+(mission?100:100-(pilot.wear[chosenPlane]||0))+'% airframe</p>'
 function add(txt,fn){let b=document.createElement('button');b.textContent=txt;b.onclick=()=>{d.close();fn();clack()};d.append(b)}
 d.onclose=()=>{if(resume&&!replaying)pause(false)}
 if(!mission&&chosenPlane!==12)add(powerOn?'Engine cutoff':'Ignition',ignite)
 if(!mission&&(landed||onRoll))add('Refuel',()=>{pilot.fuel[chosenPlane]=fuel=100;saveWild()})
 if(mission===13)add('AUX · Gravity gear extension',()=>{aux=true;gearSet(true);message('Auxiliary gear extending')})
 add('Radio · '+(radioOn?'On':'Off'),()=>radioOn=!radioOn)
 add('Landing light · '+(lightOn?'On':'Off'),()=>lightOn=!lightOn)
 if(track.length>2)add('Instant replay',()=>{let running=resume;resume=false;playback();wasRunning=running})
 add('Return',()=>{});d.showModal()
}
let peer,connection,otherPilot,lastSend=-1,peerAt=0
function networkStep(){
 if(t-lastSend>.08||t<lastSend){peer.send(JSON.stringify(pose()));lastSend=t}
 otherPilot.visible=performance.now()-peerAt<1300
}
function networkUI(){
 let d=$('whDialog');d.onclose=null;d.innerHTML='<h2>Wingman · Local network</h2><p>Connect two browsers on the same Wi-Fi. Host creates an invite. Guest pastes it and creates a reply. Host pastes the reply and connects. Share codes privately, as they can include network addresses. Both launch Free flight.</p><textarea id="signal" placeholder="Paste connection code here"></textarea><p id="statusNet"></p>'
 function button(txt,fn){let b=document.createElement('button');b.textContent=txt;b.onclick=async()=>{try{await fn()}catch{$('statusNet').textContent='Connection failed. Check code and WebRTC support.'}};d.append(b)}
 function bind(ch){peer=ch;ch.onopen=()=>{if($('statusNet'))$('statusNet').textContent='Connected · Ready for flight'};ch.onmessage=e=>{
 try{let a=JSON.parse(e.data);if(!Array.isArray(a)||a.length!==8||!a.every(Number.isFinite))return;otherPilot.position.fromArray(a,1);otherPilot.rotation.set(a[4],-a[5],-a[6],'YXZ');peerAt=performance.now()}catch{}
 }}
 async function create(host){
 connection?.close();let pc=connection=new RTCPeerConnection({iceServers:[]})
 pc.onicecandidate=e=>{if(!e.candidate&&$('signal')){$('signal').value=btoa(JSON.stringify(pc.localDescription));$('signal').select();$('statusNet').textContent='Copy selected code to your wingman'}}
 if(host)bind(pc.createDataChannel('flight'));else{pc.ondatachannel=e=>bind(e.channel);await pc.setRemoteDescription(JSON.parse(atob($('signal').value.trim())))}
 await pc.setLocalDescription(host?await pc.createOffer():await pc.createAnswer())
 }
 button('Host invite',()=>create(true));button('Guest reply',()=>create(false));button('Connect',()=>connection.setRemoteDescription(JSON.parse(atob($('signal').value.trim()))));button('Disconnect',()=>{connection?.close();d.close()});button('Close',()=>d.close());d.showModal()
}
function setupWild(){
 makeFleet();buildWild();buildHangar();fleetUI();otherPilot=localAircraft(scene,0xf79e28);otherPilot.visible=false
 document.body.insertAdjacentHTML('beforeend','<div id="whOps"><button id="systems">SYS</button><button id="jAction" hidden>Drop</button><button id="whReplay">Replay</button></div><dialog id="whDialog"></dialog><div id="glassRain" hidden></div><div id="whFlash"></div><div id="reviewBar"><button id="reClock"></button><button id="endFilm">Exit replay</button></div>')
 let style=document.createElement('style')
 style.textContent=`
 #routes,#career,#log{max-height:42vh;overflow:auto;touch-action:pan-y;padding-right:4px;scrollbar-width:thin}
 #career *,#log *,#routes button,#routes button *{touch-action:pan-y}
 #career,#whDialog{color:#eff8fa;background:#071b29e8;border:1px solid #98c2df44;border-radius:14px;padding:16px;text-align:left;font:14px/1.55 Arial}
 #career small,#career h2,#whDialog h2{color:#ffc568;margin:5px 0 9px}
 #career button,#whDialog button,#fleetList{background:#1b3849;border:1px solid #64879872;border-radius:8px;padding:10px;font-size:13px;color:white;margin:3px}
 #fleetList{flex:1;min-width:0}
 .whrow{display:flex;align-items:center}
 #whDialog{width:min(395px,90vw);z-index:100}#whDialog::backdrop{background:#001320aa}#signal{width:100%;height:95px;user-select:text}
 #whOps,#reviewBar{position:fixed;right:3%;top:calc(4% + 106px);z-index:13;display:flex;gap:5px}
 #whOps button{padding:9px;color:#ffe1a4;font:12px monospace}
 #whOps [hidden],.home #whOps,.complete #whOps,#reviewBar,body.review>*:not(canvas):not(#reviewBar){display:none!important}
 body.review #reviewBar{display:flex!important;top:auto;bottom:5%}
 #glassRain,#whFlash{position:fixed;inset:0;pointer-events:none;overflow:hidden}#whFlash{background:#d7eaff;opacity:0}
 #glassRain i{position:absolute;border:1px solid #fff5;border-radius:80% 50%;box-shadow:inset 1px 2px 3px #e0f2ffaa,1px 1px 3px #08152655;animation:drip linear infinite}
 @keyframes drip{from{transform:translate(0,105vh)}to{transform:translate(8vw,-12vh)}}
 @media(max-width:700px){#whOps{top:calc(4% + 59px)}#whOps button{font-size:10px;padding:7px}#career,#routes,#log{max-height:33vh}}
 @media(max-height:500px){#routes,#career,#log{max-height:48vh}#whOps{top:70px}}
 `
 document.head.append(style)
 for(let i=0;i<87;i++)$('glassRain').insertAdjacentHTML('beforeend','<i style="left:'+rand()*100+'%;width:'+(2+rand()*6)+'px;height:'+(4+rand()*11)+'px;animation-duration:'+(1+rand()*6)+'s;animation-delay:-'+rand()*9+'s"></i>')
 $('systems').onclick=()=>cold&&fuel?ignite():systems();$('jAction').onclick=special;$('instant').onclick=$('whReplay').onclick=playback;$('endFilm').onclick=endReplay;$('reClock').onclick=()=>viewShot=(viewShot+1)%3
 const lightCone=new T.SpotLight(0xfff0c5,2,205,.32,.65)
 plane.add(lightCone);lightCone.target=group(plane,0,-5,-40);lightCone.position.set(0,-1,-4);landingBeam=lightCone
 for(let [k,[title,i,info]] of [...jobs,['Midnight recovery',5,'Storm · Moving carrier · Lower hook with H']].entries()){
 let b=document.createElement('button');b.innerHTML='<i>'+String(k+5).padStart(2,'0')+'</i><div>'+title+'<small>'+names[i]+' · '+info+'</small><span class="reward" id="medal'+k+'"></span></div><strong>›</strong>'
 b.onclick=()=>{midnight=k===jobs.length;dispatch(midnight?5:k+6)};$('routes').append(b)
 }
 for(let b of document.querySelectorAll('#modes button'))b.addEventListener('click',()=>{
 if(careerMode) $('hangar').onchange()
 careerMode=b.dataset.mode==='career';hangarIndex=chosenPlane;menuRendered=false
 jobs.concat([[]]).forEach((_,k)=>{$('medal'+k).textContent=['Loaner aircraft','Bronze','Silver','Gold'][pilot.medals[k===jobs.length?'night':k+6]||0]+(k===1&&pilot.best?' · '+pilot.best.toFixed(2)+' s':'')})
 })
 $('guide').insertAdjacentHTML('beforeend','<p>Wild Horizons · I starts an engine, U opens Systems, J drops water or cargo. V replays your last flight segment. Tap the replay time to change angle. Helicopter power at 50% holds altitude. Push forward to fly. Career credits, repairs, race ghost and medals stay on this browser.</p>')
}
let landingBeam
const hangarBay=group(scene,-326,207.7,-176)
function buildHangar(){
 const zinc=0x274151,rail=0xffb135,lit=new T.MeshBasicMaterial({color:0xffefd4})
 box(hangarBay,0x364a53,0,-.18,0,91,.25,86)
 for(let s of [-1,1]){
 box(hangarBay,zinc,s*35,10,0,.6,20,72);box(hangarBay,zinc,0,10,35*s,70,20,.6)
 for(let j=-3;j<=3;j++){
 box(hangarBay,0x15252e,j*10,10,34*s,.7,20,.68);box(hangarBay,lit,j*10+3,10,34*s,4.8,.48,1)
 box(hangarBay,0x15252e,34*s,10,j*10,.68,20,.7);box(hangarBay,lit,34*s,10,j*10+3,1,.48,4.8)
 box(hangarBay,rail,s*10,-.04,j*4,.12,.025,3.5)
 }
 }
 box(hangarBay,zinc,0,19,0,75,.5,75)
 for(let j=-3;j<=3;j++)box(hangarBay,lit,0,18,j*6,40,.18,.31)
 let circle=mesh(hangarBay,new T.RingGeometry(10,10.13,80),rail,0,-.03,0);circle.rotation.x=-PI/2
 hangarBay.visible=false
}
// Billowing ash: noise distorts both the silhouette and internal optical density.
let eruptionHalo,embersPeak
function ashTexture(seed){
 const n=128,pix=new Uint8Array(n*n*4)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  let x=i/64-1,y=j/64-1,q=x+seed*19,u=y+seed*11
  let f=.54*noise(q*4,u*4)+.26*noise(q*9,u*9)+.13*noise(q*22,u*22)+.07*noise(q*55,u*55)
  let l=clamp((.69-hypot(x,y)+(f-.5)*.52)*3.9)
  let light=clamp(.61+.54*(f-.5)+.19*y+.1*x)
  let k=4*(i+n*j)
  pix[k]=light*255;pix[k+1]=light*244;pix[k+2]=light*238;pix[k+3]=255*l*l*(3-2*l)*(.5+.5*f)
 }
 let map=new T.DataTexture(pix,n,n);map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.generateMipmaps=true;map.needsUpdate=true;return map
}
function buildColumn(){
 let maps=[1,2,3,4].map(ashTexture)
 for(let k=0;k<56;k++){
  let m=new T.Sprite(new T.SpriteMaterial({map:maps[k%4],depthWrite:false,transparent:true}))
  smokes.push(m);vent.add(m)
 }
 eruptionHalo=hazeSprite(vent,0,52,0,340,0xff5010,.56,true)
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(480*3),3))
 geo.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(480*3),3))
 embersPeak=new T.LineSegments(geo,new T.LineBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 embersPeak.frustumCulled=false;vent.add(embersPeak)
}
function columnStep(s){
 let dist=cam.position.distanceTo(vent.position)
 vent.visible=dist<7200
 if(!vent.visible)return
 let surge=.5+.5*sin(s*.71),sunlit=U.day.value,drift=clamp(.34+windNow*.03,.18,1.65)
 for(let [k,m] of smokes.entries()){
  let a=(k/56+s*.038)%1,ang=k*2.4+.75*sin(s*.3+12*a),r=14+a*110,hot=exp(-a*9)
  let size=(93+409*a**.79)*(1+.16*sin(k*7+a*9))
  m.position.set(636*a*a*drift+cos(ang)*r,20+840*a+sin(k*4+a*20)*r*.37,sin(ang)*r-171*a*a)
  m.scale.set(size,size*(.94+.17*sin(k)),1)
  let brightness=(.15+.48*sunlit)*(.56+.49*a+.13*cos(k*27))
  m.material.rotation=ang*.32+.65*a
  m.material.opacity=.85*clamp((1-a)*3.3)*clamp(a*35)*clamp((dist-24)/142)
  m.material.color.setRGB(brightness+hot*(.78+.54*surge),brightness+.17*hot,brightness*1.04+.025*hot)
 }
 eruptionHalo.material.opacity=(.34+.28*surge+.065*sin(s*9.5))*clamp(dist/180)
 let {position:v,color:c}=embersPeak.geometry.attributes
 for(let j=0;j<240;j++){
  let a=(s+j*.091)%9.1,az=j*2.39996,vel=15+10*sin(j*.73),lift=32+24*(.5+.5*cos(j*31))+11*sin(j*.091)
  for(let k=0;k<2;k++){
   let u=Math.max(0,a-.09*k),h=u*(lift-4.905*u),r=11+vel*u
   v.setXYZ(j*2+k,r*cos(az)+drift*u*u*.42,h,r*sin(az))
   let f=clamp((h-2)/21)*clamp((9.1-a)*2)*(k?.18:1)
   c.setXYZ(j*2+k,2.3*f,(.26+.7*exp(-a*.6))*f,.08*f)
  }
 }
 v.needsUpdate=c.needsUpdate=true
}
const tracks=group(scene),tireMist=[]
function surfaceEffects(seconds){
 if(tracks.children.length===0)for(let s of [-1,1]){
 let skid=box(tracks,0x202126,s,.085,0,.22,.018,1)
 tireMist.push([skid,hazeSprite(tracks,s,.46,0,4,0xedf6ff,.5)])
 }
 tracks.visible=!!landingData&&landed&&!splashdown&&!replaying
 if(tracks.visible){
 tracks.position.set(landingData.x,deck,landingData.z)
 let age=t-touchTime,len=Math.min(44,abs(plane.position.z-landingData.z))
 for(let [m,s] of tireMist){m.scale.z=len;m.position.z=-runwayDir*len/2;s.material.opacity=.6*clamp(1-age/2);s.scale.setScalar(1+7*age);s.position.y=.45+age*1.9}
 }
}
