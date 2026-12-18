/* ==============================================================
   ADVANCED COMBAT ENGINE (FASE 4)
   Status Effects (Poison/Burn/Bleed/Stun/Freeze),
   Multi-Phase Boss Transitions, and Loot / Rare Drops.
   ============================================================== */
const STATUS_EFFECTS_DB = {
    poison: { id: 'poison', label: 'RACUN', icon: '☠', isDot: true, defaultDmg: 9, skipTurn: false },
    burn:   { id: 'burn',   label: 'BAKAR', icon: '♨', isDot: true, defaultDmg: 12, skipTurn: false },
    bleed:  { id: 'bleed',  label: 'DARAH', icon: '†', isDot: true, defaultDmg: 8, skipTurn: false },
    stun:   { id: 'stun',   label: 'STUN',  icon: '⚡', isDot: false, defaultDmg: 0, skipTurn: true },
    freeze: { id: 'freeze', label: 'BEKU',  icon: '❄', isDot: false, defaultDmg: 0, skipTurn: false }
};

function ensureCombatStatusArrays() {
    if (!combat.enemy) return;
    if (!Array.isArray(combat.enemy.statuses)) combat.enemy.statuses = [];
    if (!Array.isArray(combat.playerStatuses)) combat.playerStatuses = [];
    if (!Number.isInteger(combat.enemy.phase)) combat.enemy.phase = 1;
}

function applyStatusEffect(list, type, turns = 2, dmg = null) {
    const def = STATUS_EFFECTS_DB[type];
    if (!def || !Array.isArray(list)) return false;

    const existing = list.find(s => s.type === type);
    const effectDmg = dmg !== null ? dmg : def.defaultDmg;
    if (existing) {
        existing.turns = Math.min(4, Math.max(existing.turns, turns));
        existing.dmg = Math.max(existing.dmg || 0, effectDmg);
    } else {
        list.push({ type, turns: Math.min(4, turns), dmg: effectDmg });
    }
    return true;
}

function hasStatusEffect(list, type) {
    return Array.isArray(list) && list.some(s => s.type === type && s.turns > 0);
}

function cleanseOnePlayerStatus() {
    ensureCombatStatusArrays();
    if (combat.playerStatuses.length === 0) return null;
    const removed = combat.playerStatuses.shift();
    return STATUS_EFFECTS_DB[removed.type]?.label || removed.type.toUpperCase();
}

function tickStatusEffects(list) {
    if (!Array.isArray(list) || list.length === 0) {
        return { totalDot: 0, skipped: false, messages: [] };
    }

    let totalDot = 0;
    let skipped = false;
    const messages = [];
    const remaining = [];

    list.forEach(status => {
        const def = STATUS_EFFECTS_DB[status.type];
        if (!def) return;

        if (def.isDot && status.dmg > 0) {
            totalDot += status.dmg;
            messages.push(`${def.label} -${status.dmg}`);
        }
        if (def.skipTurn) {
            skipped = true;
            messages.push(`${def.label} (Lewati Giliran)`);
        }

        const nextTurns = status.turns - 1;
        if (nextTurns > 0) {
            remaining.push({ type: status.type, turns: nextTurns, dmg: status.dmg });
        }
    });

    list.length = 0;
    remaining.forEach(item => list.push(item));
    return { totalDot, skipped, messages };
}

function renderStatusBadgesHtml(list) {
    if (!Array.isArray(list) || list.length === 0) return '';
    return list.map(s => {
        const def = STATUS_EFFECTS_DB[s.type];
        if (!def) return '';
        return `<span class="px-1.5 py-0.5 bg-paper-ink text-paper-light font-mono font-bold text-[10px] whitespace-nowrap">${def.icon} ${def.label} ${s.turns}T</span>`;
    }).join(' ');
}

function checkBossPhaseTransition() {
    ensureCombatStatusArrays();
    const e = combat.enemy;
    if (!e || !e.isBoss || e.hp <= 0 || e.phase >= 2) return false;

    if (e.hp <= e.maxHp * 0.5) {
        e.phase = 2;
        e.atk = Math.round(e.atk * 1.2);
        e.exposed = false;
        e.intent = {
            type: 'heavy',
            label: `[FASE 2 • MURKA!] HANTAMAN BADAI (${Math.floor(e.atk * 1.55)} DMG — Pasang Perisai/Tangkis!)`,
            dmgMult: 1.55
        };
        if (typeof triggerMangaCutIn === 'function') {
            triggerMangaCutIn(`"${e.name.toUpperCase()} MEMASUKI FASE 2!"`, '★ AMARAH BOSS BANGKIT (+20% ATK) ★');
        }
        if (typeof updateCombatSoraReaction === 'function') {
            updateCombatSoraReaction('worried', 'BOSS FASE 2!', `"Kak Raka, awas! Aura musuh makin buas—siapkan Perisai Doa dan Tangkis serangan berikutnya!"`);
        }
        return true;
    }
    return false;
}

/**
 * Loot table tambahan saat musuh/boss dikalahkan.
 * Mengembalikan array string deskripsi drop langka.
 */
function rollRareDrop(stageId, isBoss) {
    const drops = [];
    const matChance = isBoss ? 0.65 : 0.25;
    if (Math.random() < matChance) {
        const bonusMat = isBoss ? 2 : 1;
        state.materials = (state.materials || 0) + bonusMat;
        drops.push(`+${bonusMat} Serpihan Langka`);
    }

    const itemChance = isBoss ? 0.55 : 0.18;
    if (Math.random() < itemChance) {
        const pool = ['soup', 'bread', 'tea'];
        const picked = pool[Math.floor(Math.random() * pool.length)];
        state.inventory[picked] = (state.inventory[picked] || 0) + 1;
        const itemName = (typeof ITEMS_DB !== 'undefined' && ITEMS_DB[picked]) ? ITEMS_DB[picked].name : picked;
        drops.push(`+1 ${itemName}`);
    }

    if (isBoss && stageId >= 1 && Math.random() < 0.7) {
        const bonusGold = 35 + stageId * 25;
        state.gold += bonusGold;
        if (typeof recordEconomyTx === 'function') {
            recordEconomyTx('Drop Langka Boss', bonusGold);
        }
        drops.push(`+${bonusGold} Perak Bonus`);
    }

    return drops;
}
