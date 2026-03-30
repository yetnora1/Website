// --- Subtle Background Waves/Particles Animation ---
const canvas = document.getElementById('contact-canvas');
const ctx = canvas.getContext('2d');

let width, height;
function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
}
window.addEventListener('resize', resize);
resize();

const particles = [];
const numParticles = 100;

for(let i=0; i<numParticles; i++) {
    particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 2 + 0.5,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        baseX: Math.random() * width,
        baseY: Math.random() * height
    });
}

// Mouse Parallax offset
let mouseX = width / 2;
let mouseY = height / 2;
window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
});

function drawBackground() {
    ctx.clearRect(0, 0, width, height);
    const isDark = document.documentElement.classList.contains('dark');

    // Parallax shifts
    let offsetX = (mouseX - width / 2) * 0.05;
    let offsetY = (mouseY - height / 2) * 0.05;

    ctx.fillStyle = isDark ? 'rgba(0, 229, 255, 0.4)' : 'rgba(0, 119, 204, 0.4)';
    particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;

        // Wrap around
        if(p.x < 0) p.x = width;
        if(p.x > width) p.x = 0;
        if(p.y < 0) p.y = height;
        if(p.y > height) p.y = 0;

        ctx.beginPath();
        // apply offset specifically when drawing to give depth
        ctx.arc(p.x - offsetX * (p.radius * 0.5), p.y - offsetY * (p.radius * 0.5), p.radius, 0, Math.PI * 2);
        ctx.fill();
    });
    
    // Draw subtle connecting lines based on proximity mapping
    ctx.strokeStyle = isDark ? 'rgba(0, 229, 255, 0.05)' : 'rgba(0, 119, 204, 0.05)';
    ctx.lineWidth = 1;
    for(let i=0; i<particles.length; i++) {
        for(let j=i+1; j<particles.length; j++) {
            let dx = particles[i].x - particles[j].x;
            let dy = particles[i].y - particles[j].y;
            let dist = Math.sqrt(dx*dx + dy*dy);
            
            if(dist < 100) {
                ctx.beginPath();
                ctx.moveTo(particles[i].x - offsetX * (particles[i].radius * 0.5), particles[i].y - offsetY * (particles[i].radius * 0.5));
                ctx.lineTo(particles[j].x - offsetX * (particles[j].radius * 0.5), particles[j].y - offsetY * (particles[j].radius * 0.5));
                ctx.stroke();
            }
        }
    }
}

function animate() {
    drawBackground();
    requestAnimationFrame(animate);
}
animate();

// --- Form Entry Animation ---
window.addEventListener('load', () => {
    setTimeout(() => {
        document.querySelectorAll('.fade-slide').forEach(el => el.classList.add('show'));
    }, 200);
});

// --- Form Submit Smooth Loading Simulation ---
const form = document.getElementById('contact-form');
const submitBtn = document.getElementById('submit-btn');
const successMsg = document.getElementById('success-msg');

if(form) {
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Add loading state
        submitBtn.classList.add('loading');
        submitBtn.style.pointerEvents = 'none';
        
        // Simulate network transmit
        setTimeout(() => {
            submitBtn.classList.remove('loading');
            submitBtn.style.display = 'none'; // hide button
            
            // Show checkmark success
            successMsg.classList.remove('hidden');
            
            // Optional: reset form fields
            form.reset();
            
        }, 1500); // 1.5 seconds pseudo-loading
    });
}
