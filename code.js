let NAME = new URLSearchParams(location.search).get('to') || 'Quỳnh Anh'; // đổi tên ở đây

const cv = document.getElementById('c'), g = cv.getContext('2d');
let W, H, S, CX, BY;
function resize(){
  const d = Math.min(devicePixelRatio || 1, 3);
  W = innerWidth; H = innerHeight;
  cv.width = W*d; cv.height = H*d; cv.style.width = W+'px'; cv.style.height = H+'px';
  g.setTransform(d,0,0,d,0,0);
  S = Math.min(H*.63, W*1.05); CX = W/2; BY = H/2 + S*.5;
}
