import * as T from 'three';
const $=id=>document.getElementById(id),mi=document.body.dataset.kind==='mi',pi=Math.PI;
const canvas=$('model'),scene=new T.Scene(),cam=new T.OrthographicCamera(-5,5,3,-3,.1,100);
cam.position.z=16;
let renderer;
try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});}catch(e){$('controls').hidden=true;canvas.remove();throw e;}
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
const root=new T.Group();scene.add(root);
scene.add(new T.HemisphereLight(0xfff6ed,0xe2c8c8,1.75));
function light(c,i,...v){const l=new T.DirectionalLight(c,i);l.position.set(...v);scene.add(l)}
light(0xfff8ee,2.05,-3,6,5);light(0xc9eeff,1.55,4,2,-3);
const mat=(color,roughness=.48)=>new T.MeshStandardMaterial({color,roughness,side:T.DoubleSide});
const flesh=mat(0xcc6263),lining=mat(0xef9181),edge=mat(0xffbc9d),fat=mat(0xf6b83e),cap=mat(0xffdd84),clot=mat(0x742040,.36),blood=mat(0xcc122d,.32);
function mesh(g,m){const o=new T.Mesh(g,m);root.add(o);return o}
const bend=x=>mi?.11*x*x-.6:.35*Math.sin(.95*x);
const width=mi?3.78:4.05;
const plaque=(x,a)=>Math.exp(-Math.pow((x+(mi?.52:0))/(mi?1.28:1.5),2))*(mi?.46:.73)*(1-.19*Math.cos(a));
const r=(x,a)=>1.12-plaque(x,a);
function surface(n,k,point,m){
 const p=[],idx=[];
 for(let i=0;i<=n;i++)for(let j=0;j<=k;j++){
  p.push(...point(i/n,j/k));if(i*j){const a=i*(k+1)+j;idx.push(a-k-2,a-k-1,a,a-k-2,a,a-1)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();mesh(g,m)
}
const path=(x,a,s)=>[x,bend(x)+s*Math.cos(a),-s*Math.sin(a)];
const X=u=>width*(2*u-1);
const A=v=>pi*v;
for(const [m,rad] of [[flesh,()=>1.43],[lining,r]]){
 surface(112,54,(u,v)=>path(X(u),A(v),rad(X(u),A(v))),m)
}
for(const a of [0,pi]){
 for(const [m,low,high] of [[edge,1.28,1.43],[flesh,1.12,1.28],[fat,.12,1],[cap,0,.12]]){
 surface(112,2,(u,v)=>{const x=X(u),s=low+(high-low)*v;return path(x,a,high<=1?r(x,a)+s*plaque(x,a):s)},m)}
}
for(const x of [-width,width])surface(48,3,(u,v)=>path(x,A(u),1.12+.31*v),edge);
let seed=137;function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
const ball=new T.SphereGeometry(1,24,16);
if(mi){
 for(let i=0;i<92;i++){
  const a=rand()*pi*2,d=rand()**.5*.62,x=.14+rand()*.8;
  const o=mesh(ball,i%4?clot:mat(0x97233f));o.position.set(x,bend(x)+Math.cos(a)*d,Math.sin(a)*d*.8);
  o.scale.set(.27+rand()*.22,.19+rand()*.13,.2+rand()*.12)
 }
 const core=mesh(ball,clot);core.scale.set(.83,1.02,.89);core.position.set(.48,bend(.48),0)
}
const profile=[];for(let j=0;j<=40;j++){let a=j*pi/40,s=Math.sin(a);profile.push(new T.Vector2(.185*s,.087*Math.cos(a)*(.44+1.65*s*s)))}
const disc=new T.LatheGeometry(profile,28),cells=Array.from({length:mi?17:28},(_,i)=>({o:mesh(disc,blood),offset:(i+rand()*.6)/(mi?17:28),y:rand()*1.45-.72,z:rand()*.65-.25}));
let time=0,run=!matchMedia('(prefers-reduced-motion: reduce)').matches,visible=true,frame=0,prev=0;
let yaw,pitch;
function reset(){yaw=mi?.42:-.43;pitch=mi?-.34:.45;draw()}
function draw(){
 root.rotation.set(pitch,yaw,mi?-.18:.08);
 for(const c of cells){
  const t=(c.offset+time*.15)%1,x=-width+.24+t*(mi?width-.62:width*2-.48);
  const s=Math.max(.05,r(x,c.y<0?pi:0)-.21);
  c.o.position.set(x,bend(x)+c.y*s,c.z*s);c.o.rotation.set(1.15+c.z,3*c.y+t*4,c.offset*5);
  c.o.scale.setScalar(mi?Math.min(1,13*(1-t),18*t):1)
 }
 renderer.render(scene,cam)
}
function tick(ms){frame=0;if(!visible||!run)return;if(ms-prev>39){time+=Math.min(65,ms-prev)/1000;prev=ms;draw()}frame=requestAnimationFrame(tick)}
function sync(){$('toggle').textContent=run?'一時停止':'再生';if(!frame&&visible&&run)frame=requestAnimationFrame(tick)}
function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;renderer.setSize(w,h,false);cam.right=Math.max(4.86,2.85*w/h);cam.left=-cam.right;cam.top=cam.right*h/w;cam.bottom=-cam.top;cam.updateProjectionMatrix();draw()}
reset();resize();new ResizeObserver(resize).observe(canvas);
document.querySelector("img").hidden=true;$("controls").hidden=false;
new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(canvas);
let start;
canvas.onpointerdown=e=>{start=[e.clientX,e.clientY,yaw,pitch];canvas.setPointerCapture(e.pointerId)};
canvas.onlostpointercapture=()=>start=null;
canvas.onpointermove=e=>{if(start){yaw=start[2]+(e.clientX-start[0])*.012;pitch=Math.max(-1.3,Math.min(1.3,start[3]+(e.clientY-start[1])*.009));draw()}};
$('turn').onclick=()=>{yaw+=pi/6;draw()};$('reset').onclick=reset;$('toggle').onclick=()=>{run=!run;sync()};sync();
