// Rules, story beats, controls and sound.
{
const $=i=>document.getElementById(i),cv=$('c');
const ren=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});ren.outputEncoding=T.sRGBEncoding;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.25;ren.shadowMap.enabled=false;ren.shadowMap.type=T.PCFSoftShadowMap;
let qual=1;const size=()=>{ren.setPixelRatio(Math.min(devicePixelRatio,1.6)*qual);ren.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=view?(cam.aspect<1?70:42):cam.aspect<1?84:62;const port=cam.aspect<1;wand.position.x=port?.13:.3;left.position.x=port?-.15:-.36;cam.updateProjectionMatrix()};ren.shadowMap.autoUpdate=false;addEventListener('resize',()=>size());

// sound, all synthesised
let ac,out,nb,rainG,mute=false,dest=null;
const audio=()=>{if(ac){ac.resume();return}try{ac=new(window.AudioContext||webkitAudioContext)();out=ac.createGain();out.gain.value=mute?0:.55;const cp=ac.createDynamicsCompressor();out.connect(cp);cp.connect(ac.destination);nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const s=ac.createBufferSource();s.buffer=nb;s.loop=true;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=1500;f.Q.value=.3;rainG=ac.createGain();rainG.gain.value=.05;s.connect(f);f.connect(rainG);rainG.connect(out);s.start();
  for(const q of[55,82.5,110.4]){const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=q;g.gain.value=.035;o.connect(g);g.connect(out);o.start()}}catch(e){ac=null}};
const tone=(f0,f1,d,v,type='sine',dl=0)=>{if(!ac)return;const t=ac.currentTime+dl,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(dest||out);o.start(t);o.stop(t+d+.05)};
const noise=(f0,f1,d,v,dl=0)=>{if(!ac)return;const t=ac.currentTime+dl,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;s.loop=true;f.type='lowpass';f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(dest||out);s.start(t);s.stop(t+d)};
const sfx={zap(v=1){tone(900,2100,.12,.09*v);tone(1800,700,.16,.05*v,'triangle')},hit(){noise(900,200,.12,.2)},free(){[784,988,1319].forEach((f,i)=>tone(f,f*1.01,.35,.07,'sine',i*.06))},thunder(){noise(700,50,2.6,.9);noise(2500,200,.25,.5)},
  scream(){for(let i=0;i<5;i++)tone(420+i*97,120+i*23,1.7,.1,'sawtooth',i*.03);tone(1500,500,1.4,.08,'square');noise(3500,300,1.6,.5)},crash(){noise(500,60,.9,.6);tone(90,35,.6,.4)},laugh(){for(let i=0;i<6;i++)tone(230-i*14,150-i*8,.16,.14,'sawtooth',i*.19)},hurt(){for(let i=0;i<3;i++)tone(520-i*90,130-i*20,1.1,.13,'sawtooth',i*.05);tone(260,90,1.3,.2,'triangle');noise(1200,150,.5,.3)},song(){tone(180,330,1.1,.2);tone(270,500,1.2,.12,'sine',.12);tone(330,247,1.2,.16,'sine',1.1)},step(){noise(300,120,.07,.1)},
  win(){noise(5000,60,2.8,1);[262,330,392,523,659,784,1047,1319].forEach((f,i)=>{tone(f,f,2.6,.08,'triangle',.5+i*.13);tone(f*2,f*2,1.6,.03,'sine',.7+i*.13)})}};

// spoken lines: the browser's own voice where there is one, otherwise a wordless murmur
let vox=[];const SS=window.speechSynthesis,loadVox=()=>{try{vox=SS.getVoices().filter(v=>/^en/i.test(v.lang))}catch(e){}};if(SS){loadVox();SS.onvoiceschanged=loadVox}
const speak=(who,txt)=>{if(!who||mute)return;const dragon=/guardian/.test(who);if(vox.length){try{SS.cancel();const u=new SpeechSynthesisUtterance(txt);u.voice=vox.find(v=>dragon?/male|daniel|george|david|guy|ryan/i.test(v.name)&&!/female/i.test(v.name):/arthur|james|mark|fred|thomas/i.test(v.name))||vox[0];u.lang=u.voice.lang;u.pitch=dragon?.55:.8;u.rate=dragon?.95:.88;u.volume=1;SS.speak(u);if(dragon)tone(70,58,1.8,.12,'triangle');return}catch(e){}}
  txt.split(/\s+/).slice(0,14).forEach((w,i)=>{const f=(dragon?105:165)*(1+Math.sin(i*2.3)*.18);tone(f,f*.86,.17,.16,'sawtooth',i*.2);tone(f*2.6,f*2.1,.13,.05,'triangle',i*.2)})};
const hush=()=>{try{SS&&SS.cancel()}catch(e){}};

// hands
const hands=new T.Group();cam.add(hands);const sleeve=felt(0x8a3b3b),skin=felt(0xe3b288);
const wand=new T.Group();hands.add(wand);wand.position.set(.27,-.25,-.5);{const s=M(cyl,sleeve,.05,-.06,.2,wand);s.scale.set(.055,.34,.055);s.rotation.x=1.35;S(M(sph,skin,.02,0,.01,wand),.045,.04,.055);const w=M(new T.CylinderGeometry(.006,.014,.42,8),wandM,0,.06,-.17,wand);w.rotation.x=-1.25;for(let i=0;i<4;i++){const r=M(new T.TorusGeometry(.014,.004,5,10),felt(0xd9a441),0,.02+i*.012,-.04-i*.036,wand);r.rotation.x=.3}}
const tip=glow(0xc08a30,.1);tip.position.set(0,.13,-.37);wand.add(tip);const wl=new T.PointLight(0xffd9a0,.5,11);wl.position.set(.27,-.15,-1.2);cam.add(wl);
const left=new T.Group();hands.add(left);left.position.set(-.34,-.27,-.55);{const s=M(cyl,sleeve,-.04,-.07,.2,left);s.scale.set(.055,.34,.055);s.rotation.x=1.35;S(M(sph,skin,0,0,0,left),.05,.035,.06)}const am=amulet();am.scale.setScalar(.5);am.position.set(.01,.1,0);left.add(am);
const am2=amulet();am2.scale.setScalar(1.5);am2.visible=false;scene.add(am2);

// state
let ghp=100,gdown=0,strikeT=0,kick=V3(0,0,0),dam=0,mR0=38,mRT=38,cross=0,callT=0,ma=Math.PI,mk1=1,mkT=1,moveT=0,dmg=0,lostT=0,mR=38,mH=10.5,flyS=1,gv=V3(0,0,0),coil=0;
const move=()=>{if(mkT==0)return;mkT=0;dmg=0;fromMon(sfx.crash);after(1.9,()=>{if(st!='fight')return;ma+=(rnd()<.5?1:-1)*rnd(1.7,3.1);mon.upd.air=phase>1?1:0;mH=phase>1?rnd(20,30):10.5;mR=rnd()<.68?rnd(58,76):rnd(24,28);mRT=mR>50?rnd(23,27):rnd(50,66);mkT=1;moveT=time+[0,14,12,1e9][phase];after(.5,()=>{screamT=1.4;fromMon(sfx.scream)})})};
let st='menu',paused=true,time=0,q=[],lines=[],lineT=0,phase=0,hp=0,inv=0,shake=0,grey=0,flash=0,nextBolt=3,calm=0,open=0,spitT=4,sameT=0,screamT=0,gx=0,lunge=0,view=false,capT=0,talked=0,giveT=-1,swell=1,bolts=[],blobs=[],debris=[],endT=0,joy=0,near=null;
const strike=()=>{screamT=1.1;fromMon(sfx.scream);const m=mon.g.position;for(let i=0;i<16;i++)after(i*.03,()=>{const o=M(box,sameM,m.x+rnd(-4,4),m.y+rnd(-4,4),m.z+rnd(-4,4),scene);o.scale.setScalar(rnd(.5,1));debris.push({m:o,v:V3(0,0,0),t:1.6,home:3.2,own:1})});
  after(.75,()=>{if(st!='fight')return;ghp-=phase==3?17:13;kick.copy(guard.pos).sub(mon.g.position).setY(rnd(-.5,.3)).normalize().multiplyScalar(34);sfx.hurt();shake=Math.max(shake,.35);for(let i=0;i<4;i++){const p=guard.pts[rnd(90)|0];puff(p,i%2?0x1f8a8a:0x777777,8)}
    guard.patches.filter(p=>!p.same).sort(()=>Math.random()-.5).slice(0,phase==3?3:2).forEach(p=>{p.imm=0;make(p)});if(ghp<=0&&!gdown)fall();else if(rnd()<.4){cutLines();say('The sky guardian',ghp<45?'I cannot take much more…':'It bit me! The grey is spreading!',2.4)}})};
const fall=()=>{ghp=0;gdown=time;cutLines();say('The sky guardian','I am falling… shoot the grey off me!',4);G('The guardian is down! Shoot the grey blocks off its body so it can fly again.');guard.patches.forEach(p=>{p.imm=0;make(p)});after(2.2,()=>{if(gdown){sfx.crash();shake=1.1;puff(guard.pos.clone(),0xa08a70,18)}})};
const rise=()=>{gdown=0;ghp=62;kick.set(0,26,0);sfx.song();cutLines();say('The sky guardian','I can fly again! Together now!',3);G('It keeps moving. Find it, hit it, and free the grey things.');strikeT=time+9};
const HP=78,P={x:0,z:0,yaw:0,pitch:0,cd:0,bob:0,vx:0,vz:0};
const after=(s,f)=>q.push([time+s,f]),say=(who,txt,d=3.4)=>lines.push([who,txt,d]),goal=t=>$('goal').textContent=t;
const cutLines=()=>{lines=[];lineT=0};

// controls
const K={},mouse={x:0,y:0,down:false},tch={};let locked=false;
const lock=()=>{};
document.addEventListener('pointerlockchange',()=>{const was=locked;locked=document.pointerLockElement===cv;flow=0;lastBig=0;pend.x=pend.y=0;if(was&&!locked&&st!='menu'&&st!='end'&&!view)pause()});
addEventListener('keydown',e=>{if(paused)return;K[e.code]=1;if(/Arrow|Space/.test(e.code))e.preventDefault();if(e.code=='KeyV')setView(!view);if(e.code=='KeyM'){mute=!mute;if(out)out.gain.value=mute?0:.55;if(mute)hush()}if(e.code=='Escape')pause();if(e.code=='KeyE')give()});
addEventListener('keyup',e=>K[e.code]=0);addEventListener('blur',()=>{for(const k in K)K[k]=0;mouse.down=false});
const fireB=$('fire'),stick=$('stick'),knob=$('knob'),inFire=e=>{const b=fireB.getBoundingClientRect();return Math.hypot(e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2)<b.width*.68};
const firing=()=>{mouse.down=Object.values(tch).some(t=>t.f);fireB.classList.toggle('on',mouse.down)};
cv.addEventListener('pointerdown',e=>{if(paused)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}
  const f=inFire(e),l=!f&&e.clientX<innerWidth*.46&&!Object.values(tch).some(t=>t.l);tch[e.pointerId]={l,f,x:e.clientX,y:e.clientY,dx:0,dy:0};
  if(l){stick.style.left=e.clientX+'px';stick.style.top=e.clientY+'px';stick.classList.add('on');knob.style.transform=''}if(f)give();firing()});
const lift=e=>{const t=tch[e.pointerId];if(!t)return;delete tch[e.pointerId];if(t.l){stick.classList.remove('on');stick.style.left=stick.style.top='';knob.style.transform=''}firing()};
addEventListener('pointerup',lift);addEventListener('pointercancel',lift);
for(const n of['gesturestart','contextmenu','dblclick'])document.addEventListener(n,e=>e.preventDefault());
document.addEventListener('touchmove',e=>{if(!paused)e.preventDefault()},{passive:false});
const pend={x:0,y:0};let flow=0,lastBig=0,px=null,py=0;
const turn=(dx,dy,k)=>{pend.x+=dx*k;pend.y+=dy*k};
let swing=0;const applyLook=dt=>{if(swing){const s=Math.sign(swing)*Math.min(Math.abs(swing),dt*5);P.yaw+=s;swing-=s}const a=1-Math.exp(-dt*34);P.yaw-=pend.x*a;P.pitch=clamp(P.pitch-pend.y*a,-1.1,1.25);pend.x*=1-a;pend.y*=1-a};
addEventListener('pointermove',e=>{const t=tch[e.pointerId];if(t){if(t.l){const mx=e.clientX-t.x,my=e.clientY-t.y,q=Math.min(1,46/(Math.hypot(mx,my)||1));t.dx=mx;t.dy=my;knob.style.transform=`translate(${mx*q}px,${my*q}px)`}else{turn(e.clientX-t.x,e.clientY-t.y,.0062);t.x=e.clientX;t.y=e.clientY}return}return;
  mouse.x=e.clientX/innerWidth*2-1;mouse.y=1-e.clientY/innerHeight*2;if(paused||view){px=null;return}
  if(locked){const mx=e.movementX,my=e.movementY,m=Math.hypot(mx,my);if(m>45&&m>flow*5+25&&lastBig<2){lastBig++;return}lastBig=0;flow+=(m-flow)*.35;turn(mx,my,.0022)}
  else{if(px!==null)turn(e.clientX-px,e.clientY-py,.0036);px=e.clientX;py=e.clientY}});
document.addEventListener('mouseleave',()=>{px=null;mouse.x=mouse.y=0});
// turn the phone itself to look around, where the browser allows it
let gyro=false,gl=null;const gE=new T.Euler(),gQ=new T.Quaternion(),gR=new T.Quaternion(),gX=new T.Quaternion(-Math.SQRT1_2,0,0,Math.SQRT1_2),gF=V3(0,0,0),gZ=V3(0,0,1),rd=Math.PI/180;
const onGyro=e=>{if(e.alpha===null||e.beta===null)return;$('gy').hidden=false;if(!gyro||paused||view){gl=null;return}gE.set(e.beta*rd,e.alpha*rd,-e.gamma*rd,'YXZ');gQ.setFromEuler(gE).multiply(gX).multiply(gR.setFromAxisAngle(gZ,-((screen.orientation&&screen.orientation.angle)||window.orientation||0)*rd));gF.set(0,0,-1).applyQuaternion(gQ);const y=Math.atan2(-gF.x,-gF.z),p=Math.asin(clamp(gF.y,-1,1));
  if(gl&&Math.abs(gF.y)<.96){let d=y-gl[0];d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(d)<.6)P.yaw+=d;P.pitch=clamp(P.pitch+p-gl[1],-1.1,1.25)}gl=[y,p]};
const askGyro=()=>{const D=window.DeviceOrientationEvent;if(!D)return Promise.resolve(false);if(D.requestPermission)return D.requestPermission().then(s=>{if(s=='granted'){addEventListener('deviceorientation',onGyro);return true}return false}).catch(()=>false);return Promise.resolve(true)};
if(window.DeviceOrientationEvent){if(DeviceOrientationEvent.requestPermission){if(self===top)$('gy').hidden=false}else addEventListener('deviceorientation',onGyro)}
const free=()=>!locked&&!matchMedia('(pointer:coarse)').matches;

const pause=()=>{if(st=='menu'||paused)return;paused=true;hush();if(document.pointerLockElement)0;$('mt').textContent='Paused';$('mp').textContent='The city waits for you.';$('play').textContent='Continue';menu(true)};
const menu=o=>{for(const k in tch)delete tch[k];firing();stick.classList.remove('on');$('menu').hidden=!o;$('hud').classList.toggle('on',!o);$('hud').classList.toggle('f',$('boss').style.display=='block')};
const setView=o=>{view=o;size();things.forEach(t=>t.kind=='far'&&(t.g.visible=!o));rain.m.visible=!o&&st!='end';venue.visible=o;$('bv').textContent=o?'Back':'Venue';city.visible=!o;hands.visible=!o;$('x').style.display=o?'none':'';if(o)goal('The room from above.');else goal(goalNow)};
$('bp').onclick=()=>pause();$('bv').onclick=()=>setView(!view);
$('bs').onclick=()=>{mute=!mute;if(out)out.gain.value=mute?0:.55;if(mute)hush();$('bs').textContent=mute?'Sound off':'Sound on'};
$('gy').onclick=()=>{if(gyro){gyro=false;$('gy').textContent='Turn phone to look: off';return}askGyro().then(o=>{gyro=o;$('gy').textContent=o?'Turn phone to look: on':'Motion is not available here'})};
$('find').onclick=()=>{if(mk1>.4)swing=bear()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();ac&&ac.suspend()}});
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();paused=true;$('mt').textContent='The picture stopped';$('mp').textContent='The phone ran out of graphics memory. Reload the page to start again.';menu(true)});
let goalNow=''
;const G=t=>{goalNow=t;if(!view)goal(t)};

const reset=()=>{q=[];cutLines();$('say').style.opacity=0;setView(false);phase=0;hp=0;shake=grey=flash=open=joy=0;swell=1;talked=0;giveT=-1;screamT=0;lunge=0;blobs.forEach(b=>scene.remove(b.m));bolts.forEach(b=>scene.remove(b.m));debris.forEach(b=>scene.remove(b.m));blobs=[];bolts=[];debris=[];
  mon.reset();ma=Math.PI;mk1=mkT=1;mH=10.5;mR=38;mRT=27;ghp=100;gdown=0;dam=0;strikeT=0;kick.set(0,0,0);blds.forEach(o=>{o.same=false;o.imm=0});city.userData.reset();$('gb').style.width='100%';dmg=lostT=0;mon.upd.k=1;mon.upd.air=0;$('find').textContent='';guard.g.visible=false;guard.patches.forEach(p=>{p.same=false;p.m.visible=false});things.forEach(o=>{o.same=false;o.sm.visible=false;o.real.visible=true;o.imm=0;o.pop=1});ruins.forEach(r=>{r.falling=false;r.fall=0;r.g.rotation.x=0;r.g.position.y=0});murals.forEach(m=>m.seen=0);
  glitter.m.visible=false;rain.m.visible=true;if(rainG)rainG.gain.value=.05;wiz.g.visible=true;wiz.l.color.set(0xc070ff);wiz.l.distance=9;wiz.l.intensity=1.4;guard.li.intensity=0;wiz.g.position.set(CX,0,CZ-3);wiz.g.rotation.set(0,0,0);wiz.arms.forEach(a=>a.rotation.x=.9);left.visible=true;am.visible=true;am2.visible=false;$('boss').style.display='none';scene.fog.density=.026;Object.assign(P,{x:0,z:0,yaw:0,pitch:0});crowd.forEach((c,i)=>{const o=pathAt(prog(P.x,P.z)+off[i][0],off[i][1]);c.g.position.set(o.x,0,o.z)})};
const start=(at)=>{audio();try{SS&&SS.speak(new SpeechSynthesisUtterance(' '))}catch(e){}try{const d=document.documentElement;const q=d.requestFullscreen&&d.requestFullscreen();q&&q.catch&&q.catch(()=>{})}catch(e){}swing=0;reset();paused=false;st='walk';menu(false);lock();G('Follow the paintings to the centre of the city.');say('','You hold the amulet. Do not let go of it.',4);
  if(at){P.x=12;P.z=at==3?-79:-64;st='walk';crowd.forEach((c,i)=>{const o=spot(i);c.g.position.set(o.x,0,o.z)});cutLines()}if(at==3){st='wizard';talked=2;P.z=-85;P.pitch=.05;give(true)}};
$('play').onclick=()=>{if(st!='menu'&&st!='end'){paused=false;menu(false);audio();lock()}else start()};$('j2').onclick=()=>start(2);$('j3').onclick=()=>start(3);

// path following for the other visitors
const seg=[];let LEN=0;for(let i=0;i<PATH.length-1;i++){const[a,b]=PATH[i],[c,d]=PATH[i+1],l=Math.hypot(c-a,d-b);seg.push([a,b,(c-a)/l,(d-b)/l,l,LEN]);LEN+=l}
const pathAt=(s,lat)=>{for(const g of seg)if(g[5]&&Math.abs(s-g[5])<2.6)s=g[5]+(lat>1.25?-2.6:2.6);s=clamp(s,0,LEN);const g=seg.find(g=>s<=g[5]+g[4])||seg[seg.length-1],k=s-g[5];return{x:g[0]+g[2]*k-g[3]*lat,z:g[1]+g[3]*k+g[2]*lat}};
const prog=(x,z)=>{let b=1e9,r=0;for(const g of seg){const k=clamp((x-g[0])*g[2]+(z-g[1])*g[3],0,g[4]),d=Math.hypot(x-g[0]-g[2]*k,z-g[1]-g[3]*k);if(d<b){b=d;r=g[5]+k}}return r};
const off=[[2.2,1.9],[7,-1.6],[8.6,1.2],[10,-1.2],[-2,1.2],[-3.2,-1.1],[-4.6,.8],[2,-1.9],[-6,0]];
const spot=i=>{const a=(i-4)*.36+(i%2?.12:0),r=i%2?9.5:6.5;return{x:CX+Math.sin(a)*r*(1.25),z:CZ+2+Math.cos(a)*r*.75}};

// the handover
const give=force=>{if(st!='wizard'||giveT>=0||talked<2)return;if(!force&&Math.hypot(P.x-wiz.g.position.x,P.z-wiz.g.position.z)>4.2)return;giveT=0;cutLines();am.visible=false;am2.visible=true;am.getWorldPosition(am2.position);if(force)am2.position.set(P.x-.3,1.4,P.z-.6);tone(660,990,.6,.12);
  after(.9,()=>{say('The wizard','At last.',1.8);G('')});after(2,()=>{left.visible=false;sfx.laugh();st='betray';flash=1;sfx.thunder();say('The wizard','I have what I wanted. This world is mine now!',3.4)});
  after(5.2,()=>say('The wizard','Come, my Sameness. Make them all alike!',3.2));after(6.4,()=>{mon.g.visible=true;sfx.crash();shake=1;scene.fog.density=.012});after(9.2,()=>{scream();am2.visible=false;wiz.g.visible=false;wiz.l.color.set(0xcfd8ff);wiz.l.distance=40;$('boss').style.display='block';$('hud').classList.add('f');beginPhase(1)});
  after(13,()=>{guard.g.visible=true;gx=0;callT=time+19;guard.place(V3(CX-50,52,CZ+30),V3(.7,-.25,-.7));sfx.song();say('The sky guardian','Friends! Raise your wands. Shoot at it, all of you!',4);say('The sky guardian','And hit the grey things. Your light gives them back to themselves.',4.4)})};
const fromMon=f=>{if(ac&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=clamp(-Math.sin(bear()),-1,1)*.9;p.connect(out);dest=p}f();dest=null};
const bear=()=>{const a=Math.atan2(-(mon.g.position.x-P.x),-(mon.g.position.z-P.z))-P.yaw;return Math.atan2(Math.sin(a),Math.cos(a))};
const scream=()=>{screamT=1.9;fromMon(sfx.scream);shake=Math.max(shake,.9)};
const bitten=()=>guard.patches.filter(p=>p.same);
const pool=()=>phase==1?[...things.filter(o=>o.kind=='tree'||o.kind=='beast'),...blds.filter((o,i)=>i%2==0),...bitten()]:phase==2?[...things.filter(o=>o.kind=='bird'||o.kind=='far'),...blds,...bitten()]:[...guard.patches,...things.filter(o=>o.kind=='bird'),...blds.filter((o,i)=>i%2)];
const make=(o)=>{if(o.same||o.imm>time)return;o.same=true;o.pop=0;if(o.kind=='patch')o.m.visible=true;else if(o.kind=='bld')o.fam.forEach((b,i)=>after(i*.12,()=>{if(o.same)b.vT=1}));else{o.sm.visible=true;o.real.visible=false}puff(posOf(o),0x9a9a9a,6)};
const unmake=(o,by)=>{o.same=false;o.pop=0;o.imm=time+rnd(7,13);if(o.kind=='patch'){o.m.visible=false;ghp=Math.min(100,ghp+7)}else if(o.kind=='bld')o.fam.forEach((b,i)=>after(i*.12,()=>{if(!o.same){b.vT=0;b.cT=0;if(b.vox)puff(V3(b.x,8,b.z),null,5)}}));else{o.sm.visible=false;o.real.visible=true}puff(posOf(o),null,12);if(by)sfx.free()};
const posOf=(o,v=V3(0,0,0))=>{if(o.kind=='patch')return o.m.getWorldPosition(v);v.copy(o.g.position);v.y+=o.c||0;return v};
const beginPhase=n=>{phase=n;hp=HP;inv=time+6;moveT=time+(n==1?17:1e9);if(n>1)move();sameT=time+3;$('bars').querySelectorAll('u').forEach((u,i)=>u.style.width=i<n-1?'0%':'100%');
  if(n==1){st='fight';G('It keeps moving. Find it, hit it, and free the grey things.');let k=0;ruins.filter(r=>!r.back).forEach((r,i)=>{if(i%2)after(.6+k++*.5,()=>{r.falling=true;sfx.crash();shake=Math.max(shake,.45);puff(r.g.position.clone().setY(3),0xa08a70,10)})})}
  if(n==2){say('The sky guardian','It is taking the sky! Look up, look behind you!',3.2);G('It fights in the sky now, and the whole city is turning grey. Look all around you.')}
  if(n==3){say('The sky guardian','It has me… do not stop…',3.6);G('It has caught the guardian. Shoot the grey blocks off it!')}
  const p=pool().sort(()=>Math.random()-.5);p.slice(0,Math.ceil(p.length*.6)).forEach((o,i)=>after(1+i*.16,()=>phase==n&&make(o)))};
const hurt=d=>{if(st!='fight'||time<inv||mk1<.6)return false;const p=pool(),f=p.filter(o=>o.same).length/p.length;{const q=d*(1-.8*f);hp-=q;dmg+=q;if(phase<3&&(dmg>34||time>moveT))move()}const u=$('bars').querySelectorAll('u')[phase-1];if(u)u.style.width=Math.max(0,hp/HP*100)+'%';if(hp<=0){if(phase<3){scream();after(.2,()=>0);pool().forEach(o=>o.same&&rnd()<.6&&unmake(o));beginPhase(phase+1)}else die()}return true};
const die=()=>{st='dying';mkT=1;ma=P.yaw+Math.PI;mH=17;$('find').textContent='';cutLines();$('boss').style.display='none';G('');scream();after(1.4,scream);after(3.4,()=>{mon.burst();sfx.win();shake=1.6;$('white').style.opacity=1;st='end';endT=time;glitter.m.visible=true;rain.m.visible=false;if(rainG)rainG.gain.value=0;blobs.forEach(b=>scene.remove(b.m));blobs=[];blds.forEach((o,i)=>after(.4+i*.12,()=>{if(o.same)unmake(o);o.fam.forEach(b=>{b.vT=0;b.cT=0})}));ghp=100;gdown=0;[...things,...guard.patches].forEach((o,i)=>o.same&&after(.3+i*.05,()=>o.same&&unmake(o)))});
  after(6.5,()=>{sfx.song();say('The sky guardian','I am free. Look around you: nothing here is alike.',5)});after(17,()=>{if(st!='end')return;paused=false;if(document.pointerLockElement)document.exitPointerLock();$('mt').textContent='Nothing here is alike';$('mp').textContent='The Sameness is gone and the city has its colours back.';$('play').textContent='Play again';menu(true)})};

// projectiles
const bm=new T.MeshBasicMaterial({color:0xfff0c0,fog:false});
const shoot=(from,to,hit,mine)=>{const m=new T.Group();m.add(glow(0xffc050,mine?1:.75));const s=M(sph,bm,0,0,0,m);s.scale.set(.05,.05,.5);m.position.copy(from);m.lookAt(to);m.scale.setScalar(.04);scene.add(m);const d=from.distanceTo(to);bolts.push({m,a:from.clone(),b:to.clone(),t:0,d:Math.max(.05,d/75),hit,mine})};
const puff=(p,col,n)=>{for(let i=0;i<n;i++){const m=new T.Mesh(box,new T.MeshBasicMaterial({color:col??COL[rnd(7)|0]}));m.position.copy(p);m.scale.setScalar(rnd(.1,.3));scene.add(m);debris.push({m,v:V3(rnd(-4,4),rnd(1,7),rnd(-4,4)),t:rnd(.6,1.2)})}};
const ray=new T.Ray(),tmp=V3(0,0,0),tmp2=V3(0,0,0);
const target=()=>{let best=null,bd=1e9;const test=(p,r,o)=>{tmp2.copy(p).sub(ray.origin);const a=tmp2.dot(ray.direction);if(a<0)return;const d=Math.sqrt(Math.max(0,tmp2.lengthSq()-a*a));const rr=r+a*.03;if(d<rr&&a-r<bd){bd=a-r;best={o,p:ray.at(Math.max(.5,a-Math.sqrt(rr*rr-d*d)*.8),V3(0,0,0))}}};
  if(st=='fight'){for(const b of blobs)test(b.m.position,1.1,{blob:b});for(const o of things)if(o.same)test(posOf(o,tmp),o.r,o);for(const o of blds)if(o.same)test(posOf(o,tmp),o.r,o);for(const o of guard.patches)if(o.same)test(posOf(o,tmp),o.r,o);if(mon.g.visible&&mk1>.5)test(mon.g.position,11.4,{mon:1})}return best};
const land=(b)=>{const h=b.hit;if(!h)return;if(h.mon){mon.splash(b.b);const ok=hurt(b.mine?1:.16);if(b.mine){sfx.hit();if(ok)mark()}}else if(h.blob){const i=blobs.indexOf(h.blob);if(i>=0){scene.remove(h.blob.m);blobs.splice(i,1);puff(b.b,0x999999,8);b.mine&&mark()}}else if(h.same){unmake(h,b.mine);b.mine&&mark()}};
let mk=0;const mark=()=>{mk=.12;$('x').classList.add('hit')};

const canStand=(x,z)=>{if(st!='walk'&&st!='wizard')return inPlaza(x,z,13);return inPlaza(x,z,18)||(inBox(x,z,1.9)&&!(z<-86))};
const ease=x=>x*x*(3-2*x);
const step=dt=>{time+=dt;for(let i=q.length;i--;)if(q[i]&&q[i][0]<=time){const f=q[i][1];q.splice(i,1);f()}
  // dialogue
  if(lineT>0){lineT-=dt;if(lineT<=0)$('say').style.opacity=0}else if(lines.length){const[w,t,d]=lines.shift(),e=$('say');e.textContent='';if(w){const b=document.createElement('b');b.textContent=w;e.append(b)}e.append(t);e.style.opacity=1;lineT=d;speak(w,t)}
  if(st=='fight'&&guard.g.visible&&time>callT&&!lines.length&&lineT<=0){callT=time+rnd(9,13);const p=pool(),n=p.filter(o=>o.same).length/p.length,b=Math.abs(bear());
    say('The sky guardian',mk1<.5?'It is hiding. Turn around, find it!':b>1.6?'Behind you! Shoot it, now!':phase==3&&n>.3?'Shoot the grey off my back!':n>.45?'Too much is grey. Set them free, then strike!':['Shoot it! Shoot with me!','I am holding it. Fire, all of you!','It is weak now. Do not stop!'][rnd(3)|0],2.8)}
  // look and walk
  if(free()&&!view&&!paused){const e=v=>Math.sign(v)*Math.max(0,Math.abs(v)-.8)/.2;P.yaw-=e(mouse.x)*2.2*dt}
  let f=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0),s=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0);for(const i in tch)if(tch[i].l){const d=Math.hypot(tch[i].dx,tch[i].dy),q=d<7?0:Math.min(1,(d-7)/36)/d;f=-tch[i].dy*q;s=tch[i].dx*q}
  const n=Math.hypot(f,s)||1,sp=(K.ShiftLeft?6.2:4.3)*(1-.5*clamp(grey))*(giveT>=0&&st=='wizard'?0:1);f/=Math.max(1,n);s/=Math.max(1,n);const sy=Math.sin(P.yaw),cy=Math.cos(P.yaw);const vx=(-sy*f+cy*s)*sp,vz=(-cy*f-sy*s)*sp;P.vx=lerp(P.vx,view?0:vx,1-Math.exp(-dt*10));P.vz=lerp(P.vz,view?0:vz,1-Math.exp(-dt*10));
  const block=st=='wizard'&&giveT<0,wd=(x,z)=>!block||Math.hypot(x-wiz.g.position.x,z-wiz.g.position.z)>1.9;const nx=P.x+P.vx*dt,nz=P.z+P.vz*dt;if(canStand(nx,P.z)&&wd(nx,P.z))P.x=nx;if(canStand(P.x,nz)&&wd(P.x,nz))P.z=nz;
  if(st!='walk'&&st!='wizard'&&!inPlaza(P.x,P.z,13)){P.x=lerp(P.x,CX,dt);P.z=lerp(P.z,CZ,dt)}
  const mv=Math.hypot(P.vx,P.vz),ob=P.bob;P.bob+=mv*dt*1.7;if(Math.floor(ob/Math.PI)!=Math.floor(P.bob/Math.PI)&&mv>1)sfx.step();
  // corridor story
  if(st=='walk'){near=murals.reduce((a,m)=>{const d=Math.hypot(m.p.x-P.x,m.p.z-P.z);return d<a[0]?[d,m]:a},[1e9,null]);const[d,m]=near;lamp.position.copy(m.p).addScaledVector(m.n,1.9);lamp.position.y=3.6;if(d<7.5&&!m.seen){m.seen=1;cutLines();say('',m.t,4.6);tone(392,392,1.4,.07);tone(587,587,1.6,.05,'sine',.2)}
    if(inPlaza(P.x,P.z,23)){st='wizard';flash=1;sfx.thunder();cutLines();say('The wizard','You came. And you brought it.',3);G('Walk up to the wizard.');talked=1}}
  if(st=='wizard'){const d=Math.hypot(P.x-wiz.g.position.x,P.z-wiz.g.position.z);lamp.position.set(CX+3,4,CZ);if(talked==1&&d<13){talked=2;say('The wizard','Come closer. Give it to me, and we will put everything right.',4)}if(talked==2&&d<4.2&&giveT<0)G('Tap the button to give him the amulet.')}
  if(st!='walk'&&st!='wizard')lamp.position.set(CX,6,CZ-4);
  {const n=st=='wizard'&&talked==2&&giveT<0&&Math.hypot(P.x-wiz.g.position.x,P.z-wiz.g.position.z)<4.2?'Give':'Shoot';if(fireB.textContent!=n)fireB.textContent=n}
  // wizard
  {const w=wiz.g,a=Math.atan2(P.x-w.position.x,P.z-w.position.z);w.position.y=Math.abs(Math.sin(time*1.6))*.04;wiz.h.rotation.z=Math.sin(time*1.3)*.07;if(st=='walk'||st=='wizard'){w.rotation.y=a;wiz.arms[1].rotation.x=lerp(wiz.arms[1].rotation.x,talked>1?.05:.9,dt*3)}
   if(giveT>=0){giveT+=dt;tmp.set(.36,2,.98).applyMatrix4(w.matrixWorld);am2.position.lerp(tmp,1-Math.exp(-dt*(giveT<.9?3:14)));if(st!='wizard'&&w.visible){wiz.arms.forEach(q=>q.rotation.x=lerp(q.rotation.x,-1.1+Math.sin(time*9)*.12,dt*6));if(giveT<4.6){w.position.z-=dt*6.4;w.position.x+=dt*1.6;w.position.y=Math.abs(Math.sin(time*11))*.3}else if(giveT>7.4){w.position.x+=dt*7;w.rotation.y=1.3}}}}
  if(wiz.g.visible)wiz.l.position.copy(wiz.g.position).add(tmp.set(0,2.9,1.1));else{wiz.l.position.copy(mon.g.position).lerp(tmp.set(CX,6,CZ),.4);wiz.l.intensity=mon.g.visible?mon.l.intensity:0}
  // visitors
  const pg=prog(P.x,P.z),fight=st!='walk'&&st!='wizard';crowd.forEach((c,i)=>{const g=c.g.position,past=P.z<-60&&pg>LEN-30;const o=fight||past?spot(i):pathAt(Math.min(pg+off[i][0],LEN-20),off[i][1]);if(st=='wizard'&&giveT<0&&Math.abs(o.x-CX)<1.6)o.x+=2.4;const dx=o.x-g.x,dz=o.z-g.z,d=Math.hypot(dx,dz),v=Math.min(d*2.2,5.2);if(d>.12){g.x+=dx/d*v*dt;g.z+=dz/d*v*dt}
    const px=g.x-P.x,pz=g.z-P.z,pd=Math.hypot(px,pz);if(pd<1.1&&pd>.01){g.x+=px/pd*dt*3;g.z+=pz/pd*dt*3}
    c.walk+=v*dt*3;c.legs.forEach((l,j)=>l.rotation.x=Math.sin(c.walk+j*Math.PI)*.5*clamp(v));g.y=Math.abs(Math.sin(c.walk))*.05*clamp(v);let fa=v>.6?Math.atan2(dx,dz):st=='wizard'?Math.atan2(wiz.g.position.x-g.x,wiz.g.position.z-g.z):st=='walk'&&near[1]?Math.atan2(near[1].p.x-g.x,near[1].p.z-g.z):c.face??Math.PI;
    if(st=='fight'&&time>inv-1){c.cd-=dt;if(c.cd<0){c.cd=rnd(.9,1.9);let t=null,p=null;const pl=i%2?pool().filter(o=>o.same):[];if(pl.length&&rnd()<.42){t=pl[rnd(pl.length)|0];p=posOf(t)}else if(mk1>.6){t={mon:1};p=mon.g.position.clone().add(V3(rnd(-5,5),rnd(-5,6),rnd(-5,5)));p.lerp(tmp.set(CX,2,CZ),.2)}else{c.face=(c.face??Math.PI)+rnd(-1.4,1.4);c.cd=.7}if(p){c.aim=p;c.face=Math.atan2(p.x-g.x,p.z-g.z);c.tip.getWorldPosition(tmp);shoot(tmp,p,t,false);if(i%3==0)sfx.zap(.22)}}if(v<.6)fa=c.face??Math.PI}
    if(st=='end')c.arm.rotation.x=-1.4+Math.sin(time*6+i)*.35;else c.arm.rotation.x=lerp(c.arm.rotation.x,fight&&c.aim?-.45:.35,dt*6);let da=fa-c.g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));c.g.rotation.y+=da*Math.min(1,dt*7)});
  // creatures
  for(const o of things){o.pop=Math.min(1,o.pop+dt*3);const k=ease(o.pop)*(1+.25*Math.sin(o.pop*Math.PI)),g=o.g;g.scale.setScalar(Math.max(.02,k));
    if(o.kind=='bird'){const a=time*o.sp+o.ph;let x=CX+Math.sin(a)*o.R,z=CZ+Math.cos(a)*o.R,y=o.h+Math.sin(time*.8+o.ph)*1.2;if(o.same&&guard.g.visible){const G=guard.pos,b=time*1.1*Math.sign(o.sp)+o.ph;x=G.x+Math.sin(b)*(6+Math.sin(time+o.ph)*2.5);z=G.z+Math.cos(b)*7;y=G.y+Math.sin(time*1.7+o.ph)*3}tmp.set(x,y,z);const dx=x-g.position.x,dz=z-g.position.z;g.position.lerp(tmp,1-Math.exp(-dt*2));if(!o.same&&dx*dx+dz*dz>1e-5)g.rotation.y=Math.atan2(dx,dz);else g.rotation.y+=dt;const w=Math.sin(time*9+o.ph)*.6;o.w[0].rotation.z=w;o.w[1].rotation.z=-w}
    else if(o.kind=='beast'){if(!o.same)g.position.y=Math.abs(Math.sin(time*2.4+o.ph))*(st=='end'?.7:.12);else g.position.y=0;o.real.rotation.z=Math.sin(time*2+o.ph)*.06}
    else if(o.kind=='tree')o.real.rotation.z=Math.sin(time*1.1+o.ph)*.035;else g.position.y=o.home.y+Math.sin(time*.4+o.ph)*1.1;
    if(o.same&&st=='fight'&&guard.g.visible&&o.kind!='far'){o.shot-=dt;if(o.shot<0){o.shot=rnd(3,7);const m=M(box,sameM,0,0,0,scene);m.scale.setScalar(.35);posOf(o,m.position);debris.push({m,v:V3(0,0,0),t:3,home:1,own:1})}}}
  // ruins
  for(const r of ruins)if(r.falling&&r.fall<1){r.fall=Math.min(1,r.fall+dt*1.1);r.g.rotation.x=-r.fall*r.fall*1.35;r.g.position.y=-r.fall*.7}
  // guardian: steers its head, the long body follows the trail
  if(guard.g.visible){gx+=dt;const end=st=='end',grip=st=='fight'?bitten().length/10:0,p=guard.pos,m=mon.g.position;let sp=end?13:20-grip*9;
    if(st=='fight'){if(!strikeT)strikeT=time+6;if(time>strikeT&&time>inv&&mk1>.9&&!gdown){strikeT=time+[0,8.5,7,5.5][phase];strike()}if(!gdown)ghp=clamp(ghp+(grip?-grip*3.2:1.2)*dt,1,100);else if(time-gdown>7.5&&(grip<=.2||time-gdown>24))rise()}
    dam=lerp(dam,clamp(1-ghp/100),dt*2.5);$('gb').style.width=Math.max(0,ghp)+'%';if(dam>.3&&rnd()<dt*dam*9)puff(guard.pts[rnd(100)|0],rnd()<.6?0x7a7a7a:0x1f8a8a,2);
    const coiling=!end&&(phase==3||(gx%17)<10)&&mk1>.5&&mon.g.visible;
    if(coiling){const R=14.5,a=Math.atan2(p.x-m.x,p.z-m.z)+.75;tmp.set(m.x+Math.sin(a)*R,Math.max(5,m.y+Math.sin(gx*.9)*8),m.z+Math.cos(a)*R);coil-=dt;if(coil<0&&p.distanceTo(m)<17){coil=rnd(.8,1.6);tmp2.copy(p).lerp(m,.35);mon.splash(tmp2);if(rnd()<.3)fromMon(sfx.hit)}}
    else{const R=end?17:27,a=Math.atan2(p.x-CX,p.z-CZ)+.6;tmp.set(CX+Math.sin(a)*R,(end?12:19)+Math.sin(gx*.7)*(end?3.5:6),CZ+Math.cos(a)*R)}
    if(gdown){const a=Math.atan2(p.x-CX,p.z-CZ)+.55;tmp.set(CX+Math.sin(a)*15.5,1.7,CZ+Math.cos(a)*15.5);sp=time-gdown<2.2?20:time-gdown<4.6?9*(1-(time-gdown-2.2)/2.4)+.25:.25}
    tmp.sub(p).normalize();guard.dir.lerp(tmp,1-Math.exp(-dt*2.6)).normalize();p.addScaledVector(guard.dir,sp*dt);p.addScaledVector(kick,dt);kick.multiplyScalar(Math.exp(-dt*2.2));const lo=gdown?1.6:5;if(p.y<lo)p.y=lo;guard.upd(gx*(gdown?.5:1),grip,dam)}
  // monster: sinks or scatters, then forms again somewhere else around the visitors
  if(mon.g.visible){const m=mon.g;if(st!='end'){mk1=clamp(mk1+(mkT?1:-1)*dt/1.1);if(st=='fight'&&time>moveT&&phase<3)move();if(st=='fight'&&phase==3&&mkT){if(rnd()<dt*.12)flyS*=-1;ma+=flyS*dt*.27;mH=25+Math.sin(time*.6)*6}else if(st=='fight'&&mkT)ma+=Math.sin(time*.5)*dt*.09;
      if(st=='fight'&&mkT&&time>inv-4){if(phase==3){mRT=43+27*Math.sin(time*.42)}mR+=clamp(mRT-mR,-1,1)*dt*(phase==3?13:phase==2?6:4.2);if(phase==2&&Math.abs(mR-mRT)<1)mRT=mRT>45?rnd(23,28):rnd(55,74)}if(st=='dying')mR=lerp(mR,36,dt*2);
      const air=mon.upd.air,R=mR,y=air||st=='dying'?mH:lerp(-17,mH,ease(mk1)),jump=mk1<.02;tmp.set(CX+Math.sin(ma)*R,y+(air?Math.sin(time*1.3)*1.6:0),CZ+Math.cos(ma)*R);if(jump)m.position.copy(tmp);else m.position.lerp(tmp,1-Math.exp(-dt*(st=='betray'?1.5:3)));mon.upd.k=air?Math.max(.001,ease(mk1)):1;
      const yw=Math.atan2(P.x-m.position.x,P.z-m.position.z);m.rotation.set(air&&st=='fight'?Math.atan2(m.position.y-2,Math.hypot(P.x-m.position.x,P.z-m.position.z))*.75:lerp(m.rotation.x,0,dt*2),yw,0,'YXZ');const vis=mk1>.5;mon.eyes.forEach(e=>e.visible=vis);mon.core.visible=vis;m.children.forEach(c=>{if(c.isSprite)c.visible=vis});mon.l.intensity=1.5*mk1}
    screamT=Math.max(0,screamT-dt);open=lerp(open,screamT>0?1:.12+.12*Math.sin(time*2),dt*7);swell=st=='dying'?swell+dt*.09:1;mon.upd.dt=dt;if(st=='end')mon.upd.shrink=clamp(1-(time-endT-7)/5);mon.upd(time*(st=='dying'?4:1),open,swell);mon.eyes.forEach(e=>e.scale.y=time<inv||screamT>0?1.3:(time%4<.12?.1:.8));
    if(st=='fight'&&mk1>.5)for(const b of city.userData.near)if(!b.cT&&Math.hypot(b.x-m.position.x,b.z-m.position.z)<(m.position.y>b.H+8?0:14)){b.cT=1;fromMon(sfx.crash);shake=Math.max(shake,.5);puff(V3(b.x,b.H*.5,b.z),0xa08a70,8)}
    if(st=='fight'){const b=bear(),off=Math.abs(b)>.75;lostT=off&&mk1>.6?lostT+dt:0;$('find').textContent=mk1<.4?'It is gone. Look around!':lostT>1.8?(Math.abs(b)>2.4?'It is behind you':b>0?'◀ It is to your left':'It is to your right ▶'):''}}
  if(st=='fight'){const pl=pool();if(time>sameT){sameT=time+[0,1.9,1.35,1.1][phase];const c=pl.filter(o=>!o.same&&o.imm<time);if(c.length)make(c[rnd(c.length)|0]);if(phase>1&&rnd()<.35){const e=things.filter(o=>o.kind!='far'&&!o.same&&o.imm<time);if(e.length)make(e[rnd(e.length)|0])}}
    spitT-=dt;if(spitT<0&&time>inv&&mk1>.9){spitT=[0,5,4,3][phase]+rnd(1.5);screamT=.8;fromMon(sfx.scream);const m=new T.Mesh(sameG,sameM);m.scale.setScalar(.45);m.position.copy(mon.g.position).lerp(tmp.set(P.x,1.5,P.z),.28);scene.add(m);const d=2.5;blobs.push({m,v:V3((P.x-m.position.x)/d,(1.4-m.position.y)/d+4*d,(P.z-m.position.z)/d)})}
    const k=pl.filter(o=>o.same).length;$('shield').textContent=time<inv?'It is gathering strength…':k?`${k} of ${pl.length} grey, and shielding it`:'Unshielded. Hit it now!'}
  blobs=blobs.filter(b=>{b.v.y-=8*dt;b.m.position.addScaledVector(b.v,dt);b.m.rotation.x+=dt*4;b.m.rotation.y+=dt*3;const d=Math.hypot(b.m.position.x-P.x,b.m.position.z-P.z);if(b.m.position.y<1.9&&d<1.5||b.m.position.y<.2){if(d<1.8){grey=1;shake=Math.max(shake,.6);sfx.crash()}puff(b.m.position,0x8d8d8c,10);scene.remove(b.m);return false}return true});
  bolts=bolts.filter(b=>{b.t+=dt/b.d;if(b.t>=1){land(b);scene.remove(b.m);b.m.children[0].material.dispose();return false}b.m.position.lerpVectors(b.a,b.b,b.t);b.m.scale.setScalar(clamp(b.m.position.distanceTo(cam.position)/9,.04,1.3));return true});
  debris=debris.filter(d=>{d.t-=dt;if(d.home){tmp.copy(guard.pos).sub(d.m.position);if(tmp.length()<2)d.t=0,d.home>1&&0;d.m.position.addScaledVector(tmp.normalize(),dt*13*d.home)}else{d.v.y-=12*dt;d.m.position.addScaledVector(d.v,dt)}d.m.rotation.x+=dt*5;if(d.t<=0){scene.remove(d.m);if(!d.own)d.m.material.dispose();return false}return true});
  // light, sky, weather
  if(st!='end'){nextBolt-=dt;if(nextBolt<0){nextBolt=rnd(5,12);flash=1;after(rnd(.3,1),sfx.thunder)}}flash=Math.max(0,flash-dt*2.4);const fl=flash*(Math.sin(time*50)*.3+.7);joy=lerp(joy,st=='end'?1:0,1-Math.exp(-dt*.9));const by=k=>{const p=things.filter(k);return p.filter(o=>o.same).length/p.length},gs=by(o=>o.kind=='tree'||o.kind=='beast'),ss=by(o=>o.kind=='bird'||o.kind=='far');
  city.userData.upd(dt);skyU.t.value=time;skyU.flash.value=fl;skyU.joy.value=joy;skyU.same.value=lerp(skyU.same.value,st=='fight'&&phase>1?ss*.95:0,dt*1.5);scene.fog.color.setRGB(lerp(.3,.95,joy)+fl*.25,lerp(.2,.62,joy)+fl*.25,lerp(.33,.48,joy)+fl*.3).convertSRGBToLinear();hemi.intensity=1.5+fl*1.8+joy*.7;moon.intensity=2+fl*1.8+joy*.9;moon.color.setRGB(1,.85+fl*.1,.68+fl*.3);groundM.color.setRGB(lerp(.33,.27,gs),lerp(.2,.27,gs),lerp(.13,.27,gs)).lerp(new T.Color(.55,.33,.2),joy);mos.material.color.setScalar(1-.45*gs);
  lamp.intensity=(2.2+Math.sin(time*9)*.15+Math.sin(time*13)*.1);rain.upd(dt);glitter.upd(time,dt);
  // camera
  shake=Math.max(0,shake-dt*1.1);grey=Math.max(0,grey-dt*.45);$('grey').style.opacity=view?0:grey*.6;const wh=$('white');if(+wh.style.opacity>0)wh.style.opacity=Math.max(0,wh.style.opacity-dt*.9);if(mk>0&&(mk-=dt)<=0)$('x').classList.remove('hit');
  const sx=shake*shake*.22;cam.position.set(P.x+Math.sin(time*37)*sx,1.65+Math.sin(P.bob)*.045+Math.sin(time*43)*sx,P.z);cam.rotation.set(P.pitch+Math.sin(time*31)*sx*.12,P.yaw,Math.sin(time*29)*sx*.12,'YXZ');
  moon.position.set(P.x+14,30,P.z+12);moon.target.position.set(P.x,0,P.z-3);sky.position.set(P.x,0,P.z);
  if(view){const f=scene.fog.density;const vk=cam.aspect<1?1.45:1;cam.position.set(CX+58*vk,62*vk,CZ+19+53*vk);cam.lookAt(CX,0,CZ+19);scene.fog.density=.002}else scene.fog.density=st=='walk'?.021:st=='end'?.0055:.0085;
  cam.updateMatrixWorld();
  // shooting
  P.cd-=dt;wand.position.z=lerp(wand.position.z,-.5,dt*12);wand.position.y=-.25+Math.sin(P.bob*.5)*.008;left.position.y=-.27+Math.cos(P.bob*.5)*.008;am.rotation.y+=dt;tip.scale.setScalar(.09+Math.sin(time*7)*.012+(P.cd>0?.07:0));const cur=false;const X=$('x');X.style.left=cur?(mouse.x+1)*50+'%':'50%';X.style.top=cur?(1-mouse.y)*50+'%':'50%';
  if((mouse.down||K.Space)&&P.cd<=0&&!view&&!(st=='wizard'&&giveT<0)&&giveT<0==(st=='walk')){P.cd=.2;wand.position.z=-.44;ray.origin.copy(cam.position);ray.direction.set(cur?mouse.x:0,cur?mouse.y:0,.5).unproject(cam).sub(cam.position).normalize();const h=target();tip.getWorldPosition(tmp);shoot(tmp,h?h.p:ray.at(60,V3(0,0,0)),h&&h.o,true);sfx.zap()}
};
cv.style.cursor='none';
// menu backdrop
const idle=dt=>{time+=dt;scene.fog.density=.0085;P.z=-60.5;P.x=12;cam.position.set(CX-1.5+Math.sin(time*.12)*1.2,2,CZ+7.5);cam.rotation.set(.12,-.22+Math.sin(time*.1)*.06,0,'YXZ');cam.updateMatrixWorld();skyU.t.value=time;flash=Math.max(0,flash-dt*2);if(rnd()<dt*.15)flash=1;skyU.flash.value=flash;hemi.intensity=1.6+flash;moon.intensity=2;lamp.position.set(CX+2,3.4,CZ+1.5);lamp.intensity=4;moon.position.set(CX+14,30,CZ+12);moon.target.position.set(CX,0,CZ-3);wiz.g.rotation.y=.15;wiz.h.rotation.z=Math.sin(time*1.3)*.07;wiz.arms[1].rotation.x=.05;rain.upd(dt);sky.position.set(CX,0,CZ);for(const o of things)if(o.kind=='bird'){const a=time*o.sp+o.ph;o.g.position.set(CX+Math.sin(a)*o.R,o.h,CZ+Math.cos(a)*o.R);o.g.rotation.y=a+(o.sp>0?1.57:-1.57);const w=Math.sin(time*9+o.ph)*.6;o.w[0].rotation.z=w;o.w[1].rotation.z=-w}};
crowd.forEach((c,i)=>{const o=spot(i);c.g.position.set(o.x+(o.x>CX-3&&o.x<CX+3?4:0),0,o.z);c.g.rotation.y=Math.PI});hands.visible=false;
let last=0,avg=.016,cool=0,fr=0;const loop=t=>{requestAnimationFrame(loop);const raw=(t-last)/1000||0,dt=Math.min(.05,raw);last=t;if(raw<.3)avg+=(raw-avg)*.04;cool-=raw;if(avg>.0205&&cool<0&&qual>.6&&fr>60){qual*=.8;cool=1.6;size()}
  if(st=='menu')idle(dt);else if(!paused){applyLook(raw);step(dt)}
  if(fr++%3==0)ren.shadowMap.needsUpdate=true;ren.render(scene,cam);};
size();
// draw everything once while the menu shows, so nothing has to be prepared mid-battle
wiz.l.position.set(CX,2.9,CZ-2);{const v=[hands,am2,mon.g,guard.g,glitter.m,...things.map(o=>o.sm),...guard.patches.map(p=>p.m)],was=v.map(o=>o.visible);v.forEach(o=>o.visible=true);const cu=[];scene.traverse(o=>{if(o.frustumCulled){o.frustumCulled=false;cu.push(o)}});guard.upd(0,0);mon.upd(0,0,1);ren.compile(scene,cam);ren.shadowMap.needsUpdate=true;ren.render(scene,cam);cu.forEach(o=>o.frustumCulled=true);v.forEach((o,i)=>o.visible=was[i]);guard.li.intensity=0}
requestAnimationFrame(loop);$('play').disabled=false;$('play').textContent='Enter the city';
window.proto={mem:()=>[ren.info.memory.geometries,ren.info.memory.textures],programs:()=>ren.info.programs.length,fall,get ghp(){return ghp},get down(){return gdown},mon,guard,bear,step,P,mouse,K,start,get s(){return{st,phase,hp,time}},ren:()=>ren.render(scene,cam),stop(){paused=true},look(y,p){P.yaw=y;P.pitch=p},setView};
}
