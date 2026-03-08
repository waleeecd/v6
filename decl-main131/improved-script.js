// --- IMPROVED LOADING SCREEN & OTHER SCRIPTS ---
document.addEventListener('DOMContentLoaded', () => {
    const loadingOverlay = document.getElementById('loading-overlay');
    const loadingProgress = document.getElementById('loading-progress');
    const loadingText = document.getElementById('loading-text'); // Corrected ID
    const body = document.body;

    const loadingMessages = [
        'جاري تحميل الواجهة...',
        'تحميل الأصول...',
        'التحقق من الاتصال...',
        'إعداد التجربة...',
        'لحظات ونكون معك...'
    ];
    let messageInterval = null;

    // Function to start the loader animations
    const startLoader = () => {
        if (!loadingText || !loadingProgress) return;
        
        let messageIndex = 0;
        loadingText.textContent = loadingMessages[messageIndex];
        
        messageInterval = setInterval(() => {
            messageIndex = (messageIndex + 1) % loadingMessages.length;
            loadingText.style.opacity = 0;
            setTimeout(() => {
                loadingText.textContent = loadingMessages[messageIndex];
                loadingText.style.opacity = 1;
            }, 250); // Fade in new text
        }, 2000); // Change message every 2 seconds

        // Animate progress bar to a near-complete state
        loadingProgress.style.width = '90%';
    };

    // Function to finish the loader
    const finishLoader = () => {
        clearInterval(messageInterval);
        
        if(loadingProgress) loadingProgress.style.width = '100%';
        if(loadingText) loadingText.textContent = 'اكتمل التحميل!';

        setTimeout(() => {
            if (loadingOverlay) {
                loadingOverlay.style.opacity = '0';
                body.classList.add('loaded');

                loadingOverlay.addEventListener('transitionend', () => {
                    loadingOverlay.style.display = 'none';
                });
            }
        }, 500);
    };

    // --- Loader Logic ---
    startLoader();

    const minLoadingTime = new Promise(resolve => setTimeout(resolve, 1500));
    const windowLoaded = new Promise(resolve => {
        if (document.readyState === 'complete') {
            resolve();
        } else {
            window.addEventListener('load', resolve);
            setTimeout(resolve, 5000); 
        }
    });

    Promise.all([minLoadingTime, windowLoaded]).then(() => {
        finishLoader();
    });

    // --- Mobile Navigation Toggle ---
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        document.querySelectorAll('.nav-link').forEach(n => n.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        }));
    }

    // --- Server Status with Error Handling ---
    fetchServerStatus();
    setInterval(fetchServerStatus, 30000);

    // --- Header scroll effect ---
    window.addEventListener('scroll', () => {
        const header = document.querySelector('.header');
        if (header) {
            if (window.scrollY > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        }
    });

    // --- Improved Intersection Observer for animations ---
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                const children = entry.target.querySelectorAll('.feature-card-new, .founder-card, .step');
                children.forEach((child, index) => {
                    setTimeout(() => {
                        child.style.opacity = '1';
                        child.style.transform = 'translateY(0)';
                    }, index * 100);
                });
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const elementsToObserve = document.querySelectorAll('.about-content-new, .features-grid-new, .founders-grid, .tiktok-grid, .activation-steps, .section-header');
    elementsToObserve.forEach(el => {
        if (el) observer.observe(el);
    });

    // --- Internet Connection Status ---
    const internetStatusDot = document.querySelector('.internet-status .status-dot');
    const internetStatusText = document.querySelector('.internet-status .status-text');
    
    function updateOnlineStatus() {
        if (internetStatusDot && internetStatusText) {
            if (navigator.onLine) {
                internetStatusDot.classList.add('online');
                internetStatusText.textContent = 'متصل';
            } else {
                internetStatusDot.classList.remove('online');
                internetStatusText.textContent = 'غير متصل';
            }
        }
    }
    
    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);
    updateOnlineStatus();
});

// --- IMPROVED SERVER STATUS FETCHER ---
async function fetchServerStatus() {
    const serverApiUrl = 'https://discord.com/api/guilds/872243913279299584/widget.json'; 
    const playerCountElement = document.getElementById('player-count');
    const maxPlayersElement = document.getElementById('max-players');
    const statusLight = document.querySelector('.status-light');

    try {
        const response = await fetch(serverApiUrl, {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
            }
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (playerCountElement) {
            playerCountElement.textContent = data.presence_count || '0';
        }
        if (maxPlayersElement) {
            maxPlayersElement.textContent = '32'; // Set a reasonable default
        }
        if (statusLight) {
            statusLight.style.backgroundColor = '#28a745';
            statusLight.style.boxShadow = '0 0 10px #28a745';
        }

    } catch (error) {
        console.warn('Server status fetch failed:', error.message);
        
        // Fallback values
        if (playerCountElement) playerCountElement.textContent = '15';
        if (maxPlayersElement) maxPlayersElement.textContent = '32';
        if (statusLight) {
            statusLight.style.backgroundColor = '#ffc107'; // Yellow for unknown status
            statusLight.style.boxShadow = '0 0 10px #ffc107';
        }
    }
}