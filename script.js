// Enhanced JavaScript for Luxury Hotel Website
// Global Variables and Configuration
const CONFIG = {
    audio: {
        enabled: false,
        context: null,
        oscillator: null,
        gainNode: null
    },
    theme: {
        current: 'light',
        storageKey: 'opal-villas-theme'
    },
    animations: {
        duration: 800,
        easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
    },
    scroll: {
        lastPosition: 0,
        ticking: false
    }
};

// Enhanced Preloader System
class PreloaderManager {
    constructor() {
        this.preloader = document.getElementById('preloader');
        this.progressCircle = document.querySelector('.progress-circle');
        this.progressText = document.querySelector('.progress-text');
        this.progress = 0;
        this.targetProgress = 0;
        this.isComplete = false;
    }

    init() {
        this.createSVGGradient();
        this.simulateLoading();
        this.bindEvents();
    }

    createSVGGradient() {
        const svg = document.querySelector('.progress-svg');
        const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
        const gradient = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
        
        gradient.setAttribute('id', 'goldGradient');
        gradient.setAttribute('x1', '0%');
        gradient.setAttribute('y1', '0%');
        gradient.setAttribute('x2', '100%');
        gradient.setAttribute('y2', '0%');
        
        const stops = [
            { offset: '0%', color: '#D4AF37' },
            { offset: '100%', color: '#FFD700' }
        ];
        
        stops.forEach(stop => {
            const stopElement = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
            stopElement.setAttribute('offset', stop.offset);
            stopElement.setAttribute('stop-color', stop.color);
            gradient.appendChild(stopElement);
        });
        
        defs.appendChild(gradient);
        svg.appendChild(defs);
    }

    simulateLoading() {
        const loadingSteps = [
            { progress: 20, delay: 300 },
            { progress: 45, delay: 600 },
            { progress: 70, delay: 900 },
            { progress: 90, delay: 1200 },
            { progress: 100, delay: 1500 }
        ];

        loadingSteps.forEach((step, index) => {
            setTimeout(() => {
                this.targetProgress = step.progress;
                this.animateProgress();
                
                if (step.progress === 100) {
                    setTimeout(() => this.complete(), 500);
                }
            }, step.delay);
        });
    }

    animateProgress() {
        const animate = () => {
            if (this.progress < this.targetProgress) {
                this.progress += (this.targetProgress - this.progress) * 0.1;
                this.updateDisplay();
                requestAnimationFrame(animate);
            }
        };
        animate();
    }

    updateDisplay() {
        const circumference = 2 * Math.PI * 50;
        const offset = circumference - (this.progress / 100) * circumference;
        
        this.progressCircle.style.strokeDashoffset = offset;
        this.progressText.textContent = Math.round(this.progress) + '%';
    }

    complete() {
        if (this.isComplete) return;
        this.isComplete = true;
        
        this.preloader.style.opacity = '0';
        this.preloader.style.transform = 'scale(1.1)';
        
        setTimeout(() => {
            this.preloader.style.display = 'none';
            document.body.classList.add('loaded');
            this.initializePostLoad();
        }, 800);
    }

    initializePostLoad() {
        audioManager.init();
        themeManager.init();
        animationManager.init();
        navigationManager.init();
        heroManager.init();
        scrollManager.init();
    }

    bindEvents() {
        window.addEventListener('load', () => {
            setTimeout(() => this.complete(), 2000);
        });
    }
}

// Enhanced Audio Management System
class AudioManager {
    constructor() {
        this.audioControl = document.getElementById('audio-control');
        this.audioIcon = document.querySelector('.audio-waves');
        this.audioText = document.getElementById('audio-text');
        this.isPlaying = false;
        this.context = null;
    }

    init() {
        this.createAudioContext();
        this.bindEvents();
        this.updateDisplay();
    }

    createAudioContext() {
        try {
            this.context = new (window.AudioContext || window.webkitAudioContext)();
        } catch (error) {
            console.warn('Web Audio API not supported');
        }
    }

    async startAmbientSound() {
        if (!this.context) return;

        try {
            if (this.context.state === 'suspended') {
                await this.context.resume();
            }

            // Create ambient sound with multiple oscillators
            const oscillators = [];
            const gains = [];

            // Base tone
            const baseOsc = this.context.createOscillator();
            const baseGain = this.context.createGain();
            
            baseOsc.frequency.setValueAtTime(110, this.context.currentTime); // A2
            baseOsc.type = 'sine';
            baseGain.gain.setValueAtTime(0.02, this.context.currentTime);
            
            baseOsc.connect(baseGain);
            baseGain.connect(this.context.destination);
            
            // Harmonic
            const harmonicOsc = this.context.createOscillator();
            const harmonicGain = this.context.createGain();
            
            harmonicOsc.frequency.setValueAtTime(220, this.context.currentTime); // A3
            harmonicOsc.type = 'triangle';
            harmonicGain.gain.setValueAtTime(0.01, this.context.currentTime);
            
            harmonicOsc.connect(harmonicGain);
            harmonicGain.connect(this.context.destination);

            // LFO for subtle modulation
            const lfo = this.context.createOscillator();
            const lfoGain = this.context.createGain();
            
            lfo.frequency.setValueAtTime(0.3, this.context.currentTime);
            lfoGain.gain.setValueAtTime(5, this.context.currentTime);
            
            lfo.connect(lfoGain);
            lfoGain.connect(baseOsc.frequency);

            // Start all oscillators
            baseOsc.start();
            harmonicOsc.start();
            lfo.start();

            // Store references for cleanup
            CONFIG.audio.oscillator = [baseOsc, harmonicOsc, lfo];
            CONFIG.audio.gainNode = [baseGain, harmonicGain];
            
            this.isPlaying = true;
            this.updateDisplay();
            
        } catch (error) {
            console.error('Error starting ambient sound:', error);
        }
    }

    stopAmbientSound() {
        if (CONFIG.audio.oscillator) {
            CONFIG.audio.oscillator.forEach(osc => {
                try {
                    osc.stop();
                } catch (error) {
                    // Oscillator may already be stopped
                }
            });
            CONFIG.audio.oscillator = null;
        }
        
        this.isPlaying = false;
        this.updateDisplay();
    }

    toggle() {
        if (this.isPlaying) {
            this.stopAmbientSound();
        } else {
            this.startAmbientSound();
        }
    }

    updateDisplay() {
        const waves = this.audioIcon.querySelectorAll('.wave');
        
        if (this.isPlaying) {
            this.audioText.textContent = 'Ambient On';
            this.audioControl.classList.remove('muted');
            waves.forEach(wave => wave.style.animationPlayState = 'running');
        } else {
            this.audioText.textContent = 'Ambient Off';
            this.audioControl.classList.add('muted');
            waves.forEach(wave => wave.style.animationPlayState = 'paused');
        }
    }

    bindEvents() {
        this.audioControl.addEventListener('click', () => this.toggle());
        
        // Handle user interaction requirement for audio
        document.addEventListener('click', () => {
            if (this.context && this.context.state === 'suspended') {
                this.context.resume();
            }
        }, { once: true });
    }
}

// Enhanced Theme Management System
class ThemeManager {
    constructor() {
        this.themeToggle = document.getElementById('theme-toggle');
        this.currentTheme = this.getSavedTheme() || 'light';
    }

    init() {
        this.applyTheme(this.currentTheme);
        this.bindEvents();
        this.updateIcon();
    }

    getSavedTheme() {
        return localStorage.getItem(CONFIG.theme.storageKey);
    }

    saveTheme(theme) {
        localStorage.setItem(CONFIG.theme.storageKey, theme);
    }

    applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        this.currentTheme = theme;
        this.saveTheme(theme);
        
        // Smooth transition effect
        document.body.style.transition = 'all 0.3s ease';
        setTimeout(() => {
            document.body.style.transition = '';
        }, 300);
    }

    toggle() {
        const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.applyTheme(newTheme);
        this.updateIcon();
        this.animateToggle();
    }

    updateIcon() {
        const sunIcon = document.querySelector('.sun-icon');
        const moonIcon = document.querySelector('.moon-icon');
        
        if (this.currentTheme === 'dark') {
            sunIcon.style.opacity = '0';
            sunIcon.style.transform = 'translate(-50%, -50%) scale(0)';
            moonIcon.style.opacity = '1';
            moonIcon.style.transform = 'translate(-50%, -50%) scale(1)';
        } else {
            sunIcon.style.opacity = '1';
            sunIcon.style.transform = 'translate(-50%, -50%) scale(1)';
            moonIcon.style.opacity = '0';
            moonIcon.style.transform = 'translate(-50%, -50%) scale(0)';
        }
    }

    animateToggle() {
        this.themeToggle.style.transform = 'translateY(-2px) rotate(360deg)';
        setTimeout(() => {
            this.themeToggle.style.transform = '';
        }, 400);
    }

    bindEvents() {
        this.themeToggle.addEventListener('click', () => this.toggle());
        
        // Listen for system theme changes
        if (window.matchMedia) {
            window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
                if (!this.getSavedTheme()) {
                    this.applyTheme(e.matches ? 'dark' : 'light');
                    this.updateIcon();
                }
            });
        }
    }
}

// Enhanced Navigation Management
class NavigationManager {
    constructor() {
        this.navbar = document.getElementById('navbar');
        this.navMenu = document.getElementById('nav-menu');
        this.mobileToggle = document.getElementById('mobile-menu');
        this.navLinks = document.querySelectorAll('.nav-link');
        this.lastScrollY = 0;
        this.isScrollingDown = false;
    }

    init() {
        this.bindEvents();
        this.initializeSmoothScroll();
    }

    handleScroll() {
        const currentScrollY = window.pageYOffset;
        
        // Add scrolled class for styling
        if (currentScrollY > 50) {
            this.navbar.classList.add('scrolled');
        } else {
            this.navbar.classList.remove('scrolled');
        }
        
        // Hide/show navbar on scroll
        this.isScrollingDown = currentScrollY > this.lastScrollY;
        
        if (this.isScrollingDown && currentScrollY > 100) {
            this.navbar.style.transform = 'translateY(-100%)';
        } else {
            this.navbar.style.transform = 'translateY(0)';
        }
        
        this.lastScrollY = currentScrollY;
    }

    toggleMobileMenu() {
        this.mobileToggle.classList.toggle('active');
        this.navMenu.classList.toggle('active');
        
        // Prevent body scroll when menu is open
        if (this.navMenu.classList.contains('active')) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    }

    closeMobileMenu() {
        this.mobileToggle.classList.remove('active');
        this.navMenu.classList.remove('active');
        document.body.style.overflow = '';
    }

    initializeSmoothScroll() {
        this.navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                
                const targetId = link.getAttribute('href');
                const targetSection = document.querySelector(targetId);
                
                if (targetSection) {
                    const offsetTop = targetSection.offsetTop - 100;
                    
                    window.scrollTo({
                        top: offsetTop,
                        behavior: 'smooth'
                    });
                    
                    this.closeMobileMenu();
                }
            });
        });
    }

    bindEvents() {
        // Throttled scroll event
        let scrollTimer = null;
        window.addEventListener('scroll', () => {
            if (scrollTimer !== null) {
                clearTimeout(scrollTimer);
            }
            scrollTimer = setTimeout(() => {
                this.handleScroll();
            }, 10);
        });

        // Mobile menu toggle
        this.mobileToggle.addEventListener('click', () => this.toggleMobileMenu());
        
        // Close mobile menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!this.navbar.contains(e.target) && this.navMenu.classList.contains('active')) {
                this.closeMobileMenu();
            }
        });
    }
}

// Enhanced Hero Management System
class HeroManager {
    constructor() {
        this.heroImages = document.querySelectorAll('.hero-image-container');
        this.heroContent = document.querySelector('.hero-content');
        this.scrollPrompt = document.querySelector('.scroll-prompt');
        this.currentImageIndex = 0;
        this.imageAnimationInterval = null;
    }

    init() {
        this.initializeParallax();
        this.initializeImageAnimation();
        this.initializeScrollPrompt();
        this.bindEvents();
    }

    initializeParallax() {
        const parallaxElements = [
            { element: document.querySelector('.hero-video'), speed: 0.5 },
            { element: document.querySelector('.gradient-mesh'), speed: 0.3 },
            { element: document.querySelectorAll('.orb'), speed: 0.2 }
        ];

        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            const rate = scrolled * -0.5;

            parallaxElements.forEach(({ element, speed }) => {
                if (element) {
                    if (element.length) {
                        // Handle NodeList
                        element.forEach((el, index) => {
                            const yPos = -(scrolled * (speed + index * 0.1));
                            el.style.transform = `translateY(${yPos}px)`;
                        });
                    } else {
                        // Handle single element
                        const yPos = -(scrolled * speed);
                        element.style.transform = `translateY(${yPos}px)`;
                    }
                }
            });
        });
    }

    initializeImageAnimation() {
        // Start image cycling animation
        this.imageAnimationInterval = setInterval(() => {
            this.animateNextImage();
        }, 4000);

        // Initialize first image
        if (this.heroImages.length > 0) {
            this.heroImages[0].style.opacity = '1';
            this.heroImages[0].style.transform = 'scale(1)';
        }
    }

    animateNextImage() {
        if (this.heroImages.length === 0) return;

        // Fade out current image
        this.heroImages[this.currentImageIndex].style.opacity = '0';
        this.heroImages[this.currentImageIndex].style.transform = 'scale(0.8)';

        // Move to next image
        this.currentImageIndex = (this.currentImageIndex + 1) % this.heroImages.length;

        // Fade in next image
        setTimeout(() => {
            this.heroImages[this.currentImageIndex].style.opacity = '1';
            this.heroImages[this.currentImageIndex].style.transform = 'scale(1)';
        }, 500);
    }

    initializeScrollPrompt() {
        if (this.scrollPrompt) {
            this.scrollPrompt.addEventListener('click', () => {
                const nextSection = document.querySelector('#rooms');
                if (nextSection) {
                    nextSection.scrollIntoView({ behavior: 'smooth' });
                }
            });
        }
    }

    bindEvents() {
        // Handle hero image hover effects
        this.heroImages.forEach((image, index) => {
            image.addEventListener('mouseenter', () => {
                image.style.transform = 'scale(1.05)';
                image.style.zIndex = '10';
            });

            image.addEventListener('mouseleave', () => {
                image.style.transform = 'scale(1)';
                image.style.zIndex = '';
            });
        });
    }
}

// Enhanced Animation Management System
class AnimationManager {
    constructor() {
        this.observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };
        this.observer = null;
    }

    init() {
        this.createIntersectionObserver();
        this.initializeScrollAnimations();
        this.bindEvents();
    }

    createIntersectionObserver() {
        this.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.animateElement(entry.target);
                    this.observer.unobserve(entry.target);
                }
            });
        }, this.observerOptions);

        // Observe all animatable elements
        const animatableElements = document.querySelectorAll([
            '.room-card',
            '.amenity-feature',
            '.gallery-item',
            '.contact-card',
            '.stat-item',
            '.about-visual',
            '.content-section'
        ].join(','));

        animatableElements.forEach(el => {
            this.observer.observe(el);
        });
    }

    animateElement(element) {
        // Add appropriate animation class based on element type
        if (element.classList.contains('room-card')) {
            element.classList.add('fade-in-up');
            this.addStaggerDelay(element);
        } else if (element.classList.contains('gallery-item')) {
            element.classList.add('scale-in');
            this.addStaggerDelay(element);
        } else if (element.classList.contains('contact-card')) {
            element.classList.add('fade-in-left');
            this.addStaggerDelay(element);
        } else {
            element.classList.add('fade-in-up');
        }

        // Trigger any special animations
        this.triggerSpecialAnimations(element);
    }

    addStaggerDelay(element) {
        const siblings = Array.from(element.parentElement.children);
        const index = siblings.indexOf(element);
        element.style.animationDelay = `${index * 0.1}s`;
    }

    triggerSpecialAnimations(element) {
        // Counter animation for stats
        if (element.classList.contains('stat-item')) {
            const counter = element.querySelector('.stat-number');
            if (counter) {
                this.animateCounter(counter);
            }
        }

        // Room card hover effects
        if (element.classList.contains('room-card')) {
            this.enhanceRoomCard(element);
        }
    }

    animateCounter(counter) {
        const target = parseInt(counter.getAttribute('data-target'));
        const duration = 2000;
        const start = performance.now();
        const startValue = 0;

        const animate = (currentTime) => {
            const elapsed = currentTime - start;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing function (ease-out)
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const currentValue = Math.floor(startValue + (target - startValue) * easeOut);
            
            counter.textContent = currentValue + (target === 98 ? '%' : '');
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };

        requestAnimationFrame(animate);
    }

    enhanceRoomCard(card) {
        const bookingButton = card.querySelector('.room-cta');
        
        if (bookingButton) {
            bookingButton.addEventListener('click', () => {
                this.animateBookingProcess(bookingButton);
            });
        }
    }

    animateBookingProcess(button) {
        const originalText = button.innerHTML;
        
        // Step 1: Loading state
        button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> <span class="cta-text">Processing...</span>';
        button.style.pointerEvents = 'none';
        
        // Step 2: Success state
        setTimeout(() => {
            button.innerHTML = '<i class="fas fa-check"></i> <span class="cta-text">Reservation Confirmed!</span>';
            button.style.background = 'linear-gradient(135deg, #28a745, #20c997)';
            
            // Show notification
            this.showNotification('Reservation request sent! Our concierge will contact you shortly.', 'success');
            
            // Step 3: Reset
            setTimeout(() => {
                button.innerHTML = originalText;
                button.style.background = '';
                button.style.pointerEvents = '';
            }, 3000);
        }, 2000);
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
                <span>${message}</span>
            </div>
            <button class="notification-close">
                <i class="fas fa-times"></i>
            </button>
        `;

        // Styling
        Object.assign(notification.style, {
            position: 'fixed',
            top: '120px',
            right: '20px',
            background: type === 'success' ? '#28a745' : '#007bff',
            color: 'white',
            padding: '1rem 1.5rem',
            borderRadius: '15px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
            zIndex: '10001',
            transform: 'translateX(400px)',
            transition: 'transform 0.3s ease',
            maxWidth: '350px',
            display: 'flex',
            alignItems: 'center',
            gap: '1rem'
        });

        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);

        // Close functionality
        const closeButton = notification.querySelector('.notification-close');
        closeButton.addEventListener('click', () => {
            this.closeNotification(notification);
        });

        // Auto close
        setTimeout(() => {
            if (document.body.contains(notification)) {
                this.closeNotification(notification);
            }
        }, 5000);
    }

    closeNotification(notification) {
        notification.style.transform = 'translateX(400px)';
        setTimeout(() => {
            if (document.body.contains(notification)) {
                document.body.removeChild(notification);
            }
        }, 300);
    }

    initializeScrollAnimations() {
        // Initialize scroll-triggered animations for specific elements
        const scrollElements = document.querySelectorAll('.hero-gallery .hero-image-container');
        
        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            
            scrollElements.forEach((element, index) => {
                const rate = scrolled * (0.1 + index * 0.05);
                element.style.transform = `translateY(${rate}px) scale(${0.8 + index * 0.05})`;
            });
        });
    }

    bindEvents() {
        // Handle form submissions
        const forms = document.querySelectorAll('form');
        forms.forEach(form => {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleFormSubmission(form);
            });
        });

        // Handle gallery modal
        this.initializeGalleryModal();
    }

    handleFormSubmission(form) {
        const submitButton = form.querySelector('.form-submit');
        const originalContent = submitButton.innerHTML;
        
        // Validation
        const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
        let isValid = true;
        
        inputs.forEach(input => {
            if (!input.value.trim()) {
                isValid = false;
                input.style.borderColor = '#dc3545';
                input.style.boxShadow = '0 0 0 3px rgba(220, 53, 69, 0.1)';
            } else {
                input.style.borderColor = '';
                input.style.boxShadow = '';
            }
        });
        
        if (!isValid) {
            this.showNotification('Please fill in all required fields.', 'error');
            return;
        }
        
        // Animate submission
        submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> <span class="submit-text">Sending Request...</span>';
        submitButton.style.pointerEvents = 'none';
        
        setTimeout(() => {
            submitButton.innerHTML = '<i class="fas fa-check"></i> <span class="submit-text">Request Sent Successfully!</span>';
            submitButton.style.background = 'linear-gradient(135deg, #28a745, #20c997)';
            
            this.showNotification('Thank you for your inquiry! Our royal concierge will contact you within 24 hours.', 'success');
            
            form.reset();
            
            setTimeout(() => {
                submitButton.innerHTML = originalContent;
                submitButton.style.background = '';
                submitButton.style.pointerEvents = '';
            }, 3000);
        }, 2000);
    }

    initializeGalleryModal() {
        const modal = document.getElementById('gallery-modal');
        const modalImage = document.getElementById('modal-image');
        const modalTitle = document.getElementById('modal-title');
        const modalDescription = document.getElementById('modal-description');
        const closeButton = document.querySelector('.modal-close');
        const galleryItems = document.querySelectorAll('.gallery-item');

        galleryItems.forEach(item => {
            item.addEventListener('click', () => {
                const img = item.querySelector('img');
                const title = item.querySelector('.content-info h4');
                const description = item.querySelector('.content-info p');
                
                modalImage.src = img.src;
                modalTitle.textContent = title ? title.textContent : '';
                modalDescription.textContent = description ? description.textContent : '';
                
                modal.style.display = 'block';
                document.body.style.overflow = 'hidden';
                
                // Entrance animation
                setTimeout(() => {
                    modal.style.opacity = '1';
                }, 10);
            });
        });

        const closeModal = () => {
            modal.style.opacity = '0';
            setTimeout(() => {
                modal.style.display = 'none';
                document.body.style.overflow = '';
            }, 300);
        };

        closeButton.addEventListener('click', closeModal);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.style.display === 'block') {
                closeModal();
            }
        });
    }
}

// Enhanced Scroll Management System
class ScrollManager {
    constructor() {
        this.progressBar = null;
        this.lastScrollTop = 0;
    }

    init() {
        this.createScrollProgressBar();
        this.bindEvents();
    }

    createScrollProgressBar() {
        this.progressBar = document.createElement('div');
        this.progressBar.className = 'scroll-progress';
        
        Object.assign(this.progressBar.style, {
            position: 'fixed',
            top: '0',
            left: '0',
            width: '0%',
            height: '4px',
            background: 'linear-gradient(90deg, #D4AF37, #FFD700)',
            zIndex: '10001',
            transition: 'width 0.1s ease',
            boxShadow: '0 2px 10px rgba(212, 175, 55, 0.3)'
        });
        
        document.body.appendChild(this.progressBar);
    }

    updateScrollProgress() {
        const scrollTop = window.pageYOffset;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrollPercent = (scrollTop / docHeight) * 100;
        
        this.progressBar.style.width = Math.min(scrollPercent, 100) + '%';
    }

    bindEvents() {
        let ticking = false;
        
        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(() => {
                    this.updateScrollProgress();
                    ticking = false;
                });
                ticking = true;
            }
        });
    }
}

// Enhanced WhatsApp Integration
class WhatsAppManager {
    constructor() {
        this.whatsappFloat = document.querySelector('.whatsapp-float');
        this.tooltip = document.querySelector('.whatsapp-tooltip');
    }

    init() {
        this.addBounceAnimation();
        this.bindEvents();
    }

    addBounceAnimation() {
        if (!this.whatsappFloat) return;
        
        setInterval(() => {
            this.whatsappFloat.style.animation = 'whatsappBounce 0.6s ease-in-out';
            setTimeout(() => {
                this.whatsappFloat.style.animation = '';
            }, 600);
        }, 5000);
    }

    bindEvents() {
        if (!this.whatsappFloat) return;
        
        this.whatsappFloat.addEventListener('mouseenter', () => {
            if (this.tooltip) {
                this.tooltip.style.opacity = '1';
                this.tooltip.style.transform = 'translateY(0)';
            }
        });
        
        this.whatsappFloat.addEventListener('mouseleave', () => {
            if (this.tooltip) {
                this.tooltip.style.opacity = '0';
                this.tooltip.style.transform = 'translateY(10px)';
            }
        });
    }
}

// Error Handling and Performance Monitoring
class ErrorHandler {
    constructor() {
        this.errors = [];
    }

    init() {
        this.bindErrorHandlers();
        this.monitorPerformance();
    }

    bindErrorHandlers() {
        window.addEventListener('error', (e) => {
            this.logError('JavaScript Error', e.error);
        });

        window.addEventListener('unhandledrejection', (e) => {
            this.logError('Unhandled Promise Rejection', e.reason);
        });
    }

    logError(type, error) {
        const errorInfo = {
            type,
            message: error.message || error,
            stack: error.stack,
            timestamp: new Date().toISOString(),
            url: window.location.href,
            userAgent: navigator.userAgent
        };
        
        this.errors.push(errorInfo);
        console.error(`${type}:`, errorInfo);
        
        // In production, you would send this to your error tracking service
        // this.sendErrorToService(errorInfo);
    }

    monitorPerformance() {
        if ('performance' in window) {
            window.addEventListener('load', () => {
                setTimeout(() => {
                    const perfData = performance.getEntriesByType('navigation')[0];
                    const loadTime = perfData.loadEventEnd - perfData.loadEventStart;
                    
                    console.log(`Page load time: ${loadTime}ms`);
                    
                    // Monitor for long tasks
                    if ('PerformanceObserver' in window) {
                        const observer = new PerformanceObserver((list) => {
                            list.getEntries().forEach((entry) => {
                                if (entry.duration > 50) {
                                    console.warn(`Long task detected: ${entry.duration}ms`);
                                }
                            });
                        });
                        
                        observer.observe({ entryTypes: ['longtask'] });
                    }
                }, 0);
            });
        }
    }
}

// Main Application Initialization
class OpalVillasApp {
    constructor() {
        this.modules = {
            preloader: new PreloaderManager(),
            errorHandler: new ErrorHandler(),
            navigation: new NavigationManager(),
            hero: new HeroManager(),
            animation: new AnimationManager(),
            scroll: new ScrollManager(),
            whatsapp: new WhatsAppManager()
        };
    }

    init() {
        // Initialize error handling first
        this.modules.errorHandler.init();
        
        // Initialize preloader
        this.modules.preloader.init();
        
        // Initialize other modules after DOM is ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.initializeModules();
            });
        } else {
            this.initializeModules();
        }
    }

    initializeModules() {
        // Initialize modules that don't require preloader completion
        this.modules.whatsapp.init();
        
        // Add any additional initialization logic here
        this.addCustomStyles();
        this.initializeServiceWorker();
    }

    addCustomStyles() {
        // Add dynamic CSS for animations
        const style = document.createElement('style');
        style.textContent = `
            @keyframes whatsappBounce {
                0%, 100% { transform: scale(1); }
                50% { transform: scale(1.1); }
            }
            
            .notification {
                font-family: var(--font-secondary);
                border-left: 4px solid currentColor;
            }
            
            .notification-error {
                background: #dc3545 !important;
            }
        `;
        document.head.appendChild(style);
    }

    initializeServiceWorker() {
        if ('serviceWorker' in navigator) {
            window.addEventListener('load', () => {
                navigator.serviceWorker.register('/sw.js')
                    .then((registration) => {
                        console.log('ServiceWorker registered successfully');
                    })
                    .catch((err) => {
                        console.log('ServiceWorker registration failed');
                    });
            });
        }
    }
}

// Global Instances
let audioManager, themeManager, navigationManager, heroManager, animationManager, scrollManager;

// Initialize the application
const app = new OpalVillasApp();
app.init();

// Initialize managers for global access (will be called after preloader)
function initializeGlobalManagers() {
    audioManager = new AudioManager();
    themeManager = new ThemeManager();
    navigationManager = new NavigationManager();
    heroManager = new HeroManager();
    animationManager = new AnimationManager();
    scrollManager = new ScrollManager();
}

// Utility Functions
const utils = {
    // Debounce function for performance optimization
    debounce: (func, wait) => {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    // Throttle function for scroll events
    throttle: (func, limit) => {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    // Check if element is in viewport
    isInViewport: (element) => {
        const rect = element.getBoundingClientRect();
        return (
            rect.top >= 0 &&
            rect.left >= 0 &&
            rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
            rect.right <= (window.innerWidth || document.documentElement.clientWidth)
        );
    },

    // Smooth scroll to element
    scrollToElement: (element, offset = 100) => {
        const elementPosition = element.offsetTop - offset;
        window.scrollTo({
            top: elementPosition,
            behavior: 'smooth'
        });
    }
};

// Export for global access
window.OpalVillasApp = {
    app,
    utils,
    CONFIG
};

console.log('🏨 Opal Villas - Luxury Experience Loaded Successfully ✨');