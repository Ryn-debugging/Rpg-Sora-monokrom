/* ==============================================================
   2. TYPEWRITER DIALOGUE & SORA 5-EXPRESSION CONTROLLER
   ============================================================== */
let typewriterTimer = null;
let currentFullText = "";
let currentCharIndex = 0;

function playTypewriter(text, targetElementId = 'vnDialogueText') {
    const el = document.getElementById(targetElementId);
    if (!el) return;
    if (typewriterTimer) clearInterval(typewriterTimer);
    currentFullText = text;
    currentCharIndex = 0;
    el.textContent = "";

    // Bounce Sora sprite when she starts speaking
    const body = document.getElementById('soraAnimeBody');
    if (body) {
        body.classList.remove('anim-talk');
        void body.offsetWidth;
        body.classList.add('anim-talk');
        setTimeout(() => body.classList.remove('anim-talk'), 450);
    }

    typewriterTimer = setInterval(() => {
        if (currentCharIndex < currentFullText.length) {
            el.textContent += currentFullText.charAt(currentCharIndex);
            if (currentCharIndex % 3 === 0) playSfx('type');
            currentCharIndex++;
        } else {
            clearInterval(typewriterTimer);
            typewriterTimer = null;
        }
    }, 18);
}

function completeTypewriter() {
    if (typewriterTimer) {
        clearInterval(typewriterTimer);
        typewriterTimer = null;
        const el = document.getElementById('vnDialogueText');
        if (el) el.textContent = currentFullText;
    }
}

function setSoraExpression(exprKey, labelText = null) {
    const keys = ['smile', 'worried', 'cheer', 'focus', 'touched'];
    keys.forEach(k => {
        const group = document.getElementById('expr_' + k);
        if (group) {
            if (k === exprKey) group.classList.remove('hidden');
            else group.classList.add('hidden');
        }
    });

    const defaultLabels = {
        smile: 'SENYUM HANGAT',
        worried: 'CEMAS / KHAWATIR',
        cheer: 'SEMANGAT MENYEMANGATI!',
        focus: 'FOKUS BACA GRIMOIRE',
        touched: 'LEGA & TERHARU'
    };
    const icons = {
        smile: '♪',
        worried: '💦',
        cheer: '★',
        focus: '📖',
        touched: '♡'
    };

    document.getElementById('soraEmotionIcon').textContent = icons[exprKey] || '♪';
    document.getElementById('soraEmotionLabel').textContent = 'EKSPRESI: ' + (labelText ? labelText.toUpperCase() : defaultLabels[exprKey]);
}
