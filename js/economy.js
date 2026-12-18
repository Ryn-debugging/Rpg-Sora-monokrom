/* ==============================================================
   ECONOMY & DAILY LIFE SYSTEM (FASE 2)
   Dynamic Market Pricing & Stock, Odd Jobs, Weekly Upkeep,
   Guild Weekly Stipend, and Weekly Cashflow Ledger.
   ============================================================== */
let currentEconomyTab = 'jobs';

function ensureEconomyState() {
    if (!state.economy || typeof state.economy !== 'object') {
        state.economy = {
            marketStock: { buy_material: 4, buy_soup: 3, buy_bread: 3, buy_tea: 2 },
            marketDay: state.day || 1,
            jobsDoneToday: [],
            weeklyIncome: 0,
            weeklyExpense: 0,
            nextUpkeepDay: (state.day || 1) + 7,
            recentLogs: []
        };
    }
    if (!state.economy.marketStock || typeof state.economy.marketStock !== 'object') {
        state.economy.marketStock = { buy_material: 4, buy_soup: 3, buy_bread: 3, buy_tea: 2 };
    }
    if (!Array.isArray(state.economy.jobsDoneToday)) state.economy.jobsDoneToday = [];
    if (!Array.isArray(state.economy.recentLogs)) state.economy.recentLogs = [];
    if (typeof state.economy.weeklyIncome !== 'number') state.economy.weeklyIncome = 0;
    if (typeof state.economy.weeklyExpense !== 'number') state.economy.weeklyExpense = 0;
    if (typeof state.economy.nextUpkeepDay !== 'number') state.economy.nextUpkeepDay = (state.day || 1) + 7;
}

function recordEconomyTx(label, delta) {
    ensureEconomyState();
    const amount = Math.round(Number(delta) || 0);
    if (amount === 0) return;

    if (amount > 0) state.economy.weeklyIncome += amount;
    else state.economy.weeklyExpense += Math.abs(amount);

    state.economy.recentLogs.unshift({
        day: state.day || 1,
        label: String(label || 'Transaksi').slice(0, 48),
        delta: amount
    });
    if (state.economy.recentLogs.length > 6) {
        state.economy.recentLogs.length = 6;
    }
}

function getDynamicMarketPrice(stockItem) {
    let mult = 1.0;
    if (state.weather === 'mist') {
        mult = stockItem.kind === 'material' ? 1.2 : 1.0;
    } else if (state.weather === 'rain') {
        mult = stockItem.kind === 'material' ? 0.9 : 1.15;
    }
    // Sedikit diskon jika sudah sangat akrab dengan Bima
    const bimaRel = (state.npcRelations && state.npcRelations.bima) || 0;
    if (bimaRel >= 70) mult *= 0.9;

    return Math.max(10, Math.round(stockItem.cost * mult));
}

function getMarketPriceNote() {
    if (state.weather === 'mist') return 'Cuaca Berkabut: Serpihan +20%';
    if (state.weather === 'rain') return 'Hujan Deras: Bekal +15%, Serpihan -10%';
    return 'Cuaca Teduh: Harga Normal';
}

function getMarketStockLeft(stockId) {
    ensureEconomyState();
    const def = MARKET_STOCK.find(s => s.id === stockId);
    const maxStock = def ? (def.baseStock || 3) : 3;
    if (typeof state.economy.marketStock[stockId] !== 'number') {
        state.economy.marketStock[stockId] = maxStock;
    }
    return Math.max(0, state.economy.marketStock[stockId]);
}

function decrementMarketStock(stockId) {
    ensureEconomyState();
    const left = getMarketStockLeft(stockId);
    state.economy.marketStock[stockId] = Math.max(0, left - 1);
}

function getWeeklyUpkeepAmount() {
    let cost = typeof WEEKLY_UPKEEP_BASE === 'number' ? WEEKLY_UPKEEP_BASE : 60;
    if (Array.isArray(state.decorOwned) && state.decorOwned.includes('rug')) cost -= 10;
    if (Array.isArray(state.decorOwned) && state.decorOwned.includes('garland')) cost -= 10;
    return Math.max(25, cost);
}

function getWeeklyStipendAmount() {
    if (typeof getCurrentGuildRankInfo !== 'function') return 20;
    const { index } = getCurrentGuildRankInfo();
    return (typeof GUILD_WEEKLY_STIPENDS !== 'undefined' && GUILD_WEEKLY_STIPENDS[index]) || 20;
}

/**
 * Dipanggil dari restAtHome() setiap ganti hari.
 * Mengembalikan string ringkasan mingguan (atau null jika belum hari tagihan).
 */
function refreshEconomyOnNewDay(newDay) {
    ensureEconomyState();
    state.economy.jobsDoneToday = [];
    state.economy.marketDay = newDay;
    MARKET_STOCK.forEach(item => {
        state.economy.marketStock[item.id] = item.baseStock || 3;
    });

    if (newDay < state.economy.nextUpkeepDay) {
        return null;
    }

    const prevIncome = state.economy.weeklyIncome;
    const prevExpense = state.economy.weeklyExpense;
    const stipend = getWeeklyStipendAmount();
    const upkeep = getWeeklyUpkeepAmount();

    // Reset periode mingguan berikutnya
    state.economy.nextUpkeepDay = newDay + 7;
    state.economy.weeklyIncome = 0;
    state.economy.weeklyExpense = 0;

    // 1. Gaji mingguan dari Guild Hall
    state.gold += stipend;
    recordEconomyTx('Gaji Mingguan Guild', stipend);

    // 2. Biaya makan, minyak lentera & perawatan pondok
    let upkeepMsg = '';
    if (state.gold >= upkeep) {
        state.gold -= upkeep;
        recordEconomyTx('Perawatan Pondok Mingguan', -upkeep);
        state.raka.morale = Math.min(120, state.raka.morale + 10);
        addBondExp(10);
        upkeepMsg = `Perawatan pondok lunas (-${upkeep} Perak). Rumah hangat (+10% Morale, +10 EXP Ikatan).`;
    } else {
        const paid = state.gold;
        state.gold = 0;
        if (paid > 0) recordEconomyTx('Perawatan Pondok (Sebagian)', -paid);
        state.raka.morale = Math.max(0, state.raka.morale - 15);
        state.trauma = 'Lelah Menghemat (-15% ATK)';
        upkeepMsg = `Perak belum cukup untuk perawatan penuh (${upkeep}P). Dibayar ${paid}P, Morale -15% & muncul kelelahan.`;
    }

    return `LAPORAN MINGGUAN:\n• Pemasukan lalu: +${prevIncome}P | Pengeluaran lalu: -${prevExpense}P\n• Gaji Guild: +${stipend} Perak\n• ${upkeepMsg}`;
}

/* ==============================================================
   ODD JOBS (PEKERJAAN SAMBILAN)
   ============================================================== */
function doOddJob(jobId) {
    ensureEconomyState();
    const job = ODD_JOBS_DB.find(j => j.id === jobId);
    if (!job) return;

    if (state.economy.jobsDoneToday.includes(jobId)) {
        showCustomAlert('SUDAH DIKERJAKAN', `Pekerjaan "${job.name}" sudah selesai hari ini. Coba lagi besok pagi!`);
        return;
    }
    if (job.hpCost > 0 && state.raka.hp <= job.hpCost) {
        showCustomAlert('STAMINA KURANG', `HP Raka perlu lebih dari ${job.hpCost} untuk melakukan "${job.name}".`);
        return;
    }
    if (job.mpCost > 0 && state.raka.mp < job.mpCost) {
        showCustomAlert('FOKUS KURANG', `MP Raka perlu minimal ${job.mpCost} untuk melakukan "${job.name}".`);
        return;
    }

    playSfx('victory');
    state.raka.hp = Math.max(1, state.raka.hp - job.hpCost);
    state.raka.mp = Math.max(0, state.raka.mp - job.mpCost);
    state.gold += job.pay;
    state.economy.jobsDoneToday.push(jobId);
    recordEconomyTx(`Kerja: ${job.name}`, job.pay);

    let extraMsg = '';
    if (job.id === 'job_guard' && typeof addGuildRp === 'function') {
        addGuildRp(10);
        extraMsg = ' (+10 RP Guild)';
    } else if (job.id === 'job_market' && state.npcRelations) {
        state.npcRelations.bima = Math.min(100, (state.npcRelations.bima || 0) + 6);
        extraMsg = ' (+6 Hubungan Bima)';
    } else if (job.id === 'job_smith') {
        addBondExp(10);
        extraMsg = ' (+10 EXP Ikatan)';
    } else if (job.id === 'job_clinic' && state.npcRelations) {
        state.npcRelations.lina = Math.min(100, (state.npcRelations.lina || 0) + 6);
        if ((state.inventory.tea || 0) === 0) {
            state.inventory.tea = 1;
            extraMsg = ' (+6 Hubungan Lina & +1 Teh Herba!)';
        } else {
            extraMsg = ' (+6 Hubungan Lina)';
        }
    }

    advanceTime();
    updateHomeUI();
    saveGame();
    renderEconomyModal();

    showCustomAlert(
        `KERJA SELESAI: ${job.name.toUpperCase()}`,
        `Upah diterima: +${job.pay} Perak${extraMsg}\nWaktu berlalu 1 fase.`
    );
}

/* ==============================================================
   ECONOMY & ODD JOBS MODAL
   ============================================================== */
function openEconomyModal(tab = null) {
    ensureEconomyState();
    if (tab) currentEconomyTab = tab;
    playSfx('click');
    renderEconomyModal();
    document.getElementById('modalEconomy').classList.remove('hidden');
}

function switchEconomyTab(tab) {
    currentEconomyTab = tab;
    playSfx('click');
    renderEconomyModal();
}

function renderEconomyModal() {
    ensureEconomyState();
    const daysLeft = Math.max(0, state.economy.nextUpkeepDay - state.day);
    const summaryEl = document.getElementById('economyHeaderSummary');
    if (summaryEl) {
        summaryEl.textContent = `Saldo: ${state.gold}P • Tagihan Pondok: ${getWeeklyUpkeepAmount()}P (${daysLeft} hari lagi) • Gaji Guild: +${getWeeklyStipendAmount()}P/mgg`;
    }

    ['jobs', 'ledger'].forEach(t => {
        const btn = document.getElementById(`ecoTab_${t}`);
        if (!btn) return;
        btn.className = t === currentEconomyTab
            ? 'manga-btn-invert px-3 py-1.5 font-mono font-bold text-xs uppercase'
            : 'manga-btn px-3 py-1.5 font-mono font-bold text-xs uppercase';
    });

    const bodyEl = document.getElementById('economyModalBody');
    if (!bodyEl) return;

    if (currentEconomyTab === 'jobs') {
        let html = `<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">`;
        ODD_JOBS_DB.forEach(job => {
            const done = state.economy.jobsDoneToday.includes(job.id);
            const costParts = [];
            if (job.hpCost > 0) costParts.push(`-${job.hpCost} HP`);
            if (job.mpCost > 0) costParts.push(`-${job.mpCost} MP`);
            costParts.push('1 Fase Waktu');
            html += `
                <div class="bg-paper-light border-2 border-paper-ink p-3 flex flex-col justify-between gap-2.5">
                    <div>
                        <div class="flex items-center justify-between gap-2 font-mono text-xs">
                            <span class="font-extrabold"><i class="fa-solid ${job.icon} mr-1"></i>${job.name}</span>
                            <span class="bg-paper-ink text-paper-light px-1.5 py-0.5 text-[10px] shrink-0">+${job.pay}P</span>
                        </div>
                        <p class="font-serif text-xs text-paper-tone3 mt-1 leading-snug">${job.desc}</p>
                        <div class="font-mono text-[11px] mt-1.5 space-y-0.5">
                            <div>Biaya: <strong>${costParts.join(' • ')}</strong></div>
                            <div>Bonus: <strong>${job.bonusLabel}</strong></div>
                        </div>
                    </div>
                    <button onclick="doOddJob('${job.id}')" ${done ? 'disabled' : ''} class="manga-btn w-full py-1.5 font-mono font-bold text-[11px]">
                        ${done ? '✓ SELESAI HARI INI' : 'KERJAKAN SEKARANG'}
                    </button>
                </div>
            `;
        });
        html += `</div>`;
        bodyEl.innerHTML = html;
    } else {
        const net = state.economy.weeklyIncome - state.economy.weeklyExpense;
        const netSign = net >= 0 ? '+' : '';
        const logsHtml = state.economy.recentLogs.length > 0
            ? state.economy.recentLogs.map(log => {
                const sign = log.delta >= 0 ? '+' : '';
                return `
                    <div class="flex items-center justify-between border-b border-paper-ink/20 py-1.5 text-xs font-mono">
                        <span><span class="opacity-65 mr-1.5">H${log.day}</span>${log.label}</span>
                        <span class="font-extrabold">${sign}${log.delta}P</span>
                    </div>
                `;
            }).join('')
            : `<p class="font-serif text-xs text-paper-tone3 italic py-2">Belum ada transaksi tercatat minggu ini.</p>`;

        bodyEl.innerHTML = `
            <div class="space-y-3">
                <div class="grid grid-cols-3 gap-2 text-center font-mono text-xs">
                    <div class="bg-paper-warm border-2 border-paper-ink p-2.5">
                        <div class="text-[10px] opacity-75">PEMASUKAN</div>
                        <div class="font-extrabold text-sm mt-0.5">+${state.economy.weeklyIncome}P</div>
                    </div>
                    <div class="bg-paper-warm border-2 border-paper-ink p-2.5">
                        <div class="text-[10px] opacity-75">PENGELUARAN</div>
                        <div class="font-extrabold text-sm mt-0.5">-${state.economy.weeklyExpense}P</div>
                    </div>
                    <div class="bg-paper-ink text-paper-light border-2 border-paper-ink p-2.5">
                        <div class="text-[10px] opacity-80">SELISIH</div>
                        <div class="font-extrabold text-sm mt-0.5">${netSign}${net}P</div>
                    </div>
                </div>
                <div class="bg-paper-light border-2 border-paper-ink p-3">
                    <div class="font-mono font-extrabold text-xs uppercase border-b-2 border-paper-ink pb-1 mb-1">
                        Riwayat Transaksi Terakhir
                    </div>
                    ${logsHtml}
                </div>
                <div class="bg-paper-warm border border-paper-ink p-2.5 font-serif text-xs text-paper-tone3">
                    Status Pasar Hari Ini: <strong>${getMarketPriceNote()}</strong>.
                    Dekorasi pondok (<em>Karpet</em> / <em>Lentera Doa</em>) mengurangi biaya perawatan mingguan masing-masing -10 Perak.
                </div>
            </div>
        `;
    }
}
