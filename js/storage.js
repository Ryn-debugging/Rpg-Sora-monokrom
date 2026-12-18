/* ==============================================================
   4. STORAGE MANAGER (SAVE VERSIONING, MIGRATIONS & SANITIZATION)
   ============================================================== */
function cloneDefaultState() {
    return JSON.parse(JSON.stringify(defaultState));
}

function toFiniteNumber(val, fallback, min = 0, max = Infinity) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
}

/**
 * Pipeline migrasi berversi: setiap kunci adalah versi ASAL.
 * Ketika SAVE_VERSION naik di fase berikutnya (mis. v1 -> v2 untuk Guild/NPC),
 * tambahkan handler `1: (data) => { ... return data; }`.
 */
const SAVE_MIGRATIONS = {
    // v0 (save V3/legacy tanpa field saveVersion) -> v1 (schema stabil Fase 0)
    0: (data) => {
        const migrated = Object.assign({}, data);
        migrated.saveVersion = 1;
        if (!Array.isArray(migrated.charmsOwned)) migrated.charmsOwned = [];
        if (!Array.isArray(migrated.decorOwned)) migrated.decorOwned = [];
        if (!Array.isArray(migrated.stagesCleared)) migrated.stagesCleared = [false, false, false];
        if (typeof migrated.materials !== 'number') migrated.materials = defaultState.materials;
        if (!WEATHER_TYPES.some(w => w.id === migrated.weather)) migrated.weather = 'clear';
        return migrated;
    },
    // v1 -> v2 (Fase 1: World Map, Guild, NPC Relations, Quest Board)
    1: (data) => {
        const migrated = Object.assign({}, data);
        migrated.saveVersion = 2;
        if (!migrated.guild || typeof migrated.guild !== 'object') {
            migrated.guild = { rp: 0, weeklyCycleDay: Math.max(1, Number(migrated.day) || 1) };
        }
        if (!migrated.npcRelations || typeof migrated.npcRelations !== 'object') {
            migrated.npcRelations = { kira: 0, bima: 0, daru: 0, lina: 0, mira: 0 };
        }
        if (!Array.isArray(migrated.npcTalkedToday)) migrated.npcTalkedToday = [];
        if (typeof migrated.libraryStudiedDay !== 'number') migrated.libraryStudiedDay = 0;
        if (!migrated.quests || typeof migrated.quests !== 'object') {
            migrated.quests = { active: [], progress: {}, claimed: [] };
        }
        return migrated;
    },
    // v2 -> v3 (Fase 2: Economy, Dynamic Market Stock, Odd Jobs, Weekly Upkeep)
    2: (data) => {
        const migrated = Object.assign({}, data);
        migrated.saveVersion = 3;
        if (!migrated.economy || typeof migrated.economy !== 'object') {
            const curDay = Math.max(1, Number(migrated.day) || 1);
            migrated.economy = {
                marketStock: { buy_material: 4, buy_soup: 3, buy_bread: 3, buy_tea: 2 },
                marketDay: curDay,
                jobsDoneToday: [],
                weeklyIncome: 0,
                weeklyExpense: 0,
                nextUpkeepDay: curDay + (7 - ((curDay - 1) % 7)),
                recentLogs: []
            };
        }
        return migrated;
    },
    // v3 -> v4 (Fase 3: Equipment Slots & Skill Tree)
    3: (data) => {
        const migrated = Object.assign({}, data);
        migrated.saveVersion = 4;
        if (!migrated.equipment || typeof migrated.equipment !== 'object') {
            migrated.equipment = {
                owned: ['w_iron', 'a_coat', 'acc_scarf'],
                equipped: { weapon: 'w_iron', armor: 'a_coat', accessory: 'acc_scarf' }
            };
        }
        if (!Array.isArray(migrated.unlockedSkills)) {
            migrated.unlockedSkills = [];
        }
        return migrated;
    },
    // v4 -> v5 (Fase 5: Calendar & Seasonal Events)
    4: (data) => {
        const migrated = Object.assign({}, data);
        migrated.saveVersion = 5;
        if (!Array.isArray(migrated.calendarEventsSeen)) {
            migrated.calendarEventsSeen = [];
        }
        return migrated;
    },
    // v5 -> v6 (Fase 6: Main Story, Flags, Side Stories & Endings)
    5: (data) => {
        const migrated = Object.assign({}, data);
        migrated.saveVersion = 6;
        if (!migrated.story || typeof migrated.story !== 'object') {
            migrated.story = { flags: {}, completedChapters: [], npcStoriesSeen: [], unlockedEndings: [] };
        }
        return migrated;
    },
    // v6 -> v7 (Fase 7: New Game+, Difficulty & Achievements)
    6: (data) => {
        const migrated = Object.assign({}, data);
        migrated.saveVersion = 7;
        if (!migrated.endgame || typeof migrated.endgame !== 'object') {
            migrated.endgame = { ngPlusCount: 0, difficulty: 'normal', inheritancePoints: 0, achievements: [] };
        }
        return migrated;
    }
};

function migrateSaveData(parsed) {
    if (!parsed || typeof parsed !== 'object') {
        return cloneDefaultState();
    }

    let data = JSON.parse(JSON.stringify(parsed));
    let version = Number.isInteger(data.saveVersion) ? data.saveVersion : 0;

    // Jalankan migrasi secara berurutan sampai mencapai SAVE_VERSION terbaru
    let guard = 0;
    while (version < SAVE_VERSION && guard < 20) {
        const step = SAVE_MIGRATIONS[version];
        if (typeof step !== 'function') break;
        data = step(data);
        const nextVersion = Number.isInteger(data.saveVersion) ? data.saveVersion : version + 1;
        version = nextVersion > version ? nextVersion : version + 1;
        guard++;
    }

    data.saveVersion = SAVE_VERSION;
    return data;
}

function sanitizeState(raw) {
    const base = cloneDefaultState();
    const src = raw && typeof raw === 'object' ? raw : {};

    const merged = Object.assign({}, base, src);
    merged.saveVersion = SAVE_VERSION;
    merged.day = Math.floor(toFiniteNumber(merged.day, base.day, 1));
    merged.timeIndex = Math.floor(toFiniteNumber(merged.timeIndex, base.timeIndex, 0, 3));
    merged.weather = WEATHER_TYPES.some(w => w.id === merged.weather) ? merged.weather : base.weather;
    merged.gold = Math.floor(toFiniteNumber(merged.gold, base.gold, 0));
    merged.materials = Math.floor(toFiniteNumber(merged.materials, base.materials, 0));
    merged.bondLv = Math.floor(toFiniteNumber(merged.bondLv, base.bondLv, 1));
    merged.bondExp = Math.floor(toFiniteNumber(merged.bondExp, base.bondExp, 0));
    merged.bondMax = Math.floor(toFiniteNumber(merged.bondMax, base.bondMax, 1));
    merged.talkEpisodeIndex = Math.floor(toFiniteNumber(merged.talkEpisodeIndex, 0, 0, DEEP_TALK_EPISODES.length));
    merged.worldRestored = Boolean(merged.worldRestored);
    merged.seenPrologue = Boolean(merged.seenPrologue);
    merged.trauma = typeof merged.trauma === 'string' && merged.trauma.trim() ? merged.trauma : null;

    merged.charmsOwned = Array.isArray(src.charmsOwned)
        ? src.charmsOwned.filter(id => id in CHARMS_DB)
        : [];
    merged.equippedCharm = typeof src.equippedCharm === 'string' && src.equippedCharm in CHARMS_DB && merged.charmsOwned.includes(src.equippedCharm)
        ? src.equippedCharm
        : null;
    merged.decorOwned = Array.isArray(src.decorOwned)
        ? src.decorOwned.filter(id => id in DECOR_DB)
        : [];

    // Pastikan tidak berbagi referensi array/objek dengan defaultState
    merged.raka = Object.assign({}, base.raka, src.raka || {});
    merged.raka.maxHp = Math.floor(toFiniteNumber(merged.raka.maxHp, base.raka.maxHp, 1));
    merged.raka.hp = Math.floor(toFiniteNumber(merged.raka.hp, merged.raka.maxHp, 0, merged.raka.maxHp));
    merged.raka.maxMp = Math.floor(toFiniteNumber(merged.raka.maxMp, base.raka.maxMp, 1));
    merged.raka.mp = Math.floor(toFiniteNumber(merged.raka.mp, merged.raka.maxMp, 0, merged.raka.maxMp));
    merged.raka.morale = Math.floor(toFiniteNumber(merged.raka.morale, base.raka.morale, 0, 120));
    merged.raka.atk = Math.floor(toFiniteNumber(merged.raka.atk, base.raka.atk, 1));
    merged.raka.def = Math.floor(toFiniteNumber(merged.raka.def, base.raka.def, 0));
    merged.raka.weaponLv = Math.floor(toFiniteNumber(merged.raka.weaponLv, 1, 1));
    merged.raka.armorLv = Math.floor(toFiniteNumber(merged.raka.armorLv, 1, 1));

    merged.sora = Object.assign({}, base.sora, src.sora || {});
    merged.sora.power = Math.floor(toFiniteNumber(merged.sora.power, base.sora.power, 1));
    merged.sora.lanternLv = Math.floor(toFiniteNumber(merged.sora.lanternLv, 1, 1));
    merged.sora.grimoireLv = Math.floor(toFiniteNumber(merged.sora.grimoireLv, 1, 1));
    if (typeof merged.sora.activeBlessing !== 'string' || !merged.sora.activeBlessing.trim()) {
        merged.sora.activeBlessing = base.sora.activeBlessing;
    }

    merged.inventory = Object.assign({}, base.inventory, src.inventory || {});
    Object.keys(ITEMS_DB).forEach(id => {
        merged.inventory[id] = Math.floor(toFiniteNumber(merged.inventory[id], base.inventory[id] || 0, 0));
    });

    const stageCount = DUNGEON_STAGES.length;
    merged.stagesCleared = Array.from({ length: stageCount }, (_, i) =>
        Array.isArray(src.stagesCleared) ? Boolean(src.stagesCleared[i]) : false
    );

    // Fase 1: Guild, NPC Relations, Quests
    merged.guild = Object.assign({}, base.guild, src.guild || {});
    merged.guild.rp = Math.floor(toFiniteNumber(merged.guild.rp, 0, 0));
    merged.guild.weeklyCycleDay = Math.floor(toFiniteNumber(merged.guild.weeklyCycleDay, merged.day, 1));

    merged.npcRelations = Object.assign({}, base.npcRelations, src.npcRelations || {});
    Object.keys(base.npcRelations).forEach(id => {
        merged.npcRelations[id] = Math.floor(toFiniteNumber(merged.npcRelations[id], 0, 0, 100));
    });

    merged.npcTalkedToday = Array.isArray(src.npcTalkedToday)
        ? src.npcTalkedToday.filter(id => id in base.npcRelations)
        : [];
    merged.libraryStudiedDay = Math.floor(toFiniteNumber(src.libraryStudiedDay, 0, 0));

    const validQuestIds = new Set(typeof QUESTS_DB !== 'undefined' ? QUESTS_DB.map(q => q.id) : []);
    const srcQ = src.quests && typeof src.quests === 'object' ? src.quests : {};
    merged.quests = {
        active: Array.isArray(srcQ.active) ? srcQ.active.filter(id => validQuestIds.has(id)) : [],
        progress: {},
        claimed: Array.isArray(srcQ.claimed) ? srcQ.claimed.filter(id => validQuestIds.has(id)) : []
    };
    if (srcQ.progress && typeof srcQ.progress === 'object') {
        Object.keys(srcQ.progress).forEach(qid => {
            if (validQuestIds.has(qid)) {
                merged.quests.progress[qid] = Math.floor(toFiniteNumber(srcQ.progress[qid], 0, 0));
            }
        });
    }

    // Fase 2: Economy & Daily Life
    const srcEco = src.economy && typeof src.economy === 'object' ? src.economy : {};
    const stockDefaults = base.economy.marketStock;
    const cleanStock = {};
    Object.keys(stockDefaults).forEach(sid => {
        cleanStock[sid] = Math.floor(
            toFiniteNumber(
                srcEco.marketStock ? srcEco.marketStock[sid] : undefined,
                stockDefaults[sid],
                0,
                stockDefaults[sid]
            )
        );
    });
    const validJobIds = new Set(typeof ODD_JOBS_DB !== 'undefined' ? ODD_JOBS_DB.map(j => j.id) : []);
    merged.economy = {
        marketStock: cleanStock,
        marketDay: Math.floor(toFiniteNumber(srcEco.marketDay, merged.day, 1)),
        jobsDoneToday: Array.isArray(srcEco.jobsDoneToday)
            ? srcEco.jobsDoneToday.filter(id => validJobIds.has(id))
            : [],
        weeklyIncome: Math.floor(toFiniteNumber(srcEco.weeklyIncome, 0, 0)),
        weeklyExpense: Math.floor(toFiniteNumber(srcEco.weeklyExpense, 0, 0)),
        nextUpkeepDay: Math.floor(toFiniteNumber(srcEco.nextUpkeepDay, merged.day + 7, 1)),
        recentLogs: Array.isArray(srcEco.recentLogs)
            ? srcEco.recentLogs
                .filter(entry => entry && typeof entry === 'object' && typeof entry.label === 'string' && Number.isFinite(Number(entry.delta)))
                .slice(0, 6)
                .map(entry => ({
                    day: Math.floor(toFiniteNumber(entry.day, merged.day, 1)),
                    label: entry.label.slice(0, 48),
                    delta: Math.round(Number(entry.delta))
                }))
            : []
    };

    // Fase 3: Equipment & Skill Tree
    const validEquipIds = new Set(typeof EQUIPMENT_DB !== 'undefined' ? Object.keys(EQUIPMENT_DB) : []);
    const srcEq = src.equipment && typeof src.equipment === 'object' ? src.equipment : {};
    const starterOwned = ['w_iron', 'a_coat', 'acc_scarf'];
    const rawOwned = Array.isArray(srcEq.owned) ? srcEq.owned.filter(id => validEquipIds.has(id)) : [];
    const ownedSet = new Set([...starterOwned, ...rawOwned]);
    const cleanEquipped = { weapon: 'w_iron', armor: 'a_coat', accessory: 'acc_scarf' };
    if (srcEq.equipped && typeof srcEq.equipped === 'object') {
        ['weapon', 'armor', 'accessory'].forEach(slot => {
            const candidate = srcEq.equipped[slot];
            if (typeof candidate === 'string' && ownedSet.has(candidate) && EQUIPMENT_DB[candidate]?.slot === slot) {
                cleanEquipped[slot] = candidate;
            }
        });
    }
    merged.equipment = { owned: Array.from(ownedSet), equipped: cleanEquipped };

    const validSkillIds = new Set(typeof SKILL_TREE_DB !== 'undefined' ? SKILL_TREE_DB.map(s => s.id) : []);
    merged.unlockedSkills = Array.isArray(src.unlockedSkills)
        ? Array.from(new Set(src.unlockedSkills.filter(id => validSkillIds.has(id))))
        : [];

    const validEventIds = new Set(typeof CALENDAR_EVENTS_DB !== 'undefined' ? CALENDAR_EVENTS_DB.map(ev => ev.id) : []);
    merged.calendarEventsSeen = Array.isArray(src.calendarEventsSeen)
        ? Array.from(new Set(src.calendarEventsSeen.filter(id => validEventIds.has(id))))
        : [];

    // Fase 6: Story & Branching Endings
    const srcStory = src.story && typeof src.story === 'object' ? src.story : {};
    const validChapterIds = new Set(typeof STORY_CHAPTERS_DB !== 'undefined' ? STORY_CHAPTERS_DB.map(c => c.id) : []);
    const validNpcStoryIds = new Set(typeof NPC_SIDE_STORIES_DB !== 'undefined' ? NPC_SIDE_STORIES_DB.map(s => s.id) : []);
    const validEndingIds = new Set(typeof ENDINGS_DB !== 'undefined' ? ENDINGS_DB.map(e => e.id) : []);
    const cleanFlags = {};
    if (srcStory.flags && typeof srcStory.flags === 'object') {
        Object.keys(srcStory.flags).forEach(k => {
            if (srcStory.flags[k]) cleanFlags[k] = true;
        });
    }
    merged.story = {
        flags: cleanFlags,
        completedChapters: Array.isArray(srcStory.completedChapters)
            ? Array.from(new Set(srcStory.completedChapters.filter(id => validChapterIds.has(id))))
            : [],
        npcStoriesSeen: Array.isArray(srcStory.npcStoriesSeen)
            ? Array.from(new Set(srcStory.npcStoriesSeen.filter(id => validNpcStoryIds.has(id))))
            : [],
        unlockedEndings: Array.isArray(srcStory.unlockedEndings)
            ? Array.from(new Set(srcStory.unlockedEndings.filter(id => validEndingIds.has(id))))
            : []
    };

    // Fase 7: New Game+, Difficulty & Achievements
    const srcEnd = src.endgame && typeof src.endgame === 'object' ? src.endgame : {};
    const validDiffs = ['normal', 'hard', 'nightmare'];
    const validAchIds = new Set(typeof ACHIEVEMENTS_DB !== 'undefined' ? ACHIEVEMENTS_DB.map(a => a.id) : []);
    merged.endgame = {
        ngPlusCount: Math.floor(toFiniteNumber(srcEnd.ngPlusCount, 0, 0)),
        difficulty: validDiffs.includes(srcEnd.difficulty) ? srcEnd.difficulty : 'normal',
        inheritancePoints: Math.floor(toFiniteNumber(srcEnd.inheritancePoints, 0, 0)),
        achievements: Array.isArray(srcEnd.achievements)
            ? Array.from(new Set(srcEnd.achievements.filter(id => validAchIds.has(id))))
            : []
    };

    return merged;
}

function readRawSaveFromStorage() {
    const direct = localStorage.getItem(SAVE_KEY);
    if (direct) {
        return { key: SAVE_KEY, raw: direct, isLegacy: false };
    }
    for (const legacyKey of LEGACY_SAVE_KEYS) {
        const legacyRaw = localStorage.getItem(legacyKey);
        if (legacyRaw) {
            return { key: legacyKey, raw: legacyRaw, isLegacy: true };
        }
    }
    return null;
}

function saveGame() {
    try {
        state.saveVersion = SAVE_VERSION;
        localStorage.setItem(SAVE_KEY, JSON.stringify(state));
        return true;
    } catch (e) {
        return false;
    }
}

function loadGame() {
    try {
        const found = readRawSaveFromStorage();
        if (!found) {
            state = cloneDefaultState();
            return state;
        }
        const parsed = JSON.parse(found.raw);
        const migrated = migrateSaveData(parsed);
        state = sanitizeState(migrated);

        // Simpan ulang jika berasal dari save lama / versi sebelumnya
        if (found.isLegacy || !Number.isInteger(parsed.saveVersion) || parsed.saveVersion < SAVE_VERSION) {
            saveGame();
        }
    } catch (e) {
        state = cloneDefaultState();
    }
    return state;
}

function confirmResetSave() {
    showCustomAlert(
        "ULANGI DARI HARI PERTAMA?",
        "Seluruh catatan perjalanan Raka & Sora akan direset kembali ke Hari 1. Apakah kamu yakin?",
        true,
        () => {
            try {
                localStorage.removeItem(SAVE_KEY);
            } catch (e) {}
            state = cloneDefaultState();
            retreatToHome(true);
            updateHomeUI();
            openPrologueModal();
        }
    );
}

function exportSaveJSON() {
    try {
        saveGame();
        const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `monochrome-bond-hari-${state.day}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        playSfx('click');
        showCustomAlert('BACKUP SAVE BERHASIL', `File save Hari ke-${state.day} (v${SAVE_VERSION}) telah diunduh.`);
    } catch (e) {
        showCustomAlert('GAGAL EKSPOR', 'Browser tidak mengizinkan pengunduhan file save saat ini.');
    }
}

function importSaveJSON() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json,.json';
    input.onchange = (ev) => {
        const file = ev.target.files && ev.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            try {
                const parsed = JSON.parse(String(reader.result || ''));
                const migrated = migrateSaveData(parsed);
                state = sanitizeState(migrated);
                saveGame();
                retreatToHome(true);
                updateHomeUI();
                if (typeof renderEndgameModal === 'function' && !document.getElementById('modalEndgame').classList.contains('hidden')) {
                    renderEndgameModal();
                }
                playSfx('victory');
                showCustomAlert('IMPOR SAVE BERHASIL', `Save Hari ke-${state.day} berhasil dimuat dan dimigrasi ke v${SAVE_VERSION}!`);
            } catch (err) {
                playSfx('hit');
                showCustomAlert('FILE TIDAK VALID', 'File yang dipilih bukan format save JSON Monochrome Bond yang valid.');
            }
        };
        reader.readAsText(file);
    };
    input.click();
}
