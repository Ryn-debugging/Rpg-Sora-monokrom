/* ==============================================================
   WORLD MAP, TOWN LOCATIONS, NPC & GUILD QUEST SYSTEM (FASE 1)
   ============================================================== */
let currentTownLocationId = null;
let currentQuestTab = 'daily';

function ensureGuildState() {
    if (!state.guild || typeof state.guild !== 'object') {
        state.guild = { rp: 0, weeklyCycleDay: state.day || 1 };
    }
    if (!state.npcRelations || typeof state.npcRelations !== 'object') {
        state.npcRelations = { kira: 0, bima: 0, daru: 0, lina: 0, mira: 0 };
    }
    if (!Array.isArray(state.npcTalkedToday)) state.npcTalkedToday = [];
    if (!state.quests || typeof state.quests !== 'object') {
        state.quests = { active: [], progress: {}, claimed: [] };
    }
    if (!Array.isArray(state.quests.active)) state.quests.active = [];
    if (!state.quests.progress || typeof state.quests.progress !== 'object') state.quests.progress = {};
    if (!Array.isArray(state.quests.claimed)) state.quests.claimed = [];
}

function getCurrentGuildRankInfo() {
    ensureGuildState();
    const rp = state.guild.rp || 0;
    let currentIdx = 0;
    for (let i = 0; i < GUILD_RANKS.length; i++) {
        if (rp >= GUILD_RANKS[i].minRp) currentIdx = i;
    }
    const current = GUILD_RANKS[currentIdx];
    const next = GUILD_RANKS[currentIdx + 1] || null;
    return { current, next, rp, index: currentIdx };
}

function getDailyGoldBonusByRank() {
    const bonuses = [0, 5, 10, 15, 25, 35, 50];
    const { index } = getCurrentGuildRankInfo();
    return bonuses[index] || 0;
}

function addGuildRp(amount) {
    ensureGuildState();
    const before = getCurrentGuildRankInfo().current.rank;
    state.guild.rp += amount;
    const afterInfo = getCurrentGuildRankInfo();
    updateGuildHeaderBadge();
    if (afterInfo.current.rank !== before) {
        playSfx('victory');
        showCustomAlert(
            `RANK GUILD NAIK KE ${afterInfo.current.rank}!`,
            `Selamat! Reputasi Raka & Sora di Guild Hall meningkat menjadi Rank ${afterInfo.current.rank} (${afterInfo.current.name}).\n${afterInfo.current.bonusText}`
        );
    }
}

function updateGuildHeaderBadge() {
    const badge = document.getElementById('uiGuildRankBadge');
    if (!badge) return;
    const { current } = getCurrentGuildRankInfo();
    badge.textContent = `RANK ${current.rank}`;
}

function getNpcRelationTier(score) {
    if (score >= 70) return { label: 'Sangat Akrab', key: 'high' };
    if (score >= 30) return { label: 'Akrab', key: 'mid' };
    return { label: 'Kenalan', key: 'low' };
}

function getNpcGreeting(npc) {
    if (state.weather === 'rain' && npc.greetings.rain) return npc.greetings.rain;
    const score = (state.npcRelations && state.npcRelations[npc.id]) || 0;
    const tier = getNpcRelationTier(score);
    return npc.greetings[tier.key] || npc.greetings.low;
}

/* ==============================================================
   QUEST TRACKING & DAILY / WEEKLY REFRESH
   ============================================================== */
function recordQuestProgress(eventType, filterVal = null, amount = 1) {
    ensureGuildState();
    let changed = false;
    state.quests.active.forEach(qid => {
        if (state.quests.claimed.includes(qid)) return;
        const q = QUESTS_DB.find(item => item.id === qid);
        if (!q || q.event !== eventType) return;
        if (q.targetFilter !== undefined && q.targetFilter !== filterVal) return;

        const prev = state.quests.progress[qid] || 0;
        const next = Math.min(q.target, prev + amount);
        if (next !== prev) {
            state.quests.progress[qid] = next;
            changed = true;
        }
    });
    if (changed) {
        updateGuildHeaderBadge();
        saveGame();
    }
}

function refreshQuestsOnNewDay(newDay) {
    ensureGuildState();
    state.npcTalkedToday = [];

    // Reset quest harian yang sudah diklaim agar bisa diambil lagi hari baru
    const dailyIds = new Set(QUESTS_DB.filter(q => q.category === 'daily').map(q => q.id));
    state.quests.claimed = state.quests.claimed.filter(id => !dailyIds.has(id));
    state.quests.active = state.quests.active.filter(id => !dailyIds.has(id));
    dailyIds.forEach(id => { delete state.quests.progress[id]; });

    // Setiap 7 hari, reset quest mingguan
    if (newDay - (state.guild.weeklyCycleDay || 1) >= 7) {
        state.guild.weeklyCycleDay = newDay;
        const weeklyIds = new Set(QUESTS_DB.filter(q => q.category === 'weekly').map(q => q.id));
        state.quests.claimed = state.quests.claimed.filter(id => !weeklyIds.has(id));
        state.quests.active = state.quests.active.filter(id => !weeklyIds.has(id));
        weeklyIds.forEach(id => { delete state.quests.progress[id]; });
    }
}

function acceptQuest(questId) {
    ensureGuildState();
    const q = QUESTS_DB.find(item => item.id === questId);
    if (!q) return;
    if (state.quests.claimed.includes(questId) || state.quests.active.includes(questId)) return;

    playSfx('click');
    state.quests.active.push(questId);
    state.quests.progress[questId] = state.quests.progress[questId] || 0;

    // Jika pemain sudah pernah menyelesaikan stage cerita sebelumnya, langsung penuhi target
    if (q.event === 'clear_stage' && state.stagesCleared && state.stagesCleared[q.targetFilter]) {
        state.quests.progress[questId] = q.target;
    }
    if (q.id === 's_first_visit' && currentTownLocationId === 'guild') {
        state.quests.progress[questId] = q.target;
    }
    if (q.id === 's_bond_2' && state.bondLv >= 2) {
        state.quests.progress[questId] = q.target;
    }

    saveGame();
    renderGuildBoard();
}

function abandonQuest(questId) {
    ensureGuildState();
    playSfx('click');
    state.quests.active = state.quests.active.filter(id => id !== questId);
    delete state.quests.progress[questId];
    saveGame();
    renderGuildBoard();
}

function claimQuest(questId) {
    ensureGuildState();
    const q = QUESTS_DB.find(item => item.id === questId);
    if (!q) return;
    if (state.quests.claimed.includes(questId)) return;
    const prog = state.quests.progress[questId] || 0;
    if (prog < q.target) return;

    const bonusGold = q.category === 'daily' ? getDailyGoldBonusByRank() : 0;
    const totalGold = q.rewardGold + bonusGold;
    state.gold += totalGold;
    if (typeof recordEconomyTx === 'function') recordEconomyTx(`Quest: ${q.title}`, totalGold);
    if (q.rewardMat > 0) state.materials = (state.materials || 0) + q.rewardMat;

    state.quests.active = state.quests.active.filter(id => id !== questId);
    state.quests.claimed.push(questId);

    playSfx('victory');
    addGuildRp(q.rewardRp);
    updateHomeUI();
    renderGuildBoard();
    saveGame();

    const bonusNote = bonusGold > 0 ? ` (termasuk +${bonusGold} bonus Rank)` : '';
    const matNote = q.rewardMat > 0 ? `\n+${q.rewardMat} Serpihan Kabut` : '';
    showCustomAlert(
        `MISI SELESAI: ${q.title.toUpperCase()}`,
        `Hadiah diterima:\n+${totalGold} Perak${bonusNote}${matNote}\n+${q.rewardRp} Poin Reputasi Guild`
    );
}

/* ==============================================================
   WORLD MAP & LOCATION MODALS
   ============================================================== */
function openWorldMapModal() {
    ensureGuildState();
    playSfx('click');
    renderWorldMap();
    document.getElementById('modalWorldMap').classList.remove('hidden');
}

function renderWorldMap() {
    const rankInfo = getCurrentGuildRankInfo();
    const summaryEl = document.getElementById('worldMapGuildSummary');
    if (summaryEl) {
        const activeCount = state.quests.active.length;
        const readyCount = state.quests.active.filter(id => {
            const q = QUESTS_DB.find(item => item.id === id);
            return q && (state.quests.progress[id] || 0) >= q.target;
        }).length;
        summaryEl.textContent = `RANK ${rankInfo.current.rank} (${rankInfo.current.name}) • ${rankInfo.rp} RP • Misi Aktif: ${activeCount}${readyCount > 0 ? ` (${readyCount} Siap Klaim!)` : ''}`;
    }

    const grid = document.getElementById('worldMapGrid');
    if (!grid) return;
    grid.innerHTML = '';

    TOWN_LOCATIONS.forEach(loc => {
        const npc = NPCS_DB[loc.npcId];
        const rel = state.npcRelations[loc.npcId] || 0;
        const tier = getNpcRelationTier(rel);
        grid.innerHTML += `
            <button onclick="visitLocation('${loc.id}')" class="manga-btn text-left p-3.5 flex flex-col justify-between gap-2">
                <div>
                    <div class="flex items-center justify-between gap-2 mb-1">
                        <span class="font-display font-bold text-xs uppercase flex items-center gap-1.5 whitespace-nowrap">
                            <i class="fa-solid ${loc.icon}"></i> ${loc.shortName}
                        </span>
                        <span class="text-[10px] font-mono border border-current px-1.5 py-0.5 whitespace-nowrap shrink-0">${loc.tag}</span>
                    </div>
                    <p class="font-serif text-xs opacity-85 leading-snug">${loc.desc}</p>
                </div>
                <div class="flex items-center justify-between pt-2 border-t border-current/25 text-[11px] font-mono">
                    <span><i class="fa-solid ${npc.icon} mr-1"></i>${npc.name} (${tier.label})</span>
                    <span class="font-bold">KUNJUNGI →</span>
                </div>
            </button>
        `;
    });
}

function visitLocation(locId) {
    ensureGuildState();
    const loc = TOWN_LOCATIONS.find(l => l.id === locId);
    if (!loc) return;
    currentTownLocationId = locId;
    playSfx('click');
    recordQuestProgress('visit_location', locId, 1);

    closeModal('modalWorldMap');
    renderLocationModal(loc);
    document.getElementById('modalLocation').classList.remove('hidden');
}

function backToWorldMap() {
    closeModal('modalLocation');
    openWorldMapModal();
}

function renderLocationModal(loc) {
    const npc = NPCS_DB[loc.npcId];
    const rel = state.npcRelations[npc.id] || 0;
    const tier = getNpcRelationTier(rel);
    const talkedToday = state.npcTalkedToday.includes(npc.id);

    document.getElementById('locationTag').textContent = loc.tag;
    document.getElementById('locationTitle').textContent = loc.name;
    document.getElementById('locationNpcName').textContent = `${npc.name} — ${npc.role}`;
    document.getElementById('locationNpcRel').textContent = `Hubungan: ${rel}/100 (${tier.label})`;
    document.getElementById('locationNpcDialogue').textContent = getNpcGreeting(npc);
    const portraitEl = document.getElementById('locationNpcPortrait');
    if (portraitEl && typeof getNpcPortraitSvg === 'function') {
        portraitEl.innerHTML = getNpcPortraitSvg(npc.id);
    }

    const relBar = document.getElementById('locationNpcRelBar');
    if (relBar) relBar.style.width = `${Math.min(100, rel)}%`;

    const actionsBox = document.getElementById('locationActions');
    let html = `
        <button onclick="talkToNpc('${npc.id}')" class="manga-btn w-full p-2.5 text-left flex items-center justify-between gap-2">
            <span class="font-mono font-bold text-xs"><i class="fa-regular fa-comment-dots mr-1.5"></i>Ngobrol dengan ${npc.name}</span>
            <span class="text-[10px] font-mono border border-current px-1.5 py-0.5">${talkedToday ? 'SUDAH HARI INI' : '+12 HUBUNGAN'}</span>
        </button>
    `;

    if (loc.id === 'guild') {
        const readyCount = state.quests.active.filter(id => {
            const q = QUESTS_DB.find(item => item.id === id);
            return q && (state.quests.progress[id] || 0) >= q.target;
        }).length;
        html += `
            <button onclick="openGuildBoardModal()" class="manga-btn-invert w-full p-3 text-left flex items-center justify-between gap-2">
                <span class="font-display font-bold text-xs uppercase tracking-wide"><i class="fa-solid fa-scroll mr-1.5"></i>Buka Papan Misi Guild</span>
                <span class="text-[10px] font-mono border border-paper-light px-1.5 py-0.5">${readyCount > 0 ? `${readyCount} SIAP KLAIM` : 'LIHAT QUEST'}</span>
            </button>
        `;
    } else if (loc.id === 'market') {
        const note = typeof getMarketPriceNote === 'function' ? getMarketPriceNote() : '';
        html += `<div class="text-[11px] font-mono bg-paper-light border border-paper-ink px-2.5 py-1.5 flex flex-wrap justify-between gap-2"><span>${note}</span><button onclick="openEconomyModal('jobs')" class="underline font-bold">Kerja Sambilan / Kas</button></div>`;
        html += `<div class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">`;
        MARKET_STOCK.forEach(item => {
            const dynCost = typeof getDynamicMarketPrice === 'function' ? getDynamicMarketPrice(item) : item.cost;
            const stockLeft = typeof getMarketStockLeft === 'function' ? getMarketStockLeft(item.id) : (item.baseStock || 3);
            const canBuy = state.gold >= dynCost && stockLeft > 0;
            const btnText = stockLeft <= 0 ? 'STOK HABIS' : (state.gold >= dynCost ? 'BELI SEKARANG' : 'PERAK KURANG');
            html += `
                <div class="bg-paper-warm border-2 border-paper-ink p-2.5 flex flex-col justify-between gap-2">
                    <div>
                        <div class="flex items-center justify-between gap-1 font-mono font-bold text-xs">
                            <span><i class="fa-solid ${item.icon} mr-1"></i>${item.name}</span>
                            <span class="bg-paper-ink text-paper-light px-1.5 py-0.5 text-[10px] shrink-0">${dynCost}P</span>
                        </div>
                        <p class="font-serif text-[11px] text-paper-tone3 mt-1 leading-snug">${item.desc}</p>
                        <div class="font-mono text-[10px] font-bold mt-1">Stok hari ini: ${stockLeft}/${item.baseStock || 3}</div>
                    </div>
                    <button onclick="buyMarketItem('${item.id}')" ${canBuy ? '' : 'disabled'} class="manga-btn w-full py-1.5 font-mono font-bold text-[11px]">
                        ${btnText}
                    </button>
                </div>
            `;
        });
        html += `</div>`;
    } else if (loc.id === 'blacksmith') {
        html += `
            <button onclick="closeModal('modalLocation'); openUpgradeModal();" class="manga-btn-invert w-full p-3 text-left flex items-center justify-between gap-2">
                <span class="font-display font-bold text-xs uppercase tracking-wide"><i class="fa-solid fa-hammer mr-1.5"></i>Buka Meja Tempa &amp; Grimoire</span>
                <span class="text-[10px] font-mono border border-paper-light px-1.5 py-0.5">UPGRADE</span>
            </button>
        `;
    } else if (loc.id === 'clinic') {
        const needHp = state.raka.hp < state.raka.maxHp;
        html += `
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <button onclick="useClinicService('heal')" ${state.gold >= 25 && needHp ? '' : 'disabled'} class="manga-btn p-2.5 text-left flex flex-col gap-1">
                    <div class="flex justify-between font-mono font-bold text-xs">
                        <span><i class="fa-solid fa-heart-pulse mr-1"></i>Rawat Luka</span>
                        <span class="border border-current px-1 text-[10px]">25P</span>
                    </div>
                    <span class="font-serif text-[11px] opacity-85">${needHp ? 'Pulihkan HP Raka hingga penuh (100%).' : 'HP Raka sudah penuh.'}</span>
                </button>
                <button onclick="useClinicService('therapy')" ${state.gold >= 30 && state.trauma ? '' : 'disabled'} class="manga-btn p-2.5 text-left flex flex-col gap-1">
                    <div class="flex justify-between font-mono font-bold text-xs">
                        <span><i class="fa-solid fa-spa mr-1"></i>Terapi Batin</span>
                        <span class="border border-current px-1 text-[10px]">30P</span>
                    </div>
                    <span class="font-serif text-[11px] opacity-85">${state.trauma ? 'Hapus Beban Pikiran & +15% Morale.' : 'Kondisi batin sedang tenang.'}</span>
                </button>
            </div>
        `;
    } else if (loc.id === 'library') {
        const studied = state.libraryStudiedDay === state.day;
        html += `
            <button onclick="studyAtLibrary()" ${studied ? 'disabled' : ''} class="manga-btn-invert w-full p-3 text-left flex items-center justify-between gap-2">
                <span class="font-display font-bold text-xs uppercase tracking-wide"><i class="fa-solid fa-book-open mr-1.5"></i>Baca Arsip Taktik Monster</span>
                <span class="text-[10px] font-mono border border-paper-light px-1.5 py-0.5">${studied ? 'SUDAH HARI INI' : '+18 EXP & +10 MP'}</span>
            </button>
        `;
    }

    actionsBox.innerHTML = html;
}

function talkToNpc(npcId) {
    ensureGuildState();
    const npc = NPCS_DB[npcId];
    if (!npc) return;
    playSfx('pat');

    const alreadyTalked = state.npcTalkedToday.includes(npcId);
    if (!alreadyTalked) {
        state.npcTalkedToday.push(npcId);
        state.npcRelations[npcId] = Math.min(100, (state.npcRelations[npcId] || 0) + 12);
        recordQuestProgress('talk_npc', null, 1);
        saveGame();
    }

    const loc = TOWN_LOCATIONS.find(l => l.npcId === npcId);
    if (loc) renderLocationModal(loc);
    if (!alreadyTalked) {
        document.getElementById('locationNpcDialogue').textContent =
            `${getNpcGreeting(npc)}\n(+12 Hubungan dengan ${npc.name})`;
    }
}

function buyMarketItem(stockId) {
    const stock = MARKET_STOCK.find(s => s.id === stockId);
    if (!stock) return;
    const dynCost = typeof getDynamicMarketPrice === 'function' ? getDynamicMarketPrice(stock) : stock.cost;
    const stockLeft = typeof getMarketStockLeft === 'function' ? getMarketStockLeft(stockId) : 1;
    if (stockLeft <= 0 || state.gold < dynCost) return;

    playSfx('victory');
    state.gold -= dynCost;
    if (typeof decrementMarketStock === 'function') decrementMarketStock(stockId);
    if (typeof recordEconomyTx === 'function') recordEconomyTx(`Beli: ${stock.name}`, -dynCost);

    if (stock.kind === 'material') {
        state.materials = (state.materials || 0) + stock.amount;
    } else if (stock.kind === 'item') {
        state.inventory[stock.itemId] = (state.inventory[stock.itemId] || 0) + stock.amount;
    }
    updateHomeUI();
    saveGame();
    const loc = TOWN_LOCATIONS.find(l => l.id === 'market');
    if (loc) renderLocationModal(loc);
}

function useClinicService(service) {
    if (service === 'heal' && state.gold >= 25 && state.raka.hp < state.raka.maxHp) {
        playSfx('heal');
        state.gold -= 25;
        if (typeof recordEconomyTx === 'function') recordEconomyTx('Klinik: Rawat Luka', -25);
        state.raka.hp = state.raka.maxHp;
        updateHomeUI();
        saveGame();
        const loc = TOWN_LOCATIONS.find(l => l.id === 'clinic');
        if (loc) renderLocationModal(loc);
    } else if (service === 'therapy' && state.gold >= 30 && state.trauma) {
        playSfx('heal');
        state.gold -= 30;
        if (typeof recordEconomyTx === 'function') recordEconomyTx('Klinik: Terapi Batin', -30);
        state.trauma = null;
        state.raka.morale = Math.min(120, state.raka.morale + 15);
        updateHomeUI();
        saveGame();
        const loc = TOWN_LOCATIONS.find(l => l.id === 'clinic');
        if (loc) renderLocationModal(loc);
    }
}

function studyAtLibrary() {
    if (state.libraryStudiedDay === state.day) return;
    playSfx('click');
    state.libraryStudiedDay = state.day;
    state.raka.mp = Math.min(state.raka.maxMp, state.raka.mp + 10);
    state.raka.morale = Math.min(120, state.raka.morale + 10);
    recordQuestProgress('study_library', null, 1);
    addBondExp(18);
    advanceTime();
    const loc = TOWN_LOCATIONS.find(l => l.id === 'library');
    if (loc) renderLocationModal(loc);
    document.getElementById('locationNpcDialogue').textContent =
        '"Semoga catatan taktik ini berguna untuk ekspedisimu berikutnya bersama Sora!" (+18 EXP Ikatan, +10 MP, +10% Morale)';
}

/* ==============================================================
   GUILD QUEST BOARD MODAL
   ============================================================== */
function openGuildBoardModal(tab = null) {
    ensureGuildState();
    if (tab) currentQuestTab = tab;
    playSfx('click');
    renderGuildBoard();
    document.getElementById('modalGuildBoard').classList.remove('hidden');
}

function switchGuildQuestTab(tab) {
    currentQuestTab = tab;
    playSfx('click');
    renderGuildBoard();
}

function renderGuildBoard() {
    ensureGuildState();
    const { current, next, rp } = getCurrentGuildRankInfo();

    const rankEl = document.getElementById('guildBoardRankLabel');
    if (rankEl) rankEl.textContent = `RANK ${current.rank} — ${current.name.toUpperCase()}`;

    const rpEl = document.getElementById('guildBoardRpLabel');
    const barEl = document.getElementById('guildBoardRpBar');
    if (next) {
        const span = Math.max(1, next.minRp - current.minRp);
        const pct = Math.min(100, Math.max(0, ((rp - current.minRp) / span) * 100));
        if (rpEl) rpEl.textContent = `${rp} / ${next.minRp} RP (Menuju Rank ${next.rank})`;
        if (barEl) barEl.style.width = `${pct}%`;
    } else {
        if (rpEl) rpEl.textContent = `${rp} RP (RANK MAKSIMUM)`;
        if (barEl) barEl.style.width = '100%';
    }

    ['daily', 'weekly', 'story'].forEach(tab => {
        const btn = document.getElementById(`guildTab_${tab}`);
        if (!btn) return;
        btn.className = tab === currentQuestTab
            ? 'manga-btn-invert px-3 py-1.5 font-mono font-bold text-xs uppercase'
            : 'manga-btn px-3 py-1.5 font-mono font-bold text-xs uppercase';
    });

    const listEl = document.getElementById('guildQuestList');
    if (!listEl) return;
    listEl.innerHTML = '';

    const filtered = QUESTS_DB.filter(q => q.category === currentQuestTab);
    filtered.forEach(q => {
        const isClaimed = state.quests.claimed.includes(q.id);
        const isActive = state.quests.active.includes(q.id);
        const prog = state.quests.progress[q.id] || 0;
        const isDone = isActive && prog >= q.target;

        let actionHtml = '';
        if (isClaimed) {
            actionHtml = `<span class="px-2.5 py-1 bg-paper-warm border border-paper-tone2 text-paper-tone3 font-mono font-bold text-[11px]">✓ SELESAI</span>`;
        } else if (isDone) {
            actionHtml = `<button onclick="claimQuest('${q.id}')" class="manga-btn-invert px-3 py-1.5 font-mono font-bold text-[11px]">KLAIM HADIAH</button>`;
        } else if (isActive) {
            actionHtml = `
                <div class="flex items-center gap-1.5">
                    <span class="px-2 py-1 border border-paper-ink bg-paper-warm font-mono font-bold text-[11px]">${prog}/${q.target}</span>
                    <button onclick="abandonQuest('${q.id}')" class="manga-btn px-2 py-1 font-mono text-[10px]" title="Batalkan Quest">BATAL</button>
                </div>
            `;
        } else {
            actionHtml = `<button onclick="acceptQuest('${q.id}')" class="manga-btn px-3 py-1.5 font-mono font-bold text-[11px]">AMBIL MISI</button>`;
        }

        const matReward = q.rewardMat > 0 ? ` • +${q.rewardMat} Serpihan` : '';
        listEl.innerHTML += `
            <div class="bg-paper-light border-2 border-paper-ink p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div class="min-w-0">
                    <div class="font-display font-bold text-xs sm:text-sm uppercase">${q.title}</div>
                    <p class="font-serif text-xs text-paper-tone3 mt-0.5">${q.desc}</p>
                    <div class="font-mono text-[11px] font-bold mt-1">
                        Hadiah: +${q.rewardGold} Perak${matReward} • +${q.rewardRp} RP
                    </div>
                </div>
                <div class="shrink-0">${actionHtml}</div>
            </div>
        `;
    });
}
