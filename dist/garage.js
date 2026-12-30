// Career workshop. Each plane has its own finish, equipment and purchase record.
let garageOpen=false,bayView=0
const bayAngles=[V(-.8,.205,-.55),V(-1,.065,-.08),V(-.45,.34,.88),V(-.24,.85,-.57)]
const armedPlane=i=>i>=5&&i<=9
const fleetColors=[...skins,0x353a43,0x70b5dd]
const fleetPaints=[...skinNames,'Graphite','Glacier']
const paintStyles=['Solid','Racing','Horizon','Alpine']
const powerPacks=[
 ['Stock',0,'Standard thrust and fuel burn'],
 ['Touring',90,'18% less fuel burn · 4% less acceleration'],
 ['Sport',160,'18% more acceleration · 12% more fuel burn']
]
const glidePacks=[['Stock',0,'Standard sailplane'],['Endurance',90,'18% lower sink rate'],['Sport',160,'22% faster roll response']]
const weaponPacks=[
 ['Guns',0,'Standard guns · Hold Z to fire'],
 ['Rocket pods',120,'12 rockets · Light impact · X to fire'],
 ['Heavy',200,'4 heavy rockets · Wide blast · X to fire']
]
const garageData=pilot.garage||(pilot.garage={})
const liveryParams=[]
function equipment(i){
 if(!garageData[i])garageData[i]={style:0,accent:5,pack:0,bought:[0]}
 return garageData[i]
}
function engineGain(){
 if(armedPlane(chosenPlane)||chosenPlane===12)return 1
 return [1,.96,1.18][equipment(chosenPlane).pack]
}
function fuelUse(){return armedPlane(chosenPlane)?1:[1,.82,1.12][equipment(chosenPlane).pack]}
function podDrag(){return armedPlane(chosenPlane)?[0,.1,.16][equipment(chosenPlane).pack]:0}
function applyLivery(i){
 const config=equipment(i)
 const params=liveryParams[i]??={pattern:{value:0},accent:{value:new T.Color()},bodyFromWorld:{value:new T.Matrix4()}}
 params.pattern.value=config.style
 params.accent.value.setHex(fleetColors[config.accent])
 for(let [material,original] of paintable[i]){
  material.color.copy(original)
  if(pilot.paint[i])material.color.setHex(fleetColors[pilot.paint[i]])
  if(material.userData.workshop)continue
  material.userData.workshop=true
  const coat=material.onBeforeCompile,cache=material.customProgramCacheKey()
  material.customProgramCacheKey=()=>cache+'-workshop-1'
  material.onBeforeCompile=program=>{
   coat.call(material,program)
   Object.assign(program.uniforms,params)
   program.vertexShader='uniform mat4 bodyFromWorld; varying vec3 airframePos;\n'+program.vertexShader.replace('#include <project_vertex>',`
    airframePos=(bodyFromWorld*modelMatrix*vec4(transformed,1.)).xyz;
    #include <project_vertex>`)
   program.fragmentShader='varying vec3 airframePos;uniform float pattern;uniform vec3 accent;\n'+program.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 bodyP=airframePos;
    float sweep=bodyP.y-.038*bodyP.z-.058*max(0.,bodyP.z-1.);
    float stripe=0.;
    if(pattern>.5&&pattern<1.5){
     float bands=abs(abs(bodyP.x)-.158);
     stripe=max(1.-smoothstep(.071,.084,bands),1.-smoothstep(.096,.113,abs(sweep+.09)));
     stripe=max(stripe,1.-smoothstep(.021,.032,abs(sweep+.276)));
    }else if(pattern>1.5&&pattern<2.5){
     float crest=bodyP.y-.14*sin(.821*bodyP.z)-.058*bodyP.z;
     stripe=max(1.-smoothstep(-.088,-.062,crest),1.-smoothstep(.025,.036,abs(crest-.054)));
     if(abs(bodyP.x)>2.)stripe=smoothstep(.0,.045,cos(bodyP.z*3.+abs(bodyP.x)*1.7)-.31);
    }else if(pattern>2.5){
     float panel=abs(fract(bodyP.z*.29+.21*abs(bodyP.x))-.5);
     stripe=smoothstep(.0,.021,panel*1.3-bodyP.y-.242);
     stripe=max(stripe,smoothstep(.56,.58,bodyP.y+.19*abs(bodyP.x)));
    }
    diffuseColor.rgb=mix(diffuseColor.rgb,accent,stripe);`)
  }
 }
 menuRendered=false
}
function garagePanel(i){
 const cfg=equipment(i),m=armedPlane(i),packs=m?weaponPacks:i===12?glidePacks:powerPacks
 let card=$('career'),preview=cfg.pack
 const cols=(part,label,from)=>'<div class="gLabel">'+label+' <span id="name'+part+'"></span></div><div class="gPaint">'+fleetPaints.map((name,j)=>j<from?'':'<button type="button" title="'+name+'" aria-label="'+label+' '+name+'" data-'+part+'="'+j+'" style="--sw:'+(j?'#'+fleetColors[j].toString(16).padStart(6,'0'):'linear-gradient(135deg,#ecefe9 50%,#b32e29 50%)')+'"></button>').join('')+'</div>'
 const row=(part,list)=>'<div class="gOptions">'+list.map((name,j)=>'<button data-'+part+'="'+j+'">'+name+'</button>').join('')+'</div>'
 card.innerHTML='<div id="shop"><div class="gHead"><button id="gBack">‹ Career</button><strong>'+names[i]+'</strong><span id="cash"></span></div>'+
 row('angle',['Front','Side','Rear','Top'])+cols('base','Paint',0)+cols('accent','Accent',1)+
 '<div class="gLabel">Livery</div>'+row('styleid',paintStyles)+
 '<div class="gLabel">'+(m?'Weapons':i===12?'Airframe':'Engine')+' <span>'+envelope[i][5]+'</span></div>'+row('pack',packs.map(x=>x[0]))+
 '<div id="gInfo"></div><div class="gActions"><button id="factoryPaint">Reset paint</button><button id="gUse"></button></div></div>'
 const refresh=()=>{
  let [name,price,desc]=packs[preview],have=cfg.bought.includes(preview),canBuy=pilot.credits>=price
  $('cash').textContent=cr(pilot.credits)
  $('namebase').textContent=fleetPaints[pilot.paint[i]||0]
  $('nameaccent').textContent=fleetPaints[cfg.accent]
  $('gInfo').textContent=desc+(m&&preview?' · Refills on restart':'')
  for(let [key,choice] of Object.entries({base:pilot.paint[i]||0,accent:cfg.accent,styleid:cfg.style,angle:bayView,pack:preview})){
   for(let b of card.querySelectorAll('[data-'+key+']')){
    let val=+b.dataset[key]
    b.setAttribute('aria-pressed',''+(choice===val))
    b.onclick=()=>{
     if(key==='angle')bayView=val
     if(key==='base')pilot.paint[i]=val
     if(key==='accent'){cfg.accent=val;if(!cfg.style)cfg.style=1}
     if(key==='styleid')cfg.style=val
     if(key==='pack')preview=val
     if(key!=='angle'&&key!=='pack')saveWild()
     refresh()
    }
   }
  }
  $('gUse').textContent=preview===cfg.pack?'Select aircraft ↗':have?'Equip '+name:canBuy?'Buy & equip · '+price+' CR':'Need '+(price-pilot.credits)+' CR'
  $('gUse').disabled=!have&&!canBuy
  $('gUse').onclick=()=>{
   if(preview===cfg.pack){
    garageOpen=false;bayView=0;$('hangar').value=i;$('hangar').onchange()
    document.querySelector('[data-mode=plan]').click();return
   }
   if(!cfg.bought.includes(preview)){
    if(pilot.credits<price)return
    if(!postCredits(-price,names[i]+' · '+name))return;cfg.bought.push(preview)
   }
   cfg.pack=preview;saveWild();refresh()
  }
  applyLivery(i);if(m)showStores(i,preview)
 }
 $('factoryPaint').onclick=()=>{pilot.paint[i]=0;cfg.style=0;cfg.accent=5;saveWild();refresh()}
 $('gBack').onclick=()=>{garageOpen=false;bayView=0;if(m)showStores(i,cfg.pack);careerUI()}
 // Aircraft arrows remain available while the workshop is open.
 for(let [id,n] of [['backJet',-1],['upJet',1]]){
  let b=document.createElement('button');b.id=id;b.hidden=true;card.append(b)
  b.onclick=()=>{do{hangarIndex=(hangarIndex+n+14)%14}while(!available(hangarIndex));careerUI()}
 }
 card.scrollTop=0;refresh()
}
function setupGarage(){
 const style=document.createElement('style')
 style.textContent=`
 #career:has(#shop){max-height:62vh;padding:12px 14px;background:#071c2af2}
 #shop .gHead,#shop .gLabel,#shop .gActions,#shop .gOptions,#shop .gPaint{display:flex;justify-content:space-between;gap:5px;align-items:center}
 #shop .gHead{margin-bottom:8px}#shop .gHead strong{font-size:14px}
 #shop #cash{color:var(--gold);font:600 12px monospace;white-space:nowrap}
 #shop .gLabel{margin:12px 1px 5px;font:600 10px Arial;text-transform:uppercase;color:#98bdcc;letter-spacing:1.7px}
 #shop .gLabel span{letter-spacing:1px;color:#e8f1f3}
 #career #shop button{margin:0;padding:8px 4px;font:600 12px Arial;border-radius:7px;min-height:32px}
 #shop .gHead button{padding:6px!important}
 #shop .gActions button,#shop .gOptions button{flex:1}
 #career #shop button[aria-pressed=true]{border-color:#ffca71;color:#ffcf85;background:#57462e}
 #career #shop .gPaint button{background:var(--sw);flex:1;min-height:28px;border:1px solid #ffffff44}
 #career #shop .gPaint button[aria-pressed=true]{outline:2px solid var(--gold);outline-offset:1px}
 #shop #gInfo{margin:9px 0;color:#c3d5dc;font-size:12px;line-height:1.4}
 #career #shop #gUse{background:var(--gold);color:#0c2632;flex:1.7}
 #career #shop #gUse:disabled{opacity:.55}
 #brief:has(#shop) #challenge{display:none}
 #whOps #rockets{touch-action:manipulation;color:#ffce79}
 @media(max-width:650px){#whOps{max-width:63vw;flex-wrap:wrap;justify-content:flex-end}#career:has(#shop){max-height:none}}
 `
 document.head.append(style)
 buildStores()
 $('guide').insertAdjacentHTML('beforeend','<p>Career → Customize to fit upgrades and save a livery. Z fires guns. With pods equipped, press X or tap Rockets to launch. The loadout refills on restart. Performance graphics switches off motion blur.</p>')
}

// Arcade secondary weapons. One pair of removable stores per military model.
const stores=[],effectsPool=[]
let podAmmo=0,nextPod=0,rocketButton
function showStores(i,mode){
 if(!stores[i])return
 stores[i].forEach((g,n)=>{g.visible=n+1===mode})
}
function buildStores(){
 rocketButton=document.createElement('button');rocketButton.id='rockets'
 rocketButton.hidden=true;rocketButton.onclick=firePod;$('whOps').prepend(rocketButton)
 const paint=0x52604d,edge=0xb7b6ab,black=0x191e24
 for(let i=5;i<=9;i++){
  const [x,y,z]=[[2.26,-.48,1.12],[3.78,-.85,-.1],[2.99,-.73,0],[1.57,-.52,-1.8],[3.99,-.46,2.82]][i-5]
  stores[i]=[1,2].map(mode=>{
   let rack=group(fleetModels[i])
   for(let s of [-1,1]){
    let m=group(rack,s*x,y,z)
    box(m,0x46545a,0,.308,0,.128,.422,1.05)
    if(i===8)box(m,0x46545a,-s*.4,.372,0,.89,.19,.32)
    if(mode===1){
     cyl(m,paint,0,0,0,.28,.28,1.89).rotation.x=PI/2
     for(let a of [-.8,.76])cyl(m,edge,0,0,a,.286,.286,.061).rotation.x=PI/2
     for(let j=0;j<6;j++)cyl(m,black,.168*cos(j*PI/3),.168*sin(j*PI/3),-.955,.063,.063,.052,10).rotation.x=PI/2
    }else{
     box(m,black,0,.128,0,.75,.1,1.47)
     for(let a of [-1,1]){
      let tube=group(m,.204*a,-.065,0)
      cyl(tube,edge,0,0,.06,.146,.146,2.24).rotation.x=PI/2
      cyl(tube,paint,0,0,-1.318,.015,.146,.54).rotation.x=-PI/2
      cyl(tube,0xe1a236,0,0,-.92,.148,.148,.09).rotation.x=PI/2
      for(let j of [-1,1])box(tube,paint,0,0,.927,.056,.56,.38).rotation.z=j*.78
     }
    }
   }
   return rack
  })
  showStores(i,equipment(i).pack)
 }
 for(let j=0;j<12;j++){
  let tip=bloom(1,1),blast=bloom(1,1)
  let trail=mesh(scene,new T.CylinderGeometry(.075,.4,1,6),new T.MeshBasicMaterial({color:0xffead1,transparent:true,opacity:.56,depthWrite:false}),0,0,0)
  effectsPool.push({tip,blast,trail,p:V(),dir:V(),age:9,hit:9})
 }
 resetPods()
}
function resetPods(){
 for(let e of effectsPool){
  e.age=e.hit=9;e.trail.visible=e.tip.visible=e.blast.visible=false
 }
 for(let i=5;i<=9;i++){showStores(i,equipment(i).pack);stores[i]?.[1].traverse(m=>{if(m!==stores[i][1])m.visible=true})}
 nextPod=0;podAmmo=armedPlane(chosenPlane)?[0,12,4][equipment(chosenPlane).pack]:0
 if(rocketButton)rocketButton.hidden=true
}
function firePod(){
 if(!podAmmo||!playing||onRoll||landed||crash||photo||replaying||atHome||t<nextPod)return
 const heavy=equipment(chosenPlane).pack===2
 let e=effectsPool.find(e=>e.age>=4&&e.hit>=1)
 if(!e)return
 let rail=stores[chosenPlane][heavy?1:0].children[podAmmo%2]
 rail.getWorldPosition(e.p)
 e.dir.set(0,-.021,-1).normalize().applyQuaternion(plane.quaternion)
 e.p.addScaledVector(e.dir,1.6);e.v=spd+(heavy?302:415);e.age=0;e.heavy=heavy
 e.tip.material.color.setHex(0xffb249);e.tip.scale.setScalar(heavy?4.2:2.74)
 e.trail.quaternion.setFromUnitVectors(V(0,1,0),e.dir)
 nextPod=t+(heavy?.46:.175);podAmmo--
 if(heavy)rail.children[rail.children.length-1-Math.floor((3-podAmmo)/2)].visible=false
 tone(174,34,.32,.19);tone(540,74,.23,.047,.04,'triangle')
}
function podFrame(dt){
 plane.updateMatrixWorld(true)
 liveryParams[chosenPlane].bodyFromWorld.value.copy(plane.matrixWorld).invert()
 const active=playing&&!atHome&&!finished&&!replaying&&!crash&&!photo&&!onRoll&&!landed
 rocketButton.hidden=!(active&&armedPlane(chosenPlane)&&equipment(chosenPlane).pack)
 if(!rocketButton.hidden){
  let title='Rockets '+podAmmo+' · X'
  if(rocketButton.textContent!==title)rocketButton.textContent=title
  rocketButton.disabled=!podAmmo
 }
 if(!active){for(let e of effectsPool)e.trail.visible=e.tip.visible=e.blast.visible=false;return}
 for(let e of effectsPool){
  if(e.age<4){
   let steps=Math.ceil(dt*e.v/9)
   for(let j=0;j<steps;j++){
    e.p.addScaledVector(e.dir,dt*e.v/steps);e.p.y-=9.8*e.age*dt/steps
    let ground=height(e.p.x,e.p.z)
    if(e.p.y<=Math.max(0,ground)){
     e.hit=0;e.age=9;e.wet=ground<0;e.p.y=Math.max(0,ground)+1
     tone(e.wet?210:83,27,.41,e.heavy?.164:.091)
     break
    }
   }
   e.age+=dt;e.tip.position.copy(e.p);e.trail.scale.y=Math.min(e.age*e.v,e.heavy?61:37)
   e.trail.position.copy(e.p).addScaledVector(e.dir,-.5*e.trail.scale.y)
   e.trail.visible=e.tip.visible=e.age<4
  }
  if(e.hit<1){
   e.hit+=dt;e.blast.visible=e.hit<1
   const size=(e.heavy?36:18)*Math.sqrt(e.hit+.04)
   e.blast.scale.set(size,size*(e.wet?2:1.21),1)
   e.blast.material.color.setHex(e.wet?0xc2eafa:e.hit<.23?0xff7c1d:0x786560)
   e.blast.position.copy(e.p);e.blast.position.y+=e.hit*size*.55
   e.blast.material.opacity=(1-e.hit)**2
  }
 }
}
