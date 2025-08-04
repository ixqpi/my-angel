// Global variables
let isScrolling = false;
let scrollProgress = 0;
let lastScrollTop = 0;
let requestId = null;

// DOM elements
const planetContainer = document.getElementById('planetContainer');
const heartPlanet = document.getElementById('heartPlanet');
const floatingHearts = document.getElementById('floatingHearts');
const content = document.getElementById('content');
const textSections = document.querySelectorAll('.text-section');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeScene();
    setupScrollListener();
    setupIntersectionObserver();
    createInitialHearts();
});

// Initialize the 3D scene
function initializeScene() {
    // Set initial planet position
    updatePlanetPosition(0);
    
    // Add some initial floating hearts
    for (let i = 0; i < 5; i++) {
        setTimeout(() => {
            createFloatingHeart();
        }, i * 500);
    }
}

// Setup scroll event listener with throttling
function setupScrollListener() {
    let ticking = false;
    
    window.addEventListener('scroll', function() {
        if (!ticking) {
            requestAnimationFrame(updateOnScroll);
            ticking = true;
        }
    });
    
    function updateOnScroll() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        
        // Calculate scroll progress (0 to 1)
        scrollProgress = Math.min(scrollTop / maxScroll, 1);
        
        // Determine scroll direction
        const scrollDirection = scrollTop > lastScrollTop ? 'down' : 'up';
        lastScrollTop = scrollTop;
        
        // Update planet position and create hearts
        updatePlanetPosition(scrollProgress);
        
        // Create floating hearts on scroll
        if (scrollDirection === 'down' && Math.random() < 0.3) {
            createFloatingHeart();
        }
        
        ticking = false;
    }
}

// Update planet position based on scroll
function updatePlanetPosition(progress) {
    // Calculate the Z translation (moving backward)
    const maxTranslateZ = -2000; // Maximum distance to move back
    const translateZ = progress * maxTranslateZ;
    
    // Calculate scale (getting smaller as it moves back)
    const minScale = 0.3;
    const scale = 1 - (progress * (1 - minScale));
    
    // Calculate rotation for more dynamic movement
    const rotationY = progress * 180; // Rotate as it moves back
    const rotationX = Math.sin(progress * Math.PI) * 20; // Subtle X rotation
    
    // Apply transformations
    planetContainer.style.transform = `
        translate(-50%, -50%) 
        translateZ(${translateZ}px) 
        scale(${scale})
        rotateY(${rotationY}deg)
        rotateX(${rotationX}deg)
    `;
    
    // Update rings opacity based on distance
    const rings = document.querySelectorAll('.ring');
    rings.forEach((ring, index) => {
        const opacity = Math.max(0.1, 1 - (progress * 0.8));
        ring.style.opacity = opacity;
        
        // Add slight offset to ring rotations
        const ringRotation = progress * 360 * (index + 1) * 0.5;
        ring.style.transform += ` rotateZ(${ringRotation}deg)`;
    });
}

// Create floating hearts
function createFloatingHeart() {
    const heart = document.createElement('div');
    heart.className = 'floating-heart';
    
    // Random position around the planet
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    const radius = 100 + Math.random() * 200;
    const angle = Math.random() * Math.PI * 2;
    
    const x = centerX + Math.cos(angle) * radius;
    const y = centerY + Math.sin(angle) * radius;
    
    heart.style.left = x + 'px';
    heart.style.top = y + 'px';
    
    // Random size
    const size = 15 + Math.random() * 10;
    heart.style.fontSize = size + 'px';
    
    floatingHearts.appendChild(heart);
    
    // Remove heart after animation
    setTimeout(() => {
        if (heart.parentNode) {
            heart.parentNode.removeChild(heart);
        }
    }, 3000);
}

// Create initial hearts for ambiance
function createInitialHearts() {
    setInterval(() => {
        if (Math.random() < 0.2) { // 20% chance every interval
            createFloatingHeart();
        }
    }, 1000);
}

// Setup intersection observer for text sections
function setupIntersectionObserver() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                
                // Create extra hearts when a section becomes visible
                for (let i = 0; i < 3; i++) {
                    setTimeout(() => {
                        createFloatingHeart();
                    }, i * 200);
                }
            }
        });
    }, {
        threshold: 0.3,
        rootMargin: '0px 0px -100px 0px'
    });
    
    textSections.forEach(section => {
        observer.observe(section);
    });
}

// Add some interactive features
document.addEventListener('mousemove', function(e) {
    // Subtle mouse following effect for the planet
    const mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    const mouseY = (e.clientY / window.innerHeight) * 2 - 1;
    
    // Apply subtle rotation based on mouse position
    const currentTransform = planetContainer.style.transform;
    const additionalRotation = `rotateY(${mouseX * 5}deg) rotateX(${-mouseY * 5}deg)`;
    
    if (!isScrolling) {
        planetContainer.style.transform = currentTransform + ' ' + additionalRotation;
    }
});

// Add click interaction for creating hearts
document.addEventListener('click', function(e) {
    // Create hearts at click position
    const heart = document.createElement('div');
    heart.className = 'floating-heart';
    heart.style.left = e.clientX + 'px';
    heart.style.top = e.clientY + 'px';
    heart.style.fontSize = '25px';
    
    floatingHearts.appendChild(heart);
    
    setTimeout(() => {
        if (heart.parentNode) {
            heart.parentNode.removeChild(heart);
        }
    }, 3000);
});

// Performance optimization: pause animations when tab is not visible
document.addEventListener('visibilitychange', function() {
    const rings = document.querySelectorAll('.ring');
    const planet = document.getElementById('heartPlanet');
    
    if (document.hidden) {
        // Pause animations
        rings.forEach(ring => {
            ring.style.animationPlayState = 'paused';
        });
        planet.style.animationPlayState = 'paused';
    } else {
        // Resume animations
        rings.forEach(ring => {
            ring.style.animationPlayState = 'running';
        });
        planet.style.animationPlayState = 'running';
    }
});

// Smooth scroll behavior for better experience
function smoothScrollTo(targetPosition, duration = 1000) {
    const startPosition = window.pageYOffset;
    const distance = targetPosition - startPosition;
    let startTime = null;

    function animation(currentTime) {
        if (startTime === null) startTime = currentTime;
        const timeElapsed = currentTime - startTime;
        const run = ease(timeElapsed, startPosition, distance, duration);
        window.scrollTo(0, run);
        if (timeElapsed < duration) requestAnimationFrame(animation);
    }

    function ease(t, b, c, d) {
        t /= d / 2;
        if (t < 1) return c / 2 * t * t + b;
        t--;
        return -c / 2 * (t * (t - 2) - 1) + b;
    }

    requestAnimationFrame(animation);
}

// Add keyboard navigation
document.addEventListener('keydown', function(e) {
    switch(e.key) {
        case 'ArrowDown':
        case 'PageDown':
            e.preventDefault();
            const nextSection = getCurrentSection() + 1;
            if (nextSection < textSections.length) {
                scrollToSection(nextSection);
            }
            break;
        case 'ArrowUp':
        case 'PageUp':
            e.preventDefault();
            const prevSection = getCurrentSection() - 1;
            if (prevSection >= 0) {
                scrollToSection(prevSection);
            }
            break;
        case 'Home':
            e.preventDefault();
            smoothScrollTo(0);
            break;
        case 'End':
            e.preventDefault();
            smoothScrollTo(document.documentElement.scrollHeight);
            break;
    }
});

function getCurrentSection() {
    const scrollTop = window.pageYOffset;
    for (let i = 0; i < textSections.length; i++) {
        const section = textSections[i];
        const sectionTop = section.offsetTop;
        const sectionBottom = sectionTop + section.offsetHeight;
        
        if (scrollTop >= sectionTop - 100 && scrollTop < sectionBottom - 100) {
            return i;
        }
    }
    return 0;
}

function scrollToSection(index) {
    if (index >= 0 && index < textSections.length) {
        const section = textSections[index];
        smoothScrollTo(section.offsetTop - 50);
    }
}

// Add touch support for mobile devices
let touchStartY = 0;
let touchEndY = 0;

document.addEventListener('touchstart', function(e) {
    touchStartY = e.changedTouches[0].screenY;
}, { passive: true });

document.addEventListener('touchend', function(e) {
    touchEndY = e.changedTouches[0].screenY;
    handleSwipe();
}, { passive: true });

function handleSwipe() {
    const swipeThreshold = 50;
    const diff = touchStartY - touchEndY;
    
    if (Math.abs(diff) > swipeThreshold) {
        // Create hearts on swipe
        for (let i = 0; i < 2; i++) {
            setTimeout(() => {
                createFloatingHeart();
            }, i * 100);
        }
    }
}

// Initialize resize handler for responsive behavior
window.addEventListener('resize', function() {
    // Recalculate positions on resize
    updatePlanetPosition(scrollProgress);
});

console.log('🌟 كوكب القلوب جاهز! 🌟');
