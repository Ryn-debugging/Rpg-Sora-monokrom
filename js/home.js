/* ==============================================================
   6. HOME INTERACTIONS, COMFORT TEA, CRAFTING & ACTIVITIES
   ============================================================== */
let patIndex = 0;
function triggerSisterPat() {
    playSfx('talk');
    const item = QUICK_SISTER_INTERACTIONS[patIndex % QUICK_SISTER_INTERACTIONS.length];
    patIndex++;
    setSoraExpression(item.expr, item.label);
    playTypewriter(item.text, 'vnDialogueText');

    if (state.raka.morale < 100) {
        state.raka.morale = Math.min(100, state.raka.morale + 5);
        updateHomeUI();
    }
}

function comfortSoraTea() {
    playSfx('heal');
    if (state.trauma) {
        const oldTrauma = state.trauma;
        state.trauma = null;
        state.raka.morale = Math.min(120, state.raka.morale + 20);
        setSoraExpression('touched', 'Merawat Kakak');
        playTypewriter(`"Aku sudah menyeduhkan teh bunga hangat untuk Kak Raka. Pegang cangkirnya pelan-pelan ya... Syukurlah beban pikiran '${oldTrauma}' Kakak sudah hilang sekarang."`, 'vnDialogueText');
        addBondExp(15);
    } else {
        state.raka.hp = Math.min(state.raka.maxHp, state.raka.hp + 25);
        state.raka.mp = Math.min(state.raka.maxMp, state.raka.mp + 15);
        state.raka.morale = Math.min(120, state.raka.morale + 10);
        setSoraExpression('smile', 'Minum Teh Bersama');
        playTypewriter(`"Aroma teh hangat di meja makan selalu bikin hati tenang ya, Kak Raka. Duduklah sebentar bersamaku sebelum kembali beraktivitas."`, 'vnDialogueText');
        updateHomeUI();
        saveGame();
    }
}

function openCraftModal() {
    playSfx('click');
    renderCraftModal();
    document.getElementById('modalCraft').classList.remove('hidden');
}

function renderCraftModal() {
    document.getElementById('craftMatCount').textContent = state.materials || 0;
    document.getElementById('craftGoldCount').textContent = state.gold || 0;
    document.getElementById('craftActiveCharm').textContent = state.equippedCharm && CHARMS_DB[state.equippedCharm]
        ? CHARMS_DB[state.equippedCharm].name
        : 'Belum Dipasang';

    const charmBox = document.getElementById('charmCraftList');
    charmBox.innerHTML = '';
    Object.values(CHARMS_DB).forEach(ch => {
        const owned = state.charmsOwned.includes(ch.id);
        const equipped = state.equippedCharm === ch.id;
        charmBox.innerHTML += `
            <div class="bg-paper-warm border-2 border-paper-ink p-3 flex flex-col justify-between gap-2">
                <div>
                    <div class="font-mono font-extrabold text-xs">${ch.name}</div>
                    <p class="text-[11px] font-serif text-paper-tone3 mt-1">${ch.desc}</p>
                </div>
                ${owned ? `
                    <button onclick="equipCharm('${ch.id}')" class="${equipped ? 'manga-btn-invert' : 'manga-btn'} w-full py-1.5 font-mono font-bold text-xs">
                        ${equipped ? '✓ TERPASANG' : 'PASANG JIMAT'}
                    </button>
                ` : `
                    <button onclick="craftCharm('${ch.id}')" class="manga-btn w-full py-1.5 font-mono font-bold text-xs">
                        RAJUT (${ch.matCost} Serpihan + ${ch.goldCost} Perak)
                    </button>
                `}
            </div>
        `;
    });

    const decorBox = document.getElementById('decorCraftList');
    decorBox.innerHTML = '';
    Object.values(DECOR_DB).forEach(dc => {
        const owned = state.decorOwned.includes(dc.id);
        decorBox.innerHTML += `
            <div class="bg-paper-warm border-2 border-paper-ink p-3 flex flex-col justify-between gap-2">
                <div>
                    <div class="font-mono font-extrabold text-xs">${dc.name}</div>
                    <p class="text-[11px] font-serif text-paper-tone3 mt-1">${dc.desc}</p>
                </div>
                <button ${owned ? 'disabled' : ''} onclick="craftDecor('${dc.id}')" class="manga-btn w-full py-1.5 font-mono font-bold text-xs">
                    ${owned ? '✓ TERPASANG DI PONDOK' : `BUAT (${dc.matCost} Serpihan + ${dc.goldCost} Perak)`}
                </button>
            </div>
        `;
    });
}

function craftCharm(charmId) {
    const ch = CHARMS_DB[charmId];
    if (!ch) return;
    if ((state.materials || 0) < ch.matCost || state.gold < ch.goldCost) {
        playSfx('hit');
        showCustomAlert("BAHAN BELUM CUKUP", `Dibutuhkan ${ch.matCost} Serpihan Kabut (dari ekspedisi monster) dan ${ch.goldCost} Perak.`);
        return;
    }
    playSfx('heal');
    state.materials -= ch.matCost;
    state.gold -= ch.goldCost;
    if (typeof recordEconomyTx === 'function') recordEconomyTx(`Rajut: ${ch.name}`, -ch.goldCost);
    state.charmsOwned.push(charmId);
    state.equippedCharm = charmId;
    if (typeof recordQuestProgress === 'function') recordQuestProgress('craft_item', null, 1);
    setSoraExpression('cheer', 'Merajut Jimat');
    playTypewriter(`"Jimat ${ch.name} selesai kurajut untuk Kak Raka! Bawalah selalu di saku zirah Kakak ya!"`, 'vnDialogueText');
    addBondExp(25);
    renderCraftModal();
    updateHomeUI();
}

function equipCharm(charmId) {
    playSfx('click');
    state.equippedCharm = charmId;
    renderCraftModal();
    updateHomeUI();
    saveGame();
}

function craftDecor(decorId) {
    const dc = DECOR_DB[decorId];
    if (!dc) return;
    if ((state.materials || 0) < dc.matCost || state.gold < dc.goldCost) {
        playSfx('hit');
        showCustomAlert("BAHAN BELUM CUKUP", `Dibutuhkan ${dc.matCost} Serpihan Kabut dan ${dc.goldCost} Perak untuk menghias pondok.`);
        return;
    }
    playSfx('victory');
    state.materials -= dc.matCost;
    state.gold -= dc.goldCost;
    if (typeof recordEconomyTx === 'function') recordEconomyTx(`Dekor: ${dc.name}`, -dc.goldCost);
    state.decorOwned.push(decorId);
    if (typeof recordQuestProgress === 'function') recordQuestProgress('craft_item', null, 1);

    if (decorId === 'rug') {
        state.raka.maxHp += 15;
        state.raka.hp += 15;
    } else if (decorId === 'flower') {
        state.raka.maxMp += 10;
        state.raka.mp += 10;
    } else if (decorId === 'garland') {
        state.sora.power += 10;
    }

    setSoraExpression('touched', 'Pondok Makin Indah');
    playTypewriter(`"Wah, sekarang ada ${dc.name} di ruangan kita! Pondok kayu kita terasa jauh lebih nyaman dan hidup ya, Kak Raka!"`, 'vnDialogueText');
    addBondExp(30);
    renderCraftModal();
    updateHomeUI();
}

function openDeepTalkModal() {
    playSfx('click');
    const ep = DEEP_TALK_EPISODES[state.talkEpisodeIndex % DEEP_TALK_EPISODES.length];
    setSoraExpression(ep.expr);
    document.getElementById('deepTalkTitle').textContent = ep.title;
    document.getElementById('deepTalkSpeaker').textContent = "SORA (ADIKMU):";
    document.getElementById('deepTalkText').innerText = ep.prompt;

    const wMult = getCurrentWeatherObj().talkMult || 1.0;
    const choicesBox = document.getElementById('deepTalkChoices');
    choicesBox.innerHTML = '';
    ep.choices.forEach((ch, idx) => {
        const finalBond = Math.round(ch.bondGain * wMult);
        const btn = document.createElement('button');
        btn.className = "manga-btn w-full text-left p-3 text-xs sm:text-sm font-semibold flex items-center justify-between gap-2";
        btn.innerHTML = `<span><i class="fa-solid fa-caret-right mr-2"></i>${ch.label}</span><span class="font-mono text-[10px] border border-current px-1.5 py-0.5 shrink-0">+${finalBond} IKATAN</span>`;
        btn.onclick = () => selectDeepTalkChoice(idx);
        choicesBox.appendChild(btn);
    });

    document.getElementById('modalDeepTalk').classList.remove('hidden');
}

function selectDeepTalkChoice(choiceIdx) {
    playSfx('heal');
    const ep = DEEP_TALK_EPISODES[state.talkEpisodeIndex % DEEP_TALK_EPISODES.length];
    const chosen = ep.choices[choiceIdx];
    const wMult = getCurrentWeatherObj().talkMult || 1.0;
    const finalBond = Math.round(chosen.bondGain * wMult);

    setSoraExpression(chosen.replyExpr || 'smile');
    document.getElementById('deepTalkSpeaker').textContent = "BALASAN TULUS SORA:";
    document.getElementById('deepTalkText').innerText = chosen.reply;

    state.raka.morale = 120;
    state.trauma = null; // Deep talk heals all mental fatigue!
    state.sora.activeBlessing = chosen.blessing;
    state.talkEpisodeIndex++;

    const choicesBox = document.getElementById('deepTalkChoices');
    choicesBox.innerHTML = `
        <div class="bg-paper-warm border-2 border-paper-ink p-2.5 text-xs font-mono">
            ★ Semangat Raka pulih ke <strong>120%</strong>, Beban Pikiran Sirna &amp; Doa Adik Aktif: <strong>${chosen.blessing}</strong>
        </div>
        <button onclick="finishDeepTalk(${finalBond})" class="manga-btn-invert w-full py-2.5 font-display font-black text-xs tracking-wider uppercase">
            TERIMA KASIH PADA SORA (+${finalBond} EXP IKATAN)
        </button>
    `;
}

function finishDeepTalk(bondGain) {
    closeModal('modalDeepTalk');
    setSoraExpression('touched', 'Hati Hangat');
    playTypewriter("\"Terima kasih sudah selalu mau berbagi cerita denganku ya, Kak Raka! Sekarang hati kita berdua jauh lebih tenang.\"", 'vnDialogueText');
    advanceTime();
    if (typeof recordQuestProgress === 'function') recordQuestProgress('deep_talk', null, 1);
    addBondExp(bondGain);
}

// Kitchen Modal
function openKitchenModal() {
    playSfx('click');
    renderKitchenItems();
    document.getElementById('modalKitchen').classList.remove('hidden');
}

function renderKitchenItems() {
    const box = document.getElementById('kitchenList');
    box.innerHTML = '';
    Object.values(ITEMS_DB).forEach(item => {
        const owned = state.inventory[item.id] || 0;
        box.innerHTML += `
            <div class="bg-paper-warm border-2 border-paper-ink p-3.5 flex flex-col justify-between gap-3">
                <div>
                    <div class="flex items-center justify-between font-mono">
                        <span class="font-extrabold text-xs sm:text-sm"><i class="fa-solid ${item.icon} mr-1.5"></i>${item.name}</span>
                        <span class="text-xs px-1.5 py-0.5 bg-paper-ink text-paper-light">Stok: ${owned}</span>
                    </div>
                    <p class="text-xs font-serif text-paper-tone3 mt-1.5">${item.desc}</p>
                </div>
                <button onclick="cookItem('${item.id}')" class="manga-btn w-full py-2 px-3 font-mono font-bold text-xs flex items-center justify-between">
                    <span>MASAK BERSAMA</span>
                    <span>${item.cost} PERAK</span>
                </button>
            </div>
        `;
    });
}

function cookItem(itemId) {
    const item = ITEMS_DB[itemId];
    if (state.gold < item.cost) {
        playSfx('hit');
        showCustomAlert("PERAK BELUM CUKUP", "Koin perakmu belum cukup untuk membeli bahan masakan ini.");
        return;
    }
    playSfx('heal');
    state.gold -= item.cost;
    if (typeof recordEconomyTx === 'function') recordEconomyTx(`Masak: ${item.name}`, -item.cost);
    state.inventory[itemId] = (state.inventory[itemId] || 0) + 1;
    if (typeof recordQuestProgress === 'function') recordQuestProgress('cook_item', null, 1);

    if (itemId === 'soup') {
        state.raka.maxHp += 5;
        state.raka.hp = Math.min(state.raka.maxHp, state.raka.hp + 90);
    } else if (itemId === 'bread') {
        state.raka.maxMp += 3;
        state.raka.mp = Math.min(state.raka.maxMp, state.raka.mp + 35);
    } else if (itemId === 'tea') {
        state.raka.hp = Math.min(state.raka.maxHp, state.raka.hp + 65);
        state.raka.mp = Math.min(state.raka.maxMp, state.raka.mp + 25);
    }
    state.raka.morale = Math.min(120, state.raka.morale + 15);

    setSoraExpression('cheer', 'Senang Memasak');
    playTypewriter(`"Harum sekali! ${item.name} buatan kita sudah siap dimasukkan ke tas bekal Kakak!"`, 'vnDialogueText');
    addBondExp(15);
    renderKitchenItems();
    updateHomeUI();
}

// Upgrade Modal
function openUpgradeModal() {
    playSfx('click');
    renderUpgrades();
    document.getElementById('modalUpgrade').classList.remove('hidden');
}

function renderUpgrades() {
    const wCost = state.raka.weaponLv * 65;
    const aCost = state.raka.armorLv * 60;
    const lCost = state.sora.lanternLv * 70;
    const gCost = state.sora.grimoireLv * 75;

    const box = document.getElementById('upgradeList');
    box.innerHTML = `
        <div class="bg-paper-warm border-2 border-paper-ink p-3.5 flex flex-col justify-between gap-3">
            <div>
                <div class="flex justify-between items-center font-mono">
                    <span class="font-extrabold text-xs sm:text-sm"><i class="fa-solid fa-khanda mr-1.5"></i>Pedang Besi Raka</span>
                    <span class="text-xs px-1.5 py-0.5 bg-paper-ink text-paper-light">Lv.${state.raka.weaponLv}</span>
                </div>
                <p class="text-xs font-serif text-paper-tone3 mt-1.5">Asah mata pedang Raka (+6 ATK permanen).</p>
            </div>
            <button onclick="buyUpgrade('weapon', ${wCost})" class="manga-btn w-full py-2 px-3 font-mono font-bold text-xs flex justify-between">
                <span>TEMPA PEDANG</span>
                <span>${wCost} PERAK</span>
            </button>
        </div>

        <div class="bg-paper-warm border-2 border-paper-ink p-3.5 flex flex-col justify-between gap-3">
            <div>
                <div class="flex justify-between items-center font-mono">
                    <span class="font-extrabold text-xs sm:text-sm"><i class="fa-solid fa-shield-halved mr-1.5"></i>Zirah Pelindung</span>
                    <span class="text-xs px-1.5 py-0.5 bg-paper-ink text-paper-light">Lv.${state.raka.armorLv}</span>
                </div>
                <p class="text-xs font-serif text-paper-tone3 mt-1.5">Perkuat pelindung Raka (+25 Max HP &amp; +4 DEF).</p>
            </div>
            <button onclick="buyUpgrade('armor', ${aCost})" class="manga-btn w-full py-2 px-3 font-mono font-bold text-xs flex justify-between">
                <span>PERKUAT ZIRAH</span>
                <span>${aCost} PERAK</span>
            </button>
        </div>

        <div class="bg-paper-warm border-2 border-paper-ink p-3.5 flex flex-col justify-between gap-3">
            <div>
                <div class="flex justify-between items-center font-mono">
                    <span class="font-extrabold text-xs sm:text-sm"><i class="fa-solid fa-fire-flame-simple mr-1.5"></i>Lentera Doa Sora</span>
                    <span class="text-xs px-1.5 py-0.5 bg-paper-ink text-paper-light">Lv.${state.sora.lanternLv}</span>
                </div>
                <p class="text-xs font-serif text-paper-tone3 mt-1.5">Perbesar efek Heal &amp; Perisai Tinta Sora (+12 PWR Support).</p>
            </div>
            <button onclick="buyUpgrade('lantern', ${lCost})" class="manga-btn w-full py-2 px-3 font-mono font-bold text-xs flex justify-between">
                <span>TINGKATKAN LENTERA</span>
                <span>${lCost} PERAK</span>
            </button>
        </div>

        <div class="bg-paper-warm border-2 border-paper-ink p-3.5 flex flex-col justify-between gap-3">
            <div>
                <div class="flex justify-between items-center font-mono">
                    <span class="font-extrabold text-xs sm:text-sm"><i class="fa-solid fa-book-bookmark mr-1.5"></i>Grimoire Taktik Sora</span>
                    <span class="text-xs px-1.5 py-0.5 bg-paper-ink text-paper-light">Lv.${state.sora.grimoireLv}</span>
                </div>
                <p class="text-xs font-serif text-paper-tone3 mt-1.5">Pelajari bab baru bersama (+10 Max MP, +8 PWR &amp; +20 EXP Ikatan).</p>
            </div>
            <button onclick="buyUpgrade('grimoire', ${gCost})" class="manga-btn w-full py-2 px-3 font-mono font-bold text-xs flex justify-between">
                <span>BELAJAR BERSAMA</span>
                <span>${gCost} PERAK</span>
            </button>
        </div>
    `;
}

function buyUpgrade(type, cost) {
    if (state.gold < cost) {
        playSfx('hit');
        showCustomAlert("PERAK BELUM CUKUP", "Kumpulkan lebih banyak perak dari ekspedisi untuk melakukan peningkatan ini.");
        return;
    }
    playSfx('shield');
    state.gold -= cost;
    if (typeof recordEconomyTx === 'function') recordEconomyTx(`Tempa/Riset: ${type}`, -cost);
    if (type === 'weapon') {
        state.raka.weaponLv++;
        state.raka.atk += 6;
    } else if (type === 'armor') {
        state.raka.armorLv++;
        state.raka.maxHp += 25;
        state.raka.hp += 25;
        state.raka.def += 4;
    } else if (type === 'lantern') {
        state.sora.lanternLv++;
        state.sora.power += 12;
    } else if (type === 'grimoire') {
        state.sora.grimoireLv++;
        state.raka.maxMp += 10;
        state.raka.mp += 10;
        state.sora.power += 8;
        addBondExp(20);
    }
    setSoraExpression('focus', 'Riset Selesai');
    playTypewriter("\"Perlengkapan kita sudah semakin tangguh, Kak Raka! Aku juga sudah mencatat mantra pendukung baru di Grimoire-ku.\"", 'vnDialogueText');
    if (typeof recordQuestProgress === 'function') recordQuestProgress('upgrade_gear', null, 1);
    renderUpgrades();
    updateHomeUI();
    saveGame();
}

function restAtHome() {
    playSfx('heal');
    state.day++;
    state.timeIndex = 0;
    rollDailyWeather();
    if (typeof refreshQuestsOnNewDay === 'function') refreshQuestsOnNewDay(state.day);
    const weeklyReport = typeof refreshEconomyOnNewDay === 'function' ? refreshEconomyOnNewDay(state.day) : null;
    const calEventMsg = typeof checkCalendarEventOnNewDay === 'function' ? checkCalendarEventOnNewDay(state.day) : null;
    state.raka.hp = state.raka.maxHp;
    state.raka.mp = state.raka.maxMp;
    state.raka.morale = Math.max(state.decorOwned.includes('flower') ? 110 : 100, state.raka.morale);

    const wObj = getCurrentWeatherObj();
    setSoraExpression('smile', 'Segar Bugar');
    playTypewriter(`"Selamat pagi, Kak Raka! Memasuki Hari ke-${state.day} (${wObj.name}), tubuh dan semangat Kakak sudah pulih. Ayo kita jalani hari ini bersama-sama!"`, 'vnDialogueText');
    updateHomeUI();
    saveGame();
    const extraWeekly = weeklyReport ? `\n\n${weeklyReport}` : '';
    const extraEvent = calEventMsg ? `\n\n${calEventMsg}` : '';
    showCustomAlert(
        `FAJAR HARI KE-${state.day} • ${wObj.name}`,
        `Raka beristirahat dengan tenang di pondok kayu. Seluruh HP, MP, dan Semangat Hati telah pulih!\n\nCuaca Hari Ini: ${wObj.desc}${extraEvent}${extraWeekly}`
    );
}

function openBondJournalModal() {
    playSfx('click');
    const list = document.getElementById('bondMemoriesList');
    list.innerHTML = '';
    DEEP_TALK_EPISODES.forEach((ep, idx) => {
        const unlocked = state.talkEpisodeIndex > idx;
        list.innerHTML += `
            <div class="p-3 border-2 border-paper-ink ${unlocked ? 'bg-paper-light' : 'bg-paper-warm opacity-60'}">
                <div class="flex items-center justify-between font-mono text-xs">
                    <span class="font-extrabold uppercase">${ep.title}</span>
                    <span class="px-1.5 py-0.5 ${unlocked ? 'bg-paper-ink text-paper-light' : 'border border-paper-ink'}">
                        ${unlocked ? '✓ SKETSA TERBUKA' : '🔒 BELUM TERBUKA'}
                    </span>
                </div>
                ${unlocked ? `
                    <div class="my-2 p-2 bg-paper-warm border border-paper-ink font-mono text-[11px] flex items-center gap-3">
                        <div class="w-12 h-12 bg-paper-ink text-paper-light flex items-center justify-center font-display font-black text-xs shrink-0">CG #${idx + 1}</div>
                        <div class="italic font-serif text-xs text-paper-ink">"Catatan Harian Sora: Hari itu Kak Raka mau berbagi cerita denganku di depan lentera. Aku berjanji akan terus menjaganya."</div>
                    </div>
                ` : ''}
                <p class="font-serif text-xs sm:text-sm text-paper-tone3 mt-1">
                    ${unlocked ? ep.prompt.split('\n')[0] : 'Pilih menu Ngobrol & Curhat di Pondok Kayu untuk membuka lembaran sketsa kenangan ini.'}
                </p>
            </div>
        `;
    });
    document.getElementById('modalBondMemories').classList.remove('hidden');
}
