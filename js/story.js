/* ==============================================================
   MAIN STORY, SIDE STORIES & BRANCHING ENDINGS SYSTEM (FASE 6)
   ============================================================== */
let currentStoryTab = 'chapters';

function ensureStoryState() {
    if (!state.story || typeof state.story !== 'object') {
        state.story = { flags: {}, completedChapters: [], npcStoriesSeen: [], unlockedEndings: [] };
    }
    if (!state.story.flags || typeof state.story.flags !== 'object') state.story.flags = {};
    if (!Array.isArray(state.story.completedChapters)) state.story.completedChapters = [];
    if (!Array.isArray(state.story.npcStoriesSeen)) state.story.npcStoriesSeen = [];
    if (!Array.isArray(state.story.unlockedEndings)) state.story.unlockedEndings = [];
}

function isStoryChapterUnlocked(chapterId) {
    ensureStoryState();
    const cleared = Array.isArray(state.stagesCleared) ? state.stagesCleared : [];
    if (chapterId === 'ch_1') return true;
    if (chapterId === 'ch_2') return Boolean(cleared[0]) || (state.talkEpisodeIndex || 0) >= 1;
    if (chapterId === 'ch_3') return Boolean(cleared[1]) || (state.bondLv || 1) >= 3;
    if (chapterId === 'ch_4') return Boolean(state.worldRestored) || Boolean(cleared[2]);
    return false;
}

function selectChapterChoice(chapterId, choiceIdx) {
    ensureStoryState();
    const chapter = STORY_CHAPTERS_DB.find(c => c.id === chapterId);
    if (!chapter || !isStoryChapterUnlocked(chapterId)) return;
    if (state.story.completedChapters.includes(chapterId)) return;
    const choice = chapter.choices[choiceIdx];
    if (!choice) return;

    state.story.flags[choice.flagKey] = true;
    state.story.completedChapters.push(chapterId);

    const r = choice.reward || {};
    const notes = [];
    if (r.gold > 0) {
        state.gold += r.gold;
        if (typeof recordEconomyTx === 'function') recordEconomyTx(`Cerita: ${chapter.title}`, r.gold);
        notes.push(`+${r.gold} Perak`);
    }
    if (r.mat > 0) {
        state.materials = (state.materials || 0) + r.mat;
        notes.push(`+${r.mat} Serpihan`);
    }
    if (r.morale > 0) {
        state.raka.morale = Math.min(120, state.raka.morale + r.morale);
        notes.push(`+${r.morale}% Morale`);
    }
    if (r.rp > 0 && typeof addGuildRp === 'function') {
        addGuildRp(r.rp);
        notes.push(`+${r.rp} RP Guild`);
    }
    if (r.bondExp > 0) {
        addBondExp(r.bondExp);
        notes.push(`+${r.bondExp} EXP Ikatan`);
    }

    if (chapterId === 'ch_4') {
        recordEndingUnlock();
    }

    playSfx('victory');
    updateHomeUI();
    saveGame();
    renderStoryModal();

    showCustomAlert(
        `${chapter.title.toUpperCase()}`,
        `${choice.reply}\n\nKeputusan tersimpan! (${notes.join(' • ')})`
    );
}

function triggerNpcSideStory(storyId) {
    ensureStoryState();
    const ss = NPC_SIDE_STORIES_DB.find(s => s.id === storyId);
    if (!ss || state.story.npcStoriesSeen.includes(storyId)) return;
    const rel = (state.npcRelations && state.npcRelations[ss.npcId]) || 0;
    if (rel < ss.reqRel) {
        showCustomAlert('HUBUNGAN BELUM CUKUP', `Capai hubungan minimal ${ss.reqRel}/100 terlebih dahulu untuk membuka kisah ini.`);
        return;
    }

    state.story.npcStoriesSeen.push(storyId);
    const r = ss.reward || {};
    const notes = [];
    if (r.gold > 0) {
        state.gold += r.gold;
        if (typeof recordEconomyTx === 'function') recordEconomyTx(`Kisah NPC: ${ss.title}`, r.gold);
        notes.push(`+${r.gold} Perak`);
    }
    if (r.mat > 0) {
        state.materials = (state.materials || 0) + r.mat;
        notes.push(`+${r.mat} Serpihan`);
    }
    if (r.atk > 0) {
        state.raka.atk += r.atk;
        notes.push(`+${r.atk} ATK Permanen`);
    }
    if (r.maxMp > 0) {
        state.raka.maxMp += r.maxMp;
        state.raka.mp += r.maxMp;
        notes.push(`+${r.maxMp} Max MP Permanen`);
    }
    if (r.morale > 0) {
        state.raka.morale = Math.min(120, state.raka.morale + r.morale);
        notes.push(`+${r.morale}% Morale`);
    }
    if (r.itemId && typeof ITEMS_DB !== 'undefined' && ITEMS_DB[r.itemId]) {
        state.inventory[r.itemId] = (state.inventory[r.itemId] || 0) + 1;
        notes.push(`+1 ${ITEMS_DB[r.itemId].name}`);
    }
    if (r.rp > 0 && typeof addGuildRp === 'function') {
        addGuildRp(r.rp);
        notes.push(`+${r.rp} RP Guild`);
    }
    if (r.bondExp > 0) {
        addBondExp(r.bondExp);
        notes.push(`+${r.bondExp} EXP Ikatan`);
    }

    playSfx('victory');
    updateHomeUI();
    saveGame();
    renderStoryModal();

    showCustomAlert(ss.title.toUpperCase(), `${ss.story}\n\nHadiah: ${notes.join(' • ')}`);
}

function evaluateCurrentEnding() {
    ensureStoryState();
    const f = state.story.flags;
    const rankIdx = typeof getCurrentGuildRankInfo === 'function' ? getCurrentGuildRankInfo().index : 0;
    const npcCount = state.story.npcStoriesSeen.length;

    if (state.worldRestored && (state.bondLv || 1) >= 4 && npcCount >= 2) {
        return ENDINGS_DB.find(e => e.id === 'end_true');
    }
    if (state.worldRestored && (f.guild_ally || rankIdx >= 2)) {
        return ENDINGS_DB.find(e => e.id === 'end_guild');
    }
    if (state.worldRestored && (f.promise_hearth || f.quiet_vow || f.ending_home)) {
        return ENDINGS_DB.find(e => e.id === 'end_hearth');
    }
    return ENDINGS_DB.find(e => e.id === 'end_dawn');
}

function recordEndingUnlock() {
    ensureStoryState();
    if (!state.worldRestored) return null;
    const endObj = evaluateCurrentEnding();
    if (!endObj) return null;
    if (!state.story.unlockedEndings.includes(endObj.id)) {
        state.story.unlockedEndings.push(endObj.id);
        saveGame();
    }
    return endObj;
}

function openStoryModal(tab = null) {
    ensureStoryState();
    if (tab) currentStoryTab = tab;
    playSfx('click');
    renderStoryModal();
    document.getElementById('modalStory').classList.remove('hidden');
}

function switchStoryTab(tab) {
    currentStoryTab = tab;
    playSfx('click');
    renderStoryModal();
}

function renderStoryModal() {
    ensureStoryState();
    const sumEl = document.getElementById('storyHeaderSummary');
    if (sumEl) {
        sumEl.textContent = `Bab Selesai: ${state.story.completedChapters.length}/${STORY_CHAPTERS_DB.length} • Kisah NPC: ${state.story.npcStoriesSeen.length}/${NPC_SIDE_STORIES_DB.length} • Ending Terbuka: ${state.story.unlockedEndings.length}/${ENDINGS_DB.length}`;
    }

    ['chapters', 'npcs', 'endings'].forEach(t => {
        const btn = document.getElementById(`storyTab_${t}`);
        if (!btn) return;
        btn.className = t === currentStoryTab
            ? 'manga-btn-invert px-3 py-1.5 font-mono font-bold text-xs uppercase'
            : 'manga-btn px-3 py-1.5 font-mono font-bold text-xs uppercase';
    });

    const bodyEl = document.getElementById('storyModalBody');
    if (!bodyEl) return;

    if (currentStoryTab === 'chapters') {
        bodyEl.innerHTML = STORY_CHAPTERS_DB.map(ch => {
            const unlocked = isStoryChapterUnlocked(ch.id);
            const done = state.story.completedChapters.includes(ch.id);
            const choicesHtml = unlocked && !done
                ? `<div class="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">${ch.choices.map((c, idx) =>
                    `<button onclick="selectChapterChoice('${ch.id}', ${idx})" class="manga-btn p-2 text-left text-xs font-mono font-bold">${c.label}</button>`
                ).join('')}</div>`
                : '';
            const statusBadge = done
                ? '<span class="px-2 py-0.5 bg-paper-ink text-paper-light font-mono font-bold text-[10px]">✓ SELESAI</span>'
                : (unlocked
                    ? '<span class="px-2 py-0.5 border border-paper-ink bg-paper-warm font-mono font-bold text-[10px]">TERSEDIA</span>'
                    : '<span class="px-2 py-0.5 border border-paper-tone2 text-paper-tone3 font-mono text-[10px]">TERKUNCI</span>');
            return `
                <div class="bg-paper-light border-2 border-paper-ink p-3 space-y-1">
                    <div class="flex items-center justify-between gap-2">
                        <span class="font-display font-bold text-xs sm:text-sm uppercase">${ch.title}</span>
                        ${statusBadge}
                    </div>
                    <p class="font-serif text-xs text-paper-tone3 leading-snug">${unlocked ? ch.summary : ch.unlockLabel}</p>
                    ${choicesHtml}
                </div>
            `;
        }).join('');
    } else if (currentStoryTab === 'npcs') {
        bodyEl.innerHTML = NPC_SIDE_STORIES_DB.map(ss => {
            const seen = state.story.npcStoriesSeen.includes(ss.id);
            const rel = (state.npcRelations && state.npcRelations[ss.npcId]) || 0;
            const ready = !seen && rel >= ss.reqRel;
            const npcName = (typeof NPCS_DB !== 'undefined' && NPCS_DB[ss.npcId]) ? NPCS_DB[ss.npcId].name : ss.npcId;
            let action = '';
            if (seen) action = '<span class="px-2 py-1 bg-paper-ink text-paper-light font-mono font-bold text-[10px]">✓ SELESAI</span>';
            else if (ready) action = `<button onclick="triggerNpcSideStory('${ss.id}')" class="manga-btn-invert px-2.5 py-1 font-mono font-bold text-[10px]">BACA KISAH</button>`;
            else action = `<span class="px-2 py-1 border border-paper-tone2 text-paper-tone3 font-mono text-[10px]">${rel}/${ss.reqRel}</span>`;
            return `
                <div class="bg-paper-light border-2 border-paper-ink p-3 flex items-center justify-between gap-3">
                    <div class="min-w-0">
                        <div class="font-mono font-extrabold text-xs">${ss.title} <span class="opacity-70">(${npcName})</span></div>
                        <p class="font-serif text-[11px] text-paper-tone3 mt-0.5 leading-snug">${seen ? ss.story : `Capai hubungan ${npcName} minimal ${ss.reqRel}/100 untuk membuka side story.`}</p>
                    </div>
                    <div class="shrink-0">${action}</div>
                </div>
            `;
        }).join('');
    } else {
        const activeEnding = evaluateCurrentEnding();
        bodyEl.innerHTML = ENDINGS_DB.map(end => {
            const unlocked = state.story.unlockedEndings.includes(end.id);
            const isActive = activeEnding && activeEnding.id === end.id && state.worldRestored;
            const badge = unlocked
                ? '<span class="px-2 py-0.5 bg-paper-ink text-paper-light font-mono font-bold text-[10px]">★ TERBUKA</span>'
                : (isActive ? '<span class="px-2 py-0.5 border border-paper-ink bg-paper-warm font-mono font-bold text-[10px]">RUTE AKTIF</span>' : '<span class="px-2 py-0.5 border border-paper-tone2 text-paper-tone3 font-mono text-[10px]">BELUM</span>');
            return `
                <div class="bg-paper-light border-2 border-paper-ink p-3 space-y-1">
                    <div class="flex items-center justify-between gap-2">
                        <span class="font-display font-bold text-xs sm:text-sm uppercase">${end.title}</span>
                        ${badge}
                    </div>
                    <div class="font-mono text-[10px] opacity-75">Syarat: ${end.reqDesc}</div>
                    <p class="font-serif text-xs text-paper-tone3 leading-snug">${unlocked ? end.epilogue : 'Selesaikan perjalanan utama dengan kondisi di atas untuk membuka epilog ini.'}</p>
                </div>
            `;
        }).join('');
    }
}
