// Simplified Background Effects for South Side Website

class SimpleBackgroundEffects {
    constructor() {
        this.particles = [];
        this.init();
        this.animate();
    }

    init() {
        // Create simple CSS-based particle system instead of WebGL
        this.createCSSParticles();
        this.addMouseEffects();
        this.addScrollEffects();
    }

    createCSSParticles() {
        const heroSection = document.querySelector('.hero');
        if (!heroSection) return;

        // Create particle container
        const particleContainer = document.createElement('div');
        particleContainer.className = 'particle-container';
        particleContainer.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: -1;
            overflow: hidden;
        `;
        heroSection.appendChild(particleContainer);

        // Create CSS particles
        for (let i = 0; i < 75; i++) { // Increased number of particles
            const particle = document.createElement('div');
            particle.className = 'css-particle';
            particle.style.cssText = `
                position: absolute;
                width: ${Math.random() * 6 + 2}px;
                height: ${Math.random() * 6 + 2}px;
                background: rgba(139, 92, 246, ${Math.random() * 0.8 + 0.2});
                border-radius: 50%;
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                animation: float ${Math.random() * 15 + 10}s infinite linear, pulse ${Math.random() * 3 + 2}s ease-in-out infinite alternate;
                box-shadow: 0 0 15px rgba(139, 92, 246, 0.6);
                opacity: ${Math.random() * 0.8 + 0.2};
            `;
            particleContainer.appendChild(particle);
            this.particles.push(particle);
        }

        // Add CSS animation keyframes
        if (!document.querySelector('#particle-animations')) {
            const style = document.createElement('style');
            style.id = 'particle-animations';
            style.textContent = `
                @keyframes float {
                    0% { transform: translateY(100vh) rotate(0deg); opacity: 0; }
                    10% { opacity: 1; }
                    90% { opacity: 1; }
                    100% { transform: translateY(-100px) rotate(360deg); opacity: 0; }
                }
                @keyframes glow-pulse {
                    0%, 100% { box-shadow: 0 0 5px rgba(139, 92, 246, 0.5); }
                    50% { box-shadow: 0 0 20px rgba(139, 92, 246, 0.8); }
                }
                .feature-card-new:hover {
                    transform: translateY(-10px) scale(1.02);
                    box-shadow: 0 20px 40px rgba(139, 92, 246, 0.3);
                    transition: all 0.3s ease;
                }
                .hero-title {
                    animation: glow-pulse 3s ease-in-out infinite;
                }
            `;
            document.head.appendChild(style);
        }
    }

    addMouseEffects() {
        const hero = document.querySelector('.hero');
        if (!hero) return;

        hero.addEventListener('mousemove', (e) => {
            const rect = hero.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width;
            const y = (e.clientY - rect.top) / rect.height;

            // Move particles slightly based on mouse position
            this.particles.forEach((particle, index) => {
                const speed = (index % 3 + 1) * 0.5;
                const offsetX = (x - 0.5) * speed;
                const offsetY = (y - 0.5) * speed;
                
                particle.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
            });
        });
    }

    addScrollEffects() {
        window.addEventListener('scroll', () => {
            const scrollY = window.pageYOffset;
            const hero = document.querySelector('.hero');
            
            if (hero) {
                // Parallax effect for hero background
                const banner = hero.querySelector('.hero-banner');
                if (banner) {
                    banner.style.transform = `translateY(${scrollY * 0.5}px)`;
                }
            }
        });
    }

    animate() {
        // Simple animation loop for any dynamic effects
        requestAnimationFrame(() => this.animate());
        
        // Add subtle floating animation to particles
        const time = Date.now() * 0.001;
        this.particles.forEach((particle, index) => {
            const floatY = Math.sin(time + index) * 2;
            const currentTransform = particle.style.transform || '';
            if (!currentTransform.includes('translate')) {
                particle.style.transform = `translateY(${floatY}px)`;
            }
        });
    }
}

// Enhanced Card Effects
class EnhancedCardEffects {
    constructor() {
        this.init();
    }

    init() {
        this.addFeatureCardEffects();
        this.addFounderCardEffects();
        this.addButtonEffects();
    }

    addFeatureCardEffects() {
        const featureCards = document.querySelectorAll('.feature-card-new');
        
        featureCards.forEach(card => {
            card.addEventListener('mouseenter', () => {
                card.style.transform = 'translateY(-10px) scale(1.02)';
                card.style.boxShadow = '0 20px 40px rgba(139, 92, 246, 0.3)';
                card.style.transition = 'all 0.3s ease';
            });

            card.addEventListener('mouseleave', () => {
                card.style.transform = 'translateY(0) scale(1)';
                card.style.boxShadow = 'none';
            });
        });
    }

    addFounderCardEffects() {
        const founderCards = document.querySelectorAll('.founder-card');
        
        founderCards.forEach(card => {
            card.addEventListener('mouseenter', () => {
                card.style.transform = 'translateY(-5px) rotateY(5deg)';
                card.style.transition = 'all 0.3s ease';
            });

            card.addEventListener('mouseleave', () => {
                card.style.transform = 'translateY(0) rotateY(0)';
            });
        });
    }

    addButtonEffects() {
        const buttons = document.querySelectorAll('.btn');
        
        buttons.forEach(button => {
            button.addEventListener('mouseenter', () => {
                button.style.transform = 'translateY(-2px) scale(1.05)';
                button.style.transition = 'all 0.2s ease';
            });

            button.addEventListener('mouseleave', () => {
                button.style.transform = 'translateY(0) scale(1)';
            });
        });
    }
}

// Initialize effects when page loads
document.addEventListener('DOMContentLoaded', () => {
    // Initialize simple background effects
    new SimpleBackgroundEffects();
    
    // Initialize enhanced card effects
    new EnhancedCardEffects();
    
    console.log('Simple effects initialized successfully');
});

