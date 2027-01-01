const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const pick=a=>a[Math.random()*a.length|0];
const pic=n=>{const i=new Image();i.src=`img/${n}.webp`;return i};
// Runs a drawing loop only while its element is on screen.
function loop(el,fn){let id=0,last=0;const go=t=>{const dt=Math.min(.033,(t-last)/1000||.016);last=t;fn(dt,t/1000);id=requestAnimationFrame(go)};
new IntersectionObserver(e=>{const on=e.at(-1).isIntersecting;if(on&&!id){last=performance.now();id=requestAnimationFrame(go)}else if(!on&&id){cancelAnimationFrame(id);id=0}}).observe(el)}
// Keeps a canvas sharp at any size and returns its CSS size.
function fit(c){const r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2),w=Math.round(r.width*d),h=Math.round(r.height*d);if(c.width!==w||c.height!==h){c.width=w;c.height=h}const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);return[g,r.width,r.height]}
// A tiny pool table. Units are half-pixels of the 1020 x 580 table picture; the cloth runs 70..950 by 70..510.
const cv=$('canvas'),tab=pic('table'),R=15,L=70,T=70,Rr=950,B=510,PK=[[61,61,30],[510,52,27],[959,61,30],[61,519,30],[510,528,27],[959,519,30]];
const COL=['#fff','#ffc61a','#1f6fff','#f0323c','#8a3ffc','#ff7f1f','#15a34a'];
let balls,aim=null,moving=false,shots,sunk;const say=t=>$('.status').textContent=t;
function rack(){balls=[{n:0,x:290,y:290}];[[640,290],[820,180],[820,400],[540,140],[900,290],[420,430]].forEach(([x,y],i)=>balls.push({n:i+1,x:x+(Math.random()-.5)*70,y:y+(Math.random()-.5)*60}));balls.forEach(b=>{b.vx=b.vy=0;b.in=1;b.a=0});shots=sunk=0;moving=false;say('Six balls to sink.')}
rack();
const inMouth=b=>PK.some(p=>Math.hypot(b.x-p[0],b.y-p[1])<46);
function step(dt){let any=false;const on=balls.filter(b=>b.in);
for(const b of on){const v=Math.hypot(b.vx,b.vy);if(v<6){b.vx=b.vy=0}else{any=true;const k=Math.max(0,1-(150/v+.25)*dt);b.vx*=k;b.vy*=k;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=v*dt/R}
if(!inMouth(b)){if(b.x<L+R){b.x=L+R;b.vx=Math.abs(b.vx)*.82}if(b.x>Rr-R){b.x=Rr-R;b.vx=-Math.abs(b.vx)*.82}if(b.y<T+R){b.y=T+R;b.vy=Math.abs(b.vy)*.82}if(b.y>B-R){b.y=B-R;b.vy=-Math.abs(b.vy)*.82}}
for(const p of PK)if(Math.hypot(b.x-p[0],b.y-p[1])<p[2]){b.in=0;b.vx=b.vy=0;if(b.n)sunk++;else b.scratch=1}
if(b.x<30||b.x>990||b.y<30||b.y>550){b.x=Math.max(90,Math.min(930,b.x));b.y=Math.max(90,Math.min(490,b.y));b.vx*=-.5;b.vy*=-.5}}
for(let i=0;i<on.length;i++)for(let j=i+1;j<on.length;j++){const a=on[i],b=on[j];if(!a.in||!b.in)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;if(d<2*R){const nx=dx/d,ny=dy/d,o=(2*R-d)/2;a.x-=nx*o;a.y-=ny*o;b.x+=nx*o;b.y+=ny*o;const r=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;if(r>0){const q=r*.97;a.vx-=q*nx;a.vy-=q*ny;b.vx+=q*nx;b.vy+=q*ny}}}
return any}
function done(){const c=balls[0];if(c.scratch){c.scratch=0;c.in=1;c.x=290;c.y=290;while(balls.some(b=>b.n&&b.in&&Math.hypot(b.x-c.x,b.y-c.y)<2*R))c.y+=8;say('Scratch. The white ball goes back.');return}
if(sunk==6)say(`All six in ${shots} shots. Dot would like a rematch.`);else say(`${6-sunk} to go.`)}
function ball(g,b){const x=b.x,y=b.y;g.fillStyle='#0004';g.beginPath();g.ellipse(x+4,y+6,R,R*.9,0,0,7);g.fill();const s=g.createRadialGradient(x-5,y-6,1,x,y,R);s.addColorStop(0,'#fff');s.addColorStop(.25,COL[b.n]);s.addColorStop(.8,COL[b.n]);s.addColorStop(1,b.n?'#0006':'#b9c6dd');g.fillStyle=COL[b.n];g.beginPath();g.arc(x,y,R,0,7);g.fill();g.fillStyle=s;g.fill();
if(b.n){g.fillStyle='#fff';g.beginPath();g.arc(x,y,7,0,7);g.fill();g.fillStyle='#14203c';g.font='10px '+getComputedStyle(document.body).getPropertyValue('--head');g.textAlign='center';g.textBaseline='middle';g.fillText(b.n,x,y+.5)}}
const pt=e=>{const r=cv.getBoundingClientRect(),k=1020/r.width;return[(e.clientX-r.left)*k,(e.clientY-r.top)*k]};
cv.addEventListener('pointerdown',e=>{if(moving)return;if(sunk==6)rack();cv.setPointerCapture(e.pointerId);aim={s:pt(e),p:pt(e)}});
cv.addEventListener('pointermove',e=>{if(aim)aim.p=pt(e)});
cv.addEventListener('pointercancel',()=>aim=null);
const pull=()=>{const dx=aim.s[0]-aim.p[0],dy=aim.s[1]-aim.p[1],d=Math.hypot(dx,dy);return[dx/(d||1),dy/(d||1),Math.min(1,d/220)]};
cv.addEventListener('pointerup',()=>{if(!aim)return;const[x,y,f]=pull();aim=null;if(f<.06)return;const v=250+f*1250;balls[0].vx=x*v;balls[0].vy=y*v;moving=true;shots++;say('')});
$('#rack').onclick=rack;
loop(cv,dt=>{if(moving){let a;for(let i=0;i<10;i++)a=step(dt/10);if(!a){moving=false;done()}}
const[g,W]=fit(cv);g.clearRect(0,0,W,W);g.scale(W/1020,W/1020);if(tab.width)g.drawImage(tab,0,0,1020,580);const c=balls[0];
if(aim&&!moving){const[x,y,f]=pull();if(f>.03){let t=1400,hit=null;for(const b of balls)if(b.n&&b.in){const dx=b.x-c.x,dy=b.y-c.y,m=dx*x+dy*y,q=dx*dx+dy*dy-m*m;if(m>0&&q<4*R*R){const h=m-Math.sqrt(4*R*R-q);if(h<t){t=h;hit=b}}}
for(const[w,o,v]of[[L+R,c.x,x],[Rr-R,c.x,x],[T+R,c.y,y],[B-R,c.y,y]])if((w-o)*v>0){const h=(w-o)/v;if(h<t){t=h;hit=null}}
const ex=c.x+x*t,ey=c.y+y*t;g.strokeStyle='#fffc';g.lineWidth=3;g.setLineDash([10,8]);g.beginPath();g.moveTo(c.x,c.y);g.lineTo(ex,ey);g.stroke();g.setLineDash([]);g.beginPath();g.arc(ex,ey,R,0,7);g.stroke();
if(hit){const d=Math.hypot(hit.x-ex,hit.y-ey);g.strokeStyle='#ffd23a';g.beginPath();g.moveTo(hit.x,hit.y);g.lineTo(hit.x+(hit.x-ex)/d*70,hit.y+(hit.y-ey)/d*70);g.stroke()}
g.save();g.translate(c.x,c.y);g.rotate(Math.atan2(y,x));const o=-R-8-f*90,q=g.createLinearGradient(0,-6,0,6);q.addColorStop(0,'#ffe2a8');q.addColorStop(1,'#b8722c');g.fillStyle='#0003';g.fillRect(o-420,4,420,8);g.fillStyle=q;g.beginPath();g.moveTo(o,-3);g.lineTo(o,3);g.lineTo(o-420,7);g.lineTo(o-420,-7);g.fill();g.fillStyle='#37a6ff';g.fillRect(o-7,-3,7,6);g.fillStyle='#8a1f2b';g.fillRect(o-420,-7,160,14);g.restore()}}
else if(!moving&&!shots&&!calm){g.strokeStyle='#fff';g.lineWidth=3;g.globalAlpha=.5+.5*Math.sin(performance.now()/300);g.beginPath();g.arc(c.x,c.y,R+9,0,7);g.stroke();g.globalAlpha=1}
balls.filter(b=>b.in).forEach(b=>ball(g,b))});
$$('.rival').forEach(r=>r.onclick=()=>{const m=(+r.dataset.m+1)%3;r.dataset.m=m;$('.say',r).textContent=m?'\u201c'+r.dataset['l'+m]+'\u201d':r.dataset.l0});
