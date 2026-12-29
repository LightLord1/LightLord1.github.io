// Six wall paintings, drawn as weathered frescoes on canvas.
const MURALS=(()=>{
const W=1024,H=680,INK='#3a2030';
let c,s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;
const path=(pts,close=true)=>{c.beginPath();const n=pts.length;
  if(close){const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];let p=m(pts[n-1],pts[0]);c.moveTo(...p);for(let i=0;i<n;i++){const q=m(pts[i],pts[(i+1)%n]);c.quadraticCurveTo(...pts[i],...q)}c.closePath()}
  else{c.moveTo(...pts[0]);for(let i=1;i<n-1;i++){const q=[(pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2];c.quadraticCurveTo(...pts[i],...q)}c.lineTo(...pts[n-1])}};
const fs=(f,w=6)=>{if(f){c.fillStyle=f;c.fill()}if(w){c.lineWidth=w;c.strokeStyle=INK;c.lineJoin=c.lineCap='round';c.stroke()}};
const sh=(pts,f,w)=>{path(pts);fs(f,w)};
const ln=(pts,col=INK,w=6)=>{path(pts,false);c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.stroke()};
const el=(x,y,a,b,f,w=5,r=0)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,7);fs(f,w)};
const ground=(y,col)=>{sh([[-80,H+80],[-80,y],[200,y-24],[520,y+16],[800,y-20],[W+80,y+6],[W+80,H+80]],col,6)};
const person=(x,y,k,col,wand=1,hold)=>{c.save();c.translate(x,y);c.scale(k,k);
  sh([[-26,0],[-22,-70],[0,-96],[22,-70],[26,0],[0,8]],col);el(0,-108,19,20,'#e9b98c');
  sh([[-21,-108],[-20,-134],[0,-140],[21,-132],[20,-110],[0,-122]],['#5b2e2a','#d98b3a','#2f2b4d'][Math.abs(x|0)%3],4);
  if(wand){ln([[18,-66],[40,-84],[54,-96]],INK,8);ln([[54,-96],[78,-124]],'#8a5a2b',6);star(82,-130,14,'#ffd76a')}
  if(hold)hold();c.restore()};
const star=(x,y,r,f)=>{c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-1.57,q=i%2?r*.42:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath();fs(f,3)};
const drop=(x,y,k)=>{c.save();c.translate(x,y);c.scale(k,k);for(let i=0;i<12;i++){const a=i*Math.PI/6;ln([[Math.cos(a)*46,Math.sin(a)*46],[Math.cos(a)*68,Math.sin(a)*68]],'#ffd76a',6)}
  sh([[0,-46],[26,0],[22,30],[0,38],[-22,30],[-26,0]],'#57c7c0');sh([[0,-12],[10,10],[0,24],[-10,10]],'#ffc23d',3);c.restore()};
const wizard=(x,y,k,evil)=>{c.save();c.translate(x,y);c.scale(k,k);const robe=evil?'#3b1540':'#7a3a86',hat=evil?'#24102f':'#46307a';
  sh([[-90,0],[-70,-150],[-44,-250],[0,-280],[44,-250],[70,-150],[90,0],[0,14]],robe);
  for(let i=0;i<4;i++)ln([[-60+i*40,-8],[-46+i*31,-110],[-24+i*16,-220]],evil?'#5d2560':'#9a5aa6',4);
  sh([[-34,-250],[-44,-310],[0,-346],[44,-310],[34,-250],[0,-236]],evil?'#b8c09a':'#e6b78c');
  sh([[-34,-268],[-20,-210],[0,-130],[20,-210],[34,-268],[0,-252]],'#efe6cf',5);
  sh([[-104,-316],[0,-352],[104,-316],[0,-300]],hat);sh([[-54,-326],[-40,-400],[30,-470],[84,-440],[44,-404],[52,-326],[0,-320]],hat);
  el(0,-372,44,9,'#d9a441',4,-.12);el(4,-400,38,7,'#d9a441',4,-.2);
  if(evil){sh([[-28,-300],[-8,-288],[-26,-280]],'#ffdf4d',3);sh([[28,-300],[8,-288],[26,-280]],'#ffdf4d',3);ln([[-22,-262],[0,-252],[22,-268]],'#7c1f2c',6);
    ln([[60,-190],[120,-240],[150,-300]],robe,30);for(let i=0;i<4;i++)ln([[150,-300],[150+i*14,-336+i*8]],INK,7);
    ln([[-60,-190],[-120,-240],[-150,-300]],robe,30);for(let i=0;i<4;i++)ln([[-150,-300],[-150-i*14,-336+i*8]],INK,7)}
  else{el(-14,-290,6,7,INK,0);el(14,-290,6,7,INK,0);ln([[60,-180],[100,-190],[134,-168]],robe,28);el(140,-166,15,13,'#e6b78c',4)}c.restore()};
const sky=(a,b)=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,W,H)};
const paint=[
()=>{sky('#e8a24e','#f3d79b');el(820,130,74,74,'#fbe9b8',6);
  sh([[250,640],[230,430],[330,220],[520,130],[720,200],[830,420],[820,640]],'#7d8a4c',8);
  sh([[300,300],[380,190],[520,140],[640,170],[540,210],[400,250]],'#a5ad5c',0);
  sh([[390,470],[460,420],[560,415],[660,470],[640,570],[520,600],[410,570]],'#4a1f33',8);
  for(const[x,y]of[[430,455],[490,435],[560,435],[620,455]])sh([[x-22,y-14],[x+22,y-14],[x+14,y+28],[x-14,y+28]],'#d8cdb0',4);
  el(450,330,34,38,'#fbe9b8');el(600,326,40,44,'#fbe9b8');el(456,338,13,15,INK,0);el(594,336,15,17,INK,0);
  for(const x of[420,520,650]){ln([[x,x==520?135:200],[x+6,x==520?80:150]],INK,7);el(x+6,x==520?66:136,26,24,'#d2583f')}
  ground(590,'#b9743a');person(170,630,1.15,'#c4473f',0,()=>{ln([[18,-66],[52,-84]],INK,9);sh([[44,-84],[58,-116],[90,-112],[96,-82],[70,-70]],'#8f93a6')});person(880,636,1.05,'#2f7f86',0,()=>{ln([[-18,-66],[-52,-84]],INK,9);sh([[-94,-84],[-84,-114],[-54,-112],[-46,-82],[-70,-70]],'#a77f8f')});person(960,650,.8,'#e0a93b',0);
  for(const[x,y]of[[330,520],[360,555],[720,540]])sh([[x-24,y+14],[x-14,y-20],[x+16,y-18],[x+26,y+12]],'#9a94a8',5)},
()=>{sky('#3f6f8e','#f0c987');for(let i=0;i<5;i++)el(120+i*210,120+(i%2)*60,90,24,'#f7e6c3',0);
  sh([[560,640],[600,420],[580,250],[640,170],[760,170],[800,260],[790,430],[850,640]],'#efe0bd',8);
  for(let i=0;i<4;i++)ln([[600-i*4,250+i*100],[700,268+i*100],[800+i*8,246+i*100]],'#b98e55',9);
  sh([[610,176],[620,96],[700,50],[780,96],[792,176],[700,190]],'#c96f3b',8);ln([[720,60],[800,-6]],INK,16);
  for(const[x,y]of[[650,330],[740,320],[690,440],[630,540],[770,540]]){sh([[x-18,y+28],[x-18,y-16],[x,y-34],[x+18,y-16],[x+18,y+28]],'#f2a93a',5)}
  ground(600,'#6f8a4f');wizard(330,640,1.12,0);person(500,646,.95,'#d2583f');person(120,650,.9,'#e0a93b')},
()=>{sky('#c8703f','#eebf78');ground(560,'#6f8a4f');
  for(const[x,col]of[[90,'#d2583f'],[230,'#2f7f86'],[350,'#e0a93b']]){ln([[x,600],[x+14,520],[x-4,430]],INK,20);ln([[x,600],[x+14,520],[x-4,430]],'#7a4a2c',11);el(x-4,380,62,66,col,7);el(x-20,360,20,18,'#fff3',0)}
  for(let gx=0;gx<12;gx++)for(let gy=0;gy<12;gy++){const x=420+gx*54,y=gy*58,edge=gx/4+R()*.9;if(edge<.55)continue;c.fillStyle=(gx+gy)%2?'#8c8c8c':'#a2a2a0';c.fillRect(x,y,52,56);c.strokeStyle='#6a6a6a';c.lineWidth=4;c.strokeRect(x,y,52,56)}
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){const x=610+i*140,y=560-j*250;c.fillStyle='#5c5c5e';c.fillRect(x-14,y-90,28,90);c.fillRect(x-48,y-180,96,96);c.fillStyle='#d8d8d6';c.fillRect(x-26,y-150,14,14);c.fillRect(x+12,y-150,14,14)}
  person(440,646,.95,'#c4473f')},
()=>{sky('#79b0a4','#f6dfa6');ground(520,'#c98a45');
  const snail=(x,y,k,cols,f=1)=>{c.save();c.translate(x,y);c.scale(k*f,k);sh([[-130,0],[-110,-34],[60,-40],[110,-110],[150,-120],[160,-70],[130,0]],'#e7c190',7);ln([[128,-112],[122,-156]],INK,7);ln([[148,-114],[162,-154]],INK,7);el(122,-162,10,10,'#fbe9b8',4);el(163,-160,10,10,'#fbe9b8',4);
   cols.forEach((q,i)=>el(-20+i*5,-92+i*5,92-i*21,84-i*19,q,6));ln([[126,-62],[142,-56],[154,-66]],INK,5);c.restore()};
  snail(300,600,1.5,['#d2583f','#f2c14b','#2f7f86','#fbe9b8']);snail(780,620,1.2,['#9a9a98','#9a9a98','#d56b9a','#f2c14b'],-1);snail(600,480,.6,['#9a9a98','#8c8c8c','#9a9a98','#8c8c8c']);
  for(const[x,y,q]of[[380,380,'#d56b9a'],[190,350,'#f2c14b'],[700,400,'#2f7f86'],[860,420,'#d2583f']])for(let i=0;i<5;i++)el(x+R()*90-45,y+R()*70-35,5+R()*12,5+R()*12,q,0);
  person(520,650,1,'#46307a');person(80,640,1.05,'#2f7f86');person(960,656,.85,'#c4473f')},
()=>{sky('#4c6e63','#d9bf7c');
  sh([[330,560],[350,340],[520,200],[760,170],[960,260],[1080,470],[1060,600]],'#5b6b3c',9);
  for(const[x,y,a]of[[520,330,60],[680,270,72],[850,320,64],[600,460,62],[780,430,74],[940,480,60]])el(x,y,a,a*.78,'#8a9650',6);
  for(const[x,y]of[[640,190],[760,168],[880,215]]){ln([[x,y],[x+4,y-60]],'#7a4a2c',12);el(x+4,y-86,44,36,'#c98a45',6)}
  ground(600,'#6d5a34');sh([[430,560],[330,520],[220,470],[90,440],[50,330],[140,260],[280,270],[380,350],[470,430]],'#97a15a',9);
  sh([[60,400],[160,392],[300,410],[230,470],[90,470],[52,440]],'#5a2134',7);el(190,318,28,30,'#fbe9b8');el(180,324,11,13,INK,0);ln([[150,282],[190,276],[226,292]],INK,8);
  for(const[a,b]of[[150,215],[110,235],[195,212]])ln([[a,b],[a-16,b-44]],INK,5);
  ln([[40,540],[20,500],[60,470]],'#efe6cf',7);drop(130,560,1.15);person(320,660,1,'#d2583f');person(420,664,.85,'#2f7f86')},
()=>{sky('#2a1a40','#8b2f4a');for(let i=0;i<4;i++){const x=90+i*280;ln([[x,0],[x+40,90],[x-6,120],[x+50,230]],'#f6e39a',8)}
  sh([[-40,300],[160,170],[360,220],[520,130],[700,210],[860,150],[1080,290],[1080,700],[-40,700]],'#3d2350',0);
  for(let i=0;i<22;i++){const x=R()*W,y=330+R()*300,q=30+R()*36;c.fillStyle=i%2?'#77777a':'#929290';c.fillRect(x,y,q,q);c.strokeStyle=INK;c.lineWidth=4;c.strokeRect(x,y,q,q)}
  ground(610,'#2b1730');wizard(512,668,1.36,1)}];
const cap=['You fed stones to the hungry hill, and it let you pass.','In the white tower a wizard asked for your help.','Everything the Sameness touched turned grey, square and alike.','You gave the snails their colours back.','The old turtle coughed, and out came the amulet.','The wizard again. Was he always smiling like that?'];
return cap.map((t,i)=>({t,make(){const cv=document.createElement('canvas');cv.width=W;cv.height=H;c=cv.getContext('2d');s=97+i*31;c.lineCap='round';paint[i]();
  c.globalCompositeOperation='multiply';for(let k=0;k<120;k++){c.fillStyle=`rgba(${150+R()*60|0},${110+R()*50|0},70,.07)`;c.beginPath();c.arc(R()*W,R()*H,20+R()*90,0,7);c.fill()}
  c.globalCompositeOperation='source-over';for(let k=0;k<2600;k++){c.fillStyle=R()<.5?'#fff1cf22':'#2a152a22';c.fillRect(R()*W,R()*H,1+R()*5,1+R()*4)}
  for(let k=0;k<7;k++){let x=R()*W,y=R()<.5?0:H,d=y?-1:1;c.beginPath();c.moveTo(x,y);for(let q=0;q<9;q++){x+=(R()-.5)*60;y+=d*R()*34;c.lineTo(x,y)}c.strokeStyle='#2a152a99';c.lineWidth=2;c.stroke()}
  c.fillStyle='#8d765c';for(let k=0;k<60;k++){const e=k%4,x=e<2?R()*W:(e==2?0:W),y=e<2?(e?H:0):R()*H;c.beginPath();c.arc(x,y,8+R()*26,0,7);c.fill()}
  return cv}}))})();
