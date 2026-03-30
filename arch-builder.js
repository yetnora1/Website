// Arch Builder Animation Logic
function initArchAnimation() {
    const container = document.getElementById('arch-animation-container');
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

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(16, 14, 18);
    camera.lookAt(0, 4, 0);

    const ambient = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambient);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(10, 20, 15);
    scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight(0xaaccff, 0.5);
    fillLight.position.set(-15, 10, -10);
    scene.add(fillLight);

    const sweepLight = new THREE.PointLight(0xffffff, 0, 25);
    sweepLight.position.set(-12, 5, 12);
    scene.add(sweepLight);

    const buildingGroup = new THREE.Group();
    buildingGroup.position.y = -1; 
    scene.add(buildingGroup);

    const parts = [
        { geom: new THREE.BoxGeometry(10, 0.4, 10), pos: [0, 0.2, 0] },
        { geom: new THREE.BoxGeometry(2.5, 12, 2.5), pos: [0, 6, -1.5] },
        { geom: new THREE.BoxGeometry(7, 3.5, 5), pos: [0, 2.15, 2.5] },
        { geom: new THREE.BoxGeometry(9, 2, 4), pos: [-2.5, 9, 1.5] }
    ];

    const isDarkTheme = document.documentElement.getAttribute('data-theme') === 'dark';

    const lineMat = new THREE.LineDashedMaterial({
        color: 0x00d2ff,
        linewidth: 1,
        dashSize: 40,
        gapSize: 40,
        transparent: true,
        opacity: 1
    });

    const wireMat = new THREE.MeshBasicMaterial({
        color: 0x00d2ff,
        wireframe: true,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending
    });

    const structMat = new THREE.MeshStandardMaterial({
        color: 0x111620,
        metalness: 0.8,
        roughness: 0.3,
        transparent: true,
        opacity: 0
    });

    const facadeMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.1,
        metalness: 0.1,
        transparent: true,
        opacity: 0,
        depthWrite: false
    });

    const glassMat = new THREE.MeshStandardMaterial({
        color: 0x00aaff,
        emissive: 0x0055aa,
        emissiveIntensity: 0,
        transparent: true,
        opacity: 0,
        depthWrite: false
    });

    const gridHelper = new THREE.GridHelper(14, 14, 0x00d2ff, 0x00d2ff);
    gridHelper.position.y = 0.41;
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = 0;
    gridHelper.material.blending = THREE.AdditiveBlending;
    buildingGroup.add(gridHelper);

    const linesGroup = new THREE.Group();
    const wireGroup = new THREE.Group();
    const structGroup = new THREE.Group();
    const facadeGroup = new THREE.Group();
    const glassGroup = new THREE.Group();

    buildingGroup.add(linesGroup);
    buildingGroup.add(wireGroup);
    buildingGroup.add(structGroup);
    buildingGroup.add(facadeGroup);
    buildingGroup.add(glassGroup);

    parts.forEach(part => {
        const edges = new THREE.EdgesGeometry(part.geom);
        const line = new THREE.LineSegments(edges, lineMat.clone());
        line.computeLineDistances();
        line.material.dashOffset = 40;
        line.position.set(...part.pos);
        linesGroup.add(line);

        const wireMesh = new THREE.Mesh(part.geom, wireMat);
        wireMesh.position.set(...part.pos);
        wireMesh.scale.set(0.99, 0.99, 0.99);
        wireGroup.add(wireMesh);

        const structMesh = new THREE.Mesh(part.geom, structMat);
        structMesh.position.set(...part.pos);
        structMesh.scale.set(0.95, 0.95, 0.95);
        structGroup.add(structMesh);

        const facadeMesh = new THREE.Mesh(part.geom, facadeMat);
        facadeMesh.position.set(...part.pos);
        facadeGroup.add(facadeMesh);
    });

    const win1 = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 3.3), glassMat);
    win1.position.set(0, 2.15, 5.01);
    glassGroup.add(win1);

    const win2 = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 1.8), glassMat);
    win2.position.set(-2.5, 9, 3.51);
    glassGroup.add(win2);

    const pCount = 120;
    const pGeom = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    for(let i=0; i<pCount*3; i+=3) {
        pPos[i] = (Math.random() - 0.5) * 12;
        pPos[i+1] = Math.random() * 8;
        pPos[i+2] = (Math.random() - 0.5) * 12;
    }
    pGeom.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({ 
        color: 0x00d2ff, size: 0.12, transparent: true, opacity: 0, blending: THREE.AdditiveBlending 
    });
    const particles = new THREE.Points(pGeom, pMat);
    buildingGroup.add(particles);

    const tl = gsap.timeline({ repeat: -1, yoyo: true, repeatDelay: 1.5 });

    tl.to(gridHelper.material, { opacity: 0.3, duration: 1, ease: "power1.inOut" }, 0);
    linesGroup.children.forEach(line => {
        tl.to(line.material, { dashOffset: 0, duration: 2.5, ease: "power2.inOut" }, 0.2);
    });
    tl.to(pMat, { opacity: 0.8, duration: 1 }, 1);

    tl.to(wireMat, { opacity: 0.5, duration: 1.5, ease: "power1.inOut" }, 2.5);
    tl.to(gridHelper.material, { opacity: 0, duration: 1 }, 3);

    tl.to(structMat, { opacity: 1, duration: 1.5, ease: "power2.inOut" }, 3.5);

    tl.to(facadeMat, { opacity: 1, duration: 2, ease: "power2.inOut" }, 5)
      .set(facadeMat, { depthWrite: true }, 6)
      .to(wireMat, { opacity: 0, duration: 1 }, 6)
      .to(linesGroup.children.map(c => c.material), { opacity: 0.15, duration: 1 }, 6);

    tl.to(glassMat, { opacity: 0.85, duration: 1.5, ease: "power2.out" }, 6.5)
      .to(glassMat, { emissiveIntensity: 0.6, duration: 1.5, ease: "power1.in" }, 6.5)
      .to(pMat, { opacity: 0, duration: 1.5 }, 7.5);

    tl.to(sweepLight, { intensity: 3, duration: 0.5 }, 7.5)
      .to(sweepLight.position, { x: 12, z: -12, duration: 2.5, ease: "sine.inOut" }, 7.5)
      .to(sweepLight, { intensity: 0, duration: 0.5 }, 9.5);

    gsap.to(buildingGroup.rotation, {
        y: Math.PI * 0.15,
        duration: 11,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true
    });

    const clock = new THREE.Clock();
    function animate() {
        requestAnimationFrame(animate);

        if (pMat.opacity > 0) {
            const pos = particles.geometry.attributes.position.array;
            for(let i=1; i<pCount*3; i+=3) {
                pos[i] += 0.015;
                if (pos[i] > 10) pos[i] = -1;
            }
            particles.geometry.attributes.position.needsUpdate = true;
        }

        buildingGroup.position.y = -1 + Math.sin(clock.getElapsedTime()) * 0.1;

        renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
        width = container.clientWidth;
        height = container.clientHeight;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
    });
}

window.addEventListener('load', () => {
    setTimeout(initArchAnimation, 100);
});
