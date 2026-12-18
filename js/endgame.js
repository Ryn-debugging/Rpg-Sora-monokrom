/* ==============================================================
   NEW GAME+, DIFFICULTY & ACHIEVEMENTS / ENDGAME (FASE 7)
   ============================================================== */
let currentEndgameTab = 'achievements';

const DIFFICULTY_MODES = {
    normal:    { id: 'normal',    name: 'Normal',      enemyMult: 1.0,  goldMult: 1.0,  desc: 'Tantangan standar kisah Raka & Sora.' },
    hard:      { id: 'hard',      name: 'Sulit',       enemyMult: 1.25, goldMult: 1.25, desc: 'Musuh +25% HP & ATK, hadiah Perak +25%.' },
    nightmare: { id: 'nightmare', name: 'Mimpi Buruk', enemyMult: 1.5,  goldMult: 1.5,  desc: 'Musuh +50% HP & ATK, hadiah Perak +50%.' }
};

const ACHIEVEMENTS_DB = [
    {
        id: 'ach_first_clear',
        title: 'Pembelah Kabut',
        desc: 'Selesaikan Wilayah 1: Hutan Kabut Kelabu.',
        check: () => Array.isArray(state.stagesCleared) && Boolean(state.stagesCleared[0])
    },
    {
        id: 'ach_guild_d',
        title: 'Penjaga Terpercaya',
        desc: 'Capai Rank Guild D atau lebih tinggi.',
        check: () => typeof getCurrentGuildRankInfo === 'function' && getCurrentGuildRankInfo().index >= 2
    },
    {
        id: 'ach_bond_4',
        title: 'Ikatan Erat',
        desc: 'Capai Ikatan Lv.4 bersama Sora.',
        check: () => (state.bondLv || 1) >= 4
    },
    {
        id: 'ach_gear_rare',
        title: 'Tempaan Pilihan',
        desc: 'Miliki minimal 1 perlengkapan Langka atau Istimewa.',
        check: () => {
            if (!state.equipment || !Array.isArray(state.equipment.owned) || typeof EQUIPMENT_DB === 'undefined') return false;
            return state.equipment.owned.some(id => EQUIPMENT_DB[id] && EQUIPMENT_DB[id].rarity !== 'Umum');
        }
    },
    {
        id: 'ach_story_2',
        title: 'Pendengar Baik',
        desc: 'Selesaikan minimal 2 Side Story NPC.',
        check: () => state.story && Array.isArray(state.story.npcStoriesSeen) && state.story.npcStoriesSeen.length >= 2
    },
    {
        id: 'ach_decor_all',
        title: 'Pondok Hangat',
        desc: 'Pasang seluruh 3 dekorasi pondok kayu.',
        check: () => Array.isArray(state.decorOwned) && state.decorOwned.length >= 3
    },
    {
        id: 'ach_world_clear',
        title: 'Fajar Putih',
        desc: 'Kalahkan Final Boss Wilayah 3.',
        check: () => Boolean(state.worldRestored)
    },
    {
        id: 'ach_ng_plus',
        title: 'Lembaran Baru',
        desc: 'Mulai siklus New Game+ minimal 1 kali.',
        check: () => state.endgame && (state.endgame.ngPlusCount || 0) >= 1
    },
    {
        id: 'ach_secret_boss',
        title: 'Melampaui Bayangan',
        desc: 'Kalahkan Secret Boss di Wilayah Rahasia Celak Hitam Abadi.',
        check: () => Array.isArray(state.stagesCleared) && Boolean(state.stagesCleared[3])
    }
];

function ensureEndgameState() {
    if (!state.endgame || typeof state.endgame !== 'object') {
        state.endgame = { ngPlusCount: 0, difficulty: 'normal', inheritancePoints: 0, achievements: [] };
    }
    if (!DIFFICULTY_MODES[state.endgame.difficulty]) state.endgame.difficulty = 'normal';
    if (!Array.isArray(state.endgame.achievements)) state.endgame.achievements = [];
    if (typeof state.endgame.ngPlusCount !== 'number') state.endgame.ngPlusCount = 0;
    if (typeof state.endgame.inheritancePoints !== 'number') state.endgame.inheritancePoints = 0;
}

function getDifficultyConfig() {
    ensureEndgameState();
    return DIFFICULTY_MODES[state.endgame.difficulty] || DIFFICULTY_MODES.normal;
}

function refreshAchievements() {
    ensureEndgameState();
    let newlyUnlocked = 0;
    ACHIEVEMENTS_DB.forEach(ach => {
        if (!state.endgame.achievements.includes(ach.id) && ach.check()) {
            state.endgame.achievements.push(ach.id);
            newlyUnlocked++;
        }
    });
    if (newlyUnlocked > 0) saveGame();
    return state.endgame.achievements.length;
}

function calculateInheritancePoints() {
    ensureEndgameState();
    refreshAchievements();
    let pts = 0;
    if (Array.isArray(state.stagesCleared)) pts += state.stagesCleared.filter(Boolean).length * 2;
    if (state.worldRestored) pts += 4;
    if (state.story && Array.isArray(state.story.unlockedEndings)) pts += state.story.unlockedEndings.length * 2;
    if (state.story && Array.isArray(state.story.npcStoriesSeen)) pts += state.story.npcStoriesSeen.length;
    if (Array.isArray(state.decorOwned)) pts += state.decorOwned.length;
    pts += state.endgame.achievements.length;
    return pts;
}

function setGameDifficulty(diffId) {
    ensureEndgameState();
    if (!DIFFICULTY_MODES[diffId]) return;
    playSfx('click');
    state.endgame.difficulty = diffId;
    saveGame();
    renderEndgameModal();
}

function startNewGamePlus(diffId = null) {
    ensureEndgameState();
    if (!state.worldRestored) {
        showCustomAlert(
            'BELUM TAMAT',
            'Kalahkan Final Boss Wilayah 3 terlebih dahulu untuk membuka New Game+!'
        );
        return;
    }

    const earnedIp = calculateInheritancePoints();
    const totalIp = Math.max(state.endgame.inheritancePoints || 0, earnedIp);
    const nextCount = (state.endgame.ngPlusCount || 0) + 1;
    const nextDiff = diffId && DIFFICULTY_MODES[diffId] ? diffId : state.endgame.difficulty;
    const preservedEndings = state.story && Array.isArray(state.story.unlockedEndings)
        ? [...state.story.unlockedEndings]
        : [];
    const preservedAch = [...state.endgame.achievements];
    if (!preservedAch.includes('ach_ng_plus')) preservedAch.push('ach_ng_plus');

    const fresh = cloneDefaultState();
    fresh.seenPrologue = true;
    fresh.endgame = {
        ngPlusCount: nextCount,
        difficulty: nextDiff,
        inheritancePoints: totalIp,
        achievements: preservedAch
    };
    fresh.story.unlockedEndings = preservedEndings;

    // Bonus warisan dari Inheritance Points
    fresh.gold += totalIp * 20;
    fresh.materials += Math.min(8, Math.floor(totalIp / 2));
    fresh.raka.atk += Math.min(20, totalIp);
    fresh.raka.maxHp += Math.min(100, totalIp * 4);
    fresh.raka.hp = fresh.raka.maxHp;
    fresh.sora.power += Math.min(30, totalIp * 2);

    state = fresh;
    saveGame();
    retreatToHome(true);
    updateHomeUI();
    closeModal('modalEndgame');
    playSfx('victory');
    showCustomAlert(
        `NEW GAME+ #${nextCount} DIMULAI!`,
        `Kesulitan: ${DIFFICULTY_MODES[nextDiff].name}\nInheritance Points: ${totalIp} IP\nBonus awal: +${totalIp * 20} Perak, +${Math.min(8, Math.floor(totalIp / 2))} Serpihan, +${Math.min(20, totalIp)} ATK, +${Math.min(30, totalIp * 2)} Sora PWR!`
    );
}

function confirmStartNewGamePlus() {
    ensureEndgameState();
    const diff = getDifficultyConfig();
    showCustomAlert(
        'MULAI NEW GAME+?',
        `Perjalanan akan kembali ke Hari 1 dengan kesulitan ${diff.name}. Pencapaian, Ending yang terbuka, dan bonus warisan Inheritance Points akan tetap terbawa.`,
        true,
        () => startNewGamePlus(diff.id)
    );
}

function openEndgameModal(tab = null) {
    ensureEndgameState();
    refreshAchievements();
    if (tab) currentEndgameTab = tab;
    playSfx('click');
    renderEndgameModal();
    document.getElementById('modalEndgame').classList.remove('hidden');
}

function switchEndgameTab(tab) {
    currentEndgameTab = tab;
    playSfx('click');
    renderEndgameModal();
}

function renderEndgameModal() {
    ensureEndgameState();
    refreshAchievements();
    const achCount = state.endgame.achievements.length;
    const ip = calculateInheritancePoints();
    const diff = getDifficultyConfig();

    const sumEl = document.getElementById('endgameHeaderSummary');
    if (sumEl) {
        sumEl.textContent = `NG+: #${state.endgame.ngPlusCount} • Kesulitan: ${diff.name} • Pencapaian: ${achCount}/${ACHIEVEMENTS_DB.length} • Potensi Warisan: ${ip} IP`;
    }

    ['achievements', 'ngplus'].forEach(t => {
        const btn = document.getElementById(`endTab_${t}`);
        if (!btn) return;
        btn.className = t === currentEndgameTab
            ? 'manga-btn-invert px-3 py-1.5 font-mono font-bold text-xs uppercase'
            : 'manga-btn px-3 py-1.5 font-mono font-bold text-xs uppercase';
    });

    const bodyEl = document.getElementById('endgameModalBody');
    if (!bodyEl) return;

    if (currentEndgameTab === 'achievements') {
        const pct = Math.round((achCount / ACHIEVEMENTS_DB.length) * 100);
        const cards = ACHIEVEMENTS_DB.map(ach => {
            const done = state.endgame.achievements.includes(ach.id);
            return `
                <div class="bg-paper-light border-2 border-paper-ink p-2.5 flex items-center justify-between gap-2">
                    <div class="min-w-0">
                        <div class="font-mono font-extrabold text-xs">${done ? '★ ' : ''}${ach.title}</div>
                        <p class="font-serif text-[11px] text-paper-tone3 leading-snug">${ach.desc}</p>
                    </div>
                    <span class="px-2 py-0.5 font-mono font-bold text-[10px] shrink-0 ${done ? 'bg-paper-ink text-paper-light' : 'border border-paper-tone2 text-paper-tone3'}">
                        ${done ? 'TERBUKA' : 'BELUM'}
                    </span>
                </div>
            `;
        }).join('');
        bodyEl.innerHTML = `
            <div class="space-y-3">
                <div class="space-y-1 font-mono text-xs">
                    <div class="flex justify-between font-bold">
                        <span>PROGRESS COMPLETIONIST</span>
                        <span>${pct}% (${achCount}/${ACHIEVEMENTS_DB.length})</span>
                    </div>
                    <div class="w-full h-3 bg-paper-warm border-2 border-paper-ink p-0.5">
                        <div class="h-full bar-fill-ink transition-all duration-300" style="width: ${pct}%"></div>
                    </div>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">${cards}</div>
            </div>
        `;
    } else {
        const diffCards = Object.values(DIFFICULTY_MODES).map(m => {
            const active = state.endgame.difficulty === m.id;
            return `
                <button onclick="setGameDifficulty('${m.id}')" class="${active ? 'manga-btn-invert' : 'manga-btn'} p-2.5 text-left flex flex-col gap-1">
                    <span class="font-display font-bold text-xs uppercase">${active ? '✓ ' : ''}${m.name}</span>
                    <span class="font-serif text-[11px] opacity-85 leading-snug">${m.desc}</span>
                </button>
            `;
        }).join('');

        bodyEl.innerHTML = `
            <div class="space-y-3.5">
                <div>
                    <div class="font-display font-bold text-xs uppercase border-b-2 border-paper-ink pb-1 mb-2">Pilih Tingkat Kesulitan</div>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">${diffCards}</div>
                </div>
                <div class="bg-paper-warm border-2 border-paper-ink p-3.5 space-y-2">
                    <div class="font-display font-bold text-xs uppercase">Warisan New Game+ (Inheritance Points: ${ip} IP)</div>
                    <p class="font-serif text-xs text-paper-tone3 leading-snug">
                        Mengulang dari Hari 1 setelah menamatkan Wilayah 3 akan mewariskan pencapaian, koleksi ending,
                        serta bonus awal: <strong>+${ip * 20} Perak</strong>, <strong>+${Math.min(8, Math.floor(ip / 2))} Serpihan</strong>,
                        <strong>+${Math.min(20, ip)} ATK</strong>, <strong>+${Math.min(100, ip * 4)} Max HP</strong>, dan <strong>+${Math.min(30, ip * 2)} Sora PWR</strong>.
                    </p>
                    <button onclick="confirmStartNewGamePlus()" ${state.worldRestored ? '' : 'disabled'} class="manga-btn-invert w-full py-2.5 font-display font-bold text-xs uppercase tracking-wider">
                        ${state.worldRestored ? '★ MULAI NEW GAME+ SEKARANG' : 'TERKUNCI — KALAHKAN FINAL BOSS WILAYAH 3'}
                    </button>
                </div>
                <div class="bg-paper-light border-2 border-paper-ink p-3 flex flex-wrap items-center justify-between gap-2">
                    <span class="font-mono text-xs font-bold">Backup Save Lokal (v${typeof SAVE_VERSION !== 'undefined' ? SAVE_VERSION : 7})</span>
                    <div class="flex items-center gap-2">
                        <button onclick="exportSaveJSON()" class="manga-btn px-3 py-1.5 font-mono font-bold text-[11px]">EKSPOR JSON</button>
                        <button onclick="importSaveJSON()" class="manga-btn px-3 py-1.5 font-mono font-bold text-[11px]">IMPOR JSON</button>
                    </div>
                </div>
            </div>
        `;
    }
}
