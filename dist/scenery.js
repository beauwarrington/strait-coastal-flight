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
// Three staggered ridgelines with separate valleys, sunlit spurs and open sea between them.
const distant=group(scene)
for(let layer=0;layer<3;layer++){
 const rangeMesh=new T.PlaneGeometry(1,1,640,24)
 const pos=rangeMesh.attributes.position,uv=rangeMesh.attributes.uv
 for(let i=0;i<pos.count;i++){
  const u=2*PI*uv.getX(i),v=uv.getY(i),x=cos(u),z=sin(u),s=layer*47
  const n=(k,j=0)=>noise(s+x*k+j,z*k+s*.41)
  const gap=clamp((n(2.6,8)+.13*layer-.335)*2.4)
  const peak=gap*(175+230*layer+880*n(6)+460*n(17)+203*n(45)+72*n(135))
  const crest=1-abs(2*noise(s+x*21+v*1.6,z*21+v*.75)-1)
  const radius=5900+layer*2400+v*2030+510*n(6,18)+240*n(17,2)
  pos.setXYZ(i,x*radius,-125+peak*v**1.35+gap*v*crest*255,z*radius)
 }
 rangeMesh.computeVertexNormals()
 shader(rangeMesh,'norm=normal;',`varying vec3 norm;
void main(){
 vec3 d=p-cameraPosition;
 float grain=fb(p.xz*.009+p.y*.003);
 float snow=smoothstep(930.,1290.,p.y+grain*410.+norm.y*160.);
 float side=.37+.61*max(0.,dot(normalize(norm)*sign(norm.y+.00001),sun));
 vec3 stone=mix(vec3(.119,.24,.32),vec3(.96,.97,1.),snow)*(.76+grain*.42);
 vec3 cold=mix(vec3(.062,.095,.17),vec3(.52,.683,.836),day);
 vec3 shadeColor=stone*(.09+day*side)*lightColor();
 float mist=clamp(.15+length(d)*.000055+.3*exp(-max(p.y,0.)*.003),.18,.985);
 vec3 air=mix(cold,horizon(),.29+.68*exp(-max(p.y,0.)*.002));
 vec3 color=mix(shadeColor,air,max(mist,1.-exp(-length(d)*fog*.49)));
 gl_FragColor=vec4(clouds(color,d),1.);
}`,distant)
}
function sceneryStep(dt){
 let now=U.tm.value
 birds(now)
 regatta.forEach((g,i)=>{g.position.y=.37+.19*sin(now*1.34+i);g.rotation.z=.086*sin(now*.91+i*.63);g.rotation.x=.036*cos(now*1.14+i)})
 distant.position.set(plane.position.x,-clamp((plane.position.y-1800)/2650)*3000,plane.position.z)
 distant.visible=plane.position.y<4500
}
