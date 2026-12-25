/* Painted Realm
   Own-drawn parametric assets: palette, ground painting, road/pond recipes,
   prop drawing recipes, placement rules. No image files, no imports.
   Project code loads this first, then uses PAL, makeGround, freeSpot,
   canopyBlobs, DRAW and the shared world state (ground, objects, pathPts). */
const PAL={grass:'#6f8f57',grassL:'#93ac72',grassD:'#55703f',dirt:'#b49a72',dirtL:'#c4ac84',dirtD:'#967c58',
water:'#5e8a96',waterD:'#476e7c',waterL:'#7fa8b0',sand:'#c9b794',leaf:'#5e7f4a',leafL:'#7d9c5f',leafD:'#48663a',
pine:'#4a6848',pineD:'#3a563c',pineL:'#608858',trunk:'#7a5c44',trunkD:'#624836',wall:'#d8c6a8',wallD:'#c4b092',
roof:'#a96a54',roofD:'#8c5544',roofL:'#bc8066',wood:'#8a6a4e',woodD:'#6e5340',stone:'#8d8d84',stoneL:'#a4a498',stoneD:'#74746c',accent:'#b85c4e'};
const WORLD={w:2600,h:1700};
let seed=1,R=Math.random,ground=null,objects=[],pathPts=[];
let time=0;
const pond={x:2070,y:1160,rx:430,ry:265};
const housePos={x:660,y:625};

function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
const rr=(a,b)=>a+R()*(b-a), pick=a=>a[Math.floor(R()*a.length)];
const dist2=(x1,y1,x2,y2)=>(x1-x2)**2+(y1-y2)**2;
function ellipse(c,x,y,rx,ry,fill){c.beginPath();c.ellipse(x,y,rx,ry,0,0,6.29);c.fillStyle=fill;c.fill();}
function blob(c,x,y,rx,ry,wob,ph){c.beginPath();for(let i=0;i<=30;i++){const a=i/30*6.283,w=1+wob*(0.55*Math.sin(3*a+ph)+0.3*Math.sin(5*a+ph*2)+0.15*Math.sin(8*a+ph*3));const px=x+Math.cos(a)*rx*w,py=y+Math.sin(a)*ry*w;i?c.lineTo(px,py):c.moveTo(px,py);}c.closePath();}
function shadow(c,x,y,rx,ry,a){const g=c.createRadialGradient(x,y,2,x,y,rx);g.addColorStop(0,'rgba(38,52,34,'+(a||0.34)+')');g.addColorStop(1,'rgba(38,52,34,0)');c.save();c.translate(x,y);c.scale(1,ry/rx);c.translate(-x,-y);c.beginPath();c.arc(x,y,rx,0,6.29);c.fillStyle=g;c.fill();c.restore();}
function smoothLine(c,pts){c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length-1;i++){const mx=(pts[i][0]+pts[i+1][0])/2,my=(pts[i][1]+pts[i+1][1])/2;c.quadraticCurveTo(pts[i][0],pts[i][1],mx,my);}c.lineTo(pts[pts.length-1][0],pts[pts.length-1][1]);}
function samplePath(pts){const out=[];for(let i=0;i<pts.length-1;i++){for(let s=0;s<24;s++){const t=s/24;out.push([pts[i][0]+(pts[i+1][0]-pts[i][0])*t,pts[i][1]+(pts[i+1][1]-pts[i][1])*t]);}}return out;}

function makeGround(){
  ground=document.createElement('canvas');ground.width=WORLD.w;ground.height=WORLD.h;
  const g=ground.getContext('2d');
  const grad=g.createLinearGradient(0,0,0,WORLD.h);grad.addColorStop(0,'#7d9c62');grad.addColorStop(1,'#5f7f4c');
  g.fillStyle=grad;g.fillRect(0,0,WORLD.w,WORLD.h);
  for(let i=0;i<520;i++){g.globalAlpha=rr(.06,.17);ellipse(g,rr(0,WORLD.w),rr(0,WORLD.h),rr(50,230),rr(28,120),pick([PAL.grassL,PAL.grassD,PAL.grass]));}
  g.globalAlpha=1;
  // garden soil
  blob(g,330,1050,330,180,.12,2.1);g.fillStyle=PAL.dirt;g.globalAlpha=.75;g.fill();g.globalAlpha=1;
  g.strokeStyle='rgba(150,124,88,.75)';g.lineWidth=15;g.lineCap='round';
  for(let i=0;i<6;i++){const y=945+i*44;smoothLine(g,[[90,y+16],[330,y-10],[580,y+12]]);g.stroke();
    for(let x=125;x<560;x+=46){const yy=y+Math.sin(x/90)*7;g.strokeStyle='rgba(125,156,95,.95)';g.lineWidth=5;
      for(let k=0;k<5;k++){const a=-1.57+(k-2)*.5;g.beginPath();g.moveTo(x,yy);g.lineTo(x+Math.cos(a)*21,yy+Math.sin(a)*21);g.stroke();}
      g.strokeStyle='rgba(150,124,88,.75)';g.lineWidth=15;}}
  // paths: one junction, all segments stroked per layer so no seams cross the intersection
  const J=[1300,1160];
  const segs=[
    [[1250,1760],[1190,1430],J],
    [J,[1080,930],[830,760],[660,660]],
    [J,[1580,880],[1950,700],[2380,760],[2660,700]]
  ];
  pathPts=segs.flatMap(pts=>samplePath(pts));
  g.lineCap='round';g.lineJoin='round';
  for(const [w,col,al,blur] of [[152,PAL.dirtD,.45,7],[126,PAL.dirt,.95,3],[94,PAL.dirtL,.5,5]]){
    g.globalAlpha=al;g.strokeStyle=col;g.lineWidth=w;
    g.filter=blur?'blur('+blur+'px)':'none';
    for(const pts of segs){smoothLine(g,pts);g.stroke();}
    // junction pad, same layer, keeps the crossing one smooth blob
    ellipse(g,J[0],J[1],w*.62,w*.52,col);
  }
  g.filter='none';g.globalAlpha=1;
  // worn centre + earthy pebbles only
  for(const pts of segs)for(let i=0;i<70;i++){const q=pick(samplePath(pts));
    g.globalAlpha=rr(.25,.6);ellipse(g,q[0]+rr(-40,40),q[1]+rr(-26,26),rr(3,7),rr(2,4),pick([PAL.dirtD,PAL.sand,'#a8906c']));}
  g.globalAlpha=1;
  // cobbles at the junction
  for(let i=0;i<26;i++){const a=rr(0,6.28),rad=rr(8,64);
    ellipse(g,J[0]+Math.cos(a)*rad,J[1]+Math.sin(a)*rad*.8,rr(7,13),rr(5,9),pick([PAL.stoneL,PAL.sand,PAL.dirtL]));}
  // pond
  blob(g,pond.x,pond.y,pond.rx*1.13,pond.ry*1.16,.12,4.2);g.fillStyle=PAL.sand;g.fill();
  blob(g,pond.x,pond.y,pond.rx,pond.ry,.12,4.2);
  const wg=g.createLinearGradient(0,pond.y-pond.ry,0,pond.y+pond.ry);wg.addColorStop(0,PAL.waterL);wg.addColorStop(1,PAL.waterD);
  g.fillStyle=wg;g.fill();
  for(let i=0;i<22;i++){const x=pond.x+rr(-340,340),y=pond.y+rr(-190,190);
    if(((x-pond.x)/390)**2+((y-pond.y)/235)**2<.92){g.globalAlpha=rr(.08,.2);g.strokeStyle='#ebf4f0';g.lineWidth=rr(3,6);g.lineCap='round';
      g.beginPath();g.arc(x,y,rr(30,95),3.35,5.95);g.stroke();}}
  g.globalAlpha=1;
  for(let i=0;i<12;i++){const x=pond.x+rr(-320,320),y=pond.y+rr(-175,175);
    if(((x-pond.x)/380)**2+((y-pond.y)/225)**2<.9){const r=rr(17,31);g.beginPath();g.ellipse(x,y,r,r*.55,0,.45,5.9);g.fillStyle=PAL.leaf;g.fill();
      if(R()<.5)ellipse(g,x,y-4,6,5,'#e2c4c6');}}
  // grass strokes, flowers, tufts (static, on ground)
  g.lineCap='round';
  for(let i=0;i<3400;i++){const x=rr(0,WORLD.w),y=rr(0,WORLD.h);g.globalAlpha=rr(.12,.3);g.strokeStyle=pick([PAL.grassL,PAL.grassD,PAL.leafL]);g.lineWidth=rr(2,4);
    g.beginPath();g.moveTo(x,y);g.lineTo(x+rr(-5,5),y-rr(10,24));g.stroke();}
  g.globalAlpha=1;
  const nearPath=(x,y,d)=>pathPts.some(p=>dist2(x,y,p[0],p[1])<d*d);
  const inPond=(x,y)=>((x-pond.x)/(pond.rx*1.12))**2+((y-pond.y)/(pond.ry*1.14))**2<1;
  for(let i=0;i<240;i++){const x=rr(30,WORLD.w-30),y=rr(30,WORLD.h-30);if(inPond(x,y)||nearPath(x,y,66))continue;
    const c=pick(['#debec4','#e8dcc4','#ceaabe','#e2cda0']);
    for(let k=0;k<5;k++){const a=k/5*6.28;ellipse(g,x+Math.cos(a)*6,y+Math.sin(a)*4,5,4,c);}
    ellipse(g,x,y,3,3,'#d6b26e');}
  for(let i=0;i<520;i++){const x=rr(20,WORLD.w-20),y=rr(20,WORLD.h-20);if(inPond(x,y)||nearPath(x,y,60))continue;
    g.strokeStyle=pick([PAL.leaf,PAL.leafL,PAL.grassD]);g.lineWidth=4;
    for(let k=0;k<4;k++){const a=-1.57+(k-1.5)*.42,L=rr(16,31);g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*L,y+Math.sin(a)*L);g.stroke();}}
  // reeds
  for(let i=0;i<64;i++){const a=rr(2.5,5.8),x=pond.x+Math.cos(a)*pond.rx*rr(.96,1.05),y=pond.y+Math.sin(a)*pond.ry*rr(.96,1.05),h=rr(36,70);
    g.strokeStyle=PAL.leaf;g.lineWidth=5;g.beginPath();g.moveTo(x,y);g.lineTo(x+rr(-8,8),y-h);g.stroke();
    if(R()<.35){g.fillStyle=PAL.trunkD;g.beginPath();g.roundRect(x-5,y-h-24,10,32,5);g.fill();}}
}

function freeSpot(x,y,pad){
  if(x<70||y<150||x>WORLD.w-70||y>WORLD.h-60)return false;
  if(((x-pond.x)/(pond.rx+pad))**2+((y-pond.y)/(pond.ry+pad))**2<1)return false;
  if(x>housePos.x-360-pad&&x<housePos.x+370+pad&&y>housePos.y-520-pad&&y<housePos.y+70+pad)return false;
  if(pathPts.some(p=>dist2(x,y,p[0],p[1])<(86+pad)**2))return false;
  if(dist2(x,y,1250,1400)<230**2)return false;
  return true;
}
function canopyBlobs(s){const b=[];for(let i=0;i<30;i++){const a=rr(0,6.28),rad=Math.pow(R(),.6);
  b.push({dx:Math.cos(a)*rad*s*.92,dy:Math.sin(a)*rad*s*.6,r:rr(s*.34,s*.57),t:rad});}return b;}


/* ---------- drawing library ---------- */
function drawTree(c,o){
  shadow(c,o.x+o.s*.2,o.y+o.s*.05,o.s*.95,o.s*.24,.32);
  const tw=o.s*.13;c.fillStyle=PAL.trunk;
  c.beginPath();c.moveTo(o.x-tw,o.y);c.lineTo(o.x-tw*.55,o.y-o.s*.95);c.lineTo(o.x+tw*.55,o.y-o.s*.95);c.lineTo(o.x+tw,o.y);c.fill();
  c.fillStyle=PAL.trunkD;c.beginPath();c.moveTo(o.x,o.y);c.lineTo(o.x+tw*.55,o.y-o.s*.95);c.lineTo(o.x+tw,o.y);c.fill();
  c.strokeStyle=PAL.trunkD;c.lineWidth=o.s*.09;c.lineCap='round';
  for(const sx of[-1,1]){c.beginPath();c.moveTo(o.x,o.y-o.s*.78);c.lineTo(o.x+sx*o.s*.42,o.y-o.s*1.18);c.stroke();}
  const top=o.y-o.s*1.55;
  const sway=Math.sin(time*1.6+((o.seed||Math.floor(o.x+o.y))%97))*.035*o.s;
  for(const b of o.blobs){const t=(b.dy+o.s*.62)/(o.s*1.24);
    c.fillStyle=t<.38?PAL.leafL:(t<.72?PAL.leaf:PAL.leafD);
    if(b.dx>o.s*.25&&t>=.38)c.fillStyle=PAL.leafD;
    ellipse(c,o.x+b.dx+sway,top+b.dy+Math.sin(time*1.6+b.dx*.05)*2,b.r,b.r*.82,c.fillStyle);}
  c.globalAlpha=.5;
  for(let i=0;i<7;i++){const b=o.blobs[i*3];ellipse(c,o.x+b.dx+sway-o.s*.18,top+b.dy-o.s*.2,b.r*.55,b.r*.4,'#b9cf9e');}
  c.globalAlpha=1;
  if(o.apples)for(let i=0;i<11;i++){const b=o.blobs[(i*2+3)%o.blobs.length];
    ellipse(c,o.x+b.dx+sway,top+b.dy+8,8,8,PAL.accent);ellipse(c,o.x+b.dx+sway-3,top+b.dy+5,3,3,'#e8beb0');}
}
function drawPine(c,o){
  shadow(c,o.x+o.s*.18,o.y+o.s*.04,o.s*.8,o.s*.22,.3);
  c.fillStyle=PAL.trunkD;c.fillRect(o.x-o.s*.09,o.y-o.s*.5,o.s*.18,o.s*.5);
  const R2=mulberry(o.seed||Math.floor(o.x*11+o.y*7));
  const psway=Math.sin(time*1.4+((o.seed||Math.floor(o.x+o.y))%89))*.02*o.s;
  for(let i=0;i<4;i++){const w=o.s*(1.05-i*.21)*(0.92+R2()*.16),yb=o.y-o.s*(.42+i*.52),yt=yb-o.s*(.88+R2()*.16),xo=psway*i/3;
    c.fillStyle=i<2?PAL.pineD:PAL.pine;
    c.beginPath();c.moveTo(o.x-w+xo*.4,yb);c.lineTo(o.x+xo,yt);c.lineTo(o.x+w+xo*.4,yb);c.lineTo(o.x+w*.45+xo*.6,yb+o.s*.14);c.lineTo(o.x+xo*.6,yb-o.s*.05);c.lineTo(o.x-w*.45+xo*.6,yb+o.s*.14);c.closePath();c.fill();
    c.globalAlpha=.45;c.fillStyle=PAL.pineL;
    c.beginPath();c.moveTo(o.x-w+xo*.4,yb);c.lineTo(o.x+xo,yt);c.lineTo(o.x-w*.1+xo*.7,yb);c.closePath();c.fill();c.globalAlpha=1;}
}
function drawBush(c,o){
  shadow(c,o.x+o.s*.1,o.y+o.s*.3,o.s*.9,o.s*.28,.28);
  const R2=mulberry(o.seed||Math.floor(o.x*7+o.y*13));
  for(let i=0;i<14;i++){const a=R2()*6.28,rad=R2()*o.s*.6,x=o.x+Math.cos(a)*rad,y=o.y+Math.sin(a)*rad*.55-o.s*.12,r=o.s*(.34+R2()*.22);
    ellipse(c,x,y,r,r*.8,y>o.y?PAL.leafD:PAL.leaf);}
  for(let i=0;i<7;i++){const x=o.x+(R2()-.65)*o.s,y=o.y-o.s*(.25+R2()*.4),r=o.s*(.15+R2()*.15);
    c.globalAlpha=.75;ellipse(c,x,y,r,r*.75,PAL.leafL);c.globalAlpha=1;}
}
function drawRock(c,o){
  const s=o.s;shadow(c,o.x+s*.15,o.y+s*.3,s*.85,s*.25,.3);
  const R2=mulberry(o.seed||Math.floor(o.x*7+o.y*13)), j=()=> (R2()-.5)*s*.22;
  const pts=[[o.x-s,o.y+s*.35],[o.x-s*.72+j(),o.y-s*.42+j()],[o.x-s*.18+j(),o.y-s*.78+j()],[o.x+s*.52+j(),o.y-s*.62+j()],[o.x+s,o.y+s*.05+j()],[o.x+s*.8,o.y+s*.4]];
  c.fillStyle=PAL.stone;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill();
  c.fillStyle=PAL.stoneL;c.beginPath();[pts[1],pts[2],pts[3],[o.x+s*.1,o.y-s*.05],[o.x-s*.4,o.y+s*.05]].forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill();
  c.fillStyle=PAL.stoneD;c.beginPath();[[o.x+s*.1,o.y-s*.05],pts[3],pts[4],pts[5]].forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill();
}
function drawLamp(c,o){
  const fl=.9+Math.sin(time*3+o.ph)*.1;
  const g=c.createRadialGradient(o.x,o.y-145,4,o.x,o.y-145,105*fl);
  g.addColorStop(0,'rgba(246,224,168,.5)');g.addColorStop(1,'rgba(246,224,168,0)');
  c.fillStyle=g;c.beginPath();c.arc(o.x,o.y-145,105*fl,0,6.29);c.fill();
  shadow(c,o.x+6,o.y+4,30,9,.3);
  c.strokeStyle=PAL.woodD;c.lineWidth=11;c.lineCap='round';
  c.beginPath();c.moveTo(o.x,o.y);c.lineTo(o.x,o.y-128);c.stroke();
  c.fillStyle='#f6e0a8';c.beginPath();c.roundRect(o.x-24,o.y-172,48,52,9);c.fill();
  c.fillStyle=PAL.roofD;c.beginPath();c.moveTo(o.x-34,o.y-168);c.lineTo(o.x,o.y-202);c.lineTo(o.x+34,o.y-168);c.closePath();c.fill();
}
function drawCrate(c,o){const s=o.s;shadow(c,o.x+8,o.y+s*.08,s*.72,s*.18,.3);
  c.fillStyle=PAL.wood;c.beginPath();c.roundRect(o.x-s/2,o.y-s,s,s,8);c.fill();
  c.fillStyle='#a98a68';c.fillRect(o.x-s/2,o.y-s,s,s*.18);
  c.strokeStyle='rgba(110,83,64,.85)';c.lineWidth=6;
  for(const t of[.36,.68]){c.beginPath();c.moveTo(o.x-s/2,o.y-s*t);c.lineTo(o.x+s/2,o.y-s*t);c.stroke();}
  c.beginPath();c.moveTo(o.x-s/2,o.y-s);c.lineTo(o.x+s/2,o.y);c.stroke();}
function drawBarrel(c,o){const s=o.s;shadow(c,o.x+8,o.y+5,s*.6,s*.17,.3);
  c.fillStyle=PAL.wood;c.beginPath();c.roundRect(o.x-s*.42,o.y-s,s*.84,s,s*.3);c.fill();
  ellipse(c,o.x,o.y-s,s*.42,s*.14,'#a98a68');
  c.strokeStyle=PAL.woodD;c.lineWidth=7;
  for(const t of[.28,.72]){c.beginPath();c.ellipse(o.x,o.y-s*t,s*.44,13,0,.15,3);c.stroke();}}
function drawFence(c,o){
  const n=7;c.strokeStyle=PAL.wood;c.lineWidth=11;c.lineCap='round';
  for(const off of[26,52]){c.beginPath();c.moveTo(o.x,o.y-off);c.lineTo(o.x2,o.y2-off);c.stroke();}
  for(let i=0;i<=n;i++){const x=o.x+(o.x2-o.x)*i/n,y=o.y+(o.y2-o.y)*i/n;
    c.fillStyle=PAL.woodD;c.beginPath();c.roundRect(x-8,y-78,16,82,6);c.fill();
    ellipse(c,x,y-78,8,8,PAL.wood);}
}
function drawHouse(c,o){
  const cx=o.x,cy=o.y,x0=cx-250,x1=cx+210,yb=cy,yt=cy-265,ridge=yt-205;
  shadow(c,cx+40,cy+16,340,56,.34);
  c.fillStyle=PAL.wallD;c.beginPath();
  c.moveTo(x1,yt+30);c.lineTo(x1+105,yt-25);c.lineTo(x1+105,yb-55);c.lineTo(x1,yb);c.closePath();c.fill();
  const wg=c.createLinearGradient(0,yt,0,yb);wg.addColorStop(0,PAL.wall);wg.addColorStop(1,PAL.wallD);
  c.fillStyle=wg;c.fillRect(x0,yt,x1-x0,yb-yt);
  c.fillStyle=PAL.stone;c.beginPath();c.roundRect(x0-8,yb-42,x1-x0+16,48,14);c.fill();
  for(let x=x0+20;x<x1-30;x+=58)ellipse(c,x+23,yb-19,23,15,(x/58)%2?PAL.stoneL:PAL.stoneD);
  c.fillStyle='rgba(138,106,78,.9)';
  c.beginPath();c.roundRect(x0+6,yt,15,yb-yt-36,6);c.fill();
  c.beginPath();c.roundRect(x1-18,yt,15,yb-yt-36,6);c.fill();
  c.beginPath();c.roundRect(x0,yt,x1-x0,16,7);c.fill();
  c.fillStyle=PAL.roofD;c.beginPath();
  c.moveTo(x1-6,yt+8);c.lineTo(cx+92,ridge);c.lineTo(cx+202,ridge-52);c.lineTo(x1+128,yt-38);c.closePath();c.fill();
  c.fillStyle=[PAL.roof,'#9d6a58','#b2765c'][(o.seed||0)%3];c.beginPath();
  c.moveTo(x0-55,yt+22);c.lineTo(cx-155,ridge);c.lineTo(cx+92,ridge);c.lineTo(x1+28,yt+22);c.closePath();c.fill();
  c.strokeStyle='rgba(140,85,68,.55)';c.lineWidth=7;c.lineCap='round';
  for(let i=1;i<6;i++){const t=i/6,y=ridge+(yt+22-ridge)*t;
    const lx=(cx-155)+((x0-55)-(cx-155))*t,rx=(cx+92)+((x1+28)-(cx+92))*t;
    c.beginPath();c.arc((lx+rx)/2,y-30,(rx-lx)/2,.12,3.02);c.stroke();}
  c.strokeStyle=PAL.roofL;c.lineWidth=17;
  c.beginPath();c.moveTo(cx-158,ridge);c.lineTo(cx+96,ridge);c.stroke();
  const chx=cx+128;
  c.fillStyle=PAL.stone;c.beginPath();c.roundRect(chx,ridge-92,58,126,8);c.fill();
  c.fillStyle=PAL.stoneD;c.beginPath();c.roundRect(chx-7,ridge-106,72,24,8);c.fill();
  for(let i=0;i<5;i++){const t=(time*.14+i/5)%1;
    c.globalAlpha=.34*(1-t);ellipse(c,chx+29+t*90,ridge-128-t*130,17+t*34,(17+t*34)*.7,'#f0f2f0');}
  c.globalAlpha=1;
  const dx=cx-28;
  c.fillStyle=PAL.woodD;c.beginPath();c.roundRect(dx-52,yb-178,104,144,46);c.fill();
  c.fillStyle=PAL.wood;c.beginPath();c.roundRect(dx-40,yb-166,80,132,38);c.fill();
  c.strokeStyle='rgba(110,83,64,.8)';c.lineWidth=6;
  c.beginPath();c.moveTo(dx,yb-160);c.lineTo(dx,yb-40);c.stroke();
  ellipse(c,dx+26,yb-96,8,8,'#d6b26e');
  for(const wx of[x0+78,x1-92]){
    c.fillStyle=PAL.woodD;c.beginPath();c.roundRect(wx-46,yt+74,92,102,16);c.fill();
    c.fillStyle='#f4d8a0';c.beginPath();c.roundRect(wx-36,yt+84,72,82,12);c.fill();
    c.strokeStyle=PAL.woodD;c.lineWidth=7;
    c.beginPath();c.moveTo(wx,yt+84);c.lineTo(wx,yt+166);c.moveTo(wx-36,yt+125);c.lineTo(wx+36,yt+125);c.stroke();
    c.fillStyle=PAL.wood;c.beginPath();c.roundRect(wx-52,yt+176,104,20,8);c.fill();}
  const R2=mulberry(o.seed||99);
  c.globalAlpha=.88;
  for(let i=0;i<17;i++){const x=x0-4+R2()*30,y=yb-40-R2()*205,r=9+R2()*10;
    ellipse(c,x,y,r,r*.75,R2()<.5?PAL.leaf:PAL.leafL);}
  c.globalAlpha=1;
}
const DRAW={tree:drawTree,pine:drawPine,bush:drawBush,rock:drawRock,lamp:drawLamp,crate:drawCrate,barrel:drawBarrel,fence:drawFence,house:drawHouse};

/* Ground patch recipe: one material, painted whole, feathered by the caller. */
function paintPatch(c,x,y,w,h,type,seed){
  const keep=R; R=mulberry(seed||1);
  c.save(); c.beginPath(); c.rect(x,y,w,h); c.clip();
  const base={grass:['#7d9c62','#5f7f4c'],dirt:[PAL.dirtL,PAL.dirt],sand:['#d8c8a6',PAL.sand],
              water:[PAL.waterL,PAL.waterD],stone:[PAL.stoneL,PAL.stoneD]}[type];
  const g=c.createLinearGradient(0,y,0,y+h); g.addColorStop(0,base[0]); g.addColorStop(1,base[1]);
  c.fillStyle=g; c.fillRect(x,y,w,h);
  const cols={grass:[PAL.grassL,PAL.grassD,PAL.grass],dirt:[PAL.dirtD,PAL.dirtL,PAL.sand],
              sand:[PAL.sand,PAL.dirtL,'#e2d4b2'],water:[PAL.waterL,PAL.waterD,PAL.water],
              stone:[PAL.stone,PAL.stoneL,PAL.stoneD]}[type];
  for(let i=0;i<90;i++){c.globalAlpha=rr(.07,.2);
    ellipse(c,x+rr(0,w),y+rr(0,h),rr(24,110),rr(14,60),pick(cols));}
  c.globalAlpha=1; c.lineCap='round';
  if(type==='grass'){
    for(let i=0;i<700;i++){const px=x+rr(0,w),py=y+rr(0,h);
      c.globalAlpha=rr(.14,.34);c.strokeStyle=pick([PAL.grassL,PAL.grassD,PAL.leafL]);c.lineWidth=rr(2,4);
      c.beginPath();c.moveTo(px,py);c.lineTo(px+rr(-5,5),py-rr(10,24));c.stroke();}
    c.globalAlpha=1;
    for(let i=0;i<26;i++){const px=x+rr(16,w-16),py=y+rr(16,h-16);
      const col=pick(['#debec4','#e8dcc4','#ceaabe','#e2cda0']);
      for(let k=0;k<5;k++){const a=k/5*6.28;ellipse(c,px+Math.cos(a)*6,py+Math.sin(a)*4,5,4,col);}
      ellipse(c,px,py,3,3,'#d6b26e');}
  }else if(type==='water'){
    for(let i=0;i<34;i++){const px=x+rr(30,w-30),py=y+rr(20,h-20);
      c.globalAlpha=rr(.16,.4);c.strokeStyle='#ebf4f0';c.lineWidth=rr(3,6);
      c.beginPath();c.arc(px,py,rr(26,80),3.35,5.95);c.stroke();}
    c.globalAlpha=1;
    for(let i=0;i<6;i++){const px=x+rr(40,w-40),py=y+rr(34,h-34),r=rr(16,28);
      c.beginPath();c.ellipse(px,py,r,r*.55,0,.45,5.9);c.fillStyle=PAL.leaf;c.fill();
      if(R()<.5)ellipse(c,px,py-4,6,5,'#e2c4c6');}
  }else if(type==='stone'){
    for(let i=0;i<70;i++){const px=x+rr(10,w-10),py=y+rr(10,h-10);
      ellipse(c,px,py,rr(14,42),rr(9,24),pick(cols));}
    c.strokeStyle='rgba(90,90,82,.4)';c.lineWidth=3;
    for(let i=0;i<14;i++){const px=x+rr(0,w),py=y+rr(0,h);
      c.beginPath();c.moveTo(px,py);c.lineTo(px+rr(-70,70),py+rr(-30,30));c.stroke();}
  }else{
    for(let i=0;i<180;i++){c.globalAlpha=rr(.25,.6);
      ellipse(c,x+rr(0,w),y+rr(0,h),rr(3,8),rr(2,5),pick(cols));}
    c.globalAlpha=1;
  }
  c.restore(); R=keep;
}

/* Road recipe: layered thick-brush strokes along smooth curves.
   Segments share junction points; all segments are stroked per layer. */
function paintRoad(c,segs,width,seed,style){
  const keep=R; R=mulberry(seed||1);
  style=style||'dirt';
  const palettes={
    dirt:[[width,PAL.dirtD,.45,7],[width*.83,PAL.dirt,.95,3],[width*.62,PAL.dirtL,.5,5]],
    stone:[[width,'#74746c',.5,7],[width*.86,'#8d8d84',.96,3],[width*.64,'#a4a498',.55,5]],
    sand:[[width,'#b49a72',.45,7],[width*.84,PAL.sand,.95,3],[width*.62,'#dcc9a4',.55,5]],
    trail:[[width*.9,PAL.dirtD,.28,9],[width*.66,PAL.dirt,.55,6],[width*.4,PAL.dirtL,.35,6]],
    snow:[[width,'#b9c8c4',.5,7],[width*.84,'#cfdbd7',.95,3],[width*.6,'#e2eae7',.6,5]],
    plank:[[width,'#624836',.55,6],[width*.88,PAL.woodD,.96,2],[width*.72,PAL.wood,.9,2]],
  };
  const layers=palettes[style]||palettes.dirt;
  c.lineCap='round'; c.lineJoin='round';
  for(const [w,col,al,blur] of layers){
    c.globalAlpha=al; c.strokeStyle=col; c.lineWidth=w;
    c.filter=blur?'blur('+blur+'px)':'none';
    for(const pts of segs){smoothLine(c,pts);c.stroke();}
    const seen=new Set();
    for(const pts of segs)for(const p of [pts[0],pts[pts.length-1]]){
      const k=p[0]+','+p[1]; if(seen.has(k))continue; seen.add(k);
      ellipse(c,p[0],p[1],w*.62,w*.52,col);}
  }
  c.filter='none'; c.globalAlpha=1;
  const sampled=segs.flatMap(pts=>samplePath(pts));
  if(style==='stone'){
    for(let i=0;i<sampled.length;i+=2){
      const q=sampled[i];
      for(let j=0;j<3;j++){
        const off=(j-1)*width*.27+rr(-7,7);
        c.globalAlpha=rr(.5,.9);
        ellipse(c,q[0]+off,q[1]+rr(-width*.16,width*.16),rr(15,26),rr(10,17),
          pick([PAL.stoneL,PAL.stone,'#9a9a90']));
      }
    }
  }else if(style==='plank'){
    c.strokeStyle='rgba(98,72,54,.8)';c.lineCap='round';
    for(let i=2;i<sampled.length-2;i+=5){
      const a=sampled[i-2],b=sampled[i+2],q=sampled[i];
      let dx=b[0]-a[0],dy=b[1]-a[1];const m=Math.hypot(dx,dy)||1;dx/=m;dy/=m;
      c.lineWidth=6;c.globalAlpha=.5;
      c.beginPath();
      c.moveTo(q[0]-dy*width*.42,q[1]+dx*width*.42);
      c.lineTo(q[0]+dy*width*.42,q[1]-dx*width*.42);
      c.stroke();
    }
  }else{
    const speckles={
      dirt:[PAL.dirtD,PAL.sand,'#a8906c'],
      sand:[PAL.dirtL,'#e2d4b2','#c9b794'],
      trail:[PAL.dirtD,PAL.grassD,PAL.sand],
      snow:['#ffffff','#c2d2ce','#a9c4ca'],
    }[style]||[PAL.dirtD,PAL.sand,'#a8906c'];
    for(let i=0;i<90;i++){const q=pick(sampled);
      c.globalAlpha=rr(.2,.55);
      ellipse(c,q[0]+rr(-width*.3,width*.3),q[1]+rr(-width*.2,width*.2),rr(3,7),rr(2,4),pick(speckles));}
  }
  c.globalAlpha=1; R=keep;
}

/* Object placement generator: scatter with road, pond and house clearance. */
function generateObjects(seedValue){
  const keep=R; R=mulberry((seedValue||1)*31+7);
  const list=[{type:'house',x:housePos.x,y:housePos.y,s:1,r:0}];
  const add=(type,n,smin,smax,rad)=>{let placed=0,tries=0;
    while(placed<n&&tries++<900){const x=rr(70,WORLD.w-70),y=rr(190,WORLD.h-60),sz=rr(smin,smax);
      if(!freeSpot(x,y,40))continue;
      if(list.some(o=>o.type!=='house'&&dist2(x,y,o.x,o.y)<(rad+70)**2))continue;
      list.push({type,x,y,s:sz,r:rad,seed:Math.floor(rr(1,999999)),
        blobs:type==='tree'?canopyBlobs(sz):null,apples:type==='tree'&&R()<.22,ph:rr(0,6.28)});placed++;}};
  add('tree',34,74,128,17);add('pine',20,92,150,15);add('bush',26,42,72,0);add('rock',16,30,62,36);
  const lampAnchors=[[830,760],[1080,930],[1210,1330],[1520,1080],[1950,700],[700,680]];
  for(const [ax,ay] of lampAnchors){
    let best=null,bestScore=1e9;
    for(let i=0;i<14;i++){
      const a=i/40*6.283, rad=118+((i*37)%50);
      const x=ax+Math.cos(a)*rad, y=ay+Math.sin(a)*rad*.82;
      if(x<70||y<170||x>WORLD.w-70||y>WORLD.h-60)continue;
      if(((x-pond.x)/(pond.rx+30))**2+((y-pond.y)/(pond.ry+30))**2<1)continue;
      if(x>housePos.x-340&&x<housePos.x+350&&y>housePos.y-500&&y<housePos.y+60)continue;
      let md=1e9;for(const q of pathPts){const d=Math.hypot(x-q[0],y-q[1]);if(d<md)md=d;}
      if(md<100||md>175)continue;
      if(list.some(o=>o.r&&dist2(x,y,o.x,o.y)<90**2))continue;
      const score=Math.abs(md-122);
      if(score<bestScore){bestScore=score;best=[x,y];}
    }
    if(best)list.push({type:'lamp',x:best[0],y:best[1],s:1,r:12,ph:rr(0,6.28)});
  }
  list.push({type:'crate',x:1010,y:645,s:74,r:34},{type:'barrel',x:1092,y:652,s:88,r:34},
            {type:'crate',x:958,y:662,s:56,r:28});
  list.push({type:'fence',x:330,y:1280,x2:760,y2:1245,s:1,r:0});
  list.push({type:'fence',x:1620,y:560,x2:2050,y2:520,s:1,r:0});
  list.push({type:'windmill',x:400,y:470,s:.92,r:110,seed:seedValue+31});
  list.push({type:'well',x:940,y:1020,s:.95,r:70,seed:seedValue+37});
  list.push({type:'campfire',x:900,y:1460,s:1,r:52,seed:seedValue+41});
  list.push({type:'scarecrow',x:420,y:1080,s:1,r:30,seed:seedValue+43});
  list.push({type:'haybale',x:580,y:1180,s:1,r:52,seed:seedValue+47});
  list.push({type:'cropplot',x:430,y:1330,s:.92,r:0,stage:3,seed:seedValue+53});
  list.push({type:'cropplot',x:760,y:1330,s:.92,r:0,stage:1,seed:seedValue+59});
  {const keepR=R;R=mulberry(seedValue+61);
   list.push({type:'fruittree',x:2050,y:430,s:104,r:26,seed:seedValue+61,blobs:canopyBlobs(104)});
   R=keepR;}
  const doorFront=list.filter(o=>!(
    ['tree','pine','bush','fruittree'].includes(o.type)&&
    o.x>housePos.x-280&&o.x<housePos.x+240&&o.y>housePos.y-30&&o.y<housePos.y+330));
  R=keep;
  return doorFront;
}

/* Map validator: returns [{name, ok, value}] for a generated world. */
function validateWorld(data){
  const objs=data.objects||[], pts=data.pathPts||[];
  const pd=data.pond||pond, hp=data.housePos||housePos;
  const spawn=data.spawn||[1250,1400];
  const solid=objs.filter(o=>['tree','pine','bush','rock','lamp','crate','barrel','well','windmill','campfire','scarecrow','haybale','fruittree'].includes(o.type));
  const minRoad=o=>{let m=1e9;for(const q of pts){const d=Math.hypot(o.x-q[0],o.y-q[1]);if(d<m)m=d;}return m;};
  const onRoad=solid.filter(o=>minRoad(o)<=82).length;
  const inPond=solid.filter(o=>((o.x-pd.x)/(pd.rx*1.02))**2+((o.y-pd.y)/(pd.ry*1.02))**2<1).length;
  const inHouse=solid.filter(o=>o.x>hp.x-260&&o.x<hp.x+260&&o.y>hp.y-200&&o.y<hp.y+10).length;
  const spawnBlocked=solid.filter(o=>o.r&&dist2(o.x,o.y,spawn[0],spawn[1])<95**2).length;
  const roadOk=pts.length>40
    && Math.max(...pts.map(p=>p[1]))>WORLD.h-30
    && Math.max(...pts.map(p=>p[0]))>WORLD.w-30
    && Math.min(...pts.map(p=>Math.hypot(p[0]-(hp.x-28),p[1]-hp.y)))<110
    && Math.min(...pts.map(p=>Math.hypot(p[0]-pd.x,p[1]-pd.y)))<pd.rx+190;
  const veg=objs.filter(o=>['tree','pine','bush'].includes(o.type));
  const cells={};
  for(const o of veg){const k=Math.floor(o.x/(WORLD.w/4))+','+Math.floor(o.y/(WORLD.h/3));cells[k]=(cells[k]||0)+1;}
  const maxCell=Math.max(0,...Object.values(cells));
  const densityOk=veg.length>=55&&veg.length<=115&&maxCell<=24;
  const outBounds=objs.filter(o=>o.x<30||o.y<60||o.x>WORLD.w-30||o.y>WORLD.h-20).length;
  return [
    {name:'Objects off road',ok:onRoad===0,value:onRoad},
    {name:'Objects out of pond',ok:inPond===0,value:inPond},
    {name:'Objects clear of house',ok:inHouse===0,value:inHouse},
    {name:'Spawn clear',ok:spawnBlocked===0,value:spawnBlocked},
    {name:'Roads connected',ok:roadOk,value:pts.length},
    {name:'Density balanced',ok:densityOk,value:veg.length+' / max '+maxCell},
    {name:'Objects in bounds',ok:outBounds===0,value:outBounds},
  ];
}

/* ---- Beach biome recipes ---- */
function drawPalm(c,o){
  const s=o.s, R2=mulberry(o.seed||Math.floor(o.x*7+o.y*13));
  const lean=(R2()-.5)*s*.7;
  shadow(c,o.x+s*.25,o.y+s*.05,s*.85,s*.2,.3);
  c.strokeStyle=PAL.trunk; c.lineCap='round';
  const topX=o.x+lean, topY=o.y-s*1.7;
  for(let i=0;i<7;i++){
    const t0=i/7,t1=(i+1)/7;
    const px=t=>o.x+lean*t*t, py=t=>o.y-s*1.7*t;
    c.lineWidth=s*.16*(1-t0*.45);
    c.strokeStyle=i%2?PAL.trunk:PAL.trunkD;
    c.beginPath();c.moveTo(px(t0),py(t0));c.lineTo(px(t1),py(t1));c.stroke();
  }
  for(let i=0;i<9;i++){
    const a=-Math.PI*(0.08+0.84*i/8)+(R2()-.5)*.22+Math.sin(time*1.8+((o.seed||Math.floor(o.x+o.y))%83)+i*.35)*.035;
    const len=s*(0.95+R2()*.35);
    const ex=topX+Math.cos(a)*len, ey=topY+Math.sin(a)*len*.62+s*.34;
    const mx=topX+Math.cos(a)*len*.55, my=topY+Math.sin(a)*len*.5-s*.22;
    c.strokeStyle=i%3?PAL.leaf:PAL.leafL; c.lineWidth=s*.085;
    c.beginPath();c.moveTo(topX,topY);c.quadraticCurveTo(mx,my,ex,ey);c.stroke();
    c.lineWidth=s*.04;c.strokeStyle=PAL.leafD;
    for(let k=1;k<=4;k++){const t=k/5;
      const fx=(1-t)*(1-t)*topX+2*(1-t)*t*mx+t*t*ex;
      const fy=(1-t)*(1-t)*topY+2*(1-t)*t*my+t*t*ey;
      c.beginPath();c.moveTo(fx,fy);c.lineTo(fx+Math.cos(a+.9)*s*.17,fy+Math.abs(Math.sin(a+.9))*s*.15+s*.05);c.stroke();}
  }
  ellipse(c,topX-s*.1,topY+s*.1,s*.11,s*.11,PAL.trunkD);
  ellipse(c,topX+s*.12,topY+s*.13,s*.1,s*.1,'#8a6a4e');
}
function drawDock(c,o){
  const w=o.w||260, d=o.d||64;
  shadow(c,o.x+w/2,o.y+d+16,w*.52,17,.26);
  c.fillStyle=PAL.woodD;
  for(const px of [14,w*.38,w*.68,w-16]){
    c.beginPath();c.roundRect(o.x+px-8,o.y+d-8,16,52,6);c.fill();}
  for(let i=0;i<9;i++){
    const px=o.x+i*(w/9);
    c.fillStyle=i%2?PAL.wood:'#9a7a5c';
    c.beginPath();c.roundRect(px+2,o.y,w/9-4,d,5);c.fill();
  }
  c.fillStyle='rgba(110,83,64,.75)';
  c.fillRect(o.x,o.y+d-9,w,7);
  c.strokeStyle='rgba(232,220,196,.85)';c.lineWidth=5;c.lineCap='round';
  c.beginPath();c.moveTo(o.x+16,o.y+8);
  c.quadraticCurveTo(o.x+w/2,o.y+30,o.x+w-16,o.y+8);c.stroke();
}
function drawBoat(c,o){
  const s=o.s||1;
  const bob=Math.sin(time*1.7+((o.seed||Math.floor(o.x+o.y))%79))*5*s;
  shadow(c,o.x,o.y+16*s,96*s,16*s,.28);
  c.globalAlpha=.35+.18*Math.sin(time*1.7+1);
  c.strokeStyle='#ebf4f0';c.lineWidth=4*s;
  c.beginPath();c.ellipse(o.x,o.y+18*s,(92+10*Math.sin(time*1.7))*s,15*s,0,.15,3.0);c.stroke();
  c.globalAlpha=1;
  c.save();c.translate(o.x,o.y+bob);c.rotate(Math.sin(time*1.35)*.028);c.translate(-o.x,-o.y);
  c.fillStyle=PAL.woodD;
  c.beginPath();
  c.moveTo(o.x-92*s,o.y-26*s);c.quadraticCurveTo(o.x-70*s,o.y+24*s,o.x,o.y+28*s);
  c.quadraticCurveTo(o.x+70*s,o.y+24*s,o.x+96*s,o.y-30*s);
  c.lineTo(o.x+74*s,o.y-34*s);c.quadraticCurveTo(o.x,o.y-12*s,o.x-74*s,o.y-34*s);
  c.closePath();c.fill();
  c.fillStyle=PAL.accent;c.fillRect(o.x-80*s,o.y-30*s,168*s,9*s);
  c.strokeStyle=PAL.trunkD;c.lineWidth=8*s;c.lineCap='round';
  c.beginPath();c.moveTo(o.x,o.y-26*s);c.lineTo(o.x,o.y-150*s);c.stroke();
  c.fillStyle='#ece0c8';
  c.beginPath();c.moveTo(o.x+8*s,o.y-146*s);
  c.quadraticCurveTo(o.x+78*s,o.y-92*s,o.x+10*s,o.y-38*s);c.closePath();c.fill();
  c.fillStyle='#ddd0b2';
  c.beginPath();c.moveTo(o.x-8*s,o.y-138*s);
  c.quadraticCurveTo(o.x-56*s,o.y-94*s,o.x-10*s,o.y-40*s);c.closePath();c.fill();
  c.restore();
}
function drawBeachHut(c,o){
  const s=o.s||1, x=o.x, y=o.y;
  shadow(c,x+16*s,y+10*s,150*s,24*s,.3);
  c.fillStyle=PAL.woodD;
  for(const px of [-104,-38,38,104])c.fillRect(x+px*s-7*s,y-58*s,14*s,62*s);
  const g=c.createLinearGradient(0,y-210*s,0,y-50*s);
  g.addColorStop(0,'#e6d7ba');g.addColorStop(1,'#d3bd97');
  c.fillStyle=g;c.beginPath();c.roundRect(x-122*s,y-208*s,244*s,154*s,10*s);c.fill();
  c.fillStyle=PAL.wood;c.beginPath();c.roundRect(x-140*s,y-66*s,280*s,18*s,8*s);c.fill();
  // thatch roof
  c.fillStyle='#b49a68';
  c.beginPath();c.moveTo(x-158*s,y-196*s);c.lineTo(x,y-306*s);c.lineTo(x+158*s,y-196*s);
  c.quadraticCurveTo(x,y-168*s,x-158*s,y-196*s);c.closePath();c.fill();
  c.strokeStyle='rgba(150,124,88,.65)';c.lineWidth=5*s;c.lineCap='round';
  const R2=mulberry(o.seed||5);
  for(let i=0;i<42;i++){const px=x+(R2()-.5)*280*s;
    const topY=y-306*s+Math.abs(px-x)*0.7;
    c.beginPath();c.moveTo(px,topY+8*s);c.lineTo(px+(R2()-.5)*14*s,topY+44*s);c.stroke();}
  c.fillStyle=PAL.woodD;c.beginPath();c.roundRect(x-34*s,y-150*s,68*s,96*s,26*s);c.fill();
  ellipse(c,x+18*s,y-104*s,6*s,6*s,'#d6b26e');
  for(const wx of [-82,82]){
    c.fillStyle=PAL.woodD;c.beginPath();c.roundRect(x+wx*s-27*s,y-176*s,54*s,58*s,10*s);c.fill();
    c.fillStyle='#bcd2d4';c.beginPath();c.roundRect(x+wx*s-19*s,y-168*s,38*s,42*s,8*s);c.fill();
  }
}
function drawShells(c,o){
  const R2=mulberry(o.seed||3), s=o.s||1;
  for(let i=0;i<9;i++){
    const x=o.x+(R2()-.5)*150*s, y=o.y+(R2()-.5)*56*s, r=(7+R2()*9)*s;
    if(R2()<.3){
      c.fillStyle='#d9a184';c.beginPath();
      for(let k=0;k<10;k++){const a=k/10*6.283-1.57, rad=k%2?r*.48:r;
        const px=x+Math.cos(a)*rad,py=y+Math.sin(a)*rad*.8;k?c.lineTo(px,py):c.moveTo(px,py);}
      c.closePath();c.fill();
    }else{
      c.fillStyle=pick(['#e8d8c8','#dfc2b4','#e2cda0']);
      c.beginPath();c.ellipse(x,y,r,r*.72,R2(),3.14,6.29);c.fill();
      c.strokeStyle='rgba(169,106,84,.55)';c.lineWidth=2.4*s;
      for(let k=-2;k<=2;k++){c.beginPath();c.moveTo(x,y+r*.5);c.lineTo(x+k*r*.36,y-r*.62);c.stroke();}
    }
  }
}
/* Beach ground: grass, sand band and sea along one soft shoreline. */
function beachShoreX(y,h,base){return base+Math.sin(y/h*4.6+1.2)*54+Math.sin(y/h*11)*16;}
function paintBeachGround(c,w,h,seed){
  const keep=R; R=mulberry(seed||1);
  paintPatch(c,0,0,w,h,'grass',(seed||1)+3);
  const sandEdge=[], seaEdge=[];
  for(let y=-30;y<=h+30;y+=26){
    sandEdge.push([beachShoreX(y,h,w*.52),y]);
    seaEdge.push([beachShoreX(y,h,w*.52)+w*.19,y]);
  }
  const poly=(pts,fill)=>{c.beginPath();c.moveTo(pts[0][0],pts[0][1]);
    for(const p of pts)c.lineTo(p[0],p[1]);
    c.lineTo(w+40,h+40);c.lineTo(w+40,-40);c.closePath();c.fillStyle=fill;c.fill();};
  const sg=c.createLinearGradient(w*.45,0,w,0);
  sg.addColorStop(0,'#dcc9a4');sg.addColorStop(1,PAL.sand);
  poly(sandEdge,sg);
  for(let i=0;i<260;i++){const y=rr(0,h),x=beachShoreX(y,h,w*.52)+rr(6,w*.3);
    if(x<w){c.globalAlpha=rr(.2,.5);ellipse(c,x,y,rr(3,8),rr(2,5),pick([PAL.sand,'#e2d4b2',PAL.dirtL]));}}
  c.globalAlpha=1;
  const wg=c.createLinearGradient(w*.62,0,w,0);
  wg.addColorStop(0,PAL.waterL);wg.addColorStop(1,PAL.waterD);
  poly(seaEdge,wg);
  // wet sand band and foam along the shoreline
  c.lineCap='round';c.lineJoin='round';
  c.globalAlpha=.4;c.strokeStyle='#b49a72';c.lineWidth=34;
  smoothLine(c,seaEdge);c.stroke();
  for(const [off,al,lw] of [[0,.85,7],[26,.5,5],[58,.32,4]]){
    c.globalAlpha=al;c.strokeStyle='#f2f4ec';c.lineWidth=lw;
    smoothLine(c,seaEdge.map(p=>[p[0]+off+Math.sin(p[1]/47)*7,p[1]]));c.stroke();
  }
  c.globalAlpha=1;
  for(let i=0;i<40;i++){const y=rr(0,h),x=beachShoreX(y,h,w*.52)+w*.19+rr(50,w*.3);
    if(x<w-16){c.globalAlpha=rr(.16,.38);c.strokeStyle='#ebf4f0';c.lineWidth=rr(3,6);
      c.beginPath();c.arc(x,y,rr(24,72),3.35,5.95);c.stroke();}}
  c.globalAlpha=1; R=keep;
}
DRAW.palm=drawPalm; DRAW.hut=drawBeachHut; DRAW.dock=drawDock; DRAW.boat=drawBoat; DRAW.shells=drawShells;

/* Portal recipe: pure glowing portal, no frame.
   Visual only, transition logic belongs to the project. */
function drawPortal(c,x,y,t){
  const pulse=1+Math.sin(t*3.2)*.06;
  shadow(c,x,y+8,56,16,.3);
  const glow=c.createRadialGradient(x,y-82,6,x,y-82,104*pulse);
  glow.addColorStop(0,'rgba(223,233,228,.55)');
  glow.addColorStop(.55,'rgba(188,210,212,.28)');
  glow.addColorStop(1,'rgba(188,210,212,0)');
  c.fillStyle=glow;
  c.beginPath();c.ellipse(x,y-82,78*pulse,112*pulse,0,0,6.29);c.fill();
  c.globalAlpha=.34;c.fillStyle='#dfe9e4';
  c.beginPath();c.ellipse(x,y-82,34*pulse,70*pulse,0,0,6.29);c.fill();
  c.globalAlpha=1;
  for(let i=0;i<3;i++){
    c.globalAlpha=.62-i*.16;
    c.strokeStyle=i?'#bcd2d4':'#f2ead8';
    c.lineWidth=9-i*2;c.lineCap='round';
    c.beginPath();
    c.ellipse(x,y-82,(44-i*9)*pulse,(82-i*11)*pulse,0,t*1.4+i*2.1,t*1.4+i*2.1+4.4);
    c.stroke();
  }
  c.globalAlpha=1;
  for(let i=0;i<9;i++){
    const a=t*1.7+i/9*6.28;
    ellipse(c,x+Math.cos(a)*50,y-82+Math.sin(a)*88,4.5,4.5,'#f2ead8');
  }
}

/* Signpost recipe: wooden post with a direction board. */
function drawSignpost(c,x,y,label,dir){
  shadow(c,x+5,y+4,34,10,.3);
  c.fillStyle=PAL.woodD;
  c.beginPath();c.roundRect(x-7,y-104,14,108,6);c.fill();
  c.fillStyle=PAL.wood;
  const bw=118,bx=dir>0?x-14:x-bw+14;
  c.beginPath();
  c.moveTo(bx,y-128);c.lineTo(bx+bw-(dir>0?18:-18),y-128);
  c.lineTo(bx+bw+(dir>0?0:-36),y-112);
  c.lineTo(bx+bw-(dir>0?18:-18),y-96);c.lineTo(bx,y-96);
  c.closePath();c.fill();
  c.fillStyle='rgba(110,83,64,.55)';c.fillRect(bx,y-104,bw,5);
  c.fillStyle='#f4ecd8';c.font='700 21px system-ui';
  c.textAlign='center';c.textBaseline='middle';
  c.fillText(label,bx+bw/2+(dir>0?-6:6),y-112);
}

/* Forest biome recipes. */
function drawMushrooms(c,o){
  const s=o.s||1,keep=R;R=mulberry(o.seed||Math.floor(o.x*7+o.y*13));
  shadow(c,o.x+6*s,o.y+3*s,44*s,12*s,.28);
  const n=3+Math.floor(R()*3);
  for(let i=0;i<n;i++){
    const mx=o.x+rr(-34,34)*s,my=o.y+rr(-8,10)*s,ms=rr(.55,1.15)*s;
    c.fillStyle='#e4d7bd';
    c.beginPath();c.roundRect(mx-5*ms,my-26*ms,10*ms,28*ms,5*ms);c.fill();
    c.fillStyle=i%2?'#a96a54':'#b85c4e';
    c.beginPath();c.ellipse(mx,my-27*ms,22*ms,14*ms,0,3.14,6.29);c.fill();
    c.fillStyle='rgba(244,236,216,.85)';
    ellipse(c,mx-8*ms,my-34*ms,4*ms,3*ms,'rgba(244,236,216,.85)');
    ellipse(c,mx+7*ms,my-30*ms,3*ms,2.4*ms,'rgba(244,236,216,.8)');
  }
  R=keep;
}
function drawFern(c,o){
  const s=o.s||1,keep=R;R=mulberry(o.seed||Math.floor(o.x*11+o.y*5));
  shadow(c,o.x+5*s,o.y+3*s,40*s,11*s,.26);
  c.lineCap='round';
  for(let i=0;i<9;i++){
    const a=-2.75+i/8*2.35+rr(-.08,.08),len=rr(52,82)*s;
    const ex=o.x+Math.cos(a)*len,ey=o.y+Math.sin(a)*len*.72;
    c.strokeStyle=i%2?PAL.leafD:PAL.leaf;c.lineWidth=5*s;
    c.beginPath();c.moveTo(o.x,o.y);
    c.quadraticCurveTo(o.x+Math.cos(a)*len*.55,o.y+Math.sin(a)*len*.62-14*s,ex,ey+16*s);
    c.stroke();
    c.lineWidth=3*s;c.strokeStyle=PAL.leafL;
    for(let j=1;j<5;j++){
      const t=j/5,px=o.x+(ex-o.x)*t,py=o.y+(ey+16*s-o.y)*t-10*s*Math.sin(t*3.14);
      c.beginPath();c.moveTo(px,py);c.lineTo(px-12*s*(1-t*.5),py-8*s);c.stroke();
      c.beginPath();c.moveTo(px,py);c.lineTo(px+12*s*(1-t*.5),py-8*s);c.stroke();
    }
  }
  R=keep;
}
function drawLog(c,o){
  const s=o.s||1,keep=R;R=mulberry(o.seed||Math.floor(o.x*3+o.y*17));
  shadow(c,o.x+10*s,o.y+8*s,96*s,20*s,.32);
  c.fillStyle=PAL.trunkD;
  c.beginPath();c.roundRect(o.x-92*s,o.y-34*s,184*s,42*s,20*s);c.fill();
  c.fillStyle=PAL.trunk;
  c.beginPath();c.roundRect(o.x-92*s,o.y-40*s,184*s,30*s,16*s);c.fill();
  c.strokeStyle='rgba(98,72,54,.55)';c.lineWidth=4*s;c.lineCap='round';
  for(let i=0;i<4;i++){
    const yy=o.y-(28-i*8)*s;
    c.beginPath();c.moveTo(o.x-76*s,yy);
    c.quadraticCurveTo(o.x,yy+rr(-5,5)*s,o.x+78*s,yy+rr(-4,4)*s);c.stroke();
  }
  ellipse(c,o.x-92*s,o.y-19*s,17*s,21*s,'#c9b794');
  ellipse(c,o.x-92*s,o.y-19*s,10*s,13*s,'#b49a72');
  ellipse(c,o.x-92*s,o.y-19*s,4.5*s,6*s,PAL.trunkD);
  for(let i=0;i<7;i++)ellipse(c,o.x+rr(-70,76)*s,o.y-42*s,rr(12,26)*s,7*s,i%2?PAL.leafD:PAL.leaf);
  R=keep;
}
function drawStump(c,o){
  const s=o.s||1,keep=R;R=mulberry(o.seed||Math.floor(o.x*19+o.y*7));
  shadow(c,o.x+8*s,o.y+5*s,52*s,15*s,.3);
  c.fillStyle=PAL.trunkD;
  c.beginPath();
  c.moveTo(o.x-38*s,o.y);c.lineTo(o.x-30*s,o.y-52*s);c.lineTo(o.x+32*s,o.y-52*s);c.lineTo(o.x+42*s,o.y);
  c.closePath();c.fill();
  c.fillStyle=PAL.trunk;
  c.beginPath();
  c.moveTo(o.x-38*s,o.y);c.lineTo(o.x-30*s,o.y-52*s);c.lineTo(o.x-4*s,o.y-52*s);c.lineTo(o.x-8*s,o.y);
  c.closePath();c.fill();
  ellipse(c,o.x+1*s,o.y-54*s,34*s,13*s,'#c9b794');
  ellipse(c,o.x+1*s,o.y-54*s,23*s,8.5*s,'#b49a72');
  ellipse(c,o.x+1*s,o.y-54*s,12*s,4.5*s,'#c9b794');
  ellipse(c,o.x+1*s,o.y-54*s,4*s,1.8*s,PAL.trunkD);
  for(let i=0;i<5;i++)ellipse(c,o.x+rr(-34,36)*s,o.y-2*s,rr(9,18)*s,5*s,PAL.leafD);
  R=keep;
}
function forestPath(w,h){
  return [[w*.48,-60],[w*.46,h*.24],[w*.52,h*.5],[w*.47,h*.76],[w*.54,h+60]];
}
function paintForestGround(c,w,h,seed){
  const keep=R;R=mulberry(seed+733);
  const grad=c.createLinearGradient(0,0,w,h);
  grad.addColorStop(0,'#5d7a49');grad.addColorStop(.55,'#52703f');grad.addColorStop(1,'#48663a');
  c.fillStyle=grad;c.fillRect(0,0,w,h);
  for(let i=0;i<170;i++){
    c.globalAlpha=rr(.08,.2);
    blob(c,rr(0,w),rr(0,h),rr(60,240),rr(34,120),.22,rr(0,6.28));
    c.fillStyle=pick([PAL.grassD,PAL.leafD,'#3f5c36',PAL.grass]);c.fill();
  }
  c.globalAlpha=1;
  // sunlit clearing
  const clear=c.createRadialGradient(w*.5,h*.52,20,w*.5,h*.52,w*.21);
  clear.addColorStop(0,'rgba(199,205,150,.5)');
  clear.addColorStop(.65,'rgba(147,172,114,.28)');
  clear.addColorStop(1,'rgba(147,172,114,0)');
  c.fillStyle=clear;
  c.beginPath();c.ellipse(w*.5,h*.52,w*.21,h*.3,0,0,6.29);c.fill();
  // leaf litter
  for(let i=0;i<900;i++){
    c.globalAlpha=rr(.16,.42);
    ellipse(c,rr(0,w),rr(0,h),rr(3,9),rr(2,5),pick(['#8a6a4e','#967c58','#6e5340','#7d9c5f']));
  }
  c.globalAlpha=1;
  paintRoad(c,[forestPath(w,h)],Math.max(54,Math.min(132,w*.052)),seed+741,'trail');
  // dappled light
  for(let i=0;i<90;i++){
    c.globalAlpha=rr(.05,.13);
    ellipse(c,rr(0,w),rr(0,h),rr(24,86),rr(12,38),'#e8e4bd');
  }
  c.globalAlpha=1;
  R=keep;
}
function generateForestObjects(seedValue,w,h){
  w=w||WORLD.w;h=h||WORLD.h;
  const keep=R;R=mulberry(seedValue+911);
  const k=w/2600,path=samplePath(forestPath(w,h)),out=[];
  const nearPath=(x,y,d)=>path.some(p=>dist2(x,y,p[0],p[1])<d*d);
  const inClearing=(x,y)=>((x-w*.5)/(w*.17))**2+((y-h*.52)/(h*.24))**2<1;
  const clearOf=(x,y,d)=>out.every(o=>dist2(x,y,o.x,o.y)>(d+(o.r||0))**2);
  const nearEnds=(x,y)=>dist2(x,y,w*.48,170)<(190*k)**2||dist2(x,y,w*.54,h-120)<(190*k)**2;
  const add=(type,x,y,s,r)=>out.push({type,x,y,s,r,seed:Math.floor(rr(1,999999))});
  // dense tree walls near the edges
  for(let i=0;i<150;i++){
    const side=Math.floor(rr(0,4));let x,y;
    if(side===0){x=rr(40,w-40);y=rr(60,h*.16);}
    else if(side===1){x=rr(40,w-40);y=rr(h*.84,h-40);}
    else if(side===2){x=rr(50,w*.15);y=rr(80,h-60);}
    else{x=rr(w*.85,w-50);y=rr(80,h-60);}
    if(nearPath(x,y,225*k)||inClearing(x,y)||nearEnds(x,y)||!clearOf(x,y,86*k))continue;
    if(R()<.58)add('pine',x,y,rr(92,140)*k,24*k);
    else{const o={type:'tree',x,y,s:rr(78,118)*k,r:22*k,seed:Math.floor(rr(1,999999))};
      o.blobs=canopyBlobs(o.s);o.apples=R()<.25;out.push(o);}
  }
  // scattered trees through the middle
  for(let i=0;i<90;i++){
    const x=rr(120,w-120),y=rr(120,h-100);
    if(nearPath(x,y,230*k)||inClearing(x,y)||nearEnds(x,y)||!clearOf(x,y,105*k))continue;
    if(R()<.5)add('pine',x,y,rr(88,132)*k,24*k);
    else{const o={type:'tree',x,y,s:rr(76,112)*k,r:22*k,seed:Math.floor(rr(1,999999))};
      o.blobs=canopyBlobs(o.s);o.apples=R()<.3;out.push(o);}
  }
  const scatter=(type,n,sMin,sMax,r,pathDist,avoidClearing)=>{
    for(let i=0;i<n;i++){
      const x=rr(90,w-90),y=rr(100,h-70);
      if(nearPath(x,y,pathDist*k)||nearEnds(x,y)||!clearOf(x,y,54*k))continue;
      if(avoidClearing&&inClearing(x,y))continue;
      add(type,x,y,rr(sMin,sMax),r*k);
    }
  };
  scatter('bush',34,44*k,78*k,0,105);
  scatter('rock',16,32*k,66*k,34,105);
  scatter('fern',42,.8*k,1.5*k,0,92);
  scatter('mushrooms',26,.8*k,1.5*k,0,92);
  scatter('log',9,.85*k,1.25*k,44,150,true);
  scatter('stump',11,.8*k,1.3*k,30,125,true);
  R=keep;
  return out;
}
DRAW.mushrooms=drawMushrooms;DRAW.fern=drawFern;DRAW.log=drawLog;DRAW.stump=drawStump;

/* Biome validators. Each returns [{name, ok, value}] like validateWorld. */
function validateBeach(data){
  const objects=data.objects,w=data.w||WORLD.w,h=data.h||WORLD.h;
  const spawn=data.spawn||[150,855];
  const seaEdge=y=>beachShoreX(y,h,w*.52)+w*.19;
  const landTypes=['hut','palm','bush','crate','barrel'];
  const inSea=objects.filter(o=>landTypes.includes(o.type)&&o.x>seaEdge(o.y)-30);
  const seaTypes=['boat'];
  const onLand=objects.filter(o=>seaTypes.includes(o.type)&&o.x<seaEdge(o.y)+40);
  const dock=objects.find(o=>o.type==='dock');
  const dockOk=!!dock&&dock.x<seaEdge(dock.y)&&dock.x+dock.w>seaEdge(dock.y);
  const road=samplePath([[40,850],[420,884],[780,826],[1120,902]]);
  const onRoad=objects.filter(o=>['palm','bush','crate','barrel','rock'].includes(o.type)
    &&road.some(p=>dist2(o.x,o.y,p[0],p[1])<95*95));
  const spawnBlocked=objects.filter(o=>o.r&&dist2(spawn[0],spawn[1],o.x,o.y)<(o.r+95)**2);
  const outOfBounds=objects.filter(o=>o.x<30||o.x>w-30||o.y<60||o.y>h-30);
  return [
    {name:'Land objects out of sea',ok:inSea.length===0,value:inSea.length+' in sea'},
    {name:'Boats on water',ok:onLand.length===0,value:onLand.length+' on land'},
    {name:'Dock reaches sea',ok:dockOk,value:dockOk?'yes':'no'},
    {name:'Entrance road clear',ok:onRoad.length===0,value:onRoad.length+' on road'},
    {name:'Spawn clear',ok:spawnBlocked.length===0,value:spawnBlocked.length+' blocking'},
    {name:'Objects in bounds',ok:outOfBounds.length===0,value:outOfBounds.length+' outside'},
  ];
}
function validateForest(data){
  const objects=data.objects,w=data.w||WORLD.w,h=data.h||WORLD.h;
  const spawn=data.spawn||[w*.48,170];
  const path=samplePath(forestPath(w,h));
  const trees=objects.filter(o=>o.type==='tree'||o.type==='pine');
  const canopyOnPath=trees.filter(o=>path.some(p=>dist2(o.x,o.y,p[0],p[1])<180*180));
  const bigInClearing=objects.filter(o=>['tree','pine','log','stump'].includes(o.type)
    &&((o.x-w*.5)/(w*.15))**2+((o.y-h*.52)/(h*.21))**2<1);
  const spawnBlocked=objects.filter(o=>o.r&&dist2(spawn[0],spawn[1],o.x,o.y)<(o.r+110)**2);
  const exitBlocked=objects.filter(o=>o.r&&dist2(w*.54,h-120,o.x,o.y)<(o.r+110)**2);
  const quadrants=[0,0,0,0];
  for(const o of trees)quadrants[(o.x>w/2?1:0)+(o.y>h/2?2:0)]++;
  const densityOk=Math.min(...quadrants)>=8;
  const outOfBounds=objects.filter(o=>o.x<30||o.x>w-30||o.y<50||o.y>h-30);
  return [
    {name:'Canopies off path',ok:canopyOnPath.length===0,value:canopyOnPath.length+' over path'},
    {name:'Clearing clear',ok:bigInClearing.length===0,value:bigInClearing.length+' inside'},
    {name:'Spawn clear',ok:spawnBlocked.length===0,value:spawnBlocked.length+' blocking'},
    {name:'Exit clear',ok:exitBlocked.length===0,value:exitBlocked.length+' blocking'},
    {name:'Tree density balanced',ok:densityOk,value:quadrants.join('/')},
    {name:'Objects in bounds',ok:outOfBounds.length===0,value:outOfBounds.length+' outside'},
  ];
}

/* Animated foam overlay for the beach. Drawn per frame over the static
   ground, before objects, so the shoreline breathes. */
function drawWaves(c,w,h,t){
  const seaEdge=[];
  for(let y=-30;y<=h+30;y+=26)seaEdge.push([beachShoreX(y,h,w*.52)+w*.19,y]);
  c.save();c.lineCap='round';c.lineJoin='round';
  for(let i=0;i<3;i++){
    const surge=Math.sin(t*1.25-i*.9)*16;
    c.globalAlpha=.75-i*.2+.15*Math.sin(t*1.25-i*.9);
    c.strokeStyle='#f2f4ec';c.lineWidth=7-i*1.6;
    smoothLine(c,seaEdge.map(p=>[p[0]+i*30+surge+Math.sin(p[1]/47+t*.7)*7,p[1]]));
    c.stroke();
  }
  c.globalAlpha=1;
  for(let i=0;i<26;i++){
    const y=((i*173)%h)+Math.sin(t*.9+i)*8;
    const x=beachShoreX(y,h,w*.52)+w*.19+90+((i*211)%Math.max(120,w*.24));
    if(x>w-20)continue;
    c.globalAlpha=.14+.14*(0.5+0.5*Math.sin(t*1.6+i*1.7));
    c.strokeStyle='#ebf4f0';c.lineWidth=4;
    c.beginPath();c.arc(x,y,34+(i%4)*12,3.35,5.95);c.stroke();
  }
  c.globalAlpha=1;c.restore();
}

/* Animated pond overlay for the village. Expanding ripple rings and
   drifting sparkles over the static painted pond. */
function drawPond(c,t){
  c.save();
  for(let i=0;i<5;i++){
    const ph=((t*.14+i/5)%1);
    const rx=40+ph*(pond.rx*.72),ry=rx*(pond.ry/pond.rx);
    c.globalAlpha=.2*(1-ph);
    c.strokeStyle='#ebf4f0';c.lineWidth=4;
    c.beginPath();c.ellipse(pond.x,pond.y,rx,ry,0,0,6.29);c.stroke();
  }
  for(let i=0;i<8;i++){
    const a=i*2.4,x=pond.x+Math.cos(a)*(pond.rx*.25+(i%5)*pond.rx*.13)+Math.sin(t*.8+i)*9;
    const y=pond.y+Math.sin(a)*(pond.ry*.25+(i%4)*pond.ry*.15)+Math.cos(t*.7+i)*5;
    c.globalAlpha=.07+.1*(0.5+0.5*Math.sin(t*1.8+i*1.9));
    c.strokeStyle='#ebf4f0';c.lineWidth=3.5;c.lineCap='round';
    c.beginPath();c.arc(x,y,20+(i%3)*11,3.4,5.9);c.stroke();
  }
  c.globalAlpha=1;c.restore();
}


/* River, bridge, and cliff recipes. */
function paintRiver(c,pts,width,seed){
  const keep=R;R=mulberry(seed||1);
  c.save();c.lineCap='round';c.lineJoin='round';
  const layers=[
    [width*1.22,PAL.sand,.9,6],
    [width*1.05,'#b49a72',.55,5],
    [width,PAL.waterD,.96,3],
    [width*.82,PAL.water,.95,3],
    [width*.52,PAL.waterL,.55,6],
  ];
  for(const [w,col,al,blur] of layers){
    c.globalAlpha=al;c.strokeStyle=col;c.lineWidth=w;
    c.filter=blur?'blur('+blur+'px)':'none';
    smoothLine(c,pts);c.stroke();
  }
  c.filter='none';
  const sampled=samplePath(pts);
  for(let i=0;i<70;i++){
    const q=pick(sampled);
    c.globalAlpha=rr(.14,.36);c.strokeStyle='#ebf4f0';c.lineWidth=rr(3,6);
    c.beginPath();c.arc(q[0]+rr(-width*.28,width*.28),q[1]+rr(-width*.28,width*.28),rr(18,52),3.4,5.9);c.stroke();
  }
  for(let i=0;i<46;i++){
    const q=pick(sampled),side=R()<.5?-1:1;
    const x=q[0]+rr(-40,40),y=q[1]+side*(width*.58+rr(0,26));
    c.globalAlpha=rr(.5,.9);
    ellipse(c,x,y,rr(7,18),rr(5,11),pick([PAL.stone,PAL.stoneL,PAL.stoneD]));
  }
  c.globalAlpha=1;c.restore();R=keep;
}
function drawBridge(c,o){
  const w=o.w||300,d=o.d||150,vertical=o.dir==='v';
  c.save();c.translate(o.x,o.y);if(vertical)c.rotate(Math.PI/2);
  shadow(c,0,d*.62,w*.52,20,.3);
  c.fillStyle=PAL.woodD;
  for(const px of[-w*.42,-w*.14,w*.14,w*.42]){
    c.beginPath();c.roundRect(px-11,-d/2+8,22,d+42,8);c.fill();
  }
  const planks=11;
  for(let i=0;i<planks;i++){
    const px=-w/2+i*(w/planks);
    const arch=Math.sin(i/(planks-1)*Math.PI)*-14;
    c.fillStyle=i%2?PAL.wood:'#9a7a5c';
    c.beginPath();c.roundRect(px+2,-d/2+arch,w/planks-4,d,7);c.fill();
    c.fillStyle='rgba(110,83,64,.5)';
    c.fillRect(px+2,d/2+arch-9,w/planks-4,6);
  }
  for(const side of[-1,1]){
    c.strokeStyle=PAL.woodD;c.lineWidth=13;c.lineCap='round';
    c.beginPath();
    c.moveTo(-w/2,side*(d/2-8));
    c.quadraticCurveTo(0,side*(d/2-8)-34,w/2,side*(d/2-8));
    c.stroke();
    c.lineWidth=9;
    for(const px of[-w*.44,-w*.22,0,w*.22,w*.44]){
      const arch=Math.sin((px+w/2)/w*Math.PI)*-14;
      c.beginPath();c.moveTo(px,side*(d/2-4)+arch);
      c.lineTo(px,side*(d/2-8)-26+arch);c.stroke();
    }
  }
  c.restore();
}
function drawCliff(c,o){
  const s=o.s||1,keep=R;R=mulberry(o.seed||Math.floor(o.x*13+o.y*7));
  shadow(c,o.x+14*s,o.y+10*s,118*s,23*s,.3);
  const topY=o.y-142*s;
  const pts=[[-122,0],[-108,-52],[-118,-96],[-84,-128],[-40,-142],[6,-134],[48,-146],[88,-124],[104,-88],[94,-46],[120,0]];
  c.fillStyle='#7a7a72';
  c.beginPath();
  pts.forEach(([dx,dy],i)=>i?c.lineTo(o.x+dx*s,o.y+dy*s):c.moveTo(o.x+dx*s,o.y+dy*s));
  c.closePath();c.fill();
  c.fillStyle='#8d8d84';
  c.beginPath();
  c.moveTo(o.x-122*s,o.y);c.lineTo(o.x-108*s,o.y-52*s);c.lineTo(o.x-118*s,o.y-96*s);
  c.lineTo(o.x-84*s,o.y-128*s);c.lineTo(o.x-34*s,o.y-140*s);c.lineTo(o.x-22*s,o.y);
  c.closePath();c.fill();
  c.fillStyle='#686860';
  c.beginPath();
  c.moveTo(o.x+48*s,o.y-146*s);c.lineTo(o.x+88*s,o.y-124*s);c.lineTo(o.x+104*s,o.y-88*s);
  c.lineTo(o.x+94*s,o.y-46*s);c.lineTo(o.x+120*s,o.y);c.lineTo(o.x+52*s,o.y);
  c.closePath();c.fill();
  c.strokeStyle='rgba(84,84,78,.55)';c.lineWidth=6*s;c.lineCap='round';
  for(let i=0;i<4;i++){
    const yy=topY+(34+i*30)*s;
    c.beginPath();c.moveTo(o.x-96*s,yy);
    c.quadraticCurveTo(o.x-20*s,yy+rr(-10,12)*s,o.x+42*s,yy+rr(-6,8)*s);
    c.quadraticCurveTo(o.x+76*s,yy+rr(-8,8)*s,o.x+98*s,yy+rr(-4,8)*s);
    c.stroke();
  }
  c.strokeStyle='rgba(70,70,64,.5)';c.lineWidth=5*s;
  for(let i=0;i<5;i++){
    const x=o.x+rr(-82,82)*s;
    c.beginPath();c.moveTo(x,topY+rr(18,42)*s);
    c.quadraticCurveTo(x+rr(-14,14)*s,o.y-70*s,x+rr(-20,20)*s,o.y-8*s);
    c.stroke();
  }
  for(let i=0;i<11;i++){
    ellipse(c,o.x+rr(-92,92)*s,topY+rr(-4,14)*s,rr(17,36)*s,10*s,i%2?'#6d845c':'#7e9468');
  }
  for(let i=0;i<7;i++){
    ellipse(c,o.x+rr(-108,112)*s,o.y-rr(0,12)*s,rr(9,22)*s,rr(6,12)*s,'#9a9a90');
  }
  R=keep;
}
DRAW.bridge=drawBridge;DRAW.cliff=drawCliff;

/* Snow biome recipes. */
function drawSnowPine(c,o){
  shadow(c,o.x+o.s*.18,o.y+o.s*.04,o.s*.8,o.s*.22,.26);
  c.fillStyle=PAL.trunkD;c.fillRect(o.x-o.s*.09,o.y-o.s*.5,o.s*.18,o.s*.5);
  const R2=mulberry(o.seed||Math.floor(o.x*11+o.y*7));
  const sway=Math.sin(time*1.3+((o.seed||Math.floor(o.x+o.y))%89))*.018*o.s;
  for(let i=0;i<4;i++){
    const w=o.s*(1.05-i*.21)*(0.92+R2()*.16),yb=o.y-o.s*(.42+i*.52),yt=yb-o.s*(.88+R2()*.16),xo=sway*i/3;
    c.fillStyle=i<2?'#3c5a4c':'#46685a';
    c.beginPath();c.moveTo(o.x-w+xo*.4,yb);c.lineTo(o.x+xo,yt);c.lineTo(o.x+w+xo*.4,yb);
    c.lineTo(o.x+w*.45+xo*.6,yb+o.s*.14);c.lineTo(o.x+xo*.6,yb-o.s*.05);c.lineTo(o.x-w*.45+xo*.6,yb+o.s*.14);
    c.closePath();c.fill();
    c.globalAlpha=.62;c.fillStyle='#eef2f0';
    c.beginPath();c.moveTo(o.x-w*.56+xo*.5,yb-o.s*.2);c.lineTo(o.x+xo,yt);
    c.lineTo(o.x+w*.56+xo*.5,yb-o.s*.2);c.lineTo(o.x+w*.4+xo*.6,yb-o.s*.1);
    c.lineTo(o.x+xo*.6,yb-o.s*.24);c.lineTo(o.x-w*.4+xo*.6,yb-o.s*.1);
    c.closePath();c.fill();c.globalAlpha=1;
  }
}
function drawSnowman(c,o){
  const s=o.s||1;
  shadow(c,o.x+8*s,o.y+5*s,52*s,15*s,.26);
  ellipse(c,o.x,o.y-34*s,46*s,40*s,'#eef2f0');
  ellipse(c,o.x,o.y-92*s,34*s,31*s,'#f4f7f5');
  ellipse(c,o.x,o.y-138*s,24*s,23*s,'#f8faf8');
  ellipse(c,o.x-8*s,o.y-144*s,3.4*s,3.4*s,'#3a3a3a');
  ellipse(c,o.x+8*s,o.y-144*s,3.4*s,3.4*s,'#3a3a3a');
  c.fillStyle='#c47a4a';
  c.beginPath();c.moveTo(o.x,o.y-138*s);c.lineTo(o.x+30*s,o.y-132*s);c.lineTo(o.x,o.y-128*s);c.closePath();c.fill();
  c.strokeStyle=PAL.trunkD;c.lineWidth=6*s;c.lineCap='round';
  c.beginPath();c.moveTo(o.x-30*s,o.y-96*s);c.lineTo(o.x-72*s,o.y-126*s);c.stroke();
  c.beginPath();c.moveTo(o.x+30*s,o.y-96*s);c.lineTo(o.x+70*s,o.y-118*s);c.stroke();
  c.fillStyle=PAL.accent;
  c.beginPath();c.roundRect(o.x-25*s,o.y-122*s,50*s,15*s,7*s);c.fill();
  c.beginPath();c.roundRect(o.x+12*s,o.y-112*s,15*s,42*s,7*s);c.fill();
  ellipse(c,o.x,o.y-88*s,4*s,4*s,'#3a3a3a');
  ellipse(c,o.x,o.y-70*s,4*s,4*s,'#3a3a3a');
}
function drawCabin(c,o){
  const s=o.s||1,cx=o.x,cy=o.y;
  shadow(c,cx+30*s,cy+14*s,300*s,48*s,.3);
  c.fillStyle='#7a5c44';
  c.beginPath();c.roundRect(cx-205*s,cy-215*s,410*s,215*s,12*s);c.fill();
  c.strokeStyle='rgba(98,72,54,.75)';c.lineWidth=7*s;
  for(let i=1;i<6;i++){
    c.beginPath();c.moveTo(cx-205*s,cy-(215-i*34)*s);c.lineTo(cx+205*s,cy-(215-i*34)*s);c.stroke();
  }
  c.fillStyle='#624836';
  c.beginPath();
  c.moveTo(cx-248*s,cy-205*s);c.lineTo(cx-120*s,cy-382*s);c.lineTo(cx+132*s,cy-382*s);c.lineTo(cx+248*s,cy-205*s);
  c.closePath();c.fill();
  c.fillStyle='#eef2f0';
  c.beginPath();
  c.moveTo(cx-248*s,cy-205*s);c.lineTo(cx-120*s,cy-382*s);c.lineTo(cx+132*s,cy-382*s);c.lineTo(cx+248*s,cy-205*s);
  c.lineTo(cx+196*s,cy-205*s);c.lineTo(cx+104*s,cy-338*s);c.lineTo(cx-96*s,cy-338*s);c.lineTo(cx-196*s,cy-205*s);
  c.closePath();c.fill();
  const chx=cx+118*s;
  c.fillStyle=PAL.stone;c.beginPath();c.roundRect(chx,cy-448*s,52*s,96*s,8*s);c.fill();
  c.fillStyle='#eef2f0';c.beginPath();c.roundRect(chx-7*s,cy-462*s,66*s,22*s,8*s);c.fill();
  for(let i=0;i<5;i++){const t=(time*.14+i/5)%1;
    c.globalAlpha=.3*(1-t);ellipse(c,chx+26*s+t*80*s,cy-482*s-t*118*s,(15+t*30)*s,(15+t*30)*.7*s,'#f0f2f0');}
  c.globalAlpha=1;
  c.fillStyle=PAL.woodD;c.beginPath();c.roundRect(cx-48*s,cy-158*s,96*s,158*s,42*s);c.fill();
  c.fillStyle=PAL.wood;c.beginPath();c.roundRect(cx-37*s,cy-147*s,74*s,147*s,34*s);c.fill();
  ellipse(c,cx+22*s,cy-80*s,7*s,7*s,'#d6b26e');
  for(const wx of[cx-138*s,cx+138*s]){
    c.fillStyle=PAL.woodD;c.beginPath();c.roundRect(wx-42*s,cy-168*s,84*s,92*s,14*s);c.fill();
    c.fillStyle='#f4d8a0';c.beginPath();c.roundRect(wx-32*s,cy-158*s,64*s,72*s,10*s);c.fill();
    c.strokeStyle=PAL.woodD;c.lineWidth=6*s;
    c.beginPath();c.moveTo(wx,cy-158*s);c.lineTo(wx,cy-86*s);c.moveTo(wx-32*s,cy-122*s);c.lineTo(wx+32*s,cy-122*s);c.stroke();
    c.fillStyle='#eef2f0';c.beginPath();c.roundRect(wx-48*s,cy-80*s,96*s,16*s,8*s);c.fill();
  }
}
function snowPath(w,h){
  return [[w*.48,-60],[w*.5,h*.26],[w*.46,h*.52],[w*.52,h*.78],[w*.5,h+60]];
}
function paintSnowGround(c,w,h,seed){
  const keep=R;R=mulberry(seed+1201);
  const grad=c.createLinearGradient(0,0,w,h);
  grad.addColorStop(0,'#e6ebe8');grad.addColorStop(.55,'#dde5e2');grad.addColorStop(1,'#d2ddd9');
  c.fillStyle=grad;c.fillRect(0,0,w,h);
  for(let i=0;i<150;i++){
    c.globalAlpha=rr(.1,.24);
    blob(c,rr(0,w),rr(0,h),rr(70,260),rr(36,120),.2,rr(0,6.28));
    c.fillStyle=pick(['#f2f5f3','#ccd8d4','#c2d2ce']);c.fill();
  }
  c.globalAlpha=1;
  // frozen lake
  const lx=w*.72,ly=h*.62;
  blob(c,lx,ly,w*.17,h*.2,.1,2.4);c.fillStyle='#b9cfd2';c.fill();
  blob(c,lx,ly,w*.155,h*.18,.1,2.4);
  const ig=c.createLinearGradient(0,ly-h*.18,0,ly+h*.18);
  ig.addColorStop(0,'#cfe0e2');ig.addColorStop(1,'#a9c4ca');
  c.fillStyle=ig;c.fill();
  c.strokeStyle='rgba(240,246,246,.8)';c.lineCap='round';
  for(let i=0;i<26;i++){
    const x=lx+rr(-w*.12,w*.12),y=ly+rr(-h*.13,h*.13);
    c.globalAlpha=rr(.25,.6);c.lineWidth=rr(2.5,5);
    c.beginPath();c.moveTo(x,y);c.lineTo(x+rr(-70,70),y+rr(-24,24));c.stroke();
  }
  c.globalAlpha=1;
  paintRoad(c,[snowPath(w,h)],Math.max(54,Math.min(126,w*.05)),seed+1213,'snow');
  for(let i=0;i<500;i++){
    c.globalAlpha=rr(.25,.7);
    ellipse(c,rr(0,w),rr(0,h),rr(2,5),rr(1.5,3.5),'#ffffff');
  }
  c.globalAlpha=1;R=keep;
}
function generateSnowObjects(seedValue,w,h){
  w=w||WORLD.w;h=h||WORLD.h;
  const keep=R;R=mulberry(seedValue+1301);
  const k=w/2600,path=samplePath(snowPath(w,h)),out=[];
  const nearPath=(x,y,d)=>path.some(p=>dist2(x,y,p[0],p[1])<d*d);
  const inLake=(x,y)=>((x-w*.72)/(w*.19))**2+((y-h*.62)/(h*.23))**2<1;
  const clearOf=(x,y,d)=>out.every(o=>dist2(x,y,o.x,o.y)>(d+(o.r||0))**2);
  const nearEnds=(x,y)=>dist2(x,y,w*.48,170)<(200*k)**2||dist2(x,y,w*.5,h-130)<(200*k)**2;
  const add=(type,x,y,s,r)=>out.push({type,x,y,s,r,seed:Math.floor(rr(1,999999))});
  add('cabin',w*.3,h*.34,1.05*k,0);
  for(let i=0;i<300;i++){
    const x=rr(70,w-70),y=rr(90,h-60);
    if(nearPath(x,y,215*k)||inLake(x,y)||nearEnds(x,y)||!clearOf(x,y,92*k))continue;
    if(Math.abs(x-w*.3)<430*k&&y>h*.34-560*k&&y<h*.34+90*k)continue;
    add('snowpine',x,y,rr(92,150)*k,24*k);
  }
  const scatter=(type,n,sMin,sMax,r,pathDist)=>{
    for(let i=0;i<n;i++){
      const x=rr(90,w-90),y=rr(110,h-70);
      if(nearPath(x,y,pathDist*k)||inLake(x,y)||nearEnds(x,y)||!clearOf(x,y,58*k))continue;
      add(type,x,y,rr(sMin,sMax),r*k);
    }
  };
  scatter('rock',18,34*k,70*k,36,120);
  scatter('bush',16,42*k,70*k,0,115);
  scatter('stump',8,.8*k,1.2*k,30,130);
  add('torii',w*.48,330*k,1.02*k,0);
  scatter('beehive',7,.9*k,1.15*k,34,150);
  add('snowman',w*.58,h*.42,1.05*k,34*k);
  add('snowman',w*.4,h*.72,.9*k,30*k);
  R=keep;
  return out;
}
function validateSnow(data){
  const objects=data.objects,w=data.w||WORLD.w,h=data.h||WORLD.h;
  const spawn=data.spawn||[w*.48,170];
  const path=samplePath(snowPath(w,h));
  const trees=objects.filter(o=>o.type==='snowpine');
  const canopyOnPath=trees.filter(o=>path.some(p=>dist2(o.x,o.y,p[0],p[1])<170*170));
  const inLake=objects.filter(o=>['snowpine','rock','bush','stump','snowman','cabin'].includes(o.type)
    &&((o.x-w*.72)/(w*.17))**2+((o.y-h*.62)/(h*.2))**2<1);
  const spawnBlocked=objects.filter(o=>o.r&&dist2(spawn[0],spawn[1],o.x,o.y)<(o.r+110)**2);
  const quadrants=[0,0,0,0];
  for(const o of trees)quadrants[(o.x>w/2?1:0)+(o.y>h/2?2:0)]++;
  const outOfBounds=objects.filter(o=>o.x<30||o.x>w-30||o.y<50||o.y>h-30);
  return [
    {name:'Canopies off path',ok:canopyOnPath.length===0,value:canopyOnPath.length+' over path'},
    {name:'Objects out of frozen lake',ok:inLake.length===0,value:inLake.length+' on ice'},
    {name:'Spawn clear',ok:spawnBlocked.length===0,value:spawnBlocked.length+' blocking'},
    {name:'Tree density balanced',ok:Math.min(...quadrants)>=7,value:quadrants.join('/')},
    {name:'Objects in bounds',ok:outOfBounds.length===0,value:outOfBounds.length+' outside'},
  ];
}
DRAW.snowpine=drawSnowPine;DRAW.snowman=drawSnowman;DRAW.cabin=drawCabin;

/* Desert biome recipes. */
function drawCactus(c,o){
  const s=o.s||1,keep=R;R=mulberry(o.seed||Math.floor(o.x*17+o.y*11));
  shadow(c,o.x+10*s,o.y+5*s,54*s,15*s,.28);
  c.fillStyle='#5e7f5a';
  c.beginPath();c.roundRect(o.x-17*s,o.y-168*s,34*s,168*s,17*s);c.fill();
  c.fillStyle='#6f9168';
  c.beginPath();c.roundRect(o.x-17*s,o.y-168*s,15*s,168*s,8*s);c.fill();
  for(const side of[-1,1]){
    const ay=o.y-rr(92,128)*s;
    c.strokeStyle='#5e7f5a';c.lineWidth=24*s;c.lineCap='round';
    c.beginPath();c.moveTo(o.x+side*14*s,ay);
    c.lineTo(o.x+side*52*s,ay);
    c.lineTo(o.x+side*52*s,ay-rr(38,62)*s);
    c.stroke();
  }
  c.strokeStyle='rgba(238,242,240,.75)';c.lineWidth=3*s;
  for(let i=0;i<12;i++){
    const x=o.x+rr(-13,13)*s,y=o.y-rr(18,158)*s;
    c.beginPath();c.moveTo(x,y);c.lineTo(x+rr(-5,5)*s,y-8*s);c.stroke();
  }
  ellipse(c,o.x,o.y-172*s,10*s,8*s,PAL.accent);
  ellipse(c,o.x-3*s,o.y-175*s,4*s,3*s,'#e8beb0');
  R=keep;
}
function drawTent(c,o){
  const s=o.s||1,cx=o.x,cy=o.y;
  shadow(c,cx+24*s,cy+12*s,240*s,40*s,.3);
  c.fillStyle='#c9b794';
  c.beginPath();
  c.moveTo(cx-218*s,cy);c.lineTo(cx,cy-238*s);c.lineTo(cx+218*s,cy);
  c.closePath();c.fill();
  c.fillStyle='#b49a72';
  c.beginPath();
  c.moveTo(cx,cy-238*s);c.lineTo(cx+218*s,cy);c.lineTo(cx+44*s,cy);
  c.closePath();c.fill();
  c.strokeStyle=PAL.accent;c.lineWidth=13*s;c.lineCap='round';
  c.beginPath();c.moveTo(cx-150*s,cy-74*s);c.lineTo(cx+150*s,cy-74*s);c.stroke();
  c.strokeStyle='rgba(150,124,88,.8)';c.lineWidth=6*s;
  for(const t of[.3,.55,.8]){
    c.beginPath();
    c.moveTo(cx-218*s+218*s*t,cy-238*s*t);
    c.lineTo(cx+218*s-218*s*t,cy-238*s*t);
    c.stroke();
  }
  c.fillStyle='#624836';
  c.beginPath();
  c.moveTo(cx-52*s,cy);c.lineTo(cx,cy-132*s);c.lineTo(cx+52*s,cy);
  c.closePath();c.fill();
  c.fillStyle='#8a6a4e';
  c.beginPath();
  c.moveTo(cx,cy-132*s);c.lineTo(cx+52*s,cy);c.lineTo(cx+12*s,cy);
  c.closePath();c.fill();
  c.strokeStyle=PAL.trunkD;c.lineWidth=8*s;
  c.beginPath();c.moveTo(cx,cy-238*s);c.lineTo(cx,cy-282*s);c.stroke();
  c.fillStyle=PAL.accent;
  c.beginPath();c.moveTo(cx,cy-282*s);c.lineTo(cx+54*s,cy-266*s);c.lineTo(cx,cy-250*s);c.closePath();c.fill();
}
function drawBones(c,o){
  const s=o.s||1,keep=R;R=mulberry(o.seed||Math.floor(o.x*7+o.y*19));
  shadow(c,o.x+8*s,o.y+5*s,86*s,16*s,.24);
  c.strokeStyle='#e8e0c8';c.lineCap='round';
  c.lineWidth=13*s;
  c.beginPath();c.moveTo(o.x-82*s,o.y);c.quadraticCurveTo(o.x,o.y-26*s,o.x+86*s,o.y-6*s);c.stroke();
  for(let i=0;i<6;i++){
    const x=o.x+(-62+i*25)*s;
    c.lineWidth=9*s;
    c.beginPath();c.moveTo(x,o.y-12*s);
    c.quadraticCurveTo(x+10*s,o.y-58*s,x+30*s,o.y-72*s);c.stroke();
  }
  ellipse(c,o.x+104*s,o.y-16*s,27*s,21*s,'#efe6d0');
  ellipse(c,o.x+96*s,o.y-20*s,6*s,7*s,'#8a7a5c');
  ellipse(c,o.x+114*s,o.y-20*s,6*s,7*s,'#8a7a5c');
  c.fillStyle='#e8e0c8';
  c.beginPath();c.moveTo(o.x+122*s,o.y-8*s);c.lineTo(o.x+148*s,o.y+2*s);c.lineTo(o.x+120*s,o.y+6*s);c.closePath();c.fill();
  R=keep;
}
function desertPath(w,h){
  return [[w*.5,-60],[w*.47,h*.26],[w*.53,h*.52],[w*.48,h*.78],[w*.5,h+60]];
}
function paintDesertGround(c,w,h,seed){
  const keep=R;R=mulberry(seed+1501);
  const grad=c.createLinearGradient(0,0,w,h);
  grad.addColorStop(0,'#d9c49c');grad.addColorStop(.55,'#d2ba8e');grad.addColorStop(1,'#c6ab7c');
  c.fillStyle=grad;c.fillRect(0,0,w,h);
  for(let i=0;i<26;i++){
    const y=rr(0,h),x=rr(-w*.1,w*.7),len=rr(w*.24,w*.5);
    c.globalAlpha=rr(.16,.34);
    c.strokeStyle=pick(['#e2d0aa','#bfa276','#cbb287']);
    c.lineWidth=rr(26,64);c.lineCap='round';
    c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo(x+len*.5,y-rr(30,90),x+len,y+rr(-20,30));
    c.stroke();
  }
  c.globalAlpha=1;
  // oasis
  const ox=w*.7,oy=h*.6;
  blob(c,ox,oy,w*.16,h*.19,.1,1.7);c.fillStyle='#a8b878';c.fill();
  blob(c,ox,oy,w*.135,h*.16,.1,1.7);c.fillStyle=PAL.sand;c.fill();
  blob(c,ox,oy,w*.115,h*.135,.1,1.7);
  const wg=c.createLinearGradient(0,oy-h*.13,0,oy+h*.13);
  wg.addColorStop(0,PAL.waterL);wg.addColorStop(1,PAL.waterD);
  c.fillStyle=wg;c.fill();
  for(let i=0;i<18;i++){
    const x=ox+rr(-w*.09,w*.09),y=oy+rr(-h*.1,h*.1);
    c.globalAlpha=rr(.16,.4);c.strokeStyle='#ebf4f0';c.lineWidth=rr(3,5);c.lineCap='round';
    c.beginPath();c.arc(x,y,rr(16,42),3.4,5.9);c.stroke();
  }
  c.globalAlpha=1;
  paintRoad(c,[desertPath(w,h)],Math.max(54,Math.min(122,w*.048)),seed+1513,'sand');
  for(let i=0;i<650;i++){
    c.globalAlpha=rr(.18,.5);
    ellipse(c,rr(0,w),rr(0,h),rr(2,6),rr(1.5,4),pick(['#e8d8b2','#bfa276','#a8906c']));
  }
  c.globalAlpha=1;R=keep;
}
function generateDesertObjects(seedValue,w,h){
  w=w||WORLD.w;h=h||WORLD.h;
  const keep=R;R=mulberry(seedValue+1601);
  const k=w/2600,path=samplePath(desertPath(w,h)),out=[];
  const nearPath=(x,y,d)=>path.some(p=>dist2(x,y,p[0],p[1])<d*d);
  const inOasis=(x,y)=>((x-w*.7)/(w*.18))**2+((y-h*.6)/(h*.22))**2<1;
  const clearOf=(x,y,d)=>out.every(o=>dist2(x,y,o.x,o.y)>(d+(o.r||0))**2);
  const nearEnds=(x,y)=>dist2(x,y,w*.5,170)<(200*k)**2||dist2(x,y,w*.5,h-130)<(200*k)**2;
  const add=(type,x,y,s,r)=>out.push({type,x,y,s,r,seed:Math.floor(rr(1,999999))});
  add('tent',w*.28,h*.36,1.05*k,0);
  for(let i=0;i<10;i++){
    const a=i/10*6.28+rr(-.2,.2);
    const x=w*.7+Math.cos(a)*w*.165,y=h*.6+Math.sin(a)*h*.2;
    if(nearPath(x,y,150*k))continue;
    add('palm',x,y,rr(104,148)*k,18*k);
  }
  const scatter=(type,n,sMin,sMax,r,pathDist)=>{
    for(let i=0;i<n;i++){
      const x=rr(80,w-80),y=rr(100,h-60);
      if(nearPath(x,y,pathDist*k)||inOasis(x,y)||nearEnds(x,y)||!clearOf(x,y,72*k))continue;
      if(Math.abs(x-w*.28)<400*k&&y>h*.36-420*k&&y<h*.36+90*k)continue;
      add(type,x,y,rr(sMin,sMax),r*k);
    }
  };
  scatter('cactus',42,.75*k,1.35*k,26,130);
  scatter('rock',24,36*k,78*k,38,145);
  scatter('bush',14,40*k,66*k,0,115);
  scatter('bones',7,.85*k,1.3*k,44,150);
  scatter('cliff',6,.9*k,1.4*k,92,230);
  R=keep;
  return out;
}
function validateDesert(data){
  const objects=data.objects,w=data.w||WORLD.w,h=data.h||WORLD.h;
  const spawn=data.spawn||[w*.5,170];
  const path=samplePath(desertPath(w,h));
  const onPath=objects.filter(o=>['cactus','rock','cliff','tent'].includes(o.type)
    &&path.some(p=>dist2(o.x,o.y,p[0],p[1])<125*125));
  const inOasis=objects.filter(o=>['cactus','rock','bush','bones','cliff','tent'].includes(o.type)
    &&((o.x-w*.7)/(w*.15))**2+((o.y-h*.6)/(h*.18))**2<1);
  const spawnBlocked=objects.filter(o=>o.r&&dist2(spawn[0],spawn[1],o.x,o.y)<(o.r+110)**2);
  const outOfBounds=objects.filter(o=>o.x<30||o.x>w-30||o.y<50||o.y>h-30);
  return [
    {name:'Objects off path',ok:onPath.length===0,value:onPath.length+' on path'},
    {name:'Objects out of oasis',ok:inOasis.length===0,value:inOasis.length+' in water'},
    {name:'Spawn clear',ok:spawnBlocked.length===0,value:spawnBlocked.length+' blocking'},
    {name:'Objects in bounds',ok:outOfBounds.length===0,value:outOfBounds.length+' outside'},
  ];
}
DRAW.cactus=drawCactus;DRAW.tent=drawTent;DRAW.bones=drawBones;

/* Town biome recipes. */
function drawTownHouse(c,o){
  const s=o.s||1,cx=o.x,cy=o.y,keep=R;R=mulberry(o.seed||Math.floor(o.x*13+o.y*7));
  const walls=pick(['#e4d6bc','#dcc7a8','#e0cdb2','#d8c4ac']);
  const roofs=pick(['#9a6a56','#8a5f4e','#a2765e','#7e5a4a']);
  shadow(c,cx+26*s,cy+12*s,262*s,42*s,.3);
  c.fillStyle=walls;
  c.beginPath();c.roundRect(cx-178*s,cy-196*s,356*s,196*s,10*s);c.fill();
  c.fillStyle='rgba(150,124,88,.35)';
  c.beginPath();c.roundRect(cx-178*s,cy-196*s,356*s,26*s,10*s);c.fill();
  c.fillStyle=roofs;
  c.beginPath();
  c.moveTo(cx-212*s,cy-188*s);c.lineTo(cx-104*s,cy-348*s);
  c.lineTo(cx+112*s,cy-348*s);c.lineTo(cx+212*s,cy-188*s);
  c.closePath();c.fill();
  c.fillStyle='rgba(255,244,220,.16)';
  c.beginPath();
  c.moveTo(cx-212*s,cy-188*s);c.lineTo(cx-104*s,cy-348*s);
  c.lineTo(cx-20*s,cy-348*s);c.lineTo(cx-120*s,cy-188*s);
  c.closePath();c.fill();
  const chx=cx+104*s;
  c.fillStyle=PAL.stone;c.beginPath();c.roundRect(chx,cy-408*s,46*s,84*s,7*s);c.fill();
  for(let i=0;i<4;i++){const t=(time*.13+i/4)%1;
    c.globalAlpha=.26*(1-t);ellipse(c,chx+23*s+t*70*s,cy-438*s-t*104*s,(13+t*26)*s,(13+t*26)*.7*s,'#f0f2f0');}
  c.globalAlpha=1;
  for(const wx of[cx-118*s,cx+118*s]){
    c.fillStyle=PAL.woodD;c.beginPath();c.roundRect(wx-34*s,cy-252*s,68*s,72*s,11*s);c.fill();
    c.fillStyle='#c8d8d4';c.beginPath();c.roundRect(wx-26*s,cy-244*s,52*s,56*s,8*s);c.fill();
    c.strokeStyle=PAL.woodD;c.lineWidth=5*s;
    c.beginPath();c.moveTo(wx,cy-244*s);c.lineTo(wx,cy-188*s);c.stroke();
  }
  c.fillStyle='rgba(150,124,88,.4)';
  c.fillRect(cx-178*s,cy-176*s,356*s,10*s);
  c.fillStyle=PAL.woodD;c.beginPath();c.roundRect(cx-42*s,cy-146*s,84*s,146*s,38*s);c.fill();
  c.fillStyle=PAL.wood;c.beginPath();c.roundRect(cx-32*s,cy-136*s,64*s,136*s,30*s);c.fill();
  ellipse(c,cx+18*s,cy-74*s,6*s,6*s,'#d6b26e');
  for(const wx of[cx-118*s,cx+118*s]){
    c.fillStyle=PAL.woodD;c.beginPath();c.roundRect(wx-38*s,cy-156*s,76*s,84*s,12*s);c.fill();
    c.fillStyle='#c8d8d4';c.beginPath();c.roundRect(wx-29*s,cy-147*s,58*s,66*s,9*s);c.fill();
    c.strokeStyle=PAL.woodD;c.lineWidth=6*s;
    c.beginPath();c.moveTo(wx,cy-147*s);c.lineTo(wx,cy-81*s);c.moveTo(wx-29*s,cy-114*s);c.lineTo(wx+29*s,cy-114*s);c.stroke();
    c.fillStyle=PAL.accent;
    c.beginPath();c.roundRect(wx-44*s,cy-78*s,88*s,17*s,8*s);c.fill();
    for(let i=0;i<5;i++)ellipse(c,wx+(-32+i*16)*s,cy-72*s,7*s,6*s,pick(['#c47a6a','#d6a0a0','#a8b878']));
  }
  c.fillStyle=pick([PAL.accent,'#7e8a5a','#6a7e8a']);
  for(let i=0;i<5;i++){
    c.globalAlpha=i%2?.92:1;
    c.beginPath();
    c.moveTo(cx+(-78+i*32)*s,cy-150*s);
    c.lineTo(cx+(-62+i*32)*s,cy-196*s);
    c.lineTo(cx+(-30+i*32)*s,cy-196*s);
    c.lineTo(cx+(-46+i*32)*s,cy-150*s);
    c.closePath();c.fill();
  }
  c.globalAlpha=1;
  c.strokeStyle=PAL.woodD;c.lineWidth=7*s;c.lineCap='round';
  c.beginPath();c.moveTo(cx+150*s,cy-236*s);c.lineTo(cx+150*s,cy-196*s);c.stroke();
  c.fillStyle=PAL.wood;
  c.beginPath();c.roundRect(cx+112*s,cy-196*s,76*s,52*s,9*s);c.fill();
  ellipse(c,cx+150*s,cy-170*s,16*s,13*s,'#ece0c8');
  R=keep;
}
function drawFountain(c,o){
  const s=o.s||1,cx=o.x,cy=o.y;
  shadow(c,cx+16*s,cy+14*s,190*s,42*s,.3);
  ellipse(c,cx,cy,196*s,92*s,PAL.stone);
  ellipse(c,cx,cy-12*s,196*s,92*s,PAL.stoneL);
  ellipse(c,cx,cy-14*s,168*s,74*s,PAL.waterD);
  ellipse(c,cx,cy-18*s,160*s,68*s,PAL.water);
  c.strokeStyle='rgba(235,244,240,.75)';c.lineCap='round';
  for(let i=0;i<3;i++){
    const t=(time*.35+i/3)%1;
    c.globalAlpha=.55*(1-t);c.lineWidth=4*s;
    c.beginPath();c.ellipse(cx,cy-18*s,(30+t*118)*s,(13+t*50)*s,0,0,6.29);c.stroke();
  }
  c.globalAlpha=1;
  c.fillStyle=PAL.stone;
  c.beginPath();c.roundRect(cx-22*s,cy-128*s,44*s,112*s,14*s);c.fill();
  ellipse(c,cx,cy-128*s,76*s,30*s,PAL.stoneL);
  ellipse(c,cx,cy-134*s,62*s,22*s,PAL.water);
  c.strokeStyle='rgba(210,232,234,.9)';c.lineCap='round';
  for(const side of[-1,1]){
    c.lineWidth=7*s;c.globalAlpha=.8;
    c.beginPath();c.moveTo(cx+side*58*s,cy-132*s);
    c.quadraticCurveTo(cx+side*104*s,cy-96*s,cx+side*118*s,cy-34*s);
    c.stroke();
  }
  c.globalAlpha=1;
  ellipse(c,cx,cy-168*s,17*s,15*s,PAL.stoneL);
  c.strokeStyle='rgba(220,238,240,.95)';c.lineWidth=6*s;
  c.beginPath();c.moveTo(cx,cy-182*s);
  c.quadraticCurveTo(cx+4*s,cy-226*s-Math.sin(time*4)*7*s,cx+10*s,cy-196*s);c.stroke();
}
function drawStall(c,o){
  const s=o.s||1,cx=o.x,cy=o.y,keep=R;R=mulberry(o.seed||Math.floor(o.x*11+o.y*17));
  const awn=pick([PAL.accent,'#7e8a5a','#6a7e8a','#a2765e']);
  shadow(c,cx+18*s,cy+10*s,190*s,34*s,.3);
  c.fillStyle=PAL.woodD;
  for(const px of[-148,148])c.fillRect(cx+(px-9)*s,cy-196*s,18*s,196*s);
  c.fillStyle=PAL.wood;
  c.beginPath();c.roundRect(cx-168*s,cy-104*s,336*s,104*s,10*s);c.fill();
  c.strokeStyle='rgba(98,72,54,.7)';c.lineWidth=6*s;
  for(let i=1;i<4;i++){
    c.beginPath();c.moveTo(cx-168*s,cy-(104-i*26)*s);c.lineTo(cx+168*s,cy-(104-i*26)*s);c.stroke();
  }
  for(let i=0;i<8;i++){
    const x=cx+(-140+i*40)*s;
    ellipse(c,x,cy-122*s,21*s,17*s,pick(['#c47a4a','#a8563e','#d6b26e','#8a9a5a','#c45a5a']));
    ellipse(c,x-6*s,cy-130*s,7*s,5*s,'rgba(255,244,220,.5)');
  }
  for(let i=0;i<7;i++){
    c.fillStyle=i%2?awn:'#ece0c8';
    c.beginPath();
    c.moveTo(cx+(-196+i*56)*s,cy-196*s);
    c.lineTo(cx+(-168+i*56)*s,cy-292*s);
    c.lineTo(cx+(-112+i*56)*s,cy-292*s);
    c.lineTo(cx+(-140+i*56)*s,cy-196*s);
    c.closePath();c.fill();
  }
  c.fillStyle=awn;
  for(let i=0;i<7;i++)ellipse(c,cx+(-168+i*56)*s,cy-192*s,28*s,15*s,i%2?awn:'#ece0c8');
  R=keep;
}
function townRoads(w,h){
  const cx=w*.5,cy=h*.52;
  return [
    [[cx,-60],[cx,h*.3],[cx,cy],[cx,h*.76],[cx,h+60]],
    [[-60,cy],[w*.3,cy],[cx,cy],[w*.72,cy],[w+60,cy]],
  ];
}
function paintTownGround(c,w,h,seed){
  const keep=R;R=mulberry(seed+1701);
  const grad=c.createLinearGradient(0,0,w,h);
  grad.addColorStop(0,'#a09a8c');grad.addColorStop(.55,'#989284');grad.addColorStop(1,'#8d887a');
  c.fillStyle=grad;c.fillRect(0,0,w,h);
  for(let i=0;i<170;i++){
    c.globalAlpha=rr(.1,.26);
    blob(c,rr(0,w),rr(0,h),rr(60,220),rr(32,105),.2,rr(0,6.28));
    c.fillStyle=pick(['#aaa494','#8d887a','#948f80']);c.fill();
  }
  c.globalAlpha=1;
  c.strokeStyle='rgba(120,116,104,.5)';c.lineWidth=5;
  const tile=Math.max(90,w*.045);
  for(let x=0;x<=w;x+=tile){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke();}
  for(let y=0;y<=h;y+=tile){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();}
  for(const [gx,gy,gw,gh] of [[0,0,w*.16,h*.2],[w*.84,0,w*.16,h*.2],[0,h*.8,w*.16,h*.2],[w*.84,h*.8,w*.16,h*.2]]){
    blob(c,gx+gw/2,gy+gh/2,gw*.62,gh*.62,.16,rr(0,6.28));
    c.fillStyle='#879c62';c.fill();
    blob(c,gx+gw/2,gy+gh/2,gw*.5,gh*.5,.16,rr(0,6.28));
    c.fillStyle='#93a86e';c.fill();
  }
  paintRoad(c,townRoads(w,h),Math.max(72,Math.min(168,w*.065)),seed+1713,'stone');
  const cx=w*.5,cy=h*.52;
  ellipse(c,cx,cy,w*.125,h*.185,'#8d8d84');
  ellipse(c,cx,cy-8,w*.115,h*.17,'#9a9a90');
  for(let i=0;i<110;i++){
    const a=rr(0,6.28),rad=Math.sqrt(R());
    c.globalAlpha=rr(.35,.75);
    ellipse(c,cx+Math.cos(a)*rad*w*.11,cy+Math.sin(a)*rad*h*.16,rr(13,24),rr(9,15),
      pick([PAL.stoneL,PAL.stone,'#a4a498']));
  }
  c.globalAlpha=1;R=keep;
}
function generateTownObjects(seedValue,w,h){
  w=w||WORLD.w;h=h||WORLD.h;
  const keep=R;R=mulberry(seedValue+1801);
  const k=w/2600,roads=townRoads(w,h).flatMap(pts=>samplePath(pts)),out=[];
  const nearRoad=(x,y,d)=>roads.some(p=>dist2(x,y,p[0],p[1])<d*d);
  const clearOf=(x,y,d)=>out.every(o=>dist2(x,y,o.x,o.y)>(d+(o.r||0))**2);
  const add=(type,x,y,s,r)=>out.push({type,x,y,s,r,seed:Math.floor(rr(1,999999))});
  add('fountain',w*.5,h*.52,1.15*k,190*k);
  const houseSlots=[
    [.24,.28],[.24,.76],[.76,.28],[.76,.76],
    [.13,.52],[.87,.52],
  ];
  for(const [fx,fy] of houseSlots){
    if(R()<.08)continue;
    add('townhouse',(fx+rr(-.012,.012))*w,(fy+rr(-.014,.014))*h,rr(.92,1.08)*k,0);
  }
  const stallSlots=[[.36,.38],[.64,.66]];
  for(const [fx,fy] of stallSlots){
    if(R()<.2)continue;
    add('stall',fx*w,fy*h,rr(.9,1.02)*k,0);
  }
  for(const [fx,fy] of [[.42,.34],[.58,.34],[.42,.7],[.58,.7],[.3,.44],[.7,.44],[.3,.6],[.7,.6]]){
    out.push({type:'lamp',x:fx*w,y:fy*h,s:150*k,r:20*k,seed:Math.floor(rr(1,999999)),ph:rr(0,6.28)});
  }
  const scatter=(type,n,sMin,sMax,r,roadDist)=>{
    for(let i=0;i<n;i++){
      const x=rr(90,w-90),y=rr(110,h-70);
      if(nearRoad(x,y,roadDist*k)||!clearOf(x,y,64*k))continue;
      if(dist2(x,y,w*.5,h*.52)<(330*k)**2)continue;
      add(type,x,y,rr(sMin,sMax),r*k);
    }
  };
  for(let i=0;i<40;i++){
    const x=rr(90,w-90),y=rr(140,h-70),ts=rr(84,124)*k;
    if(nearRoad(x,y,190*k)||!clearOf(x,y,64*k))continue;
    if(dist2(x,y,w*.5,h*.52)<(330*k)**2)continue;
    const tSeed=Math.floor(rr(1,999999));
    const keepR=R;R=mulberry(tSeed);const blobs=canopyBlobs(ts);R=keepR;
    out.push({type:'tree',x,y,s:ts,r:24*k,seed:tSeed,blobs});
  }
  scatter('bush',8,44*k,66*k,0,170);
  scatter('crate',8,.9*k,1.15*k,30,170);
  scatter('barrel',7,.9*k,1.15*k,28,170);
  add('statue',w*.5,h*.34,.95*k,58*k);
  add('bench',w*.42,h*.62,1*k,62*k);
  add('bench',w*.58,h*.62,1*k,62*k);
  add('mailbox',w*.36,h*.52,1*k,28*k);
  R=keep;
  return out;
}
function validateTown(data){
  const objects=data.objects,w=data.w||WORLD.w,h=data.h||WORLD.h;
  const spawn=data.spawn||[w*.5,170];
  const roads=townRoads(w,h).flatMap(pts=>samplePath(pts));
  const onRoad=objects.filter(o=>['tree','crate','barrel','lamp'].includes(o.type)
    &&roads.some(p=>dist2(o.x,o.y,p[0],p[1])<105*105));
  const houses=objects.filter(o=>o.type==='townhouse');
  const plazaBlocked=objects.filter(o=>o.type!=='fountain'
    &&dist2(o.x,o.y,w*.5,h*.52)<(250)**2);
  const spawnBlocked=objects.filter(o=>o.r&&dist2(spawn[0],spawn[1],o.x,o.y)<(o.r+110)**2);
  const outOfBounds=objects.filter(o=>o.x<30||o.x>w-30||o.y<50||o.y>h-30);
  return [
    {name:'Objects off roads',ok:onRoad.length===0,value:onRoad.length+' on road'},
    {name:'Plaza clear',ok:plazaBlocked.length===0,value:plazaBlocked.length+' in plaza'},
    {name:'Houses standing',ok:houses.length>=4,value:houses.length+' houses'},
    {name:'Spawn clear',ok:spawnBlocked.length===0,value:spawnBlocked.length+' blocking'},
    {name:'Objects in bounds',ok:outOfBounds.length===0,value:outOfBounds.length+' outside'},
  ];
}
DRAW.townhouse=drawTownHouse;DRAW.fountain=drawFountain;DRAW.stall=drawStall;

/* Feature detection: what recipe zone is at a point, for gameplay hooks
   like fishing. Returns a zone name or null. */
function detectWater(kind,x,y,w,h){
  w=w||WORLD.w;h=h||WORLD.h;
  if(kind==='village'){
    if(((x-pond.x)/pond.rx)**2+((y-pond.y)/pond.ry)**2<1)return 'pond';
  }else if(kind==='beach'){
    if(x>beachShoreX(y,w,h))return 'sea';
  }else if(kind==='forest'){
    const riverY=838+Math.sin(x/520)*34;
    if(Math.abs(y-riverY)<98)return 'river';
  }else if(kind==='desert'){
    if(((x-w*.7)/(w*.115))**2+((y-h*.6)/(h*.135))**2<1)return 'oasis';
  }else if(kind==='snow'){
    if(((x-w*.72)/(w*.155))**2+((y-h*.62)/(h*.18))**2<1)return 'frozen-lake';
  }else if(kind==='town'){
    if(((x-w*.5)/205)**2+((y-h*.52)/100)**2<1)return 'fountain';
  }else if(kind==='swamp'){
    if(swampPools(w,h).some(p=>((x-p.x)/p.rx)**2+((y-p.y)/p.ry)**2<1))return 'swamp-pool';
  }else if(kind==='volcano'){
    const lavaY=h*.63+Math.sin(x/(w*.22))*h*.045;
    if(Math.abs(y-lavaY)<72)return 'lava';
  }
  return null;
}
function detectFeature(kind,x,y,objects,w,h){
  const water=detectWater(kind,x,y,w,h);
  if(water)return water;
  for(const o of objects||[]){
    if(dist2(x,y,o.x,o.y)<90*90)return o.type;
  }
  return null;
}

/* Swamp biome recipes. */
function drawSwampTree(c,o){
  const s=o.s||1,keep=R;R=mulberry(o.seed||Math.floor(o.x*13+o.y*11));
  shadow(c,o.x+14*s,o.y+6*s,86*s,20*s,.32);
  c.strokeStyle='#5c4a3a';c.lineCap='round';
  c.lineWidth=30*s;
  c.beginPath();c.moveTo(o.x,o.y);c.quadraticCurveTo(o.x+10*s,o.y-110*s,o.x-8*s,o.y-205*s);c.stroke();
  c.lineWidth=17*s;
  for(const side of[-1,1]){
    c.beginPath();c.moveTo(o.x,o.y-150*s);
    c.quadraticCurveTo(o.x+side*78*s,o.y-190*s,o.x+side*118*s,o.y-150*s);c.stroke();
    c.lineWidth=11*s;
    c.beginPath();c.moveTo(o.x+side*70*s,o.y-182*s);
    c.quadraticCurveTo(o.x+side*96*s,o.y-226*s,o.x+side*132*s,o.y-224*s);c.stroke();
    c.lineWidth=17*s;
  }
  const sway=Math.sin(time*1.1+((o.seed||7)%61))*.02;
  for(let i=0;i<15;i++){
    const x=o.x+rr(-145,145)*s+sway*40*s,y=o.y-rr(205,305)*s;
    c.globalAlpha=rr(.55,.9);
    ellipse(c,x,y,rr(42,78)*s,rr(24,44)*s,pick(['#5e7350','#6d845c','#52684a']));
  }
  c.globalAlpha=1;
  c.strokeStyle='rgba(140,160,110,.75)';c.lineWidth=5*s;
  for(let i=0;i<9;i++){
    const x=o.x+rr(-130,130)*s,y=o.y-rr(190,250)*s;
    c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo(x+sway*60*s,y+rr(38,72)*s,x+rr(-14,14)*s,y+rr(70,118)*s);
    c.stroke();
  }
  R=keep;
}
function drawReeds(c,o){
  const s=o.s||1,keep=R;R=mulberry(o.seed||Math.floor(o.x*17+o.y*7));
  shadow(c,o.x+6*s,o.y+4*s,44*s,11*s,.24);
  c.lineCap='round';
  for(let i=0;i<11;i++){
    const x=o.x+rr(-42,42)*s,h=rr(74,132)*s,lean=rr(-16,16)*s+Math.sin(time*1.6+i)*3*s;
    c.strokeStyle=pick(['#6d845c','#7e9468','#5e7350']);c.lineWidth=6*s;
    c.beginPath();c.moveTo(x,o.y);c.quadraticCurveTo(x+lean*.4,o.y-h*.6,x+lean,o.y-h);c.stroke();
    if(i%3===0){
      c.strokeStyle='#7a5c44';c.lineWidth=11*s;
      c.beginPath();c.moveTo(x+lean,o.y-h);c.lineTo(x+lean,o.y-h-30*s);c.stroke();
    }
  }
  R=keep;
}
function drawLily(c,o){
  const s=o.s||1;
  ellipse(c,o.x,o.y+5*s,44*s,17*s,'rgba(46,59,42,.35)');
  c.fillStyle='#6d845c';
  c.beginPath();c.ellipse(o.x,o.y,46*s,21*s,0,.5,5.8);c.lineTo(o.x,o.y);c.closePath();c.fill();
  c.fillStyle='#7e9468';
  c.beginPath();c.ellipse(o.x-8*s,o.y-4*s,30*s,13*s,0,.5,5.8);c.lineTo(o.x-8*s,o.y-4*s);c.closePath();c.fill();
  ellipse(c,o.x+12*s,o.y-8*s,11*s,9*s,'#d6a0a0');
  ellipse(c,o.x+12*s,o.y-11*s,6*s,5*s,'#ece0c8');
}
function swampPath(w,h){
  return [[w*.5,-60],[w*.46,h*.26],[w*.54,h*.52],[w*.47,h*.78],[w*.5,h+60]];
}
function swampPools(w,h){
  return [
    {x:w*.24,y:h*.3,rx:w*.14,ry:h*.16},
    {x:w*.76,y:h*.42,rx:w*.15,ry:h*.18},
    {x:w*.28,y:h*.72,rx:w*.15,ry:h*.17},
    {x:w*.78,y:h*.82,rx:w*.12,ry:h*.13},
  ];
}
function paintSwampGround(c,w,h,seed){
  const keep=R;R=mulberry(seed+1901);
  const grad=c.createLinearGradient(0,0,w,h);
  grad.addColorStop(0,'#6d7f56');grad.addColorStop(.55,'#62734e');grad.addColorStop(1,'#556646');
  c.fillStyle=grad;c.fillRect(0,0,w,h);
  for(let i=0;i<130;i++){
    c.globalAlpha=rr(.1,.26);
    blob(c,rr(0,w),rr(0,h),rr(70,250),rr(36,115),.2,rr(0,6.28));
    c.fillStyle=pick(['#7e9468','#556646','#4c5c40']);c.fill();
  }
  c.globalAlpha=1;
  for(const p of swampPools(w,h)){
    blob(c,p.x,p.y,p.rx*1.12,p.ry*1.12,.12,rr(0,6.28));c.fillStyle='#4c5c40';c.fill();
    blob(c,p.x,p.y,p.rx,p.ry,.12,rr(0,6.28));
    const wg=c.createLinearGradient(0,p.y-p.ry,0,p.y+p.ry);
    wg.addColorStop(0,'#5e7f72');wg.addColorStop(1,'#42604f');
    c.fillStyle=wg;c.fill();
    for(let i=0;i<14;i++){
      const x=p.x+rr(-p.rx*.75,p.rx*.75),y=p.y+rr(-p.ry*.7,p.ry*.7);
      c.globalAlpha=rr(.14,.36);c.strokeStyle='#a8b878';c.lineWidth=rr(3,5);c.lineCap='round';
      c.beginPath();c.arc(x,y,rr(16,44),3.4,5.9);c.stroke();
    }
    c.globalAlpha=1;
  }
  paintRoad(c,[swampPath(w,h)],Math.max(56,Math.min(128,w*.05)),seed+1913,'plank');
  for(let i=0;i<300;i++){
    c.globalAlpha=rr(.16,.42);
    ellipse(c,rr(0,w),rr(0,h),rr(2,5),rr(1.5,3.5),pick(['#a8b878','#4c5c40','#8a9a6a']));
  }
  c.globalAlpha=1;R=keep;
}
function generateSwampObjects(seedValue,w,h){
  w=w||WORLD.w;h=h||WORLD.h;
  const keep=R;R=mulberry(seedValue+2001);
  const k=w/2600,path=samplePath(swampPath(w,h)),pools=swampPools(w,h),out=[];
  const nearPath=(x,y,d)=>path.some(p=>dist2(x,y,p[0],p[1])<d*d);
  const inPool=(x,y,pad)=>pools.some(p=>((x-p.x)/(p.rx+(pad||0)))**2+((y-p.y)/(p.ry+(pad||0)))**2<1);
  const clearOf=(x,y,d)=>out.every(o=>dist2(x,y,o.x,o.y)>(d+(o.r||0))**2);
  const nearEnds=(x,y)=>dist2(x,y,w*.5,170)<(200*k)**2||dist2(x,y,w*.5,h-130)<(200*k)**2;
  const add=(type,x,y,s,r)=>out.push({type,x,y,s,r,seed:Math.floor(rr(1,999999))});
  for(let i=0;i<120;i++){
    const x=rr(80,w-80),y=rr(110,h-60);
    if(nearPath(x,y,215*k)||inPool(x,y,30*k)||nearEnds(x,y)||!clearOf(x,y,105*k))continue;
    add('swamptree',x,y,rr(.85,1.25)*k,26*k);
    if(out.filter(o=>o.type==='swamptree').length>=26)break;
  }
  for(const p of pools){
    for(let i=0;i<7;i++){
      const a=rr(0,6.28);
      const x=p.x+Math.cos(a)*p.rx*rr(.82,1.02),y=p.y+Math.sin(a)*p.ry*rr(.82,1.02);
      if(nearPath(x,y,120*k))continue;
      add('reeds',x,y,rr(.8,1.25)*k,0);
    }
    for(let i=0;i<4;i++){
      add('lily',p.x+rr(-p.rx*.6,p.rx*.6),p.y+rr(-p.ry*.55,p.ry*.55),rr(.8,1.3)*k,0);
    }
  }
  const scatter=(type,n,sMin,sMax,r,pathDist)=>{
    for(let i=0;i<n;i++){
      const x=rr(90,w-90),y=rr(110,h-70);
      if(nearPath(x,y,pathDist*k)||inPool(x,y,10*k)||nearEnds(x,y)||!clearOf(x,y,60*k))continue;
      add(type,x,y,rr(sMin,sMax),r*k);
    }
  };
  scatter('mushrooms',16,.9*k,1.4*k,0,130);
  scatter('fern',18,.9*k,1.4*k,0,125);
  scatter('log',8,.9*k,1.3*k,40,150);
  scatter('rock',12,36*k,70*k,36,140);
  R=keep;
  return out;
}
function validateSwamp(data){
  const objects=data.objects,w=data.w||WORLD.w,h=data.h||WORLD.h;
  const spawn=data.spawn||[w*.5,170];
  const path=samplePath(swampPath(w,h)),pools=swampPools(w,h);
  const trees=objects.filter(o=>o.type==='swamptree');
  const onPath=trees.filter(o=>path.some(p=>dist2(o.x,o.y,p[0],p[1])<170*170));
  const inPool=objects.filter(o=>['swamptree','mushrooms','fern','log','rock'].includes(o.type)
    &&pools.some(p=>((o.x-p.x)/p.rx)**2+((o.y-p.y)/p.ry)**2<1));
  const spawnBlocked=objects.filter(o=>o.r&&dist2(spawn[0],spawn[1],o.x,o.y)<(o.r+110)**2);
  const outOfBounds=objects.filter(o=>o.x<30||o.x>w-30||o.y<50||o.y>h-30);
  return [
    {name:'Canopies off path',ok:onPath.length===0,value:onPath.length+' over path'},
    {name:'Land objects out of pools',ok:inPool.length===0,value:inPool.length+' in water'},
    {name:'Spawn clear',ok:spawnBlocked.length===0,value:spawnBlocked.length+' blocking'},
    {name:'Objects in bounds',ok:outOfBounds.length===0,value:outOfBounds.length+' outside'},
  ];
}
DRAW.swamptree=drawSwampTree;DRAW.reeds=drawReeds;DRAW.lily=drawLily;

/* Cave dungeon recipes. */
function drawCrystal(c,o){
  const s=o.s||1,keep=R;R=mulberry(o.seed||Math.floor(o.x*19+o.y*7));
  const hue=pick(['#8ab8c4','#a89ac4','#8ac4a8','#c48ab0']);
  const glow=c.createRadialGradient(o.x,o.y-60*s,6,o.x,o.y-60*s,150*s);
  glow.addColorStop(0,'rgba(190,220,228,.42)');glow.addColorStop(1,'rgba(190,220,228,0)');
  c.fillStyle=glow;c.beginPath();c.arc(o.x,o.y-60*s,150*s,0,6.29);c.fill();
  shadow(c,o.x+8*s,o.y+5*s,64*s,16*s,.34);
  for(let i=0;i<5;i++){
    const x=o.x+(i-2)*26*s+rr(-7,7)*s,h=rr(74,168)*s*(i===2?1.25:1),wdt=rr(17,27)*s;
    c.fillStyle=hue;c.globalAlpha=rr(.78,.96);
    c.beginPath();
    c.moveTo(x-wdt,o.y);c.lineTo(x-wdt*.45,o.y-h*.72);c.lineTo(x,o.y-h);
    c.lineTo(x+wdt*.5,o.y-h*.68);c.lineTo(x+wdt,o.y);
    c.closePath();c.fill();
    c.globalAlpha=.5;c.fillStyle='#f4f7f5';
    c.beginPath();
    c.moveTo(x,o.y-h);c.lineTo(x+wdt*.5,o.y-h*.68);c.lineTo(x+wdt*.24,o.y);c.lineTo(x-wdt*.1,o.y);
    c.closePath();c.fill();
    c.globalAlpha=1;
  }
  R=keep;
}
function drawStalagmite(c,o){
  const s=o.s||1,keep=R;R=mulberry(o.seed||Math.floor(o.x*7+o.y*23));
  shadow(c,o.x+10*s,o.y+5*s,72*s,17*s,.34);
  for(let i=0;i<4;i++){
    const x=o.x+(i-1.5)*42*s,h=rr(90,190)*s,wdt=rr(30,48)*s;
    c.fillStyle=pick(['#6a6a72','#767680','#5e5e68']);
    c.beginPath();
    c.moveTo(x-wdt,o.y);
    c.quadraticCurveTo(x-wdt*.5,o.y-h*.6,x+rr(-8,8)*s,o.y-h);
    c.quadraticCurveTo(x+wdt*.55,o.y-h*.55,x+wdt,o.y);
    c.closePath();c.fill();
    c.fillStyle='rgba(220,224,228,.2)';
    c.beginPath();
    c.moveTo(x,o.y-h);c.quadraticCurveTo(x+wdt*.4,o.y-h*.5,x+wdt*.55,o.y);
    c.lineTo(x+wdt*.1,o.y);c.closePath();c.fill();
  }
  R=keep;
}
function drawTorch(c,o){
  const s=o.s||1;
  const fl=.88+Math.sin(time*7+((o.seed||3)%53))*.14;
  const glow=c.createRadialGradient(o.x,o.y-118*s,6,o.x,o.y-118*s,190*s*fl);
  glow.addColorStop(0,'rgba(246,196,120,.5)');glow.addColorStop(1,'rgba(246,196,120,0)');
  c.fillStyle=glow;c.beginPath();c.arc(o.x,o.y-118*s,190*s*fl,0,6.29);c.fill();
  shadow(c,o.x+6*s,o.y+4*s,34*s,10*s,.34);
  c.strokeStyle=PAL.trunkD;c.lineWidth=13*s;c.lineCap='round';
  c.beginPath();c.moveTo(o.x,o.y);c.lineTo(o.x,o.y-104*s);c.stroke();
  c.fillStyle='#4c4c54';
  c.beginPath();c.roundRect(o.x-25*s,o.y-132*s,50*s,36*s,9*s);c.fill();
  ellipse(c,o.x,o.y-146*s,21*s,30*s*fl,'#d68a4a');
  ellipse(c,o.x,o.y-150*s,12*s,20*s*fl,'#f4c47a');
  ellipse(c,o.x,o.y-152*s,6*s,11*s*fl,'#fbe8c0');
}
function drawChest(c,o){
  const s=o.s||1,cx=o.x,cy=o.y;
  shadow(c,cx+12*s,cy+8*s,104*s,24*s,.34);
  c.fillStyle=PAL.woodD;
  c.beginPath();c.roundRect(cx-88*s,cy-76*s,176*s,76*s,12*s);c.fill();
  c.fillStyle=PAL.wood;
  c.beginPath();c.roundRect(cx-88*s,cy-128*s,176*s,62*s,26*s);c.fill();
  c.strokeStyle='rgba(98,72,54,.8)';c.lineWidth=7*s;
  for(const bx of[-58,0,58]){
    c.beginPath();c.moveTo(cx+bx*s,cy-126*s);c.lineTo(cx+bx*s,cy-4*s);c.stroke();
  }
  c.fillStyle='#d6b26e';
  c.beginPath();c.roundRect(cx-19*s,cy-88*s,38*s,46*s,9*s);c.fill();
  ellipse(c,cx,cy-68*s,7*s,9*s,'#624836');
  c.fillStyle='#e8dcc4';
  for(const bx of[-58,58])ellipse(c,cx+bx*s,cy-104*s,6*s,6*s,'#e8dcc4');
}
function cavePath(w,h){
  return [[w*.5,-60],[w*.45,h*.26],[w*.55,h*.52],[w*.46,h*.78],[w*.5,h+60]];
}
function paintCaveGround(c,w,h,seed){
  const keep=R;R=mulberry(seed+2101);
  const grad=c.createLinearGradient(0,0,w,h);
  grad.addColorStop(0,'#55555e');grad.addColorStop(.55,'#4c4c56');grad.addColorStop(1,'#42424c');
  c.fillStyle=grad;c.fillRect(0,0,w,h);
  for(let i=0;i<150;i++){
    c.globalAlpha=rr(.1,.28);
    blob(c,rr(0,w),rr(0,h),rr(70,260),rr(36,120),.2,rr(0,6.28));
    c.fillStyle=pick(['#62626c','#3e3e48','#585864']);c.fill();
  }
  c.globalAlpha=1;
  c.strokeStyle='rgba(34,34,42,.55)';c.lineCap='round';
  for(let i=0;i<34;i++){
    let x=rr(0,w),y=rr(0,h);
    c.lineWidth=rr(3,7);c.beginPath();c.moveTo(x,y);
    for(let j=0;j<4;j++){x+=rr(-90,90);y+=rr(-50,50);c.lineTo(x,y);}
    c.stroke();
  }
  paintRoad(c,[cavePath(w,h)],Math.max(56,Math.min(128,w*.05)),seed+2113,'stone');
  for(let i=0;i<420;i++){
    c.globalAlpha=rr(.16,.45);
    ellipse(c,rr(0,w),rr(0,h),rr(2,6),rr(1.5,4),pick(['#767680','#34343e','#8a8a94']));
  }
  c.globalAlpha=1;R=keep;
}
function generateCaveObjects(seedValue,w,h){
  w=w||WORLD.w;h=h||WORLD.h;
  const keep=R;R=mulberry(seedValue+2201);
  const k=w/2600,path=samplePath(cavePath(w,h)),out=[];
  const nearPath=(x,y,d)=>path.some(p=>dist2(x,y,p[0],p[1])<d*d);
  const clearOf=(x,y,d)=>out.every(o=>dist2(x,y,o.x,o.y)>(d+(o.r||0))**2);
  const nearEnds=(x,y)=>dist2(x,y,w*.5,170)<(210*k)**2||dist2(x,y,w*.5,h-130)<(210*k)**2;
  const add=(type,x,y,s,r)=>out.push({type,x,y,s,r,seed:Math.floor(rr(1,999999))});
  add('chest',w*.72,h*.3,1.05*k,62*k);
  add('chest',w*.26,h*.68,.95*k,56*k);
  const scatter=(type,n,sMin,sMax,r,pathDist)=>{
    for(let i=0;i<n;i++){
      const x=rr(80,w-80),y=rr(110,h-60);
      if(nearPath(x,y,pathDist*k)||nearEnds(x,y)||!clearOf(x,y,76*k))continue;
      add(type,x,y,rr(sMin,sMax),r*k);
    }
  };
  scatter('stalagmite',34,.8*k,1.35*k,52,175);
  scatter('crystal',22,.8*k,1.3*k,42,165);
  scatter('rock',22,38*k,82*k,40,145);
  scatter('mushrooms',18,.9*k,1.4*k,0,130);
  for(const [fx,fy] of [[.42,.2],[.58,.36],[.42,.52],[.58,.68],[.42,.84]]){
    out.push({type:'torch',x:fx*w,y:fy*h,s:1.05*k,r:20*k,seed:Math.floor(rr(1,999999))});
  }
  R=keep;
  return out;
}
function validateCave(data){
  const objects=data.objects,w=data.w||WORLD.w,h=data.h||WORLD.h;
  const spawn=data.spawn||[w*.5,170];
  const path=samplePath(cavePath(w,h));
  const onPath=objects.filter(o=>['stalagmite','crystal','rock','chest'].includes(o.type)
    &&path.some(p=>dist2(o.x,o.y,p[0],p[1])<125*125));
  const spawnBlocked=objects.filter(o=>o.r&&dist2(spawn[0],spawn[1],o.x,o.y)<(o.r+110)**2);
  const outOfBounds=objects.filter(o=>o.x<30||o.x>w-30||o.y<50||o.y>h-30);
  return [
    {name:'Objects off path',ok:onPath.length===0,value:onPath.length+' on path'},
    {name:'Spawn clear',ok:spawnBlocked.length===0,value:spawnBlocked.length+' blocking'},
    {name:'Objects in bounds',ok:outOfBounds.length===0,value:outOfBounds.length+' outside'},
  ];
}
DRAW.crystal=drawCrystal;DRAW.stalagmite=drawStalagmite;DRAW.torch=drawTorch;DRAW.chest=drawChest;

/* Volcano biome recipes. */
function drawDeadTree(c,o){
  const s=o.s||1,keep=R;R=mulberry(o.seed||Math.floor(o.x*11+o.y*13));
  shadow(c,o.x+12*s,o.y+5*s,70*s,17*s,.36);
  c.strokeStyle='#3e3630';c.lineCap='round';
  c.lineWidth=26*s;
  c.beginPath();c.moveTo(o.x,o.y);c.quadraticCurveTo(o.x-8*s,o.y-105*s,o.x+6*s,o.y-198*s);c.stroke();
  for(const side of[-1,1]){
    c.lineWidth=14*s;
    c.beginPath();c.moveTo(o.x,o.y-138*s);
    c.quadraticCurveTo(o.x+side*66*s,o.y-176*s,o.x+side*104*s,o.y-158*s);c.stroke();
    c.lineWidth=9*s;
    c.beginPath();c.moveTo(o.x+side*58*s,o.y-170*s);
    c.quadraticCurveTo(o.x+side*82*s,o.y-212*s,o.x+side*118*s,o.y-216*s);c.stroke();
    c.beginPath();c.moveTo(o.x+side*86*s,o.y-166*s);
    c.quadraticCurveTo(o.x+side*112*s,o.y-190*s,o.x+side*140*s,o.y-186*s);c.stroke();
  }
  c.lineWidth=10*s;
  c.beginPath();c.moveTo(o.x+6*s,o.y-198*s);c.lineTo(o.x+22*s,o.y-248*s);c.stroke();
  R=keep;
}
function drawBasalt(c,o){
  const s=o.s||1,keep=R;R=mulberry(o.seed||Math.floor(o.x*23+o.y*7));
  shadow(c,o.x+12*s,o.y+6*s,84*s,19*s,.38);
  for(let i=0;i<5;i++){
    const x=o.x+(i-2)*38*s,h=rr(96,205)*s,wdt=rr(30,44)*s;
    c.fillStyle=pick(['#4a4442','#564e4a','#3e3836']);
    c.beginPath();
    c.moveTo(x-wdt/2,o.y);c.lineTo(x-wdt/2,o.y-h+18*s);c.lineTo(x,o.y-h);
    c.lineTo(x+wdt/2,o.y-h+14*s);c.lineTo(x+wdt/2,o.y);
    c.closePath();c.fill();
    c.fillStyle='rgba(232,220,200,.16)';
    c.beginPath();
    c.moveTo(x,o.y-h);c.lineTo(x+wdt/2,o.y-h+14*s);c.lineTo(x+wdt/2,o.y);c.lineTo(x+wdt*.12,o.y);
    c.closePath();c.fill();
  }
  R=keep;
}
function volcanoPath(w,h){
  return [[w*.5,-60],[w*.47,h*.26],[w*.53,h*.52],[w*.48,h*.78],[w*.5,h+60]];
}
function lavaRiver(w,h){
  return [[-60,h*.68],[w*.22,h*.6],[w*.48,h*.68],[w*.74,h*.58],[w+60,h*.66]];
}
function paintVolcanoGround(c,w,h,seed){
  const keep=R;R=mulberry(seed+2301);
  const grad=c.createLinearGradient(0,0,w,h);
  grad.addColorStop(0,'#5c524e');grad.addColorStop(.55,'#524844');grad.addColorStop(1,'#463e3a');
  c.fillStyle=grad;c.fillRect(0,0,w,h);
  for(let i=0;i<140;i++){
    c.globalAlpha=rr(.1,.28);
    blob(c,rr(0,w),rr(0,h),rr(70,260),rr(36,120),.2,rr(0,6.28));
    c.fillStyle=pick(['#6a5e58','#3e3634','#5e524c']);c.fill();
  }
  c.globalAlpha=1;
  const pts=lavaRiver(w,h);
  c.lineCap='round';c.lineJoin='round';
  for(const [lw,col,al] of [[150,'#3a2e2a',.85],[118,'#8a3e2a',.95],[88,'#c45a34',.97],[52,'#e08a4a',.9]]){
    c.globalAlpha=al;c.strokeStyle=col;c.lineWidth=lw*Math.max(.5,w/2600);
    smoothLine(c,pts);c.stroke();
  }
  c.globalAlpha=1;
  paintRoad(c,[volcanoPath(w,h)],Math.max(56,Math.min(128,w*.05)),seed+2313,'stone');
  for(let i=0;i<420;i++){
    c.globalAlpha=rr(.16,.45);
    ellipse(c,rr(0,w),rr(0,h),rr(2,6),rr(1.5,4),pick(['#8a7a72','#322c2a','#a89a92']));
  }
  c.globalAlpha=1;R=keep;
}
function drawLava(c,w,h,t){
  const pts=samplePath(lavaRiver(w,h));
  c.lineCap='round';
  for(let i=0;i<pts.length;i+=3){
    const q=pts[i];
    const pulse=.5+.5*Math.sin(t*2.2+i*.7);
    c.globalAlpha=.16+.3*pulse;
    ellipse(c,q[0],q[1]+Math.sin(i*1.7)*16,44,15,'#f4b47a');
  }
  c.globalAlpha=1;
}
function generateVolcanoObjects(seedValue,w,h){
  w=w||WORLD.w;h=h||WORLD.h;
  const keep=R;R=mulberry(seedValue+2401);
  const k=w/2600,path=samplePath(volcanoPath(w,h)),lava=samplePath(lavaRiver(w,h)),out=[];
  const nearPath=(x,y,d)=>path.some(p=>dist2(x,y,p[0],p[1])<d*d);
  const nearLava=(x,y,d)=>lava.some(p=>dist2(x,y,p[0],p[1])<d*d);
  const clearOf=(x,y,d)=>out.every(o=>dist2(x,y,o.x,o.y)>(d+(o.r||0))**2);
  const nearEnds=(x,y)=>dist2(x,y,w*.5,170)<(210*k)**2||dist2(x,y,w*.5,h-130)<(210*k)**2;
  const add=(type,x,y,s,r)=>out.push({type,x,y,s,r,seed:Math.floor(rr(1,999999))});
  const scatter=(type,n,sMin,sMax,r,pathDist)=>{
    for(let i=0;i<n;i++){
      const x=rr(80,w-80),y=rr(110,h-60);
      if(nearPath(x,y,pathDist*k)||nearLava(x,y,190*k)||nearEnds(x,y)||!clearOf(x,y,78*k))continue;
      add(type,x,y,rr(sMin,sMax),r*k);
    }
  };
  scatter('basalt',30,.8*k,1.3*k,58,180);
  scatter('deadtree',24,.85*k,1.25*k,26,165);
  scatter('rock',24,38*k,82*k,40,145);
  scatter('bones',8,.85*k,1.25*k,44,150);
  scatter('crystal',10,.7*k,1.05*k,40,160);
  R=keep;
  return out;
}
function validateVolcano(data){
  const objects=data.objects,w=data.w||WORLD.w,h=data.h||WORLD.h;
  const spawn=data.spawn||[w*.5,170];
  const path=samplePath(volcanoPath(w,h)),lava=samplePath(lavaRiver(w,h));
  const onPath=objects.filter(o=>path.some(p=>dist2(o.x,o.y,p[0],p[1])<120*120));
  const inLava=objects.filter(o=>lava.some(p=>dist2(o.x,o.y,p[0],p[1])<105*105));
  const spawnBlocked=objects.filter(o=>o.r&&dist2(spawn[0],spawn[1],o.x,o.y)<(o.r+110)**2);
  const outOfBounds=objects.filter(o=>o.x<30||o.x>w-30||o.y<50||o.y>h-30);
  return [
    {name:'Objects off path',ok:onPath.length===0,value:onPath.length+' on path'},
    {name:'Objects out of lava',ok:inLava.length===0,value:inLava.length+' in lava'},
    {name:'Spawn clear',ok:spawnBlocked.length===0,value:spawnBlocked.length+' blocking'},
    {name:'Objects in bounds',ok:outOfBounds.length===0,value:outOfBounds.length+' outside'},
  ];
}
DRAW.deadtree=drawDeadTree;DRAW.basalt=drawBasalt;

/* Rich props: structures, farm, and ambient objects. */
function drawWaterfall(c,o){
  const s=o.s||1,cx=o.x,cy=o.y,keep=R;R=mulberry(o.seed||Math.floor(o.x*17+o.y*7));
  shadow(c,cx+14*s,cy+10*s,164*s,34*s,.3);
  const rock=[[-168,0],[-148,-86],[-158,-178],[-118,-262],[-58,-306],[18,-318],[84,-300],[132,-238],[146,-150],[132,-70],[164,0]];
  c.fillStyle='#767680';
  c.beginPath();
  rock.forEach(([dx,dy],i)=>i?c.lineTo(cx+dx*s,cy+dy*s):c.moveTo(cx+dx*s,cy+dy*s));
  c.closePath();c.fill();
  c.fillStyle='#62626c';
  c.beginPath();
  c.moveTo(cx+18*s,cy-318*s);c.lineTo(cx+84*s,cy-300*s);c.lineTo(cx+132*s,cy-238*s);
  c.lineTo(cx+146*s,cy-150*s);c.lineTo(cx+132*s,cy-70*s);c.lineTo(cx+164*s,cy);c.lineTo(cx+58*s,cy);
  c.closePath();c.fill();
  c.strokeStyle='rgba(70,70,78,.5)';c.lineWidth=6*s;c.lineCap='round';
  for(let i=0;i<5;i++){
    const yy=cy-(52+i*54)*s;
    c.beginPath();c.moveTo(cx-138*s,yy);
    c.quadraticCurveTo(cx-70*s,yy+rr(-10,12)*s,cx-46*s,yy+rr(-6,8)*s);
    c.moveTo(cx+52*s,yy+rr(-8,8)*s);
    c.quadraticCurveTo(cx+96*s,yy+rr(-10,10)*s,cx+136*s,yy+rr(-6,8)*s);
    c.stroke();
  }
  for(let i=0;i<12;i++){
    ellipse(c,cx+rr(-118,118)*s,cy-306*s+rr(-8,16)*s,rr(18,38)*s,11*s,i%2?'#6d845c':'#7e9468');
  }
  ellipse(c,cx,cy-316*s,86*s,24*s,PAL.waterD);
  ellipse(c,cx,cy-320*s,74*s,19*s,PAL.water);
  c.strokeStyle='rgba(235,244,240,.7)';c.lineWidth=4*s;c.lineCap='round';
  c.beginPath();c.arc(cx,cy-320*s,42*s,3.5,5.9);c.stroke();
  const wg=c.createLinearGradient(0,cy-310*s,0,cy);
  wg.addColorStop(0,'#d8e8ea');wg.addColorStop(1,PAL.water);
  c.fillStyle=wg;
  c.beginPath();
  c.moveTo(cx-52*s,cy-312*s);
  c.quadraticCurveTo(cx-62*s,cy-160*s,cx-72*s,cy-6*s);
  c.lineTo(cx+72*s,cy-6*s);
  c.quadraticCurveTo(cx+60*s,cy-160*s,cx+50*s,cy-312*s);
  c.quadraticCurveTo(cx,cy-296*s,cx-52*s,cy-312*s);
  c.closePath();c.fill();
  c.strokeStyle='rgba(244,248,246,.88)';c.lineCap='round';
  for(let i=0;i<6;i++){
    const x=cx+(-42+i*17)*s;
    c.lineWidth=6*s;c.globalAlpha=.5+.32*Math.sin(time*6+i*1.7);
    c.beginPath();c.moveTo(x,cy-300*s);
    c.quadraticCurveTo(x+Math.sin(time*4+i)*7*s,cy-160*s,x+rr(-4,4)*s,cy-16*s);
    c.stroke();
  }
  c.globalAlpha=1;
  for(let i=0;i<3;i++){
    const t=(time*.55+i/3)%1;
    c.globalAlpha=.5*(1-t);c.strokeStyle='#ebf4f0';c.lineWidth=4*s;
    c.beginPath();c.ellipse(cx,cy+4*s,(34+t*104)*s,(10+t*26)*s,0,0,6.29);c.stroke();
  }
  c.globalAlpha=1;
  for(let i=0;i<9;i++){
    const a=i/9*6.28+time*.8;
    c.globalAlpha=.34;
    ellipse(c,cx+Math.cos(a)*74*s,cy-14*s+Math.sin(a)*12*s,14*s,9*s,'#f4f8f6');
  }
  c.globalAlpha=1;
  R=keep;
}
function drawWindmill(c,o){
  const s=o.s||1,cx=o.x,cy=o.y;
  shadow(c,cx+30*s,cy+14*s,220*s,44*s,.3);
  c.fillStyle='#e0d2b4';
  c.beginPath();
  c.moveTo(cx-128*s,cy);c.lineTo(cx-82*s,cy-390*s);c.lineTo(cx+82*s,cy-390*s);c.lineTo(cx+128*s,cy);
  c.closePath();c.fill();
  c.fillStyle='rgba(150,124,88,.35)';
  c.beginPath();
  c.moveTo(cx+20*s,cy);c.lineTo(cx+44*s,cy-390*s);c.lineTo(cx+82*s,cy-390*s);c.lineTo(cx+128*s,cy);
  c.closePath();c.fill();
  c.fillStyle='#8a5f4e';
  c.beginPath();
  c.moveTo(cx-104*s,cy-382*s);c.lineTo(cx,cy-492*s);c.lineTo(cx+104*s,cy-382*s);
  c.closePath();c.fill();
  c.fillStyle=PAL.woodD;c.beginPath();c.roundRect(cx-38*s,cy-132*s,76*s,132*s,34*s);c.fill();
  c.fillStyle=PAL.wood;c.beginPath();c.roundRect(cx-29*s,cy-123*s,58*s,123*s,27*s);c.fill();
  for(const wy of[cy-300*s,cy-208*s]){
    c.fillStyle=PAL.woodD;c.beginPath();c.roundRect(cx-31*s,wy-36*s,62*s,72*s,11*s);c.fill();
    c.fillStyle='#c8d8d4';c.beginPath();c.roundRect(cx-23*s,wy-28*s,46*s,56*s,8*s);c.fill();
  }
  const hx=cx,hy=cy-408*s,ang=time*.55+((o.seed||5)%40);
  c.save();c.translate(hx,hy);c.rotate(ang);
  for(let i=0;i<4;i++){
    c.rotate(Math.PI/2);
    c.strokeStyle=PAL.woodD;c.lineWidth=13*s;c.lineCap='round';
    c.beginPath();c.moveTo(0,0);c.lineTo(0,-228*s);c.stroke();
    c.fillStyle='rgba(236,224,200,.92)';
    c.beginPath();c.roundRect(8*s,-224*s,58*s,168*s,10*s);c.fill();
    c.strokeStyle='rgba(150,124,88,.65)';c.lineWidth=5*s;
    for(let j=1;j<4;j++){
      c.beginPath();c.moveTo(8*s,(-224+j*42)*s);c.lineTo(66*s,(-224+j*42)*s);c.stroke();
    }
  }
  c.restore();
  ellipse(c,hx,hy,24*s,24*s,PAL.woodD);
  ellipse(c,hx,hy,12*s,12*s,'#d6b26e');
}
function drawLighthouse(c,o){
  const s=o.s||1,cx=o.x,cy=o.y;
  shadow(c,cx+26*s,cy+12*s,170*s,40*s,.3);
  c.fillStyle='#767680';
  c.beginPath();
  c.moveTo(cx-150*s,cy);c.lineTo(cx-96*s,cy-70*s);c.lineTo(cx+104*s,cy-70*s);c.lineTo(cx+156*s,cy);
  c.closePath();c.fill();
  for(let i=0;i<5;i++){
    const y0=cy-70*s-i*82*s,y1=y0-82*s;
    const w0=(96-i*9)*s,w1=(87-i*9)*s;
    c.fillStyle=i%2?PAL.accent:'#ece0c8';
    c.beginPath();
    c.moveTo(cx-w0,y0);c.lineTo(cx-w1,y1);c.lineTo(cx+w1,y1);c.lineTo(cx+w0,y0);
    c.closePath();c.fill();
  }
  c.fillStyle=PAL.woodD;c.beginPath();c.roundRect(cx-34*s,cy-196*s,68*s,126*s,30*s);c.fill();
  const ly=cy-520*s;
  c.fillStyle='#4c4c54';c.beginPath();c.roundRect(cx-62*s,ly-58*s,124*s,66*s,12*s);c.fill();
  const fl=.86+.14*Math.sin(time*2.4);
  const glow=c.createRadialGradient(cx,ly-24*s,6,cx,ly-24*s,210*s*fl);
  glow.addColorStop(0,'rgba(246,224,168,.62)');glow.addColorStop(1,'rgba(246,224,168,0)');
  c.fillStyle=glow;c.beginPath();c.arc(cx,ly-24*s,210*s*fl,0,6.29);c.fill();
  ellipse(c,cx,ly-24*s,34*s,34*s,'#f6e0a8');
  ellipse(c,cx,ly-24*s,17*s,17*s,'#fbe8c0');
  c.fillStyle=PAL.accent;
  c.beginPath();
  c.moveTo(cx-76*s,ly-54*s);c.lineTo(cx,ly-132*s);c.lineTo(cx+76*s,ly-54*s);
  c.closePath();c.fill();
}
function drawWell(c,o){
  const s=o.s||1,cx=o.x,cy=o.y;
  shadow(c,cx+14*s,cy+10*s,118*s,28*s,.3);
  ellipse(c,cx,cy,104*s,46*s,PAL.stone);
  ellipse(c,cx,cy-16*s,104*s,46*s,PAL.stoneL);
  ellipse(c,cx,cy-18*s,80*s,33*s,'#34343e');
  ellipse(c,cx,cy-20*s,68*s,26*s,PAL.waterD);
  c.strokeStyle='rgba(210,232,234,.65)';c.lineWidth=4*s;c.lineCap='round';
  c.beginPath();c.arc(cx,cy-20*s,34*s,3.5,5.8);c.stroke();
  c.strokeStyle=PAL.woodD;c.lineWidth=15*s;
  for(const px of[-92,92]){
    c.beginPath();c.moveTo(cx+px*s,cy-8*s);c.lineTo(cx+px*s,cy-196*s);c.stroke();
  }
  c.beginPath();c.moveTo(cx-104*s,cy-184*s);c.lineTo(cx+104*s,cy-184*s);c.stroke();
  c.fillStyle='#9a6a56';
  c.beginPath();
  c.moveTo(cx-132*s,cy-190*s);c.lineTo(cx,cy-282*s);c.lineTo(cx+132*s,cy-190*s);
  c.lineTo(cx+96*s,cy-190*s);c.lineTo(cx,cy-244*s);c.lineTo(cx-96*s,cy-190*s);
  c.closePath();c.fill();
  c.strokeStyle='rgba(98,72,54,.85)';c.lineWidth=5*s;
  c.beginPath();c.moveTo(cx,cy-184*s);c.lineTo(cx,cy-104*s);c.stroke();
  c.fillStyle=PAL.wood;
  c.beginPath();c.roundRect(cx-27*s,cy-108*s,54*s,48*s,8*s);c.fill();
  c.strokeStyle=PAL.woodD;c.lineWidth=6*s;
  c.beginPath();c.arc(cx,cy-108*s,27*s,3.14,6.29);c.stroke();
}
function drawCampfire(c,o){
  const s=o.s||1,cx=o.x,cy=o.y;
  const fl=.88+Math.sin(time*7+((o.seed||9)%47))*.14;
  const glow=c.createRadialGradient(cx,cy-42*s,6,cx,cy-42*s,190*s*fl);
  glow.addColorStop(0,'rgba(246,196,120,.48)');glow.addColorStop(1,'rgba(246,196,120,0)');
  c.fillStyle=glow;c.beginPath();c.arc(cx,cy-42*s,190*s*fl,0,6.29);c.fill();
  shadow(c,cx+8*s,cy+8*s,92*s,20*s,.3);
  for(let i=0;i<9;i++){
    const a=i/9*6.28;
    ellipse(c,cx+Math.cos(a)*76*s,cy+Math.sin(a)*28*s,20*s,15*s,PAL.stone);
  }
  c.strokeStyle=PAL.trunkD;c.lineCap='round';c.lineWidth=17*s;
  for(const a of[-.5,.15,.75]){
    c.beginPath();
    c.moveTo(cx-Math.cos(a)*62*s,cy+Math.sin(a)*20*s);
    c.lineTo(cx+Math.cos(a)*62*s,cy-Math.sin(a)*20*s);
    c.stroke();
  }
  ellipse(c,cx,cy-52*s,38*s,58*s*fl,'#d68a4a');
  ellipse(c,cx-8*s,cy-62*s,24*s,44*s*fl,'#f4c47a');
  ellipse(c,cx+4*s,cy-70*s,12*s,28*s*fl,'#fbe8c0');
  for(let i=0;i<6;i++){
    const t=(time*.45+i/6)%1;
    c.globalAlpha=.5*(1-t);
    ellipse(c,cx+Math.sin(i*2.4+t*5)*24*s,cy-110*s-t*110*s,(7+t*16)*s,(7+t*16)*.75*s,'#c8c4bc');
  }
  c.globalAlpha=1;
}
function drawScarecrow(c,o){
  const s=o.s||1,cx=o.x,cy=o.y;
  shadow(c,cx+10*s,cy+6*s,64*s,15*s,.28);
  c.strokeStyle=PAL.woodD;c.lineCap='round';c.lineWidth=13*s;
  c.beginPath();c.moveTo(cx,cy);c.lineTo(cx,cy-190*s);c.stroke();
  c.beginPath();c.moveTo(cx-104*s,cy-148*s);c.lineTo(cx+104*s,cy-148*s);c.stroke();
  c.fillStyle='#7e8a5a';
  c.beginPath();
  c.moveTo(cx-52*s,cy-72*s);c.lineTo(cx-40*s,cy-176*s);c.lineTo(cx+40*s,cy-176*s);c.lineTo(cx+52*s,cy-72*s);
  c.closePath();c.fill();
  c.fillStyle='#d6b26e';
  for(const hx of[-108,108,-34,34]){
    for(let i=0;i<5;i++){
      c.strokeStyle='#d6b26e';c.lineWidth=6*s;
      c.beginPath();c.moveTo(cx+hx*s,cy-(hx<0?-148:-148)*0-148*s*(Math.abs(hx)>60?1:.5));
      c.lineTo(cx+(hx+(i-2)*9)*s,cy-(Math.abs(hx)>60?104:52)*s);
      c.stroke();
    }
  }
  ellipse(c,cx,cy-208*s,38*s,36*s,'#e0cdb2');
  ellipse(c,cx-13*s,cy-214*s,5*s,6*s,'#4a3f30');
  ellipse(c,cx+13*s,cy-214*s,5*s,6*s,'#4a3f30');
  c.strokeStyle='#4a3f30';c.lineWidth=5*s;
  c.beginPath();c.arc(cx,cy-202*s,15*s,.3,2.8);c.stroke();
  c.fillStyle='#c9a86a';
  ellipse(c,cx,cy-238*s,66*s,17*s,'#c9a86a');
  c.beginPath();c.roundRect(cx-38*s,cy-282*s,76*s,48*s,14*s);c.fill();
  c.fillStyle=PAL.accent;c.fillRect(cx-38*s,cy-246*s,76*s,13*s);
}
function drawHayBale(c,o){
  const s=o.s||1,cx=o.x,cy=o.y;
  shadow(c,cx+12*s,cy+8*s,88*s,22*s,.28);
  ellipse(c,cx,cy-52*s,86*s,58*s,'#d6b26e');
  ellipse(c,cx-26*s,cy-52*s,52*s,50*s,'#e0c284');
  c.strokeStyle='rgba(168,132,74,.75)';c.lineWidth=6*s;c.lineCap='round';
  for(const rad of[18,34,50]){
    c.beginPath();c.ellipse(cx-26*s,cy-52*s,rad*s,rad*.92*s,0,.4,5.6);c.stroke();
  }
  for(let i=0;i<14;i++){
    const x=cx+rr(-70,76)*s;
    c.globalAlpha=.5;
    c.beginPath();c.moveTo(x,cy-rr(18,96)*s);c.lineTo(x+rr(-18,18)*s,cy-rr(4,44)*s);c.stroke();
  }
  c.globalAlpha=1;
}
function drawBeehive(c,o){
  const s=o.s||1,cx=o.x,cy=o.y;
  shadow(c,cx+10*s,cy+6*s,62*s,15*s,.28);
  c.strokeStyle=PAL.woodD;c.lineWidth=13*s;c.lineCap='round';
  c.beginPath();c.moveTo(cx,cy);c.lineTo(cx,cy-62*s);c.stroke();
  for(let i=0;i<5;i++){
    const w=(58-Math.abs(i-1.6)*11)*s;
    ellipse(c,cx,cy-(72+i*30)*s,w,24*s,i%2?'#d6a84e':'#e0bc6a');
  }
  ellipse(c,cx,cy-104*s,17*s,13*s,'#624836');
  for(let i=0;i<5;i++){
    const a=time*2.2+i*1.26;
    const x=cx+Math.cos(a)*86*s,y=cy-128*s+Math.sin(a*1.7)*34*s;
    ellipse(c,x,y,9*s,7*s,'#e8c85a');
    c.globalAlpha=.55;ellipse(c,x-4*s,y-9*s,9*s,5*s,'#f4f8f6');c.globalAlpha=1;
  }
}
function drawTorii(c,o){
  const s=o.s||1,cx=o.x,cy=o.y;
  shadow(c,cx+18*s,cy+10*s,190*s,34*s,.3);
  c.fillStyle=PAL.accent;
  for(const px of[-128,128]){
    c.beginPath();c.roundRect(cx+(px-24)*s,cy-300*s,48*s,300*s,14*s);c.fill();
    ellipse(c,cx+px*s,cy-2*s,42*s,14*s,PAL.stone);
  }
  c.fillStyle=PAL.accent;
  c.beginPath();c.roundRect(cx-196*s,cy-356*s,392*s,42*s,18*s);c.fill();
  c.beginPath();c.roundRect(cx-164*s,cy-272*s,328*s,34*s,14*s);c.fill();
  c.beginPath();c.roundRect(cx-17*s,cy-356*s,34*s,118*s,10*s);c.fill();
  c.fillStyle='rgba(255,244,220,.2)';
  c.beginPath();c.roundRect(cx-196*s,cy-356*s,392*s,14*s,7*s);c.fill();
}
function drawStatue(c,o){
  const s=o.s||1,cx=o.x,cy=o.y;
  shadow(c,cx+16*s,cy+10*s,104*s,26*s,.32);
  c.fillStyle=PAL.stone;
  c.beginPath();c.roundRect(cx-82*s,cy-58*s,164*s,58*s,10*s);c.fill();
  c.fillStyle=PAL.stoneL;
  c.beginPath();c.roundRect(cx-64*s,cy-92*s,128*s,40*s,9*s);c.fill();
  c.fillStyle='#9a9a90';
  c.beginPath();
  c.moveTo(cx-46*s,cy-88*s);c.lineTo(cx-30*s,cy-238*s);c.lineTo(cx+30*s,cy-238*s);c.lineTo(cx+46*s,cy-88*s);
  c.closePath();c.fill();
  c.strokeStyle='rgba(110,110,102,.8)';c.lineWidth=7*s;c.lineCap='round';
  c.beginPath();c.moveTo(cx-18*s,cy-226*s);c.lineTo(cx-26*s,cy-104*s);c.stroke();
  c.beginPath();c.moveTo(cx+20*s,cy-226*s);c.lineTo(cx+28*s,cy-104*s);c.stroke();
  ellipse(c,cx,cy-272*s,32*s,36*s,'#a4a498');
  c.fillStyle='#8d8d84';
  c.beginPath();c.arc(cx,cy-284*s,36*s,3.3,6.1);c.closePath();c.fill();
  c.strokeStyle='#9a9a90';c.lineWidth=17*s;
  c.beginPath();c.moveTo(cx+30*s,cy-218*s);c.quadraticCurveTo(cx+78*s,cy-190*s,cx+86*s,cy-138*s);c.stroke();
  ellipse(c,cx+88*s,cy-126*s,15*s,18*s,'#a8b878');
  for(let i=0;i<7;i++)ellipse(c,cx+rr(-70,70)*s,cy-rr(6,84)*s,rr(9,18)*s,rr(6,11)*s,'rgba(126,148,104,.65)');
}
function drawBench(c,o){
  const s=o.s||1,cx=o.x,cy=o.y;
  shadow(c,cx+12*s,cy+8*s,118*s,22*s,.28);
  c.fillStyle=PAL.woodD;
  for(const px of[-86,86])c.fillRect(cx+(px-10)*s,cy-58*s,20*s,58*s);
  c.fillStyle=PAL.wood;
  for(let i=0;i<3;i++){
    c.beginPath();c.roundRect(cx-118*s,cy-(74+i*24)*s,236*s,17*s,8*s);c.fill();
  }
  c.fillStyle=PAL.woodD;
  for(const px of[-96,96])c.fillRect(cx+(px-9)*s,cy-148*s,18*s,84*s);
  c.fillStyle=PAL.wood;
  for(let i=0;i<2;i++){
    c.beginPath();c.roundRect(cx-118*s,cy-(164+i*34)*s,236*s,20*s,9*s);c.fill();
  }
}
function drawMailbox(c,o){
  const s=o.s||1,cx=o.x,cy=o.y;
  shadow(c,cx+8*s,cy+5*s,48*s,13*s,.28);
  c.strokeStyle=PAL.woodD;c.lineWidth=15*s;c.lineCap='round';
  c.beginPath();c.moveTo(cx,cy);c.lineTo(cx,cy-104*s);c.stroke();
  c.fillStyle='#6a7e8a';
  c.beginPath();c.roundRect(cx-52*s,cy-178*s,104*s,82*s,34*s);c.fill();
  c.fillStyle='#7e94a2';
  c.beginPath();c.roundRect(cx-52*s,cy-178*s,104*s,30*s,15*s);c.fill();
  ellipse(c,cx+34*s,cy-136*s,8*s,8*s,'#d6b26e');
  c.strokeStyle=PAL.accent;c.lineWidth=9*s;
  c.beginPath();c.moveTo(cx+48*s,cy-150*s);c.lineTo(cx+48*s,cy-206*s);c.stroke();
  c.fillStyle=PAL.accent;
  c.beginPath();c.roundRect(cx+48*s,cy-214*s,42*s,24*s,6*s);c.fill();
  c.fillStyle='#f7efdd';
  c.beginPath();c.roundRect(cx-34*s,cy-126*s,48*s,30*s,5*s);c.fill();
}
function drawFruitTree(c,o){
  const keep=R;R=mulberry(o.seed||Math.floor(o.x*13+o.y*17));
  const blobs=o.blobs||canopyBlobs(o.s);
  drawTree(c,{...o,blobs});
  const cols=pick([['#c45a5a','#e08a7a'],['#e09a4a','#f4bc7a'],['#a8567e','#c47aa0']]);
  for(let i=0;i<16;i++){
    const x=o.x+rr(-o.s*1.05,o.s*1.05),y=o.y-o.s*1.55+rr(-o.s*.72,o.s*.72);
    ellipse(c,x,y,11,10,cols[0]);
    ellipse(c,x-4,y-4,4,3,cols[1]);
  }
  R=keep;
}
function drawCropPlot(c,o){
  const s=o.s||1,cx=o.x,cy=o.y,stage=o.stage||0;
  shadow(c,cx+10*s,cy+8*s,150*s,34*s,.24);
  c.fillStyle='#7a5c44';
  c.beginPath();c.roundRect(cx-152*s,cy-92*s,304*s,184*s,18*s);c.fill();
  c.fillStyle='#8a6a4e';
  c.beginPath();c.roundRect(cx-140*s,cy-80*s,280*s,160*s,14*s);c.fill();
  c.strokeStyle='rgba(98,72,54,.75)';c.lineWidth=9*s;c.lineCap='round';
  for(let i=0;i<4;i++){
    c.beginPath();c.moveTo(cx-126*s,cy+(-54+i*36)*s);c.lineTo(cx+126*s,cy+(-54+i*36)*s);c.stroke();
  }
  const keep=R;R=mulberry(o.seed||Math.floor(o.x*7+o.y*11));
  for(let row=0;row<4;row++)for(let col=0;col<6;col++){
    const x=cx+(-104+col*42+rr(-5,5))*s,y=cy+(-54+row*36)*s;
    if(stage===0){
      ellipse(c,x,y,6*s,4*s,'#e8dcc4');
    }else if(stage===1){
      c.strokeStyle='#7e9468';c.lineWidth=6*s;
      c.beginPath();c.moveTo(x,y);c.lineTo(x,y-24*s);c.stroke();
      ellipse(c,x-11*s,y-26*s,13*s,8*s,'#93a86e');
      ellipse(c,x+11*s,y-30*s,13*s,8*s,'#a2b57c');
    }else{
      c.strokeStyle='#6d845c';c.lineWidth=7*s;
      c.beginPath();c.moveTo(x,y);c.lineTo(x,y-52*s);c.stroke();
      ellipse(c,x-15*s,y-42*s,18*s,11*s,'#7e9468');
      ellipse(c,x+15*s,y-52*s,18*s,11*s,'#93a86e');
      if(stage>=3)ellipse(c,x,y-66*s,13*s,12*s,pick(['#c45a5a','#e09a4a','#d6b26e']));
    }
  }
  R=keep;
}
DRAW.waterfall=drawWaterfall;DRAW.windmill=drawWindmill;DRAW.lighthouse=drawLighthouse;
DRAW.well=drawWell;DRAW.campfire=drawCampfire;DRAW.scarecrow=drawScarecrow;
DRAW.haybale=drawHayBale;DRAW.beehive=drawBeehive;DRAW.torii=drawTorii;
DRAW.statue=drawStatue;DRAW.bench=drawBench;DRAW.mailbox=drawMailbox;
DRAW.fruittree=drawFruitTree;DRAW.cropplot=drawCropPlot;

/* Elevation: a raised plateau with contour terraces, so height reads
   before objects are placed. Paint before rivers and objects. */
function paintPlateau(c,x,y,rx,ry,seed){
  const keep=R;R=mulberry(seed||1);
  for(let i=4;i>=1;i--){
    const t=i/4;
    blob(c,x,y+26*t,rx*(0.72+0.3*t),ry*(0.72+0.3*t),.14,seed*.01+i);
    c.fillStyle=['#5e7350','#687d58','#72875f','#7c9168'][4-i];
    c.globalAlpha=.92;c.fill();
  }
  c.globalAlpha=1;
  blob(c,x,y,rx*.72,ry*.72,.14,seed*.01);
  const grad=c.createLinearGradient(0,y-ry*.7,0,y+ry*.7);
  grad.addColorStop(0,'#879c62');grad.addColorStop(1,'#7c9168');
  c.fillStyle=grad;c.fill();
  c.strokeStyle='rgba(76,92,64,.55)';c.lineCap='round';
  for(let i=1;i<=3;i++){
    const t=.72+.1*i;
    c.lineWidth=7;c.globalAlpha=.5;
    c.beginPath();
    c.ellipse(x,y+26*(t-.72)*3.4,rx*t,ry*t,0,.25,2.9);
    c.stroke();
  }
  c.globalAlpha=1;
  for(let i=0;i<90;i++){
    const a=rr(0,6.28),rad=Math.sqrt(R())*.68;
    c.globalAlpha=rr(.16,.4);
    ellipse(c,x+Math.cos(a)*rad*rx,y+Math.sin(a)*rad*ry,rr(3,7),rr(2,4),
      pick(['#a2b57c','#62734e','#ece0c8']));
  }
  c.globalAlpha=1;R=keep;
}

/* Weather and time-of-day overlays. Screen-space: call after the world
   is drawn, with the viewport size. Phase 0 dawn, .25 noon, .5 dusk,
   .75 midnight. */
function drawDayNight(c,w,h,phase){
  const p=((phase%1)+1)%1;
  const sun=Math.sin(p*Math.PI*2);
  let col=null,alpha=0;
  if(sun<0.25){
    const t=Math.min(1,(0.25-sun)/1.1);
    col='26,34,58';alpha=.52*t;
  }
  if(Math.abs(sun)<.38){
    const t=1-Math.abs(sun)/.38;
    c.fillStyle='rgba(232,150,90,'+(.2*t)+')';
    c.fillRect(0,0,w,h);
  }
  if(alpha>0){
    c.fillStyle='rgba('+col+','+alpha+')';
    c.fillRect(0,0,w,h);
  }
  if(sun<-0.25){
    const starAlpha=Math.min(1,(-sun-.25)/.6);
    const keep=R;R=mulberry(4242);
    for(let i=0;i<90;i++){
      const x=rr(0,w),y=rr(0,h*.62);
      c.globalAlpha=starAlpha*rr(.3,.95)*(0.7+0.3*Math.sin(time*2+i));
      ellipse(c,x,y,rr(1.2,2.6),rr(1.2,2.6),'#f4f0dc');
    }
    c.globalAlpha=starAlpha;
    ellipse(c,w*.84,h*.14,30,30,'#ece4c8');
    ellipse(c,w*.84+13,h*.14-8,25,25,'rgba(26,34,58,.92)');
    c.globalAlpha=1;R=keep;
  }
}
function drawWeather(c,w,h,t,kind){
  if(!kind||kind==='clear')return;
  const keep=R;R=mulberry(777);
  if(kind==='rain'){
    c.fillStyle='rgba(70,90,110,.16)';c.fillRect(0,0,w,h);
    c.strokeStyle='rgba(196,220,232,.72)';c.lineCap='round';
    for(let i=0;i<150;i++){
      const speed=620+((i*37)%260);
      const x=((i*173)%(w+120))-60+((t*90)%60);
      const y=((i*269+t*speed)%(h+80))-40;
      c.lineWidth=2.4;c.globalAlpha=.35+.4*((i*13)%10)/10;
      c.beginPath();c.moveTo(x,y);c.lineTo(x-9,y+30);c.stroke();
    }
    c.globalAlpha=1;
  }else if(kind==='snow'){
    c.fillStyle='rgba(220,232,238,.1)';c.fillRect(0,0,w,h);
    for(let i=0;i<130;i++){
      const speed=52+((i*29)%70);
      const x=((i*191)%(w+80))-40+Math.sin(t*1.3+i)*26;
      const y=((i*241+t*speed)%(h+60))-30;
      c.globalAlpha=.45+.5*((i*17)%10)/10;
      ellipse(c,x,y,2.4+((i*7)%4),2.4+((i*7)%4),'#ffffff');
    }
    c.globalAlpha=1;
  }else if(kind==='fog'){
    for(let i=0;i<16;i++){
      const y=((i*137)%h)+Math.sin(t*.24+i)*22;
      const x=((i*311+t*(14+(i%5)*5))%(w+520))-260;
      c.globalAlpha=.1+.09*Math.sin(t*.5+i*1.7);
      ellipse(c,x,y,260,54,'#e8ece8');
      ellipse(c,x+90,y+16,180,40,'#dde5e2');
    }
    c.globalAlpha=1;
  }else if(kind==='petals'){
    for(let i=0;i<70;i++){
      const speed=36+((i*23)%48);
      const x=((i*157+t*44)%(w+80))-40+Math.sin(t*1.8+i)*30;
      const y=((i*223+t*speed)%(h+60))-30;
      c.globalAlpha=.5+.45*((i*11)%10)/10;
      ellipse(c,x,y,6,4,i%3?'#e8b8c4':'#f4d4dc');
    }
    c.globalAlpha=1;
  }else if(kind==='fireflies'){
    for(let i=0;i<46;i++){
      const x=((i*197)%w)+Math.sin(t*.9+i*1.9)*44;
      const y=h*.24+((i*149)%(h*.68))+Math.cos(t*1.2+i)*30;
      const pulse=.35+.65*Math.max(0,Math.sin(t*2.4+i*2.1));
      c.globalAlpha=.75*pulse;
      ellipse(c,x,y,3.4,3.4,'#f4e08a');
      c.globalAlpha=.2*pulse;
      ellipse(c,x,y,11,11,'#f4e08a');
    }
    c.globalAlpha=1;
  }else if(kind==='ash'){
    c.fillStyle='rgba(90,72,64,.14)';c.fillRect(0,0,w,h);
    for(let i=0;i<110;i++){
      const speed=44+((i*31)%64);
      const x=((i*181+t*30)%(w+80))-40+Math.sin(t+i)*20;
      const y=((i*257+t*speed)%(h+60))-30;
      c.globalAlpha=.35+.45*((i*19)%10)/10;
      ellipse(c,x,y,2.6+((i*5)%4),2.6+((i*5)%4),i%4?'#c8bcb2':'#e08a4a');
    }
    c.globalAlpha=1;
  }
  R=keep;
}

/* Interior: room painter and furniture recipes. A room is painted whole
   like outdoor ground; furniture is ordinary objects on top. */
function paintRoom(c,w,h,seed){
  const keep=R;R=mulberry(seed||1);
  c.fillStyle='#4a4238';c.fillRect(0,0,w,h);
  const rx=w*.16,ry=h*.14,rw=w*.68,rh=h*.72;
  c.fillStyle='#8a6a4e';
  c.beginPath();c.roundRect(rx-26,ry-26,rw+52,rh+52,34);c.fill();
  const fg=c.createLinearGradient(0,ry,0,ry+rh);
  fg.addColorStop(0,'#b08a5e');fg.addColorStop(1,'#9a764f');
  c.fillStyle=fg;
  c.beginPath();c.roundRect(rx,ry,rw,rh,22);c.fill();
  c.strokeStyle='rgba(110,80,52,.5)';c.lineWidth=5;c.lineCap='round';
  for(let y=ry+64;y<ry+rh-20;y+=64){
    c.beginPath();c.moveTo(rx+16,y);
    c.quadraticCurveTo(rx+rw/2,y+rr(-7,7),rx+rw-16,y+rr(-5,5));c.stroke();
  }
  for(let i=0;i<130;i++){
    c.globalAlpha=rr(.08,.22);
    ellipse(c,rx+rr(24,rw-24),ry+rr(24,rh-24),rr(4,12),rr(2,5),
      pick(['#c49a68','#86643f','#d8b47e']));
  }
  c.globalAlpha=1;
  const wg=c.createLinearGradient(0,ry,0,ry+190);
  wg.addColorStop(0,'#e8dcc4');wg.addColorStop(1,'#d8c8a8');
  c.fillStyle=wg;
  c.beginPath();c.roundRect(rx,ry,rw,196,22);c.fill();
  c.fillStyle='rgba(138,106,78,.85)';
  c.fillRect(rx,ry+182,rw,14);
  for(let x=rx+90;x<rx+rw-60;x+=180){
    c.fillStyle='rgba(138,106,78,.55)';
    c.beginPath();c.roundRect(x,ry+8,13,182,6);c.fill();
  }
  for(const wx of[rx+rw*.24,rx+rw*.72]){
    c.fillStyle=PAL.woodD;
    c.beginPath();c.roundRect(wx-74,ry+38,148,128,18);c.fill();
    const sky=c.createLinearGradient(0,ry+48,0,ry+156);
    sky.addColorStop(0,'#b8d4de');sky.addColorStop(1,'#e8e4c4');
    c.fillStyle=sky;
    c.beginPath();c.roundRect(wx-62,ry+50,124,104,13);c.fill();
    ellipse(c,wx-24,ry+128,52,30,'#7e9468');
    ellipse(c,wx+34,ry+138,44,24,'#6d845c');
    c.strokeStyle=PAL.woodD;c.lineWidth=8;
    c.beginPath();c.moveTo(wx,ry+50);c.lineTo(wx,ry+154);
    c.moveTo(wx-62,ry+102);c.lineTo(wx+62,ry+102);c.stroke();
    c.fillStyle='#a8503e';
    c.beginPath();c.roundRect(wx-86,ry+30,34,142,14);c.fill();
    c.beginPath();c.roundRect(wx+52,ry+30,34,142,14);c.fill();
  }
  c.fillStyle=PAL.woodD;
  c.beginPath();c.roundRect(w/2-72,ry+rh-16,144,66,26);c.fill();
  c.fillStyle=PAL.wood;
  c.beginPath();c.roundRect(w/2-58,ry+rh-8,116,52,20);c.fill();
  ellipse(c,w/2+34,ry+rh+18,8,8,'#d6b26e');
  R=keep;
  return {x:rx,y:ry,w:rw,h:rh,doorX:w/2,doorY:ry+rh};
}
function drawRug(c,o){
  const s=o.s||1;
  ellipse(c,o.x,o.y,190*s,86*s,'#9a5a4e');
  ellipse(c,o.x,o.y,162*s,70*s,'#b06a52');
  ellipse(c,o.x,o.y,118*s,48*s,'#c48a62');
  ellipse(c,o.x,o.y,64*s,26*s,'#e0c49a');
}
function drawBed(c,o){
  const s=o.s||1;
  shadow(c,o.x+10*s,o.y+8*s,150*s,34*s,.3);
  c.fillStyle=PAL.woodD;
  c.beginPath();c.roundRect(o.x-138*s,o.y-196*s,276*s,74*s,24*s);c.fill();
  c.fillStyle='#ece2cc';
  c.beginPath();c.roundRect(o.x-128*s,o.y-150*s,256*s,150*s,28*s);c.fill();
  c.fillStyle='#f7efdd';
  c.beginPath();c.roundRect(o.x-104*s,o.y-142*s,208*s,58*s,24*s);c.fill();
  c.fillStyle='#7e9468';
  c.beginPath();c.roundRect(o.x-128*s,o.y-72*s,256*s,72*s,26*s);c.fill();
  c.fillStyle='#6d845c';
  c.beginPath();c.roundRect(o.x-128*s,o.y-72*s,256*s,26*s,13*s);c.fill();
  c.fillStyle=PAL.woodD;
  c.beginPath();c.roundRect(o.x-138*s,o.y-18*s,276*s,30*s,14*s);c.fill();
}
function drawTable(c,o){
  const s=o.s||1;
  shadow(c,o.x+8*s,o.y+10*s,128*s,30*s,.3);
  c.fillStyle=PAL.woodD;
  for(const dx of[-92,92]){
    c.beginPath();c.roundRect(o.x+dx*s-11*s,o.y-64*s,22*s,72*s,8*s);c.fill();
  }
  const tg=c.createLinearGradient(0,o.y-118*s,0,o.y-58*s);
  tg.addColorStop(0,'#b08a5e');tg.addColorStop(1,PAL.wood);
  c.fillStyle=tg;
  c.beginPath();c.roundRect(o.x-142*s,o.y-118*s,284*s,62*s,26*s);c.fill();
  ellipse(c,o.x-52*s,o.y-92*s,34*s,15*s,'#ece2cc');
  ellipse(c,o.x-52*s,o.y-94*s,24*s,10*s,'#c46a3e');
  ellipse(c,o.x+58*s,o.y-90*s,20*s,12*s,'#7e9468');
  c.fillStyle='#a8503e';
  c.beginPath();c.roundRect(o.x+38*s,o.y-122*s,40*s,30*s,10*s);c.fill();
}
function drawChair(c,o){
  const s=o.s||1;
  shadow(c,o.x+6*s,o.y+8*s,58*s,18*s,.3);
  c.fillStyle=PAL.woodD;
  c.beginPath();c.roundRect(o.x-42*s,o.y-138*s,84*s,86*s,20*s);c.fill();
  c.fillStyle=PAL.wood;
  c.beginPath();c.roundRect(o.x-34*s,o.y-128*s,68*s,66*s,16*s);c.fill();
  c.fillStyle='#a8503e';
  c.beginPath();c.roundRect(o.x-48*s,o.y-62*s,96*s,42*s,18*s);c.fill();
  c.fillStyle=PAL.woodD;
  for(const dx of[-34,34]){
    c.beginPath();c.roundRect(o.x+dx*s-8*s,o.y-26*s,16*s,34*s,7*s);c.fill();
  }
}
function drawBookshelf(c,o){
  const s=o.s||1,keep=R;R=mulberry(o.seed||Math.floor(o.x*13+o.y*7));
  shadow(c,o.x+10*s,o.y+8*s,132*s,30*s,.3);
  c.fillStyle=PAL.woodD;
  c.beginPath();c.roundRect(o.x-126*s,o.y-252*s,252*s,252*s,20*s);c.fill();
  const cols=['#a8503e','#5e7350','#4e6a7e','#c49a4e','#7e5a7e','#9a6a4e'];
  for(let shelf=0;shelf<3;shelf++){
    const top=o.y-232*s+shelf*78*s;
    c.fillStyle='#6e5240';
    c.beginPath();c.roundRect(o.x-110*s,top,220*s,64*s,10*s);c.fill();
    let x=o.x-102*s;
    while(x<o.x+88*s){
      const bw=rr(15,26)*s,bh=rr(42,58)*s;
      c.fillStyle=pick(cols);
      c.beginPath();c.roundRect(x,top+62*s-bh,bw,bh,4*s);c.fill();
      x+=bw+4*s;
    }
    c.fillStyle=PAL.wood;
    c.beginPath();c.roundRect(o.x-116*s,top+62*s,232*s,14*s,7*s);c.fill();
  }
  R=keep;
}
function drawFireplace(c,o){
  const s=o.s||1;
  shadow(c,o.x+10*s,o.y+8*s,150*s,34*s,.3);
  c.fillStyle=PAL.stoneD;
  c.beginPath();c.roundRect(o.x-142*s,o.y-236*s,284*s,236*s,26*s);c.fill();
  c.fillStyle=PAL.stone;
  c.beginPath();c.roundRect(o.x-128*s,o.y-222*s,256*s,222*s,22*s);c.fill();
  for(let i=0;i<16;i++){
    const keep=R;R=mulberry((o.seed||7)+i*31);
    ellipse(c,o.x+rr(-104,104)*s,o.y-rr(120,208)*s,rr(18,34)*s,rr(11,19)*s,
      pick([PAL.stoneL,PAL.stoneD,'#a8a89c']));
    R=keep;
  }
  c.fillStyle=PAL.woodD;
  c.beginPath();c.roundRect(o.x-156*s,o.y-252*s,312*s,34*s,16*s);c.fill();
  c.fillStyle='#3a3230';
  c.beginPath();
  c.moveTo(o.x-82*s,o.y);c.lineTo(o.x-82*s,o.y-96*s);
  c.quadraticCurveTo(o.x,o.y-168*s,o.x+82*s,o.y-96*s);
  c.lineTo(o.x+82*s,o.y);c.closePath();c.fill();
  const flick=1+.1*Math.sin(time*11+(o.seed||0));
  const fg=c.createRadialGradient(o.x,o.y-30*s,6*s,o.x,o.y-40*s,92*s);
  fg.addColorStop(0,'rgba(244,190,90,.95)');
  fg.addColorStop(.55,'rgba(224,110,52,.75)');
  fg.addColorStop(1,'rgba(224,110,52,0)');
  c.fillStyle=fg;
  c.beginPath();c.ellipse(o.x,o.y-44*s,76*s,66*s*flick,0,0,6.29);c.fill();
  c.strokeStyle=PAL.woodD;c.lineWidth=17*s;c.lineCap='round';
  c.beginPath();c.moveTo(o.x-52*s,o.y-16*s);c.lineTo(o.x+46*s,o.y-34*s);c.stroke();
  c.beginPath();c.moveTo(o.x+52*s,o.y-14*s);c.lineTo(o.x-42*s,o.y-38*s);c.stroke();
  const glow=c.createRadialGradient(o.x,o.y-70*s,10*s,o.x,o.y-70*s,270*s);
  glow.addColorStop(0,'rgba(244,190,90,.34)');glow.addColorStop(1,'rgba(244,190,90,0)');
  c.fillStyle=glow;c.beginPath();c.arc(o.x,o.y-70*s,270*s,0,6.29);c.fill();
}
function drawPlantPot(c,o){
  const s=o.s||1,keep=R;R=mulberry(o.seed||Math.floor(o.x*17+o.y*7));
  shadow(c,o.x+6*s,o.y+6*s,52*s,16*s,.3);
  for(let i=0;i<8;i++){
    const a=-2.7+i*.38+rr(-.08,.08),len=rr(58,96)*s;
    c.strokeStyle=i%2?PAL.leaf:PAL.leafD;c.lineWidth=11*s;c.lineCap='round';
    c.beginPath();c.moveTo(o.x,o.y-42*s);
    c.quadraticCurveTo(o.x+Math.cos(a)*len*.6,o.y-42*s+Math.sin(a)*len*.7,
      o.x+Math.cos(a)*len,o.y-42*s+Math.sin(a)*len);
    c.stroke();
  }
  c.fillStyle='#a85a44';
  c.beginPath();
  c.moveTo(o.x-44*s,o.y-52*s);c.lineTo(o.x+44*s,o.y-52*s);
  c.lineTo(o.x+32*s,o.y);c.lineTo(o.x-32*s,o.y);c.closePath();c.fill();
  c.fillStyle='#bc6a50';
  c.beginPath();c.roundRect(o.x-50*s,o.y-68*s,100*s,24*s,11*s);c.fill();
  R=keep;
}
Object.assign(DRAW,{
  rug:drawRug,bed:drawBed,table:drawTable,chair:drawChair,
  bookshelf:drawBookshelf,fireplace:drawFireplace,plantpot:drawPlantPot,
});

/* Sky biome: floating islands over a cloud sea. Island shapes are shared
   by the painter, the generator, and collision in the project. */
function skyIslands(w,h){
  return [
    {x:w*.5,y:h*.78,rx:430,ry:250},
    {x:w*.5,y:h*.42,rx:520,ry:290},
    {x:w*.2,y:h*.3,rx:330,ry:210},
    {x:w*.8,y:h*.28,rx:340,ry:215},
    {x:w*.5,y:h*.1,rx:400,ry:200},
  ];
}
function skyBridges(w,h){
  return [
    {x1:w*.5,y1:h*.62,x2:w*.5,y2:h*.56},
    {x1:w*.36,y1:h*.36,x2:w*.27,y2:h*.32},
    {x1:w*.64,y1:h*.35,x2:w*.72,y2:h*.3},
    {x1:w*.5,y1:h*.24,x2:w*.5,y2:h*.19},
  ];
}
function paintSkyGround(c,w,h,seed){
  const keep=R;R=mulberry(seed||1);
  const sky=c.createLinearGradient(0,0,0,h);
  sky.addColorStop(0,'#a8c8dc');sky.addColorStop(.55,'#c4dcea');sky.addColorStop(1,'#e8e4d4');
  c.fillStyle=sky;c.fillRect(0,0,w,h);
  c.globalAlpha=.75;
  ellipse(c,w*.86,h*.12,86,86,'#f4e4b0');
  c.globalAlpha=.32;ellipse(c,w*.86,h*.12,150,150,'#f4e4b0');c.globalAlpha=1;
  const bands=['#e88a7e','#e8b46a','#e8dc8a','#8ab87e','#7ea8c8'];
  bands.forEach((col,i)=>{
    c.strokeStyle=col;c.globalAlpha=.34;c.lineWidth=34;c.lineCap='round';
    c.beginPath();c.arc(w*.5,h*.98,w*.46-i*36,3.55,5.85);c.stroke();
  });
  c.globalAlpha=1;
  for(let i=0;i<64;i++){
    const x=rr(-80,w+80),y=rr(0,h),s=rr(.7,1.7);
    c.globalAlpha=rr(.32,.72);
    ellipse(c,x,y,120*s,40*s,'#ffffff');
    ellipse(c,x+70*s,y+14*s,86*s,32*s,'#f2f6f8');
    ellipse(c,x-72*s,y+16*s,76*s,28*s,'#e8f0f4');
  }
  c.globalAlpha=1;
  for(const b of skyBridges(w,h)){
    c.strokeStyle='rgba(110,83,64,.92)';c.lineCap='round';c.lineWidth=74;
    c.beginPath();c.moveTo(b.x1,b.y1);c.lineTo(b.x2,b.y2);c.stroke();
    c.strokeStyle='#b08a5e';c.lineWidth=58;
    c.beginPath();c.moveTo(b.x1,b.y1);c.lineTo(b.x2,b.y2);c.stroke();
    const steps=Math.max(3,Math.floor(Math.hypot(b.x2-b.x1,b.y2-b.y1)/52));
    c.strokeStyle='rgba(110,83,64,.65)';c.lineWidth=7;
    for(let i=1;i<steps;i++){
      const t=i/steps,x=b.x1+(b.x2-b.x1)*t,y=b.y1+(b.y2-b.y1)*t;
      const dx=(b.x2-b.x1),dy=(b.y2-b.y1),m=Math.hypot(dx,dy)||1;
      c.beginPath();
      c.moveTo(x-dy/m*27,y+dx/m*27);c.lineTo(x+dy/m*27,y-dx/m*27);c.stroke();
    }
  }
  for(const isl of skyIslands(w,h)){
    c.fillStyle='#7a6a5c';
    c.beginPath();
    c.moveTo(isl.x-isl.rx*.92,isl.y+isl.ry*.18);
    c.quadraticCurveTo(isl.x-isl.rx*.4,isl.y+isl.ry*1.25,isl.x,isl.y+isl.ry*1.62);
    c.quadraticCurveTo(isl.x+isl.rx*.42,isl.y+isl.ry*1.22,isl.x+isl.rx*.92,isl.y+isl.ry*.18);
    c.closePath();c.fill();
    c.fillStyle='#8d7a68';
    c.beginPath();
    c.moveTo(isl.x-isl.rx*.92,isl.y+isl.ry*.18);
    c.quadraticCurveTo(isl.x-isl.rx*.4,isl.y+isl.ry*1.25,isl.x,isl.y+isl.ry*1.62);
    c.quadraticCurveTo(isl.x-isl.rx*.12,isl.y+isl.ry*.7,isl.x-isl.rx*.3,isl.y+isl.ry*.1);
    c.closePath();c.fill();
    blob(c,isl.x,isl.y,isl.rx,isl.ry,.1,seed*.01+isl.x*.001);
    const gg=c.createLinearGradient(0,isl.y-isl.ry,0,isl.y+isl.ry);
    gg.addColorStop(0,'#93aa70');gg.addColorStop(1,'#7c9168');
    c.fillStyle=gg;c.fill();
    blob(c,isl.x,isl.y-isl.ry*.14,isl.rx*.78,isl.ry*.72,.14,seed*.02+isl.y*.001);
    c.fillStyle='rgba(164,181,124,.5)';c.fill();
    for(let i=0;i<70;i++){
      const a=rr(0,6.28),rad=Math.sqrt(R())*.88;
      c.globalAlpha=rr(.2,.5);
      ellipse(c,isl.x+Math.cos(a)*rad*isl.rx,isl.y+Math.sin(a)*rad*isl.ry,
        rr(3,7),rr(2,4),pick(['#b8cc94','#62734e','#ece0c8','#e8b8c4']));
    }
    c.globalAlpha=1;
  }
  R=keep;
}
function drawSkyTree(c,o){
  const s=o.s||1,keep=R;R=mulberry(o.seed||Math.floor(o.x*13+o.y*7));
  shadow(c,o.x+10*s,o.y+8*s,74*s,20*s,.28);
  c.strokeStyle=PAL.woodD;c.lineCap='round';c.lineWidth=24*s;
  c.beginPath();c.moveTo(o.x,o.y);
  c.quadraticCurveTo(o.x-16*s,o.y-80*s,o.x+8*s,o.y-138*s);c.stroke();
  c.lineWidth=14*s;
  c.beginPath();c.moveTo(o.x-4*s,o.y-92*s);
  c.quadraticCurveTo(o.x-52*s,o.y-122*s,o.x-78*s,o.y-158*s);c.stroke();
  c.beginPath();c.moveTo(o.x+2*s,o.y-112*s);
  c.quadraticCurveTo(o.x+48*s,o.y-136*s,o.x+76*s,o.y-168*s);c.stroke();
  const sway=Math.sin(time*1.4+(o.seed||0))*.04;
  for(let i=0;i<13;i++){
    const a=rr(0,6.28),rad=rr(8,86)*s;
    const x=o.x+Math.cos(a)*rad+sway*rad,y=o.y-178*s+Math.sin(a)*rad*.62;
    ellipse(c,x,y,rr(34,58)*s,rr(26,42)*s,
      pick(['#e8b8c4','#f0c8d2','#dfa4b4','#f6dce2']));
  }
  for(let i=0;i<10;i++){
    const t=(time*.12+i/10)%1;
    c.globalAlpha=.75*(1-t);
    ellipse(c,o.x-70*s+t*190*s,o.y-150*s+t*150*s,7*s,5*s,'#f4d4dc');
  }
  c.globalAlpha=1;R=keep;
}
function generateSkyObjects(seed,w,h){
  const keep=R;R=mulberry(seed+307);
  const islands=skyIslands(w,h),list=[];
  list.push({type:'portal',x:w*.5,y:h*.82,s:1.05,r:0,seed:seed+311});
  list.push({type:'skytree',x:w*.5-240,y:h*.4,s:1.05,r:34,seed:seed+313});
  list.push({type:'skytree',x:w*.5+260,y:h*.46,s:.92,r:30,seed:seed+317});
  list.push({type:'skytree',x:w*.2,y:h*.27,s:1.12,r:36,seed:seed+319});
  list.push({type:'skytree',x:w*.8,y:h*.24,s:1.02,r:34,seed:seed+323});
  list.push({type:'chest',x:w*.5,y:h*.08,s:1.12,r:66,seed:seed+327});
  list.push({type:'crystal',x:w*.5-190,y:h*.12,s:.9,r:44,seed:seed+329});
  list.push({type:'crystal',x:w*.5+200,y:h*.13,s:.78,r:40,seed:seed+331});
  list.push({type:'statue',x:w*.5,y:h*.36,s:.95,r:48,seed:seed+333});
  list.push({type:'lamp',x:w*.5-150,y:h*.72,s:1,r:12,ph:1});
  list.push({type:'lamp',x:w*.5+150,y:h*.72,s:1,r:12,ph:3});
  for(let i=0;i<26;i++){
    const isl=pick(islands);
    const a=rr(0,6.28),rad=rr(.35,.82);
    const x=isl.x+Math.cos(a)*rad*isl.rx,y=isl.y+Math.sin(a)*rad*isl.ry;
    const type=pick(['bush','rock','mushrooms','fern']);
    if(x<70||x>w-70||y<70||y>h-60)continue;
    if(dist2(x,y,w*.5,h*.9)<190**2)continue;
    if(list.some(o=>o.r&&dist2(x,y,o.x,o.y)<105**2))continue;
    list.push({type,x,y,s:type==='rock'?rr(38,62):rr(.8,1.2),
      r:type==='rock'?34:22,seed:seed+340+i*7});
  }
  R=keep;
  return list;
}
function validateSky(data){
  const w=data.w,h=data.h,objects=data.objects;
  const islands=skyIslands(w,h);
  const onIsland=o=>islands.some(i=>((o.x-i.x)/(i.rx*.98))**2+((o.y-i.y)/(i.ry*.98))**2<1);
  return [
    {name:'Objects on islands',value:objects.filter(onIsland).length+'/'+objects.length,
     ok:objects.every(onIsland)},
    {name:'Portal placed',value:objects.filter(o=>o.type==='portal').length,
     ok:objects.some(o=>o.type==='portal')},
    {name:'Spawn clear',value:objects.filter(o=>o.r&&dist2(o.x,o.y,w*.5,h*.9)<120**2).length,
     ok:!objects.some(o=>o.r&&dist2(o.x,o.y,w*.5,h*.9)<120**2)},
    {name:'Objects in bounds',value:objects.length,
     ok:objects.every(o=>o.x>40&&o.x<w-40&&o.y>40&&o.y<h-30)},
  ];
}
Object.assign(DRAW,{skytree:drawSkyTree,portal:(c,o)=>drawPortal(c,o.x,o.y,time)});

function generateBeachObjects(seed,w,h){
  const keep=R;R=mulberry(seed+401);
  const shore=y=>beachShoreX(y,h,w*.52);
  const roadPts=samplePath([[40,850],[420,884],[780,826],[1120,902]]);
  const onRoad=(x,y)=>roadPts.some(q=>dist2(x,y,q[0],q[1])<120*120);
  const list=[];
  list.push({type:'hut',x:520,y:790,s:1.55,r:0,seed});
  list.push({type:'lighthouse',x:1180,y:430,s:.95,r:86,seed:seed+71});
  for(let i=0;i<26;i++){
    const y=rr(220,h-140),x=rr(180,shore(y)+120);
    if(Math.hypot(x-520,y-790)<360)continue;
    if(Math.hypot(x-300,y-855)<260)continue;
    if(onRoad(x,y))continue;
    list.push({type:'palm',x,y,s:rr(96,150),r:17,seed:Math.floor(rr(1,999999))});
  }
  for(let i=0;i<12;i++){
    const y=rr(200,h-120),x=shore(y)+rr(60,340);
    if(onRoad(x,y))continue;
    list.push({type:'rock',x,y,s:rr(34,64),r:36,seed:Math.floor(rr(1,999999))});
  }
  for(let i=0;i<8;i++){
    const y=rr(240,h-160),x=shore(y)+rr(90,300);
    list.push({type:'shells',x,y,s:1.3,r:0,seed:Math.floor(rr(1,999999))});
  }
  for(let i=0;i<14;i++){
    const y=rr(200,h-140),x=rr(140,shore(y)-60);
    if(Math.hypot(x-520,y-790)<340)continue;
    if(onRoad(x,y))continue;
    list.push({type:'bush',x,y,s:rr(42,70),r:0,seed:Math.floor(rr(1,999999))});
  }
  const dockY=1010,seaEdge=shore(dockY)+w*.19;
  list.push({type:'dock',x:seaEdge-190,y:dockY,w:560,d:92,r:0});
  list.push({type:'boat',x:seaEdge+430,y:1300,s:1.7,r:60});
  list.push({type:'crate',x:850,y:712,s:74,r:34});
  list.push({type:'barrel',x:940,y:724,s:88,r:34});
  R=keep;
  return list;
}
