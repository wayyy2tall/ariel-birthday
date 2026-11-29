/**
 * Ariel's Birthday Website - Interactive Script
 * Stage-based interactive birthday card experience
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
            // Warm celebratory colors matching the crimson/gold theme
            this.colors = [
                '#7d1128', // Deep crimson
                '#a61e3d', // Crimson light
                '#c41e3a', // Bright crimson
                '#c9a84c', // Warm gold
                '#d4a537', // Antique gold
                '#fdfbf7', // Cream
                '#fff8f0', // Warm paper
                '#e8d5c4', // Warm sand
            ];
            this.shapes = ['circle', 'square', 'rectangle', 'heart', 'star', 'confetti'];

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
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 8 + 6;
            return {
                x: x || Math.random() * this.canvas.width,
                y: y || -20,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 5,
                rotation: Math.random() * 360,
                rotationSpeed: (Math.random() - 0.5) * 15,
                size: Math.random() * 10 + 6,
                color: this.colors[Math.floor(Math.random() * this.colors.length)],
                shape: shape,
                opacity: 1,
                gravity: 0.12 + Math.random() * 0.08,
                drift: (Math.random() - 0.5) * 0.5,
                wobble: Math.random() * Math.PI * 2,
                wobbleSpeed: (Math.random() - 0.5) * 0.1
            };
        }

        spawnBurst(count, x, y) {
            for (let i = 0; i < count; i++) {
                this.particles.push(this.createParticle(x, y));
            }
        }

        spawnContinuous() {
            const side = Math.random() < 0.5 ? 'left' : 'right';
            const x = side === 'left'
                ? Math.random() * (this.canvas.width * 0.25)
                : this.canvas.width - Math.random() * (this.canvas.width * 0.25);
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
                case 'rectangle':
                    this.ctx.fillRect(-s / 2, -s / 3, s, s * 0.6);
                    break;
                case 'heart':
                    this.ctx.beginPath();
                    const h = s * 0.7;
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
                case 'confetti':
                default:
                    // Thin rectangle like confetti paper
                    this.ctx.fillRect(-s / 2, -s / 6, s, s / 3);
                    break;
            }
            this.ctx.restore();
        }

        update() {
            if (!this.canvas || !this.ctx) return;

            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

            // Spawn new particles during active celebration
            if (this.isActive && Math.random() < 0.4) {
                this.spawnContinuous();
            }

            // Update and draw particles
            this.particles = this.particles.filter(p => {
                p.x += p.vx + p.drift + Math.sin(p.wobble) * 0.5;
                p.y += p.vy;
                p.vy += p.gravity;
                p.rotation += p.rotationSpeed;
                p.wobble += p.wobbleSpeed;
                p.opacity -= 0.006;

                this.drawParticle(p);

                return p.opacity > 0 && p.y < this.canvas.height + 100;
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
            this.spawnBurst(100, burstX, burstY);

            // Secondary bursts staggered
            setTimeout(() => this.spawnBurst(50, burstX - 120, burstY + 60), 80);
            setTimeout(() => this.spawnBurst(50, burstX + 120, burstY + 60), 160);
            setTimeout(() => this.spawnBurst(40, burstX, burstY - 80), 240);
            setTimeout(() => this.spawnBurst(30, burstX - 60, burstY - 40), 320);
            setTimeout(() => this.spawnBurst(30, burstX + 60, burstY - 40), 400);

            if (!this.animationId) {
                this.update();
            }

            // Stop spawning after 3 seconds, let particles fade
            setTimeout(() => {
                this.isActive = false;
                setTimeout(() => {
                    this.canvas.classList.remove('active');
                }, 4000);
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
    // STAGE MANAGER
    // ========================================
    class StageManager {
        constructor() {
            this.stages = {
                intro: document.getElementById('stage-intro'),
                no: document.getElementById('stage-no'),
                envelope: document.getElementById('stage-envelope'),
                letter: document.getElementById('stage-letter')
            };
            this.currentStage = 'intro';
            this.envelope = document.getElementById('envelope');
            this.letterContainer = document.getElementById('letter-container');
            this.letterPaper = document.getElementById('letter-paper');
            this.letterContentCollapsed = document.getElementById('letter-content-collapsed');
            this.letterContentExpanded = document.getElementById('letter-content-expanded');
            this.btnOpenEnvelope = document.getElementById('btn-open-envelope');

            // New interactive elements
            this.tabButtons = document.querySelectorAll('.tab-btn');
            this.tabPanels = document.querySelectorAll('.tab-panel');
            this.memoryCards = document.querySelectorAll('.memory-card');
            this.btnReplay = document.getElementById('btn-replay');

            this.init();
        }

        init() {
            // Intro stage buttons
            const btnYes = document.getElementById('btn-yes');
            const btnNo = document.getElementById('btn-no');

            if (btnYes) {
                btnYes.addEventListener('click', () => this.goToStage('envelope'));
                btnYes.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        this.goToStage('envelope');
                    }
                });
            }

            if (btnNo) {
                btnNo.addEventListener('click', () => this.goToStage('no'));
                btnNo.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        this.goToStage('no');
                    }
                });
            }

            // No prank stage - back button
            const btnBack = document.getElementById('btn-back');
            if (btnBack) {
                btnBack.addEventListener('click', () => this.goToStage('intro'));
                btnBack.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        this.goToStage('intro');
                    }
                });
            }

            // Envelope stage
            if (this.envelope) {
                // Click to open
                this.envelope.addEventListener('click', () => this.openEnvelope());
                this.envelope.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        this.openEnvelope();
                    }
                });
            }

            // Open envelope button (appears after envelope opens)
            if (this.btnOpenEnvelope) {
                this.btnOpenEnvelope.addEventListener('click', () => this.goToStage('letter'));
                this.btnOpenEnvelope.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        this.goToStage('letter');
                    }
                });
            }

            // Letter stage - tap to expand
            if (this.letterPaper) {
                this.letterPaper.addEventListener('click', () => this.expandLetter());
                this.letterPaper.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        this.expandLetter();
                    }
                });
            }

            // Celebrate button in letter
            const btnCelebrate = document.getElementById('btn-celebrate');
            if (btnCelebrate) {
                btnCelebrate.addEventListener('click', () => this.triggerCelebration(btnCelebrate));
                btnCelebrate.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        this.triggerCelebration(btnCelebrate);
                    }
                });
            }

            // ========================================
            // NEW: Tab Navigation
            // ========================================
            this.tabButtons.forEach(btn => {
                btn.addEventListener('click', () => this.switchTab(btn.dataset.tab));
                btn.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        this.switchTab(btn.dataset.tab);
                    }
                    // Arrow key navigation between tabs
                    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                        e.preventDefault();
                        this.navigateTabs(e.key === 'ArrowRight' ? 1 : -1, btn);
                    }
                });
            });

            // ========================================
            // NEW: Memory Card Flip Interactions
            // ========================================
            this.memoryCards.forEach(card => {
                card.addEventListener('click', () => this.flipCard(card));
                card.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        this.flipCard(card);
                    }
                });
            });

            // ========================================
            // NEW: Replay Intro Button
            // ========================================
            if (this.btnReplay) {
                this.btnReplay.addEventListener('click', () => this.replayIntro());
                this.btnReplay.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        this.replayIntro();
                    }
                });
            }

            // Handle escape key to go back
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    this.handleEscape();
                }
            });
        }

        // ========================================
        // NEW: Tab Switching Logic
        // ========================================
        switchTab(tabName) {
            // Update tab buttons
            this.tabButtons.forEach(btn => {
                const isActive = btn.dataset.tab === tabName;
                btn.classList.toggle('active', isActive);
                btn.setAttribute('aria-selected', isActive);
            });

            // Update tab panels
            this.tabPanels.forEach(panel => {
                const isActive = panel.id === `panel-${tabName}`;
                panel.classList.toggle('active', isActive);
                panel.classList.toggle('hidden', !isActive);
            });

            // Announce for accessibility
            this.announce(`Switched to ${tabName.replace('-', ' ')} category`);

            // Haptic feedback
            if (navigator.vibrate) {
                navigator.vibrate(20);
            }
        }

        navigateTabs(direction, currentBtn) {
            const tabs = Array.from(this.tabButtons);
            const currentIndex = tabs.indexOf(currentBtn);
            let newIndex = currentIndex + direction;

            if (newIndex >= tabs.length) newIndex = 0;
            if (newIndex < 0) newIndex = tabs.length - 1;

            tabs[newIndex].focus();
            this.switchTab(tabs[newIndex].dataset.tab);
        }

        // ========================================
        // NEW: Card Flip Logic
        // ========================================
        flipCard(card) {
            const isFlipped = card.dataset.flipped === 'true';
            card.dataset.flipped = (!isFlipped).toString();

            // Announce for accessibility
            const cardTitle = card.querySelector('.card-title')?.textContent || 'memory card';
            this.announce(isFlipped ? `${cardTitle} closed` : `${cardTitle} revealed`);

            // Haptic feedback
            if (navigator.vibrate) {
                navigator.vibrate([30, 10, 30]);
            }
        }

        // ========================================
        // NEW: Replay Intro Flow
        // ========================================
        replayIntro() {
            // Hide current letter stage
            if (this.stages[this.currentStage]) {
                this.stages[this.currentStage].hidden = true;
            }

            // Reset letter state
            this.resetLetter();

            // Reset tabs to first tab
            this.switchTab('sister-bond');

            // Reset all memory cards to unflipped
            this.memoryCards.forEach(card => {
                card.dataset.flipped = 'false';
            });

            // Go to intro stage
            this.goToStage('intro');

            // Announce for accessibility
            this.announce('Replaying birthday card from the beginning');

            // Haptic feedback
            if (navigator.vibrate) {
                navigator.vibrate([50, 30, 50]);
            }
        }

        goToStage(stageName) {
            if (!this.stages[stageName]) return;

            // Hide current stage
            if (this.stages[this.currentStage]) {
                this.stages[this.currentStage].hidden = true;
            }

            // Show new stage
            this.stages[stageName].hidden = false;
            this.currentStage = stageName;

            // Scroll to top for new stage
            window.scrollTo(0, 0);

            // Special handling for envelope stage
            if (stageName === 'envelope') {
                // Reset envelope state
                this.envelope.classList.remove('opened');
                this.btnOpenEnvelope.hidden = true;
            }

            // Special handling for letter stage
            if (stageName === 'letter') {
                this.resetLetter();
            }

            // Announce for accessibility
            this.announceStageChange(stageName);
        }

        openEnvelope() {
            if (!this.envelope) return;
            this.envelope.classList.add('opened');

            // Show the "Click here to open" button after envelope animation
            setTimeout(() => {
                this.btnOpenEnvelope.hidden = false;
                this.btnOpenEnvelope.focus();
            }, 600);

            // Haptic feedback
            if (navigator.vibrate) {
                navigator.vibrate([30, 20, 30]);
            }
        }

        expandLetter() {
            if (!this.letterContentCollapsed || !this.letterContentExpanded) return;

            this.letterContentCollapsed.classList.add('hidden');
            this.letterContentExpanded.classList.remove('hidden');

            // Focus the celebrate button for accessibility
            const btnCelebrate = document.getElementById('btn-celebrate');
            if (btnCelebrate) {
                setTimeout(() => btnCelebrate.focus(), 300);
            }

            // Haptic feedback
            if (navigator.vibrate) {
                navigator.vibrate(40);
            }
        }

        resetLetter() {
            if (this.letterContentCollapsed && this.letterContentExpanded) {
                this.letterContentCollapsed.classList.remove('hidden');
                this.letterContentExpanded.classList.add('hidden');
            }
        }

        triggerCelebration(button) {
            if (window.confettiSystem) {
                const rect = button.getBoundingClientRect();
                const x = rect.left + rect.width / 2;
                const y = rect.top;
                window.confettiSystem.start(x, y);
            }

            // Button feedback
            button.style.transform = 'scale(0.95)';
            setTimeout(() => {
                button.style.transform = '';
            }, 150);

            // Haptic feedback
            if (navigator.vibrate) {
                navigator.vibrate([50, 30, 50, 30, 100]);
            }
        }

        handleEscape() {
            switch (this.currentStage) {
                case 'no':
                    this.goToStage('intro');
                    break;
                case 'envelope':
                    this.goToStage('intro');
                    break;
                case 'letter':
                    this.goToStage('envelope');
                    break;
            }
        }

        announceStageChange(stageName) {
            const messages = {
                intro: 'Birthday card introduction',
                no: 'Playful dare screen',
                envelope: 'Crimson envelope with wax seal',
                letter: 'Birthday letter opened'
            };
            const message = messages[stageName] || 'Stage changed';
            this.announce(message);
        }

        announce(message) {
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
    // INITIALIZATION
    // ========================================
    document.addEventListener('DOMContentLoaded', () => {
        // Initialize confetti system
        window.confettiSystem = new ConfettiSystem('confetti-canvas');

        // Initialize stage manager
        window.stageManager = new StageManager();

        // Show intro stage initially
        const introStage = document.getElementById('stage-intro');
        if (introStage) {
            introStage.hidden = false;
        }

        // Add entrance animation to intro stage card
        const introCard = introStage?.querySelector('.stage-card');
        if (introCard) {
            introCard.style.transform = 'scale(0.9) translateY(30px)';
            introCard.style.opacity = '0';
            introCard.style.transition = 'transform 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.6s ease';

            requestAnimationFrame(() => {
                introCard.style.transform = 'scale(1) translateY(0)';
                introCard.style.opacity = '1';
            });
        }

        // Log successful initialization
        console.log('🎂 Ariel\'s Birthday Card loaded successfully!');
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