// IT System Builder Animation Logic
function initITAnimation() {
    const container = document.getElementById('it-animation-container');
    if (!container) return;

    if (typeof THREE === 'undefined' || typeof gsap === 'undefined') {
        console.warn('Three.js or GSAP not loaded');
        return;
    }

    const scene = new THREE.Scene();
    
    // Transparent background natively
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    
    let width = window.innerWidth;
    let height = window.innerHeight;
    
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0); 
    container.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    // Isometric-ish angle
    camera.position.set(15, 12, 18);
    camera.lookAt(0, 2, 0);

    // Lights
    const ambient = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambient);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.0);
    dirLight.position.set(10, 20, 15);
    scene.add(dirLight);

    const blueLight = new THREE.PointLight(0x00aaff, 1, 30);
    blueLight.position.set(-5, 5, 5);
    scene.add(blueLight);

    const sweepLight = new THREE.PointLight(0xffffff, 0, 25);
    sweepLight.position.set(-10, 8, 10);
    scene.add(sweepLight);

    const systemGroup = new THREE.Group();
    systemGroup.position.y = -2;
    scene.add(systemGroup);

    // ── Particle Network Data ──
    const pCount = 100;
    const pGeom = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    for(let i=0; i<pCount*3; i++) {
        pPos[i] = (Math.random() - 0.5) * 16;
    }
    pGeom.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({ 
        color: 0x00d2ff, size: 0.15, transparent: true, opacity: 0, blending: THREE.AdditiveBlending 
    });
    const particles = new THREE.Points(pGeom, pMat);
    systemGroup.add(particles);

    // Connecting Network Lines (Random connections)
    const lineMat = new THREE.LineBasicMaterial({
        color: 0x00aaff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending
    });
    const lPos = [];
    for(let i=0; i<pCount-1; i++) {
        if(Math.random() > 0.4) {
            lPos.push(pPos[i*3], pPos[i*3+1], pPos[i*3+2]);
            let j = Math.floor(Math.random() * pCount);
            lPos.push(pPos[j*3], pPos[j*3+1], pPos[j*3+2]);
        }
    }
    const lGeom = new THREE.BufferGeometry();
    lGeom.setAttribute('position', new THREE.Float32BufferAttribute(lPos, 3));
    const networkLines = new THREE.LineSegments(lGeom, lineMat);
    systemGroup.add(networkLines);

    // ── Server Architecture Layers ──
    // 3 Tiers: DB, Backend, Frontend
    const tiers = [
        { y: 0, scale: [8, 1.2, 8] },
        { y: 2.5, scale: [6, 1.5, 6] },
        { y: 5.5, scale: [4, 1.2, 4] }
    ];

    const wireMat = new THREE.LineBasicMaterial({
        color: 0x00d2ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending
    });

    const solidMat = new THREE.MeshStandardMaterial({
        color: 0x080c14, metalness: 0.8, roughness: 0.2, transparent: true, opacity: 0, depthWrite: false
    });

    const glowMat = new THREE.MeshStandardMaterial({
        color: 0x0055aa, emissive: 0x0088ff, emissiveIntensity: 0, transparent: true, opacity: 0, depthWrite: false
    });

    const wireGroup = new THREE.Group();
    const solidGroup = new THREE.Group();
    const glowGroup = new THREE.Group();
    
    systemGroup.add(wireGroup);
    systemGroup.add(solidGroup);
    systemGroup.add(glowGroup);

    tiers.forEach((t, i) => {
        const geom = new THREE.BoxGeometry(t.scale[0], t.scale[1], t.scale[2]);
        
        const edges = new THREE.EdgesGeometry(geom);
        const wire = new THREE.LineSegments(edges, wireMat.clone());
        wire.position.y = t.y;
        wireGroup.add(wire);

        const mesh = new THREE.Mesh(geom, solidMat);
        mesh.position.y = t.y;
        solidGroup.add(mesh);

        // Add a glowing core/strip in the center of each layer
        const glowGeom = new THREE.BoxGeometry(t.scale[0]*0.9, t.scale[1]*0.2, t.scale[2]*0.9);
        const glow = new THREE.Mesh(glowGeom, glowMat);
        glow.position.y = t.y;
        glowGroup.add(glow);

        // Data connection pillars between layers
        if (i < tiers.length - 1) {
            const pillarGeom = new THREE.CylinderGeometry(0.2, 0.2, 2.5);
            const p1 = new THREE.Mesh(pillarGeom, solidMat);
            p1.position.set(-t.scale[0]*0.3, t.y + 1.25, -t.scale[2]*0.3);
            solidGroup.add(p1);

            const p2 = new THREE.Mesh(pillarGeom, solidMat);
            p2.position.set(t.scale[0]*0.3, t.y + 1.25, t.scale[2]*0.3);
            solidGroup.add(p2);
        }
    });

    // ── Signal Packets (Deployment Phase) ──
    const signalGeom = new THREE.SphereGeometry(0.15, 8, 8);
    const signalMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 });
    const signals = [];
    for(let i=0; i<8; i++) {
        const sig = new THREE.Mesh(signalGeom, signalMat);
        systemGroup.add(sig);
        signals.push({ mesh: sig, timeOffset: Math.random() * Math.PI * 2 });
    }

    // ── Master Timeline Animation ──
    const tl = gsap.timeline({ repeat: -1, yoyo: true, repeatDelay: 1.5 });

    // 1. Particle Idea Phase
    tl.to(pMat, { opacity: 0.8, duration: 1.5, ease: "power1.inOut" }, 0);
    
    // 2. Network Formation
    tl.to(lineMat, { opacity: 0.4, duration: 1.5, ease: "power2.inOut" }, 1.0);
    
    // 3. Wireframe System
    wireGroup.children.forEach(w => {
        tl.to(w.material, { opacity: 0.8, duration: 1.5, ease: "power2.out" }, 2.0);
    });
    tl.to(lineMat, { opacity: 0.1, duration: 1.0 }, 3.0);
    tl.to(pMat, { opacity: 0.2, duration: 1.0 }, 3.0);

    // 4 & 5. Solid Architecture Build
    tl.to(solidMat, { opacity: 1, duration: 2.0, ease: "power2.inOut" }, 3.5)
      .set(solidMat, { depthWrite: true }, 4.5);
    
    // 6. Deployment & Live Signals
    tl.to(glowMat, { opacity: 0.9, duration: 1.5, ease: "power1.inOut" }, 4.5)
      .to(glowMat, { emissiveIntensity: 1.0, duration: 1.5, ease: "power1.in" }, 4.5)
      .to(signalMat, { opacity: 1, duration: 1.0 }, 5.0)
      .to(blueLight, { intensity: 2.5, duration: 1.5 }, 5.0);

    wireGroup.children.forEach(w => {
        tl.to(w.material, { opacity: 0.15, duration: 1.5 }, 5.0);
    });

    // 7. Light Sweep Final Polish
    tl.to(sweepLight, { intensity: 4, duration: 0.8 }, 6.5)
      .to(sweepLight.position, { x: 10, z: -10, duration: 3.0, ease: "sine.inOut" }, 6.5)
      .to(sweepLight, { intensity: 0, duration: 0.8 }, 8.7);

    // Continuous slow rotation
    gsap.to(systemGroup.rotation, {
        y: Math.PI * 0.25,
        duration: 12,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true
    });

    const clock = new THREE.Clock();
    function animate() {
        requestAnimationFrame(animate);
        const time = clock.getElapsedTime();

        // Particle subtle drift
        if (pMat.opacity > 0) {
            const pos = particles.geometry.attributes.position.array;
            for(let i=1; i<pCount*3; i+=3) {
                pos[i] += Math.sin(time + i) * 0.005;
            }
            particles.geometry.attributes.position.needsUpdate = true;
        }

        // Signals flowing up and down when visible
        if (signalMat.opacity > 0) {
            signals.forEach(sig => {
                sig.mesh.position.x = Math.sin(time * 2 + sig.timeOffset) * 2;
                sig.mesh.position.y = 2.5 + Math.sin(time * 3 + sig.timeOffset) * 3;
                sig.mesh.position.z = Math.cos(time * 2 + sig.timeOffset) * 2;
            });
        }

        renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
        width = window.innerWidth;
        height = window.innerHeight;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
    });
}

window.addEventListener('load', () => {
    setTimeout(initITAnimation, 100);
});
