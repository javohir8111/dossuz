// Register ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

document.addEventListener('DOMContentLoaded', () => {
    // Media Elements
    const bgMusic = document.getElementById('bg-music');
    const vid1 = document.getElementById('vid1');
    const vid2 = document.getElementById('vid2');
    
    // UI Elements
    const tapToEnter = document.getElementById('tap-to-enter');
    const introOverlay = document.getElementById('intro-overlay');
    const mainContent = document.getElementById('main-content');
    const muteToggle = document.getElementById('mute-toggle');
    const muteIcon = document.getElementById('mute-icon');
    const boglanishBtn = document.getElementById('boglanish-btn');

    let isMuted = false;

    // --- 1. INITIAL ENTRY SEQUENCE ---
    tapToEnter.addEventListener('click', () => {
        // Hide entry screen
        tapToEnter.classList.add('opacity-0', 'pointer-events-none');
        setTimeout(() => tapToEnter.style.display = 'none', 1000);

        // Start Media
        bgMusic.volume = 0.5;
        bgMusic.play().catch(e => console.warn("Audio play failed:", e));
        vid1.play().catch(e => console.warn("Video 1 play failed:", e));

        // Animate Intro Text
        gsap.to(['#intro-title', '#intro-subtitle', '#boglanish-btn'], {
            y: 0,
            opacity: 1,
            duration: 1.5,
            stagger: 0.3,
            ease: 'power3.out',
            delay: 0.5
        });
    });

    // --- 2. VIDEO TRANSITION ---
    vid1.addEventListener('ended', () => {
        vid1.classList.remove('opacity-100');
        vid1.classList.add('opacity-0');
        
        vid2.classList.remove('opacity-0');
        vid2.classList.add('opacity-100');
        vid2.play().catch(e => console.warn("Video 2 play failed:", e));
    });

    // --- 3. MUTE TOGGLE ---
    muteToggle.addEventListener('click', () => {
        isMuted = !isMuted;
        bgMusic.muted = isMuted;
        
        if (isMuted) {
            muteIcon.classList.remove('ph-speaker-high');
            muteIcon.classList.add('ph-speaker-slash');
        } else {
            muteIcon.classList.remove('ph-speaker-slash');
            muteIcon.classList.add('ph-speaker-high');
        }
    });

    // --- 4. ENTER MAIN EXPERIENCE ---
    boglanishBtn.addEventListener('click', () => {
        // Fade out intro
        introOverlay.style.transform = 'translateY(-100%)';
        setTimeout(() => introOverlay.style.display = 'none', 1500);

        // Fade in main
        mainContent.classList.remove('hidden');
        setTimeout(() => {
            mainContent.classList.remove('opacity-0');
            initThreeJS();
            initScrollAnimations();
        }, 100);
    });

    // --- 5. THREE.JS LUXURY SHOWROOM ---
    let scene, camera, renderer, objects = [];

    function initThreeJS() {
        const canvas = document.getElementById('webgl-canvas');
        
        scene = new THREE.Scene();
        // Fog for depth
        scene.fog = new THREE.FogExp2(0x050505, 0.05);

        camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.z = 5;

        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        // Lights
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        scene.add(ambientLight);

        const goldLight = new THREE.PointLight(0xD4AF37, 2, 50);
        goldLight.position.set(2, 3, 2);
        scene.add(goldLight);

        const whiteLight = new THREE.PointLight(0xffffff, 1, 50);
        whiteLight.position.set(-2, -3, 2);
        scene.add(whiteLight);

        // Materials
        const darkMaterial = new THREE.MeshStandardMaterial({ 
            color: 0x111111, 
            roughness: 0.2, 
            metalness: 0.8 
        });
        
        const goldMaterial = new THREE.MeshStandardMaterial({ 
            color: 0xD4AF37, 
            roughness: 0.3, 
            metalness: 1.0 
        });

        // Create elegant floating objects
        const geometries = [
            new THREE.IcosahedronGeometry(1, 0),
            new THREE.TorusGeometry(0.8, 0.2, 16, 100),
            new THREE.OctahedronGeometry(0.8, 0)
        ];

        for (let i = 0; i < 15; i++) {
            const geo = geometries[Math.floor(Math.random() * geometries.length)];
            const mat = Math.random() > 0.8 ? goldMaterial : darkMaterial;
            
            const mesh = new THREE.Mesh(geo, mat);
            
            // Random positioning around the camera
            mesh.position.x = (Math.random() - 0.5) * 15;
            mesh.position.y = (Math.random() - 0.5) * 15;
            mesh.position.z = (Math.random() - 0.5) * 10 - 5;
            
            mesh.rotation.x = Math.random() * Math.PI;
            mesh.rotation.y = Math.random() * Math.PI;

            // Custom properties for animation
            mesh.userData = {
                rotationSpeedX: (Math.random() - 0.5) * 0.01,
                rotationSpeedY: (Math.random() - 0.5) * 0.01,
                floatSpeed: (Math.random() * 0.01) + 0.005,
                floatOffset: Math.random() * Math.PI * 2
            };

            scene.add(mesh);
            objects.push(mesh);
        }

        // Handle Resize
        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });

        // Mouse Parallax
        let mouseX = 0;
        let mouseY = 0;
        let targetX = 0;
        let targetY = 0;
        const windowHalfX = window.innerWidth / 2;
        const windowHalfY = window.innerHeight / 2;

        document.addEventListener('mousemove', (event) => {
            mouseX = (event.clientX - windowHalfX) * 0.001;
            mouseY = (event.clientY - windowHalfY) * 0.001;
        });

        // Animation Loop
        const clock = new THREE.Clock();
        
        function animate() {
            requestAnimationFrame(animate);
            const time = clock.getElapsedTime();

            targetX = mouseX * 2;
            targetY = mouseY * 2;
            
            camera.position.x += (targetX - camera.position.x) * 0.05;
            camera.position.y += (-targetY - camera.position.y) * 0.05;
            camera.lookAt(scene.position);

            objects.forEach(obj => {
                obj.rotation.x += obj.userData.rotationSpeedX;
                obj.rotation.y += obj.userData.rotationSpeedY;
                obj.position.y += Math.sin(time * obj.userData.floatSpeed + obj.userData.floatOffset) * 0.002;
            });

            renderer.render(scene, camera);
        }
        
        animate();
    }

    // --- 6. SCROLL ANIMATIONS (GSAP) ---
    function initScrollAnimations() {
        // Parallax background text
        gsap.to('#bg-text', {
            yPercent: -50,
            ease: "none",
            scrollTrigger: {
                trigger: "#main-content",
                start: "top top",
                end: "bottom bottom",
                scrub: 1
            }
        });

        // Fade in about text
        gsap.from('.about-text', {
            scrollTrigger: {
                trigger: '#about',
                start: 'top 70%',
            },
            y: 50,
            opacity: 0,
            duration: 1.5,
            ease: 'power3.out'
        });

        // Fade in contact items
        gsap.from('.contact-title', {
            scrollTrigger: {
                trigger: '#contact',
                start: 'top 75%',
            },
            y: 30,
            opacity: 0,
            duration: 1,
            ease: 'power3.out'
        });

        gsap.from('.contact-item, .social-icon', {
            scrollTrigger: {
                trigger: '#contact',
                start: 'top 60%',
            },
            y: 30,
            opacity: 0,
            duration: 0.8,
            stagger: 0.1,
            ease: 'power3.out'
        });

        // Map container reveal
        gsap.from('.map-container', {
            scrollTrigger: {
                trigger: '#contact',
                start: 'top 50%',
            },
            scale: 0.95,
            opacity: 0,
            duration: 1.5,
            ease: 'power3.out'
        });

        // Tie ThreeJS Camera Z to scroll
        ScrollTrigger.create({
            trigger: "body",
            start: "top top",
            end: "bottom bottom",
            onUpdate: (self) => {
                if(camera) {
                    // Move camera through the objects on scroll
                    gsap.to(camera.position, {
                        z: 5 - (self.progress * 10),
                        duration: 0.5,
                        overwrite: 'auto'
                    });
                }
            }
        });
    }
});
