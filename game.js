const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const map=document.getElementById('map'),mctx=map.getContext('2d');
let W,H,DPR=Math.min(devicePixelRatio||1,2);
function resize(){W=innerWidth;H=innerHeight;canvas.width=W*DPR;canvas.height=H*DPR;canvas.style.width=W+'px';canvas.style.height=H+'px';ctx.setTransform(DPR,0,0,DPR,0,0)}addEventListener('resize',resize);resize();
const keys={};let started=false,missionDone=false,cash=12450,health=100,armor=70;
const car={x:0,z:0,a:0,v:0,r:255,g:64,b:105};
let traffic=[];for(let i=0;i<18;i++)traffic.push({x:(Math.random()*2-.95)*38,z:Math.random()*500-250,a:Math.random()<.5?0:Math.PI,v:3+Math.random()*5,c:['#f6c84a','#e7e9ef','#52b8dd','#ef6978'][i%4]});
const motel={x:30,z:-105};
const palms=[];for(let i=-400;i<401;i+=18)for(let j=-400;j<401;j+=18){if(Math.abs(i%45)<12||Math.abs(j%45)<12)palmssafe(i,j)}
function palmssafe(i,j){if(Math.abs(j)<18&&Math.abs(i)>8)palmssafe2(i,j);else if(Math.random()<.28)palmssafe2(i,j)}
function palmssafe2(i,j){palms.push({x:i+(Math.random()*8-4),z:j+(Math.random()*8-4),h:7+Math.random()*4})}

function project(wx,wy,wz){let dx=wx-car.x,dz=wz-car.z;let ca=Math.cos(-car.a),sa=Math.sin(-car.a);let x=dx*ca-dz*sa,z=dx*sa+dz*ca;let camX=0,camZ=-11;if(z+camZ<=1)return null;let depth=z+camZ;let sy=H*.48+H*.38*(60/(depth+60)),xs=x+camX;let sc=(H*.82)/depth;return{x:W/2+xs*sc,y:sy-wy*sc,sc,z:depth}}
function poly(points,fill,stroke){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.stroke()}}
function ground(){// sky
let g=ctx.createLinearGradient(0,0,0,H*.58);g.addColorStop(0,'#315ba6');g.addColorStop(.55,'#fa98a5');g.addColorStop(1,'#ffd27a');ctx.fillStyle=g;ctx.fillRect(0,0,W,H*.58);
// sun
ctx.fillStyle='#fff1a5';ctx.beginPath();ctx.arc(W*.72,H*.25,Math.min(W,H)*.065,0,7);ctx.fill();
// ocean on left and city haze
ctx.fillStyle='rgba(39,173,184,.7)';ctx.fillRect(0,H*.47,W,H*.53);
// draw world tiles back to front
let tile=18,range=260,cx=Math.floor(car.x/tile)*tile,cz=Math.floor(car.z/tile)*tile;let tiles=[];
for(let ix=-range/2;ix<=range/2;ix+=tile)for(let iz=-range/2;iz<=range/2;iz+=tile)tiles.push({x:cx+ix,z:cz+iz});
tiles.sort((a,b)=>((b.z-car.z)**2+(b.x-car.x)**2)-((a.z-car.z)**2+(a.x-car.x)**2));
for(const t of tiles){let p1=project(t.x,0,t.z),p2=project(t.x+tile,0,t.z),p3=project(t.x+tile,0,t.z+tile),p4=project(t.x,0,t.z+tile);if(p1&&p2&&p3&&p4){let road=Math.abs(t.x)<10;let ocean=t.z<cz-150;poly([p1,p2,p3,p4],road?'#35394c':ocean?'#3eaca8':'#6c9b73','#7fba7c');if(!road){ctx.strokeStyle='rgba(255,255,255,.05)';ctx.beginPath();ctx.moveTo(p1.x,p1.y);ctx.lineTo(p3.x,p3.y);ctx.stroke()}}}
// ocean road curb
// Render a continuous three-lane boulevard in the camera foreground.
let rf1=project(-11,0,11),rf2=project(11,0,11),rf3=project(11,0,250),rf4=project(-11,0,250);
if(rf1&&rf2&&rf3&&rf4){poly([rf1,rf2,rf3,rf4],'#303746');
  for(let lane=-6;lane<=6;lane+=6){let a=project(lane,0.1,12),b=project(lane,0.1,240);if(a&&b){ctx.strokeStyle='rgba(255,236,164,.72)';ctx.lineWidth=Math.max(1,H/500);ctx.setLineDash([18,16]);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.setLineDash([])}}
}
}
function drawBuilding(b){let rel=b.x-car.x,relz=b.z-car.z;let p=project(b.x,0,b.z);if(!p||p.z>300||p.z<3)return;let w=b.w,pb=project(b.x+b.w,0,b.z);let pt=project(b.x+b.w,b.h,b.z);let pl=project(b.x-b.w*.3,b.h,b.z);if(!pb||!pt||!pl)return;ctx.fillStyle=b.c;ctx.fillRect(pl.x,pt.y,pb.x-pl.x,p.z-pt.y);ctx.fillStyle='rgba(255,220,150,.75)';let cols=Math.max(1,Math.floor(b.w/2));for(let c=0;c<cols;c++){let yy=pt.y+(p.z-pt.y)*.22;for(let r=0;r<3;r++){let xx=pl.x+(pb.x-pl.x)*((c+.35)/cols);let wh=Math.max(2,(pb.x-pl.x)/cols*.35);ctx.fillRect(xx,yy+r*(pb.y-pt.y)/4,wh,Math.max(2,(p.z-pt.y)*.055));}}}
const buildings=[];for(let x=-150;x<=150;x+=24)for(let z=-150;z<=150;z+=24){if(Math.abs(x)>12&&Math.abs(z)>12&&Math.random()<.58)buildings.push({x:x+(Math.random()*8-4),z:z+(Math.random()*8-4),w:5+Math.random()*5,h:10+Math.random()*24,c:['#d58e92','#6e7aaf','#e0aa75','#8d9cb3'][Math.floor(Math.random()*4)]})}
function palm(p){let base=project(p.x,0,p.z),top=project(p.x,p.h,p.z);if(!base||!top||base.z<4)return;let lw=Math.max(1,280/base.z);ctx.strokeStyle='#4d321f';ctx.lineWidth=lw*.7;ctx.beginPath();ctx.moveTo(base.x,base.y);ctx.quadraticCurveTo(base.x+lw,top.y+lw*3,top.x,top.y);ctx.stroke();ctx.fillStyle='#246343';for(let i=0;i<7;i++){let ang=i/7*Math.PI*2;ctx.beginPath();ctx.moveTo(top.x,top.y);ctx.quadraticCurveTo(top.x+Math.cos(ang)*lw*2.5,top.y+Math.sin(ang)*lw*1.5,top.x+Math.cos(ang)*lw*4,top.y+Math.sin(ang)*lw*2);ctx.fill()}}
function trafficCar(t){let p=project(t.x,0,t.z);if(!p||p.z<4||p.z>220)return;let s=Math.max(5,300/p.z);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(car.a-t.a);ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(2,s*.25,s*.8,s*.3,0,0,7);ctx.fill();ctx.fillStyle=t.c;ctx.fillRect(-s*.65,-s*1.5,s*1.3,s*1.25);ctx.fillStyle='#26334a';ctx.fillRect(-s*.52,-s*1.35,s*1.04,s*.55);ctx.fillStyle='#d9f4ff';ctx.fillRect(-s*.55,-s*.35,s*.28,s*.18);ctx.fillRect(s*.27,-s*.35,s*.28,s*.18);ctx.restore()}
function drawCar(){let y=H*.83,x=W/2;let s=Math.min(W,H)/7;ctx.save();ctx.translate(x,y);ctx.fillStyle='rgba(0,0,0,.45)';ctx.beginPath();ctx.ellipse(0,s*.15,s*.95,s*.25,0,0,7);ctx.fill();ctx.fillStyle='#ef4b78';ctx.fillRect(-s*.72,-s*.95,s*1.44,s*.82);ctx.beginPath();ctx.moveTo(-s*.55,-s*.95);ctx.lineTo(-s*.38,-s*1.42);ctx.lineTo(s*.38,-s*1.42);ctx.lineTo(s*.55,-s*.95);ctx.fill();ctx.fillStyle='#26384a';ctx.beginPath();ctx.moveTo(-s*.34,-s*1.36);ctx.lineTo(s*.34,-s*1.36);ctx.lineTo(s*.48,-s*.98);ctx.lineTo(-s*.48,-s*.98);ctx.fill();ctx.fillStyle='#baffee';ctx.fillRect(-s*.55,-s*.28,s*.25,s*.12);ctx.fillRect(s*.30,-s*.28,s*.25,s*.12);ctx.fillStyle='#111';ctx.fillRect(-s*.78,-s*.35,s*.17,s*.38);ctx.fillRect(s*.61,-s*.35,s*.17,s*.38);ctx.restore()}
function neonSign(){let p=project(motel.x,11,motel.z);if(!p||p.z<4)return;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.min(.15,(motel.x-car.x)/100));ctx.fillStyle='#ef5e93';ctx.fillRect(-70,-25,140,50);ctx.fillStyle='#3c2879';ctx.fillRect(-64,-19,128,38);ctx.textAlign='center';ctx.fillStyle='#9effdc';ctx.font='bold 18px Arial';ctx.fillText('MOTEL  1986',0,8);ctx.restore()}

function update(dt){if(!started)return;let acc=0;if(keys.ArrowUp||keys.w||keys.up)acc=15;if(keys.ArrowDown||keys.s||keys.down)acc=-10;if(keys.ArrowLeft||keys.a||keys.left)car.a-=dt*(.9+car.v*.025);if(keys.ArrowRight||keys.d||keys.right)car.a+=dt*(.9+car.v*.025);if(keys.Shift||keys.shift)acc*=1.5;if(keys[' ']||keys.e||keys.brake)car.v*=.94;car.v+=acc*dt;car.v*=Math.pow(.985,dt*60);car.v=Math.max(-8,Math.min(36,car.v));car.x+=Math.sin(car.a)*car.v*dt;car.z+=Math.cos(car.a)*car.v*dt;
// traffic movement
traffic.forEach(t=>{t.z+=Math.cos(t.a)*t.v*dt;t.x+=Math.sin(t.a)*t.v*dt;if(t.z>300)t.z=-300;if(t.z<-300)t.z=300});
let d=Math.hypot(car.x-motel.x,car.z-motel.z);if(d<12&&!missionDone){missionDone=true;cash+=2500;showToast('JOB COMPLETE','+$2,500  ·  South Beach');document.getElementById('missionTitle').textContent='Free Roam';document.getElementById('missionDesc').textContent='Explore the coast'}document.getElementById('speedNum').textContent=Math.round(Math.abs(car.v)*2.4);document.getElementById('cash').textContent=cash.toLocaleString()}
function drawMap(){mctx.clearRect(0,0,180,180);mctx.fillStyle='#263b48';mctx.fillRect(0,0,180,180);mctx.fillStyle='#5d9873';for(let i=-100;i<280;i+=36){mctx.fillRect(i+car.x%36,0,16,180)}mctx.strokeStyle='#d8d38d';mctx.lineWidth=7;mctx.beginPath();mctx.moveTo(90,220);mctx.lineTo(90,-40);mctx.stroke();mctx.save();mctx.translate(90,90);mctx.rotate(-car.a);mctx.fillStyle='#ffcf55';mctx.beginPath();mctx.moveTo(0,-8);mctx.lineTo(6,7);mctx.lineTo(0,4);mctx.lineTo(-6,7);mctx.closePath();mctx.fill();mctx.restore();let dx=(motel.x-car.x)*.18,dz=(motel.z-car.z)*.18;mctx.fillStyle='#ff6fa1';mctx.beginPath();mctx.arc(90-dx,90-dz,5,0,7);mctx.fill()}
function showToast(a,b){let el=document.getElementById('toast');document.getElementById('toastTitle').textContent=a;document.getElementById('toastText').textContent=b;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2800)}
let last=performance.now();function loop(now){let dt=Math.min(.033,(now-last)/1000);last=now;update(dt);ground();let objs=[...buildings.map(b=>({type:'b',o:b,d:(b.z-car.z)**2+(b.x-car.x)**2})),...palms.map(p=>({type:'p',o:p,d:(p.z-car.z)**2+(p.x-car.x)**2})),...traffic.map(t=>({type:'t',o:t,d:(t.z-car.z)**2+(t.x-car.x)**2}))];objs.sort((a,b)=>b.d-a.d);objs.forEach(o=>{if(o.type==='b')drawBuilding(o.o);if(o.type==='p')palm(o.o);if(o.type==='t')trafficCar(o.o)});neonSign();drawCar();drawMap();requestAnimationFrame(loop)}requestAnimationFrame(loop);

document.getElementById('play').onclick=()=>{document.getElementById('start').style.opacity='0';setTimeout(()=>document.getElementById('start').style.display='none',800);started=true;showToast('VICE HORIZON','Welcome to the coast')};
addEventListener('keydown',e=>{keys[e.key]=true;keys[e.key.toLowerCase()]=true});addEventListener('keyup',e=>{keys[e.key]=false;keys[e.key.toLowerCase()]=false});
document.querySelectorAll('#controls button').forEach(b=>{let k=b.dataset.key;function on(e){e.prevent.preventDefault?.();keys[k]=true}function off(e){e.prevent?.();keys[k]=false}b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointerleave',off);b.addEventListener('pointercancel',off)});
