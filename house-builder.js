// House Builder Animation Logic
function initHouseAnimation() {
    const container = document.getElementById('house-animation-container');
    if (!container) return;

    // Load Three.js and GSAP if not already present
    if (typeof THREE === 'undefined' || typeof gsap === 'undefined') {
        console.warn('Three.js or GSAP not loaded');
        return;
    }

    const scene = new THREE.Scene();
    // Removed fog to allow seamless transparent integration with website themes

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    
    // Get container dimensions
    let width = window.innerWidth;
    let height = window.innerHeight;
    
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // optimize
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    // Transparent background
    renderer.setClearColor(0x000000, 0); 
    container.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(13, 10, 16);
    camera.lookAt(0, 1.5, 0);

    // Soft Lighting
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.6);
    hemiLight.position.set(0, 20, 0);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(8, 15, 10);
    dirLight.castShadow = true;
    dirLight.shadow.camera.left = -10;
    dirLight.shadow.camera.right = 10;
    dirLight.shadow.camera.top = 10;
    dirLight.shadow.camera.bottom = -10;
    dirLight.shadow.camera.near = 0.1;
    dirLight.shadow.camera.far = 40;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    dirLight.shadow.bias = -0.001;
    scene.add(dirLight);

    // Dynamic materials for better contrast on any website background
    const isDarkTheme = document.documentElement.getAttribute('data-theme') === 'dark';
    
    // Core Materials
    const groundMat = new THREE.MeshStandardMaterial({ 
        color: isDarkTheme ? 0x1a1a24 : 0xffffff, 
        roughness: 0.9, 
        metalness: 0.1 
    });
    const dirtMat = new THREE.MeshStandardMaterial({ 
        color: isDarkTheme ? 0x0a0a10 : 0x1a1a24, 
        roughness: 1.0, 
        transparent: true, 
        opacity: 0 
    });
    const foundationMat = new THREE.MeshStandardMaterial({ color: 0x8892b0, roughness: 0.6 });
    const columnMat = new THREE.MeshStandardMaterial({ color: 0x112240, roughness: 0.3 });
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xf3f5f9, roughness: 0.2, transparent: true, opacity: 0, depthWrite: false });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x0a192f, roughness: 0.5 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x00d2ff, emissive: 0x0088ff, emissiveIntensity: 0.0, transparent: true, opacity: 0 });
    const edgeMat = new THREE.LineBasicMaterial({ color: 0x00d2ff, transparent: true, opacity: 0, linewidth: 2 });

    const group = new THREE.Group();
    scene.add(group);

    // 1. Empty Land (Ground Surface) - made slightly smaller to feel like a display base
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // 2. Digging Phase Area
    const dirtPatch = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 6.4), dirtMat);
    dirtPatch.rotation.x = -Math.PI / 2;
    dirtPatch.position.y = 0.01;
    dirtPatch.receiveShadow = true;
    group.add(dirtPatch);

    // 3. Foundation Stage
    const foundation = new THREE.Mesh(new THREE.BoxGeometry(6, 0.6, 6), foundationMat);
    foundation.position.y = -0.3; // Starts hidden
    foundation.castShadow = true;
    foundation.receiveShadow = true;
    group.add(foundation);

    // 4. Columns
    const columnsGroup = new THREE.Group();
    const colGeom = new THREE.BoxGeometry(0.5, 4.2, 0.5);
    colGeom.translate(0, 2.1, 0); 
    const positions = [
        [-2.8, 0, -2.8], [2.8, 0, -2.8],
        [-2.8, 0, 2.8], [2.8, 0, 2.8]
    ];
    positions.forEach(pos => {
        const col = new THREE.Mesh(colGeom, columnMat);
        col.position.set(...pos);
        col.castShadow = true;
        col.receiveShadow = true;
        columnsGroup.add(col);
    });
    columnsGroup.position.y = 0.3; 
    columnsGroup.scale.y = 0.001;
    group.add(columnsGroup);

    // 5. Structure Walls
    const wallGroup = new THREE.Group();
    const wallGeom = new THREE.BoxGeometry(5.4, 3.8, 5.4);
    wallGeom.translate(0, 1.9, 0);
    const walls = new THREE.Mesh(wallGeom, wallMat);
    walls.castShadow = true;
    walls.receiveShadow = true;
    
    const edges = new THREE.EdgesGeometry(wallGeom);
    const lines = new THREE.LineSegments(edges, edgeMat);
    walls.add(lines);

    // Windows setup
    const windowGeom = new THREE.PlaneGeometry(2.2, 2.6);
    const winFront = new THREE.Mesh(windowGeom, glassMat);
    winFront.position.set(0, 2, 2.71);
    walls.add(winFront);

    const winBack = new THREE.Mesh(windowGeom, glassMat);
    winBack.position.set(0, 2, -2.71);
    winBack.rotation.y = Math.PI;
    walls.add(winBack);

    const winSideGeom = new THREE.PlaneGeometry(1.4, 2.6);
    const winLeft = new THREE.Mesh(winSideGeom, glassMat);
    winLeft.position.set(-2.71, 2, 0);
    winLeft.rotation.y = -Math.PI / 2;
    walls.add(winLeft);

    const winRight = new THREE.Mesh(winSideGeom, glassMat);
    winRight.position.set(2.71, 2, 0);
    winRight.rotation.y = Math.PI / 2;
    walls.add(winRight);

    wallGroup.add(walls);
    wallGroup.position.y = 0.3; 
    wallGroup.scale.y = 0.001;
    group.add(wallGroup);

    // 6. Roof Assembly
    const roofGroup = new THREE.Group();
    const roofGeom = new THREE.ConeGeometry(5.2, 1.8, 4);
    roofGeom.rotateY(Math.PI / 4);
    roofGeom.translate(0, 0.9, 0);
    const roof = new THREE.Mesh(roofGeom, roofMat);
    roof.castShadow = true;
    roof.receiveShadow = true;
    roofGroup.add(roof);
    
    const roofRimGeom = new THREE.BoxGeometry(6.6, 0.3, 6.6);
    roofRimGeom.translate(0, 0.15, 0);
    const roofRim = new THREE.Mesh(roofRimGeom, roofMat);
    roofRim.castShadow = true;
    roofGroup.add(roofRim);

    roofGroup.position.y = 10; 
    roofGroup.visible = false;
    group.add(roofGroup);

    // 7. Tech Dust Particles
    const particleCount = 150;
    const pGeom = new THREE.BufferGeometry();
    const pPos = new Float32Array(particleCount * 3);
    const pVel = [];
    for(let i=0; i<particleCount; i++) {
        pPos[i*3] = (Math.random() - 0.5) * 10;
        pPos[i*3+1] = Math.random() * 3;
        pPos[i*3+2] = (Math.random() - 0.5) * 10;
        pVel.push({
            y: Math.random() * 0.02 + 0.005,
            x: (Math.random() - 0.5) * 0.01,
            z: (Math.random() - 0.5) * 0.01
        });
    }
    pGeom.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({ color: 0x00d2ff, size: 0.06, transparent: true, opacity: 0, blending: THREE.AdditiveBlending });
    const particles = new THREE.Points(pGeom, pMat);
    group.add(particles);

    // Timeline Animation
    const tl = gsap.timeline({ repeat: -1, yoyo: true, repeatDelay: 1.5 });
    
    tl.to(dirtMat, { opacity: 0.9, duration: 1, ease: "power2.inOut" }, 0.5)
      .to(pMat, { opacity: 0.6, duration: 0.8, ease: "power1.inOut" }, 0.5);

    tl.to(foundation.position, { y: 0.3, duration: 1.2, ease: "back.out(1.5)" }, 1.5);
    tl.to(columnsGroup.scale, { y: 1, duration: 1.2, ease: "power3.inOut" }, 2.5);

    tl.to(wallGroup.scale, { y: 1, duration: 1.5, ease: "power2.inOut" }, 3.5)
      .to(wallMat, { opacity: 1, duration: 1, ease: "power1.inOut" }, 3.8)
      .to(edgeMat, { opacity: 0.8, duration: 1.2, ease: "power1.inOut" }, 3.8)
      .set(wallMat, { depthWrite: true }, 4.5);

    tl.set(roofGroup, { visible: true }, 4.0)
      .to(roofGroup.position, { y: 4.1, duration: 1.5, ease: "bounce.out" }, 4.5)
      .to(pMat, { opacity: 0, duration: 1, ease: "power1.inOut" }, 4.5);

    tl.to(glassMat, { opacity: 0.85, duration: 1, ease: "power2.inOut" }, 5.5)
      .to(glassMat, { emissiveIntensity: 0.7, duration: 1, ease: "power1.inOut" }, 5.5)
      .to(dirLight.position, { x: 12, y: 15, z: -5, duration: 2.5, ease: "power1.inOut" }, 4.5) 
      .to(edgeMat, { opacity: 0, duration: 1.5, ease: "power1.inOut" }, 6.0);

    gsap.to(camera.position, {
        x: 10, y: 7, z: 14,
        duration: 9,
        ease: "power1.inOut",
        repeat: -1,
        yoyo: true
    });

    const clock = new THREE.Clock();
    function animate() {
        requestAnimationFrame(animate);
        
        if (pMat.opacity > 0) {
            const positions = particles.geometry.attributes.position.array;
            for(let i=0; i<particleCount; i++) {
                positions[i*3] += pVel[i].x;
                positions[i*3+1] += pVel[i].y;
                positions[i*3+2] += pVel[i].z;
                if(positions[i*3+1] > 8) positions[i*3+1] = 0;
            }
            particles.geometry.attributes.position.needsUpdate = true;
        }

        const time = clock.getElapsedTime();
        group.position.y = Math.sin(time * 0.8) * 0.05;

        renderer.render(scene, camera);
    }
    animate();

    // Theme observer handles ground color swap dynamically
    const observer = new MutationObserver(() => {
        const dark = document.documentElement.getAttribute('data-theme') === 'dark';
        groundMat.color.setHex(dark ? 0x1a1a24 : 0xffffff);
        dirtMat.color.setHex(dark ? 0x0a0a10 : 0x1a1a24);
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });

    window.addEventListener('resize', () => {
        width = window.innerWidth;
        height = window.innerHeight;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
    });
}

// Make sure to init carefully, ThreeJS and GSAP might load slightly later if deferred
window.addEventListener('load', () => {
    setTimeout(initHouseAnimation, 100);
});
