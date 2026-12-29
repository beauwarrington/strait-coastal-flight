// Exterior details and live flight deck
const alloy=new T.MeshPhongMaterial({color:0xa5acaf,specular:0xffffff,shininess:64})
const seams=new T.MeshPhongMaterial({color:0x5a1518})
function labelTexture(text,ink){
let c=document.createElement('canvas');c.width=512;c.height=128
let a=c.getContext('2d');a.fillStyle=ink;a.font='italic bold 97px Arial';a.textAlign='center';a.fillText(text,256,102,499)
return new T.CanvasTexture(c)}
function decal(parent,text,color,x,y,z,w,h,side){
let m=mesh(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:labelTexture(text,color),transparent:true,depthWrite:false}),x,y,z)
m.rotation.y=side*PI/2;return m}
for(let side of [-1,1]){
decal(cessna,'N172ST','#fff8eb',side*.091,1.03,4.39,.97,.24,side)
decal(jet,'N820ST','#fff8eb',side*.12,2.49,6.6,1.12,.27,side)
rod(cessna,seams,V(.091*side,.53,4.64),V(.091*side,1.995,4.73),.009)
rod(cessna,paint,V(.5*side,.33,1.29),V(.49*side,.76,.69),.033)
rod(cessna,paint,V(.68*side,.3,-.89),V(.55*side,.88,-.69),.048)
rod(cessna,alloy,V(1.23*side,-1.26,.53),V(.94*side,-.93,.44),.021)
oval(cessna,alloy,side*1.35,-1.48,.565,.022,.102,.106)
rod(cessna,seams,V(.52*side,.45,4.39),V(1.9*side,.456,4.56),.009)
rod(jet,0x435467,V(.93*side,-.36,-3.86),V(.93*side,-.36,3.72),.023)
for(let i=0;i<6;i++){
let rim=mesh(jet,new T.TorusGeometry(.2,.016,8,28),alloy,side*.982,.2,-3.24+.88*i)
rim.rotation.y=PI/2;rim.scale.set(.8,1.23,1)}
for(let z of [2.25,4.99])mesh(jet,new T.TorusGeometry(z<3?.482:.38,.046,12,48),alloy,side*1.63,.55,z)
for(let j=0;j<14;j++){
let a=j*PI/7
rod(jet,0x39434c,V(side*1.63+.08*cos(a),.55+.08*sin(a),5.012),V(side*1.63+.35*cos(a+.3),.55+.35*sin(a+.3),5.012),.022)}
oval(jet,alloy,side*1.63,.55,5.04,.09,.09,.118)
let g=group(cessna,0,.93,-.25)
function skin(t,r){
let u=Math.acos(r),y=.19*t+sin(u)*.12*(1-.55*t)*(1-.33*r)
return V(5.46*side*t,y+.002,.18*t+r*(1.77-.73*t)/2)}
let edges=[]
for(let x of [.15,.42,.6,.71,.94]){
for(let i=0;i<20;i++)edges.push(skin(x,-.91+.09*i),skin(x,-.82+.09*i))}
for(let r of [-.5,.52,.9])edges.push(skin(.12,r),skin(.99,r))
g.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(edges),new T.LineBasicMaterial({color:0x81111a,transparent:true,opacity:.72})))
let rivets=[]
for(let j=0;j<69;j++)for(let r of [.56,-.54])rivets.push(skin(.13+j*.0125,r))
g.add(new T.Points(new T.BufferGeometry().setFromPoints(rivets),new T.PointsMaterial({color:0xe59888,size:.019})))
rod(jet,0x677281,V(side*2,-.15,1.95),V(side*7.47,.15,2.63),.014)
}
rod(cessna,alloy,V(0,1.01,.3),V(0,1.54,.48),.016)
rod(cessna,paint,V(0,.82,.94),V(0,.49,1.48),.027)
rod(cessna,white,V(-.48,.4,1.27),V(.48,.4,1.27),.024)
glass.color.set(0x102e46);glass.specular.set(0x9dbcd2)
function rounded(g,m,x,y,z,w,h,d,r){
let s=new T.Shape(),a=w/2,b=h/2
s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b)
return mesh(g,new T.ExtrudeGeometry(s,{depth:d,bevelSegments:3,bevelSize:2,bevelThickness:2}),m,x,y,z)}
const navTile=document.createElement('canvas');navTile.width=navTile.height=384
let navInk=navTile.getContext('2d'),navPixels=navInk.createImageData(384,384)
for(let y=0;y<384;y++)for(let x=0;x<384;x++){
let h=surfaceY(groundMeshes[0],(x-192)*30,(y-192)*30),i=(y*384+x)*4
navPixels.data.set(h>0?[41+h*.17,86+h*.075,55+h*.05,255]:[9,44,72,255],i)}
navInk.putImageData(navPixels,0,0)
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function ink(str,x,y,size=11,color='#ececdf',align='center'){
ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.font='bold '+size+'px monospace';ctx.fillText(str,x,y)}
function line(x,y,a,b,c,w=1){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()}
function disc(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,PI*2);ctx.fill()}
function tape(n){return String(Math.round(n)).padStart(3,'0')}
function horizonFace(w,h){
ctx.save();ctx.rotate(-bank);ctx.translate(0,pitch*h*1.12)
rect(-w,-h*2,w*2,h*2,'#307cc2');rect(-w,0,w*2,h*2,'#89542d');line(-w,0,w,0,'white',1.7)
for(let i=-6;i<=6;i++)if(i){
let y=i*h*.095,a=i%2?10:24
line(-a,y,a,y,'#f5f5f3',1);if(i%2===0)ink(abs(i)*5,33,y,8)}
ctx.restore()
for(let s of [-1,1]){line(s*9,0,s*36,0,'#0d1014',6);line(s*9,0,s*36,0,'#ffce50',3);line(s*9,0,s*9,6,'#ffce50',3)}
disc(0,0,2.8,'#ffce50')}
function nav(x,y,w,h){
ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();rect(x,y,w,h,'#092a43')
ctx.translate(x+w/2,y+h*.62)
ctx.save();ctx.rotate(-heading)
let k=w/5300;ctx.scale(k,k);ctx.translate(-plane.position.x,-plane.position.z)
ctx.drawImage(navTile,-5760,-5760,11520,11520)
if(mission===5){
 let last=plane.position
 for(let g of [...canyonGates.slice(checkpoint),carrier]){
 let a=g.position
 line(last.x,last.z,a.x,a.z,'#ffda77',37);disc(a.x,a.z,108,'#78ffe0');disc(a.x,a.z,64,'#123743');last=a
 }
 line(seaX,seaZ-150,seaX,seaZ+150,'#fff',78)
}else line(0,-1770,0,-330,'#fff',50);line(0,-330,0,1500,'#eb6df6',16)
ctx.restore()
for(let radius of [h*.29,h*.5]){ctx.beginPath();ctx.arc(0,0,radius,0,2*PI);ctx.strokeStyle='#a7dae675';ctx.stroke()}
line(0,-13,0,10,'white',3);line(-10,0,10,0,'white',2);line(-4,8,4,8,'white',2)
ctx.restore()
rect(x,y,w,19,'#0f1821');ink(mission===5?(finalLeg?'CV 74':'PASS '+(checkpoint+1)):'NAV  •  RWY 36',x+9,y+10,10,'#75ebcb','left')
let dst=mission===5?(finalLeg?carrier:canyonGates[checkpoint]).position:V(0,0,-330)
ink((hypot(plane.position.x-dst.x,plane.position.z-dst.z)/1852).toFixed(2)+' NM',x+w-9,y+10,10,'#e7abea','right')
}
// Cockpit dimensions in millimetres, local origin at eye height between seats.
const cabin=group(scene),trainer=group(cabin),executive=group(cabin)
cabin.scale.setScalar(.001)
let ctx
const trimMat=(color,shine=14,specular=0x353535)=>new T.MeshPhongMaterial({color,shininess:shine,specular})
const charcoal=trimMat(0x22282b),carbon=trimMat(0x111518,10),seal=trimMat(0x080b0e,4,0x161616),metal=trimMat(0x747d80,55,0xb9b9b9),steel=trimMat(0x353d42,35,0x6c7681),cream=trimMat(0xb3a995,14),leather=trimMat(0x292a2b,12),saddle=trimMat(0x766553,7),faceMetal=trimMat(0x50575b,21),nightBlue=trimMat(0x222b35,15)
const redSwitch=trimMat(0xb12318,31),markWhite=trimMat(0xd8d5c9,30)
const ledGreen=new T.MeshBasicMaterial({color:0x80f4b3}),ledAmber=new T.MeshBasicMaterial({color:0xffaf59})
const pinLight=new T.PointLight(0xffb362,0,1.35,1.5)
cabin.add(pinLight);pinLight.position.set(-.15,-.06,-.28).multiplyScalar(1000)
let movingDials=[],movingHands=[],sticks=[],quadrants=[],digitDisplays=[],headLean=0,zoomSeat=false
function surfaceMap(w,h,draw){
let c=document.createElement('canvas');c.width=w;c.height=h;let d=c.getContext('2d')
if(draw)draw(d,w,h)
let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map}
let grain=surfaceMap(512,512,(c,w,h)=>{
let pixels=c.createImageData(w,h);for(let i=0;i<w*h;i++){
let b=192+rand()*63
pixels.data.set([b,b,b,255],4*i)}c.putImageData(pixels,0,0)})
grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(.05,.05)
for(let mat of [leather,faceMetal,saddle,nightBlue]){mat.map=grain;mat.bumpMap=grain;mat.bumpScale=.000075}
function plaque(g,x,y,z,w,h,str,color='#ede7d5',bg=null){
let map=surfaceMap(512,96,(c,W,H)=>{if(bg){c.fillStyle=bg;c.fillRect(0,0,W,H)}
c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.font='bold 73px monospace';c.fillText(str,W/2,51,494)})
let m=mesh(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),x,y,z)
return m}
function front(g,m,x,y,z,r,d,k=32){
let a=cyl(g,m,x,y,z,r,r,d,k);a.rotation.x=PI/2;return a}
function ring(g,m,x,y,z,r,d){return mesh(g,new T.TorusGeometry(r,d,9,52),m,x,y,z)}
function tube(g,m,points,r,segments=20){
let path=new T.CatmullRomCurve3(points.map(p=>V(...p)))
return mesh(g,new T.TubeGeometry(path,segments,r,10,false),m,0,0,0)}
function stud(g,x,y,z,r=2.8){
front(g,metal,x,y,z,r,1.5,9);box(g,seal,x,y,z+1,r*1.45,.92,.6).rotation.z=x*.08+y*.15}
function dialKnob(g,x,y,z,r=9){
front(g,seal,x,y,z+1,r+2,4);front(g,metal,x,y,z+5,r,5,16)
front(g,carbon,x,y,z+14,r*.92,15,16)
ring(g,steel,x,y,z+19,r*.88,.9)
front(g,charcoal,x,y,z+22,r*.78,2)
box(g,markWhite,x,y+r*.46,z+24,r*.21,r*.66,1).rotation.z=-.12}
function labelStrip(g,x,y,z,w,h,str,lit=false){return plaque(g,x,y,z,w,h,str,lit?'#ffc27c':'#e1dfd1','#111619')}
function screenFace(g,x,y,z,w,h,paint,round=false){
let map=surfaceMap(Math.round(w*3),Math.round(h*3));map.generateMipmaps=false;map.minFilter=T.LinearFilter
let pane=mesh(g,round?new T.CircleGeometry(w/2,64):new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z)
function update(){ctx=map.image.getContext('2d');ctx.setTransform(3,0,0,3,0,0);paint(w,h);map.needsUpdate=true}
digitDisplays.push({update,g});return pane}
let glassShine=surfaceMap(256,256,(c,w,h)=>{
let a=c.createLinearGradient(30,0,105,256)
for(let [x,v] of [[0,.22],[.33,.035],[.34,.11],[.49,.045],[.5,0],[1,.018]])a.addColorStop(x,'rgba(181,218,255,'+v+')')
c.fillStyle=a;c.fillRect(0,0,w,h)})
const lens=new T.MeshBasicMaterial({map:glassShine,transparent:true,depthWrite:false})
function analog(g,x,y,z,r,mode){
let f=group(g,x,y,z),m=r/57
f.scale.setScalar(m)
rounded(f,carbon,0,0,0,115,115,5,12)
for(let a of [-1,1])for(let b of [-1,1])stud(f,49*a,49*b,8,3)
front(f,seal,0,0,8,56,6);ring(f,steel,0,0,15,53,2.5);ring(f,carbon,0,0,17,50,3)
ring(f,metal,0,0,15,46.8,.65)
const gps=mode==='HDG',att=mode==='ATT'
let limits={KTS:200,ALT:1000,RPM:4000,VSI:4000,HDG:360,PWR:100},lim=limits[mode]
function face(w,h){
ctx.save();ctx.translate(w/2,h/2)
disc(0,0,48,'#090f13')
if(att){
horizonFace(92,92)
ctx.strokeStyle='#10171a';ctx.lineWidth=8;ctx.beginPath();ctx.arc(0,0,45,0,2*PI);ctx.stroke()
for(let i=-5;i<=5;i++){let a=i*.19635;line(45*sin(a),-45*cos(a),40*sin(a),-40*cos(a),'#fff',1.4)}
}else{
if(gps)ctx.rotate(-heading)
let stops=gps?72:mode==='VSI'||mode==='RPM'?40:50
for(let i=0;i<stops;i++){
let a=i*2*PI/stops,major=i%(gps?6:5)===0
line(44*sin(a),-44*cos(a),(major?37:41)*sin(a),-(major?37:41)*cos(a),'#f6f1df',major?1.65:.7)
if(major){
let v=Math.round(lim*i/stops)
if(gps)v=['N','E','S','W'][v/90]??v/10
if(mode==='VSI')v=(v>2000?v-4000:v)/100
if(mode==='RPM'||mode==='ALT')v/=100
ink(v,31*sin(a),-31*cos(a),8.2,'#faf7e8')}}
if(gps){
ctx.rotate(heading);line(0,-23,0,20,'#f9ad37',2.4);line(-18,0,18,0,'#f9ad37',2.5);line(-7,14,7,14,'#f9ad37',2)
}else{
ink(mode,0,-15,7,'#c2d3c8')
ink(mode==='VSI'?'FT/MIN':mode==='RPM'?'x100':mode==='KTS'?'AIRSPEED':mode==='ALT'?'FEET':'POWER',0,17,5.3,'#cdd2cd')
if(mode==='KTS'||mode==='RPM'){
for(let [a,b,c] of [[.21,.655,'#71c48c'],[.655,.799,'#eba744'],[.8,.83,'#ff4534']]){
ctx.strokeStyle=c;ctx.lineWidth=2.6;ctx.beginPath();ctx.arc(0,0,45,a*PI*2-PI/2,b*PI*2-PI/2);ctx.stroke()}}}}
ctx.restore()}
if(gps||att)screenFace(f,0,0,12.5,94,94,face,true)
else{
let texture=surfaceMap(384,384,c=>{ctx=c;c.scale(4,4);face(96,96)})
mesh(f,new T.CircleGeometry(47,64),new T.MeshBasicMaterial({map:texture}),0,0,12)
let hand=group(f,0,0,15)
box(hand,markWhite,0,14,0,2.4,45,1.25);box(hand,ledAmber,0,35,0,1.6,9,1.28)
front(f,steel,0,0,17,5,3);front(f,seal,0,0,19,3,1)
movingHands.push({hand,mode,lim})
if(mode==='ALT'){let slow=group(f,0,0,14);box(slow,markWhite,0,10,0,4,25,1);movingHands.push({hand:slow,mode,lim:10000})}}
mesh(f,new T.CircleGeometry(47,48),lens,0,0,20)
if(mode==='ALT'||att||gps)dialKnob(f,-38,-42,14,5)}
function monitorUnit(g,x,y,z,w,h,paint){
rounded(g,seal,x,y,z,w+40,h+53,15,8)
rounded(g,steel,x,y,z+11,w+32,h+47,5,7)
rounded(g,carbon,x,y,z+16,w+30,h+45,6,5)
rounded(g,seal,x,y,z+21,w+6,h+6,1,3)
screenFace(g,x,y,z+26,w,h,paint)
mesh(g,new T.PlaneGeometry(w,h),lens,x,y,z+27)
for(let s of [-1,1]){
dialKnob(g,x+s*(w/2+5),y-h/2-11,z+22,7)
stud(g,x+s*(w/2+8),y+h/2+12,z+24)
for(let j=0;j<6;j++)box(g,steel,x+s*(w/2+8),y+h*(j-2.5)/7,z+25,7,h*.086,7)}
for(let j=0;j<8;j++)box(g,charcoal,x+(j-3.5)*w/9,y-h/2-11,z+26,w/11,7,8)
plaque(g,x,y+h/2+11,z+25,80,9,'S T R A I T')}
function movingMap(w,h){
nav(0,0,w,h);rect(0,h-17,w,17,'#101f2b')
ink(Math.round(spd*1.944)+' KT',29,h-8,9,'#a2edce');ink(Math.round(plane.position.y*3.281)+' FT',w-37,h-8,9,'#b6d4fe')}
function primary(w,h){
ctx.save();ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip()
ctx.translate(w/2,h*.45);horizonFace(w,h*.94);ctx.restore()
for(let side of [-1,1]){
let x=side<0?26:w-26,val=Math.round(side<0?spd*1.944:plane.position.y*3.281)
rect(x-23,18,46,h-48,'#06121dcc')
for(let i=-3;i<4;i++)ink(val-i*(side<0?10:100),x,h*.45+i*22,10)
rect(x-25,h*.45-10,50,20,'#020709');ink(val,x,h*.45,14,'#b2fdae')}
rect(0,0,w,17,'#091822');ink('IAS     '+tape((heading*180/PI%360+360)%360)+'°     ALT',w/2,9,10,'#7ff1f3')
rect(0,h-22,w,22,'#0c1c24');ink('V/S '+Math.round(vertical*196.85)+'     '+Math.round(throttle*100)+'% THR',w/2,h-11,11,'#f0f0e9')}
function radialVent(g,x,y,z,r){
front(g,seal,x,y,z,r,8);ring(g,metal,x,y,z+6,r,2.4);ring(g,carbon,x,y,z+8,r-3,2.7)
for(let j=-3;j<=3;j++)box(g,steel,x,y+j*r*.2,z+6,1.57*sqrt(r*r-(j*r*.21)**2),2.4,4).rotation.x=-.42}
function radio(g,x,y,z,w,freq,tag){
rounded(g,carbon,x,y,z,w,49,17,5)
rounded(g,seal,x,y+2,z+16,w-66,34,4,3)
screenFace(g,x,y+2,z+23,w-70,32,(a,b)=>{
rect(0,0,a,b,'#060d10');ink(tag,24,7,7,'#a7c0cb');ink('STBY',a-21,7,7,'#a7c0cb')
ink(freq,a/2,21,13,'#ffb26c')})
for(let side of [-1,1])dialKnob(g,x+side*(w/2-16),y,z+18,10)}
function leverRow(g,x,y,z){
let names=['BATT','ALT','AVN','BCN','NAV','TAXI','LDG','PITOT']
rounded(g,carbon,x,y,z,275,62,10,5)
for(let i=0;i<8;i++){
let a=x+(i-3.5)*32
plaque(g,a,y+19,z+14,29,8,names[i])
box(g,seal,a,y-5,z+15,22,30,9)
box(g,i<2?redSwitch:steel,a,y-5,z+21,18,26,11).rotation.x=-.22
box(g,i===7?ledAmber:ledGreen,a,y-11,z+30,9,2,2)}}
function controlColumn(g,x,y,z,jetMode){
let base=group(g,x,y,z)
front(base,seal,0,0,0,36,33)
for(let i=0;i<6;i++)front(base,carbon,0,0,26+i*9,34-3*i,7)
front(base,metal,0,0,131,14,146)
let pivot=group(base,0,0,205);sticks.push(pivot)
let path=[[-114,85,0],[-118,34,2],[-91,1,5],[-44,-7,8],[0,0,9],[44,-7,8],[91,1,5],[118,34,2],[114,85,0]]
tube(pivot,leather,path,12,44)
for(let side of [-1,1]){
let handle=group(pivot,side*115,64,2);handle.rotation.z=-side*.06
rounded(handle,carbon,0,0,-14,32,73,30,12)
for(let j=-2;j<3;j++)box(handle,steel,0,j*7-9,17,23,1.5,2)
rounded(handle,steel,0,34,-11,37,24,27,6)
box(handle,side<0?redSwitch:seal,0,46,5,18,8,15)
box(handle,seal,0,34,19,24,9,7)
rounded(pivot,steel,side*60,-3,2,57,17,19,4)}
rounded(pivot,jetMode?steel:carbon,0,0,6,106,69,43,17)
rounded(pivot,metal,0,1,48,80,43,4,8)
rounded(pivot,seal,0,1,52,75,38,4,7)
plaque(pivot,0,2,59,59,13,jetMode?'S T R A I T':'N172ST')}
function airframe(g,isJet){
let shell=isJet?nightBlue:cream
// Shell, headliner, window seals, recessed side windows and cowl.
box(g,seal,0,-798,-100,1610,65,2070)
rounded(g,shell,0,428,-595,1590,123,1540,43)
rounded(g,leather,0,351,-634,1510,53,115,24)
for(let s of [-1,1]){
let side=group(g,s*745,0,0);side.rotation.y=-s*PI/2
rounded(side,shell,0,-471,-35,1750,485,49,45)
rounded(side,leather,0,-239,0,1570,54,57,24)
rounded(side,seal,0,-217,0,1550,14,33,6)
rounded(side,carbon,115,-369,0,396,65,82,25)
rounded(side,metal,223,-319,11,134,15,19,6)
rounded(side,shell,286,30,-24,93,711,78,30)
let low=V(s*702,-260,-949),high=V(s*679,365,-556)
rod(g,seal,low,high,47)
rod(g,shell,low.clone().add(V(0,0,15)),high.clone().add(V(0,0,15)),40)
rod(g,leather,low.clone().add(V(-s*36,0,-3)),high.clone().add(V(-s*36,0,-3)),12)
rod(g,metal,low.clone().add(V(-s*26,0,31)),high.clone().add(V(-s*26,0,31)),3)
for(let a of [.17,.23,.76,.82]){
let u=low.clone().lerp(high,a);stud(g,u.x,u.y,u.z+57,4)}
let visor=group(g,s*325,318,-619);visor.rotation.x=-.22
rounded(visor,carbon,0,18,0,489,51,19,15)
box(visor,metal,0,36,19,397,6,4)
for(let a of [-1,1])rounded(visor,steel,a*178,33,12,36,22,18,4)
if(!isJet){
rod(g,markWhite,V(s*734,-385,-320),V(s*3380,275,-325),34)
wing(g,paint,650*s,5360*s,-250,-85,1730,990,190,112).position.y=422}
}
if(isJet){
rod(g,seal,V(0,-225,-1250),V(0,359,-573),39)
rod(g,nightBlue,V(0,-225,-1213),V(0,359,-543),32)
rod(g,metal,V(-348,-172,-1210),V(-50,-141,-1258),6)
rod(g,seal,V(-564,-134,-1214),V(-104,-142,-1265),7)}
let nose=group(g,0,-546,-1750)
oval(nose,isJet?white:paint,0,0,0,632,303,712)
if(!isJet){
rod(nose,seams,V(0,291,-160),V(0,275,-353),3)
for(let s of [-1,1])oval(nose,seams,243*s,239,-329,83,18,140)}
let panel=group(g,0,-172,-777)
panel.rotation.x=-.172
rounded(panel,leather,0,-277,-210,1460,565,191,72)
rounded(panel,isJet?nightBlue:faceMetal,0,-240,-38,1375,471,37,62)
rounded(panel,carbon,0,-359,-6,1322,117,12,21)
// Stitched brow, extending back toward the pilot and tapering into the windshield.
rounded(g,leather,0,-230,-1200,1360,56,483,26).rotation.x=-.118
rounded(g,carbon,0,-166,-770,1386,36,77,17)
tube(g,steel,[[-681,-202,-745],[-584,-164,-701],[0,-160,-689],[584,-164,-701],[681,-202,-745]],3,64)
tube(g,seal,[[-681,-217,-745],[-584,-178,-701],[0,-173,-689],[584,-178,-701],[681,-217,-745]],10,64)
for(let s of [-1,1]){
radialVent(panel,s*594,-135,12,38)
for(let y of [-56,-278,-389])stud(panel,s*622,y,6,4)
for(let i=0;i<4;i++)stud(panel,s*(143+i*130),-292,5)}
if(!isJet){
for(let j=0;j<6;j++)analog(panel,-406+133*(j%3),-97-131*floor(j/3),1,60,['KTS','ATT','ALT','RPM','HDG','VSI'][j])
let stack=group(panel,57,-6,3);stack.rotation.y=-.12
monitorUnit(stack,0,-102,0,197,117,movingMap)
radio(stack,0,-218,0,237,'118.700  121.500','COM 1')
radio(stack,0,-275,0,237,'110.50   112.40','NAV 1')
analog(panel,307,-123,3,57,'PWR')
analog(panel,444,-123,3,57,'RPM')
labelStrip(panel,380,-230,7,179,34,'SKYHAWK  172')
labelStrip(panel,-531,-249,7,90,21,'N172ST')
leverRow(panel,-441,-356,8);radialVent(panel,251,-339,18,31);labelStrip(panel,507,-351,16,119,21,'CABIN AIR')
for(let i=0;i<3;i++){
let x=-75+79*i
front(panel,seal,x,-367,9,26,21);front(panel,metal,x,-367,46,9,79)
let plunger=group(panel,x,-367,83)
front(plunger,[carbon,nightBlue,redSwitch][i],0,0,0,22,38,24)
ring(plunger,steel,0,0,15,21,2)
plaque(plunger,0,0,21,31,13,['THR','PROP','MIX'][i])
if(!i)quadrants.push({plunger})}
let compassMount=group(g,69,-85,-882)
box(compassMount,carbon,0,-48,0,20,52,44)
rounded(compassMount,leather,0,0,-38,140,77,86,22)
screenFace(compassMount,0,0,53,109,41,(w,h)=>{
rect(0,0,w,h,'#080b0b');let hd=heading*180/PI
for(let j=-6;j<=6;j++){
let a=Math.round(hd/10)*10+j*10,x=54+(a-hd)*2.2
line(x,5,x,12,'white');ink(tape((a%360+360)%360).slice(0,2),x,23,13)}
line(54,0,54,40,'#ff6438',1.9)})
}else{
monitorUnit(panel,-344,-159,3,306,203,primary)
monitorUnit(panel,22,-159,4,311,203,movingMap)
monitorUnit(panel,383,-159,3,276,203,primary)
let fc=group(g,-55,-146,-785)
rounded(fc,carbon,0,0,-40,769,78,120,21)
rounded(fc,nightBlue,0,0,78,733,62,20,8)
for(let j=0;j<3;j++){
let x=(j-1)*222
dialKnob(fc,x+74,-1,100,17);dialKnob(fc,x-79,2,100,10)
screenFace(fc,x,6,102,104,28,(w,h)=>{
rect(0,0,w,h,'#051015')
ink(['IAS '+Math.round(spd*1.944),'HDG '+tape((heading*180/PI%360+360)%360),'ALT '+Math.round(plane.position.y*3.281)][j],52,14,15,'#a6ffdb')})
for(let i=-1;i<=1;i++){box(fc,steel,x+i*34,-17,106,28,12,9);box(fc,i===1?ledAmber:ledGreen,x+i*34,-15,111,12,2,2)}}
leverRow(panel,-453,-351,8);leverRow(panel,454,-351,8)
let pedestal=group(g,45,-536,-533)
rounded(pedestal,nightBlue,0,0,-154,271,201,520,38)
for(let s of [-1,1]){
box(pedestal,seal,42*s,104,75,26,14,246)
for(let j=0;j<9;j++)box(pedestal,markWhite,42*s+s*22,107,j*26-28,j%4===0?15:7,1.3,1.6)
let lever=group(pedestal,42*s,83,84)
rod(lever,metal,V(0,0,0),V(0,134,0),9)
rounded(lever,carbon,0,142,-27,72,42,54,12)
labelStrip(lever,0,142,30,26,14,s<0?'1':'2')
quadrants.push({lever})}}
controlColumn(panel,isJet?-344:-273,-328,18,isJet)
controlColumn(panel,402,-328,18,isJet)
}
airframe(trainer,false);airframe(executive,true)
// Batch the fixed trim. Moving controls and all LCDs keep independent transforms.
function batchCabin(root){
let fixed=new Map(),dynamic=new Set([...sticks,...movingHands.map(a=>a.hand),...quadrants.map(a=>a.lever||a.plunger)])
root.updateMatrixWorld(true)
let inv=root.matrixWorld.clone().invert()
function queue(m){
if(dynamic.has(m))return
if(m.isMesh&&!m.material.transparent&&!m.material.isMeshBasicMaterial){
if(!fixed.has(m.material))fixed.set(m.material,[])
fixed.get(m.material).push(m)}
m.children.forEach(queue)}
queue(root)
for(let [material,objs] of fixed){
if(objs.length<4)continue
let gs=objs.map(o=>{
let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));o.removeFromParent();return g})
let joined=new T.BufferGeometry()
for(let a of ['position','normal','uv']){
let n=gs.reduce((k,g)=>k+g.attributes[a].array.length,0),data=new Float32Array(n),p=0
for(let g of gs){data.set(g.attributes[a].array,p);p+=g.attributes[a].array.length}
joined.setAttribute(a,new T.BufferAttribute(data,gs[0].attributes[a].itemSize))}
root.add(new T.Mesh(joined,material))
gs.forEach(g=>g.dispose())}}
batchCabin(trainer);batchCabin(executive)
let prevDeck=-100,previousPlane=null
function cabinCamera(now,dt){
let inside=view===1&&!crash
cabin.visible=inside
document.body.classList.toggle('inside',inside)
let portrait=cam.aspect<1,baseFov=portrait?69:53
let desired=inside?(portrait?72:cam.aspect>1.96?58:62):baseFov
if(inside&&zoomSeat)desired-=14
if(cam.fov!==desired){cam.fov=desired;cam.updateProjectionMatrix()}
navalPit.visible=inside&&chosenPlane===5
if(!inside)return
if(chosenPlane===5){fighterCamera(now);return}
trainer.visible=!fast;executive.visible=fast
cabin.position.copy(plane.position);cabin.quaternion.copy(plane.quaternion)
let hum=playing?sin(t*52)*.0011*throttle:0
headLean=mix(headLean,bank*.046,1-exp(-dt*4))
let turn=clamp(look,-1.37,1.37),nod=clamp(tilt,-.48,.71)
let seat=V((fast?-.332:-.262)+.097*sin(turn)+headLean,.064+hum+.016*sin(t*2.6)*turb*.01-.03*nod,.056-.14*(zoomSeat?1:0)-.051*abs(turn)-.057*nod)
cam.position.copy(seat.applyQuaternion(plane.quaternion)).add(plane.position)
cam.quaternion.copy(plane.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(-.24-nod-(zoomSeat?.284:0),-turn-(portrait?0:.072),-.013*bank,'YXZ')))
pinLight.intensity=.14+.13*(1-U.day.value)
for(let stick of sticks){stick.rotation.z=-bank*.72;stick.position.z=193+pitch*117}
for(let q of quadrants)if(q.lever)q.lever.rotation.x=.57-1.14*throttle;else q.plunger.position.z=130-74*throttle
let values={KTS:spd*1.944,ALT:plane.position.y*3.281,RPM:900+throttle*1850,VSI:clamp(vertical*196.85,-1980,1980),PWR:throttle*100}
for(let a of movingHands)a.hand.rotation.z=-2*PI*values[a.mode]/a.lim
if(now-prevDeck>52||previousPlane!==fast){
for(let d of digitDisplays){let p=d.g;while(p!==trainer&&p!==executive&&p)p=p.parent
if(p?.visible)d.update()}
prevDeck=now;previousPlane=fast}}
