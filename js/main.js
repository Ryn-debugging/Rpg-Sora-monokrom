/* ==============================================================
   10. MODAL & ALERT HELPERS
   ============================================================== */
function openPrologueModal() {
    playSfx('click');
    document.getElementById('modalPrologue').classList.remove('hidden');
}

function closeModal(id) {
    playSfx('click');
    document.getElementById(id).classList.add('hidden');
}

function showCustomAlert(title, message, isConfirm = false, onConfirm = null) {
    document.getElementById('alertTitle').textContent = title;
    document.getElementById('alertMessage').innerText = message;
    const btnBox = document.getElementById('alertButtons');

    if (isConfirm && onConfirm) {
        btnBox.innerHTML = `
            <button onclick="closeModal('modalAlert')" class="manga-btn px-4 py-2 font-mono font-bold text-xs">BATAL</button>
            <button id="btnConfirmAction" class="manga-btn-invert px-5 py-2 font-mono font-bold text-xs">YA, ULANGI</button>
        `;
        document.getElementById('btnConfirmAction').onclick = () => {
            closeModal('modalAlert');
            onConfirm();
        };
    } else {
        btnBox.innerHTML = `
            <button onclick="closeModal('modalAlert')" class="manga-btn-invert px-6 py-2 font-mono font-bold text-xs uppercase">MENGERTI</button>
        `;
    }

    document.getElementById('modalAlert').classList.remove('hidden');
}

/* ==============================================================
   11. GLOBAL WINDOW EXPORTS & INITIALIZATION ON WINDOW LOAD
   ============================================================== */
Object.assign(window, {
    toggleAudio,
    completeTypewriter,
    setSoraExpression,
    confirmResetSave,
    triggerSisterPat,
    comfortSoraTea,
    openDeepTalkModal,
    selectDeepTalkChoice,
    finishDeepTalk,
    openKitchenModal,
    cookItem,
    openUpgradeModal,
    buyUpgrade,
    openCraftModal,
    craftCharm,
    equipCharm,
    craftDecor,
    restAtHome,
    openBondJournalModal,
    openDungeonSelectModal,
    startDungeon,
    useSoraSkill,
    useRakaAction,
    executeUltimateBond,
    openCombatItemModal,
    consumeCombatItem,
    retreatToHome,
    openPrologueModal,
    closeModal,
    openWorldMapModal,
    visitLocation,
    backToWorldMap,
    talkToNpc,
    buyMarketItem,
    useClinicService,
    studyAtLibrary,
    openGuildBoardModal,
    switchGuildQuestTab,
    acceptQuest,
    abandonQuest,
    claimQuest,
    openEconomyModal,
    switchEconomyTab,
    doOddJob,
    openProgressionModal,
    switchProgressionTab,
    buyEquipment,
    equipItem,
    unlockSkillNode,
    openCalendarModal,
    openStoryModal,
    switchStoryTab,
    selectChapterChoice,
    triggerNpcSideStory,
    openEndgameModal,
    switchEndgameTab,
    setGameDifficulty,
    confirmStartNewGamePlus,
    exportSaveJSON,
    importSaveJSON
});

window.onload = function () {
    loadGame();
    updateHomeUI();
    setSoraExpression('smile', 'Senyum Hangat');
    playTypewriter(
        "\"Selamat datang pulang, Kak Raka! Dunia di luar memang masih tertutup kabut hitam-putih, tapi selama Kakak pulang dengan selamat, pondok kita akan selalu hangat.\"",
        'vnDialogueText'
    );

    if (!state.seenPrologue) {
        state.seenPrologue = true;
        saveGame();
        openPrologueModal();
    }
};
