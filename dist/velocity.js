let heliCruise=0
// Free-flight performance schedule. Physics uses metres, m/s and seconds.
// Columns: low-level KTAS, rated KTAS (negative = Mach), rated altitude m,
// installed acceleration m/s², takeoff acceleration m/s², cockpit reference.
// These are game approximations, not flight manual limits.
const envelope=[
 [119,124,2400, 3.1,3.3,'124 kt cruise'],      // Textron Skyhawk
 [315,416,9600, 5.7,5.1,'416 kt cruise'],      // Citation CJ3
 [560,-2,16000, 7.4,5.65,'Mach 2 cruise'],     // BA Concorde
 [110,110,1000, 3.2,3.4,'110 kt cruise'],      // DHC-2 on floats
 [156,160,1300, 5.7,5.8,'160 kt max'],         // Pitts S-2C
 [770,-1.8,11000,15.3,12.7,'Mach 1.8 max'],   // USN F/A-18E
 [365,365,1500, 6.9,5.9,'365 kt max'],         // USAF A-10 420 mph
 [316,380,7600, 5.6,5.3,'380 kt max'],         // USAF Museum P-51D 437 mph
 [170,170,0, 4.1,0,'170 kt max'],              // Boeing CH-47F
 [575,-3.2,18288,11.8,8.6,'Mach 3.2 cruise'], // NASA SR-71
 [180,185,1800, 4,4.2,'185 kt cruise'],        // CL-415
 [340,-.855,10668, 4,4.25,'Mach 0.855 cruise'],// Boeing 747-8I
 [151,151,0,0,0,'151 kt dive limit'],          // ASK 21, smooth air
 [110,113,1500,4.3,5.3,'113 kt cruise']        // Carbon Cub
]
const knot=1852/3600
function ratedSpeed(i,h){
 const [low,high,alt]=envelope[i]
 const sound=Math.sqrt(401.87*Math.max(216.65,288.15-.0065*h))
 const fraction=clamp(h/Math.max(alt,1))
 let end=high<0?-high*sound:high*knot
 return mix(low*knot,end,fraction*fraction*(3-2*fraction))
}
function speedModel(){return mission===0||mission===17||mission===7||mission===16||mission===9}
// Level-flight equilibrium is set by thrust and drag, not a HUD multiplier.
// Boost comes on progressively through the last part of the throttle travel.
function excessPower(flap,loss,turnDrag=.13*Math.max(0,loadG*loadG-1),wave=0){
 let i=chosenPlane,h=plane.position.y,limit=ratedSpeed(i,h),r=spd/limit
 let power=thrust*powerFactor()
 if(sonic)power*=.65+.35*clamp((thrust-.79)/.21)
 let capacity=envelope[i][3],jet=fast
 let induced=clamp((vFinal[i]/Math.max(10,spd))**2-.4,0,2)
 let drag=.14+.86*r*r+.071*induced
 let ram=sonic?1-.16*exp(-(((mach()-1)/.115)**2)):1
 let aero=capacity*(power-drag)*ram*(power>drag?engineGain():1)*(jet?1:clamp(1.36-.36*r,.7,1.36))
 let dirty=(flap*flap*2.9+slip*slip*14+loss*4.5)*(.46+1.62*r*r)
 if(retractable())dirty+=gearPos*(.24+2.67*r*r)
 if(i===10)dirty+=.28*tank
 // Keep the established low-energy glide and flare speeds reachable.
 return aero/weightFactor(i)-dirty-podDrag()*r*r-turnDrag-wave-.14*abs(aileron)-.19*abs(rudder)-9.81*sin(gamma)
}
function advanceSpeed(dt,net){
 const max=ratedSpeed(chosenPlane,plane.position.y)
 // Leave room for a downhill overspeed. Decelerate rather than snap on descent.
 let cap=max*(sonic?1.025:1.095)
 return clamp(spd+dt*net,9,Math.max(cap,spd-dt*10))
}
function setupSpeed(){
 resetRush()
 if(mission||onRoll||$('startAt').value==='final')return
 let start=$('startAt').value,i=chosenPlane,p=plane.position
 const pass=start==='pass',rated=start==='rated'
 if(pass||rated){
  p.set(0,pass?51:Math.max(envelope[i][2],i===8?610:1450),pass?530:3400)
  bank=heading=look=pitch=gamma=0
  gearCmd=false;gearPos=0
  throttle=thrust=i===8?.5:i===12?0:1
  let limit=ratedSpeed(i,p.y)
  spd=i===12?(pass?47:36):rated?limit*.993:sonic?Math.min(318,limit*.978):limit*.957
  // Start an already supersonic cruise without generating a false sonic boom.
  crossedMach=sonic&&mach()>=1
  if(pass){wind=windNow=0;turb=Math.min(6,turb);environment()}
 }else if(i!==8&&i!==12){
  if(start==='coast'&&sonic){p.set(0,640,2400);heading=0}
  if(start==='coast'||start==='high'||start==='isles'||start==='ridge'){
   let target=ratedSpeed(i,p.y)
   spd=sonic?Math.min(305,.955*target):.831*target
   throttle=thrust=sonic?1:.74
  }
 }
 previousSpeed=spd
 if(i===8)heliCruise=spd
 trimSpawn()
 if(!dynamicFlight()&&!sonic&&i!==8&&i!==12){
  let trimSpeed=specs[i-6]?.[3]||(fast?119:54)
  let pressure=exp(-Math.max(p.y,0)/9600)*(spd/trimSpeed)**2
  pitch=clamp((1/Math.max(.18,pressure)-1)/(fast?14.5:15.7),-.055,.16)
 }
}

// Smoothed optical flow, scaled by both true speed and scenery proximity.
// The full-resolution copy keeps the same antialiasing and colour space as
// the main game. One short exposure, no history buffer or ghost aircraft.
const reducedRush=window.matchMedia('(prefers-reduced-motion: reduce)')
let rushLevel=0,flowLevel=0,shove=0,previousSpeed=0
function resetRush(){rushLevel=flowLevel=shove=0;previousSpeed=spd}
function speedCamera(dt){
 if(atHome||crash||photo||replaying||!playing||reducedRush.matches){
  resetRush();return
 }
 let p=plane.position,v=abs(spd),agl=Math.max(0,p.y-Math.max(0,height(p.x,p.z)))
 let heightWeight=1/(1+agl/142)
 let fastAir=1-exp(-v/205)
 let nearAir=heightWeight*(1-exp(-v/68))
 let power=clamp((thrust-.68)/.32)
 let ramp=clamp((v-12)/49)
 let accel=clamp((spd-previousSpeed)/Math.max(dt,.001)/8,-.6,1);previousSpeed=spd
 shove=spring(shove,accel,5,dt)
 rushLevel=spring(rushLevel,clamp((fastAir*.79+nearAir*.44+.14*power)*ramp),3.6,dt)
 flowLevel=spring(flowLevel,clamp((nearAir*.87+fastAir*.29+.12*Math.max(0,shove))*ramp),5,dt)
 if(drag||abs(look)>.09||zoomSeat&&view===1)return
 let inside=view===1
 let widen=(inside?3.2:12.6)*rushLevel+(inside?.65:2.15)*shove
 cam.fov+=widen;cam.updateProjectionMatrix()
 // Fine airframe tremor under thrust, in screen space.
 let shake=(.00043*rushLevel+.0008*Math.max(0,shove)+.00085*power*flowLevel)*(inside?.47:1)
 cam.rotateX(shake*(sin(36.7*t)+.41*sin(61*t)))
 cam.rotateZ(shake*.58*sin(29*t))
}
const exposeMotion=(()=>{
 let tex
 const origin=new T.Vector2(),axis3=V(),post=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const uniforms={imageMap:{value:null},axis:{value:new T.Vector2()},amount:{value:0},cockpitMask:{value:0}}
 let pass=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms,depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 st;
  void main(){st=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 st;uniform vec2 axis;uniform float amount,cockpitMask;uniform sampler2D imageMap;
  void main(){
   vec2 ray=st-axis;
   vec2 edge=abs(st-.5);
   float shutter=smoothstep(.265,.57,length(edge*vec2(1.,1.08)));
   shutter*=mix(1.,.24,smoothstep(.52,.92,st.y));
   shutter*=mix(1.,smoothstep(.42,.59,st.y),cockpitMask);
   vec4 src=texture2D(imageMap,st);
   if(shutter<.025){gl_FragColor=src;return;}
   vec2 sweep=ray*amount*shutter;
   vec3 sum=src.rgb*.30;
   sum+=.225*(texture2D(imageMap,st-sweep*.47).rgb+texture2D(imageMap,st+sweep*.47).rgb);
   sum+=.125*(texture2D(imageMap,st-sweep).rgb+texture2D(imageMap,st+sweep).rgb);
   gl_FragColor=vec4(sum,1.);
  }`
 }))
 pass.frustumCulled=false;post.add(pass)
 return ()=>{
  if(zoomSeat&&view===1||flowLevel<.105||selectedQuality==='lite'||quality<.51||drag||abs(look)>.1||abs(tilt)>.22||t<.1)return
  if(!tex||tex.image.width!==screenSize.x||tex.image.height!==screenSize.y){
   if(tex)tex.dispose()
   tex=new T.FramebufferTexture(screenSize.x,screenSize.y)
   tex.minFilter=tex.magFilter=T.LinearFilter
   uniforms.imageMap.value=tex
  }
  axis3.set(sin(heading-slip)*cos(gamma),sin(gamma),-cos(heading-slip)*cos(gamma))
  axis3.multiplyScalar(500).add(cam.position).project(cam)
  uniforms.axis.value.set(clamp(.5+.5*axis3.x,.27,.73),clamp(.5+.5*axis3.y,.26,.76))
  uniforms.amount.value=.012*flowLevel
  uniforms.cockpitMask.value=+(view===1)
  renderer.copyFramebufferToTexture(origin,tex)
  renderer.render(post,lens)
 }
})()
