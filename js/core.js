/* ==============================================================
   5. CORE RUNTIME STATE, TIME/WEATHER, BOND MATH & HOME UI SYNC
   ============================================================== */
let combat = {
    active: false,
    stageId: 0,
    waveIndex: 0,
    rakaActed: false,
    soraActed: false,
    barrier: 0,
    isGuarding: false,
    atkBuffTurns: 0,
    bondGauge: 0,
    reflexUsed: false,
    dollTriggered: false,
    enemy: {
        name: "",
        hp: 100,
        maxHp: 100,
        atk: 20,
        gold: 30,
        svgType: "wolf",
        isBoss: false,
        exposed: false,
        intent: { type: "normal", label: "Serangan Biasa", dmgMult: 1.0 }
    }
};

function getTimeLabel() {
    const phases = ["Pagi", "Siang", "Sore", "Malam"];
    return phases[state.timeIndex % 4];
}

function getCurrentWeatherObj() {
    return WEATHER_TYPES.find(w => w.id === state.weather) || WEATHER_TYPES[0];
}

function rollDailyWeather() {
    const roll = Math.random();
    if (roll < 0.45) state.weather = 'clear';
    else if (roll < 0.75) state.weather = 'mist';
    else state.weather = 'rain';
}

function advanceTime() {
    state.timeIndex++;
    if (state.timeIndex >= 4) state.timeIndex = 3;
    updateHomeUI();
    saveGame();
}

function addBondExp(amount) {
    state.bondExp += amount;
    let leveledUp = false;
    while (state.bondExp >= state.bondMax) {
        state.bondExp -= state.bondMax;
        state.bondLv++;
        state.bondMax = Math.floor(state.bondMax * 1.35);
        state.raka.maxHp += 22;
        state.raka.hp = state.raka.maxHp;
        state.raka.atk += 4;
        state.raka.def += 2;
        state.sora.power += 8;
        leveledUp = true;
    }
    if (leveledUp) {
        playSfx('victory');
        showCustomAlert(
            `IKATAN NAIK KE LEVEL ${state.bondLv}!`,
            `Ikatan hati Raka & Sora semakin kokoh! Max HP Raka +22, ATK +4, DEF +2, dan Kekuatan Support Sora +8!`
        );
    }
    updateHomeUI();
    saveGame();
}

function getHealAmount() {
    const pwr = typeof getEffectiveSoraPower === 'function' ? getEffectiveSoraPower() : state.sora.power;
    let amt = 38 + pwr * 0.95 + state.bondLv * 6;
    if (typeof hasSkill === 'function' && hasSkill('s_bright_lantern')) amt *= 1.15;
    return Math.floor(amt);
}

function getShieldAmount() {
    const pwr = typeof getEffectiveSoraPower === 'function' ? getEffectiveSoraPower() : state.sora.power;
    let amt = 32 + pwr * 0.9 + state.bondLv * 5;
    if (typeof hasSkill === 'function' && hasSkill('s_ink_ward')) amt *= 1.18;
    return Math.floor(amt);
}

function updateHomeUI() {
    document.getElementById('uiDay').textContent = state.day;
    const phase = getTimeLabel();
    document.getElementById('uiTimePhase').textContent = phase;
    const tIcon = document.getElementById('uiTimeIcon');
    if (phase === 'Pagi' || phase === 'Siang') tIcon.className = 'fa-regular fa-sun';
    else if (phase === 'Sore') tIcon.className = 'fa-solid fa-cloud-sun';
    else tIcon.className = 'fa-solid fa-moon';

    const weatherObj = getCurrentWeatherObj();
    const weatherBadge = document.getElementById('uiWeatherBadge');
    if (weatherBadge) {
        weatherBadge.textContent = weatherObj.name;
        weatherBadge.title = weatherObj.desc;
    }
    const weatherHint = document.getElementById('uiWeatherBonusHint');
    if (weatherHint) {
        weatherHint.textContent = state.weather === 'rain' ? 'HUJAN: 2x EXP CURHAT!' : phase.toUpperCase();
    }

    const rainSvg = document.getElementById('windowRainLines');
    if (rainSvg) {
        if (state.weather === 'rain') rainSvg.classList.remove('hidden');
        else rainSvg.classList.add('hidden');
    }

    // Room decorations visibility
    const rugSvg = document.getElementById('decorRugSvg');
    const flowerSvg = document.getElementById('decorFlowerSvg');
    const garlandSvg = document.getElementById('decorGarlandSvg');
    if (rugSvg) rugSvg.classList.toggle('hidden', !state.decorOwned.includes('rug'));
    if (flowerSvg) flowerSvg.classList.toggle('hidden', !state.decorOwned.includes('flower'));
    if (garlandSvg) garlandSvg.classList.toggle('hidden', !state.decorOwned.includes('garland'));

    const cottageLvEl = document.getElementById('uiCottageLv');
    if (cottageLvEl) cottageLvEl.textContent = 1 + (state.decorOwned ? state.decorOwned.length : 0);

    const roomAtmos = document.getElementById('roomAtmosphereText');
    if (state.weather === 'rain') {
        roomAtmos.textContent = "Rintik hujan deras mengetuk jendela, membuat suasana pondok kayu makin syahdu untuk mengobrol...";
    } else if (phase === 'Pagi' || phase === 'Siang') {
        roomAtmos.textContent = "Cahaya menembus jendela berteralis pondok kayu yang tenang...";
    } else if (phase === 'Sore') {
        roomAtmos.textContent = "Senja turun perlahan, aroma masakan hangat memenuhi ruangan...";
    } else {
        roomAtmos.textContent = "Malam sunyi di luar, namun lentera di meja makan menyala tenang...";
    }

    document.getElementById('uiGold').textContent = state.gold;
    const matEl = document.getElementById('uiMaterials');
    if (matEl) matEl.textContent = state.materials || 0;

    document.getElementById('uiBondLv').textContent = state.bondLv;
    document.getElementById('uiBondExp').textContent = state.bondExp;
    document.getElementById('uiBondMax').textContent = state.bondMax;

    const clearBadge = document.getElementById('badgeWorldClear');
    if (state.worldRestored) clearBadge.classList.remove('hidden');
    else clearBadge.classList.add('hidden');

    document.getElementById('statAtk').textContent = typeof getEffectiveRakaAtk === 'function' ? getEffectiveRakaAtk() : state.raka.atk;
    document.getElementById('statDef').textContent = typeof getEffectiveRakaDef === 'function' ? getEffectiveRakaDef() : state.raka.def;
    document.getElementById('uiHp').textContent = state.raka.hp;
    document.getElementById('uiMaxHp').textContent = state.raka.maxHp;
    document.getElementById('uiMp').textContent = state.raka.mp;
    document.getElementById('uiMaxMp').textContent = state.raka.maxMp;
    document.getElementById('uiMorale').textContent = state.raka.morale;

    // Trauma / Mental Fatigue Banner
    const traumaBanner = document.getElementById('uiTraumaBanner');
    const traumaText = document.getElementById('uiTraumaText');
    if (traumaBanner && traumaText) {
        if (state.trauma) {
            traumaBanner.className = "mb-2 px-2.5 py-1.5 bg-paper-ink text-paper-light border-2 border-paper-ink flex items-center justify-between text-[11px] font-mono";
            traumaText.textContent = `⚠️ ${state.trauma}`;
        } else {
            traumaBanner.className = "mb-2 px-2.5 py-1.5 bg-paper-warm border-2 border-paper-ink flex items-center justify-between text-[11px] font-mono";
            traumaText.textContent = "TENANG & FOKUS";
        }
    }

    document.getElementById('barHomeHp').style.width = `${Math.min(100, (state.raka.hp / state.raka.maxHp) * 100)}%`;
    document.getElementById('barHomeMp').style.width = `${Math.min(100, (state.raka.mp / state.raka.maxMp) * 100)}%`;
    document.getElementById('barHomeMorale').style.width = `${Math.min(100, state.raka.morale)}%`;

    const moraleDesc = document.getElementById('moraleBonusDesc');
    if (state.trauma) {
        moraleDesc.textContent = `"Beban Pikiran aktif (${state.trauma}). Minum Teh atau Curhat dengan Sora!"`;
    } else if (state.raka.morale >= 100) {
        moraleDesc.textContent = "\"Semangat Membara: Bonus DMG +20% & Crit +15%\"";
    } else if (state.raka.morale >= 70) {
        moraleDesc.textContent = "\"Hati Stabil: Bonus DMG +10%\"";
    } else {
        moraleDesc.textContent = "\"Hati Letih: Ajak Sora ngobrol untuk memulihkan semangat!\"";
    }

    document.getElementById('statSoraPwr').textContent = typeof getEffectiveSoraPower === 'function' ? getEffectiveSoraPower() : state.sora.power;
    document.getElementById('uiActiveBlessing').textContent = state.sora.activeBlessing.split('(')[0].trim();

    const charmEl = document.getElementById('uiEquippedCharm');
    if (charmEl) {
        charmEl.textContent = state.equippedCharm && CHARMS_DB[state.equippedCharm]
            ? CHARMS_DB[state.equippedCharm].name
            : 'Belum Dipasang';
    }

    const invBox = document.getElementById('homeInventoryList');
    invBox.innerHTML = '';
    Object.values(ITEMS_DB).forEach(item => {
        const count = state.inventory[item.id] || 0;
        invBox.innerHTML += `
            <div class="bg-paper-warm border border-paper-ink p-1.5 flex flex-col items-center">
                <i class="fa-solid ${item.icon} text-xs mb-0.5"></i>
                <span class="text-[10px] font-bold truncate w-full">${item.name.split(' ')[0]}</span>
                <span class="text-xs font-extrabold">x${count}</span>
            </div>
        `;
    });

    if (typeof updateGuildHeaderBadge === 'function') {
        updateGuildHeaderBadge();
    }
}
