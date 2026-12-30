// Gliding gulls circle above lift along the bluff. All wings share one draw call.
const gullCount=44,gullPositions=new T.BufferAttribute(new Float32Array(gullCount*36),3)
const flock=new T.Mesh(new T.BufferGeometry().setAttribute('position',gullPositions),new T.MeshLambertMaterial({color:0xfffaf2,side:T.DoubleSide}))
flock.frustumCulled=false;scene.add(flock)
const roosts=[[221,125,193],[770,78,-622],[1480,154,1700],[-507,98,519]]
function birds(seconds){
 let k=0
 for(let i=0;i<gullCount;i++){
  let [cx,cy,cz]=roosts[i%4],r=38+7*(i%12),a=seconds*(.08+.006*(i%7))+i*2.4
  let x=cx+r*cos(a),z=cz+r*sin(a),y=cy+11*sin(i*19.2)+5*sin(a*3)
  let dx=x-plane.position.x,dz=z-plane.position.z,run=clamp(1-hypot(dx,dz,y-plane.position.y)/125)
  x+=run*dx*2;z+=run*dz*2;y+=run*37
  let flap=sin(11*seconds+i)*clamp(3*sin(seconds*.8+i)-1)
  for(let s of [-1,1]){
   const vertex=(u,v,w)=>gullPositions.setXYZ(k++,x+u*s*cos(a)-w*sin(a),y+v+.12*s*u,z+u*s*sin(a)+w*cos(a))
   vertex(0,0,.32);vertex(.54,.2+.22*flap,.16);vertex(0,0,-.42)
   vertex(0,0,-.42);vertex(.54,.2+.22*flap,.16);vertex(1.25,.05+.62*flap,-.36)
  }
 }
 gullPositions.needsUpdate=true
}
const regatta=[]
for(let [i,pt] of [[382,338],[430,286],[360,205],[682,-527],[593,-630],[702,-748],[1560,1060],[1605,991],[1732,1120]].entries()){
 let [x,z]=pt
 if(height(x,z)>-3)continue
 let g=group(scene,x,.62,z)
 loft(g,[[-6,.04,.06,.43],[-2.9,1.46,.87,0],[1.8,1.62,.86,-.07],[5.4,1.05,.65,0]],i%2?0x214455:0xefeee5)
 box(g,0xb88a56,0,.7,.52,2.39,.18,7.1)
 rod(g,alloy,V(0,.1,0),V(0,15,0),.074)
 rod(g,alloy,V(0,1.94,0),V(.74,1.94,5),.072)
 for(let j of [-1,1]){
  let geo=new T.PlaneGeometry(1,1,8,12),p=geo.attributes.position,uv=geo.attributes.uv
  for(let n=0;n<p.count;n++){
   let u=uv.getX(n),v=uv.getY(n),w=(1-v)*u
   p.setXYZ(n,.11+w*.83+sin(u*PI)*(1-v)*.83,1.98+v*(j<0?9:12.8),j*(.16+4.9*w))
  }
  geo.computeVertexNormals()
  mesh(g,geo,new T.MeshLambertMaterial({side:T.DoubleSide,color:j>0?0xfff4d6:[0xe26443,0x228688,0xe4a34a][i%3]}),0,0,0)
 }
 g.rotation.y=i*1.1;regatta.push(g);veilObjects(g)
}
// Distant painted ridges break up the horizon around the inland sound.
const rangeMesh=new T.PlaneGeometry(1,1,360,12)
{
 let pos=rangeMesh.attributes.position,uv=rangeMesh.attributes.uv
 for(let i=0;i<pos.count;i++){
  let u=2*PI*uv.getX(i),v=uv.getY(i),x=cos(u),z=sin(u)
  let fold=1-abs(2*noise(x*9,z*9)-1)
  let peak=360+1370*noise(x*4,z*4)+fold*720+220*noise(x*50,z*50)
  let radius=6750+v*1550+380*noise(x*14+v,z*14)
  pos.setXYZ(i,x*radius,-130+v*peak+265*v*noise(x*36,z*36+v*5),z*radius)
 }
 rangeMesh.computeVertexNormals()
}
const distant=shader(rangeMesh,'norm=normal;',`varying vec3 norm;
void main(){
vec3 d=p-cameraPosition;
float field=fb(p.xz*.007+p.y*.003);
float snow=smoothstep(1220.,1770.,p.y+field*485.);
float sunSide=.34+.54*abs(dot(normalize(norm),sun));
vec3 peak=mix(vec3(.12,.245,.314),vec3(.92,.947,.995),snow)*sunSide*lightColor();
float distanceHaze=.39+.57*smoothstep(3100.,14600.,length(d));
vec3 color=mix(peak*(day+.05),horizon(),max(distanceHaze,1.-exp(-fog*length(d)*.45)));
gl_FragColor=vec4(clouds(color,d),1.);
}`)
function sceneryStep(dt){
 let now=U.tm.value
 birds(now)
 regatta.forEach((g,i)=>{g.position.y=.37+.19*sin(now*1.34+i);g.rotation.z=.086*sin(now*.91+i*.63);g.rotation.x=.036*cos(now*1.14+i)})
 distant.position.set(plane.position.x,Math.min(plane.position.y*.3,900)-clamp((plane.position.y-2100)/2400)*2800,plane.position.z)
 distant.visible=plane.position.y<4500
}
