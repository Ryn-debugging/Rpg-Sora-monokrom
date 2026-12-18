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
