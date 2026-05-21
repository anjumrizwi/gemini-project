document.addEventListener('DOMContentLoaded', () => {
    // --- Configuration ---
    const COUNTDOWN_DAYS = 3;
    const END_DATE = new Date();
    END_DATE.setDate(END_DATE.getDate() + COUNTDOWN_DAYS); // Set end date 3 days from now
    const TOTAL_DURATION_MS = COUNTDOWN_DAYS * 24 * 60 * 60 * 1000; // Total duration in milliseconds

    // --- DOM Elements ---
    const daysEl = document.getElementById('days');
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');
    const secondsEl = document.getElementById('seconds');
    const timesUpMessage = document.getElementById('timesUpMessage');
    const countdownWrapper = document.querySelector('.countdown-wrapper');
    const progressRingContainer = document.querySelector('.progress-ring-container');

    const progressRing = document.querySelector('.progress-ring-circle');
    const progressText = document.getElementById('progress-percent');
    const radius = progressRing.r.baseVal.value;
    const circumference = 2 * Math.PI * radius;

    progressRing.style.strokeDasharray = `${circumference} ${circumference}`;
    progressRing.style.strokeDashoffset = circumference; // Start full

    // --- Confetti Canvas Setup ---
    const confettiCanvas = document.getElementById('confetti-canvas');
    const confettiCtx = confettiCanvas.getContext('2d');
    let confetti = [];
    const NUM_CONFETTI = 50;

    // --- Helper Functions ---
    function formatTime(time) {
        return time < 10 ? `0${time}` : time;
    }

    function setProgress(percent) {
        const offset = circumference - (percent / 100) * circumference;
        progressRing.style.strokeDashoffset = offset;
        progressText.textContent = `${Math.round(percent)}%`;

        // Change color based on progress
        if (percent > 75) {
            progressRing.style.stroke = 'var(--neon-green)';
        } else if (percent > 50) {
            progressRing.style.stroke = 'var(--neon-blue)';
        } else if (percent > 25) {
            progressRing.style.stroke = 'var(--neon-purple)';
        } else {
            progressRing.style.stroke = 'var(--neon-pink)';
        }
    }

    // Function for digit flip animation
    function animateDigitChange(element, newValue) {
        const oldValue = parseInt(element.textContent);
        if (oldValue !== newValue) {
            element.classList.add('digit-transition');
            setTimeout(() => {
                element.textContent = formatTime(newValue);
                element.classList.remove('digit-transition');
            }, 200); // Half of the CSS animation duration
        }
    }

    // --- Countdown Logic ---
    function updateCountdown() {
        const now = new Date();
        const timeLeft = END_DATE - now;

        if (timeLeft <= 0) {
            clearInterval(countdownInterval);
            countdownWrapper.style.display = 'none';
            progressRingContainer.style.display = 'none';
            timesUpMessage.style.display = 'flex';
            startConfetti();
            return;
        }

        const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
        const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);

        animateDigitChange(daysEl, days);
        animateDigitChange(hoursEl, hours);
        animateDigitChange(minutesEl, minutes);
        animateDigitChange(secondsEl, seconds);

        // Update progress ring
        const percentRemaining = (timeLeft / TOTAL_DURATION_MS) * 100;
        setProgress(percentRemaining);
    }

    // --- Confetti Animation ---
    function createConfetti() {
        return {
            x: Math.random() * confettiCanvas.width,
            y: Math.random() * -confettiCanvas.height, // Start above canvas
            r: Math.random() * 8 + 4, // Radius
            d: Math.random() * NUM_CONFETTI, // Density
            color: `hsl(${Math.random() * 360}, 100%, 60%)`, // Random bright color
            tilt: Math.random() * 10 - 5,
            tiltAngle: 0,
            tiltAngleSpeed: Math.random() * 0.07 + 0.03
        };
    }

    function initConfetti() {
        confettiCanvas.width = window.innerWidth;
        confettiCanvas.height = window.innerHeight;
        for (let i = 0; i < NUM_CONFETTI; i++) {
            confetti.push(createConfetti());
        }
    }

    function drawConfetti() {
        confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
        for (let i = 0; i < NUM_CONFETTI; i++) {
            let p = confetti[i];
            confettiCtx.beginPath();
            confettiCtx.lineWidth = p.r;
            confettiCtx.strokeStyle = p.color;
            confettiCtx.moveTo(p.x + p.tilt + p.r / 2, p.y);
            confettiCtx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r / 2);
            confettiCtx.stroke();
        }
        updateConfetti();
    }

    function updateConfetti() {
        for (let i = 0; i < NUM_CONFETTI; i++) {
            let p = confetti[i];
            p.tiltAngle += p.tiltAngleSpeed;
            p.tilt = Math.sin(p.tiltAngle) * 12;
            p.y += (Math.cos(p.d) + 3 + p.r / 2) * 0.8;
            p.x += Math.sin(p.d) * 0.8;

            if (p.y > confettiCanvas.height) {
                confetti[i] = createConfetti(); // Reset confetti when it goes off screen
                confetti[i].x = Math.random() * confettiCanvas.width;
                confetti[i].y = -10; // Start slightly above
            }
        }
    }

    let animationFrameId;
    function startConfetti() {
        initConfetti();
        function animate() {
            drawConfetti();
            animationFrameId = requestAnimationFrame(animate);
        }
        animate();
    }

    // --- Initial Call & Interval ---
    updateCountdown(); // Call once immediately to avoid initial flicker
    const countdownInterval = setInterval(updateCountdown, 1000);

    // --- Responsive Confetti & Parallax ---
    window.addEventListener('resize', () => {
        confettiCanvas.width = window.innerWidth;
        confettiCanvas.height = window.innerHeight;
    });

    // --- Parallax Effect (Bonus) ---
    document.addEventListener('mousemove', (e) => {
        const mouseX = (e.clientX / window.innerWidth - 0.5) * 30; // -15 to 15
        const mouseY = (e.clientY / window.innerHeight - 0.5) * 30; // -15 to 15

        // Update CSS variables for parallax effect
        document.documentElement.style.setProperty('--mouseX', `${mouseX * 0.5}px`); // Less intense for container
        document.documentElement.style.setProperty('--mouseY', `${mouseY * 0.5}px`);

        // Update CSS variables for background parallax (more subtle)
        document.querySelector('.background-animation').style.transform = `translate(${mouseX * -0.2}px, ${mouseY * -0.2}px)`;
        document.querySelector('.container').style.transform = `translate(${mouseX * 0.5}px, ${mouseY * 0.5}px)`;
    });
});