/* ==========================================================================
   INTERACTIVE FRIENDSHIP WEBSITE - JAVASCRIPT LOGIC
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // 1. STATE & ROUTING CONFIGURATION
    const state = {
        currentScreen: 'screen-landing',
        moodPath: null, // 'good' or 'not-good'
        textTypingSpeed: 50,
        currentParticleMode: 'hearts', // 'hearts', 'stars', 'confetti', 'sparkles', 'ending', 'none'
    };

    // DOM Screen Elements
    const screens = {
        landing: document.getElementById('screen-landing'),
        goodPath: document.getElementById('screen-good-path'),
        compliments: document.getElementById('screen-compliments'),
        notGood: document.getElementById('screen-not-good'),
        support: document.getElementById('screen-support'),
        finalCard: document.getElementById('screen-final-card'),
        gift: document.getElementById('screen-gift'),
        ending: document.getElementById('screen-ending')
    };

    // 2. CANVAS PARTICLE SYSTEM (HEARTS, STARS, CONFETTI, SPARKLES)
    const canvas = document.getElementById('particleCanvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    let animationFrameId = null;

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    class Particle {
        constructor(type, x, y, size, color, speedX, speedY, maxLife = 100) {
            this.type = type; // 'heart', 'star', 'confetti', 'sparkle'
            this.x = x || Math.random() * canvas.width;
            this.y = y || canvas.height + 20;
            this.size = size || Math.random() * 10 + 5;
            this.color = color || '#FFB7B2';
            this.speedX = speedX || (Math.random() * 2 - 1);
            this.speedY = speedY || -(Math.random() * 2 + 1);
            this.life = 0;
            this.maxLife = maxLife + Math.random() * 50;
            this.opacity = 1;
            this.rotation = Math.random() * Math.PI * 2;
            this.rotationSpeed = (Math.random() * 0.1 - 0.05);
            this.swingSpeed = Math.random() * 0.02 + 0.01;
            this.swingRange = Math.random() * 2 + 1;
        }

        update() {
            this.life++;
            this.opacity = 1 - (this.life / this.maxLife);
            
            if (this.type === 'confetti') {
                // Confetti falls down and rotates
                this.y -= this.speedY; // speedY is negative, so this goes down
                this.x += this.speedX + Math.sin(this.life * this.swingSpeed) * this.swingRange;
                this.rotation += this.rotationSpeed;
            } else if (this.type === 'star' || this.type === 'heart' || this.type === 'sparkle') {
                // These float up
                this.y += this.speedY;
                this.x += this.speedX + Math.sin(this.life * this.swingSpeed) * this.swingRange;
            }

            return this.life < this.maxLife;
        }

        draw() {
            ctx.save();
            ctx.globalAlpha = this.opacity;
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation);
            ctx.fillStyle = this.color;

            if (this.type === 'heart') {
                // Draw Heart
                ctx.beginPath();
                ctx.moveTo(0, 0);
                // Top left curve
                ctx.bezierCurveTo(-this.size/2, -this.size/2, -this.size, 0, 0, this.size);
                // Top right curve
                ctx.bezierCurveTo(this.size, 0, this.size/2, -this.size/2, 0, 0);
                ctx.fill();
            } else if (this.type === 'star') {
                // Draw 5-Point Star
                ctx.beginPath();
                for (let i = 0; i < 5; i++) {
                    ctx.lineTo(Math.cos((18 + i * 72) * Math.PI / 180) * this.size,
                               Math.sin((18 + i * 72) * Math.PI / 180) * this.size);
                    ctx.lineTo(Math.cos((54 + i * 72) * Math.PI / 180) * (this.size / 2),
                               Math.sin((54 + i * 72) * Math.PI / 180) * (this.size / 2));
                }
                ctx.closePath();
                ctx.fill();
            } else if (this.type === 'confetti') {
                // Draw Confetti piece (square or circle)
                ctx.beginPath();
                if (Math.random() > 0.5) {
                    ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size * 0.6);
                } else {
                    ctx.arc(0, 0, this.size / 2, 0, Math.PI * 2);
                    ctx.fill();
                }
            } else if (this.type === 'sparkle') {
                // Draw 4-point sparkle
                ctx.beginPath();
                ctx.moveTo(0, -this.size);
                ctx.quadraticCurveTo(0, 0, this.size, 0);
                ctx.quadraticCurveTo(0, 0, 0, this.size);
                ctx.quadraticCurveTo(0, 0, -this.size, 0);
                ctx.quadraticCurveTo(0, 0, 0, -this.size);
                ctx.closePath();
                ctx.fill();
            }

            ctx.restore();
        }
    }

    // Helper color selectors
    const colors = {
        hearts: ['#FFB7B2', '#FF8FAB', '#FFC8DD', '#FFA2B6', '#FFCCD5'],
        stars: ['#FCEAD2', '#FFF3B0', '#FDE2FF', '#E8DBFC', '#A5F3FC'],
        confetti: ['#FFB7B2', '#FF8FAB', '#D8B4F8', '#C084FC', '#A5F3FC', '#B2F0FF', '#FFE5EC'],
        sparkles: ['#FFFFFF', '#FFF9A6', '#D8B4F8', '#E8DBFC']
    };

    function spawnParticle() {
        if (state.currentParticleMode === 'none') return;

        let type = 'heart';
        let colorArray = colors.hearts;

        if (state.currentParticleMode === 'hearts') {
            type = 'heart';
            colorArray = colors.hearts;
        } else if (state.currentParticleMode === 'stars') {
            type = Math.random() > 0.4 ? 'star' : 'heart';
            colorArray = colors.stars;
        } else if (state.currentParticleMode === 'confetti') {
            type = 'confetti';
            colorArray = colors.confetti;
        } else if (state.currentParticleMode === 'sparkles') {
            type = 'sparkle';
            colorArray = colors.sparkles;
        } else if (state.currentParticleMode === 'ending') {
            type = Math.random() > 0.5 ? 'heart' : 'confetti';
            colorArray = colors.confetti;
        }

        const size = Math.random() * 12 + 6;
        const color = colorArray[Math.floor(Math.random() * colorArray.length)];
        
        let speedX = (Math.random() * 2 - 1);
        let speedY = -(Math.random() * 1.5 + 1); // Float up
        
        if (type === 'confetti') {
            // Confetti falls down
            speedY = (Math.random() * 2 + 1.5); // Positive speed down
            speedX = (Math.random() * 4 - 2);
        }

        const x = Math.random() * canvas.width;
        // Confetti starts at the top, others start at the bottom
        const y = (type === 'confetti') ? -20 : canvas.height + 20;

        particles.push(new Particle(type, x, y, size, color, speedX, speedY));
    }

    // Spawn an explosion/burst of particles
    function triggerConfettiBurst(num = 80) {
        for (let i = 0; i < num; i++) {
            const size = Math.random() * 10 + 6;
            const color = colors.confetti[Math.floor(Math.random() * colors.confetti.length)];
            const angle = Math.random() * Math.PI * 2;
            const velocity = Math.random() * 6 + 4;
            const speedX = Math.cos(angle) * velocity;
            const speedY = Math.sin(angle) * velocity - 2; // slight upward bias
            const x = canvas.width / 2;
            const y = canvas.height * 0.45; // Center of screen card area

            particles.push(new Particle('confetti', x, y, size, color, speedX, speedY, 150));
        }
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Control spawn rate based on screen size and particle mode
        const spawnChance = state.currentParticleMode === 'ending' ? 0.25 : 0.08;
        if (Math.random() < spawnChance && particles.length < 150) {
            spawnParticle();
        }

        particles = particles.filter(p => {
            const isAlive = p.update();
            if (isAlive) p.draw();
            return isAlive;
        });

        animationFrameId = requestAnimationFrame(animateParticles);
    }
    
    // Start particle system loop
    animateParticles();


    // 3. TYPING EFFECT UTILITY
    function typeText(elementId, text, callback, delayBetweenLines = 1000) {
        const element = document.getElementById(elementId);
        element.innerHTML = '';
        let i = 0;
        
        function typing() {
            if (i < text.length) {
                // If character is tag or emoji, handle properly
                if (text.charAt(i) === '<') {
                    // Quick tag skipper
                    const tagEnd = text.indexOf('>', i);
                    element.innerHTML += text.substring(i, tagEnd + 1);
                    i = tagEnd + 1;
                } else {
                    element.innerHTML += text.charAt(i);
                    i++;
                }
                setTimeout(typing, state.textTypingSpeed);
            } else if (callback) {
                setTimeout(callback, delayBetweenLines);
            }
        }
        typing();
    }


    // 4. TRANSITION / ROUTING MANAGEMENT
    function showScreen(screenId) {
        const activeScreen = document.querySelector('.screen.active');
        const nextScreen = document.getElementById(screenId);
        
        if (!nextScreen) return;

        if (activeScreen) {
            activeScreen.style.opacity = '0';
            activeScreen.style.transform = 'translateY(-20px) scale(0.96)';
            
            setTimeout(() => {
                activeScreen.classList.remove('active');
                nextScreen.classList.add('active');
                
                // Force layout reflow for CSS animations to kick in
                nextScreen.offsetHeight;
                
                nextScreen.style.opacity = '1';
                nextScreen.style.transform = 'translateY(0) scale(1)';
                
                state.currentScreen = screenId;
                handleScreenHooks(screenId);
            }, 600);
        } else {
            nextScreen.classList.add('active');
            nextScreen.style.opacity = '1';
            nextScreen.style.transform = 'translateY(0) scale(1)';
            state.currentScreen = screenId;
            handleScreenHooks(screenId);
        }
    }

    // Screen specific logic hooks
    function handleScreenHooks(screenId) {
        switch (screenId) {
            case 'screen-landing':
                state.currentParticleMode = 'hearts';
                runLandingSequence();
                break;
            case 'screen-good-path':
                state.currentParticleMode = 'hearts';
                runGoodPathSequence();
                break;
            case 'screen-compliments':
                state.currentParticleMode = 'hearts';
                // Compliments are animated via CSS staggered delays
                // Displaying the button after all compliment cards have animated
                const complimentBtn = document.getElementById('btn-open-special');
                complimentBtn.classList.remove('show');
                setTimeout(() => {
                    complimentBtn.classList.add('show');
                }, 2400); // 5 cards * 0.4s delay + transition allowance
                break;
            case 'screen-not-good':
                state.currentParticleMode = 'stars';
                runNotGoodSequence();
                break;
            case 'screen-support':
                state.currentParticleMode = 'stars';
                break;
            case 'screen-final-card':
                state.currentParticleMode = 'hearts';
                break;
            case 'screen-gift':
                state.currentParticleMode = 'none';
                runGiftSequence();
                break;
            case 'screen-ending':
                state.currentParticleMode = 'ending';
                break;
        }
    }


    // 5. SCREEN SEQUENCE LOGIC

    // Sequence for LANDING SCREEN
    function runLandingSequence() {
        const buttons = document.querySelector('.fade-in-buttons');
        buttons.classList.remove('show');
        
        typeText('landing-title', 'Hey Babe ❤️', () => {
            // Short Pause then clear/type next sentence
            setTimeout(() => {
                typeText('landing-title', 'How are you today?', () => {
                    buttons.classList.add('show');
                });
            }, 800);
        });
    }

    // Sequence for GOOD PATH SCREEN
    function runGoodPathSequence() {
        const messages = [
            "Yayyy! I'm happy you're doing well today ❤️",
            "Keep smiling because your smile makes the world brighter ✨",
            "You deserve happiness 🌸",
            "I'm proud of you 💖",
            "You are amazing just the way you are 🌷"
        ];
        const msgEl = document.getElementById('good-message');
        const continueBtn = document.getElementById('btn-good-continue');
        
        continueBtn.classList.remove('show');
        msgEl.innerHTML = '';
        
        let index = 0;
        
        function showNextMessage() {
            if (index < messages.length) {
                msgEl.style.opacity = '0';
                msgEl.style.transform = 'translateY(10px)';
                
                setTimeout(() => {
                    msgEl.innerHTML = messages[index];
                    msgEl.style.opacity = '1';
                    msgEl.style.transform = 'translateY(0)';
                    
                    index++;
                    // Display next message after 2.6 seconds
                    setTimeout(showNextMessage, 2800);
                }, 300);
            } else {
                continueBtn.classList.add('show');
            }
        }
        
        // Start the message cascade
        showNextMessage();
    }

    // Sequence for NOT GOOD PATH SCREEN
    function runNotGoodSequence() {
        const messages = [
            "Aww babe 🥺",
            "It's okay to have difficult days.",
            "You don't need to be strong all the time.",
            "Bad days don't define you.",
            "You are loved more than you know ❤️",
            "You matter.",
            "You are important."
        ];
        const msgEl = document.getElementById('sad-message');
        const continueBtn = document.getElementById('btn-sad-continue');
        
        continueBtn.classList.remove('show');
        msgEl.innerHTML = '';
        
        let index = 0;
        
        function showNextMessage() {
            if (index < messages.length) {
                msgEl.style.opacity = '0';
                msgEl.style.transform = 'translateY(10px)';
                
                setTimeout(() => {
                    msgEl.innerHTML = messages[index];
                    msgEl.style.opacity = '1';
                    msgEl.style.transform = 'translateY(0)';
                    
                    index++;
                    // Display next comforting message after 2.6 seconds
                    setTimeout(showNextMessage, 2800);
                }, 300);
            } else {
                continueBtn.classList.add('show');
            }
        }
        
        showNextMessage();
    }

    // Sequence for GIFT SCREEN
    function runGiftSequence() {
        const suspenseMsg = document.getElementById('suspense-msg');
        const suspenseContainer = document.getElementById('gift-suspense');
        const giftContentContainer = document.getElementById('gift-content');
        const giftBoxAnim = document.getElementById('gift-box-anim');
        
        suspenseContainer.classList.remove('hide');
        giftContentContainer.classList.add('hide');
        suspenseMsg.innerHTML = '';
        
        // Reset SVG lid and body states
        document.querySelector('.gift-lid').classList.remove('open');
        document.querySelector('.gift-body').classList.remove('burst');
        giftBoxAnim.classList.remove('gift-box-shake');
        
        // Stage 1: "Wait... 👀"
        typeText('suspense-msg', 'Wait... 👀', () => {
            // Stage 2: "You thought the card was the final surprise?"
            setTimeout(() => {
                typeText('suspense-msg', 'You thought the card was the final surprise?', () => {
                    // Stage 3: "Not yet... ❤️"
                    setTimeout(() => {
                        typeText('suspense-msg', 'Not yet... ❤️', () => {
                            // Shake the gift box to prompt click
                            setTimeout(() => {
                                giftBoxAnim.classList.add('gift-box-shake');
                                suspenseMsg.innerHTML = "🎁 Click the gift box to open! 🎁";
                            }, 800);
                        });
                    }, 1500);
                });
            }, 1800);
        });
        
        // Interactive gift box click event
        giftBoxAnim.onclick = () => {
            if (!giftBoxAnim.classList.contains('gift-box-shake')) return; // ignore click before text finishes
            
            // Disable click
            giftBoxAnim.onclick = null;
            giftBoxAnim.classList.remove('gift-box-shake');
            
            // Trigger SVG Opening animation
            document.querySelector('.gift-lid').classList.add('open');
            
            setTimeout(() => {
                document.querySelector('.gift-body').classList.add('burst');
                
                // Explode Confetti!
                state.currentParticleMode = 'confetti';
                triggerConfettiBurst(120);
                
                // Transition to revealed content
                setTimeout(() => {
                    suspenseContainer.classList.add('hide');
                    giftContentContainer.classList.remove('hide');
                    state.currentParticleMode = 'sparkles';
                }, 800);
            }, 600);
        };
    }


    // 6. EVENT LISTENERS FOR BUTTONS
    
    // Landing Buttons
    document.getElementById('btn-good').addEventListener('click', () => {
        state.moodPath = 'good';
        showScreen('screen-good-path');
    });

    document.getElementById('btn-not-good').addEventListener('click', () => {
        state.moodPath = 'not-good';
        showScreen('screen-not-good');
    });

    // Good Path Continue Button
    document.getElementById('btn-good-continue').addEventListener('click', () => {
        showScreen('screen-compliments');
    });

    // Compliments Open Special Card Button
    document.getElementById('btn-open-special').addEventListener('click', () => {
        showScreen('screen-final-card');
    });

    // Not Good Continue Button
    document.getElementById('btn-sad-continue').addEventListener('click', () => {
        showScreen('screen-support');
    });

    // Support Continue Button
    document.getElementById('btn-support-continue').addEventListener('click', () => {
        showScreen('screen-final-card');
    });

    // Final Card Close Card Button (Playful interaction)
    document.getElementById('btn-close-card').addEventListener('click', () => {
        const card = document.querySelector('.final-letter-card');
        const giftBtn = document.getElementById('btn-gift');
        
        // Shake the card to show it's "locked"
        card.style.animation = 'none';
        card.offsetHeight; // trigger reflow
        card.style.animation = 'shakeBox 0.5s ease-in-out';
        
        // Pulse highlight the gift button
        giftBtn.classList.remove('pulse-highlight');
        giftBtn.offsetHeight;
        giftBtn.classList.add('pulse-highlight');
        
        // Show playful tip in letter
        const letterScrollable = document.querySelector('.letter-scrollable');
        const tipEl = document.createElement('p');
        tipEl.className = 'highlight-text';
        tipEl.style.marginTop = '15px';
        tipEl.style.borderLeft = '3px solid #C084FC';
        tipEl.style.background = 'rgba(216, 180, 248, 0.2)';
        tipEl.innerHTML = "🤭 No closing allowed! Your final surprise is waiting! Go ahead, click the Gift button! 👉🎁";
        
        // Remove existing tip if already present
        const existingTip = letterScrollable.querySelector('.letter-scrollable .highlight-text[style*="rgba(216"]');
        if (existingTip) existingTip.remove();
        
        letterScrollable.appendChild(tipEl);
        letterScrollable.scrollTop = letterScrollable.scrollHeight; // scroll to bottom
    });

    // Final Card Open Gift Button
    document.getElementById('btn-gift').addEventListener('click', () => {
        showScreen('screen-gift');
    });

    // Gift Final Message Button
    document.getElementById('btn-final-msg').addEventListener('click', () => {
        showScreen('screen-ending');
    });

    // Replay / Experience Again Button
    document.getElementById('btn-replay').addEventListener('click', () => {
        state.moodPath = null;
        particles = [];
        
        // Remove custom warning text if any was added on the Final Card
        const letterScrollable = document.querySelector('.letter-scrollable');
        const customTips = letterScrollable.querySelectorAll('.highlight-text[style*="rgba(216"]');
        customTips.forEach(tip => tip.remove());
        
        // Go back to landing
        showScreen('screen-landing');
    });


    // 7. INITIAL START
    runLandingSequence();
});
