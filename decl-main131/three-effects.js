// Three.js 3D Effects for South Side Website

class ThreeJSBackground {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.particles = [];
        this.geometries = [];
        this.mouse = { x: 0, y: 0 };
        this.windowHalf = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
        
        this.init();
        this.animate();
        this.addEventListeners();
    }

    init() {
        // Create scene
        this.scene = new THREE.Scene();
        
        // Create camera
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            1,
            1000
        );
        this.camera.position.z = 400;

        // Create renderer
        this.renderer = new THREE.WebGLRenderer({ 
            alpha: true,
            antialias: true 
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setClearColor(0x000000, 0);
        
        // Add renderer to hero section
        const heroSection = document.querySelector('.hero');
        const canvas = this.renderer.domElement;
        canvas.style.position = 'absolute';
        canvas.style.top = '0';
        canvas.style.left = '0';
        canvas.style.zIndex = '-1';
        canvas.style.pointerEvents = 'none';
        heroSection.appendChild(canvas);

        // Create particles
        this.createParticleSystem();
        this.createFloatingGeometries();
    }

    createParticleSystem() {
        const particleCount = 1000;
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        const sizes = new Float32Array(particleCount);

        const color = new THREE.Color();

        for (let i = 0; i < particleCount; i++) {
            const i3 = i * 3;
            
            // Positions
            positions[i3] = (Math.random() - 0.5) * 2000;
            positions[i3 + 1] = (Math.random() - 0.5) * 2000;
            positions[i3 + 2] = (Math.random() - 0.5) * 2000;

            // Colors (purple gradient)
            const hue = 0.75 + Math.random() * 0.1; // Purple range
            const saturation = 0.5 + Math.random() * 0.5;
            const lightness = 0.3 + Math.random() * 0.4;
            
            color.setHSL(hue, saturation, lightness);
            colors[i3] = color.r;
            colors[i3 + 1] = color.g;
            colors[i3 + 2] = color.b;

            // Sizes
            sizes[i] = Math.random() * 3 + 1;
        }

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

        const material = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 }
            },
            vertexShader: `
                attribute float size;
                attribute vec3 color;
                varying vec3 vColor;
                uniform float time;
                
                void main() {
                    vColor = color;
                    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                    
                    // Add floating animation
                    mvPosition.y += sin(time * 0.001 + position.x * 0.01) * 10.0;
                    mvPosition.x += cos(time * 0.001 + position.z * 0.01) * 5.0;
                    
                    gl_PointSize = size * (300.0 / -mvPosition.z);
                    gl_Position = projectionMatrix * mvPosition;
                }
            `,
            fragmentShader: `
                varying vec3 vColor;
                
                void main() {
                    float distance = length(gl_PointCoord - vec2(0.5));
                    if (distance > 0.5) discard;
                    
                    float alpha = 1.0 - distance * 2.0;
                    gl_FragColor = vec4(vColor, alpha * 0.8);
                }
            `,
            transparent: true,
            vertexColors: true
        });

        this.particleSystem = new THREE.Points(geometry, material);
        this.scene.add(this.particleSystem);
    }

    createFloatingGeometries() {
        const geometryTypes = [
            new THREE.BoxGeometry(20, 20, 20),
            new THREE.SphereGeometry(15, 16, 16),
            new THREE.ConeGeometry(10, 30, 8),
            new THREE.OctahedronGeometry(15)
        ];

        const materials = [
            new THREE.MeshBasicMaterial({ 
                color: 0x8b5cf6, 
                wireframe: true,
                transparent: true,
                opacity: 0.3
            }),
            new THREE.MeshBasicMaterial({ 
                color: 0xc4b5fd, 
                wireframe: true,
                transparent: true,
                opacity: 0.2
            })
        ];

        for (let i = 0; i < 15; i++) {
            const geometry = geometryTypes[Math.floor(Math.random() * geometryTypes.length)];
            const material = materials[Math.floor(Math.random() * materials.length)];
            const mesh = new THREE.Mesh(geometry, material);

            mesh.position.x = (Math.random() - 0.5) * 1000;
            mesh.position.y = (Math.random() - 0.5) * 1000;
            mesh.position.z = (Math.random() - 0.5) * 500;

            mesh.rotation.x = Math.random() * Math.PI;
            mesh.rotation.y = Math.random() * Math.PI;
            mesh.rotation.z = Math.random() * Math.PI;

            // Add custom properties for animation
            mesh.userData = {
                rotationSpeed: {
                    x: (Math.random() - 0.5) * 0.02,
                    y: (Math.random() - 0.5) * 0.02,
                    z: (Math.random() - 0.5) * 0.02
                },
                floatSpeed: Math.random() * 0.01 + 0.005,
                floatRange: Math.random() * 50 + 25
            };

            this.geometries.push(mesh);
            this.scene.add(mesh);
        }
    }

    addEventListeners() {
        window.addEventListener('resize', () => this.onWindowResize(), false);
        document.addEventListener('mousemove', (event) => this.onMouseMove(event), false);
        
        // Add scroll effect
        window.addEventListener('scroll', () => {
            const scrollY = window.pageYOffset;
            this.camera.position.y = scrollY * 0.1;
            this.camera.rotation.x = scrollY * 0.0001;
        });
    }

    onWindowResize() {
        this.windowHalf.x = window.innerWidth / 2;
        this.windowHalf.y = window.innerHeight / 2;

        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();

        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    onMouseMove(event) {
        this.mouse.x = (event.clientX - this.windowHalf.x) * 0.1;
        this.mouse.y = (event.clientY - this.windowHalf.y) * 0.1;
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        const time = Date.now();

        // Update particle system
        if (this.particleSystem && this.particleSystem.material.uniforms) {
            this.particleSystem.material.uniforms.time.value = time;
            this.particleSystem.rotation.y += 0.0005;
        }

        // Update floating geometries
        this.geometries.forEach((mesh, index) => {
            // Rotation
            mesh.rotation.x += mesh.userData.rotationSpeed.x;
            mesh.rotation.y += mesh.userData.rotationSpeed.y;
            mesh.rotation.z += mesh.userData.rotationSpeed.z;

            // Floating animation
            mesh.position.y += Math.sin(time * mesh.userData.floatSpeed + index) * 0.5;
        });

        // Camera mouse interaction
        this.camera.position.x += (this.mouse.x - this.camera.position.x) * 0.05;
        this.camera.position.y += (-this.mouse.y - this.camera.position.y) * 0.05;
        this.camera.lookAt(this.scene.position);

        this.renderer.render(this.scene, this.camera);
    }
}

// Initialize 3D background when page loads
document.addEventListener('DOMContentLoaded', () => {
    // Load Three.js library if not already loaded
    if (typeof THREE === 'undefined') {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
        script.onload = () => {
            // Initialize 3D background after Three.js loads
            new ThreeJSBackground();
        };
        document.head.appendChild(script);
    } else {
        new ThreeJSBackground();
    }
});

// Add 3D hover effects to feature cards
document.addEventListener('DOMContentLoaded', () => {
    const featureCards = document.querySelectorAll('.feature-card');
    
    featureCards.forEach(card => {
        card.addEventListener('mouseenter', (e) => {
            card.style.transform = 'translateY(-10px) rotateX(5deg) rotateY(5deg)';
            card.style.transition = 'transform 0.3s ease';
        });
        
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = (y - centerY) / 10;
            const rotateY = (centerX - x) / 10;
            
            card.style.transform = `translateY(-10px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(0) rotateX(0) rotateY(0)';
        });
    });
});

// Add 3D text effect to hero title
function add3DTextEffect() {
    const heroTitle = document.querySelector('.title-main');
    if (heroTitle) {
        heroTitle.style.textShadow = `
            1px 1px 0px #8b5cf6,
            2px 2px 0px #7c3aed,
            3px 3px 0px #6d28d9,
            4px 4px 0px #5b21b6,
            5px 5px 10px rgba(139, 92, 246, 0.5)
        `;
        
        heroTitle.addEventListener('mousemove', (e) => {
            const rect = heroTitle.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = (y - centerY) / 20;
            const rotateY = (centerX - x) / 20;
            
            heroTitle.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });
        
        heroTitle.addEventListener('mouseleave', () => {
            heroTitle.style.transform = 'perspective(1000px) rotateX(0) rotateY(0)';
        });
    }
}

document.addEventListener('DOMContentLoaded', add3DTextEffect);


// Enhanced 3D Logo Animation
class Enhanced3DLogo {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.logoMesh = null;
        this.mouse = { x: 0, y: 0 };
        
        this.init();
        this.animate();
    }
    
    init() {
        // Create scene for logo
        this.scene = new THREE.Scene();
        
        // Create camera
        this.camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
        this.camera.position.z = 5;
        
        // Create renderer
        this.renderer = new THREE.WebGLRenderer({ 
            alpha: true, 
            antialias: true 
        });
        this.renderer.setSize(200, 200);
        this.renderer.setClearColor(0x000000, 0);
        
        // Add to about section
        const aboutLogo = document.querySelector('.about-logo');
        if (aboutLogo) {
            aboutLogo.style.display = 'none';
            aboutLogo.parentNode.appendChild(this.renderer.domElement);
            this.renderer.domElement.style.borderRadius = '50%';
        }
        
        // Create 3D logo
        this.createLogo();
        
        // Add lights
        const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
        this.scene.add(ambientLight);
        
        const directionalLight = new THREE.DirectionalLight(0x8b5cf6, 1);
        directionalLight.position.set(5, 5, 5);
        this.scene.add(directionalLight);
        
        // Mouse interaction
        this.renderer.domElement.addEventListener('mousemove', (e) => {
            const rect = this.renderer.domElement.getBoundingClientRect();
            this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        });
    }
    
    createLogo() {
        // Create extruded geometry for logo effect
        const shape = new THREE.Shape();
        shape.moveTo(0, 0);
        shape.lineTo(0, 2);
        shape.lineTo(1.5, 2);
        shape.lineTo(1.5, 1);
        shape.lineTo(0.5, 1);
        shape.lineTo(0.5, 0);
        shape.lineTo(0, 0);
        
        const extrudeSettings = {
            depth: 0.3,
            bevelEnabled: true,
            bevelSegments: 2,
            steps: 2,
            bevelSize: 0.1,
            bevelThickness: 0.1
        };
        
        const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
        const material = new THREE.MeshPhongMaterial({ 
            color: 0x8b5cf6,
            shininess: 100,
            transparent: true,
            opacity: 0.9
        });
        
        this.logoMesh = new THREE.Mesh(geometry, material);
        this.logoMesh.position.set(-0.75, -1, 0);
        this.scene.add(this.logoMesh);
        
        // Add glow effect
        const glowGeometry = geometry.clone();
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0x8b5cf6,
            transparent: true,
            opacity: 0.3
        });
        const glowMesh = new THREE.Mesh(glowGeometry, glowMaterial);
        glowMesh.position.copy(this.logoMesh.position);
        glowMesh.scale.multiplyScalar(1.1);
        this.scene.add(glowMesh);
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());
        
        if (this.logoMesh) {
            // Rotation based on time
            this.logoMesh.rotation.y += 0.01;
            
            // Mouse interaction
            this.logoMesh.rotation.x = this.mouse.y * 0.3;
            this.logoMesh.rotation.z = this.mouse.x * 0.3;
        }
        
        this.renderer.render(this.scene, this.camera);
    }
}

// Holographic Effect for Feature Cards
class HolographicEffect {
    constructor() {
        this.init();
    }
    
    init() {
        const featureCards = document.querySelectorAll('.feature-card');
        
        featureCards.forEach(card => {
            this.addHolographicEffect(card);
        });
    }
    
    addHolographicEffect(element) {
        element.addEventListener('mousemove', (e) => {
            const rect = element.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = (y - centerY) / 10;
            const rotateY = (centerX - x) / 10;
            
            element.style.transform = `
                translateY(-10px) 
                rotateX(${rotateX}deg) 
                rotateY(${rotateY}deg)
                scale(1.02)
            `;
            
            // Add holographic gradient
            const gradient = `
                linear-gradient(
                    ${Math.atan2(y - centerY, x - centerX) * 180 / Math.PI + 90}deg,
                    rgba(139, 92, 246, 0.1) 0%,
                    rgba(196, 181, 253, 0.2) 50%,
                    rgba(139, 92, 246, 0.1) 100%
                )
            `;
            
            element.style.backgroundImage = gradient;
        });
        
        element.addEventListener('mouseleave', () => {
            element.style.transform = 'translateY(0) rotateX(0) rotateY(0) scale(1)';
            element.style.backgroundImage = 'none';
        });
    }
}

// Floating Elements Animation
class FloatingElements {
    constructor() {
        this.elements = [];
        this.init();
        this.animate();
    }
    
    init() {
        const container = document.querySelector('.hero');
        
        for (let i = 0; i < 20; i++) {
            const element = document.createElement('div');
            element.className = 'floating-element';
            element.style.cssText = `
                position: absolute;
                width: ${Math.random() * 10 + 5}px;
                height: ${Math.random() * 10 + 5}px;
                background: linear-gradient(45deg, #8b5cf6, #c4b5fd);
                border-radius: 50%;
                opacity: ${Math.random() * 0.5 + 0.2};
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                pointer-events: none;
                z-index: 1;
            `;
            
            container.appendChild(element);
            
            this.elements.push({
                element: element,
                x: Math.random() * window.innerWidth,
                y: Math.random() * window.innerHeight,
                vx: (Math.random() - 0.5) * 2,
                vy: (Math.random() - 0.5) * 2,
                size: Math.random() * 10 + 5
            });
        }
    }
    
    animate() {
        this.elements.forEach(item => {
            item.x += item.vx;
            item.y += item.vy;
            
            // Boundary check
            if (item.x < 0 || item.x > window.innerWidth) item.vx *= -1;
            if (item.y < 0 || item.y > window.innerHeight) item.vy *= -1;
            
            item.element.style.left = item.x + 'px';
            item.element.style.top = item.y + 'px';
        });
        
        requestAnimationFrame(() => this.animate());
    }
}

// Matrix Rain Effect
class MatrixRain {
    constructor() {
        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.characters = 'SOUTHSIDE0123456789';
        this.drops = [];
        
        this.init();
        this.animate();
    }
    
    init() {
        this.canvas.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: -1;
            opacity: 0.1;
        `;
        
        document.body.appendChild(this.canvas);
        this.resize();
        
        // Initialize drops
        const columns = Math.floor(this.canvas.width / 20);
        for (let i = 0; i < columns; i++) {
            this.drops[i] = 1;
        }
        
        window.addEventListener('resize', () => this.resize());
    }
    
    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
    
    animate() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.fillStyle = '#8b5cf6';
        this.ctx.font = '15px monospace';
        
        for (let i = 0; i < this.drops.length; i++) {
            const text = this.characters[Math.floor(Math.random() * this.characters.length)];
            this.ctx.fillText(text, i * 20, this.drops[i] * 20);
            
            if (this.drops[i] * 20 > this.canvas.height && Math.random() > 0.975) {
                this.drops[i] = 0;
            }
            this.drops[i]++;
        }
        
        setTimeout(() => {
            requestAnimationFrame(() => this.animate());
        }, 50);
    }
}

// Initialize all enhanced effects when Three.js loads
document.addEventListener('DOMContentLoaded', () => {
    // Load Three.js library if not already loaded
    if (typeof THREE === 'undefined') {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
        script.onload = () => {
            // Initialize enhanced 3D effects
            // setTimeout(() => {
            //     new Enhanced3DLogo();
            // }, 1000);
        };
        document.head.appendChild(script);
    } else {
        // new Enhanced3DLogo();
    }
    
    // Initialize other effects
    // new HolographicEffect();
    // new FloatingElements();
    // new MatrixRain();
});

// Advanced Cursor Trail Effect
class CursorTrail {
    constructor() {
        this.trail = [];
        this.maxTrail = 20;
        this.mouse = { x: 0, y: 0 };
        
        this.init();
        this.animate();
    }
    
    init() {
        document.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
            
            this.trail.push({
                x: e.clientX,
                y: e.clientY,
                life: this.maxTrail
            });
            
            if (this.trail.length > this.maxTrail) {
                this.trail.shift();
            }
        });
        
        // Create trail elements
        for (let i = 0; i < this.maxTrail; i++) {
            const trailElement = document.createElement('div');
            trailElement.className = 'cursor-trail';
            trailElement.style.cssText = `
                position: fixed;
                width: 6px;
                height: 6px;
                background: radial-gradient(circle, #8b5cf6, transparent);
                border-radius: 50%;
                pointer-events: none;
                z-index: 9999;
                opacity: 0;
                transition: opacity 0.1s ease;
            `;
            document.body.appendChild(trailElement);
        }
    }
    
    animate() {
        const trailElements = document.querySelectorAll('.cursor-trail');
        
        this.trail.forEach((point, index) => {
            if (trailElements[index]) {
                const opacity = point.life / this.maxTrail;
                const scale = opacity;
                
                trailElements[index].style.left = point.x + 'px';
                trailElements[index].style.top = point.y + 'px';
                trailElements[index].style.opacity = opacity;
                trailElements[index].style.transform = `scale(${scale})`;
            }
            
            point.life--;
        });
        
        this.trail = this.trail.filter(point => point.life > 0);
        
        requestAnimationFrame(() => this.animate());
    }
}

// Initialize cursor trail
// document.addEventListener('DOMContentLoaded', () => {
//     new CursorTrail();
// });

