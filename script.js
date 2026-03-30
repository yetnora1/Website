const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');

let width, height;
let particles = [];
let mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
let targetMouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
let scrollY = 0;
let targetScrollY = 0;

function initSize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
}

// Particle class represents data streams moving forward/backward in 3D space
class Particle {
    constructor() {
        this.reset();
        // Give an initial random depth
        this.z = Math.random() * 2000;
        this.pz = this.z;
    }

    reset() {
        this.x = (Math.random() - 0.5) * width * 2;
        this.y = (Math.random() - 0.5) * height * 2;
        this.z = Math.random() > 0.5 ? 2000 : 1; // Start from front or back
        this.pz = this.z;
        this.speed = (Math.random() * 8 + 2); // Faster speed for streams
        this.direction = this.z === 2000 ? -1 : 1; // -1 comes forward, 1 goes backward
        this.color = Math.random() > 0.8 ? 'rgba(255, 255, 255, 0.8)' : 'rgba(0, 229, 255, 0.6)';
        this.size = Math.random() * 1.5 + 0.5;
    }

    update() {
        this.pz = this.z;
        this.z += this.speed * 2 * this.direction;

        // Reset if it goes out of bounds
        if (this.z < 1 || this.z > 2000) {
            this.reset();
        }
    }

    draw(parallaxX, parallaxY) {
        // Perspective calculation
        const fov = 400;
        let scale = fov / this.z;
        let scalePrev = fov / this.pz;

        // Apply Parallax based on mouse AND scroll
        let offsetX = parallaxX * (2000 - this.z) * 0.05;
        let offsetY = parallaxY * (2000 - this.z) * 0.05;
        let offsetPrevX = parallaxX * (2000 - this.pz) * 0.05;
        let offsetPrevY = parallaxY * (2000 - this.pz) * 0.05;

        let px = this.x * scale + (width / 2) - offsetX;
        let py = this.y * scale + (height / 2) - offsetY;
        
        let pxPrev = this.x * scalePrev + (width / 2) - offsetPrevX;
        let pyPrev = this.y * scalePrev + (height / 2) - offsetPrevY;

        ctx.beginPath();
        ctx.moveTo(pxPrev, pyPrev);
        ctx.lineTo(px, py);
        
        // Intensity fades out over distance
        let opacity = Math.max(0, 1 - (this.z / 2000));
        ctx.strokeStyle = this.color;
        
        ctx.globalAlpha = opacity;
        ctx.lineWidth = this.size * scale;
        ctx.stroke();
        ctx.globalAlpha = 1;
    }
}

function initParticles() {
    particles = [];
    for (let i = 0; i < 400; i++) {
        particles.push(new Particle());
    }
}

function drawTechGrid(parallaxX, parallaxY) {
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.03)';
    ctx.lineWidth = 1;
    const gap = 80;

    // Movement for grid based on parallax
    const dx = parallaxX * 20;
    const dy = parallaxY * 20;

    // Horizontals
    for (let i = -gap; i < height + gap; i += gap) {
        ctx.beginPath();
        let y = (i + dy) % height;
        if(y < 0) y += height;
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
    }

    // Verticals
    for (let i = -gap; i < width + gap; i += gap) {
        ctx.beginPath();
        let x = (i + dx) % width;
        if(x < 0) x += width;
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
    }
}

function animate() {
    // Dark fading background for trail effects
    ctx.fillStyle = 'rgba(3, 4, 8, 0.3)';
    ctx.fillRect(0, 0, width, height);

    // Smooth ease on mouse and scroll
    mouse.x += (targetMouse.x - mouse.x) * 0.05;
    mouse.y += (targetMouse.y - mouse.y) * 0.05;
    scrollY += (targetScrollY - scrollY) * 0.05;

    // Normalize parallax
    let parallaxX = (mouse.x - width / 2) / width;
    let parallaxY = ((mouse.y - height / 2) / height) + (scrollY * 0.005);

    drawTechGrid(parallaxX, parallaxY);

    particles.forEach(p => {
        p.update();
        p.draw(parallaxX * 2, parallaxY * 2);
    });

    requestAnimationFrame(animate);
}

// Event Listeners
window.addEventListener('resize', () => {
    initSize();
    initParticles(); // Optional: Reinitialize on resize
});

window.addEventListener('mousemove', (e) => {
    targetMouse.x = e.clientX;
    targetMouse.y = e.clientY;
});

window.addEventListener('touchmove', (e) => {
    targetMouse.x = e.touches[0].clientX;
    targetMouse.y = e.touches[0].clientY;
});

window.addEventListener('scroll', () => {
    targetScrollY = window.scrollY;
});

// Setup and start
initSize();
initParticles();
animate();

// Theme toggle and nav interactions are handled by nav.js
