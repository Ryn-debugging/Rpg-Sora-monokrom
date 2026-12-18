/* ==============================================================
   CALENDAR, SEASONAL EVENTS & RELATIONSHIP OVERVIEW (FASE 5)
   ============================================================== */
function ensureCalendarState() {
    if (!Array.isArray(state.calendarEventsSeen)) {
        state.calendarEventsSeen = [];
    }
}

function getSeasonInfo(day = state.day) {
    const safeDay = Math.max(1, Number(day) || 1);
    const totalCycle = SEASONS_DB.length * SEASON_LENGTH; // 80 hari
    const cycleDay = ((safeDay - 1) % totalCycle) + 1;
    const seasonIndex = Math.floor((cycleDay - 1) / SEASON_LENGTH);
    const dayInSeason = ((cycleDay - 1) % SEASON_LENGTH) + 1;
    const season = SEASONS_DB[seasonIndex] || SEASONS_DB[0];
    return { season, seasonIndex, dayInSeason, cycleDay, seasonLength: SEASON_LENGTH };
}

function getUpcomingCalendarEvents(day = state.day, limit = 5) {
    return CALENDAR_EVENTS_DB
        .filter(ev => ev.day >= day)
        .sort((a, b) => a.day - b.day)
        .slice(0, limit);
}

function checkCalendarEventOnNewDay(newDay) {
    ensureCalendarState();
    const ev = CALENDAR_EVENTS_DB.find(item => item.day === newDay);
    if (!ev || state.calendarEventsSeen.includes(ev.id)) return null;

    state.calendarEventsSeen.push(ev.id);
    const r = ev.reward || {};
    const rewardNotes = [];

    if (r.gold > 0) {
        state.gold += r.gold;
        if (typeof recordEconomyTx === 'function') recordEconomyTx(`Event: ${ev.title}`, r.gold);
        rewardNotes.push(`+${r.gold} Perak`);
    }
    if (r.mat > 0) {
        state.materials = (state.materials || 0) + r.mat;
        rewardNotes.push(`+${r.mat} Serpihan`);
    }
    if (r.itemId && typeof ITEMS_DB !== 'undefined' && ITEMS_DB[r.itemId]) {
        state.inventory[r.itemId] = (state.inventory[r.itemId] || 0) + 1;
        rewardNotes.push(`+1 ${ITEMS_DB[r.itemId].name}`);
    }
    if (r.morale > 0) {
        state.raka.morale = Math.min(120, state.raka.morale + r.morale);
        rewardNotes.push(`+${r.morale}% Morale`);
    }
    if (r.healFull) {
        state.raka.hp = state.raka.maxHp;
        state.raka.mp = state.raka.maxMp;
        rewardNotes.push('HP & MP Penuh');
    }
    if (r.clearTrauma && state.trauma) {
        state.trauma = null;
        rewardNotes.push('Beban Pikiran Pulih');
    }
    if (r.rp > 0 && typeof addGuildRp === 'function') {
        addGuildRp(r.rp);
        rewardNotes.push(`+${r.rp} RP Guild`);
    }
    if (ev.npcId && r.npcRel > 0 && state.npcRelations) {
        state.npcRelations[ev.npcId] = Math.min(100, (state.npcRelations[ev.npcId] || 0) + r.npcRel);
        const npcName = (typeof NPCS_DB !== 'undefined' && NPCS_DB[ev.npcId]) ? NPCS_DB[ev.npcId].name : ev.npcId;
        rewardNotes.push(`+${r.npcRel} Hubungan ${npcName}`);
    }
    if (r.bondExp > 0) {
        addBondExp(r.bondExp);
        rewardNotes.push(`+${r.bondExp} EXP Ikatan`);
    }

    return `EVENT ${ev.kind.toUpperCase()}: ${ev.title}\n${ev.desc}\nHadiah: ${rewardNotes.join(' • ')}`;
}

function openCalendarModal() {
    ensureCalendarState();
    playSfx('click');
    renderCalendarModal();
    document.getElementById('modalCalendar').classList.remove('hidden');
}

function renderCalendarModal() {
    ensureCalendarState();
    const sInfo = getSeasonInfo(state.day);
    const headerEl = document.getElementById('calendarSeasonSummary');
    if (headerEl) {
        headerEl.innerHTML = `<i class="fa-solid ${sInfo.season.icon} mr-1"></i>${sInfo.season.name.toUpperCase()} • Hari ${sInfo.dayInSeason}/${sInfo.seasonLength} (Siklus ${sInfo.cycleDay}/80) — <span class="font-serif italic font-normal">${sInfo.season.flavor}</span>`;
    }

    const upcomingEl = document.getElementById('calendarUpcomingList');
    if (upcomingEl) {
        const list = getUpcomingCalendarEvents(state.day, 6);
        if (list.length === 0) {
            upcomingEl.innerHTML = `<p class="font-serif text-xs italic text-paper-tone3">Seluruh event musiman utama telah terlewati. Perjalanan tetap berlanjut bersama Sora!</p>`;
        } else {
            upcomingEl.innerHTML = list.map(ev => {
                const daysAway = ev.day - state.day;
                const tag = daysAway === 0 ? 'HARI INI' : `${daysAway} hari lagi`;
                return `
                    <div class="bg-paper-light border-2 border-paper-ink p-2.5 flex items-start justify-between gap-2">
                        <div class="min-w-0">
                            <div class="font-mono font-extrabold text-xs">
                                Hari ${ev.day} • ${ev.title} <span class="text-[10px] border border-paper-ink px-1 ml-1">${ev.kind}</span>
                            </div>
                            <p class="font-serif text-[11px] text-paper-tone3 mt-0.5 leading-snug">${ev.desc}</p>
                        </div>
                        <span class="font-mono text-[10px] font-bold bg-paper-ink text-paper-light px-1.5 py-0.5 whitespace-nowrap shrink-0">${tag}</span>
                    </div>
                `;
            }).join('');
        }
    }

    const relEl = document.getElementById('calendarRelationsList');
    if (relEl && typeof NPCS_DB !== 'undefined') {
        const soraRow = `
            <div class="bg-paper-warm border-2 border-paper-ink p-2 flex items-center justify-between text-xs font-mono">
                <span><i class="fa-solid fa-heart mr-1"></i><strong>Sora</strong> (Adik)</span>
                <span class="font-extrabold">Ikatan Lv.${state.bondLv}</span>
            </div>
        `;
        const npcRows = Object.values(NPCS_DB).map(npc => {
            const score = (state.npcRelations && state.npcRelations[npc.id]) || 0;
            const tier = typeof getNpcRelationTier === 'function' ? getNpcRelationTier(score).label : '';
            return `
                <div class="bg-paper-light border border-paper-ink p-2 flex items-center justify-between text-xs font-mono">
                    <span><i class="fa-solid ${npc.icon} mr-1"></i><strong>${npc.name}</strong> <span class="opacity-70">(${tier})</span></span>
                    <span class="font-bold">${score}/100</span>
                </div>
            `;
        }).join('');
        relEl.innerHTML = soraRow + npcRows;
    }
}
