const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const isSmallScreen = window.innerWidth < 768;

// ===== SMOOTH SCROLL (Lenis) =====
// Falls back to native CSS smooth scroll if the CDN script fails to load.
let lenis = null;
if (window.Lenis && !prefersReducedMotion) {
    lenis = new Lenis({ lerp: 0.1 });
    const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);

    // In-page links: let Lenis animate (native hash jumps fight it). 80px = fixed navbar.
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', (e) => {
            const target = document.querySelector(link.getAttribute('href'));
            if (!target) return;
            e.preventDefault();
            lenis.scrollTo(target, { offset: -80 });
        });
    });
}

// ===== PARTICLES.JS CONFIGURATION =====
if (!prefersReducedMotion) particlesJS('particles-js', {
    particles: {
        number: {
            value: isSmallScreen ? 25 : 45,
            density: {
                enable: true,
                value_area: 800
            }
        },
        color: {
            value: '#00ff88'
        },
        shape: {
            type: 'circle',
            stroke: {
                width: 0,
                color: '#000000'
            }
        },
        opacity: {
            value: 0.5,
            random: false,
            anim: {
                enable: false,
                speed: 1,
                opacity_min: 0.1,
                sync: false
            }
        },
        size: {
            value: 3,
            random: true,
            anim: {
                enable: false,
                speed: 40,
                size_min: 0.1,
                sync: false
            }
        },
        line_linked: {
            enable: true,
            distance: 140,
            color: '#00ff88',
            opacity: 0.4,
            width: 1
        },
        move: {
            enable: true,
            speed: 2,
            direction: 'none',
            random: false,
            straight: false,
            out_mode: 'out',
            bounce: false,
            attract: {
                enable: false,
                rotateX: 600,
                rotateY: 1200
            }
        }
    },
    interactivity: {
        detect_on: 'canvas',
        events: {
            onhover: {
                enable: true,
                mode: 'grab'
            },
            onclick: {
                enable: true,
                mode: 'push'
            },
            resize: true
        },
        modes: {
            grab: {
                distance: 140,
                line_linked: {
                    opacity: 1
                }
            },
            bubble: {
                distance: 400,
                size: 40,
                duration: 2,
                opacity: 8,
                speed: 3
            },
            repulse: {
                distance: 200,
                duration: 0.4
            },
            push: {
                particles_nb: 4
            },
            remove: {
                particles_nb: 2
            }
        }
    },
    retina_detect: false // retina doubles canvas pixels; not worth the frame cost
});

// ===== CUSTOM CURSOR =====
// Moved with transform in one rAF loop (no layout work); follower eases behind.
const cursor = document.querySelector('.cursor');
const cursorFollower = document.querySelector('.cursor-follower');

if (finePointer) {
    document.body.classList.add('has-custom-cursor');
    let mouseX = -100, mouseY = -100, followX = -100, followY = -100;
    let cursorScale = 1, followerScale = 1;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    }, { passive: true });

    const renderCursor = () => {
        followX += (mouseX - followX) * 0.18;
        followY += (mouseY - followY) * 0.18;
        cursor.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%) scale(${cursorScale})`;
        cursorFollower.style.transform = `translate3d(${followX}px, ${followY}px, 0) translate(-50%, -50%) scale(${followerScale})`;
        requestAnimationFrame(renderCursor);
    };
    requestAnimationFrame(renderCursor);

    document.querySelectorAll('a, button, .btn').forEach(el => {
        el.addEventListener('mouseenter', () => { cursorScale = 2; followerScale = 1.5; });
        el.addEventListener('mouseleave', () => { cursorScale = 1; followerScale = 1; });
    });
} else {
    cursor.remove();
    cursorFollower.remove();
}

// ===== NAVIGATION =====
const navbar = document.querySelector('.navbar');
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');
const navLinks = document.querySelectorAll('.nav-link');

// Mobile menu toggle
hamburger.addEventListener('click', () => {
    navMenu.classList.toggle('active');
    hamburger.classList.toggle('active');
});

// Close mobile menu on link click
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        hamburger.classList.remove('active');
    });
});

// ===== TYPING ANIMATION =====
const roles = [
    'Developer',
    'IT Engineering Student',
    'Hackathon Builder',
    'Visual Thinker',
    'Artist'
];

let roleIndex = 0;
let charIndex = 0;
let isDeleting = false;
const typingSpeed = 100;
const deletingSpeed = 50;
const pauseTime = 2000;

function typeRole() {
    const rolesElement = document.querySelector('.roles');
    const currentRole = roles[roleIndex];
    
    if (isDeleting) {
        rolesElement.textContent = currentRole.substring(0, charIndex - 1);
        charIndex--;
    } else {
        rolesElement.textContent = currentRole.substring(0, charIndex + 1);
        charIndex++;
    }
    
    if (!isDeleting && charIndex === currentRole.length) {
        setTimeout(() => {
            isDeleting = true;
        }, pauseTime);
    } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
    }
    
    const speed = isDeleting ? deletingSpeed : typingSpeed;
    setTimeout(typeRole, speed);
}

// Start typing animation
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(typeRole, 1000);
});

// ===== COUNTER ANIMATION =====
const counters = document.querySelectorAll('.counter');
const observerOptions = {
    threshold: 0.5
};

const animateCounter = (counter) => {
    const target = +counter.getAttribute('data-target');
    const duration = 1200;
    const start = performance.now();
    const step = (now) => {
        const t = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        counter.textContent = t < 1 ? Math.round(target * eased) : target + '+';
        if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
};

const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
        }
    });
}, observerOptions);

counters.forEach(counter => {
    counterObserver.observe(counter);
});

// ===== SKILL PROGRESS BARS =====
const skillProgressBars = document.querySelectorAll('.skill-progress');

const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const progress = entry.target.getAttribute('data-progress');
            entry.target.style.width = progress + '%';
            skillObserver.unobserve(entry.target);
        }
    });
}, observerOptions);

skillProgressBars.forEach(bar => {
    skillObserver.observe(bar);
});

// ===== AOS (Animate On Scroll) INITIALIZATION =====
AOS.init({
    disable: prefersReducedMotion,
    duration: 700,
    once: true,
    offset: 100,
    easing: 'ease-out-cubic'
});

// ===== GLITCH EFFECT ON HOVER =====
const glitchElements = document.querySelectorAll('.glitch');
glitchElements.forEach(el => {
    el.addEventListener('mouseenter', () => {
        el.style.animation = 'glitch 0.3s infinite';
    });
    
    el.addEventListener('mouseleave', () => {
        el.style.animation = 'glitch 5s infinite';
    });
});

// ===== SCROLL EFFECTS (one rAF-throttled listener) =====
const floatingShapes = document.querySelector('.floating-shapes');
const backToTopBtn = document.querySelector('.back-to-top');
let scrollTicking = false;

const onScrollFrame = () => {
    const y = window.scrollY;
    navbar.classList.toggle('scrolled', y > 100);
    backToTopBtn.classList.toggle('visible', y > 500);
    if (floatingShapes && !prefersReducedMotion && y < window.innerHeight * 1.5) {
        floatingShapes.style.transform = `translate3d(0, ${y * 0.5}px, 0)`;
    }
    scrollTicking = false;
};

window.addEventListener('scroll', () => {
    if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(onScrollFrame);
    }
}, { passive: true });
onScrollFrame();

backToTopBtn.addEventListener('click', () => {
    if (lenis) lenis.scrollTo(0);
    else window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ===== 3D TILT EFFECT (project + skill cards) =====
const addTilt = (cards, strength, extra) => {
    cards.forEach(card => {
        let rect = null, frame = 0;
        card.addEventListener('mouseenter', () => { rect = card.getBoundingClientRect(); });
        card.addEventListener('mousemove', (e) => {
            if (frame) return;
            frame = requestAnimationFrame(() => {
                frame = 0;
                if (!rect) rect = card.getBoundingClientRect();
                const rotateX = (e.clientY - rect.top - rect.height / 2) / strength;
                const rotateY = (rect.width / 2 - (e.clientX - rect.left)) / strength;
                card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) ${extra}`;
            });
        });
        card.addEventListener('mouseleave', () => {
            cancelAnimationFrame(frame);
            frame = 0;
            rect = null;
            card.style.transform = '';
        });
    });
};

if (finePointer && !prefersReducedMotion) {
    addTilt(document.querySelectorAll('.project-card'), 20, 'translateY(-8px)');
    addTilt(document.querySelectorAll('.skill-card'), 12, 'scale(1.04) translateY(-8px)');
}

// ===== SCROLL REVEAL ANIMATIONS =====
const revealElements = document.querySelectorAll('.hero-title, .hero-subtitle, .hero-description, .hero-buttons, .social-links');

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
            setTimeout(() => {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }, index * 200);
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.1 });

if (!prefersReducedMotion) revealElements.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(40px)';
    el.style.transition = 'opacity 0.8s cubic-bezier(0.22, 1, 0.36, 1), transform 0.8s cubic-bezier(0.22, 1, 0.36, 1)';
    revealObserver.observe(el);
});

// ===== EASTER EGG: KONAMI CODE =====
let konamiCode = [];
const konamiSequence = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

document.addEventListener('keydown', (e) => {
    konamiCode.push(e.key);
    konamiCode.splice(-konamiSequence.length - 1, konamiCode.length - konamiSequence.length);
    
    if (konamiCode.join('').includes(konamiSequence.join(''))) {
        activateEasterEgg();
    }
});

function activateEasterEgg() {
    // Create confetti effect
    const colors = ['#00ff88', '#0066ff', '#ff0066', '#ffff00', '#ff00ff'];
    
    for (let i = 0; i < 100; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.style.position = 'fixed';
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.top = '-10px';
            confetti.style.width = '10px';
            confetti.style.height = '10px';
            confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.borderRadius = '50%';
            confetti.style.zIndex = '9999';
            confetti.style.pointerEvents = 'none';
            document.body.appendChild(confetti);
            
            const fallDuration = Math.random() * 3 + 2;
            const rotate = Math.random() * 360;
            const drift = (Math.random() - 0.5) * 200;
            
            confetti.animate([
                { transform: 'translateY(0) rotate(0deg) translateX(0)' },
                { transform: `translateY(${window.innerHeight + 20}px) rotate(${rotate}deg) translateX(${drift}px)` }
            ], {
                duration: fallDuration * 1000,
                easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
            }).onfinish = () => {
                confetti.remove();
            };
        }, i * 30);
    }
    
    // Show alert
    setTimeout(() => {
        alert('🎉 You found the Easter Egg! Konami Code Activated! 🎮');
    }, 500);
}

// ===== CONTACT FORM =====
const contactForm = document.querySelector('.contact-form');
const formStatus = document.querySelector('.form-status');

// No backend: open the visitor's mail app with the message pre-filled.
contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = contactForm.elements;
    const body = `${f.message.value}\n\n- ${f.name.value} (${f.email.value})`;
    window.location.href = `mailto:ccchiragvaze@gmail.com?subject=${encodeURIComponent(f.subject.value)}&body=${encodeURIComponent(body)}`;
    formStatus.className = 'form-status success';
    formStatus.textContent = '✓ Opening your email app...';
    contactForm.reset();
});

// ===== CONSOLE MESSAGE =====
console.log('%c👋 Hey there, Developer!', 'color: #00ff88; font-size: 20px; font-weight: bold;');
console.log('%cWelcome to my portfolio! 🚀', 'color: #0066ff; font-size: 16px;');
console.log('%cFeel free to explore the code!', 'color: #ff0066; font-size: 14px;');
console.log('%c- Chirag Vaze', 'color: #00ff88; font-size: 12px; font-style: italic;');
