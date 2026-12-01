const CONFIG = {
    whatsappNumber: '5571982553729',
    whatsappDefaultMsg: 'Olá Rafilsk, vim através do seu site e gostaria de tirar uma dúvida.',
    email: 'devrafilsk@gmail.com',
    github: 'Dev-Rafilsk',
    linkedin: 'https://www.linkedin.com/in/rafaeltech72',
    instagram: 'https://www.instagram.com/devrafilsk'
};

const getWhatsAppUrl = (text) =>
    `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`;

const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE_POINTER = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

let lenis = null;

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

function safe(fn) {
    try { fn(); } catch (error) { console.error(`[site] erro em ${fn.name}:`, error); }
}

document.addEventListener('DOMContentLoaded', () => {
    [
        initContactLinks,
        initSmoothScroll,
        initSounds,
        initEasterEgg,
        initMenu,
        initHeroIntro,
        initTerminal,
        initRidges,
        initStars,
        initScrollScenes,
        initCounters,
        initGitHub,
        initModals,
        initContactForm,
        initBackToTop,
        initCursor,
        initFooterYear
    ].forEach(safe);
});

function initContactLinks() {
    const hrefs = {
        whatsapp: getWhatsAppUrl(CONFIG.whatsappDefaultMsg),
        email: `mailto:${CONFIG.email}`,
        github: `https://github.com/${CONFIG.github}`,
        linkedin: CONFIG.linkedin,
        instagram: CONFIG.instagram
    };
    $$('[data-contact]').forEach((link) => {
        const href = hrefs[link.dataset.contact];
        if (href) link.href = href;
    });
}

function initSmoothScroll() {
    if (typeof Lenis !== 'undefined' && !REDUCED_MOTION) {
        lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true
        });
        const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
        requestAnimationFrame(raf);
    }

    const anchorOffsets = { '#sobre': () => window.innerHeight * 0.55 };

    document.addEventListener('click', (event) => {
        const link = event.target.closest('a[href^="#"]');
        if (!link) return;

        const hash = link.getAttribute('href');
        const target = hash.length > 1 ? document.querySelector(hash) : null;
        if (!target) return;

        event.preventDefault();
        closeMenu();

        const offset = anchorOffsets[hash] ? anchorOffsets[hash]() : 0;
        if (lenis) {
            lenis.scrollTo(target, { offset, duration: 1.6 });
        } else {
            const top = target.getBoundingClientRect().top + window.scrollY + offset;
            window.scrollTo({ top, behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
        }
        history.replaceState(null, '', hash);
    });
}

function scrollToTop() {
    if (lenis) lenis.scrollTo(0, { duration: 1.6 });
    else window.scrollTo({ top: 0, behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
}

function lockScroll(locked) {
    document.body.classList.toggle('is-locked', locked);
    if (!lenis) return;
    if (locked) lenis.stop(); else lenis.start();
}

function initSounds() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    let audioCtx;

    function playPop() {
        if (!audioCtx) audioCtx = new AudioCtx();
        if (audioCtx.state === 'suspended') audioCtx.resume();

        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const now = audioCtx.currentTime;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(300, now + 0.1);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(now + 0.1);
    }

    document.addEventListener('click', (event) => {
        if (!event.target.closest('[data-sound]')) return;
        try { playPop(); } catch (error) { console.error('[site] erro ao tocar som:', error); }
    });
}

function initEasterEgg() {
    const originalTitle = document.title;
    document.addEventListener('visibilitychange', () => {
        document.title = document.hidden ? '👀 Ei, volte para o projeto!' : originalTitle;
    });
}

function initFooterYear() {
    const year = $('#year');
    if (year) year.textContent = new Date().getFullYear();
}

let closeMenu = () => {};
function initMenu() {
    const button = $('#menu-btn');
    const menu = $('#menu');
    if (!button || !menu) return;

    function setMenu(open) {
        document.body.classList.toggle('menu-open', open);
        button.setAttribute('aria-expanded', String(open));
        button.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
        lockScroll(open);
    }

    closeMenu = () => {
        if (document.body.classList.contains('menu-open')) setMenu(false);
    };

    button.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeMenu();
    });
}

function initHeroIntro() {
    const hero = $('.hero');
    const photo = $('.hero-subject');
    if (!hero) return;

    const photoReady = new Promise((resolve) => {
        if (!photo || photo.complete) return resolve();
        photo.addEventListener('load', resolve, { once: true });
        photo.addEventListener('error', resolve, { once: true });
    });
    const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();

    let started = false;
    const start = () => {
        if (started) return;
        started = true;
        requestAnimationFrame(() => hero.classList.add('is-ready'));
    };

    Promise.all([photoReady, fontsReady]).then(start);
    setTimeout(start, 2200);   
}

function initTerminal() {
    const el = $('#terminal-text');
    if (!el) return;

    const lines = [
        'npm run deploy --projeto="seu-site"',
        'git commit -m "UX Elevada"',
        'status: online para projetos'
    ];

    if (REDUCED_MOTION) { el.textContent = lines[0]; return; }

    let lineIndex = 0;
    let charIndex = 0;
    let deleting = false;

    function step() {
        const current = lines[lineIndex];
        if (!deleting) {
            charIndex++;
            el.textContent = current.slice(0, charIndex);
            if (charIndex === current.length) { deleting = true; setTimeout(step, 2000); return; }
            setTimeout(step, 50);
        } else {
            charIndex--;
            el.textContent = current.slice(0, charIndex);
            if (charIndex === 0) { deleting = false; lineIndex = (lineIndex + 1) % lines.length; setTimeout(step, 500); return; }
            setTimeout(step, 25);
        }
    }
    setTimeout(step, 1600); 
}

let skyShift = 0;

function initRidges() {
    function createRandom(seed) {
        let state = seed;
        return () => {
            state |= 0; state = (state + 0x6D2B79F5) | 0;
            let t = Math.imul(state ^ (state >>> 15), 1 | state);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    function buildPath(seed, baseline, amplitude, roughness) {
        const random = createRandom(seed);
        let points = [baseline + (random() - 0.5) * amplitude, baseline + (random() - 0.5) * amplitude];
        let amp = amplitude;

        for (let pass = 0; pass < 7; pass++) {
            const next = [];
            for (let i = 0; i < points.length - 1; i++) {
                next.push(points[i]);
                next.push((points[i] + points[i + 1]) / 2 + (random() - 0.5) * amp);
            }
            next.push(points[points.length - 1]);
            points = next;
            amp *= roughness;
        }

        let d = `M0 400 L0 ${clamp(points[0], 8, 392).toFixed(1)}`;
        points.forEach((y, i) => {
            d += ` L${((i / (points.length - 1)) * 1440).toFixed(1)} ${clamp(y, 8, 392).toFixed(1)}`;
        });
        return `${d} L1440 400 Z`;
    }

    const layers = [
        { id: 'ridge-far',  seed: 11, baseline: 150, amplitude: 190, roughness: 0.56 },
        { id: 'ridge-mid',  seed: 29, baseline: 210, amplitude: 150, roughness: 0.55 },
        { id: 'ridge-near', seed: 73, baseline: 290, amplitude: 110, roughness: 0.52 }
    ];

    layers.forEach(({ id, seed, baseline, amplitude, roughness }) => {
        const path = $(`#${id} path`);
        if (path) path.setAttribute('d', buildPath(seed, baseline, amplitude, roughness));
    });
}

function initStars() {
    const canvas = $('#stars');
    const world = $('.world');
    if (!canvas || !world || !canvas.getContext) return;

    const ctx = canvas.getContext('2d');
    const palette = ['255,255,255', '255,255,255', '255,255,255', '255,205,235', '195,255,228'];
    let width = 0;
    let height = 0;
    let stars = [];
    let running = false;

    function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const density = width < 700 ? 6000 : 7500;
        const count = Math.round((width * height) / density);
        stars = Array.from({ length: count }, () => ({
            x: Math.random() * width,
            y: Math.random() * height * 0.88,
            radius: Math.random() * 1.2 + 0.3,
            color: palette[Math.floor(Math.random() * palette.length)],
            phase: Math.random() * Math.PI * 2,
            speed: 0.4 + Math.random() * 1.1,
            depth: 0.2 + Math.random() * 0.8
        }));
        draw(performance.now());
    }

    function draw(time) {
        ctx.clearRect(0, 0, width, height);
        for (const star of stars) {
            const twinkle = REDUCED_MOTION ? 0.8 : 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * 0.001 * star.speed + star.phase));
            ctx.fillStyle = `rgba(${star.color},${twinkle.toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(star.x, star.y - skyShift * star.depth, star.radius, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function loop(time) {
        if (!running) return;
        draw(time);
        requestAnimationFrame(loop);
    }

    resize();
    window.addEventListener('resize', resize);

    if (REDUCED_MOTION || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting && !running) { running = true; requestAnimationFrame(loop); }
        if (!entry.isIntersecting) running = false;
    }).observe(world);
}

function initScrollScenes() {
    const hero = $('.hero');
    const ghost = $('.hero-ghost');
    const subject = $('.hero-subject');
    const copy = $('.hero-copy');
    const world = $('.world');
    const stage = $('.world-stage');
    const moon = $('#moon');
    const statement = $('#statement');
    const metrics = $('#metricas');
    const ridges = [$('#ridge-far'), $('#ridge-mid'), $('#ridge-near')];
    if (!hero || !world || !stage || !statement || !metrics) return;

    const words = [];
    $$('.st', statement).forEach((paragraph) => {
        const parts = paragraph.textContent.trim().split(/\s+/);
        paragraph.textContent = '';
        parts.forEach((part, index) => {
            const span = document.createElement('span');
            span.className = 'w';
            span.textContent = part;
            paragraph.appendChild(span);
            if (index < parts.length - 1) paragraph.appendChild(document.createTextNode(' '));
            words.push(span);
        });
    });

    let vh = 0, vw = 0, heroHeight = 0;
    let worldTop = 0, worldHeight = 0;
    let statementTop = 0, statementHeight = 0;
    let metricsTop = 0;
    let lastEdge = -1;

    function measure() {
        const scrollY = window.scrollY;
        const topOf = (el) => el.getBoundingClientRect().top + scrollY;
        vh = window.innerHeight;
        vw = window.innerWidth;
        heroHeight = hero.offsetHeight;
        worldTop = topOf(world);
        worldHeight = world.offsetHeight;
        statementTop = topOf(statement);
        statementHeight = statement.offsetHeight;
        metricsTop = topOf(metrics);
    }

    function update() {
        const y = window.scrollY;

        if (!REDUCED_MOTION && y < heroHeight * 1.1) {
            const t = clamp(y / heroHeight);
            ghost.style.setProperty('--ghost-x', `${(-t * vw * 0.16).toFixed(1)}px`);
            subject.style.setProperty('--subject-y', `${(y * 0.2).toFixed(1)}px`);
            subject.style.setProperty('--subject-s', (1 + t * 0.06).toFixed(4));
            copy.style.setProperty('--copy-y', `${(-y * 0.16).toFixed(1)}px`);
            copy.style.setProperty('--copy-o', (1 - clamp(t * 1.5)).toFixed(3));
        }

        const pinned = clamp((y - statementTop) / Math.max(1, statementHeight - vh));
        const edge = REDUCED_MOTION ? words.length + 6 : clamp((pinned - 0.04) / 0.86) * (words.length + 5);
        if (Math.abs(edge - lastEdge) > 0.004) {
            lastEdge = edge;
            words.forEach((word, index) => {
                word.style.opacity = (0.14 + 0.86 * clamp(edge - index)).toFixed(3);
            });
        }
        const worldProgress = clamp((y - worldTop) / Math.max(1, worldHeight - vh));
        const lift = 1 - easeOutCubic(clamp(worldProgress * 1.6));
        [60, 95, 130].forEach((distance, index) => {
            if (ridges[index]) ridges[index].style.setProperty(`--r${index + 1}`, `${(lift * distance).toFixed(1)}px`);
        });
        skyShift = worldProgress * 90;

        const rise = clamp((pinned - 0.35) / 0.65);
        const moonY = REDUCED_MOTION ? 0 : (1 - easeOutCubic(rise)) * vh * 0.85 - vh * 0.1;
        moon.style.setProperty('--moon-y', `${moonY.toFixed(1)}px`);
        stage.style.setProperty('--glow', (0.3 + 0.7 * rise).toFixed(3));
    }

    let queued = false;
    function schedule() {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => { queued = false; update(); });
    }

    measure();
    update();

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', () => { measure(); schedule(); });
    window.addEventListener('load', () => { measure(); schedule(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); schedule(); });
    if ('ResizeObserver' in window) new ResizeObserver(() => { measure(); schedule(); }).observe(document.body);
}

function initCounters() {
    const numbers = $$('.metric-num[data-count]');
    if (!numbers.length || REDUCED_MOTION || !('IntersectionObserver' in window)) return;

    function countUp(el) {
        const target = Number(el.dataset.count);
        const suffix = el.dataset.suffix || '';
        if (!target) return;

        const duration = 1500;
        const start = performance.now();
        function frame(now) {
            const progress = clamp((now - start) / duration);
            el.textContent = Math.round(easeOutCubic(progress) * target) + suffix;
            if (progress < 1) requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            observer.unobserve(entry.target);
            countUp(entry.target);
        });
    }, { threshold: 0.6 });

    numbers.forEach((el) => {
        if (Number(el.dataset.count)) el.textContent = `0${el.dataset.suffix || ''}`;
        observer.observe(el);
    });
}

async function initGitHub() {
    const stats = $('#gh-stats');
    if (!stats) return;

    try {
        const response = await fetch(`https://api.github.com/users/${CONFIG.github}`);
        if (!response.ok) throw new Error(`GitHub respondeu ${response.status}`);
        const data = await response.json();
        stats.textContent = `${data.public_repos} repositórios • ${data.followers} seguidores`;
    } catch (error) {
        stats.textContent = 'Ver meus projetos no GitHub';
    }
}

const projectDB = {
    scii: {
        title: 'SCII | Sistema de Chamada Inclusiva',
        desc: 'Desenvolvido durante a Startup Experience Wyden, conquistou o 2º lugar. O sistema visa transformar hospitais e clínicas em ambientes totalmente acessíveis para pacientes com deficiência, controlando chamadas via painel intuitivo e notificações visuais e sonoras.',
        tags: ['HTML5', 'CSS3', 'JavaScript', 'Acessibilidade'],
        github: `https://github.com/${CONFIG.github}`,
        images: [
            'scii1.jpeg',
            'scii2.jpeg'
        ]
    },
    landing: {
        title: 'Landing pages de alta conversão',
        desc: 'Construção de páginas profissionais focadas no nicho médico (como a da Dra. Manuela Aguiar). Foco absoluto em velocidade de carregamento, responsividade e botões de chamada para ação ligados diretamente ao WhatsApp da clínica.',
        tags: ['UX/UI Design', 'HTML5', 'CSS Grid', 'SEO'],
        github: `https://github.com/${CONFIG.github}`,
        images: [
            'LP-ManuelaA.jpeg',
            'LP-MarceloP.jpeg',
            'LP-LucasM.jpeg',
            'LP-RobertaM.jpeg'
        ]
    },
    dashboard: {
        title: 'Dashboard analítico',
        desc: 'Interface rica para acompanhamento de dados em tempo real. O sistema consome uma API dedicada usando Fetch nativo, exibindo gráficos, filtros de datas e painéis de conversão.',
        tags: ['Python', 'JavaScript', 'APIs', 'JSON'],
        github: `https://github.com/${CONFIG.github}`,
        images: [
            'dashboard1.jpeg',
            'dashboard2.jpeg'
        ]
    },
    automacao: {
        title: 'Automação de processos',
        desc: 'Soluções para automatizar tarefas repetitivas e aumentar a eficiência operacional.',
        tags: ['Python', 'JavaScript', 'APIs', 'JSON'],
        github: `https://github.com/${CONFIG.github}`,
        images: [
            'Assistente-IA.jpeg',
            'automacao.jpeg'
        ]
    }
};

function initModals() {
    const budgetModal = $('#budget-modal');
    const projectModal = $('#project-modal');
    if (!budgetModal || !projectModal) return;

    let lastFocused = null;

    function openModal(modal) {
        closeMenu();
        lastFocused = document.activeElement;
        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
        lockScroll(true);
        setTimeout(() => { const close = $('[data-close-modal]', modal); if (close) close.focus({ preventScroll: true }); }, 60);
    }

    function closeModal(modal) {
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
        lockScroll(false);
        if (lastFocused) lastFocused.focus({ preventScroll: true });
    }

    $$('[data-open-budget]').forEach((button) => {
        button.addEventListener('click', () => openModal(budgetModal));
    });

    $$('[data-close-modal]').forEach((button) => {
        button.addEventListener('click', () => closeModal(button.closest('.modal-overlay')));
    });
    $$('.modal-overlay').forEach((overlay) => {
        overlay.addEventListener('click', (event) => { if (event.target === overlay) closeModal(overlay); });
    });

    document.addEventListener('keydown', (event) => {
        const open = $('.modal-overlay.active');
        if (!open) return;

        if (event.key === 'Escape') { closeModal(open); return; }

        if (event.key === 'Tab') {
            const focusable = $$('a[href], button:not([disabled]), input, select, textarea', open)
                .filter((el) => el.offsetParent !== null);
            if (!focusable.length) return;
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
        }
    });

    const track = $('#carousel-track');
    const indicators = $('#carousel-indicators');
    const prevButton = $('#carousel-prev');
    const nextButton = $('#carousel-next');
    let slide = 0;

    function updateCarousel() {
        const total = track.children.length;
        track.style.transform = `translateX(-${slide * 100}%)`;
        Array.from(indicators.children).forEach((dot, index) => dot.classList.toggle('active', index === slide));
        prevButton.disabled = slide === 0;
        nextButton.disabled = slide >= total - 1;
        const multiple = total > 1;
        prevButton.hidden = nextButton.hidden = indicators.hidden = !multiple;
    }

    function goTo(index) {
        slide = clamp(index, 0, Math.max(0, track.children.length - 1));
        updateCarousel();
    }

    prevButton.addEventListener('click', () => goTo(slide - 1));
    nextButton.addEventListener('click', () => goTo(slide + 1));
    document.addEventListener('keydown', (event) => {
        if (!projectModal.classList.contains('active')) return;
        if (event.key === 'ArrowLeft') goTo(slide - 1);
        if (event.key === 'ArrowRight') goTo(slide + 1);
    });

    function fillProject(id) {
        const data = projectDB[id];
        if (!data) return false;

        $('#pm-title').textContent = data.title;
        $('#pm-desc').textContent = data.desc;
        $('#pm-github').href = data.github;

        const tags = $('#pm-tags');
        tags.innerHTML = '';
        data.tags.forEach((tag) => {
            const li = document.createElement('li');
            li.textContent = tag;
            tags.appendChild(li);
        });

        track.innerHTML = '';
        indicators.innerHTML = '';
        data.images.forEach((src, index) => {
            const img = document.createElement('img');
            img.className = 'carousel-slide';
            img.src = src;
            img.alt = `${data.title}, foto ${index + 1}`;
            img.loading = 'lazy';
            img.addEventListener('error', () => { img.style.visibility = 'hidden'; });
            track.appendChild(img);

            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'indicator';
            dot.setAttribute('aria-label', `Ir para a foto ${index + 1}`);
            dot.addEventListener('click', () => goTo(index));
            indicators.appendChild(dot);
        });
        goTo(0);
        return true;
    }

    $$('[data-project-id]').forEach((button) => {
        button.addEventListener('click', () => {
            if (fillProject(button.dataset.projectId)) openModal(projectModal);
        });
    });
}

function initContactForm() {
    const form = $('#contact-form');
    if (!form) return;

    const budgetInput = $('#budget');
    const budgetValue = $('#budget-value');
    const budgetStatus = $('#budget-status');
    const success = $('#form-success');
    const submit = $('#submit-btn');
    const note = $('#form-note');
    const modal = $('#budget-modal');

    const formatMoney = (value) => `R$ ${Number(value).toLocaleString('pt-BR')}`;
    const submitLabel = submit.innerHTML;

    function updateBudget() {
        const value = Number(budgetInput.value);
        budgetValue.textContent = value >= 10000 ? 'R$ 10.000+' : formatMoney(value);
        if (value <= 1500) budgetStatus.textContent = 'Landing Page / Presença Digital';
        else if (value <= 4500) budgetStatus.textContent = 'Site Completo / Automação';
        else budgetStatus.textContent = 'Sistema Web / Projeto Sob Medida';
    }
    budgetInput.addEventListener('input', updateBudget);
    updateBudget();

    function markInvalid(field, invalid) {
        field.closest('.form-row').classList.toggle('has-error', invalid);
    }

    form.addEventListener('submit', (event) => {
        event.preventDefault();

        const nameField = $('#name');
        const messageField = $('#message');
        const name = nameField.value.trim();
        const message = messageField.value.trim();
        const type = $('#project-type').value;

        markInvalid(nameField, !name);
        markInvalid(messageField, !message);

        if (!name || !message) {
            note.textContent = !name ? 'Informe seu nome para continuar.' : 'Escreva uma mensagem sobre o projeto.';
            (!name ? nameField : messageField).focus();
            return;
        }
        note.textContent = '';

        const budgetLabel = Number(budgetInput.value) >= 10000 ? 'Acima de R$ 10.000' : formatMoney(budgetInput.value);
        const text =
            `Olá Rafilsk, meu nome é *${name}*! 👋\n\n` +
            `Tenho interesse em estruturar um projeto com você.\n\n` +
            `*Serviço:* ${type}\n` +
            `*Orçamento estimado:* ${budgetLabel}\n\n` +
            `*Briefing:* ${message}`;
        const link = getWhatsAppUrl(text);

        const popup = window.open('', '_blank');
        submit.disabled = true;
        submit.innerHTML = '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Preparando o briefing...';

        setTimeout(() => {
            success.classList.add('active');
            setTimeout(() => {
                if (popup) popup.location.href = link; else window.location.href = link;

                setTimeout(() => {
                    success.classList.remove('active');
                    form.reset();
                    updateBudget();
                    submit.disabled = false;
                    submit.innerHTML = submitLabel;
                    modal.classList.remove('active');
                    modal.setAttribute('aria-hidden', 'true');
                    lockScroll(false);
                }, 900);
            }, 1000);
        }, 500);
    });

    [$('#name'), $('#message')].forEach((field) => {
        field.addEventListener('input', () => { markInvalid(field, false); note.textContent = ''; });
    });
}

function initBackToTop() {
    const button = $('#back-to-top');
    if (!button) return;

    const toggle = () => button.classList.toggle('visible', window.scrollY > 700);
    window.addEventListener('scroll', toggle, { passive: true });
    button.addEventListener('click', scrollToTop);
    toggle();
}

function initCursor() {
    if (!FINE_POINTER) return;

    const dot = $('[data-cursor-dot]');
    const ring = $('[data-cursor-ring]');
    if (!dot || !ring) return;

    let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;
    let visible = false;

    window.addEventListener('mousemove', (event) => {
        mouseX = event.clientX;
        mouseY = event.clientY;
        dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
        if (!visible) {
            visible = true;
            ringX = mouseX; ringY = mouseY;
            dot.classList.add('is-on');
            ring.classList.add('is-on');
        }
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
        visible = false;
        dot.classList.remove('is-on');
        ring.classList.remove('is-on');
    });

    (function follow() {
        ringX += (mouseX - ringX) * 0.18;
        ringY += (mouseY - ringY) * 0.18;
        ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
        requestAnimationFrame(follow);
    })();

    const interactive = 'a, button, select, input, textarea, .project';
    document.addEventListener('mouseover', (event) => ring.classList.toggle('is-hover', !!event.target.closest(interactive)));
}