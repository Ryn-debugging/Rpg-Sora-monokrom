/* ==============================================================
   CHARACTER PROGRESSION SYSTEM (FASE 3)
   Equipment Slots, Rarity Gear, Skill Points, and Skill Tree.
   ============================================================== */
let currentProgressionTab = 'equipment';

function ensureProgressionState() {
    if (!state.equipment || typeof state.equipment !== 'object') {
        state.equipment = {
            owned: ['w_iron', 'a_coat', 'acc_scarf'],
            equipped: { weapon: 'w_iron', armor: 'a_coat', accessory: 'acc_scarf' }
        };
    }
    if (!Array.isArray(state.equipment.owned)) {
        state.equipment.owned = ['w_iron', 'a_coat', 'acc_scarf'];
    }
    if (!state.equipment.equipped || typeof state.equipment.equipped !== 'object') {
        state.equipment.equipped = { weapon: 'w_iron', armor: 'a_coat', accessory: 'acc_scarf' };
    }
    if (!Array.isArray(state.unlockedSkills)) {
        state.unlockedSkills = [];
    }
}

function hasSkill(skillId) {
    ensureProgressionState();
    return state.unlockedSkills.includes(skillId);
}

function getSpentSkillPoints() {
    ensureProgressionState();
    return state.unlockedSkills.reduce((sum, id) => {
        const node = SKILL_TREE_DB.find(s => s.id === id);
        return sum + (node ? node.spCost : 0);
    }, 0);
}

function getTotalSkillPoints() {
    // 1 SP per Level Ikatan (mulai Lv.1 = 1 SP agar pemain bisa langsung memilih cabang!)
    return Math.max(1, state.bondLv || 1);
}

function getAvailableSkillPoints() {
    return Math.max(0, getTotalSkillPoints() - getSpentSkillPoints());
}

function getEquipmentBonuses() {
    ensureProgressionState();
    const total = { atk: 0, def: 0, maxHp: 0, maxMp: 0, soraPower: 0, critChance: 0 };
    EQUIPMENT_SLOTS.forEach(slot => {
        const eid = state.equipment.equipped[slot.id];
        const eq = eid ? EQUIPMENT_DB[eid] : null;
        if (!eq || !eq.bonus) return;
        total.atk += eq.bonus.atk || 0;
        total.def += eq.bonus.def || 0;
        total.maxHp += eq.bonus.maxHp || 0;
        total.maxMp += eq.bonus.maxMp || 0;
        total.soraPower += eq.bonus.soraPower || 0;
        total.critChance += eq.bonus.critChance || 0;
    });
    return total;
}

function getEffectiveRakaAtk() {
    return (state.raka.atk || 0) + getEquipmentBonuses().atk;
}

function getEffectiveRakaDef() {
    return (state.raka.def || 0) + getEquipmentBonuses().def;
}

function getEffectiveSoraPower() {
    return (state.sora.power || 0) + getEquipmentBonuses().soraPower;
}

function getEffectiveCritChanceBonus() {
    let bonus = getEquipmentBonuses().critChance || 0;
    if (hasSkill('r_crit_edge')) bonus += 0.12;
    return bonus;
}

function applyMaxStatDiff(oldBonus, newBonus) {
    const hpDiff = (newBonus.maxHp || 0) - (oldBonus.maxHp || 0);
    const mpDiff = (newBonus.maxMp || 0) - (oldBonus.maxMp || 0);
    if (hpDiff !== 0) {
        state.raka.maxHp = Math.max(1, state.raka.maxHp + hpDiff);
        state.raka.hp = Math.min(state.raka.maxHp, Math.max(1, state.raka.hp + Math.max(0, hpDiff)));
    }
    if (mpDiff !== 0) {
        state.raka.maxMp = Math.max(1, state.raka.maxMp + mpDiff);
        state.raka.mp = Math.min(state.raka.maxMp, Math.max(0, state.raka.mp + Math.max(0, mpDiff)));
    }
}

function equipItem(equipId) {
    ensureProgressionState();
    const eq = EQUIPMENT_DB[equipId];
    if (!eq || !state.equipment.owned.includes(equipId)) return;

    const oldBonus = getEquipmentBonuses();
    state.equipment.equipped[eq.slot] = equipId;
    const newBonus = getEquipmentBonuses();
    applyMaxStatDiff(oldBonus, newBonus);

    playSfx('shield');
    updateHomeUI();
    saveGame();
    renderProgressionModal();
}

function buyEquipment(equipId) {
    ensureProgressionState();
    const eq = EQUIPMENT_DB[equipId];
    if (!eq) return;
    if (state.equipment.owned.includes(equipId)) {
        equipItem(equipId);
        return;
    }
    if (state.gold < eq.costGold || (state.materials || 0) < eq.costMat) {
        playSfx('hit');
        showCustomAlert(
            'BAHAN / PERAK KURANG',
            `Membutuhkan ${eq.costGold} Perak dan ${eq.costMat} Serpihan Kabut untuk mendapatkan ${eq.name}.`
        );
        return;
    }

    state.gold -= eq.costGold;
    state.materials -= eq.costMat;
    if (typeof recordEconomyTx === 'function' && eq.costGold > 0) {
        recordEconomyTx(`Perlengkapan: ${eq.name}`, -eq.costGold);
    }
    state.equipment.owned.push(equipId);
    equipItem(equipId);

    playSfx('victory');
    showCustomAlert(
        `PERLENGKAPAN DIPEROLEH: ${eq.name.toUpperCase()}`,
        `(${eq.rarity}) ${eq.name} telah dibuat dan langsung dipasang pada slot ${eq.slot.toUpperCase()}!`
    );
}

function unlockSkillNode(skillId) {
    ensureProgressionState();
    const node = SKILL_TREE_DB.find(s => s.id === skillId);
    if (!node) return;
    if (state.unlockedSkills.includes(skillId)) return;
    if (node.requires && !state.unlockedSkills.includes(node.requires)) {
        showCustomAlert('PRASYARAT BELUM TERPENUHI', 'Buka kemampuan sebelumnya pada cabang ini terlebih dahulu.');
        return;
    }
    if (getAvailableSkillPoints() < node.spCost) {
        playSfx('hit');
        showCustomAlert('SP TIDAK CUKUP', `Naikkan Level Ikatan untuk mendapatkan lebih banyak Skill Point (SP).`);
        return;
    }

    state.unlockedSkills.push(skillId);

    // Terapkan bonus permanen sekali saat skill dibuka
    if (skillId === 'r_iron_will') {
        state.raka.maxHp += 30;
        state.raka.hp += 30;
        state.raka.def += 4;
    } else if (skillId === 's_tactical_eye') {
        state.sora.power += 10;
    }

    playSfx('victory');
    updateHomeUI();
    saveGame();
    renderProgressionModal();
    showCustomAlert(`SKILL TERBUKA: ${node.name.toUpperCase()}`, node.desc);
}

/* ==============================================================
   PROGRESSION MODAL (EQUIPMENT & SKILL TREE)
   ============================================================== */
function openProgressionModal(tab = null) {
    ensureProgressionState();
    if (tab) currentProgressionTab = tab;
    playSfx('click');
    renderProgressionModal();
    document.getElementById('modalProgression').classList.remove('hidden');
}

function switchProgressionTab(tab) {
    currentProgressionTab = tab;
    playSfx('click');
    renderProgressionModal();
}

function formatEquipBonusTags(bonus) {
    const tags = [];
    if (bonus.atk) tags.push(`+${bonus.atk} ATK`);
    if (bonus.def) tags.push(`+${bonus.def} DEF`);
    if (bonus.maxHp) tags.push(`+${bonus.maxHp} HP`);
    if (bonus.maxMp) tags.push(`+${bonus.maxMp} MP`);
    if (bonus.soraPower) tags.push(`+${bonus.soraPower} Sora PWR`);
    if (bonus.critChance) tags.push(`+${Math.round(bonus.critChance * 100)}% Crit`);
    return tags.length ? tags.join(' • ') : 'Perlengkapan Dasar';
}

function renderProgressionModal() {
    ensureProgressionState();
    const summaryEl = document.getElementById('progressionSummary');
    if (summaryEl) {
        summaryEl.textContent = `ATK: ${getEffectiveRakaAtk()} • DEF: ${getEffectiveRakaDef()} • Sora PWR: ${getEffectiveSoraPower()} • SP Tersedia: ${getAvailableSkillPoints()} (Perak: ${state.gold}P, Serpihan: ${state.materials || 0})`;
    }

    ['equipment', 'skills'].forEach(t => {
        const btn = document.getElementById(`progTab_${t}`);
        if (!btn) return;
        btn.className = t === currentProgressionTab
            ? 'manga-btn-invert px-3 py-1.5 font-mono font-bold text-xs uppercase'
            : 'manga-btn px-3 py-1.5 font-mono font-bold text-xs uppercase';
    });

    const bodyEl = document.getElementById('progressionModalBody');
    if (!bodyEl) return;

    if (currentProgressionTab === 'equipment') {
        let html = `<div class="space-y-4">`;
        EQUIPMENT_SLOTS.forEach(slot => {
            const items = Object.values(EQUIPMENT_DB).filter(e => e.slot === slot.id);
            html += `
                <div>
                    <div class="font-display font-bold text-xs uppercase border-b-2 border-paper-ink pb-1 mb-2 flex items-center gap-1.5">
                        <i class="fa-solid ${slot.icon}"></i> Slot ${slot.label}
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            `;
            items.forEach(eq => {
                const owned = state.equipment.owned.includes(eq.id);
                const equipped = state.equipment.equipped[slot.id] === eq.id;
                const canAfford = state.gold >= eq.costGold && (state.materials || 0) >= eq.costMat;
                let btnHtml = '';
                if (equipped) {
                    btnHtml = `<span class="block text-center py-1.5 bg-paper-ink text-paper-light font-mono font-bold text-[11px]">✓ TERPASANG</span>`;
                } else if (owned) {
                    btnHtml = `<button onclick="equipItem('${eq.id}')" class="manga-btn w-full py-1.5 font-mono font-bold text-[11px]">PASANG</button>`;
                } else {
                    btnHtml = `<button onclick="buyEquipment('${eq.id}')" ${canAfford ? '' : 'disabled'} class="manga-btn w-full py-1.5 font-mono font-bold text-[11px]">${canAfford ? `BELI (${eq.costGold}P / ${eq.costMat}S)` : `BUTUH ${eq.costGold}P / ${eq.costMat}S`}</button>`;
                }
                const rarityBadge = eq.rarity === 'Istimewa'
                    ? 'bg-paper-ink text-paper-light'
                    : (eq.rarity === 'Langka' ? 'border border-paper-ink bg-paper-warm' : 'border border-paper-tone2 text-paper-tone3');
                html += `
                    <div class="bg-paper-light border-2 border-paper-ink p-2.5 flex flex-col justify-between gap-2">
                        <div>
                            <div class="flex items-start justify-between gap-1">
                                <span class="font-mono font-extrabold text-xs leading-tight">${eq.name}</span>
                                <span class="text-[10px] font-mono px-1.5 py-0.5 shrink-0 ${rarityBadge}">${eq.rarity}</span>
                            </div>
                            <div class="font-mono text-[10px] font-bold mt-1">${formatEquipBonusTags(eq.bonus)}</div>
                            <p class="font-serif text-[11px] text-paper-tone3 mt-1 leading-snug">${eq.desc}</p>
                        </div>
                        ${btnHtml}
                    </div>
                `;
            });
            html += `</div></div>`;
        });
        html += `</div>`;
        bodyEl.innerHTML = html;
    } else {
        const spAvail = getAvailableSkillPoints();
        let html = `<div class="grid grid-cols-1 md:grid-cols-2 gap-4">`;
        ['raka', 'sora'].forEach(owner => {
            const title = owner === 'raka' ? 'Raka — Garda Depan' : 'Sora — Lentera Support';
            const nodes = SKILL_TREE_DB.filter(s => s.owner === owner);
            html += `
                <div class="bg-paper-warm border-2 border-paper-ink p-3 space-y-2.5">
                    <div class="flex items-center justify-between border-b-2 border-paper-ink pb-1.5">
                        <span class="font-display font-bold text-xs uppercase">${title}</span>
                        <span class="font-mono text-[10px] font-bold bg-paper-ink text-paper-light px-1.5 py-0.5">SP: ${spAvail}</span>
                    </div>
            `;
            nodes.forEach(node => {
                const unlocked = state.unlockedSkills.includes(node.id);
                const reqOk = !node.requires || state.unlockedSkills.includes(node.requires);
                const canBuy = !unlocked && reqOk && spAvail >= node.spCost;
                const reqLabel = node.requires
                    ? SKILL_TREE_DB.find(s => s.id === node.requires)?.name
                    : null;

                let btn = '';
                if (unlocked) {
                    btn = `<span class="px-2 py-1 bg-paper-ink text-paper-light font-mono font-bold text-[10px] shrink-0">✓ AKTIF</span>`;
                } else if (!reqOk) {
                    btn = `<span class="px-2 py-1 border border-paper-tone2 text-paper-tone3 font-mono text-[10px] shrink-0">KUNCI</span>`;
                } else {
                    btn = `<button onclick="unlockSkillNode('${node.id}')" ${canBuy ? '' : 'disabled'} class="manga-btn px-2.5 py-1 font-mono font-bold text-[10px] shrink-0">BUKA (${node.spCost} SP)</button>`;
                }

                html += `
                    <div class="bg-paper-light border-2 border-paper-ink p-2.5 flex items-start justify-between gap-2">
                        <div class="min-w-0">
                            <div class="font-mono font-extrabold text-xs">${node.name} <span class="text-[10px] font-normal opacity-75">[${node.branch}]</span></div>
                            <p class="font-serif text-[11px] text-paper-tone3 mt-0.5 leading-snug">${node.desc}</p>
                            ${reqLabel && !unlocked ? `<div class="font-mono text-[10px] opacity-75 mt-0.5">Syarat: ${reqLabel}</div>` : ''}
                        </div>
                        ${btn}
                    </div>
                `;
            });
            html += `</div>`;
        });
        html += `</div>`;
        bodyEl.innerHTML = html;
    }
}
