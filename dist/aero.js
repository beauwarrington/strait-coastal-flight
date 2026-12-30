// Tuned game airframes, SI units. Mass at full fuel, wing area, span,
// zero-angle Cl, lift slope per radian, break angle, fuel mass fraction,
// power response, span efficiency. Model dimensions are independent of art scale.
const aeroData=[
 [1110,16.2,11,.32,5.41,15.8,.13,1.16,.79],
 [6100,27,16,.24,5.1,15,.25,.87,.82],
 [147000,358,25.6,.11,3.08,23,.39,.84,.66],
 [2040,23.3,14.6,.41,5.15,16,.14,.91,.77],
 [755,12.1,6.1,.17,4.68,17.2,.11,1.21,.64],
 [16900,46.5,13.6,.12,4.24,23,.25,1.29,.76],
 [15000,47,17.5,.34,5.53,17,.21,1.04,.82],
 [4280,21.8,11.3,.24,5.22,16.3,.17,1.13,.8],
 [17100,510,18.3,0,0,0,.17,.82,.75],
 [56800,167,16.9,.08,3.68,21,.43,.77,.67],
 [16600,100,28.6,.42,5.42,17,.17,.95,.83],
 [286000,554,68.4,.36,5.42,15.5,.29,.68,.84],
 [550,17.95,17,.42,5.72,16,.01,1,.91],
 [720,16.5,10.4,.43,5.21,17.5,.14,1.17,.8]
]
let separation=0,flexLoad=1,compression=0,bladePhase=0
function resetAero(){separation=0;flexLoad=1;compression=0}
function airRatio(h){return h<=11000?Math.pow(1-.0000225577*Math.max(0,h),4.25588):.2971*exp(-(h-11000)/6341)}
function weightFactor(i){
 let pack=armedPlane(i)?equipment(i).pack:0
 return 1-aeroData[i][6]*(1-clamp(fuel/100))+(i===10?tank*.34:0)+(pack===1?.017:pack===2?.033:0)
}
function airfoil(i,h,speed,f,ground){
 let [mass,area,span,zero,slope,angle,,,eff]=aeroData[i]
 let m=mach(),compress=clamp((m-.62)*2.6)
 let loading=mass*9.81*weightFactor(i)/area
 let dyn=Math.max(1,.6125*airRatio(h)*speed*speed)
 let liftPerCl=dyn/loading
 slope*=1+.12*compress-.34*clamp((m-1)*1.35)
 zero=zero*(1-compress*.65)+f*(fast?.74:.55)
 let critical=angle*rad-.032*f
 let k=area/(PI*eff*span*span)
 let effect=1+.072*ground
 let neutral=clamp((1/(liftPerCl*effect)-zero)/slope,-.105,critical-.008)
 return {critical,neutral,zero,slope,liftPerCl,k,effect}
}
function aeroForces(dt,alpha,f,agl){
 const i=chosenPlane,ground=clamp(1-agl/(aeroData[i][2]*.66))**2
 const a=airfoil(i,plane.position.y,spd,f,ground)
 const limit=alpha>0?a.critical:a.critical*.81
 const loss=clamp((abs(alpha)-limit+.01)/.087)
 separation=spring(separation,loss,loss>separation?8:3.9,dt)
 const cl=(a.zero+a.slope*clamp(alpha,-limit,limit))*(1-.73*separation)
 const lift=cl*a.liftPerCl*a.effect
 // Subtract the level-flight induced component already in the calibrated
 // clean-speed curve. Lift-induced drag falls near the runway.
 const induced=9.81*a.k/Math.max(.4,a.liftPerCl)
 const turnDrag=induced*(loadG*loadG*(1-.49*ground)-1)
 const m=mach()
 const wave=sonic?exp(-(((m-1.035)/.098)**2))*(i===5?1.24:.78):0
 return {lift,critical:a.critical,neutral:a.neutral,loss:separation,turnDrag,wave}
}
function trimSpawn(){
 if(onRoll||mission||$('startAt').value==='final'||[8,12].includes(chosenPlane)||!dynamicFlight())return
 pitch=airfoil(chosenPlane,plane.position.y,spd,0,0).neutral+gamma
}
// Tandem rotors. The collective controls lift with a small governor lag.
// Translational lift develops as the rotor clears its own downwash.
function tandemDynamics(dt,turn,input){
 const p=plane.position,h=Math.max(0,p.y-height(p.x,p.z)-clearance())
 const translation=clamp((abs(spd)-5)/15),cushion=clamp(1-h/9)**2
 const power=powerFactor(),command=throttle*power
 thrust=spring(thrust,command,command>thrust?2.1:3.7,dt)
 if(abs(input)>.04)heliCruise=0
 const target=input<0?-input*ratedSpeed(8,p.y):input>0?-input*18:heliCruise
 pitch=spring(pitch,.266*input,2.76,dt)
 bank=spring(bank,.35*turn,3.2,dt)
 yawRate=spring(yawRate,turn*(.76-.34*translation),3.25,dt)
 heading+=dt*yawRate
 const force=clamp((target-spd)*(.25+.17*translation),-8.2,5.45)
 spd+=force*dt
 const hover=.5*Math.sqrt(weightFactor(8))+.045*(1-airRatio(p.y))
 const lift=(thrust-hover)*29+translation*(.81-.68*clamp(abs(spd)/62))+.87*cushion
 const descent=clamp((-vertical-4)/4)*(1-translation)*clamp(h/12)
 const climb=lift-1.34*descent-7.8*(1-cos(bank)*cos(pitch))
 let before=vertical
 vertical=spring(vertical,climb,1.72,dt)
 loadG=1+(vertical-before)/(9.81*dt)
 aoa=pitch/rad
}
// Glider sink polar. The low-speed term accounts for induced drag under
// load, while parasite power and the cost of flying fast vary with V cubed.
function sailDynamics(dt,d,turn,input){
 const elapsed=t-climbTime
 if(!mission&&climbTime>=0&&elapsed<16&&input>-.2){
  const angle=.395*clamp(elapsed/2.5)*clamp((16-elapsed)/2)
  spd=spring(spd,33,1.55,dt);gamma=angle;pitch=angle+.048;aoa=.048/rad
  vertical=spd*sin(angle);loadG=1+.46*clamp(1-elapsed/2);thrust=0
  return
 }
 if(climbTime>=0){climbTime=-20;message('Winch released · Glide')}
 const pack=equipment(12).pack
 aileron=spring(aileron,turn,5,dt);elevator=spring(elevator,input,5,dt)
 bank=spring(bank,.91*aileron,pack===2?3.416:2.8,dt)
 loadG=1/cos(bank)
 const air=Math.max(.2,airRatio(plane.position.y))
 const stall=17.2*sqrt(loadG/air)
 let mush=clamp((stall+1-spd)/4)
 pitch=spring(pitch,.238*elevator-.26*mush,2,dt)
 spd=clamp(spd+dt*(-9.81*sin(pitch)+.55*(1-(spd/32)**2)),13,151*knot);thrust=0
 heading+=dt*9.81*Math.tan(bank)/spd
 const v=spd*sqrt(air)/27
 const sink=(.71*loadG*loadG/v+.29*v*v*v)*(pack===1?.82:1)/sqrt(air)
 const core=clamp(1-d/400)
 const lift=14*core*core*(3-2*core)+1.2*core*sin(t*.81)
 vertical=lift-sink-6*mush+sin(pitch)*spd
 gamma=Math.atan2(vertical-lift,spd);aoa=(pitch-gamma)/rad
 stalled=mush>.45
}
