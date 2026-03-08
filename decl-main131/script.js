// --- LOADING SCREEN & OTHER SCRIPTS ---
document.addEventListener('DOMContentLoaded', () => {
    const loadingOverlay = document.getElementById('loading-overlay');
    const loadingProgress = document.getElementById('loading-progress');
    const loadingText = document.getElementById('loading-text');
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
        if (!loadingText) return;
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

        // Start the progress bar animation to a near-complete state
        if (loadingProgress) {
            loadingProgress.style.width = '90%';
        }
    };

    // Function to finish the loader
    const finishLoader = () => {
        clearInterval(messageInterval);
        
        if(loadingProgress) loadingProgress.style.width = '100%';
        if(loadingText) loadingText.textContent = 'اكتمل التحميل!';

        // Use a short timeout to ensure 100% is visible before fading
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

    // We want the loader to be visible for at least a minimum amount of time,
    // and also wait for the window to be fully loaded.
    const minLoadingTime = new Promise(resolve => setTimeout(resolve, 2500)); // 2.5 seconds
    const windowLoaded = new Promise(resolve => {
        window.addEventListener('load', resolve);
        // Fallback if window.load is extremely slow
        setTimeout(resolve, 10000); 
    });

    // When both minimum time has passed and window is loaded, finish the loader.
    Promise.all([minLoadingTime, windowLoaded]).then(() => {
        finishLoader();
    });


    // --- The rest of your DOMContentLoaded code ---

    // Mobile Navigation Toggle
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Close mobile menu when clicking on a link
    document.querySelectorAll('.nav-link').forEach(n => n.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
    }));

    // Run new features
    fetchServerStatus();
    setInterval(fetchServerStatus, 30000);
    
    // fetchFounderData();

    // Header scroll effect
    window.addEventListener('scroll', () => {
        const header = document.querySelector('.header');
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Intersection Observer for animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.about-content-new, .features-grid-new, .founders-grid, .tiktok-grid, .activation-steps, .section-header').forEach(el => {
        observer.observe(el);
    });

    // Internet Connection Status
    const internetStatusDot = document.querySelector('.internet-status .status-dot');
    const internetStatusText = document.querySelector('.internet-status .status-text');
    
    function updateOnlineStatus() {
        if (navigator.onLine) {
            internetStatusDot.classList.add('online');
            internetStatusText.textContent = 'متصل';
        } else {
            internetStatusDot.classList.remove('online');
            internetStatusText.textContent = 'غير متصل';
        }
    }
    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);
    updateOnlineStatus();
});


// --- ASYNC FUNCTIONS (can stay outside DOMContentLoaded) ---

// 1. SERVER STATUS FETCHER
async function fetchServerStatus() {
    const serverApiUrl = 'https://discord.com/api/guilds/872243913279299584/widget.json'; 
    const playerCountElement = document.getElementById('player-count');
    const maxPlayersElement = document.getElementById('max-players');
    const statusLight = document.querySelector('.status-light');

    try {
        const response = await fetch(serverApiUrl);
        if (!response.ok) {
            throw new Error('Server offline or API issue');
        }
        const data = await response.json();
        
        playerCountElement.textContent = data.presence_count || '0';
        // The widget.json does not provide max_members. We'll leave it as is for now.
        // You might need a different API endpoint or a bot for this.
        maxPlayersElement.textContent = '??'; 

        statusLight.style.backgroundColor = '#28a745';
        statusLight.style.boxShadow = '0 0 10px #28a745';

    } catch (error) {
        console.error('Failed to fetch server status:', error);
        playerCountElement.textContent = 'Offline';
        maxPlayersElement.textContent = '0';
        statusLight.style.backgroundColor = '#dc3545';
        statusLight.style.boxShadow = '0 0 10px #dc3545';
    }
}

// 2. DISCORD FOUNDER DATA FETCHER
async function fetchFounderData() {
    const founderCards = document.querySelectorAll('.founder-card');

    founderCards.forEach(async (card) => {
        const discordId = card.querySelector('.founder-social').dataset.discordId;
        if (!discordId || discordId.startsWith('YOUR_DISCORD_ID')) return;

        const userImageElement = card.querySelector('.founder-image img');
        const userNameElement = card.querySelector('.founder-social span');

        try {
            // This requires a custom backend API to securely query the Discord API.
            // Example: const response = await fetch(`https://your-backend-api.com/discord-user?id=${discordId}`);
            // const userData = await response.json();
            // if (userData.avatar_url) userImageElement.src = userData.avatar_url;
            // if (userData.username) userNameElement.textContent = `${userData.username}#${userData.discriminator}`;
            console.warn('fetchFounderData requires a backend API and is not implemented.');

        } catch (error) {
            console.error(`Failed to fetch data for Discord ID ${discordId}:`, error);
        }
    });
}