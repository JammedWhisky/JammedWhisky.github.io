// Decorative star-like points for the creative studies page. No tracking or external requests.
const canvas=document.getElementById('bg');const context=canvas.getContext('2d');
function draw(){const dpr=Math.min(2,devicePixelRatio||1),w=innerWidth,h=innerHeight;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);context.setTransform(dpr,0,0,dpr,0,0);context.clearRect(0,0,w,h);for(let i=0;i<110;i++){const x=(i*313.37+71)%w,y=(i*173.91+49)%h,r=i%13===0?1.9:.85;context.fillStyle=i%9===0?'rgba(79,112,123,.27)':'rgba(70,109,112,.14)';context.beginPath();context.arc(x,y,r,0,Math.PI*2);context.fill();}}
window.addEventListener('resize',draw);draw();
