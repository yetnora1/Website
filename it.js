// IT Background Animation (Network Nodes)
const canvas = document.getElementById('it-canvas');
const ctx = canvas.getContext('2d');

let width, height;
function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
    initNodes();
}
window.addEventListener('resize', resize);

let nodes = [];
const numNodes = 70;
const maxDistance = 150;

function initNodes() {
    nodes = [];
    for(let i = 0; i < numNodes; i++) {
        nodes.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.8,
            vy: (Math.random() - 0.5) * 0.8,
            radius: Math.random() * 2 + 1.5,
            z: Math.random() * 0.5 + 0.5 // parallax scale
        });
    }
}

resize();

function drawNetwork() {
    ctx.clearRect(0, 0, width, height);
    
    const isDark = document.documentElement.classList.contains('dark');
    const nodeColor = isDark ? 'rgba(0, 229, 255, 0.8)' : 'rgba(0, 119, 204, 0.6)';
    const lineColorBase = isDark ? '0, 229, 255' : '0, 119, 204';
    
    // Update and draw nodes
    nodes.forEach(node => {
        node.x += node.vx * node.z;
        node.y += node.vy * node.z;
        
        // Bounce off edges
        if(node.x < 0 || node.x > width) node.vx *= -1;
        if(node.y < 0 || node.y > height) node.vy *= -1;
        
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius * node.z, 0, Math.PI * 2);
        ctx.fillStyle = nodeColor;
        ctx.fill();
        
        if (isDark) {
            ctx.shadowBlur = 10;
            ctx.shadowColor = 'rgba(0, 229, 255, 0.8)';
            ctx.fill();
            ctx.shadowBlur = 0;
        }
    });
    
    // Draw connections
    for(let i = 0; i < nodes.length; i++) {
        for(let j = i + 1; j < nodes.length; j++) {
            const dx = nodes[i].x - nodes[j].x;
            const dy = nodes[i].y - nodes[j].y;
            const distance = Math.sqrt(dx*dx + dy*dy);
            
            if(distance < maxDistance) {
                const opacity = (1 - distance / maxDistance) * (isDark ? 0.4 : 0.2);
                ctx.beginPath();
                ctx.moveTo(nodes[i].x, nodes[i].y);
                ctx.lineTo(nodes[j].x, nodes[j].y);
                ctx.strokeStyle = `rgba(${lineColorBase}, ${opacity})`;
                ctx.lineWidth = ((isDark ? 1.5 : 1) * opacity * 2);
                ctx.stroke();
                
                // Draw holographic data packet along the line occasionally
                if (Math.random() > 0.99) {
                    const progress = Math.random();
                    const packetX = nodes[i].x + (nodes[j].x - nodes[i].x) * progress;
                    const packetY = nodes[i].y + (nodes[j].y - nodes[i].y) * progress;
                    ctx.beginPath();
                    ctx.arc(packetX, packetY, 2, 0, Math.PI * 2);
                    ctx.fillStyle = isDark ? '#ffffff' : '#0077cc';
                    ctx.fill();
                }
            }
        }
    }
}

function animate() {
    drawNetwork();
    requestAnimationFrame(animate);
}

animate();
