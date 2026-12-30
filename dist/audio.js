// Seamless stereo engine, slipstream and weather beds, synthesized at startup.
function soundscape(ctx){
const mixBus=ctx.createGain(),master=ctx.createGain(),filter=ctx.createBiquadFilter(),limit=ctx.createDynamicsCompressor()
master.gain.value=0;filter.type='lowpass';filter.frequency.value=2400;filter.Q.value=.32
limit.threshold.value=-19;limit.knee.value=10;limit.ratio.value=4;limit.attack.value=.012;limit.release.value=.33
mixBus.connect(filter).connect(limit).connect(master).connect(ctx.destination)
function layer(kind,cut,high,response=.29){
let src=ctx.createBufferSource(),volume=ctx.createGain(),lo=ctx.createBiquadFilter(),hi=ctx.createBiquadFilter()
let buf=ctx.createBuffer(2,24000*8,24000)
for(let channel=0;channel<2;channel++){
let a=buf.getChannelData(channel)
for(let i=0;i<a.length;i++){
let t=i/24000,phase=t*PI/4,noise=Math.random()*2-1
if(kind==='compressor'){
 let p=phase*(864+channel*6)+.22*sin(phase*15)+.16*sin(phase*7)
 a[i]=.072*sin(p)+.049*sin(2*p)+.021*sin(7*p+.55*sin(phase*11))+.38*noise
}else if(kind==='plume'){
 let pulse=.68+.18*sin(phase*103)+.076*sin(phase*71+sin(phase*5))+.09*sin(phase*157)
 a[i]=Math.tanh(1.7*noise)*pulse+.045*sin(phase*(427+channel*2)+1.82*sin(phase*31))
}else if(kind==='piston'){
let p=phase*304+.65*sin(phase*3)+.24*sin(phase*11)+.048*sin(phase*39)+channel*.061
let pulse=.6+.36*cos(2*p)+.04*cos(4*p)
a[i]=.18*sin(p)+.26*sin(2*p)+.115*sin(4*p+.38)+.044*sin(6*p)+.029*sin(9*p)+noise*pulse*.95
}else if(kind==='fan'){
let p=phase*1056+.46*sin(phase*7)+.1*channel
a[i]=noise*(.79+.1*sin(p))+.044*sin(p)+.029*sin(2.009469697*p)+.012*sin(4*p)
}else a[i]=noise
}
if(kind==='rain')for(let j=0;j<1280;j++){
let onset=floor(Math.random()*a.length),l=.22+Math.random()*.64
for(let k=0;k<310;k++)a[(onset+k)%a.length]+=l*(Math.random()-.5)*exp(-k/61)}
}
src.buffer=buf;src.loop=true;volume.gain.value=0
lo.type='lowpass';lo.frequency.value=cut;lo.Q.value=.43;hi.type='highpass';hi.frequency.value=high;hi.Q.value=.38
src.connect(hi).connect(lo).connect(volume).connect(mixBus);src.start()
return (v,rate=1,hz=cut)=>{smooth(volume.gain,v,response);smooth(src.playbackRate,rate,response*1.5);smooth(lo.frequency,hz,response*1.25)}
}
function smooth(param,value,tau){param.setTargetAtTime(value,ctx.currentTime,tau)}
let prop=layer('piston',690,36),fan=layer('fan',1570,63),windBed=layer('wind',520,85),rumble=layer('wind',180,30),rainBed=layer('rain',4150,740),surf=layer('surf',930,210)
let thunder=layer('wind',195,24),buffet=layer('wind',320,51),reheat=layer('fan',970,42),servo=layer('fan',860,420)
// Close-miked oxygen mask, pressure valve, tire rumble and winding arrestor.
let mask=layer('wind',1670,510,.042),chest=layer('wind',510,95,.063)
let cable=layer('fan',1850,145,.021),tires=layer('wind',430,35,.032)
let core=layer('compressor',1850,83,.14),jetBlast=layer('plume',530,27,.086),crackle=layer('plume',2090,350,.064)
let running=layer('wind',610,71,.043),hydraulics=layer('compressor',794,145,.048)
let spool=0,lit=false
let breathPhase=0,strain=0,lastAudio=ctx.currentTime
return function(){
let s=ctx.currentTime,v=clamp(.61*abs(spd)/ratedSpeed(chosenPlane,plane.position.y)+.39*(1-exp(-abs(spd)/147))),power=thrust,inside=view===1,intensity=turb*.01,drift=sin(s*1.4)*.018+sin(s*.63)*.028
let dt=clamp(s-lastAudio,0,.15);lastAudio=s
let military=chosenPlane===5,ab=military?clamp((power-.8)*5):0
spool=mix(spool,power,1-exp(-dt*(power>spool?2.7:1.4)))
if(ab>.29&&!lit&&playing){
 tone(128,37,.54,.18);tone(63,31,.74,.17,.056);lit=true
}
if(ab<.06)lit=false
let cabinMix=inside?.55:1
core(military?.18+.18*spool:0,.71+1.75*spool+.011*sin(s*3),810+spool*1740)
jetBlast(military?cabinMix*(.21+.88*power+ab*.85):0,.71+.52*spool+.018*sin(s*4),210+440*power+253*ab)
crackle(ab*cabinMix*(.56+.09*sin(s*19)+.064*sin(s*7)),1.72+ab*.57,1810+940*ab)
let wheels=(onRoll||landed)&&bounceHeight<.03?clamp(spd/42):0
running(wheels*(waterStart||splashdown?.62:belly?.91:.34+.07*sin(plane.position.z*.8)),.55+wheels,belly?2310:waterStart?1430:380+430*wheels)
hydraulics(gearPos>0&&gearPos<1?.35:0,1.5+.38*gearPos,1090)
let stress=chosenPlane===5&&playing?clamp((loadG-1.62)/1.65):0
strain=mix(strain,stress,1-exp(-dt*(stress>strain?5:.66)))
if(t<.03||chosenPlane!==5)strain=0
breathPhase=strain<.025?0:(breathPhase+dt*(.29+.36*strain+drift))%1
let inhale=sin(PI*clamp(breathPhase/.31))**2,exhale=sin(PI*clamp((breathPhase-.38)/.61))**2
let pressure=strain*(inside?1:.14)*(.94+.06*sin(38*s))
mask(pressure*(1.53*inhale+.72*exhale),.86+.32*inhale,1270+1250*inhale)
chest(pressure*(.36*inhale+1.14*exhale),.79+.22*exhale,430+290*exhale)
let roll=mission===5&&contactAge>=0?clamp(spd/74):0
cable(caught?(.6+.38*exp(-trapAge*4))*roll:0,.67+2.65*roll,550+1560*roll)
tires(roll*(.46+.1*sin(s*47)+.9*exp(-contactAge*9)),.62+roll,240+385*roll)
let proximity=exp(-Math.max(0,plane.position.y)/86)
let speaking=ctx.currentTime<voiceUntil
smooth(master.gain,playing&&!muted?volume*.0085*(speaking?.19:1):0,speaking?.026:.32)
smooth(filter.frequency,inside?(chosenPlane===5?2080:1050):view===2?2050:3650,.3)
prop(fast||chosenPlane===12||cold?0:failedEngine?.013:.19+.105*power,(chosenPlane===8?.28:chosenPlane===7?.77:.6)+.53*power+.085*v+drift*.14+.32*(engineGain()-1),450+power*470)
fan(military||cold?0:fast?(failedEngine?.16:.26)+.29*power:0,.6+.59*power+drift*.13+.31*(engineGain()-1),830+power*1350)
windBed((.085+.22*v+.141*flowLevel+.09*abs(bank)+abs(windNow)*.003)*(1+drift*3),.9+v*.3,350+v*610)
rumble(.086+.16*v+.113*Math.max(0,shove)+.067*power*power+.26*intensity*(.6+.4*sin(s*3.4))+.12*stallAmount(),.78+drift)
rainBed(weather===4?.28:weather===3?.13+drift*.34:0,1.05+.035*sin(s*.8))
thunder(weather===4?rumbling*1.65:0,.68+drift*3,145+520*rumbling)
buffet(.13*abs(slip)*6+.09*abs(aileron)+(stalled?.41:0)+(landed?.32*clamp(spd/30):0)+(weather===4?.16*abs(sin(s*2.2)):0),.7+v*.32)
reheat(sonic&&!military?.34*clamp((power-.83)*6):0,1.12+.35*v,900+650*v)
servo(abs(flaps-10*flapStep)>.15?.11:0,.87)
surf(proximity*(.14+.046*sin(s*1.2)),.84+drift)
}
}
function stallAmount(){return clamp(1-spd/(fast?54:25))}
