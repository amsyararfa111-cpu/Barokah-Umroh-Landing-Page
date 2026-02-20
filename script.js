/* ===================================================================
   BAROKAH UMRAH LANDING PAGE — JAVASCRIPT
   Interactions, animations, carousel, form validation
   =================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    // ===================== AOS INIT =====================
    AOS.init({
        duration: 800,
        easing: 'ease-out-cubic',
        once: true,
        offset: 80,
        disable: 'mobile'
    });

    // ===================== NAVBAR SCROLL =====================
    const navbar = document.getElementById('navbar');
    const backToTop = document.getElementById('backToTop');
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    function handleScroll() {
        const scrollY = window.scrollY;

        // Navbar background
        if (scrollY > 60) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Back to top button
        if (scrollY > 500) {
            backToTop.classList.add('show');
        } else {
            backToTop.classList.remove('show');
        }

        // Active nav link
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120;
            const sectionHeight = section.offsetHeight;
            if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    // Back to top click
    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // ===================== MOBILE MENU =====================
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');

    navToggle.addEventListener('click', () => {
        navToggle.classList.toggle('active');
        navMenu.classList.toggle('open');
        document.body.style.overflow = navMenu.classList.contains('open') ? 'hidden' : '';
    });

    // Close menu on link click
    navMenu.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            navToggle.classList.remove('active');
            navMenu.classList.remove('open');
            document.body.style.overflow = '';
        });
    });

    // ===================== COUNTER ANIMATION =====================
    const statNumbers = document.querySelectorAll('.stat-number[data-target]');
    let countersAnimated = false;

    function animateCounters() {
        if (countersAnimated) return;

        const heroStats = document.querySelector('.hero-stats');
        if (!heroStats) return;

        const rect = heroStats.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
            countersAnimated = true;

            statNumbers.forEach(el => {
                const target = parseInt(el.getAttribute('data-target'));
                const duration = 2000;
                const startTime = performance.now();

                function updateCounter(currentTime) {
                    const elapsed = currentTime - startTime;
                    const progress = Math.min(elapsed / duration, 1);

                    // Ease out cubic
                    const eased = 1 - Math.pow(1 - progress, 3);
                    const current = Math.round(eased * target);

                    el.textContent = current.toLocaleString();

                    if (progress < 1) {
                        requestAnimationFrame(updateCounter);
                    }
                }

                requestAnimationFrame(updateCounter);
            });
        }
    }

    window.addEventListener('scroll', animateCounters, { passive: true });
    // Check on load too
    setTimeout(animateCounters, 500);

    // ===================== TESTIMONIALS CAROUSEL =====================
    const carouselTrack = document.getElementById('carouselTrack');
    const prevBtn = document.getElementById('carouselPrev');
    const nextBtn = document.getElementById('carouselNext');
    const dotsContainer = document.getElementById('carouselDots');
    const cards = carouselTrack.querySelectorAll('.testimonial-card');
    let currentSlide = 0;
    let autoPlayTimer;

    // Create dots
    cards.forEach((_, index) => {
        const dot = document.createElement('button');
        dot.classList.add('carousel-dot');
        dot.setAttribute('aria-label', `Go to testimonial ${index + 1}`);
        if (index === 0) dot.classList.add('active');
        dot.addEventListener('click', () => goToSlide(index));
        dotsContainer.appendChild(dot);
    });

    const dots = dotsContainer.querySelectorAll('.carousel-dot');

    function goToSlide(index) {
        currentSlide = index;
        carouselTrack.style.transform = `translateX(-${currentSlide * 100}%)`;

        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === currentSlide);
        });
    }

    function nextSlide() {
        goToSlide((currentSlide + 1) % cards.length);
    }

    function prevSlide() {
        goToSlide((currentSlide - 1 + cards.length) % cards.length);
    }

    nextBtn.addEventListener('click', () => {
        nextSlide();
        resetAutoPlay();
    });

    prevBtn.addEventListener('click', () => {
        prevSlide();
        resetAutoPlay();
    });

    // Auto play
    function startAutoPlay() {
        autoPlayTimer = setInterval(nextSlide, 5000);
    }

    function resetAutoPlay() {
        clearInterval(autoPlayTimer);
        startAutoPlay();
    }

    startAutoPlay();

    // Touch support for carousel
    let touchStartX = 0;
    let touchEndX = 0;

    carouselTrack.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    carouselTrack.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        const diff = touchStartX - touchEndX;

        if (Math.abs(diff) > 50) {
            if (diff > 0) {
                nextSlide();
            } else {
                prevSlide();
            }
            resetAutoPlay();
        }
    }, { passive: true });

    // ===================== FORM VALIDATION =====================
    const contactForm = document.getElementById('contactForm');
    const submitBtn = document.getElementById('submitBtn');
    const formSuccess = document.getElementById('formSuccess');

    function showError(fieldId, message) {
        const group = document.getElementById(fieldId).closest('.form-group');
        const errorEl = document.getElementById(`${fieldId}Error`);
        if (group) group.classList.add('error');
        if (errorEl) errorEl.textContent = message;
    }

    function clearError(fieldId) {
        const group = document.getElementById(fieldId).closest('.form-group');
        const errorEl = document.getElementById(`${fieldId}Error`);
        if (group) group.classList.remove('error');
        if (errorEl) errorEl.textContent = '';
    }

    function validateField(fieldId, value, rules) {
        clearError(fieldId);

        if (rules.required && !value.trim()) {
            showError(fieldId, `${rules.label} is required`);
            return false;
        }

        if (rules.email && value.trim()) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
                showError(fieldId, 'Please enter a valid email address');
                return false;
            }
        }

        if (rules.phone && value.trim()) {
            const phoneRegex = /^[\+]?[0-9\s\-\(\)]{8,}$/;
            if (!phoneRegex.test(value)) {
                showError(fieldId, 'Please enter a valid phone number');
                return false;
            }
        }

        return true;
    }

    // Real-time validation on blur
    ['fullName', 'email', 'phone'].forEach(fieldId => {
        const input = document.getElementById(fieldId);
        if (input) {
            input.addEventListener('blur', () => {
                const rules = {
                    fullName: { required: true, label: 'Full name' },
                    email: { required: true, email: true, label: 'Email' },
                    phone: { required: true, phone: true, label: 'Phone number' }
                };
                validateField(fieldId, input.value, rules[fieldId]);
            });

            // Clear error on input
            input.addEventListener('input', () => clearError(fieldId));
        }
    });

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const fullName = document.getElementById('fullName').value;
        const email = document.getElementById('email').value;
        const phone = document.getElementById('phone').value;

        let isValid = true;

        if (!validateField('fullName', fullName, { required: true, label: 'Full name' })) isValid = false;
        if (!validateField('email', email, { required: true, email: true, label: 'Email' })) isValid = false;
        if (!validateField('phone', phone, { required: true, phone: true, label: 'Phone number' })) isValid = false;

        if (!isValid) return;

        // Simulate submit
        submitBtn.classList.add('loading');
        submitBtn.disabled = true;

        setTimeout(() => {
            contactForm.style.display = 'none';
            formSuccess.classList.add('show');
            submitBtn.classList.remove('loading');
            submitBtn.disabled = false;
        }, 1500);
    });

    // ===================== NEWSLETTER FORM =====================
    const newsletterForm = document.getElementById('newsletterForm');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const input = newsletterForm.querySelector('input');
            if (input && input.value.trim()) {
                const btn = newsletterForm.querySelector('button');
                btn.innerHTML = '<i class="fas fa-check"></i>';
                input.value = '';
                input.placeholder = 'Subscribed!';
                input.disabled = true;
                setTimeout(() => {
                    btn.innerHTML = '<i class="fas fa-paper-plane"></i>';
                    input.placeholder = 'Your email address';
                    input.disabled = false;
                }, 3000);
            }
        });
    }

    // ===================== SMOOTH SCROLL FOR ALL ANCHORS =====================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const targetEl = document.querySelector(targetId);
            if (targetEl) {
                e.preventDefault();
                targetEl.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // ===================== SCROLL REVEAL (Fallback if AOS doesn't load) =====================
    // This is a lightweight fallback
    if (typeof AOS === 'undefined') {
        const revealElements = document.querySelectorAll('[data-aos]');
        const revealObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.style.opacity = '1';
                        entry.target.style.transform = 'translateY(0)';
                        revealObserver.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.1 }
        );

        revealElements.forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(30px)';
            el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            revealObserver.observe(el);
        });
    }
});
