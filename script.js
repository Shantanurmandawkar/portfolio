document.addEventListener('DOMContentLoaded', () => {
    const body = document.body;

    // 1. Mobile Menu Toggle
    const mobileBtn = document.querySelector('.mobile-btn');
    const navLinks = document.querySelector('.nav-links');

    const setMenuState = (isOpen) => {
        if (!mobileBtn || !navLinks) return;
        navLinks.classList.toggle('active', isOpen);
        const icon = mobileBtn.querySelector('i');
        if (icon) {
            icon.classList.toggle('fa-bars', !isOpen);
            icon.classList.toggle('fa-times', isOpen);
        }
        mobileBtn.setAttribute('aria-expanded', String(isOpen));
    };

    if (mobileBtn && navLinks) {
        mobileBtn.addEventListener('click', () => {
            setMenuState(!navLinks.classList.contains('active'));
        });

        document.querySelectorAll('.nav-links a').forEach((link) => {
            link.addEventListener('click', () => setMenuState(false));
        });
    }

    // 2. Dark Mode Toggle
    const themeBtn = document.querySelector('.theme-btn');
    const themeIcon = themeBtn ? themeBtn.querySelector('i') : null;

    const applyTheme = (isDark) => {
        body.classList.toggle('dark-mode', isDark);
        if (themeIcon) {
            themeIcon.classList.toggle('fa-moon', !isDark);
            themeIcon.classList.toggle('fa-sun', isDark);
        }
        if (themeBtn) {
            themeBtn.setAttribute('aria-pressed', String(isDark));
        }
    };

    try {
        const savedTheme = window.localStorage.getItem('theme');
        if (savedTheme === 'dark' || savedTheme === 'light') {
            applyTheme(savedTheme === 'dark');
        }
    } catch (_) {
        // Ignore storage errors
    }

    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            const isDark = !body.classList.contains('dark-mode');
            applyTheme(isDark);
            try {
                window.localStorage.setItem('theme', isDark ? 'dark' : 'light');
            } catch (_) {
                // Ignore storage errors
            }
        });
    }

    // 3. Scroll Reveal (progressive enhancement; never hides visible sections)
    const reveals = document.querySelectorAll('.reveal');
    const prefersReducedMotion =
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!prefersReducedMotion && 'IntersectionObserver' in window && reveals.length > 0) {
        body.classList.add('reveal-init');

        const markVisible = () => {
            const vh = window.innerHeight || document.documentElement.clientHeight;
            reveals.forEach((el) => {
                if (el.getBoundingClientRect().top < vh * 0.98) {
                    el.classList.add('active');
                }
            });
        };

        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('active');
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.02 }
        );

        reveals.forEach((el) => observer.observe(el));
        window.addEventListener('scroll', markVisible, { passive: true });
        window.addEventListener('hashchange', markVisible);
        window.requestAnimationFrame(markVisible);
    }

    // 4. AJAX Form Submission
    const contactForm = document.getElementById('contact-form');
    const formStatus = document.getElementById('form-status');
    let statusTimeoutId = null;

    const showStatus = (message, type) => {
        if (!formStatus) return;
        if (statusTimeoutId) window.clearTimeout(statusTimeoutId);
        formStatus.textContent = message;
        formStatus.className = `form-status ${type}`;
        statusTimeoutId = window.setTimeout(() => {
            formStatus.className = 'form-status';
            formStatus.textContent = '';
        }, 5000);
    };

    if (contactForm) {
        contactForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            const submitBtn = contactForm.querySelector('.submit-btn');
            const originalBtnText = submitBtn ? submitBtn.innerHTML : 'Send Message';

            if (submitBtn) {
                submitBtn.innerHTML = 'Sending... <i class="fas fa-spinner fa-spin" aria-hidden="true"></i>';
                submitBtn.disabled = true;
            }

            try {
                const response = await fetch(contactForm.action, {
                    method: contactForm.method || 'POST',
                    body: new FormData(contactForm),
                    headers: { Accept: 'application/json' }
                });

                if (response.ok) {
                    showStatus('Thank you! Your message has been sent successfully.', 'success');
                    contactForm.reset();
                } else {
                    showStatus('There was a problem submitting your form. Please try again.', 'error');
                }
            } catch (_) {
                showStatus('Network error while sending your message. Please try again.', 'error');
            } finally {
                if (submitBtn) {
                    submitBtn.innerHTML = originalBtnText;
                    submitBtn.disabled = false;
                }
            }
        });
    }
});
