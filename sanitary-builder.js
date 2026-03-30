// Sanitary Engineering Builder Animation Logic
function initSanitaryAnimation() {
    const container = document.getElementById('sanitary-animation-container');
    if (!container) return;

    if (typeof THREE === 'undefined' || typeof gsap === 'undefined') {
        console.warn('Three.js or GSAP not loaded');
        return;
    }

    const scene = new THREE.Scene();
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    
    let width = window.innerWidth;
    let height = window.innerHeight;
    
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0); 
    container.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(12, 10, 16);
    camera.lookAt(0, 0, 0);

    const ambient = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambient);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(10, 20, 15);
    scene.add(dirLight);

    const blueLight = new THREE.PointLight(0x00e5ff, 0, 20);
    blueLight.position.set(0, 0, 0);
    scene.add(blueLight);

    const systemGroup = new THREE.Group();
    systemGroup.position.y = -1;
    scene.add(systemGroup);

    // ── Node Definitions ──
    const nodes = {
        A: new THREE.Vector3(0, -3, 0),
        B: new THREE.Vector3(0, 0, 0),
        C: new THREE.Vector3(0, 3, 0),
        D: new THREE.Vector3(4, 0, 0),
        E: new THREE.Vector3(4, 2, 0),
        F: new THREE.Vector3(4, 0, 3),
        G: new THREE.Vector3(-3, 0, 0),
        H: new THREE.Vector3(-3, 3, 0),
        I: new THREE.Vector3(0, 3, -3),
        J: new THREE.Vector3(-2, 3, -3)
    };

    const links = [
        ['A', 'B'], ['B', 'C'], ['B', 'D'], ['D', 'E'], 
        ['D', 'F'], ['B', 'G'], ['G', 'H'], ['C', 'I'], ['I', 'J']
    ];

    const endpoints = ['E', 'F', 'H', 'J', 'C'];

    // ── Materials ──
    const pathMat = new THREE.LineBasicMaterial({
        color: 0x00aaff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending
    });

    const isDarkTheme = document.documentElement.getAttribute('data-theme') === 'dark';
    
    const pipeMat = new THREE.MeshStandardMaterial({
        color: isDarkTheme ? 0x223344 : 0xe0e5ec,
        metalness: 0.7, roughness: 0.2,
        transparent: true, opacity: 0, depthWrite: false
    });

    const jointMat = new THREE.MeshStandardMaterial({
        color: isDarkTheme ? 0x111111 : 0xaaaaaa,
        metalness: 0.9, roughness: 0.3,
        transparent: true, opacity: 0, depthWrite: false
    });

    const fixtureMat = new THREE.MeshStandardMaterial({
        color: 0xffffff, metalness: 0.1, roughness: 0.1,
        transparent: true, opacity: 0, depthWrite: false
    });

    const flowMat = new THREE.MeshBasicMaterial({
        color: 0x00e5ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending
    });

    // ── Pre-build Components ──
    const pathsGroup = new THREE.Group();
    const pipesGroup = new THREE.Group();
    const jointsGroup = new THREE.Group();
    const fixturesGroup = new THREE.Group();
    const flowsGroup = new THREE.Group();

    systemGroup.add(pathsGroup);
    systemGroup.add(pipesGroup);
    systemGroup.add(jointsGroup);
    systemGroup.add(fixturesGroup);
    systemGroup.add(flowsGroup);

    // 1. Build Thin Paths
    links.forEach(link => {
        const p1 = nodes[link[0]];
        const p2 = nodes[link[1]];
        const geom = new THREE.BufferGeometry().setFromPoints([p1, p2]);
        const line = new THREE.Line(geom, pathMat);
        pathsGroup.add(line);
    });

    // 2. Build Cylindrical Pipes & Flow Indicator
    const pipes = [];
    links.forEach(link => {
        const p1 = nodes[link[0]];
        const p2 = nodes[link[1]];
        const dist = p1.distanceTo(p2);
        
        // Pipe
        const geom = new THREE.CylinderGeometry(0.2, 0.2, dist, 16);
        geom.translate(0, dist/2, 0); // Origin at bottom
        const pipe = new THREE.Mesh(geom, pipeMat);
        pipe.position.copy(p1);
        pipe.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), p2.clone().sub(p1).normalize());
        pipe.scale.y = 0.001; // Start collapsed
        pipesGroup.add(pipe);
        pipes.push({ mesh: pipe, origScale: 1 });

        // Internal Flow indicator (slightly thinner cylinder with emissive material)
        const flowGeom = new THREE.CylinderGeometry(0.12, 0.12, dist, 8);
        flowGeom.translate(0, dist/2, 0);
        const flow = new THREE.Mesh(flowGeom, flowMat);
        flow.position.copy(p1);
        flow.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), p2.clone().sub(p1).normalize());
        flow.scale.y = 0.001;
        flowsGroup.add(flow);
        pipes.push({ mesh: flow, isFlow: true, origScale: 1 });
    });

    // 3. Build Joints
    const joints = [];
    Object.keys(nodes).forEach(key => {
        const pos = nodes[key];
        const geom = new THREE.SphereGeometry(0.32, 16, 16);
        const joint = new THREE.Mesh(geom, jointMat);
        joint.position.copy(pos);
        joint.scale.set(0.001, 0.001, 0.001);
        jointsGroup.add(joint);
        joints.push(joint);
    });

    // 4. Build Abstract Fixtures at endpoints
    const fixtures = [];
    endpoints.forEach(key => {
        const pos = nodes[key];
        const geom = new THREE.BoxGeometry(1.2, 0.8, 1.2);
        const fixture = new THREE.Mesh(geom, fixtureMat);
        fixture.position.copy(pos);
        fixture.position.y += 0.4; // Rest on the pipe end
        fixture.scale.set(0.001, 0.001, 0.001);
        fixturesGroup.add(fixture);
        fixtures.push(fixture);

        // Add a drain hole
        const drainGeom = new THREE.CircleGeometry(0.15, 16);
        const drainMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
        const drain = new THREE.Mesh(drainGeom, drainMat);
        drain.rotation.x = -Math.PI / 2;
        drain.position.set(0, 0.41, 0);
        fixture.add(drain);
    });

    // ── Water Flow Particles (Phase 1) ──
    const pCount = 30;
    const pGeom = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    const pMat = new THREE.PointsMaterial({ 
        color: 0x00d2ff, size: 0.25, transparent: true, opacity: 0, blending: THREE.AdditiveBlending 
    });
    for(let i=0; i<pCount*3; i++) pPos[i] = 0; // Init at origin
    pGeom.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const particles = new THREE.Points(pGeom, pMat);
    systemGroup.add(particles);

    // Particle logic
    const particleData = [];
    for(let i=0; i<pCount; i++) {
        // Assign a random valid path sequence
        const sequences = [
            ['A', 'B', 'C', 'I', 'J'],
            ['A', 'B', 'D', 'E'],
            ['A', 'B', 'D', 'F'],
            ['A', 'B', 'G', 'H']
        ];
        particleData.push({
            seq: sequences[Math.floor(Math.random() * sequences.length)],
            progress: Math.random() * 3, // Initial spread
            speed: 0.6 + Math.random() * 0.4 
        });
    }

    // ── Master Timeline Animation ──
    const tl = gsap.timeline({ repeat: -1, yoyo: true, repeatDelay: 1.5 });

    // 1. Water flow concept (particles appear)
    tl.to(pMat, { opacity: 0.8, duration: 1.5, ease: "power1.inOut" }, 0);
    
    // 2. Pipe path formation
    tl.to(pathMat, { opacity: 0.5, duration: 1.5, ease: "power2.inOut" }, 1.5);

    // 3. Pipe creation (Extrude)
    tl.to(pipeMat, { opacity: 1, duration: 0.5 }, 2.5);
    tl.to(pipeMat, { depthWrite: true, duration: 0 }, 3.0);
    pipes.forEach(p => {
        if (!p.isFlow) {
            tl.to(p.mesh.scale, { y: p.origScale, duration: 1.5, ease: "power2.inOut" }, 3.0);
        }
    });

    // 4. System assembly (Joints)
    tl.to(jointMat, { opacity: 1, duration: 0.5 }, 3.5);
    tl.to(jointMat, { depthWrite: true, duration: 0 }, 4.0);
    joints.forEach(j => {
        tl.to(j.scale, { x: 1, y: 1, z: 1, duration: 1.0, ease: "back.out(1.5)" }, 4.0);
    });

    // 5. Fixtures integration
    tl.to(fixtureMat, { opacity: 1, duration: 0.5 }, 4.5);
    tl.to(fixtureMat, { depthWrite: true, duration: 0 }, 5.0);
    fixtures.forEach(f => {
        tl.to(f.scale, { x: 1, y: 1, z: 1, duration: 1.2, ease: "power3.out" }, 5.0);
    });

    // 6. Active flow system
    tl.to(flowMat, { opacity: 0.7, duration: 1.0 }, 5.5);
    pipes.forEach(p => {
        if (p.isFlow) {
            tl.to(p.mesh.scale, { y: p.origScale, duration: 1.0, ease: "power1.inOut" }, 5.5);
        }
    });
    tl.to(blueLight, { intensity: 3, duration: 1.5 }, 5.5);
    
    // 7. Polish & Cleanup paths
    tl.to(pathMat, { opacity: 0.1, duration: 1.0 }, 6.0);
    tl.to(pMat, { opacity: 0, duration: 1.0 }, 6.0); // Hide external particles to focus on glowing pipes

    // Continuous slow rotation
    gsap.to(systemGroup.rotation, {
        y: Math.PI * 0.2,
        duration: 10,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true
    });

    const clock = new THREE.Clock();
    function animate() {
        requestAnimationFrame(animate);
        const dt = clock.getDelta();

        // Update particle positions along paths
        if (pMat.opacity > 0) {
            const posArray = particles.geometry.attributes.position.array;
            particleData.forEach((pd, idx) => {
                pd.progress += pd.speed * dt;
                const totalNodes = pd.seq.length;
                
                // Wrap progress
                if (pd.progress >= totalNodes - 1) pd.progress = 0;
                
                const curIdx = Math.floor(pd.progress);
                const nextIdx = Math.min(curIdx + 1, totalNodes - 1);
                
                const p1 = nodes[pd.seq[curIdx]];
                const p2 = nodes[pd.seq[nextIdx]];
                const t = pd.progress - curIdx;
                
                // Lerp between nodes
                posArray[idx*3] = p1.x + (p2.x - p1.x) * t;
                posArray[idx*3+1] = p1.y + (p2.y - p1.y) * t;
                posArray[idx*3+2] = p1.z + (p2.z - p1.z) * t;
            });
            particles.geometry.attributes.position.needsUpdate = true;
        }

        // Pulse the internal flow
        if (flowMat.opacity > 0) {
            flowMat.color.setHSL(0.5, 1.0, 0.5 + Math.sin(clock.elapsedTime * 6) * 0.2);
        }

        renderer.render(scene, camera);
    }
    animate();

    // Handle Resize
    window.addEventListener('resize', () => {
        width = window.innerWidth;
        height = window.innerHeight;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
    });
}

window.addEventListener('load', () => {
    setTimeout(initSanitaryAnimation, 100);
});
