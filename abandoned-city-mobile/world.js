// Set, creatures, wizard, guardian and monster. All designs are original stand-ins.
THREE.ColorManagement.legacyMode=false;
const T=THREE,V3=(x,y,z)=>new T.Vector3(x,y,z),TAU=Math.PI*2;
let _s=1234;const rnd=(a=1,b)=>{_s=(_s*16807)%2147483647;const r=_s/2147483647;return b===undefined?r*a:a+r*(b-a)};
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t;
const CX=12,CZ=-86,C=V3(CX,0,CZ);
const PATH=[[0,2],[0,-14],[12,-14],[12,-28],[0,-28],[0,-42],[12,-42],[12,-86]];
const scene=new T.Scene();scene.fog=new T.FogExp2(0x4a3a5c,.026);
const cam=new T.PerspectiveCamera(70,1,.05,400);scene.add(cam);

// textures
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const tex=(cv,rep)=>{const t=new T.CanvasTexture(cv);t.encoding=T.sRGBEncoding;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep,rep)}return t};
const fuzz=tex(canvas(256,256,(c)=>{c.fillStyle='#888';c.fillRect(0,0,256,256);for(let i=0;i<9000;i++){const v=90+rnd(130)|0;c.strokeStyle=`rgb(${v},${v},${v})`;const x=rnd(256),y=rnd(256),a=rnd(TAU);c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*6,y+Math.sin(a)*6);c.stroke()}}),2);fuzz.encoding=T.LinearEncoding;
const stoneT=tex(canvas(256,256,c=>{c.fillStyle='#b9a68c';c.fillRect(0,0,256,256);for(let i=0;i<500;i++){c.fillStyle=['#8f7a68','#d3c1a0','#7d6a70','#a08d6a'][i%4]+'40';c.beginPath();c.arc(rnd(256),rnd(256),rnd(4,26),0,7);c.fill()}for(let i=0;i<3000;i++){c.fillStyle=i%2?'#0002':'#fff2';c.fillRect(rnd(256),rnd(256),2,2)}}));
const felt=(col,o={})=>new T.MeshStandardMaterial({color:col,roughness:1,...o});
const glowT=tex(canvas(64,64,c=>{const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.25,'#fffc');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,64,64)}));
const glow=(col,s)=>{const m=new T.Sprite(new T.SpriteMaterial({map:glowT,color:col,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));m.scale.setScalar(s);return m};
const M=(g,m,x=0,y=0,z=0,p)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p&&p.add(o);return o};
const sph=new T.SphereGeometry(1,20,14),box=new T.BoxGeometry(1,1,1),cone=new T.ConeGeometry(1,1,14),cyl=new T.CylinderGeometry(1,1,1,12);
const S=(o,x,y,z)=>{o.scale.set(x,y??x,z??x);return o};

// light
const hemi=new T.HemisphereLight(0x9a8fd0,0x6a4630,.75);scene.add(hemi);
const moon=new T.DirectionalLight(0xffd9a8,1.1);moon.castShadow=false;moon.shadow.mapSize.set(1024,1024);Object.assign(moon.shadow.camera,{left:-26,right:26,top:26,bottom:-26,near:1,far:90});moon.shadow.bias=-.002;scene.add(moon,moon.target);
const lamp=new T.PointLight(0xffb05a,2.2,15,1.6);scene.add(lamp);

// sky, with a sameness uniform that pixelates and greys it
const skyU={t:{value:0},same:{value:0},joy:{value:0},flash:{value:0}};
const sky=new T.Mesh(new T.SphereGeometry(300,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:skyU,
vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec3 d;uniform float t,same,joy,flash;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=0.,w=.5;for(int i=0;i<5;i++){a+=w*n(p);p=p*2.03+7.;w*=.5;}return a;}
vec3 col(vec3 v){float y=v.y;vec2 p=v.xz/(abs(y)+.28)*1.6;float c=fb(p+t*.03+fb(p*1.4-t*.02));
vec3 st=mix(vec3(.62,.33,.26),vec3(.16,.09,.26),smoothstep(-.05,.45,y));st=mix(st,vec3(.36,.24,.42),smoothstep(.4,.75,c)*.8);st+=vec3(.9,.45,.2)*exp(-abs(y)*9.)*.35;st+=flash*vec3(.7,.72,.9)*(.35+c);
vec3 jo=mix(vec3(1.,.66,.42),vec3(.16,.5,.62),smoothstep(-.02,.6,y));jo=mix(jo,vec3(1.,.86,.72),smoothstep(.48,.72,c)*.85);return mix(st,jo,joy);}
void main(){vec3 v=normalize(d);vec3 a=col(v);if(same>.01){float az=floor(atan(v.z,v.x)*14.)/14.,el=floor(asin(v.y)*14.)/14.;vec3 q=vec3(cos(az)*cos(el),sin(el),sin(az)*cos(el));float k=h(vec2(az,el)*9.);float g=.42+.12*mod(floor(az*14.)+floor(el*14.),2.);a=mix(a,vec3(g),step(k,same));}gl_FragColor=vec4(a,1.);
#include <encodings_fragment>
}`}));scene.add(sky);

// ground
const groundM=new T.MeshStandardMaterial({map:tex(stoneT.image,60),color:0x9a7a62,roughness:.75});
const gnd=M(new T.PlaneGeometry(400,400),groundM,0,0,-60,scene);gnd.rotation.x=-Math.PI/2;gnd.receiveShadow=false;
// floor mosaic at the centre
const mos=M(new T.CircleGeometry(9,48),new T.MeshStandardMaterial({roughness:.6,transparent:true,map:tex(canvas(1024,1024,c=>{c.translate(512,512);const q=['#c4573f','#e0a93b','#2f7f86','#efe0bd','#7a3a86'];for(let r=9;r>0;r--)for(let i=0,n=r*7;i<n;i++){if(rnd()<.12)continue;c.fillStyle=q[(i+r*2)%5];c.beginPath();c.arc(0,0,r*55-3,i/n*TAU+.02,(i+1)/n*TAU-.02);c.arc(0,0,(r-1)*55+3,(i+1)/n*TAU-.02,i/n*TAU+.02,true);c.fill()}}))}),CX,.02,CZ,scene);mos.rotation.x=-Math.PI/2;mos.receiveShadow=false;

// corridor
const inBox=(x,z,h)=>{for(let i=0;i<PATH.length-1;i++){const[a,b]=PATH[i],[c,d]=PATH[i+1];if(x>Math.min(a,c)-h&&x<Math.max(a,c)+h&&z>Math.min(b,d)-h&&z<Math.max(b,d)+h)return true}return false};
const inPlaza=(x,z,r)=>Math.hypot(x-CX,z-CZ)<r;
const stoneM=new T.MeshStandardMaterial({map:stoneT,roughness:.95});
{const L=[];for(let i=0;i<PATH.length-1;i++){const[a,b]=PATH[i],[c,d]=PATH[i+1],len=Math.hypot(c-a,d-b),ux=(c-a)/len,uz=(d-b)/len;
  for(let s=-3.4;s<=len+3.4;s+=1.7)for(const k of[-1,1]){const x=a+ux*s-uz*3.4*k,z=b+uz*s+ux*3.4*k;if(inBox(x,z,2.95)||inPlaza(x,z,24.5)||z>4)continue;const top=rnd(4.6,7.4);let y=0;while(y<top){const h=rnd(.8,1.5);L.push([x+rnd(-.1,.1),y+h/2,z+rnd(-.1,.1),1.78,h-.05,1.5,rnd(-.04,.04)]);y+=h}}}
  for(let x=-3.4;x<=3.5;x+=1.7)for(let y=.7;y<6;y+=1.4)L.push([x,y,4.6,1.75,1.36,1.4,0]);
  const im=new T.InstancedMesh(box,stoneM,L.length),m=new T.Object3D(),q=new T.Color();L.forEach((b,i)=>{m.position.set(b[0],b[1],b[2]);m.scale.set(b[3],b[4],b[5]);m.rotation.y=b[6];m.updateMatrix();im.setMatrixAt(i,m.matrix);im.setColorAt(i,q.setHSL(rnd(.05,.12),.28,rnd(.48,.72)))});im.castShadow=im.receiveShadow=false;scene.add(im)}
// arches, vines and hanging cloth along the way
for(const[x,z,r]of[[0,-6,0],[6,-14,1],[12,-21,0],[6,-28,1],[0,-35,0],[6,-42,1],[12,-52,0],[12,-60,0]]){const g=new T.Group();g.position.set(x,0,z);if(r)g.rotation.y=Math.PI/2;const a=M(new T.TorusGeometry(2.75,.38,7,14,Math.PI),stoneM,0,2.9,0,g);a.castShadow=false;for(const k of[-1,1])M(cyl,stoneM,2.75*k,1.45,0,g).scale.set(.42,2.9,.42);
  for(let i=0;i<5;i++){const l=rnd(.5,1.5),a=rnd(.5,2.6);const v=M(box,felt([0x6a7a3a,0x8a4a5a,0xb07a35][i%3]),Math.cos(a)*2.6,2.9+Math.sin(a)*2.5-l/2,rnd(-.2,.2),g);v.scale.set(.09,l,.09);M(sph,v.material,v.position.x,v.position.y-l/2,v.position.z,g).scale.setScalar(.13)}scene.add(g)}

// murals at every turn of the corridor
const TURN=[[0,-14,0,-1],[12,-14,1,0],[12,-28,0,-1],[0,-28,-1,0],[0,-42,0,-1],[12,-42,1,0]];
const murals=TURN.map(([x,z,dx,dz],i)=>{const t=tex(MURALS[i].make()),g=new T.Group();g.position.set(x+dx*2.42,2.35,z+dz*2.42);g.rotation.y=Math.atan2(-dx,-dz);
  M(new T.PlaneGeometry(4.9,3.26),new T.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.3,roughness:.9}),0,0,.06,g);
  for(const[a,b,w,h]of[[0,1.72,5.3,.26],[0,-1.72,5.3,.26],[-2.55,0,.24,3.6],[2.55,0,.24,3.6]]){M(box,stoneM,a,b,.1,g).scale.set(w,h,.3)}
  for(const k of[-1,1]){M(cone,felt(0x5a3a2a),2.2*k,-1.95,.35,g).scale.set(.16,.4,.16);const f=glow(0xc06a20,.8);f.position.set(2.2*k,-1.55,.4);g.add(f)}
  scene.add(g);return{g,x,z,p:g.position,n:V3(-dx,0,-dz),t:MURALS[i].t,seen:0}});

// ruined ring around the plaza, some pieces collapse
const ruins=[];for(let i=0;i<34;i++){const a=i/34*TAU,x=CX+Math.sin(a)*25,z=CZ+Math.cos(a)*25;if(Math.abs(x-CX)<4&&z>CZ)continue;const back=z<CZ-14&&Math.abs(x-CX)<13;const g=new T.Group();g.position.set(x,0,z);g.rotation.y=a;let y=0;const top=back?rnd(1,2.2):rnd(1.6,3.8);while(y<top){const h=rnd(.9,1.6);const b=M(box,stoneM,rnd(-.15,.15),y+h/2,0,g);b.scale.set(4.5-y*.14,h-.06,1.7);b.castShadow=b.receiveShadow=false;y+=h}
  if(!back&&i%4==0){const c=M(cyl,stoneM,0,3,-1.8,g);c.scale.set(.7,7,.7);c.castShadow=false}scene.add(g);ruins.push({g,fall:0,falling:false,ang:a,back})}

// shared "same" form: every victim becomes exactly this object
const mergeBoxes=L=>{const p=[],n=[],b=new T.BoxGeometry(1,1,1).toNonIndexed(),P=b.attributes.position,N=b.attributes.normal;for(const[x,y,z,s=.96]of L)for(let i=0;i<P.count;i++){p.push(P.getX(i)*s+x,P.getY(i)*s+y,P.getZ(i)*s+z);n.push(N.getX(i),N.getY(i),N.getZ(i))}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));return g};
const sameG=mergeBoxes([[0,0,0],[1,0,0],[-1,0,0],[0,1,0],[1,1,0],[-1,1,0],[0,0,-1],[0,1,-1],[1,0,-1],[-1,0,-1],[0,2,0],[1,-1,0],[-1,-1,0],[2,1,-1],[-2,1,-1]]),sameM=new T.MeshStandardMaterial({color:0x858585,roughness:.5,emissive:0x1c1c1c});
const eyeM=new T.MeshStandardMaterial({color:0x140c18,roughness:.15}),whiteM=new T.MeshStandardMaterial({color:0xfff2d8,roughness:.3});
const eye=(g,x,y,z,r)=>{M(sph,whiteM,x,y,z,g).scale.setScalar(r);M(sph,eyeM,x*1.02,y,z+r*.62,g).scale.setScalar(r*.55)};
const things=[];
const thing=(kind,real,pos,r,ss)=>{const g=new T.Group();g.position.copy(pos);g.add(real);const s=M(sameG,sameM,0,0,0,g);s.scale.setScalar(ss);s.visible=false;scene.add(g);const o={kind,g,real,sm:s,same:false,r,home:pos.clone(),pop:1,imm:0,ph:rnd(TAU),c:kind=='far'?0:r*.7,shot:rnd(3)};if(kind=='tree'||kind=='beast')s.position.y=ss*1.5;things.push(o);return o};
const COL=[0xd2583f,0xe8b03e,0x2f8f96,0xd56b9a,0x7a55a8,0x8fa84a,0xe58a45];
for(let i=0;i<14;i++){const a=(i%2?1:-1)*(.5+(i>>1)/6*1.95)+rnd(-.06,.06),R=rnd(19.5,22.5),g=new T.Group(),h=rnd(3.4,5.6),k=rnd(-1,1);
  const cv=new T.CatmullRomCurve3([V3(0,0,0),V3(k*.5,h*.35,.2),V3(-k*.4,h*.7,0),V3(k*.6,h,.1)]);const t=M(new T.TubeGeometry(cv,12,.24,7),felt(0x6e432c),0,0,0,g);t.castShadow=false;const m=felt(COL[i%7]);
  for(let j=0;j<6;j++){const b=M(sph,m,k*.6+rnd(-1.1,1.1),h+rnd(-.5,.9),rnd(-1,1),g);b.scale.setScalar(rnd(.6,1.15));b.castShadow=j<3}
  for(let j=0;j<4;j++){M(sph,felt(COL[(i+3)%7]),k*.6+rnd(-1.4,1.4),h-rnd(.8,1.6),rnd(-.8,.8),g).scale.setScalar(.17)}
  const o=thing('tree',g,V3(CX+Math.sin(a)*R,0,CZ+Math.cos(a)*R),2.4,.85);o.c=2.6}
for(let i=0;i<11;i++){const a=(i%2?1:-1)*(.62+(i>>1)/5*1.85),R=rnd(14,18),g=new T.Group(),m=felt(COL[(i*3+1)%7]),t=i%3;
  if(t==0){S(M(sph,m,0,.95,0,g),.8,.75,.75);for(const k of[-1,1]){eye(g,.28*k,1.25,.58,.19);const h=M(cone,felt(0xefe0bd),.42*k,1.8,0,g);h.scale.set(.14,.6,.14);h.rotation.z=-.4*k;for(const z of[-.3,.3])S(M(cyl,felt(0x5a3a2a),.38*k,.2,z,g),.12,.45,.12)}for(let j=0;j<26;j++){const q=V3(rnd(-1,1),rnd(-.4,1),rnd(-1,.3)).normalize(),s=M(cone,m,q.x*.78,.95+q.y*.72,q.z*.72,g);s.scale.set(.09,.35,.09);s.quaternion.setFromUnitVectors(V3(0,1,0),q)}}
  else if(t==1){S(M(cyl,felt(0xefe0bd),0,.7,0,g),.42,1.1,.42);S(M(sph,m,0,1.3,0,g),1.05,.62,1.05);for(let j=0;j<7;j++)S(M(sph,felt(0xfff0d0),Math.cos(j*.9)*.75,1.62,Math.sin(j*.9)*.75,g),.15,.1,.15);for(const k of[-1,1]){eye(g,.17*k,.88,.36,.13);S(M(sph,felt(0x5a3a2a),.22*k,.1,.12,g),.18,.12,.28)}}
  else{S(M(sph,m,0,.7,-.2,g),.6,.5,.8);const n=M(new T.TubeGeometry(new T.CatmullRomCurve3([V3(0,.8,.3),V3(0,1.5,.75),V3(0,2.3,.5)]),10,.15,8),m,0,0,0,g);S(M(sph,m,0,2.4,.58,g),.3,.26,.42);eye(g,-.18,2.52,.72,.12);eye(g,.18,2.52,.72,.12);for(let j=0;j<5;j++)S(M(sph,felt(COL[(i+j)%7]),rnd(-.3,.3),1.05+rnd(.2),-.2-j*.16,g),.16);for(const k of[-1,1])S(M(cyl,felt(0x5a3a2a),.25*k,.2,-.1,g),.07,.5,.07)}
  g.traverse(o=>o.isMesh&&o.geometry!=cone&&(o.castShadow=false));const o=thing('beast',g,V3(CX+Math.sin(a)*R,0,CZ+Math.cos(a)*R),1.3,.42);o.c=1;g.rotation.y=a+Math.PI}
const wingG=(()=>{const s=new T.Shape();s.moveTo(0,-.35);s.quadraticCurveTo(.7,-.8,1.7,-.2);s.quadraticCurveTo(1.2,0,1.5,.35);s.quadraticCurveTo(.8,.3,0,.4);return new T.ShapeGeometry(s,8).rotateX(-Math.PI/2)})();
for(let i=0;i<20;i++){const g=new T.Group(),q=COL[i%7],m=felt(q);S(M(sph,m,0,0,0,g),.3,.28,.62);S(M(sph,m,0,.2,.55,g),.24);const b=M(cone,felt(0xf0b040),0,.16,.88,g);b.scale.set(.09,.36,.09);b.rotation.x=1.57;eye(g,.13,.28,.68,.08);eye(g,-.13,.28,.68,.08);
  const wm=felt(COL[(i+2)%7],{side:T.DoubleSide});const w1=M(wingG,wm,.15,.08,0,g),w2=M(wingG,wm,-.15,.08,0,g);w2.scale.x=-1;for(let j=-1;j<2;j++){const f=M(box,felt(COL[(i+4)%7]),j*.13,0,-.85,g);f.scale.set(.1,.04,.7);f.rotation.y=j*.25}
  const o=thing('bird',g,V3(CX,12,CZ),1.5,.36);o.w=[w1,w2];o.R=rnd(11,27);o.h=rnd(8,16);o.sp=rnd(.12,.28)*(i%2?1:-1)}
for(let i=0;i<9;i++){const a=.5+i/9*(TAU-1)+.2,R=rnd(52,70),g=new T.Group(),z=rnd(4,7),o1={fog:false,emissive:0x2a1a35,emissiveIntensity:.7};const rk=M(cone,felt(0x8a6a72,o1),0,-z*.6,0,g);rk.scale.set(z,z*1.5,z);rk.rotation.x=Math.PI;S(M(sph,felt([0x7f9a4a,0xc98a45,0x5a9a90][i%3],o1),0,0,0,g),z*1.02,z*.35,z*1.02);
  for(let j=0;j<3;j++){const h=rnd(2,5),x=(j-1)*z*.45,t=M(cyl,felt(0xf0dcb4,o1),x,h/2+1,rnd(-1,1),g);t.scale.set(.8,h,.8);const r=M(cone,felt(COL[(i+j)%7],o1),x,h+2.1,t.position.z,g);r.scale.set(1.3,2.4,1.3);S(M(box,new T.MeshBasicMaterial({color:0xffc860,fog:false}),x,h*.7+1,t.position.z+.8,g),.5,.8,.1)}
  const o=thing('far',g,V3(CX+Math.sin(a)*R,rnd(9,24),CZ+Math.cos(a)*R),z*1.35,2.6);g.lookAt?g.rotation.y=a+Math.PI:0}

// puppets: visitors and the wizard
const wandM=felt(0x7a4a2a);
const visitor=(i)=>{const g=new T.Group(),k=[1,.94,.66,1.04,.9,.6,1,.97,.72][i%9],m=felt([0x31566e,0x8a3b3b,0xe0a93b,0x4c4a6b,0x5f7a4a,0xd56b9a,0x6b4a35,0x2f7f86,0xc96f3b][i%9]);const b=M(new T.CylinderGeometry(.2,.36,.95,12),m,0,.95,0,g);b.castShadow=false;S(M(sph,m,0,1.4,0,g),.24,.17,.2);
  const legs=[-1,1].map(s=>{const l=M(cyl,felt(0x2c2438),.12*s,.27,0,g);l.scale.set(.09,.56,.1);return l});S(M(sph,felt([0xe9b98c,0x8a5a3c,0xf2cfaa,0xb57a50][i%4]),0,1.68,0,g),.17,.2,.18).castShadow=false;S(M(sph,felt([0x3a2020,0xc98a45,0x1c1a28,0x8a4a2a,0xb9b0a4][i%5]),0,1.75,-.05,g),.195,.19,.19);
  const arm=new T.Group();arm.position.set(.25,1.38,0);g.add(arm);const a=M(cyl,m,0,0,.24,arm);a.scale.set(.07,.5,.07);a.rotation.x=1.57;const w=M(cyl,wandM,0,.03,.68,arm);w.scale.set(.016,.42,.016);w.rotation.x=1.5;const tip=glow(0xb08030,.28);tip.position.set(0,.05,.92);arm.add(tip);const a2=M(cyl,m,-.27,1.18,.03,g);a2.scale.set(.065,.5,.065);
  g.scale.setScalar(k);scene.add(g);return{g,arm,legs,tip,cd:rnd(2),k,walk:0}};
const crowd=Array.from({length:9},(_,i)=>visitor(i));
const wiz=(()=>{const g=new T.Group(),robe=felt(0x5a2a6a),trim=felt(0xd9a441,{roughness:.4,metalness:.5}),hat=felt(0x33235e);
  const b=M(new T.CylinderGeometry(.24,.78,2,16),robe,0,1,0,g);S(M(sph,robe,0,2,0,g),.42,.28,.32);for(let i=0;i<9;i++){const a=i/9*TAU,t=M(box,trim,Math.sin(a)*.72,.2,Math.cos(a)*.72,g);t.scale.set(.09,.2,.05);t.rotation.y=a}
  const h=new T.Group();h.position.y=2.3;g.add(h);S(M(sph,felt(0xc9ae88),0,.08,0,h),.25,.31,.25);const nose=M(cone,felt(0xb98d68),0,.05,.32,h);nose.scale.set(.07,.32,.07);nose.rotation.x=1.75;for(const k of[-1,1]){eye(h,.1*k,.15,.2,.062);const e=M(box,felt(0xe8dfc8),.11*k,.25,.24,h);e.scale.set(.15,.035,.05);e.rotation.z=.35*k}
  for(let i=0;i<11;i++){const s=M(cone,felt(0xe8dfc8),(i-5)*.04,-.36-(.18-Math.abs(i-5)*.03),.16,h);s.scale.set(.05,.9-Math.abs(i-5)*.09,.05);s.rotation.x=Math.PI}
  const br=M(cyl,hat,0,.32,0,h);br.scale.set(.62,.04,.52);br.rotation.z=.08;const c1=M(cone,hat,.02,.72,0,h);c1.scale.set(.3,.85,.3);const c2=M(cone,hat,.2,1.18,0,h);c2.scale.set(.13,.6,.13);c2.rotation.z=-1;for(const[y,r]of[[.45,.31],[.62,.25]]){const t=M(new T.TorusGeometry(r,.025,6,20),trim,0,y,0,h);t.rotation.x=1.5}
  const arms=[-1,1].map(k=>{const a=new T.Group();a.position.set(.36*k,2,0);g.add(a);const s=M(new T.CylinderGeometry(.08,.2,.85,10),robe,0,0,.38,a);s.rotation.x=-1.57;S(M(sph,felt(0xc9ae88),0,0,.86,a),.09);for(let i=-1;i<2;i++){const f=M(cyl,felt(0xc9ae88),i*.05,0,1,a);f.scale.set(.018,.22,.018);f.rotation.x=1.57}a.rotation.x=.9;return a});
  g.traverse(o=>o.isMesh&&(o.castShadow=false));g.scale.setScalar(1.12);g.position.set(CX,0,CZ-3);const l=new T.PointLight(0xc070ff,1.4,9);scene.add(l);scene.add(g);return{g,h,arms,l}})();
const amulet=()=>{const g=new T.Group();const d=M(new T.LatheGeometry([[0,-.12],[.07,-.09],[.09,-.03],[.06,.05],[.015,.13],[0,.14]].map(p=>new T.Vector2(...p)),16),new T.MeshStandardMaterial({color:0x4fd0c4,transparent:true,opacity:.72,roughness:.1,emissive:0x1f7f78}),0,0,0,g);M(sph,new T.MeshBasicMaterial({color:0xffc040}),0,-.03,0,g).scale.set(.028,.045,.028);const t=M(new T.TorusGeometry(.03,.008,6,14),felt(0xd9a441,{metalness:.7,roughness:.3}),0,.16,0,g);const s=glow(0x2f8f80,.34);s.material.opacity=.5;g.add(s);return g};

// the sky guardian: a very long cloth dragon. The body is a tube that follows the head's trail.
const guard=(()=>{const g=new T.Group(),N=110,K=12,GAP=.4,pos=V3(CX,60,CZ+90),dir=V3(0,0,-1);
  const skin=tex(canvas(256,512,c=>{c.fillStyle='#15616a';c.fillRect(0,0,256,512);for(let y=0;y<17;y++)for(let x=0;x<9;x++){c.fillStyle=['#1f8a8a','#2aa39a','#176f7c','#d08a35','#23938c'][(x*2+y*3)%5];c.beginPath();c.arc(x*32+(y%2)*16,y*32,17,0,Math.PI);c.fill();c.strokeStyle='#0d3a48';c.lineWidth=2;c.stroke()}c.fillStyle='#e9a24c';c.fillRect(108,0,40,512);for(let y=0;y<512;y+=16){c.fillStyle='#b9602e';c.fillRect(108,y,40,3)}}));skin.wrapS=skin.wrapT=T.RepeatWrapping;
  const uD={value:0},wound=(m,fin)=>{m.onBeforeCompile=s=>{s.uniforms.uD=uD;s.vertexShader='attribute float ring;varying float vR;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvR=ring;');s.fragmentShader='uniform float uD;varying float vR;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec2 cell=floor(vec2(${fin?'0.':'vUv.x*9.'},vR*70.));float hs=fract(sin(dot(cell,vec2(12.98,78.23)))*43758.5);float wd=step(hs*.75+.25*(1.-vR),uD*1.05-.02);${fin?'if(wd>.5&&hs<.62)discard;':''}diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13+.12*mod(cell.x+cell.y,2.)),wd);`).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=1.-wd*.93;')};return m};
  const mk=(n,m,per)=>{const G=new T.BufferGeometry();{const a=new Float32Array(n);for(let i=0;i<n;i++)a[i]=Math.floor(i/per)/N;G.setAttribute('ring',new T.BufferAttribute(a,1))}G.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));G.setAttribute('normal',new T.BufferAttribute(new Float32Array(n*3),3));G.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2));const o=new T.Mesh(G,m);o.frustumCulled=false;g.add(o);return o};
  const body=mk((N+1)*(K+1),wound(new T.MeshStandardMaterial({map:skin,roughness:.8,emissive:0xffffff,emissiveMap:skin,emissiveIntensity:.16})),K+1);{const ix=[],u=body.geometry.attributes.uv;for(let a=0;a<=N;a++)for(let b=0;b<=K;b++){u.setXY(a*(K+1)+b,b/K,a/9);if(a<N&&b<K){const p=a*(K+1)+b;ix.push(p,p+K+1,p+1,p+1,p+K+1,p+K+2)}}body.geometry.setIndex(ix);body.material.side=T.DoubleSide}
  const fin=(col)=>{const o=mk((N+1)*2,wound(new T.MeshStandardMaterial({color:col,side:T.DoubleSide,roughness:1,emissive:col,emissiveIntensity:.25}),1),2),ix=[];for(let a=0;a<N;a++){const p=a*2;ix.push(p,p+1,p+2,p+1,p+3,p+2)}o.geometry.setIndex(ix);return o};
  const crest=fin(0xe0533a),sl=fin(0xf0b03c),sr=fin(0xf0b03c);
  // head: long snout, coral antlers, ribbon whiskers, brass bell
  const hd=new T.Group();g.add(hd);const teal=felt(0x1f8a8a,{emissive:0x0c3a3a}),cop=felt(0xe39a45,{emissive:0x3a2008}),red=felt(0xe0533a,{emissive:0x3a100a}),horn=felt(0xf3ddb0,{emissive:0x3a2c14});
  S(M(sph,teal,0,.25,.5,hd),1.15,.95,1.5);S(M(sph,teal,0,.2,2.1,hd),.72,.5,1.35);const jaw=new T.Group();jaw.position.set(0,-.25,.6);hd.add(jaw);S(M(sph,cop,0,-.1,1.3,jaw),.6,.26,1.35);S(M(sph,red,0,.08,1.2,jaw),.42,.1,1.1);
  for(const k of[-1,1]){S(M(sph,cop,.38*k,.5,3.05,hd),.24,.2,.26);S(M(sph,new T.MeshStandardMaterial({color:0xffd560,emissive:0xc07a10,roughness:.2}),.78*k,.72,1.25,hd),.34);S(M(sph,eyeM,.93*k,.76,1.45,hd),.15,.24,.15);const br=M(cone,red,.8*k,1.12,1.05,hd);br.scale.set(.2,1.1,.12);br.rotation.set(-1.1,0,-.5*k);
    for(let q=0;q<4;q++){const t=M(cone,horn,.42*k,-.02,1.5+q*.45,hd);t.scale.set(.08,.3,.08);t.rotation.x=Math.PI}
    const a=new T.TubeGeometry(new T.CatmullRomCurve3([V3(.4*k,.9,.2),V3(.8*k,2,-.4),V3(1.5*k,2.9,-1.3),V3(1.5*k,3.8,-2)]),14,.14,7);M(a,horn,0,0,0,hd);M(new T.TubeGeometry(new T.CatmullRomCurve3([V3(.85*k,2.1,-.5),V3(.6*k,2.9,-.5),V3(.8*k,3.5,-.3)]),8,.1,6),horn,0,0,0,hd);M(new T.TubeGeometry(new T.CatmullRomCurve3([V3(1.4*k,2.8,-1.2),V3(2.1*k,3.3,-1),V3(2.4*k,4,-1.2)]),8,.09,6),horn,0,0,0,hd);
    for(let q=0;q<9;q++){const m=M(cone,q%2?red:felt(0xf0b03c,{emissive:0x402808}),(.5+.65*Math.sin(q*.36))*k,1.0-q*.24,-.5,hd);m.scale.set(.24,2.1,.12);m.quaternion.setFromUnitVectors(V3(0,1,0),V3(k*(.35+q*.05),.55-q*.13,-1).normalize())}}
  const wh=[-1,1].map(k=>{const G=new T.TubeGeometry(new T.LineCurve3(V3(0,0,0),V3(1,0,0)),18,.06,5),o=M(G,cop,0,0,0,hd);o.frustumCulled=false;return{o,k,b:G.attributes.position.array.slice()}});
  S(M(sph,felt(0xd9a441,{metalness:.6,roughness:.3}),0,-1.05,.2,hd),.34);
  const li=new T.PointLight(0xffc880,1.6,34);scene.add(li);li.intensity=0;hd.scale.setScalar(1.15);
  const legs=[16,16,56,56].map((n,i)=>{const o=new T.Group(),k=i%2?1:-1;const a=M(cyl,teal,.5*k,-.55,0,o);a.scale.set(.22,1.3,.22);a.rotation.z=.8*k;const b=M(cyl,teal,.95*k,-1.4,-.35,o);b.scale.set(.15,1.1,.15);b.rotation.x=.7;for(let c=-1;c<2;c++){const t=M(cone,horn,.95*k+c*.14,-1.95,-.6,o);t.scale.set(.07,.42,.07);t.rotation.x=Math.PI}g.add(o);return{o,n,k}});
  const lan=[8,26,42,66,82].map(n=>{const o=new T.Group();M(sph,new T.MeshBasicMaterial({color:0xffd080}),0,0,0,o).scale.set(.22,.3,.22);o.add(glow(0xa06a28,1.8));g.add(o);return{o,n}});
  const patches=Array.from({length:10},(_,i)=>{const m=M(sameG,sameM,0,0,0,g);m.scale.setScalar(.6);m.visible=false;return{kind:'patch',m,same:false,r:2,imm:0,n:4+i*8}});
  const pts=Array.from({length:N+1},()=>V3(0,0,0)),ups=pts.map(()=>V3(0,1,0)),sd=pts.map(()=>V3(1,0,0)),rad=i=>{const u=i/N;return u<.1?lerp(.8,1.15,u/.1):lerp(1.25,.1,Math.pow((u-.1)/.9,1.5))};let H=[];const t0=V3(0,0,0),Y=V3(0,1,0),mt=new T.Matrix4();
  const place=(p,d)=>{pos.copy(p);dir.copy(d).normalize();H=[];for(let i=220;i>=0;i--)H.push(p.clone().addScaledVector(dir,-i*.25))};
  const upd=(t,grip,dam=0)=>{uD.value=dam;li.position.copy(pos);li.intensity=1.6*(1-dam*.8);lan.forEach((l,i)=>l.o.visible=dam<.95-i*.17);const L=H[H.length-1];if(L.distanceToSquared(pos)>.04){H.push(pos.clone());if(H.length>340)H.splice(0,60)}
    let k=H.length-1,a=pos,acc=0;pts[0].copy(pos);for(let i=1;i<=N;i++){const want=i*GAP;while(k>0){const d=a.distanceTo(H[k]);if(acc+d>=want){break}acc+=d;a=H[k];k--}const d=a.distanceTo(H[k])||1;pts[i].copy(a).lerp(H[k],clamp((want-acc)/d))}
    for(let i=0;i<=N;i++){t0.copy(pts[Math.max(0,i-1)]).sub(pts[Math.min(N,i+1)]).normalize();const u=ups[i];if(i==0)u.copy(Y).addScaledVector(t0,-t0.y);else{u.copy(ups[i-1]).addScaledVector(Y,.1);u.addScaledVector(t0,-u.dot(t0))}if(u.lengthSq()<1e-4)u.set(1,0,0);u.normalize();sd[i].crossVectors(u,t0)}
    const B=body.geometry.attributes,wv=i=>Math.sin(i*.16-t*4)*.75*clamp(i/18);for(let i=0;i<=N;i++)pts[i].addScaledVector(sd[i],wv(i)).addScaledVector(ups[i],Math.sin(i*.11-t*3)*.45*clamp(i/18));
    for(let i=0;i<=N;i++){const p=pts[i],u=ups[i],s=sd[i],R=rad(i);for(let j=0;j<=K;j++){const q=j/K*TAU,c=Math.cos(q),n=Math.sin(q),o=i*(K+1)+j,nx=u.x*c+s.x*n,ny=u.y*c+s.y*n,nz=u.z*c+s.z*n;B.position.setXYZ(o,p.x+nx*R,p.y+ny*R,p.z+nz*R);B.normal.setXYZ(o,nx,ny,nz)}
      const e=i>N-22?1+(i-N+22)*.1:1,hh=(.95+.4*(i%4<2?1:0))*e*clamp(i/4)*clamp((N-i)/3),fl=Math.sin(i*.5-t*7)*.35;for(const[f,U,V,k2,m]of[[crest,u,s,1,1],[sl,s,u,1,.62],[sr,s,u,-1,.62]]){const F=f.geometry.attributes,A=R*.92,Z=R+hh*m;F.position.setXYZ(i*2,p.x+U.x*A*k2,p.y+U.y*A*k2,p.z+U.z*A*k2);F.position.setXYZ(i*2+1,p.x+U.x*Z*k2+V.x*fl,p.y+U.y*Z*k2+V.y*fl,p.z+U.z*Z*k2+V.z*fl);F.normal.setXYZ(i*2,V.x,V.y,V.z);F.normal.setXYZ(i*2+1,V.x,V.y,V.z)}}
    for(const o of[body,crest,sl,sr])o.geometry.attributes.position.needsUpdate=o.geometry.attributes.normal.needsUpdate=true;
    const pose=(o,i)=>{t0.crossVectors(sd[i],ups[i]);mt.makeBasis(sd[i],ups[i],t0);o.quaternion.setFromRotationMatrix(mt);o.position.copy(pts[i])};
    pose(hd,0);jaw.rotation.x=.18+.3*Math.max(0,Math.sin(t*1.7))+grip*.25;legs.forEach((l,i)=>{pose(l.o,l.n);l.o.rotateX(Math.sin(t*3+i)*.4+.3)});lan.forEach(l=>{l.o.position.copy(pts[l.n]).addScaledVector(Y,-rad(l.n)-.7)});patches.forEach((p,i)=>{p.m.position.copy(pts[p.n]).addScaledVector(ups[p.n],.5);p.m.rotation.set(t+i,t*.7,0)});
    for(const q of wh){const P=q.o.geometry.attributes.position;for(let i=0;i<P.count;i++){const u=q.b[i*3];P.setXYZ(i,q.k*(.45+u*2.6+Math.sin(u*4-t*4)*.35)+0,.1+q.b[i*3+1]*(1.2-u)+Math.sin(u*5-t*5+q.k)*.5*u,3-u*5+q.b[i*3+2]*(1.2-u))}P.needsUpdate=true}};
  place(pos,dir);g.visible=false;scene.add(g);return{g,pos,dir,place,upd,patches,pts,li}})();

// the ruined city, all the way round and far into the distance
const cityU={value:0};
const blds=[];
const city=(()=>{const g=new T.Group(),all=[],L={box:[],cyl:[],cone:[],dome:[],win:[]},W=new T.Matrix4(),o=new T.Object3D(),dome=new T.SphereGeometry(1,16,8,0,TAU*.72,0,Math.PI/2);let base=[1,1,1];
  const A=(k,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0,c)=>{o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx,ry,rz);o.updateMatrix();L[k].push([W.clone().multiply(o.matrix),c||base])};
  const dark=[.045,.025,.065];
  const wins=(w,d,y0,y1,n)=>{for(let y=y0;y<y1;y+=4.2)for(let i=0;i<n;i++)if(rnd()<.75){const x=(i-(n-1)/2)*w/n,lit=rnd()<.09;A(lit?'win':'box',x,y,d/2+.05,1.1,2.1,.3,0,0,0,lit?[1,.62,.22]:dark);if(rnd()<.6)A('box',d&&w/2+.05,y,(i-(n-1)/2)*d/n,.3,2.1,1.1,0,0,0,dark)}};
  const crown=(w,d,y)=>{for(let i=0;i<6;i++)A('box',rnd(-.42,.42)*w,y+rnd(.2,1.8),rnd(-.42,.42)*d,w*.28,rnd(1.5,6),d*.28,0,0,rnd(-.06,.06))};
  const kinds=[
   H=>{const w=rnd(6,10),d=rnd(6,10);let y=0,q=1;while(y<H){const h=rnd(6,11);A('box',0,y+h/2,0,w*q,h,d*q);A('box',0,y+h,0,w*q+1,.8,d*q+1);wins(w*q,d*q,y+3,y+h-1,3);y+=h;q*=.86}crown(w*q,d*q,y)},
   H=>{const R=rnd(3.4,5.5);A('cyl',0,H/2,0,R,H,R);for(let y=6;y<H;y+=8)A('cyl',0,y,0,R+.6,.8,R+.6);for(let y=5;y<H-2;y+=5)for(const x of[-.5,.5])A('box',Math.sin(x)*R,y,Math.cos(x)*R,1.1,2.4,.4,0,x,0,dark);if(rnd()<.5)A('dome',0,H,0,R+.7,R*1.1,R+.7,0,rnd(6),0,[.16,.32,.32]);else A('cone',rnd(-1,1),H+R*1.2,0,R+1,R*2.6,R+1,0,0,rnd(-.25,.25),[.45,.16,.1])},
   H=>{const n=6;H=Math.min(H,22);for(let i=0;i<=n;i++){const x=(i-n/2)*8;A('box',x,H/2,0,2.4,H,3);if(i<n&&i!=3){A('box',x+4,H+.6,0,8.4,2.6,3.4);A('box',x+1.8,H-1.5,0,2,2,2.8,0,0,.78);A('box',x+6.2,H-1.5,0,2,2,2.8,0,0,.78);if(rnd()<.6){A('box',x+4,H+4.5,0,1.6,5.4,2.4);A('box',x+7.4,H+4.5,0,1.6,rnd(3,5.4),2.4)}}else if(i==3)A('box',x+2.4,H-1,0,4,2.2,3,0,0,-.6)}},
   H=>{H=Math.min(H,34);const n=5;for(let i=0;i<n;i++){const w=26-i*4.4,h=H*.13;A('box',0,h*(i+.5),0,w,h,w)}const y=H*.65;for(let i=0;i<4;i++)for(const s of[-1,1])if(rnd()<.85){const h=rnd()<.7?H*.3:H*.14;A('cyl',(i-1.5)*2.6,y+h/2,3.4*s,.6,h,.6)}A('box',-1.4,y+H*.31,0,8,1.6,9,0,0,.05);A('box',0,H*.33,13.2-H*.0,4,H*.62,3,-.42)},
   H=>{const R=rnd(9,13);H*=.55;for(let i=0;i<12;i++){const a=i/12*TAU;if(rnd()<.88)A('cyl',Math.sin(a)*R,H/2,Math.cos(a)*R,.9,H,.9)}A('cyl',0,H/2,0,R*.8,H,R*.8);A('cyl',0,H+.7,0,R+1.2,1.6,R+1.2);A('dome',0,H+1.4,0,R,R*.95,R,0,rnd(6),0,[.2,.36,.33])},
   H=>{A('cyl',0,H*.5,0,2.2,H,2.2,0,0,.09);A('cone',-H*.09,H*1.12,0,2.8,H*.28,2.8,0,0,.09);for(let i=1;i<4;i++)A('cyl',-H*.09*(i/4-.5)*1,H*i/4,0,3.6,.7,3.6,0,0,.09);A('box',7,H*.55,0,14,1.3,2.2,0,0,-.05);A('box',14,H*.28,0,4,H*.56,4);crown(4,4,H*.56)},
   H=>{H*=.8;for(const s of[-1,1]){A('box',7*s,H/2,0,6,H*(s>0?1:.8),6);wins(1,6,4,3,1);A('box',7*s,H*(s>0?1:.9)+.5,0,7.4,1.2,7.4)}A('box',2.4,H*.82,0,8,3,4.4,0,0,.06);A('box',-1.6,1.5,4,5,3,4,.3,.4,.7);A('dome',7,H+1,0,3,4,3,0,rnd(6),0,[.5,.3,.12])}];
  const pal=[[.42,.27,.16],[.36,.2,.17],[.27,.19,.26],[.33,.27,.17],[.46,.33,.22]];
  const put=(a,R,H,k)=>{const x=CX+Math.sin(a)*R,z=CZ+Math.cos(a)*R;if(x>-22&&x<34&&z>-64&&z<26)return;const p=pal[rnd(5)|0],v=rnd(.8,1.15);base=p.map(q=>q*v);o.position.set(x,0,z);o.rotation.set(0,a+Math.PI+rnd(-.35,.35),0);o.scale.set(1,1,1);o.updateMatrix();W.copy(o.matrix);const n0={};for(const q in L)n0[q]=L[q].length;kinds[k](H);const b={x,z,a:Math.atan2(x-CX,z-CZ),R,H,parts:[],v:0,vT:0,c:0,cT:0,sent:0};for(const q in L)for(let i=n0[q];i<L[q].length;i++){const M4=L[q][i][0],P=V3(0,0,0),Q=new T.Quaternion(),Z=V3(0,0,0);M4.decompose(P,Q,Z);b.parts.push({q,i,P,Q,Z,col:L[q][i][1],r:[rnd(-1,1),rnd(-1,1),rnd(-1,1),rnd()]})}all.push(b)};
  // rubble streets, then rings that rise with distance
  for(let i=0;i<90;i++){const a=rnd(TAU),R=rnd(28,50),x=CX+Math.sin(a)*R,z=CZ+Math.cos(a)*R;if(x>-7&&x<19&&z>-66)continue;W.identity();base=pal[i%5];const s=rnd(1,3.4);A('box',x,s*.35,z,s*1.4,s,s,rnd(-.3,.3),rnd(3),rnd(-.4,.4))}
  for(const[R,n,h0,h1]of[[60,19,12,24],[82,24,20,38],[110,28,30,56],[145,32,40,78]])for(let i=0;i<n;i++)put((i+rnd(.7))/n*TAU,R+rnd(-6,8),rnd(h0,h1),(i*3+(R|0)+(rnd(2)|0))%7);
  const mt=new T.MeshStandardMaterial({map:stoneT,roughness:1,emissive:0x140a18});mt.onBeforeCompile=s=>{s.uniforms.uG=cityU;s.fragmentShader='uniform float uG;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2),uG);')};const dm=mt.clone();dm.onBeforeCompile=mt.onBeforeCompile;dm.side=T.DoubleSide;
  const q=new T.Color();for(const[k,G,m]of[['box',box,mt],['cyl',cyl,mt],['cone',cone,mt],['dome',dome,dm],['win',box,new T.MeshBasicMaterial({color:0xffffff})]]){const im=new T.InstancedMesh(G,m,L[k].length);L[k].forEach(([M4,c],i)=>{im.setMatrixAt(i,M4);im.setColorAt(i,q.setRGB(...c.map(v=>k=='win'?v:v*1.9)))});im.frustumCulled=false;g.add(im);L[k].im=im}scene.add(g);
  const near=all.filter(b=>b.R<92);for(const b of near){const s=M(sameG,sameM,b.x,0,b.z,g);b.big=b.R<70?4.6:6.6;b.vox=s;s.position.y=b.big*1.5;s.rotation.y=b.a+Math.PI;s.visible=false}
  const dA=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
  for(const b of all.filter(b=>b.R<70))blds.push({kind:'bld',g:{position:V3(b.x,0,b.z)},c:Math.min(b.H*.5,11),r:8.5,same:false,imm:0,b,fam:[b]});
  for(const b of all)if(b.R>=70)blds.reduce((m,o)=>dA(o.b.a,b.a)<dA(m.b.a,b.a)?o:m).fam.push(b);
  const Q2=new T.Quaternion(),m4=new T.Matrix4(),P=V3(0,0,0),Q=new T.Quaternion(),E=new T.Euler(),Z=V3(0,0,0),grey=new T.Color(.2,.2,.2);
  g.userData.upd=dt=>{for(const b of all){const v0=b.v,c0=b.c;b.v=b.v<b.vT?Math.min(b.vT,b.v+dt*1.6):Math.max(b.vT,b.v-dt*1.6);b.c=b.c<b.cT?Math.min(b.cT,b.c+dt*.55):Math.max(b.cT,b.c-dt*.6);if(b.v==v0&&b.c==c0&&b.sent)continue;b.sent=1;
    if(b.vox){b.vox.visible=b.v>.02;b.vox.scale.setScalar(Math.max(.01,b.big*b.v*(1+.2*Math.sin(b.v*Math.PI))))}
    const sh=b.vox?1-b.v:1;for(const p of b.parts){const im=L[p.q].im,hi=clamp((p.P.y-b.H*.22)/(b.H*.3)),k=b.c*b.c*hi,rest=1.2+p.r[3]*b.H*.16;P.set(p.P.x+p.r[0]*k*11,lerp(p.P.y,rest,k),p.P.z+p.r[1]*k*11);Q.copy(p.Q);if(k>0){E.set(p.r[0]*k*2,p.r[1]*k*2,p.r[2]*k*2.4);Q.premultiply(Q2.setFromEuler(E))}Z.copy(p.Z);if(k>0&&Z.y>9)Z.y=lerp(Z.y,8,k);Z.multiplyScalar(Math.max(.001,sh));im.setMatrixAt(p.i,m4.compose(P,Q,Z));im.instanceMatrix.needsUpdate=true;
      if(!b.vox&&b.v!=v0){const s=p.q=='win'?1:1.9;q.setRGB(p.col[0]*s,p.col[1]*s,p.col[2]*s).lerp(grey,b.v);im.setColorAt(p.i,q);im.instanceColor.needsUpdate=true}}}};
  g.userData.near=near;g.userData.reset=()=>{for(const b of all)b.vT=b.cT=b.v=b.c=b.sent=0,b.v=.001};return g})();

// the monster: a slime face made of identical grey cubes
const mon=(()=>{const g=new T.Group(),N=1350,D=[];g.position.set(CX,-26,CZ-38);
  for(let i=0;i<N;i++){const y=1-(i+.5)/N*2,r=Math.sqrt(1-y*y),a=i*2.39996,x=Math.cos(a)*r,z=Math.sin(a)*r;let k=1+.07*Math.sin(x*7+y*5)+.05*Math.sin(y*11+z*4),dark=0,mouth=0;
    if(z>0){const ex=(Math.abs(x)-.37)/.2,ey=(y-.27+Math.abs(x)*.16)/.17,e=ex*ex+ey*ey;if(e<1){k*=.74;dark=1}else if(e<2.6&&y>.25)k*=1.13;const mx=x/.52,my=(y+.36+x*x*.35)/.3;mouth=1-(mx*mx+my*my);if(Math.abs(x)<.14&&y>-.1&&y<.2)k*=1.09}
    D.push({x,y,z,k,dark,mouth,s:rnd(.98,1.48),drip:rnd()<.2&&y<.1&&!dark?rnd(1,3.4):0,ph:rnd(TAU),tint:0,v:null,p:V3(0,0,0)})}
  const F=240;for(let i=0;i<F;i++){const a=rnd(TAU),r=8+18*Math.pow(rnd(),.7);D.push({floor:1,x:Math.cos(a)*r*1.2,z:Math.sin(a)*r*.8+2,y:0,s:rnd(.8,1.2),ph:rnd(TAU),tint:0,v:null,p:V3(0,0,0)})}
  const im=new T.InstancedMesh(box,new T.MeshStandardMaterial({roughness:.28,metalness:.12}),D.length);im.frustumCulled=false;const q=new T.Color();D.forEach((d,i)=>{d.base=d.dark?.008:rnd(.07,.17);im.setColorAt(i,q.setScalar(d.base))});g.add(im);
  const core=S(M(sph,new T.MeshStandardMaterial({color:0x1b1b1d,roughness:.15}),0,0,0,g),6.4,7.2,6.4);const eyes=[-1,1].map(k=>{const e=S(M(box,new T.MeshBasicMaterial({color:0xf2f6ff,fog:false}),3.7*k,2.6,8.1,g),1,1,.5);const s=glow(0x5a6a8a,3.4);s.position.copy(e.position);s.position.z+=.6;g.add(s);return e});
  const l={intensity:0};g.scale.setScalar(1.22);g.visible=false;scene.add(g);
  const A=im.instanceMatrix.array;
  const upd=(t,open,swell)=>{const SN=.62;for(let i=0;i<D.length;i++){const d=D[i],o=i*16;let x,y,z,sx=d.s*.98,sy=sx;
    if(d.v){d.v.y-=9*upd.dt;d.p.addScaledVector(d.v,upd.dt);if(d.p.y+g.position.y<.3){d.p.y=.3-g.position.y;d.v.multiplyScalar(.3);d.v.y*=-.8}x=d.p.x;y=d.p.y;z=d.p.z;sx=sy=d.s*.7*upd.shrink}
    else if(d.floor&&upd.air){const u=(d.ph/TAU),R=(1-u)*5.5+.5,b=i*2.4+t*.6;x=Math.round((Math.cos(b)*R+Math.sin(t*2-u*6)*u*5)/SN)*SN;y=Math.round((-8-u*17)/SN)*SN;z=Math.round((Math.sin(b)*R-u*7)/SN)*SN;sx=sy=d.s*(1.1-u*.6)}
    else if(d.floor){x=Math.round((d.x+Math.sin(t*.7+d.ph)*.8)/SN)*SN;z=Math.round(d.z/SN)*SN;y=-g.position.y+.1+.35*Math.max(0,Math.sin(t*1.5+d.ph));sy=.6+.5*Math.sin(t*2+d.ph)}
    else{let k=d.k*(1+.035*Math.sin(t*2.2+d.y*6+d.ph*.2))*swell;const m=clamp((d.mouth-(.75-open*.75))*5);if(d.z>0)k*=1-.42*m;d.m=m;x=d.x*9.4*k;y=d.y*10.6*k-(d.z>0&&d.y<-.45?open*2.2:0);z=d.z*8.6*k;
      if(d.drip){const f=(t*.35+d.ph)%1;y-=f*d.drip*1.6;sy*=1+d.drip*.7}x=Math.round(x/SN)*SN;y=Math.round(y/SN)*SN;z=Math.round(z/SN)*SN}
    if(upd.k<1&&!d.v){const e=1+(1-upd.k)*d.s*1.6;x*=e;y=y*e+(1-upd.k)*Math.sin(d.ph*3+t*3)*5;z*=e;sx*=upd.k;sy*=upd.k}A.fill(0,o,o+16);A[o]=A[o+10]=sx;A[o+5]=sy;A[o+12]=x;A[o+13]=y;A[o+14]=z;A[o+15]=1;d.p.set(x,y,z);
    let b=d.base*(d.m?1-.93*d.m:1);if(d.tint>0){d.tint-=upd.dt*.7;q.setHSL(d.hue,.85,.5);const u=clamp(d.tint);im.instanceColor.setXYZ(i,lerp(b,q.r,u),lerp(b,q.g,u),lerp(b,q.b,u))}else im.instanceColor.setXYZ(i,b,b,b)}
    im.instanceMatrix.needsUpdate=im.instanceColor.needsUpdate=true};upd.dt=.016;upd.shrink=1;upd.k=1;upd.air=0;
  return{g,D,upd,eyes,core,l,splash(p){g.updateMatrixWorld();const a=g.worldToLocal(p.clone());const h=rnd();for(const d of D)if(!d.v&&!d.floor&&d.p.distanceToSquared(a)<5){d.tint=1.6;d.hue=(h+rnd(.12))%1}},
  burst(){eyes.forEach(e=>e.visible=false);g.children.forEach(c=>{if(c.isSprite)c.visible=false});core.visible=false;for(const d of D){d.v=d.p.clone().normalize().multiplyScalar(rnd(9,30));d.v.y+=rnd(4,16);d.tint=60;d.hue=rnd()}},
  reset(){eyes.forEach(e=>e.visible=true);g.children.forEach(c=>c.visible=true);D.forEach(d=>{d.v=null;d.tint=0});upd.shrink=1;g.visible=false;g.position.y=-26}}})();

// weather and glitter
const rain=(()=>{const n=520,p=new Float32Array(n*6),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));const q=Array.from({length:n},()=>[rnd(-18,18),rnd(16),rnd(-18,18),rnd(17,26)]);const m=new T.LineSegments(g,new T.LineBasicMaterial({color:0xcfc4ea,transparent:true,opacity:.32}));m.frustumCulled=false;scene.add(m);return{m,upd(dt){if(!m.visible)return;q.forEach((r,i)=>{r[1]-=r[3]*dt;if(r[1]<0)r[1]+=16;const x=cam.position.x+r[0],z=cam.position.z+r[2],o=i*6;p[o]=x;p[o+1]=r[1];p[o+2]=z;p[o+3]=x+.04;p[o+4]=r[1]+.5;p[o+5]=z});g.attributes.position.needsUpdate=true}}})();
const glitter=(()=>{const n=1500,p=new Float32Array(n*3),c=new Float32Array(n*3),g=new T.BufferGeometry(),q=[],k=new T.Color();for(let i=0;i<n;i++){p[i*3]=CX+rnd(-34,34);p[i*3+1]=rnd(12,60);p[i*3+2]=CZ+rnd(-38,34);k.setHSL([.12,.95,.5,.08,.75,.14][i%6],1,rnd(.45,.68));k.toArray(c,i*3);q.push([rnd(1.4,3.4),rnd(TAU)])}g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3));const m=new T.Points(g,new T.PointsMaterial({size:.24,vertexColors:true,fog:false,toneMapped:false}));m.frustumCulled=false;m.visible=false;scene.add(m);return{m,upd(t,dt){if(!m.visible)return;for(let i=0;i<n;i++){p[i*3+1]-=q[i][0]*dt;p[i*3]+=Math.sin(t*1.5+q[i][1])*dt*.9;if(p[i*3+1]<.05)p[i*3+1]+=rnd(24,34)}g.attributes.position.needsUpdate=true}}})();

// venue overlay: what is built, what is projected
const venue=(()=>{const g=new T.Group();g.position.set(CX,0,CZ);const wire=new T.Mesh(new T.CylinderGeometry(27.5,27.5,15,48,5,true),new T.MeshBasicMaterial({color:0x6fe0d8,wireframe:true,transparent:true,opacity:.32,fog:false}));wire.position.y=7.5;g.add(wire);const r=new T.Mesh(new T.RingGeometry(27.3,28.2,64),new T.MeshBasicMaterial({color:0x6fe0d8,side:T.DoubleSide,fog:false}));r.rotation.x=-1.57;r.position.y=.1;g.add(r);
  const lab=(t,x,y,z)=>{const cv=canvas(640,96,c=>{c.fillStyle='#1b1330e6';c.fillRect(0,0,640,96);c.fillStyle='#fbeed3';c.font='700 46px "Alegreya Sans",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(t,320,50)});const s=new T.Sprite(new T.SpriteMaterial({map:tex(cv),depthTest:false,fog:false,toneMapped:false}));s.scale.set(26,3.9,1);s.position.set(x,y,z);s.renderOrder=9;g.add(s)};
  lab('360° projection wall',0,18,-26);lab('Built ruins and trees',-24,6,2);lab('Visitors with wands',0,4.5,3);lab('Corridor of six murals',2,10,44);g.visible=false;scene.add(g);return g})();

// soft round shadows under feet and trunks stand in for real ones
{const G=new T.CircleGeometry(1,20).rotateX(-Math.PI/2),m=new T.MeshBasicMaterial({color:0x1a0a18,transparent:true,opacity:.34,depthWrite:false});const add=(g,s)=>{const o=M(G,m,0,.05,0,g);o.scale.setScalar(s);o.renderOrder=1};crowd.forEach(c=>add(c.g,.6));add(wiz.g,1);things.forEach(o=>(o.kind=='tree'||o.kind=='beast')&&add(o.g,o.kind=='tree'?1.5:.95))}
