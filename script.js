/**
 * Ariel's Birthday Website - Interactive Script
 * Features: Confetti celebration, flip cards, modal drawer
 * No dependencies - vanilla JS only
 */

(function() {
    'use strict';

    // ========================================
    // CONFETTI SYSTEM
    // ========================================
    class ConfettiSystem {
        constructor(canvasId) {
            this.canvas = document.getElementById(canvasId);
            this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
            this.particles = [];
            this.animationId = null;
            this.isActive = false;
            this.colors = [
                '#EC4899', // Pink
                '#F472B6', // Light pink
                '#A855F7', // Purple
                '#D946EF', // Fuchsia
                '#FDE047', // Gold
                '#86EFAC', // Sage green
                '#FBBF24', // Amber
                '#FB7185', // Rose
            ];
            this.shapes = ['circle', 'square', 'triangle', 'heart', 'star'];

            if (this.canvas) {
                this.resize();
                window.addEventListener('resize', () => this.resize());
            }
        }

        resize() {
            if (!this.canvas) return;
            this.canvas.width = window.innerWidth;
            this.canvas.height = window.innerHeight;
        }

        createParticle(x, y) {
            const shape = this.shapes[Math.floor(Math.random() * this.shapes.length)];
            return {
                x: x || Math.random() * this.canvas.width,
                y: y || -20,
                vx: (Math.random() - 0.5) * 6,
                vy: Math.random() * 3 + 2,
                rotation: Math.random() * 360,
                rotationSpeed: (Math.random() - 0.5) * 10,
                size: Math.random() * 8 + 6,
                color: this.colors[Math.floor(Math.random() * this.colors.length)],
                shape: shape,
                opacity: 1,
                gravity: 0.08 + Math.random() * 0.05,
                drift: (Math.random() - 0.5) * 0.3
            };
        }

        spawnBurst(count, x, y) {
            for (let i = 0; i < count; i++) {
                this.particles.push(this.createParticle(x, y));
            }
        }

        spawnContinuous() {
            // Spawn from top edges
            const side = Math.random() < 0.5 ? 'left' : 'right';
            const x = side === 'left'
                ? Math.random() * (this.canvas.width * 0.3)
                : this.canvas.width - Math.random() * (this.canvas.width * 0.3);
            this.particles.push(this.createParticle(x, -20));
        }

        drawParticle(p) {
            if (!this.ctx) return;
            this.ctx.save();
            this.ctx.translate(p.x, p.y);
            this.ctx.rotate(p.rotation * Math.PI / 180);
            this.ctx.globalAlpha = p.opacity;
            this.ctx.fillStyle = p.color;

            const s = p.size;
            switch (p.shape) {
                case 'circle':
                    this.ctx.beginPath();
                    this.ctx.arc(0, 0, s / 2, 0, Math.PI * 2);
                    this.ctx.fill();
                    break;
                case 'square':
                    this.ctx.fillRect(-s / 2, -s / 2, s, s);
                    break;
                case 'triangle':
                    this.ctx.beginPath();
                    this.ctx.moveTo(0, -s / 2);
                    this.ctx.lineTo(s / 2, s / 2);
                    this.ctx.lineTo(-s / 2, s / 2);
                    this.ctx.closePath();
                    this.ctx.fill();
                    break;
                case 'heart':
                    this.ctx.beginPath();
                    const h = s * 0.6;
                    this.ctx.moveTo(0, h / 3);
                    this.ctx.bezierCurveTo(-h, -h / 2, -h, -h, 0, h);
                    this.ctx.bezierCurveTo(h, -h, h, -h / 2, 0, h / 3);
                    this.ctx.fill();
                    break;
                case 'star':
                    this.ctx.beginPath();
                    for (let i = 0; i < 5; i++) {
                        const angle = (i * 4 * Math.PI / 5) - Math.PI / 2;
                        const r = i % 2 === 0 ? s / 2 : s / 4;
                        this.ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
                    }
                    this.ctx.closePath();
                    this.ctx.fill();
                    break;
            }
            this.ctx.restore();
        }

        update() {
            if (!this.canvas || !this.ctx) return;

            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

            // Spawn new particles during active celebration
            if (this.isActive && Math.random() < 0.3) {
                this.spawnContinuous();
            }

            // Update and draw particles
            this.particles = this.particles.filter(p => {
                p.x += p.vx + p.drift;
                p.y += p.vy;
                p.vy += p.gravity;
                p.rotation += p.rotationSpeed;
                p.opacity -= 0.005;

                this.drawParticle(p);

                return p.opacity > 0 && p.y < this.canvas.height + 50;
            });

            if (this.particles.length > 0 || this.isActive) {
                this.animationId = requestAnimationFrame(() => this.update());
            } else {
                this.animationId = null;
            }
        }

        start(x, y) {
            this.isActive = true;
            this.canvas.classList.add('active');

            // Initial burst at click position or center
            const burstX = x !== undefined ? x : this.canvas.width / 2;
            const burstY = y !== undefined ? y : this.canvas.height / 3;
            this.spawnBurst(80, burstX, burstY);

            // Secondary bursts
            setTimeout(() => this.spawnBurst(40, burstX - 100, burstY + 50), 100);
            setTimeout(() => this.spawnBurst(40, burstX + 100, burstY + 50), 200);
            setTimeout(() => this.spawnBurst(30, burstX, burstY - 50), 300);

            if (!this.animationId) {
                this.update();
            }

            // Stop spawning after 3 seconds, let particles fade
            setTimeout(() => {
                this.isActive = false;
                setTimeout(() => {
                    this.canvas.classList.remove('active');
                }, 3000);
            }, 3000);
        }

        stop() {
            this.isActive = false;
            if (this.animationId) {
                cancelAnimationFrame(this.animationId);
                this.animationId = null;
            }
            this.particles = [];
            if (this.ctx) {
                this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            }
            this.canvas.classList.remove('active');
        }
    }

    // ========================================
    // FLIP CARD MANAGER
    // ========================================
    class FlipCardManager {
        constructor() {
            this.cards = document.querySelectorAll('.flip-card');
            this.init();
        }

        init() {
            this.cards.forEach(card => {
                // Click/tap handler
                card.addEventListener('click', () => this.toggle(card));
                // Keyboard handler
                card.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        this.toggle(card);
                    }
                });
            });
        }

        toggle(card) {
            const isFlipped = card.dataset.flipped === 'true';
            card.dataset.flipped = !isFlipped;

            // Add haptic feedback on supported devices
            if (navigator.vibrate) {
                navigator.vibrate(10);
            }
        }
    }

    // ========================================
    // MODAL DRAWER MANAGER
    // ========================================
    class ModalManager {
        constructor() {
            this.modal = document.getElementById('noteModal');
            this.openBtn = document.getElementById('openNoteBtn');
            this.closeBtn = document.getElementById('closeNoteBtn');
            this.lastFocused = null;
            this.init();
        }

        init() {
            if (!this.modal || !this.openBtn || !this.closeBtn) return;

            this.openBtn.addEventListener('click', () => this.open());
            this.closeBtn.addEventListener('click', () => this.close());
            this.modal.addEventListener('click', (e) => {
                if (e.target === this.modal) this.close();
            });

            // Keyboard navigation
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && !this.modal.hidden) {
                    this.close();
                }
                // Trap focus within modal
                if (e.key === 'Tab' && !this.modal.hidden) {
                    this.trapFocus(e);
                }
            });
        }

        open() {
            this.lastFocused = document.activeElement;
            this.modal.hidden = false;
            // Force reflow for animation
            this.modal.offsetHeight;
            document.body.style.overflow = 'hidden';
            this.closeBtn.focus();
            this.announce('Birthday note opened');
        }

        close() {
            this.modal.hidden = true;
            document.body.style.overflow = '';
            if (this.lastFocused) {
                this.lastFocused.focus();
            }
            this.announce('Birthday note closed');
        }

        trapFocus(e) {
            const focusableElements = this.modal.querySelectorAll(
                'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
            );
            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];

            if (e.shiftKey && document.activeElement === firstElement) {
                e.preventDefault();
                lastElement.focus();
            } else if (!e.shiftKey && document.activeElement === lastElement) {
                e.preventDefault();
                firstElement.focus();
            }
        }

        announce(message) {
            // Create or update live region for screen readers
            let liveRegion = document.getElementById('a11y-live');
            if (!liveRegion) {
                liveRegion = document.createElement('div');
                liveRegion.id = 'a11y-live';
                liveRegion.setAttribute('role', 'status');
                liveRegion.setAttribute('aria-live', 'polite');
                liveRegion.style.position = 'absolute';
                liveRegion.style.left = '-9999px';
                document.body.appendChild(liveRegion);
            }
            liveRegion.textContent = message;
        }
    }

    // ========================================
    // SCROLL REVEAL ANIMATIONS
    // ========================================
    class ScrollReveal {
        constructor() {
            this.elements = document.querySelectorAll('.scrap-card');
            this.observer = null;
            this.init();
        }

        init() {
            if ('IntersectionObserver' in window) {
                this.observer = new IntersectionObserver((entries) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            entry.target.style.opacity = '1';
                            entry.target.style.transform = 'translateY(0) rotate(var(--rotate, 0deg))';
                            this.observer.unobserve(entry.target);
                        }
                    });
                }, {
                    threshold: 0.1,
                    rootMargin: '0px 0px -50px 0px'
                });

                this.elements.forEach(el => {
                    el.style.opacity = '0';
                    el.style.transform = 'translateY(30px) rotate(var(--rotate, 0deg))';
                    el.style.transition = 'opacity 0.6s ease, transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)';
                    this.observer.observe(el);
                });
            } else {
                // Fallback: show all immediately
                this.elements.forEach(el => {
                    el.style.opacity = '1';
                    el.style.transform = 'translateY(0) rotate(var(--rotate, 0deg))';
                });
            }
        }
    }

    // ========================================
    // PARALLAX SPARKLES
    // ========================================
    class ParallaxSparkles {
        constructor() {
            this.sparkles = document.querySelector('.hero-sparkles');
            this.hero = document.querySelector('.hero');
            this.init();
        }

        init() {
            if (!this.sparkles || !this.hero) return;

            let ticking = false;
            const handleScroll = () => {
                if (!ticking) {
                    requestAnimationFrame(() => {
                        const scrollY = window.scrollY;
                        const heroHeight = this.hero.offsetHeight;
                        const progress = Math.min(scrollY / heroHeight, 1);
                        this.sparkles.style.transform = `translateY(${scrollY * 0.3}px) rotate(${progress * 180}deg)`;
                        this.sparkles.style.opacity = 0.6 * (1 - progress * 0.5);
                        ticking = false;
                    });
                    ticking = true;
                }
            };

            window.addEventListener('scroll', handleScroll, { passive: true });
        }
    }

    // ========================================
    // INITIALIZATION
    // ========================================
    document.addEventListener('DOMContentLoaded', () => {
        // Initialize all systems
        const confetti = new ConfettiSystem('confetti-canvas');
        const flipCards = new FlipCardManager();
        const modal = new ModalManager();
        const scrollReveal = new ScrollReveal();
        const parallax = new ParallaxSparkles();

        // Celebrate button handler
        const celebrateBtn = document.getElementById('celebrateBtn');
        if (celebrateBtn) {
            celebrateBtn.addEventListener('click', (e) => {
                const rect = celebrateBtn.getBoundingClientRect();
                const x = rect.left + rect.width / 2;
                const y = rect.top;
                confetti.start(x, y);

                // Button feedback
                celebrateBtn.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    celebrateBtn.style.transform = '';
                }, 150);
            });
        }

        // Add entrance animation to hero content
        const heroContent = document.querySelector('.hero-content');
        if (heroContent) {
            heroContent.style.opacity = '0';
            heroContent.style.transform = 'translateY(30px)';
            heroContent.style.transition = 'opacity 0.8s ease, transform 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)';

            requestAnimationFrame(() => {
                heroContent.style.opacity = '1';
                heroContent.style.transform = 'translateY(0)';
            });
        }

        // Add subtle entrance to banner
        const banner = document.querySelector('.birthday-banner');
        if (banner) {
            banner.style.opacity = '0';
            banner.style.transform = 'translateY(20px)';
            banner.style.transition = 'opacity 0.8s ease 0.3s, transform 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) 0.3s';

            const bannerObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.style.opacity = '1';
                        entry.target.style.transform = 'translateY(0)';
                        bannerObserver.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.1 });

            bannerObserver.observe(banner);
        }

        // Log successful initialization
        console.log('🎂 Ariel\'s Birthday Website loaded successfully!');
    });

    // ========================================
    // PERFORMANCE: Reduce motion if preferred
    // ========================================
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        document.documentElement.classList.add('reduce-motion');
    }

    // Listen for changes in reduced motion preference
    window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
        if (e.matches) {
            document.documentElement.classList.add('reduce-motion');
        } else {
            document.documentElement.classList.remove('reduce-motion');
        }
    });

})();