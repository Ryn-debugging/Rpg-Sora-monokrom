/* ==============================================================
   7. FRONT-VIEW MANGA COMBAT ENGINE, CUT-INS & NODE EVENTS
   ============================================================== */
function triggerMangaCutIn(titleText, subText = "IKATAN PERSAUDARAAN") {
    const layer = document.getElementById('mangaCutInLayer');
    const box = document.getElementById('mangaCutInBox');
    if (!layer || !box) return;
    document.getElementById('cutInTitle').textContent = titleText;
    document.getElementById('cutInSub').textContent = subText;
    layer.classList.remove('hidden');
    box.classList.remove('anim-cutin');
    void box.offsetWidth;
    box.classList.add('anim-cutin');
    setTimeout(() => {
        layer.classList.add('hidden');
    }, 1450);
}

function openDungeonSelectModal() {
    playSfx('click');
    const box = document.getElementById('dungeonStageList');
    box.innerHTML = '';
    DUNGEON_STAGES.forEach((st, idx) => {
        const cleared = state.stagesCleared[idx];
        const unlocked = st.isSecret
            ? Boolean(state.worldRestored || (state.endgame && state.endgame.ngPlusCount >= 1))
            : (idx === 0 || state.stagesCleared[idx - 1]);
        const badgeLabel = st.isSecret ? 'RAHASIA / NG+' : `WILAYAH ${idx + 1}`;
        box.innerHTML += `
            <div class="bg-paper-warm border-2 border-paper-ink p-4 flex flex-col justify-between gap-3 ${!unlocked ? 'opacity-50' : ''}">
                <div>
                    <div class="flex items-center justify-between font-mono text-[10px] mb-1">
                        <span class="px-2 py-0.5 bg-paper-ink text-paper-light font-bold">${badgeLabel}</span>
                        ${cleared ? '<span class="font-extrabold underline">✓ SELESAI</span>' : ''}
                    </div>
                    <h4 class="font-display font-black text-sm uppercase mt-1">${st.name}</h4>
                    <p class="text-xs font-serif italic text-paper-tone3 mt-0.5">${st.subtitle}</p>
                    <p class="text-[11px] font-mono font-bold mt-2 border-t border-paper-ink pt-1.5">${st.recommended}</p>
                </div>
                <button ${!unlocked ? 'disabled' : ''} onclick="startDungeon(${idx})" class="manga-btn-invert w-full py-2.5 font-mono font-extrabold text-xs uppercase">
                    ${unlocked ? 'MASUKI WILAYAH' : 'TERKUNCI'}
                </button>
            </div>
        `;
    });
    document.getElementById('modalDungeonSelect').classList.remove('hidden');
}

function startDungeon(stageId) {
    playSfx('shield');
    closeModal('modalDungeonSelect');

    combat.active = true;
    combat.stageId = stageId;
    combat.waveIndex = 0;
    const charmBonus = state.equippedCharm === 'bell' ? 30 : 0;
    combat.bondGauge = Math.min(100, state.bondLv * 12 + charmBonus);
    combat.barrier = state.sora.activeBlessing.includes('Perisai') ? 22 : 0;
    combat.atkBuffTurns = 0;
    combat.reflexUsed = false;
    combat.dollTriggered = false;

    document.getElementById('sceneHome').classList.add('hidden');
    document.getElementById('sceneCombat').classList.remove('hidden');

    openNodeExplorationEvent(0);
}

function openNodeExplorationEvent(nextWaveIdx) {
    const events = [
        {
            title: "Persimpangan Semak Berkabut",
            desc: "\"Kak Raka, Grimoire-ku mendeteksi dua jalur di depan! Jalur kiri penuh tanaman herba cahaya, sedangkan jalur kanan terdapat sisa kristal kabut.\"",
            choices: [
                {
                    label: "Jalur Kiri: Kumpulkan Herba Cahaya (+35 HP & +15 MP)",
                    effect: () => {
                        state.raka.hp = Math.min(state.raka.maxHp, state.raka.hp + 35);
                        state.raka.mp = Math.min(state.raka.maxMp, state.raka.mp + 15);
                    }
                },
                {
                    label: "Jalur Kanan: Ambil Serpihan Kabut (+1 Serpihan Material & +20% Ikatan)",
                    effect: () => {
                        state.materials = (state.materials || 0) + 1;
                        combat.bondGauge = Math.min(100, combat.bondGauge + 20);
                    }
                }
            ]
        },
        {
            title: "Patung Pelindung Kuno",
            desc: "\"Lihat Kak, ada altar lentera tua di pinggir jalan! Aku bisa menyalakan apinya untuk memperkuat perisai kita sebelum melawan monster di depan.\"",
            choices: [
                {
                    label: "Nyalakan Altar Bersama Sora (+30 Barrier Perisai Awal)",
                    effect: () => {
                        combat.barrier += 30;
                    }
                },
                {
                    label: "Berdoa Memohon Ketajaman Pedang (+ATK Buff 2 Giliran)",
                    effect: () => {
                        combat.atkBuffTurns = 2;
                    }
                }
            ]
        }
    ];

    const ev = events[nextWaveIdx % events.length];
    document.getElementById('nodeEventTitle').textContent = ev.title;
    document.getElementById('nodeEventDesc').textContent = ev.desc;
    const box = document.getElementById('nodeEventChoices');
    box.innerHTML = '';
    ev.choices.forEach(ch => {
        const btn = document.createElement('button');
        btn.className = "manga-btn w-full text-left p-3 font-mono font-bold text-xs flex items-center justify-between";
        btn.innerHTML = `<span><i class="fa-solid fa-compass mr-2"></i>${ch.label}</span><span>PILIH ▶</span>`;
        btn.onclick = () => {
            playSfx('heal');
            ch.effect();
            closeModal('modalNodeEvent');
            spawnWave(nextWaveIdx);
        };
        box.appendChild(btn);
    });
    document.getElementById('modalNodeEvent').classList.remove('hidden');
}

function spawnWave(waveIdx) {
    combat.waveIndex = waveIdx;
    const stage = DUNGEON_STAGES[combat.stageId];
    const waveData = stage.waves[waveIdx];

    const diffCfg = typeof getDifficultyConfig === 'function' ? getDifficultyConfig() : { enemyMult: 1.0, goldMult: 1.0 };
    const scaledHp = Math.round(waveData.hp * diffCfg.enemyMult);
    const scaledAtk = Math.round(waveData.atk * diffCfg.enemyMult);
    const scaledGold = Math.round(waveData.gold * diffCfg.goldMult);

    combat.enemy = {
        name: waveData.name,
        hp: scaledHp,
        maxHp: scaledHp,
        atk: scaledAtk,
        gold: scaledGold,
        svgType: waveData.svgType,
        isBoss: !!waveData.isBoss,
        exposed: false,
        phase: 1,
        statuses: [],
        intent: { type: 'normal', label: 'Serangan Biasa', dmgMult: 1.0 }
    };

    combat.playerStatuses = [];
    combat.rakaActed = false;
    combat.soraActed = false;
    combat.isGuarding = false;

    document.getElementById('combatStageBadge').textContent = stage.name.toUpperCase();
    document.getElementById('combatWaveBadge').textContent = `BABAK ${waveIdx + 1} / 3`;
    document.getElementById('spriteEnemyCombat').innerHTML = getMangaEnemySvg(waveData.svgType);

    rollEnemyIntent();
    updateCombatUI();

    if (waveData.isBoss) {
        updateCombatSoraReaction('worried', 'AWAS BOSS!', `"Hati-hati Kak Raka! ${waveData.name} punya aura yang sangat kuat! Gunakan Analisis Grimoire-ku dan Pasang Badan saat dia mengincarku!"`);
        setCombatLog(`[PERINGATAN BOSS] ${waveData.name} menghadang di ujung jalan!`);
    } else {
        updateCombatSoraReaction('focus', 'SIAGA TAKTIS', `"Musuh muncul di depan, Kak! Aku siap memberi aba-aba dari belakang!"`);
        setCombatLog(`${waveData.name} muncul dari balik kabut hitam-putih!`);
    }
}

function rollEnemyIntent() {
    const e = combat.enemy;
    const roll = Math.random();
    if (roll < 0.28) {
        e.intent = {
            type: 'target_sister',
            label: `[⚠️ INCAR ADIK!] TERJANGAN KE ARAH LENTERA SORA (${Math.floor(e.atk * 1.35)} DMG - Gunakan Tangkis/Pasang Badan!)`,
            dmgMult: 1.35
        };
    } else if (e.isBoss && roll < 0.58) {
        e.intent = {
            type: 'heavy',
            label: `[BAHAYA!] HANTAMAN MAUT (${Math.floor(e.atk * 1.55)} DMG - Pasang Perisai/Tangkis!)`,
            dmgMult: 1.55
        };
    } else if (roll < 0.80) {
        e.intent = {
            type: 'normal',
            label: `SERANGAN TEBASAN (${e.atk} DMG)`,
            dmgMult: 1.0
        };
    } else {
        e.intent = {
            type: 'despair',
            label: `RAUNGAN KABUT (${Math.floor(e.atk * 0.85)} DMG & Risiko Beban Pikiran)`,
            dmgMult: 0.85
        };
    }
}

function updateCombatSoraReaction(moodKey, badgeText, speechText) {
    document.getElementById('combatSoraMoodTag').textContent = badgeText;
    document.getElementById('combatSisterBanter').textContent = speechText;
    const faceGroup = document.getElementById('combatPortraitFace');
    if (!faceGroup) return;

    if (moodKey === 'worried') {
        faceGroup.innerHTML = `
            <line x1="44" y1="56" x2="58" y2="52" stroke="#141311" stroke-width="2.2"/>
            <line x1="86" y1="56" x2="72" y2="52" stroke="#141311" stroke-width="2.2"/>
            <ellipse cx="52" cy="64" rx="5.5" ry="6.5" fill="#141311"/><circle cx="50" cy="61" r="2" fill="#F4F2EC"/>
            <ellipse cx="78" cy="64" rx="5.5" ry="6.5" fill="#141311"/><circle cx="76" cy="61" r="2" fill="#F4F2EC"/>
            <path d="M58 84 Q65 78 72 84" stroke="#141311" stroke-width="2.2" fill="none"/>
        `;
    } else if (moodKey === 'cheer') {
        faceGroup.innerHTML = `
            <path d="M45 64 Q52 54 59 64" stroke="#141311" stroke-width="2.8" fill="none"/>
            <path d="M71 64 Q78 54 85 64" stroke="#141311" stroke-width="2.8" fill="none"/>
            <path d="M56 79 L74 79 C74 89, 56 89, 56 79 Z" fill="#141311"/>
        `;
    } else {
        faceGroup.innerHTML = `
            <line x1="44" y1="54" x2="59" y2="57" stroke="#141311" stroke-width="2.4"/>
            <line x1="86" y1="54" x2="71" y2="57" stroke="#141311" stroke-width="2.4"/>
            <ellipse cx="52" cy="64" rx="5.5" ry="6.5" fill="#141311"/><circle cx="50" cy="61" r="2" fill="#F4F2EC"/>
            <ellipse cx="78" cy="64" rx="5.5" ry="6.5" fill="#141311"/><circle cx="76" cy="61" r="2" fill="#F4F2EC"/>
            <path d="M58 81 Q65 86 72 81" stroke="#141311" stroke-width="2.2" fill="none"/>
        `;
    }
}

// Spawn Manga Sound Effect (Onomatopoeia) & Ink Slash Overlay
function spawnMangaSfx(onomatopoeia, subText, withSlash = false) {
    const layer = document.getElementById('mangaSfxLayer');
    if (!layer) return;

    if (withSlash) {
        const slash = document.createElement('div');
        slash.className = "anim-slash absolute w-[120%] h-5 bg-paper-ink border-y-2 border-paper-light shadow-[0_0_0_3px_#141311]";
        layer.appendChild(slash);
        setTimeout(() => slash.remove(), 420);
    }

    const badge = document.createElement('div');
    badge.className = "anim-sfx bg-paper-light text-paper-ink border-3 border-paper-ink px-4 py-2 shadow-[5px_5px_0_#141311] text-center z-40";
    badge.innerHTML = `
        <div class="font-display font-black text-2xl sm:text-3xl tracking-tighter italic">${onomatopoeia}</div>
        <div class="font-mono font-extrabold text-xs bg-paper-ink text-paper-light px-2 py-0.5 mt-0.5">${subText}</div>
    `;
    layer.appendChild(badge);
    setTimeout(() => badge.remove(), 1050);
}

function triggerPanelShake() {
    const frame = document.getElementById('combatMainFrame');
    if (!frame) return;
    frame.classList.remove('anim-shake');
    void frame.offsetWidth;
    frame.classList.add('anim-shake');
}

function updateCombatUI() {
    document.getElementById('uiCombatHp').textContent = state.raka.hp;
    document.getElementById('uiCombatMaxHp').textContent = state.raka.maxHp;
    document.getElementById('barCombatHp').style.width = `${Math.min(100, (state.raka.hp / state.raka.maxHp) * 100)}%`;

    document.getElementById('uiCombatMp').textContent = state.raka.mp;
    document.getElementById('uiCombatMaxMp').textContent = state.raka.maxMp;
    document.getElementById('barCombatMp').style.width = `${Math.min(100, (state.raka.mp / state.raka.maxMp) * 100)}%`;

    document.getElementById('uiCombatMorale').textContent = state.raka.morale;
    document.getElementById('barCombatMorale').style.width = `${Math.min(100, state.raka.morale)}%`;

    document.getElementById('uiCombatBarrier').textContent = combat.barrier;

    const buffBadge = document.getElementById('combatBuffsBadge');
    if (combat.atkBuffTurns > 0) {
        buffBadge.textContent = `⚔️ +ATK (${combat.atkBuffTurns} TURN)`;
        buffBadge.className = "text-[10px] px-1.5 py-0.5 bg-paper-ink text-paper-light font-bold";
    } else {
        buffBadge.textContent = combat.isGuarding ? "🛡️ TANGKIS AKTIF" : "GARDA SIAGA";
        buffBadge.className = "text-[10px] px-1.5 py-0.5 border border-paper-ink font-bold";
    }

    document.getElementById('uiBondGauge').textContent = combat.bondGauge;
    document.getElementById('barBondGauge').style.width = `${combat.bondGauge}%`;
    const ultBtn = document.getElementById('btnUltimateBond');
    if (combat.bondGauge >= 100 && !combat.rakaActed) {
        ultBtn.disabled = false;
        ultBtn.className = "manga-btn-invert w-full py-1.5 px-2 font-display font-black text-xs tracking-wider uppercase animate-pulse";
    } else {
        ultBtn.disabled = true;
        ultBtn.className = "manga-btn w-full py-1.5 px-2 font-display font-black text-xs tracking-wider uppercase";
    }

    const pillSora = document.getElementById('pillSoraReady');
    const pillRaka = document.getElementById('pillRakaReady');
    pillSora.textContent = combat.soraActed ? "[1] SUPPORT SORA: SELESAI" : "[1] SUPPORT SORA: SIAP";
    pillSora.className = combat.soraActed
        ? "px-2.5 py-1 bg-paper-warm text-paper-tone2 border-2 border-paper-tone2 font-bold"
        : "px-2.5 py-1 bg-paper-ink text-paper-light border-2 border-paper-ink font-bold";

    pillRaka.textContent = combat.rakaActed ? "[2] TEBASAN RAKA: SELESAI" : "[2] TEBASAN RAKA: SIAP";
    pillRaka.className = combat.rakaActed
        ? "px-2.5 py-1 bg-paper-warm text-paper-tone2 border-2 border-paper-tone2 font-bold"
        : "px-2.5 py-1 bg-paper-light text-paper-ink border-2 border-paper-ink font-bold";

    ['btnSoraAnalyze', 'btnSoraShield', 'btnSoraCheer', 'btnSoraHeal'].forEach(id => {
        document.getElementById(id).disabled = combat.soraActed;
    });
    ['btnRakaAttack', 'btnRakaSkill', 'btnRakaGuard'].forEach(id => {
        document.getElementById(id).disabled = combat.rakaActed;
    });

    document.getElementById('combatEnemyName').textContent = combat.enemy.name;
    document.getElementById('uiEnemyHp').textContent = Math.max(0, combat.enemy.hp);
    document.getElementById('uiEnemyMaxHp').textContent = combat.enemy.maxHp;
    document.getElementById('barEnemyHp').style.width = `${Math.max(0, (combat.enemy.hp / combat.enemy.maxHp) * 100)}%`;

    const expBadge = document.getElementById('enemyExposedBadge');
    if (combat.enemy.exposed) expBadge.classList.remove('hidden');
    else expBadge.classList.add('hidden');

    document.getElementById('enemyIntentText').textContent = combat.enemy.intent.label;

    const enemyStatusEl = document.getElementById('enemyStatusBadges');
    if (enemyStatusEl && typeof renderStatusBadgesHtml === 'function') {
        const phaseBadge = combat.enemy.isBoss && combat.enemy.phase >= 2
            ? '<span class="px-1.5 py-0.5 border border-paper-ink bg-paper-warm font-mono font-bold text-[10px] whitespace-nowrap">FASE 2</span> '
            : '';
        enemyStatusEl.innerHTML = phaseBadge + renderStatusBadgesHtml(combat.enemy.statuses);
    }
    const playerStatusEl = document.getElementById('playerStatusBadges');
    if (playerStatusEl && typeof renderStatusBadgesHtml === 'function') {
        playerStatusEl.innerHTML = renderStatusBadgesHtml(combat.playerStatuses);
    }
}

function setCombatLog(text) {
    document.getElementById('combatLogText').textContent = text;
}

/* ==============================================================
   8. SORA'S SUPPORT SKILLS & RAKA'S VANGUARD ACTIONS
   ============================================================== */
function useSoraSkill(skillType) {
    if (!combat.active || combat.soraActed) return;
    combat.soraActed = true;
    const warmBonus = typeof hasSkill === 'function' && hasSkill('s_warm_chorus');
    combat.bondGauge = Math.min(100, combat.bondGauge + 20 + (warmBonus ? 8 : 0));

    if (skillType === 'analyze') {
        playSfx('bond');
        combat.enemy.exposed = true;
        spawnMangaSfx("KIIING!!", "TITIK LEMAH TERBUKA (100% CRIT)", false);
        updateCombatSoraReaction('focus', 'ANALISIS TEPAT!', `"Ketemu, Kak Raka! Celah zirah musuh terbuka lebar, ayunkan pedang Kakak sekarang!"`);
        setCombatLog(`Sora membuka halaman Grimoire! Serangan Raka berikutnya dijamin KRITIKAL!`);
    } else if (skillType === 'shield') {
        playSfx('shield');
        const shAmt = getShieldAmount();
        combat.barrier += shAmt;
        spawnMangaSfx("SHIIING!!", `+${shAmt} PERISAI DOA`, false);
        updateCombatSoraReaction('focus', 'PERISAI AKTIF', `"Dinding Doa Tinta! Aku tidak akan membiarkan serangan musuh menyentuh Kakak!"`);
        setCombatLog(`Sora merapalkan Perisai Doa sebesar +${shAmt} Barrier untuk melindungi Raka!`);
    } else if (skillType === 'cheer') {
        playSfx('heal');
        const mpGain = 15 + (warmBonus ? 5 : 0);
        state.raka.mp = Math.min(state.raka.maxMp, state.raka.mp + mpGain);
        state.raka.morale = Math.min(120, state.raka.morale + 20);
        combat.atkBuffTurns = 3;
        spawnMangaSfx("HYAAAH!!", `+ATK & +${mpGain} MP!`, false);
        updateCombatSoraReaction('cheer', 'MENYEMANGATI!', `"Maju terus, Kak Raka! Aku selalu percaya penuh pada kekuatan pedang Kakak!"`);
        setCombatLog(`Seruan semangat Sora memulihkan ${mpGain} MP, +20% Semangat, dan meningkatkan ATK Raka!`);
    } else if (skillType === 'heal') {
        playSfx('heal');
        const healAmt = getHealAmount();
        state.raka.hp = Math.min(state.raka.maxHp, state.raka.hp + healAmt);
        state.raka.morale = Math.min(120, state.raka.morale + 10);
        const cleansed = typeof cleanseOnePlayerStatus === 'function' ? cleanseOnePlayerStatus() : null;
        const cleanseNote = cleansed ? ` & hapus ${cleansed}!` : '!';
        spawnMangaSfx("FUUUHH~", `+${healAmt} HP PULIH`, false);
        updateCombatSoraReaction('smile', 'MENYEMBUHKAN', `"Cahaya hangat lentera rumah kita, sembuhkanlah luka Kakakku!"`);
        setCombatLog(`Cahaya lentera Sora memulihkan +${healAmt} HP Raka${cleanseNote}`);
    }

    updateCombatUI();
}

function calculateRakaDamage(mult = 1.0) {
    const effAtk = typeof getEffectiveRakaAtk === 'function' ? getEffectiveRakaAtk() : state.raka.atk;
    let base = effAtk * mult;
    if (typeof hasSkill === 'function' && hasSkill('r_slash_mastery')) base *= 1.12;
    if (state.trauma) base *= 0.85;
    if (state.raka.morale >= 100) base *= 1.2;
    else if (state.raka.morale >= 70) base *= 1.1;
    else base *= 0.85;

    if (combat.atkBuffTurns > 0) base *= 1.25;
    if (state.sora.activeBlessing.includes('ATK') || state.sora.activeBlessing.includes('DMG') || state.sora.activeBlessing.includes('Semua')) {
        base *= 1.12;
    }

    const critBonus = typeof getEffectiveCritChanceBonus === 'function' ? getEffectiveCritChanceBonus() : 0;
    let isCrit = combat.enemy.exposed || (Math.random() < ((state.raka.morale >= 100 ? 0.25 : 0.1) + critBonus));
    if (isCrit) {
        let critMult = state.sora.activeBlessing.includes('Crit') ? 1.85 : 1.6;
        if (state.equippedCharm === 'bell') critMult += 0.25;
        if (typeof hasSkill === 'function' && hasSkill('r_crit_edge')) critMult += 0.2;
        base *= critMult;
    }
    return { dmg: Math.round(base), isCrit };
}

function useRakaAction(actionType) {
    if (!combat.active || combat.rakaActed) return;

    if (actionType === 'heavy' && state.raka.mp < 20) {
        playSfx('hit');
        updateCombatSoraReaction('worried', 'MP KURANG!', `"Kak Raka, Fokus MP Kakak belum cukup! Gunakan tombol Semangati dariku atau makan Roti Gandum dulu ya!"`);
        return;
    }

    combat.rakaActed = true;

    if (actionType === 'attack') {
        playSfx('slash');
        triggerPanelShake();
        state.raka.mp = Math.min(state.raka.maxMp, state.raka.mp + 10);
        combat.bondGauge = Math.min(100, combat.bondGauge + 18);

        const res = calculateRakaDamage(1.0);
        combat.enemy.hp -= res.dmg;
        combat.enemy.exposed = false;

        spawnMangaSfx(res.isCrit ? "ZUBAAAN!!" : "SRAAAK!!", `${res.isCrit ? 'KRITIKAL! ' : ''}-${res.dmg} DMG`, true);
        setCombatLog(`Raka menebas ${combat.enemy.name} sebesar ${res.dmg} DMG dan memulihkan 10 MP!`);
        if (res.isCrit) updateCombatSoraReaction('cheer', 'KRITIKAL!', `"Tebasan yang sangat tajam, Kak Raka! Tepat mengenai titik lemahnya!"`);

    } else if (actionType === 'heavy') {
        playSfx('slash');
        triggerPanelShake();
        state.raka.mp -= 20;
        combat.bondGauge = Math.min(100, combat.bondGauge + 25);

        const wasExposed = combat.enemy.exposed;
        const mult = wasExposed ? 2.4 : 1.85;
        const res = calculateRakaDamage(mult);
        combat.enemy.hp -= res.dmg;
        combat.enemy.exposed = false;
        let statusNote = '';
        if (wasExposed && typeof applyStatusEffect === 'function') {
            const eff = Math.random() < 0.5 ? 'bleed' : 'burn';
            applyStatusEffect(combat.enemy.statuses, eff, 2);
            statusNote = ` (+${eff === 'bleed' ? 'DARAH' : 'BAKAR'} 2T!)`;
        }

        spawnMangaSfx("DOOOOM!!", `BELAH KABUT -${res.dmg} DMG!`, true);
        updateCombatSoraReaction('cheer', 'TEBASAN HEBAT!', `"Luar biasa Kak! Ayunan pedang Kakak membelah kabut di sekelilingnya!"`);
        setCombatLog(`Teknik Belah Kabut Raka menghantam ${combat.enemy.name} sebesar ${res.dmg} DMG${statusNote}!`);

    } else if (actionType === 'guard') {
        playSfx('shield');
        combat.isGuarding = true;
        const effDef = typeof getEffectiveRakaDef === 'function' ? getEffectiveRakaDef() : state.raka.def;
        const counterBonus = (typeof hasSkill === 'function' && hasSkill('r_counter_stance')) ? 12 : 0;
        const guardBarrier = Math.floor(22 + effDef * 1.5 + counterBonus);
        combat.barrier += guardBarrier;
        combat.bondGauge = Math.min(100, combat.bondGauge + 25);

        if (combat.enemy.intent.type === 'target_sister') {
            triggerMangaCutIn('"JANGAN SENTUH ADIKKU!"', 'PASANG BADAN • GARDA KAKAK');
        }
        spawnMangaSfx("KLAANG!!", `PASANG BADAN +${guardBarrier} PERISAI`, false);
        updateCombatSoraReaction('smile', 'TERLINDUNGI', `"Punggung Kakak selalu menjadi perisai terkuat untukku... Terima kasih sudah melindungiku, Kak!"`);
        setCombatLog(`Raka Pasang Badan di depan Sora (-65% DMG diterima & +${guardBarrier} Barrier).`);
    }

    updateCombatUI();
    checkEnemyDefeatOrEndTurn();
}

function executeUltimateBond() {
    if (!combat.active || combat.bondGauge < 100 || combat.rakaActed) return;

    playSfx('victory');
    triggerPanelShake();
    triggerMangaCutIn('"LENTERA ADIK & PEDANG PELINDUNG KAKAK!"', '★ RESONANSI IKATAN 100% ★');
    combat.bondGauge = 0;
    combat.rakaActed = true;
    combat.soraActed = true;

    const effAtk = typeof getEffectiveRakaAtk === 'function' ? getEffectiveRakaAtk() : state.raka.atk;
    const effPwr = typeof getEffectiveSoraPower === 'function' ? getEffectiveSoraPower() : state.sora.power;
    const ultDmg = Math.round((effAtk * 3.2) + (effPwr * 2.3) + (state.bondLv * 28));
    const ultHeal = Math.round(state.raka.maxHp * 0.4);

    combat.enemy.hp -= ultDmg;
    combat.enemy.exposed = false;
    if (typeof applyStatusEffect === 'function') {
        applyStatusEffect(combat.enemy.statuses, 'stun', 1);
    }
    state.raka.hp = Math.min(state.raka.maxHp, state.raka.hp + ultHeal);
    state.raka.morale = 120;
    combat.barrier += 40;

    spawnMangaSfx("ZUDAAAAN!!", `TEBASAN FAJAR PUTIH -${ultDmg} DMG!`, true);
    updateCombatSoraReaction('cheer', 'SINERGI 100%!', `"TERIMALAH IKATAN KAMI BERDUA! Lentera Harapan Adik dan Pedang Pelindung Kakak!"`);
    setCombatLog(`★ SINERGI ULTIMATE! Raka & Sora melancarkan Tebasan Fajar Putih (${ultDmg} DMG, +${ultHeal} HP & STUN 1T)!`);

    updateCombatUI();
    checkEnemyDefeatOrEndTurn();
}

function openCombatItemModal() {
    if (!combat.active) return;
    playSfx('click');
    const list = document.getElementById('combatItemModalList');
    list.innerHTML = '';
    Object.values(ITEMS_DB).forEach(item => {
        const count = state.inventory[item.id] || 0;
        list.innerHTML += `
            <div class="bg-paper-warm border-2 border-paper-ink p-3 flex items-center justify-between">
                <div>
                    <div class="font-mono font-extrabold text-xs"><i class="fa-solid ${item.icon} mr-1.5"></i>${item.name} (x${count})</div>
                    <div class="text-[11px] font-serif text-paper-tone3">${item.combatDesc}</div>
                </div>
                <button ${count <= 0 ? 'disabled' : ''} onclick="consumeCombatItem('${item.id}')" class="manga-btn px-3 py-1 font-mono font-bold text-xs">
                    PAKAI
                </button>
            </div>
        `;
    });
    document.getElementById('modalCombatItems').classList.remove('hidden');
}

function consumeCombatItem(itemId) {
    if ((state.inventory[itemId] || 0) <= 0) return;
    playSfx('heal');
    state.inventory[itemId]--;
    closeModal('modalCombatItems');

    if (itemId === 'soup') {
        state.raka.hp = Math.min(state.raka.maxHp, state.raka.hp + 90);
        state.raka.morale = Math.min(120, state.raka.morale + 10);
        spawnMangaSfx("HAAAH~", "+90 HP (SUP ADIK)", false);
    } else if (itemId === 'bread') {
        state.raka.mp = Math.min(state.raka.maxMp, state.raka.mp + 35);
        state.raka.morale = Math.min(120, state.raka.morale + 10);
        spawnMangaSfx("NYAM!!", "+35 MP (ROTI MADU)", false);
    } else if (itemId === 'tea') {
        state.raka.hp = Math.min(state.raka.maxHp, state.raka.hp + 65);
        state.raka.mp = Math.min(state.raka.maxMp, state.raka.mp + 25);
        state.raka.morale = Math.min(120, state.raka.morale + 25);
        state.trauma = null;
        spawnMangaSfx("SEGAR!!", "+65 HP & HAPUS TRAUMA", false);
    }

    // Lunchbox Note Bonus Micro-Buff
    const note = LUNCHBOX_NOTES[Math.floor(Math.random() * LUNCHBOX_NOTES.length)];
    combat.barrier += 15;
    combat.bondGauge = Math.min(100, combat.bondGauge + 12);
    updateCombatSoraReaction('cheer', 'SURAT DI BEKAL', `${note} (Bonus +15 Perisai & +12% Resonansi!)`);
    setCombatLog(`Membaca catatan kecil Sora di kotak bekal! (+15 Barrier & +12% Resonansi Ikatan)`);
    updateCombatUI();
}

function checkEnemyDefeatOrEndTurn() {
    if (combat.enemy.hp <= 0) {
        setTimeout(() => handleEnemyDefeated(), 650);
    } else {
        if (typeof checkBossPhaseTransition === 'function' && checkBossPhaseTransition()) {
            updateCombatUI();
        }
        setTimeout(() => executeEnemyTurn(), 750);
    }
}

function executeEnemyTurn() {
    if (!combat.active || combat.enemy.hp <= 0) return;

    const e = combat.enemy;
    const enemyTick = typeof tickStatusEffects === 'function'
        ? tickStatusEffects(e.statuses)
        : { totalDot: 0, skipped: false, messages: [] };

    if (enemyTick.totalDot > 0) {
        e.hp -= enemyTick.totalDot;
        if (e.hp <= 0) {
            setCombatLog(`${e.name} tumbang akibat efek status (${enemyTick.messages.join(', ')})!`);
            updateCombatUI();
            setTimeout(() => handleEnemyDefeated(), 500);
            return;
        }
    }

    if (enemyTick.skipped) {
        spawnMangaSfx("TERHENTI!!", "MUSUH TERKENA STUN", false);
        setCombatLog(`${e.name} tidak bisa bergerak giliran ini (${enemyTick.messages.join(', ')})!`);
        combat.rakaActed = false;
        combat.soraActed = false;
        combat.isGuarding = false;
        if (combat.atkBuffTurns > 0) combat.atkBuffTurns--;
        rollEnemyIntent();
        updateCombatUI();
        return;
    }

    playSfx('hit');
    triggerPanelShake();

    const isFrozen = typeof hasStatusEffect === 'function' && hasStatusEffect(e.statuses, 'freeze');
    let rawDmg = Math.round(e.atk * e.intent.dmgMult * (isFrozen ? 0.75 : 1.0));
    const effDef = typeof getEffectiveRakaDef === 'function' ? getEffectiveRakaDef() : state.raka.def;
    let mitigated = Math.max(4, rawDmg - Math.floor(effDef * 0.65));

    if (e.intent.type === 'target_sister') {
        if (combat.isGuarding) {
            mitigated = Math.round(mitigated * 0.25);
            combat.bondGauge = Math.min(100, combat.bondGauge + 25);
            combat.atkBuffTurns = 2;
            spawnMangaSfx("KLAANG!!", "ADIK TERLINDUNGI! (+25% IKATAN)", false);
            updateCombatSoraReaction('cheer', 'TERIMA KASIH KAK!', `"Kak Raka menangkis serangan yang mengarah padaku! Sebagai balasannya, terimalah kekuatan penuh lenteraku (+ATK & +25% Ikatan)!"`);
        } else {
            state.raka.morale = Math.max(30, state.raka.morale - 20);
            updateCombatSoraReaction('worried', 'LENTERA TERGUNCANG!', `"Kyaa! Serangannya hampir memadamkan lenteraku, Kak! Lain kali gunakan Tangkis/Pasang Badan ya!"`);
        }
    } else if (combat.isGuarding) {
        const guardFactor = (typeof hasSkill === 'function' && hasSkill('r_counter_stance')) ? 0.25 : 0.35;
        mitigated = Math.round(mitigated * guardFactor);
    }

    let blocked = 0;
    if (combat.barrier > 0) {
        blocked = Math.min(combat.barrier, mitigated);
        combat.barrier -= blocked;
        mitigated -= blocked;
    }

    state.raka.hp = Math.max(0, state.raka.hp - mitigated);

    // Handmade Doll Charm: Survive lethal damage at 1 HP
    if (state.raka.hp <= 0 && state.equippedCharm === 'doll' && !combat.dollTriggered) {
        combat.dollTriggered = true;
        state.raka.hp = 1;
        combat.barrier += 45;
        triggerMangaCutIn('"JANGAN TUMBANG, KAK RAKA!"', 'JIMAT BONEKA KAIN AKTIF!');
        spawnMangaSfx("SHIIING!!", "BERTAHAN DI 1 HP (+45 BARRIER)", false);
    }

    // Sister's Passive Emergency Reflex Cut-in when HP < 30%
    if (state.raka.hp > 0 && state.raka.hp <= state.raka.maxHp * 0.3 && !combat.reflexUsed) {
        combat.reflexUsed = true;
        const emergHeal = Math.round(state.raka.maxHp * 0.25);
        state.raka.hp = Math.min(state.raka.maxHp, state.raka.hp + emergHeal);
        combat.barrier += 25;
        triggerMangaCutIn('"KAKAK, TANGKAP OBAT DARURAT INI!"', '⚡ REFLEKS PELINDUNG ADIK (GRATIS)');
        updateCombatSoraReaction('worried', 'REFLEKS DARURAT!', `"Aku tidak akan membiarkan Kakak terluka parah! Ini obat darurat dan perisai tambahan untukmu (+${emergHeal} HP & +25 Perisai)!"`);
    }

    if (e.intent.type === 'despair' && !state.sora.activeBlessing.includes('Kebal')) {
        state.raka.morale = Math.max(35, state.raka.morale - 15);
        if (!combat.isGuarding && Math.random() < 0.45) {
            state.trauma = "Tangan Gemetar (-15% ATK)";
        }
        if (!combat.isGuarding && typeof applyStatusEffect === 'function' && Math.random() < 0.4) {
            applyStatusEffect(combat.playerStatuses, 'poison', 2, 6);
        }
    } else if (e.intent.type === 'heavy' && !combat.isGuarding && typeof applyStatusEffect === 'function' && Math.random() < 0.35) {
        applyStatusEffect(combat.playerStatuses, 'bleed', 2, 7);
    }

    if (typeof tickStatusEffects === 'function' && Array.isArray(combat.playerStatuses) && combat.playerStatuses.length > 0) {
        const pTick = tickStatusEffects(combat.playerStatuses);
        if (pTick.totalDot > 0) {
            state.raka.hp = Math.max(1, state.raka.hp - pTick.totalDot);
        }
    }

    if (mitigated === 0) {
        spawnMangaSfx("KLAANG!!", "DITANGKIS SEMPURNA (0 DMG)!", false);
    } else {
        spawnMangaSfx("GUKHH!!", `-${mitigated} HP RAKA`, false);
    }

    setCombatLog(`${e.name} menyerang! Raka menerima ${mitigated} DMG (${blocked} ditahan Perisai).`);

    if (state.raka.hp <= 0) {
        state.raka.hp = Math.round(state.raka.maxHp * 0.4);
        state.raka.morale = 65;
        state.trauma = "Kelelahan Kabut (-15% ATK)";
        retreatToHome(true);
        setSoraExpression('worried', 'Merawat Kakak');
        playTypewriter("\"Kak Raka sudah berjuang sangat keras tadi... Untung aku sempat menyalakan suar lentera dan membawa Kakak pulang ke pondok. Minum teh hangat dulu ya, Kak.\"", 'vnDialogueText');
        showCustomAlert(
            "SORA MEMBAWAMU PULANG KE PONDOK",
            "Saat Raka hampir tumbang, Sora memancarkan cahaya lentera sekuat tenaga untuk menghalau kabut dan memapah Raka kembali ke Pondok Kayu dengan selamat."
        );
        return;
    }

    if (state.sora.activeBlessing.includes('Regen')) {
        state.raka.hp = Math.min(state.raka.maxHp, state.raka.hp + 14);
    }
    if (state.equippedCharm === 'ribbon') {
        state.raka.hp = Math.min(state.raka.maxHp, state.raka.hp + 10);
        state.raka.mp = Math.min(state.raka.maxMp, state.raka.mp + 6);
    }
    if (combat.atkBuffTurns > 0) combat.atkBuffTurns--;
    combat.rakaActed = false;
    combat.soraActed = false;
    combat.isGuarding = false;

    rollEnemyIntent();
    updateCombatUI();
}

function handleEnemyDefeated() {
    playSfx('victory');
    const e = combat.enemy;
    const goldReward = state.weather === 'mist' ? Math.round(e.gold * 1.15) : e.gold;
    state.gold += goldReward;
    if (typeof recordEconomyTx === 'function') recordEconomyTx(`Rampasan: ${e.name}`, goldReward);
    state.materials = (state.materials || 0) + 1;

    if (typeof recordQuestProgress === 'function') {
        recordQuestProgress('defeat_enemy', null, 1);
        if (e.isBoss) recordQuestProgress('defeat_boss', null, 1);
    }

    const rareDrops = typeof rollRareDrop === 'function' ? rollRareDrop(combat.stageId, e.isBoss) : [];
    const dropSuffix = rareDrops.length > 0 ? ` • Drop Langka: ${rareDrops.join(', ')}` : '';

    if (combat.waveIndex < 2) {
        setCombatLog(`${e.name} tumbang! Memperoleh +${goldReward} Perak & +1 Serpihan Kabut.${dropSuffix}`);
        addBondExp(20);
        setTimeout(() => openNodeExplorationEvent(combat.waveIndex + 1), 850);
    } else {
        state.stagesCleared[combat.stageId] = true;
        state.materials = (state.materials || 0) + 2;
        if (typeof recordQuestProgress === 'function') {
            recordQuestProgress('clear_stage', combat.stageId, 1);
        }
        const stage = DUNGEON_STAGES[combat.stageId];
        const wasFinalBoss = combat.stageId === 2;
        if (wasFinalBoss) {
            state.worldRestored = true;
            if (typeof recordEndingUnlock === 'function') recordEndingUnlock();
        }

        retreatToHome(true);
        advanceTime();
        addBondExp(90);

        if (wasFinalBoss) {
            setSoraExpression('touched', 'Haru Bahagia');
            playTypewriter("\"Kak Raka... Lihat ke luar jendela! Kabut kelabunya sudah terbelah! Terima kasih karena sudah selalu melindungiku dan mengizinkanku berjuang di sisi Kakak!\"", 'vnDialogueText');
            showCustomAlert(
                "★ LEMBARAN FAJAR PUTIH TERBUKA! ★",
                "Dengan perpaduan pedang pelindung Raka dan lentera doa Sora, Raja Kabut Kelabu akhirnya sirna! Langit di atas pondok kayu kembali terang bersih.\n\nSora menggenggam erat tangan Raka sambil tersenyum bahagia: \"Kita berhasil, Kak Raka! Rumah kita dan dunia ini akhirnya damai kembali!\""
            );
        } else {
            setSoraExpression('cheer', 'Menang Ekspedisi!');
            playTypewriter(`"Kita berhasil membersihkan ${stage.name}, Kak Raka! Aku juga mengumpulkan Serpihan Kabut untuk merajut jimat dan menghias pondok kita!"`, 'vnDialogueText');
            showCustomAlert(
                `WILAYAH SELESAI: ${stage.name.toUpperCase()}`,
                `Raka dan Sora berhasil menaklukkan ${e.name}, membawa pulang koin perak, +3 Serpihan Kabut, serta +90 EXP Ikatan Persaudaraan!`
            );
        }
    }
}

function retreatToHome(silent = false) {
    if (!silent) playSfx('click');
    combat.active = false;
    document.getElementById('sceneCombat').classList.add('hidden');
    document.getElementById('sceneHome').classList.remove('hidden');
    updateHomeUI();
    saveGame();
}
