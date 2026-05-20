// --- Configuration ---
let currentPage = 1;

// --- State & User Choices ---
let userChoices = {
    blasts: [],
    gameAttempts: 0,
    quizScore: 0,
    giftsOpened: []
};

// --- Page 3: Vambu Blast ---
const blastMessages = {
    'Akka Kovam': "Akka, un makeup-ah paatha 'Asian Paints' catalog madhiri iruku! Iniku oru naal mattum idha face-nu othukuren, okay-va? 😤🎨",
    'Cake Demand': "Cake mela candle iruku, aana akka kitta eppovumae attitude fire iruku! Cake safe-ah kidaikumnu nambalaama? 🍰🔥",
    'Gift Expectation': "Gift-nu vandha unaku 5G speed, aana Gokul budget eppovumae empty-ah iruku! Romba 'Scene' podaadha! 🎁💸",
    'Budget Damage': "Akka face-la full happy, thambi pocket-la '0 Balance'! Un 'Budget Damage' logic-ku Oscar-ae kudukalam. Idhu unakkae niyayama? 💸😭",
    'Attitude': "Birthday queen title unaku official, aana Gokul-ah thitturadhu dhaan unaku emotional! 'Oscar' award thara maataanga! 😎🚫",
    'Boss Mode': "Akka kovam vandha tsunami-yae bayandhu odum! Remote control kooda unna paatha silent mode-ku poyidum! 👑🤫"
};

function blastRoast(type, event) {
    if (event) createConfettiBurst(event.clientX, event.clientY);
    triggerHaptic(50);
    userChoices.blasts.push(type);
    showDialog(blastMessages[type]);
}

// --- Audio Engine (Web Audio API) ---
const AudioEngine = (() => {
    let audioCtx = null;
    let musicInterval = null;
    let isMusicPlaying = false;
    let noteIndex = 0;
    const notes = [261, 261, 293, 261, 349, 329, 261, 261, 293, 261, 392, 349];

    const init = () => {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === 'suspended') audioCtx.resume();
    };

    const playTone = (freq, duration, type = 'sine', volume = 0.1) => {
        init();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        gain.gain.setValueAtTime(volume, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + duration);
    };

    const playBirthdayNote = () => {
        if (!isMusicPlaying) return;
        playTone(notes[noteIndex], 0.4, 'triangle', 0.05);
        noteIndex = (noteIndex + 1) % notes.length;
    };

    return {
        tic: () => playTone(800, 0.1),
        pop: () => playTone(400, 0.2, 'square'),
        win: () => { playTone(500, 0.3); setTimeout(() => playTone(800, 0.4), 100); },
        wrong: () => playTone(150, 0.5, 'sawtooth'),
        toggleMusic: () => {
            init();
            isMusicPlaying = !isMusicPlaying;
            const btn = document.getElementById('music-toggle');
            if (isMusicPlaying) {
                btn.querySelector('.text').innerText = "Music: ON";
                noteIndex = 0;
                musicInterval = setInterval(playBirthdayNote, 500);
            } else {
                btn.querySelector('.text').innerText = "Music: OFF";
                clearInterval(musicInterval);
            }
        }
    };
})();

// --- Advanced Effects & Interactions ---

function createConfettiBurst(x, y) {
    const colors = ['#ff4757', '#ffa502', '#2ed573', '#1e90ff', '#ffffff'];
    for (let i = 0; i < 30; i++) {
        const p = document.createElement('div');
        p.className = 'confetti-particle';
        const color = colors[Math.floor(Math.random() * colors.length)];
        const size = Math.random() * 10 + 5;
        p.style.width = `${size}px`;
        p.style.height = `${size}px`;
        p.style.background = color;
        p.style.left = `${x}px`;
        p.style.top = `${y}px`;
        p.style.borderRadius = '50%';

        const angle = Math.random() * Math.PI * 2;
        const velocity = Math.random() * 10 + 5;
        const vx = Math.cos(angle) * velocity;
        const vy = Math.sin(angle) * velocity;

        document.body.appendChild(p);

        let posX = x;
        let posY = y;
        let opacity = 1;

        const animate = () => {
            posX += vx;
            posY += vy;
            opacity -= 0.02;
            p.style.transform = `translate(${posX - x}px, ${posY - y}px)`;
            p.style.opacity = opacity;

            if (opacity > 0) {
                requestAnimationFrame(animate);
            } else {
                p.remove();
            }
        };
        requestAnimationFrame(animate);
    }
}

function initBackground() {
    const container = document.getElementById('bg-animation-container');
    const emojis = ['🎂', '🎈', '🎉', '🎊', '🍰', '🎁'];
    setInterval(() => {
        const e = document.createElement('div');
        if (!container) return;
        e.className = 'floating-bg-emoji';
        e.innerText = emojis[Math.floor(Math.random() * emojis.length)];
        e.style.left = `${Math.random() * 100}vw`;
        e.style.animationDuration = `${Math.random() * 5 + 5}s`;
        container.appendChild(e);
        setTimeout(() => e.remove(), 10000);
    }, 1000);
}

// --- Plan 1: Haptic Feedback (Vibration) ---
function triggerHaptic(ms = 50) {
    if (navigator.vibrate) {
        navigator.vibrate(ms);
    }
}

// --- Plan 3: Swipe Navigation ---
let touchStartX = 0;
let touchEndX = 0;

function handleSwipe() {
    const swipeThreshold = 100;
    if (touchStartX - touchEndX > swipeThreshold) {
        // Swipe Left -> Next
        if (currentPage < 10) nextPage(currentPage + 1);
    }
    if (touchEndX - touchStartX > swipeThreshold) {
        // Swipe Right -> Back
        if (currentPage > 1) nextPage(currentPage - 1);
    }
}

// --- Plan 5: Ripple Interaction ---
function createRipple(e) {
    const container = document.getElementById('ripple-container');
    if (!container) return;
    const ripple = document.createElement('div');
    ripple.className = 'ripple';
    const x = e.clientX || (e.touches && e.touches[0].clientX);
    const y = e.clientY || (e.touches && e.touches[0].clientY);
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;
    container.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
}

// --- Plan 2 & 7: Tilt Effects ---
function handleTilt(e) {
    const gamma = e.gamma; // Left/Right tilt (-90 to 90)
    const beta = e.beta;   // Front/Back tilt (-180 to 180)

    // Tilt Shine Effect
    const shinePos = (gamma + 90) * (200 / 180);
    document.querySelectorAll('.shiny-text').forEach(el => {
        el.style.backgroundPosition = `${shinePos}% 0`;
    });

    // 3D Card Parallax
    const cards = document.querySelectorAll('.tilt-card');
    cards.forEach(card => {
        const rotX = (beta - 45) * 0.2;
        const rotY = gamma * 0.2;
        card.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    });
}

// --- Navigation ---
function nextPage(num, event) {
    AudioEngine.tic();
    triggerHaptic(30);
    if (event) createConfettiBurst(event.clientX, event.clientY);

    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const target = document.getElementById(`page-${num}`);
    if (target) {
        target.classList.add('active');
        currentPage = num;
        updateMap(num);
        updateBackground(num);
        initPageLogic(num);
    }
}

function updateMap(num) {
    document.querySelectorAll('.map-dot').forEach((dot, idx) => {
        if (idx + 1 === num) dot.classList.add('active');
        else dot.classList.remove('active');
    });
}

function updateBackground(num) {
    const gradients = [
        'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', // P1
        'linear-gradient(135deg, #5ee7df 0%, #b490ca 100%)', // P2
        'linear-gradient(135deg, #f6d365 0%, #fda085 100%)', // P3
        'linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)', // P4
        'linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)', // P5
        'linear-gradient(135deg, #ff9a9e 0%, #fecfef 99%, #fecfef 100%)', // P6
        'linear-gradient(135deg, #cfd9df 0%, #e2ebf0 100%)', // P7
        'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)', // P8
        'linear-gradient(135deg, #fad0c4 0%, #ffd1ff 100%)', // P9
        'linear-gradient(to top, #30cfd0 0%, #330867 100%)'  // P10
    ];
    document.body.style.background = gradients[num - 1] || gradients[0];
}

function createEmojiReaction(x, y, emojis) {
    for (let i = 0; i < 15; i++) {
        const p = document.createElement('div');
        p.className = 'reaction-particle';
        p.innerText = emojis[Math.floor(Math.random() * emojis.length)];
        p.style.left = `${x}px`;
        p.style.top = `${y}px`;
        document.body.appendChild(p);

        const angle = Math.random() * Math.PI * 2;
        const velocity = Math.random() * 12 + 5;
        const vx = Math.cos(angle) * velocity;
        const vy = Math.sin(angle) * velocity;

        let posX = x;
        let posY = y;
        let opacity = 1;

        const animate = () => {
            posX += vx;
            posY += vy + 1; // Gravity
            opacity -= 0.02;
            p.style.transform = `translate(${posX - x}px, ${posY - y}px) scale(${opacity})`;
            p.style.opacity = opacity;
            if (opacity > 0) requestAnimationFrame(animate);
            else p.remove();
        };
        requestAnimationFrame(animate);
    }
}

function initPageLogic(num) {
    if (num === 5) initCakeGame();
    if (num === 6) initQuiz();
    if (num === 8) generateRoast(); // Initial roast
    if (num === 10) {
        renderSummary();
        triggerFireworks();
    }
}

function renderSummary() {
    const list = document.getElementById('summary-checklist');
    if (!list) return;
    list.innerHTML = '';

    const items = [
        { label: `Vambu Highlights: ${userChoices.blasts.length}`, emoji: '🔥' },
        { label: `Cake Finder Attempts: ${userChoices.gameAttempts}`, emoji: '🕵️' },
        { label: `Kaduppu Score: ${userChoices.quizScore}/7`, emoji: '🧠' },
        { label: `Gifts Unboxed: ${userChoices.giftsOpened.length}`, emoji: '🎁' }
    ];

    items.forEach((item, i) => {
        const div = document.createElement('div');
        div.className = 'check-item';
        div.style.animationDelay = `${i * 0.2}s`;
        div.innerHTML = `<span class='check-icon'>✅</span> <span>${item.emoji} ${item.label}</span>`;
        list.appendChild(div);
    });
}

function triggerFireworks() {
    setInterval(() => {
        createConfettiBurst(Math.random() * window.innerWidth, Math.random() * window.innerHeight);
    }, 500);
    setTimeout(() => {
        const fill = document.querySelector('.boss-fill');
        if (fill) {
            fill.style.transition = "width 3s ease-out";
            fill.style.width = "100%";
        }
    }, 1000);
}

// --- Page 4: Stamp ---
function applyStamp() {
    AudioEngine.pop();
    const area = document.getElementById('stamp-area');
    if (area) area.innerHTML = '<div class="stamp-img">APPROVED BY GOKUL</div>';
}

// --- Page 5: Cake Finder Game ---
function initCakeGame() {
    const grid = document.getElementById('game-grid');
    if (!grid) return;
    grid.innerHTML = '';
    const status = document.getElementById('game-status');
    status.innerText = '';
    document.getElementById('game-next').classList.add('hidden');

    const cakeIdx = Math.floor(Math.random() * 9);
    const emojis = ['🎈', '🎁', '🎉', '📦', '🎈', '🎁', '🎉', '📦', '🎈'];

    for (let i = 0; i < 9; i++) {
        const box = document.createElement('div');
        box.className = 'game-box';
        box.innerText = emojis[i];
        box.onclick = (e) => {
            userChoices.gameAttempts++;
            if (i === cakeIdx) {
                box.innerText = '🎂';
                box.style.background = '#ffeaa7';
                status.innerHTML = "<b style='color:green'>Cake found! Priya akka birthday safe! 🎂</b>";
                AudioEngine.win();
                createEmojiReaction(e.clientX, e.clientY, ['🎂', '💖', '✨']);
                document.getElementById('game-next').classList.remove('hidden');
            } else {
                box.innerText = '😂';
                box.classList.add('shake-laugh');
                status.innerText = "Wrong box! Idhula cake illa! 😂";
                AudioEngine.wrong();
                createEmojiReaction(e.clientX, e.clientY, ['🤣', '😜', 'ghost']);
                setTimeout(() => box.classList.remove('shake-laugh'), 500);
            }
        };
        grid.appendChild(box);
    }
}

// --- Page 6: Quiz ---
const quizData = [
    { q: "Priya akka birthday-la first important thing enna?", o: ["Cake", "Gift", "Family attention", "Thambi roast"], a: 3 },
    { q: "Akka kovam vandha best escape plan?", o: ["Sorry sollu", "Tea kuduthu calm pannu", "Phone silent pannu", "Run!"], a: 3 },
    { q: "Birthday queen yaaru?", o: ["Priya akka", "Gokul", "Cake", "Gift cover"], a: 0 },
    { q: "Cake cut panna munnadi enna pannanum?", o: ["Photo edu", "Siri", "Wait pannu", "Roast accept pannu"], a: 3 },
    { q: "Thambi budget eppidi irukkum?", o: ["Unlimited", "Rich", "Empty", "Damage mode"], a: 3 },
    { q: "Gift kedaikala na akka reaction?", o: ["Paravalla", "Okay", "Smile", "Massive Climax"], a: 3 },
    { q: "Priya akka-ku iniku enna special?", o: ["Holiday", "Food", "Sleep", "Full Roast"], a: 3 }
];
let qIdx = 0;

function initQuiz() {
    qIdx = 0;
    showQ();
    document.getElementById('quiz-next').classList.add('hidden');
    document.getElementById('quiz-msg').innerText = '';
}

function showQ() {
    const data = quizData[qIdx];
    const qText = document.getElementById('q-text');
    if (!qText) return;
    qText.innerHTML = `<h3>Q${qIdx+1}: ${data.q}</h3>`;
    qText.classList.remove('q-bounce');
    void qText.offsetWidth; // Reflow
    qText.classList.add('q-bounce');

    const opts = document.getElementById('q-options');
    opts.innerHTML = '';
    data.o.forEach((o, i) => {
        const b = document.createElement('button');
        b.className = 'quiz-opt';
        b.innerText = o;
        b.onclick = (e) => {
            if (i === data.a) {
                userChoices.quizScore++;
                AudioEngine.win();
                createEmojiReaction(e.clientX, e.clientY, ['✅', '🔥', '👏']);
                document.getElementById('quiz-msg').innerHTML = "<p style='color:green'>Correct-u! Unakku birthday knowledge irukku! ✅</p>";
                qIdx++;
                if (qIdx < quizData.length) setTimeout(showQ, 1000);
                else {
                    document.getElementById('quiz-msg').innerHTML = "<h3>Quiz Finish! Expert Level! 👑</h3>";
                    document.getElementById('quiz-next').classList.remove('hidden');
                }
            } else {
                AudioEngine.wrong();
                createEmojiReaction(e.clientX, e.clientY, ['❌', '🤷‍♂️', '😂']);
                document.getElementById('quiz-msg').innerHTML = "<p style='color:red'>Wrong-u! Priya akka kitta training edukkanum! 😂</p>";
            }
        };
        opts.appendChild(b);
    });
}

// --- Page 7: Gifts ---
function openGift(el, msg) {
    if (el.innerText === '🎊') return;
    AudioEngine.pop();
    el.innerText = '🎊';
    userChoices.giftsOpened.push(msg);
    const m = document.getElementById('gift-reveal-msg');
    if (m) m.innerHTML += `<div class='bubble' style='background:white; color:black; border:2px solid var(--primary)'>${msg}</div>`;
}

// --- Page 8: Vambu Machine ---
const roasts = [
    "Akka, un makeup-ah paatha Asian Paints catalog madhiri iruku! Avlo layer edhuku?",
    "Priya akka birthday-na family calendar-la adhu 'Public Holiday' madhiri dhaan!",
    "Akka oru order potta, Gokul auto-run mode-ku maari dhaan aaganum.",
    "Cake mela candle iruku, aana akka kitta eppovumae attitude fire iruku!",
    "Gift mattum kidaikala-na, akka face reaction full-ah cinema climax madhiri aayidum.",
    "Un kooda logic-la debate panradhu 'Brainrot' max logic-u!",
    "Birthday queen title unaku official, aana Gokul-ah thitturadhu dhaan unaku emotional.",
    "Cake cut panradha vida, Gokul-ah vambu panradha dhaan unaku periya function.",
    "Un moonji-ku intha buildup thevaidhaan! Nagarjunawa?",
    "Akka face-la full happy, thambi pocket-la '0 Balance'! Un 'Budget Damage' logic-ku Oscar-ae kudukalam. Idhu unakkae niyayama? 💸😭",
    "Cake cut panna akka ready. Bill pay panna thambi already dead. 💀💰",
    "Inniku oru naal mattum Gokul nalla paiyan madhiri act panren (acting mattum dhaan!).",
    "Akka dressing level eppovumae top dhaan, Gokul oda vambu level eppovumae mass dhaan.",
    "Gift list mattum perusa iruku, aana Gokul purse eppovumae empty-ah iruku.",
    "Priya akka birthday-na cake-ku dhaan bayam, yaaru saptuvaangalo-nu!",
    "Akka thittumbodhu Google translate kooda confuse aagi silent aayidum.",
    "Family-la boss nee dhaan, remote control kooda un kitta dhaan irukum.",
    "Cake-la periya piece-ah correct-ah edukuradhula nee dhaan queen.",
    "Birthday-na gift venum-nu kekkura, aana vambu mattum free-ah kidaikum-nu theriyaadha?",
    "Akka kovam silent killer madhiri, Gokul vambu loud comedian madhiri.",
    "Cake cut panna ready-ah? Attitude-ah konjam reduce panna ready-ah?",
    "Priya akka signature reaction: 'Enna koduma sir idhu!'",
    "Inniku full attention unaku, Gokul-ku mattum pocket damage.",
    "Birthday wishes solla oru queue-vae iruku, aana vambu solla Gokul mattum dhaan.",
    "Akka style: 'Naan eppo varuven eppidi varuven-nu yarukkum theriyadhu'!",
    "Cake safe-ah kidaikum-nu nambalaama? Akka irukkum bodhu?",
    "Happy Birthday to the most 'Vambu' Akka in the entire world!",
    "Inniku un birthday, adhaan vambu intensity-ah konjam kammi panni iruken (maybe)!"
];

function generateRoast() {
    AudioEngine.tic();
    const card = document.getElementById('roast-display-card');
    if (!card) return;
    card.classList.remove('shake-anim');
    void card.offsetWidth; // Trigger reflow
    card.classList.add('shake-anim');
    card.innerText = roasts[Math.floor(Math.random() * roasts.length)];
}

// --- Global Dialog ---
function showDialog(text) {
    AudioEngine.pop();
    const dialogText = document.getElementById('dialog-text');
    const dialogOverlay = document.getElementById('dialog-overlay');
    if (dialogText && dialogOverlay) {
        dialogText.innerText = text;
        dialogOverlay.classList.remove('hidden');
    }
}

function closeDialog() {
    AudioEngine.tic();
    const dialogOverlay = document.getElementById('dialog-overlay');
    if (dialogOverlay) dialogOverlay.classList.add('hidden');
}

// --- Global Controls ---
const musicBtn = document.getElementById('music-toggle');
if (musicBtn) {
    musicBtn.onclick = () => {
        AudioEngine.toggleMusic();
    };
}

// --- WhatsApp Summary ---
function sendWhatsAppSummary() {
    const btn = document.querySelector('.whatsapp-send-btn');
    btn.classList.add('fly-out');

    setTimeout(() => {
        const phone = "8778891517";
        const text = `🎂 *Priya Akka Birthday Roast Summary* 🎂

👤 *Gokul Thambi's Report:*
🔥 Vambu Highlights: ${userChoices.blasts.join(', ') || 'Ellam Vambu!'}
🕵️ Cake Game Attempts: ${userChoices.gameAttempts}
🧠 Kaduppu Quiz Score: ${userChoices.quizScore}/7
🎁 Gifts Opened: ${userChoices.giftsOpened.length}

_Inniku full-ah Gokul control-la dhaan Priya Akka!_ 😂`;

        const encodedText = encodeURIComponent(text);
        window.open(`https://wa.me/91${phone}?text=${encodedText}`, '_blank');

        // Show Success Modal
        showSuccessModal();
    }, 1000);
}

function showSuccessModal() {
    const modal = document.createElement('div');
    modal.className = 'success-overlay';
    modal.innerHTML = `
        <div class='medal-icon'>🏅</div>
        <h1>MISSION ACCOMPLISHED!</h1>
        <p>Priya Akka has been successfully Roasted! 🔥</p>
        <button class='next-btn' onclick='location.reload()'><span>Start Again? 🔄</span></button>
    `;
    document.body.appendChild(modal);
}

window.onload = () => {
    initBackground();

    // Mobile Interactions
    document.addEventListener('touchstart', e => {
        touchStartX = e.touches[0].clientX;
        createRipple(e);
    });
    document.addEventListener('touchend', e => {
        touchEndX = e.changedTouches[0].clientX;
        handleSwipe();
    });
    document.addEventListener('click', e => createRipple(e));

    if (window.DeviceOrientationEvent) {
        window.addEventListener('deviceorientation', handleTilt);
    }

    // Enable audio context on first click
    document.body.addEventListener('click', () => {
        AudioEngine.tic();
    }, { once: true });
};
