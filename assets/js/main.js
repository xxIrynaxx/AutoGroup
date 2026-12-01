/* Burger menu */
document.addEventListener("DOMContentLoaded", () => {
    const burger = document.querySelector('.header__burger');
    const nav = document.querySelector('.header__nav');
    if (!burger || !nav) return;

    const toggleMenu = (open) => {
        burger.classList.toggle('is-open', open);
        nav.classList.toggle('is-open', open);
        burger.setAttribute('aria-expanded', open);
        burger.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
    };

    burger.addEventListener('click', () => toggleMenu(!nav.classList.contains('is-open')));

    nav.addEventListener('click', (e) => e.target.closest('a') && toggleMenu(false));
    document.addEventListener('keydown', (e) => e.key === 'Escape' && toggleMenu(false));
});

/* Stats counter */
document.addEventListener("DOMContentLoaded", () => {
    const statsBlock = document.querySelector('.about-us__stats');
    if (!statsBlock) return;

    const counters = statsBlock.querySelectorAll('[data-count]');
    if (!counters.length) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || !('IntersectionObserver' in window)) return;

    const easeOutExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

    const format = (el, value) => `${value}${el.dataset.suffix || ''}`;

    function animateCounter(el, delay = 0) {
        const target = Number(el.dataset.count);
        if (Number.isNaN(target)) return;

        const duration = Number(el.dataset.duration) || 2200;
        let startTime = null;

        const tick = (now) => {
            startTime ??= now;
            const progress = Math.min((now - startTime) / duration, 1);
            el.textContent = format(el, Math.round(target * easeOutExpo(progress)));
            if (progress < 1) requestAnimationFrame(tick);
        };

        setTimeout(() => requestAnimationFrame(tick), delay);
    }

    counters.forEach((el) => {
        el.style.minWidth = `${el.offsetWidth}px`;
        el.textContent = format(el, 0);
    });

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            counters.forEach((el) => animateCounter(el));
            obs.unobserve(entry.target);
        });
    }, { threshold: 0.8 });

    observer.observe(statsBlock);
});

/* Projects slider */
document.addEventListener("DOMContentLoaded", () => {
    const info = document.querySelector(".projects__info");
    const slides = document.querySelectorAll(".projects__slide");
    if (!info || !slides.length) return;

    slides.forEach((slide) => {
        const item = document.createElement("div");
        item.className = "projects__info-item";

        const title = document.createElement("div");
        title.className = "projects__title";
        title.textContent = slide.dataset.title || '';

        const desc = document.createElement("div");
        desc.className = "projects__desc";
        desc.textContent = slide.dataset.desc || '';

        item.append(title, desc);
        info.append(item);
    });

    const infoItems = info.querySelectorAll(".projects__info-item");

    const updateInfo = (swiper) => {
        infoItems.forEach((item, i) => {
            item.classList.toggle("is-active", i === swiper.activeIndex);
        });
    };

    if (typeof Swiper === 'undefined') {
        infoItems[0]?.classList.add("is-active");
        return;
    }

    new Swiper('.projects__slider', {
        slidesPerView: 1,
        spaceBetween: 20,
        speed: 600,
        navigation: {
            prevEl: '.projects__prev',
            nextEl: '.projects__next',
            disabledClass: 'is-disabled',
        },
        on: {
            init: updateInfo,
            slideChange: updateInfo,
        },
    });
});

/* Contact form */
document.addEventListener("DOMContentLoaded", () => {
    const form = document.querySelector('.form');
    const success = document.querySelector('.form-success');
    if (!form || !success) return;

    const nameInput = form.elements.name;
    const phoneInput = form.elements.phone;
    if (!nameInput || !phoneInput) return;

    const PHONE_RE = /^\+38 \(0\d{2}\) \d{3}-\d{2}-\d{2}$/;

    const setError = (input, message) => {
        input.classList.toggle('is-invalid', Boolean(message));
        const errorEl = input.nextElementSibling;
        if (errorEl) errorEl.textContent = message;
    };

    const validateName = () => {
        const ok = nameInput.value.trim().length >= 2;
        setError(nameInput, ok ? '' : 'Ім’я має містити щонайменше 2 символи');
        return ok;
    };

    const validatePhone = () => {
        const ok = PHONE_RE.test(phoneInput.value);
        setError(phoneInput, ok ? '' : 'Введіть номер у форматі +38 (0XX) XXX-XX-XX');
        return ok;
    };

    phoneInput.addEventListener('input', (e) => {
        let digits = phoneInput.value.replace(/\D/g, '');
        if (digits.startsWith('38')) digits = digits.slice(2);
        digits = digits.slice(0, 10);

        if (e.inputType && e.inputType.startsWith('delete')) {
            if (!digits.length) phoneInput.value = '';
            return;
        }

        let result = '+38';
        if (digits.length) result += ' (' + digits.slice(0, 3);
        if (digits.length >= 3) result += ')';
        if (digits.length > 3) result += ' ' + digits.slice(3, 6);
        if (digits.length > 6) result += '-' + digits.slice(6, 8);
        if (digits.length > 8) result += '-' + digits.slice(8, 10);

        phoneInput.value = digits.length ? result : '';
    });

    nameInput.addEventListener('input', () => nameInput.classList.contains('is-invalid') && validateName());
    phoneInput.addEventListener('input', () => phoneInput.classList.contains('is-invalid') && validatePhone());

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const nameOk = validateName();
        const phoneOk = validatePhone();

        if (!nameOk || !phoneOk) {
            (nameOk ? phoneInput : nameInput).focus();
            return;
        }

        form.hidden = true;
        success.hidden = false;
    });
});