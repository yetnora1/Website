// Sanitary Background Animation (Schematic Flow)
// Transitions are handled by slideshow.js


// Schematic Pipe & Water Flow Animation
const canvas = document.getElementById('sanitary-canvas');
const ctx = canvas.getContext('2d');

let width, height;
function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
    initPipes();
}
window.addEventListener('resize', resize);

const gridSize = 60;
let pipes = [];
let particles = [];

// Base schematic pipes
function initPipes() {
    pipes = [];
    particles = [];
    
    // Create random connected rigid pipes (horizontal and vertical only)
    let numPipes = Math.floor((width * height) / 20000);
    for(let i=0; i<numPipes; i++) {
        let x = Math.floor(Math.random() * (width / gridSize)) * gridSize;
        let y = Math.floor(Math.random() * (height / gridSize)) * gridSize;
        
        let dir = Math.random() > 0.5 ? 'h' : 'v';
        let len = (Math.floor(Math.random() * 5) + 2) * gridSize;
        
        pipes.push({ x, y, dir, len });
    }
}

// Flowing Water particles inside pipes
class FlowParticle {
    constructor() {
        this.reset();
    }
    
    reset() {
        if (pipes.length === 0) return;
        let pipe = pipes[Math.floor(Math.random() * pipes.length)];
        this.pipe = pipe;
        
        this.progress = Math.random() * pipe.len;
        this.speed = Math.random() * 2 + 1;
        this.direction = Math.random() > 0.5 ? 1 : -1;
        this.color = Math.random() > 0.8 ? '#ffffff' : '#00e5ff';
        this.length = Math.random() * 20 + 10;
        this.opacity = Math.random() * 0.5 + 0.5;
    }
    
    update() {
        if (!this.pipe) return;
        
        this.progress += this.speed * this.direction;
        
        if (this.progress > this.pipe.len || this.progress < 0) {
            this.reset();
        }
    }
    
    draw(isDark) {
        if (!this.pipe) return;
        
        let px, py;
        if (this.pipe.dir === 'h') {
            px = this.pipe.x + this.progress;
            py = this.pipe.y;
        } else {
            px = this.pipe.x;
            py = this.pipe.y + this.progress;
        }
        
        ctx.beginPath();
        let particleColor = this.color === '#ffffff' && !isDark ? '#0077cc' : this.color;
        if (!isDark && this.color !== '#ffffff') particleColor = '#00aaff';
        
        ctx.strokeStyle = particleColor;
        ctx.globalAlpha = this.opacity;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        
        if (this.pipe.dir === 'h') {
            ctx.moveTo(px - this.length * this.direction, py);
            ctx.lineTo(px, py);
        } else {
            ctx.moveTo(px, py - this.length * this.direction);
            ctx.lineTo(px, py);
        }
        
        // Add subtle glow
        if (isDark) {
            ctx.shadowBlur = 10;
            ctx.shadowColor = particleColor;
        } else {
            ctx.shadowBlur = 0;
        }
        ctx.stroke();
        
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
    }
}

resize();

for(let i=0; i<80; i++) {
    particles.push(new FlowParticle());
}

function drawBackground(isDark) {
    ctx.clearRect(0, 0, width, height);
    
    // Draw faint grid
    ctx.strokeStyle = isDark ? 'rgba(0, 191, 255, 0.05)' : 'rgba(0, 119, 204, 0.05)';
    ctx.lineWidth = 1;
    for(let i=0; i<width; i+=gridSize/2) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, height);
        ctx.stroke();
    }
    for(let i=0; i<height; i+=gridSize/2) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(width, i);
        ctx.stroke();
    }
    
    // Draw rigid pipes
    ctx.strokeStyle = isDark ? 'rgba(0, 191, 255, 0.15)' : 'rgba(0, 119, 204, 0.15)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'square';
    
    pipes.forEach(p => {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        if (p.dir === 'h') ctx.lineTo(p.x + p.len, p.y);
        else ctx.lineTo(p.x, p.y + p.len);
        ctx.stroke();
        
        // Pipe joints
        ctx.beginPath();
        ctx.fillStyle = isDark ? 'rgba(0, 191, 255, 0.3)' : 'rgba(0, 119, 204, 0.3)';
        ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(p.dir === 'h' ? p.x + p.len : p.x, p.dir === 'v' ? p.y + p.len : p.y, 6, 0, Math.PI * 2);
        ctx.fill();
    });
}

function animate() {
    const isDark = document.documentElement.classList.contains('dark');
    drawBackground(isDark);
    
    particles.forEach(p => {
        p.update();
        p.draw(isDark);
    });

    requestAnimationFrame(animate);
}

animate();

