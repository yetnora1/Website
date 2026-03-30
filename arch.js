// Architecture Background Animation (Rotating 3D Wireframe Buildings)
const canvas = document.getElementById('blueprint-canvas');
const ctx = canvas.getContext('2d');

let width, height;
function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
    initBuildings();
}
window.addEventListener('resize', resize);

const buildings = [];
const numBuildings = 8;
let angleX = 0.5; // Fixed isometric tilt
let angleY = 0;   // Rotating

function initBuildings() {
    buildings.length = 0;
    for (let i = 0; i < numBuildings; i++) {
        // Randomly scatter around the center
        let scatterRadius = Math.random() * (width / 3) + 100;
        let scatterAngle = Math.random() * Math.PI * 2;
        let x = Math.cos(scatterAngle) * scatterRadius;
        let z = Math.sin(scatterAngle) * scatterRadius;
        
        buildings.push({
            cx: x,
            cz: z,
            w: Math.random() * 80 + 40,
            h: Math.random() * 300 + 100,
            d: Math.random() * 80 + 40,
            yOffset: (Math.random() - 0.5) * 100 // slightly varying ground levels
        });
    }
}

resize();

function project(x, y, z) {
    // Rotate Y
    let cosY = Math.cos(angleY);
    let sinY = Math.sin(angleY);
    let xRotY = x * cosY - z * sinY;
    let zRotY = z * cosY + x * sinY;
    
    // Rotate X
    let cosX = Math.cos(angleX);
    let sinX = Math.sin(angleX);
    let yRotX = y * cosX - zRotY * sinX;
    let zFinal = zRotY * cosX + y * sinX;
    
    // Perspective
    let fov = 1000;
    let scale = fov / (fov + zFinal);
    
    return {
        x: xRotY * scale + width / 2 + 100, // Slightly offset center
        y: yRotX * scale + height / 2 + 50,
        z: zFinal
    };
}

function drawBuildings() {
    ctx.clearRect(0, 0, width, height);
    
    const isDark = document.documentElement.classList.contains('dark');
    const strokeColor = isDark ? 'rgba(0, 229, 255, 0.5)' : 'rgba(0, 119, 204, 0.4)';
    const glowColor = isDark ? 'rgba(0, 229, 255, 0.8)' : 'transparent';
    
    angleY += 0.002; // Slow rotation
    
    // Drawing a grid base just to give ground context
    ctx.strokeStyle = isDark ? 'rgba(0, 229, 255, 0.08)' : 'rgba(0, 119, 204, 0.05)';
    ctx.lineWidth = 1;
    for(let i = -800; i <= 800; i += 100) {
        let p1 = project(i, 200, -800);
        let p2 = project(i, 200, 800);
        ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
        
        let p3 = project(-800, 200, i);
        let p4 = project(800, 200, i);
        ctx.beginPath(); ctx.moveTo(p3.x, p3.y); ctx.lineTo(p4.x, p4.y); ctx.stroke();
    }

    // Sort buildings by Z for correct drawing order (painters algorithm)
    let projectedBuildings = buildings.map(b => {
        let center = project(b.cx, b.yOffset - b.h / 2, b.cz);
        return { ...b, zDepth: center.z };
    });
    projectedBuildings.sort((a, b) => b.zDepth - a.zDepth);
    
    projectedBuildings.forEach(b => {
        // defined points for a box
        const pts = [
            [-b.w/2, -b.h, -b.d/2], [b.w/2, -b.h, -b.d/2], [b.w/2, -b.h, b.d/2], [-b.w/2, -b.h, b.d/2], // top
            [-b.w/2, 0, -b.d/2],    [b.w/2, 0, -b.d/2],    [b.w/2, 0, b.d/2],    [-b.w/2, 0, b.d/2]     // bottom
        ];
        
        const projPts = pts.map(p => project(b.cx + p[0], b.yOffset + p[1] + 200, b.cz + p[2]));
        
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = isDark ? 1.5 : 1;
        
        if (isDark) {
            ctx.shadowBlur = 10;
            ctx.shadowColor = glowColor;
        } else {
            ctx.shadowBlur = 0;
        }

        // Base background fill to block things behind
        ctx.fillStyle = isDark ? 'rgba(1, 8, 22, 0.6)' : 'rgba(255, 255, 255, 0.4)';
        
        // Draw sides
        const faces = [
            [0, 1, 5, 4], // back/front depending on rotation
            [1, 2, 6, 5], // right
            [2, 3, 7, 6], // front/back
            [3, 0, 4, 7], // left
            [0, 1, 2, 3]  // top
        ];
        
        faces.forEach(face => {
            ctx.beginPath();
            ctx.moveTo(projPts[face[0]].x, projPts[face[0]].y);
            ctx.lineTo(projPts[face[1]].x, projPts[face[1]].y);
            ctx.lineTo(projPts[face[2]].x, projPts[face[2]].y);
            ctx.lineTo(projPts[face[3]].x, projPts[face[3]].y);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        });
        
        // Random "blueprint" horizontal lines inside the building
        ctx.strokeStyle = isDark ? 'rgba(0, 229, 255, 0.2)' : 'rgba(0, 119, 204, 0.15)';
        for (let y = -b.h; y <= 0; y += 40) {
            let fp1 = project(b.cx - b.w/2, b.yOffset + y + 200, b.cz - b.d/2);
            let fp2 = project(b.cx + b.w/2, b.yOffset + y + 200, b.cz - b.d/2);
            let fp3 = project(b.cx + b.w/2, b.yOffset + y + 200, b.cz + b.d/2);
            ctx.beginPath(); ctx.moveTo(fp1.x, fp1.y); ctx.lineTo(fp2.x, fp2.y); ctx.lineTo(fp3.x, fp3.y); ctx.stroke();
        }
    });
}

function animate() {
    drawBuildings();
    requestAnimationFrame(animate);
}

animate();
