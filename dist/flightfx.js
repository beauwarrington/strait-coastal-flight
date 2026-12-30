// Synthesized mechanical bursts and pressure transients. Schedule on the audio
// clock so the cadence stays constant when rendering a heavy scene.
function installFlightFX(){
 const sounds=new Map()
 let loop=null
 function buffer(id,hz=0){
  if(sounds.has(id))return sounds.get(id)
  let rate=audio.sampleRate,b=audio.createBuffer(1,Math.round(rate*(hz?1:2.1)),rate),samples=b.getChannelData(0)
  let bass=0,body=0,hiss=0
  for(let j=0;j<samples.length;j++){
   let s=j/rate,n=Math.random()*2-1
   bass+=(n-bass)*(1-exp(-420/rate));body+=(n-body)*(1-exp(-2400/rate));hiss+=(n-hiss)*(1-exp(-12000/rate))
   let v=0
   if(hz){
    let cycle=s*hz,phase=cycle%1,p=phase/hz
    let punch=sin(6.283*(phase+.042*sin(12.566*s)))
    let report=exp(-p*134)*(2.25*(body-bass)+.9*(hiss-body)+.54*sin(p*1060))
    v=report*(.82+.16*sin(floor(cycle)*2.27))+punch*(id===6?.76:.34)+.31*sin(phase*12.566)+bass*2.4
   }else{
    for(let onset of [0,.116]){
     let a=s-onset
     if(a>=0)v+=(onset?.71:1)*(1.5*sin(a*6.283*(29+43*exp(-a*21)))*exp(-a*6)+4.6*(hiss-body)*exp(-a*59)+4*body*exp(-a*9))
    }
    v+=bass*6*exp(-s*2.69)
   }
   samples[j]=Math.tanh(v)*Math.min(1,s*1600,(samples.length-j)*1600/rate)
  }
  sounds.set(id,b);return b
 }
 function sound(id,hz=0){
  if(!activeAudio())return
  let src=audio.createBufferSource(),gain=audio.createGain(),filter=audio.createBiquadFilter(),at=audio.currentTime
  src.buffer=buffer(id,hz);src.loop=!!hz
  src.playbackRate.value=hz?.59:1
  if(hz)src.playbackRate.exponentialRampToValueAtTime(1,at+(id===6?.105:.044))
  filter.type='lowpass';filter.frequency.value=view===1?1490:5900
  let level=(hz?id===6?.55:.39:.77)*volume*.01*(view===1?.67:1)
  gain.gain.setValueAtTime(.0001,at);gain.gain.linearRampToValueAtTime(level,at+(hz?.026:.002))
  src.connect(filter).connect(gain).connect(audio.destination)
  if(hz){
   let delay=audio.createDelay(),echo=audio.createGain(),low=audio.createBiquadFilter()
   delay.delayTime.value=.17;echo.gain.value=.21;low.frequency.value=810
   gain.connect(delay).connect(low).connect(echo).connect(audio.destination)
   loop={src,gain,level}
  }
  src.start()
 }
 function spinDown(){
  if(!loop)return
  let {src,gain,level}=loop,now=audio.currentTime
  gain.gain.cancelScheduledValues(now);gain.gain.setTargetAtTime(0,now,.037)
  src.playbackRate.cancelScheduledValues(now);src.playbackRate.setTargetAtTime(.47,now,.07)
  src.stop(now+.2);loop=null
 }
 const mounts={
  5:[52,'Cannon',[[.762,.238,-3.87]]],
  6:[65,'GAU-8',[[-.1,-.21,-6.17]]],
  7:[36,'Wing guns',[-1,1].flatMap(s=>[1.79,1.99,2.19].map(x=>[s*x,-.223,-1.27]))],
  8:[29,'Guns',[[-1.06,-.46,-4.47],[1.06,-.46,-4.47]]],
  9:[48,'Guns',[[-.76,.012,-5.63],[.76,.012,-5.63]]]
 }
 const rotating=group(fleetModels[6],-.1,-.21,-5.61)
 for(let j=0;j<7;j++){
  let a=j*2*PI/7,x=.081*cos(a),y=.081*sin(a)
  front(rotating,hotMetal,x,y,-.19,.032,.73,12)
  front(rotating,black,x,y,-.56,.023,.012,12)
 }
 for(let z of [-.5,-.24,.05])ring(rotating,iron,0,0,z,.114,.022)
 for(let [id,[,,ports]] of Object.entries(mounts))if(+id!==6){
  for(let [x,y,z] of ports){
   front(fleetModels[id],iron,x,y,z+.62,+id===7?.043:.086,1.22,14)
   ring(fleetModels[id],hotMetal,x,y,z,+id===7?.034:.074,.009)
  }
 }
 const flash=new T.Sprite(new T.SpriteMaterial({map:glowMap,blending:T.AdditiveBlending,color:0xffcc74,transparent:true,depthWrite:false}))
 scene.add(flash);flash.visible=false
 const shots=Array.from({length:78},()=>{
  let beam=mesh(scene,new T.CylinderGeometry(.048,.017,1,5),new T.MeshBasicMaterial({color:0xffdf87,fog:false}),0,0,0)
  let puff=new T.Sprite(new T.SpriteMaterial({map:glowMap,transparent:true,depthWrite:false}))
  beam.visible=puff.visible=false;scene.add(puff)
  return {beam,puff,v:V(),point:V(),age:9,hit:9}
 })
 const up=V(0,1,0),forward=V(),temp=V()
 let seq=0,port=0,heat=0,latched=false,pressed=false,next=0,lastTime=0
 const button=document.createElement('button')
 button.id='cannon';button.hidden=true;button.title='Hold Z or press and hold to fire'
 button.style.cssText='touch-action:none;min-height:44px;min-width:106px;border:1px solid #ffb85996;color:#ffda93'
 $('whOps').prepend(button)
 button.onpointerdown=e=>{e.preventDefault();e.stopPropagation();button.setPointerCapture(e.pointerId);pressed=true;readyAudio()}
 button.onlostpointercapture=button.onpointercancel=button.onpointerup=()=>{pressed=false;spinDown()}
 button.oncontextmenu=e=>e.preventDefault()
 const sight=document.createElement('div')
 sight.style.cssText='position:fixed;width:24px;height:24px;border:1px solid #f7edb5ce;border-radius:50%;box-shadow:0 0 2px #171f22;pointer-events:none;transform:translate(-50%,-50%);z-index:4;background:radial-gradient(circle,#ffe6ac 1.5px,transparent 2px)'
 sight.hidden=true;document.body.append(sight)
 function cancel(){
  pressed=false;spinDown();button.hidden=sight.hidden=true;flash.visible=false
 }
 function reset(){
  cancel();heat=next=lastTime=port=0;latched=false
  for(let b of shots){b.age=b.hit=9;b.puff.visible=b.beam.visible=false}
 }
 function shot(ports,lag){
  let b=shots[seq++%shots.length],origin=ports[port++%ports.length]
  flash.position.fromArray(origin).applyQuaternion(plane.quaternion).add(plane.position)
  b.point.copy(flash.position).addScaledVector(forward,-spd*lag)
  b.v.set((Math.random()-.5)*.009,(Math.random()-.5)*.009,-1).normalize().applyQuaternion(plane.quaternion).multiplyScalar(spd+800)
  b.age=0;b.hit=9;b.beam.visible=true;b.puff.visible=false
  b.beam.quaternion.setFromUnitVectors(up,temp.copy(b.v).normalize())
  b.beam.scale.y=chosenPlane===6?18:12
  b.lag=lag
 }
 function animate(dt){
  for(let b of shots){
   if(b.age<1.72){
    let travel=b.lag??dt;b.lag=null
    let steps=Math.max(1,Math.ceil(travel*b.v.length()/12)),step=travel/steps
    for(let j=0;j<steps;j++){
     b.point.addScaledVector(b.v,step);b.v.y-=9.81*step
     let h=height(b.point.x,b.point.z)
     if(b.point.y<=Math.max(0,h)){
      b.hit=0;b.age=9;b.water=h<0;b.point.y=Math.max(0,h)+.21
      b.puff.material.color.setHex(b.water?0xddfaff:0xffb151);b.puff.visible=true;break
     }
    }
    b.age+=travel;b.beam.visible=b.age<1.72;b.beam.position.copy(b.point)
   }
   if(b.hit<.62){
    b.hit+=dt;b.puff.position.copy(b.point);b.puff.position.y+=b.hit*(b.water?10:6)
    if(!b.water&&b.hit>.07)b.puff.material.color.setHex(0xbca991)
    b.puff.scale.set(3+b.hit*10,3+b.hit*(b.water?22:11),1)
    b.puff.material.opacity=clamp(1-b.hit/.62);b.puff.visible=b.hit<.62
   }
  }
 }
 // Turbulent condensation shells with an expanding pressure front after the crossing.
 const uniforms={vapor:U.vapor,time:U.tm,opacity:{value:0},sun:U.sun,day:U.day}
 const mist=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
 vertexShader:`varying vec2 st;varying vec3 world;
 void main(){st=uv;world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
 fragmentShader:`varying vec2 st;varying vec3 world;uniform sampler2D vapor;uniform vec3 sun;uniform float opacity,day,time;
 void main(){
 float a=st.x*6.283185;vec2 uvw=vec2(cos(a),sin(a))*(.11+.086*st.y);
 float n=texture2D(vapor,uvw+vec2(time*.024,st.y*.12+time*.35)).r;
 float fine=texture2D(vapor,uvw*3.1+time*.16).r;
 float edge=smoothstep(.02,.29,st.y+.18*(n-.5))*(1.-smoothstep(.57,.99,st.y+.17*fine));
 float glow=pow(max(0.,dot(sun,normalize(world-cameraPosition))),4.);
 gl_FragColor=vec4(mix(vec3(.67,.81,.91),vec3(1.),n+glow*.4)*(.34+.72*day),opacity*edge*(.22+.78*n+.42*fine));}`})
 let vaporShell=group(plane)
 for(let k=0;k<3;k++){
  let wall=mesh(vaporShell,new T.CylinderGeometry(.4,6,6,80,10,true),mist,0,0,k*.48)
  wall.rotation.x=-PI/2;wall.scale.x=wall.scale.z=1-.105*k
 }
 let wave=mesh(plane,new T.RingGeometry(.76,1,96),new T.MeshBasicMaterial({color:0xe1faff,side:T.DoubleSide,depthWrite:false,transparent:true}),0,0,4)
 let pulse=-5
 vaporShell.visible=wave.visible=false
 function boomFX(){pulse=t;sound('boom')}
 function frame(){
  let dt=clamp(t-lastTime,0,.2);lastTime=t
  let config=mounts[chosenPlane],active=playing&&!atHome&&!finished&&!replaying&&!crash&&!photo
  let age=t-pulse,m=sonic?mach():0
  let power=exp(-(((m-1)/.055)**2))
  if(age>=0&&age<1.6)power=Math.max(power,exp(-age*1.91))
  vaporShell.visible=sonic&&!atHome&&!crash&&power>.013
  vaporShell.position.z=1.63+(m-1)*3
  vaporShell.scale.setScalar((chosenPlane===9?1.18:1)*(.61+.53*power))
  uniforms.opacity.value=power*(.36+.17*U.cloud.value)
  wave.visible=sonic&&!atHome&&age>=0&&age<.51&&!crash
  if(wave.visible){wave.scale.setScalar(3.8+age*33);wave.position.z=2.4+age*18;wave.material.opacity=.14*clamp(1-age/.51)}
  if(!active||!config){cancel();return}
  forward.set(0,0,-1).applyQuaternion(plane.quaternion)
  const [hz,label,ports]=config
  let firing=(pressed||keys.KeyZ)&&!onRoll&&!landed&&!latched
  heat=clamp(heat+dt*(firing?.19:-.255))
  if(heat>=1){firing=false;latched=true}
  if(heat<.27)latched=false
  button.hidden=onRoll||landed
  let txt=latched?'COOLING':label+' · Z'
  if(button.textContent!==txt)button.textContent=txt
  button.style.background='linear-gradient(90deg,#ad451c '+Math.round(heat*100)+'%,#122432d9 0%)'
  if(firing){
   if(!loop&&activeAudio())sound(chosenPlane,hz)
   if(!activeAudio())spinDown()
   if(chosenPlane===6)rotating.rotation.z+=dt*58
   next=Math.max(next,t-dt)
   while(next<=t){shot(ports,t-next);next+=1/Math.min(30,hz)}
   flash.visible=view!==1;flash.scale.setScalar((chosenPlane===6?2.42:1.48)*(.82+.31*sin(t*143)))
   cam.rotateX((chosenPlane===6?.0038:.0018)*sin(t*141));cam.updateMatrixWorld()
  }else{spinDown();next=t;flash.visible=false}
  let aim=temp.copy(plane.position).addScaledVector(forward,660).project(cam)
  sight.hidden=button.hidden||aim.z>1||abs(aim.x)>.98||abs(aim.y)>.98
  if(!sight.hidden){sight.style.left=(aim.x+1)*50+'%';sight.style.top=(1-aim.y)*50+'%'}
  animate(dt)
 }
 return {frame,boomFX,cancel,reset(){reset();pulse=-5;crossedMach=false;wave.visible=vaporShell.visible=false}}
}
