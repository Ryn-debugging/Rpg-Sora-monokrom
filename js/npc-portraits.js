/* ==============================================================
   MONOCHROME MANGA NPC PORTRAITS (SVG)
   Strict palette: #F4F2EC, #E8E5DC, #C8C4B8, #8C887E, #141311
   ============================================================== */
function getNpcPortraitSvg(npcId) {
    const frameOpen = `<svg width="88" height="88" viewBox="0 0 100 100" class="shrink-0 bg-paper-light border-2 border-paper-ink shadow-[2px_2px_0_#141311]">`;
    const frameClose = `</svg>`;
    const bg = `<rect width="100" height="100" fill="#F4F2EC"/><circle cx="50" cy="54" r="38" fill="#E8E5DC" stroke="#141311" stroke-width="1" stroke-dasharray="4,3"/>`;

    if (npcId === 'kira') {
        // Resepsionis Guild: rambut bob rapi, pita kerah, senyum profesional
        return frameOpen + bg + `
            <path d="M22 44 C22 18, 78 18, 78 44 L80 78 L20 78 Z" fill="#141311"/>
            <path d="M28 76 L72 76 L80 100 L20 100 Z" fill="#141311"/>
            <path d="M36 76 L50 90 L64 76 Z" fill="#F4F2EC" stroke="#141311" stroke-width="2"/>
            <polygon points="50,86 41,80 43,92" fill="#141311"/>
            <polygon points="50,86 59,80 57,92" fill="#141311"/>
            <path d="M30 46 C30 24, 70 24, 70 46 C70 67, 59 77, 50 77 C41 77, 30 67, 30 46 Z" fill="#F4F2EC" stroke="#141311" stroke-width="2.5"/>
            <path d="M28 45 C30 22, 70 22, 72 45 C62 34, 56 44, 50 32 C44 44, 38 34, 28 45 Z" fill="#141311"/>
            <ellipse cx="41" cy="54" rx="3.5" ry="4.5" fill="#141311"/><circle cx="40" cy="52" r="1.4" fill="#F4F2EC"/>
            <ellipse cx="59" cy="54" rx="3.5" ry="4.5" fill="#141311"/><circle cx="58" cy="52" r="1.4" fill="#F4F2EC"/>
            <path d="M44 65 Q50 70 56 65" stroke="#141311" stroke-width="2" fill="none" stroke-linecap="round"/>
        ` + frameClose;
    }
    if (npcId === 'bima') {
        // Pedagang Pasar: topi baret/merchant, senyum ceria
        return frameOpen + bg + `
            <path d="M22 78 L78 78 L86 100 L14 100 Z" fill="#C8C4B8" stroke="#141311" stroke-width="2.5"/>
            <path d="M36 78 L50 96 L64 78 Z" fill="#F4F2EC" stroke="#141311" stroke-width="2"/>
            <path d="M30 48 C30 26, 70 26, 70 48 C70 68, 59 78, 50 78 C41 78, 30 68, 30 48 Z" fill="#F4F2EC" stroke="#141311" stroke-width="2.5"/>
            <path d="M18 35 Q50 10 82 35 Q68 42 50 38 Q32 42 18 35 Z" fill="#141311"/>
            <rect x="24" y="34" width="52" height="6" rx="2" fill="#E8E5DC" stroke="#141311" stroke-width="2"/>
            <path d="M37 54 Q41 48 45 54" stroke="#141311" stroke-width="2.5" fill="none" stroke-linecap="round"/>
            <path d="M55 54 Q59 48 63 54" stroke="#141311" stroke-width="2.5" fill="none" stroke-linecap="round"/>
            <path d="M42 64 Q50 72 58 64" stroke="#141311" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        ` + frameClose;
    }
    if (npcId === 'daru') {
        // Pandai Besi: rambut tajam, bandana ikat kepala, alis tegas
        return frameOpen + bg + `
            <path d="M18 80 L82 80 L88 100 L12 100 Z" fill="#141311"/>
            <rect x="40" y="70" width="20" height="14" fill="#F4F2EC" stroke="#141311" stroke-width="2"/>
            <path d="M29 47 C29 25, 71 25, 71 47 C71 67, 59 77, 50 77 C41 77, 29 67, 29 47 Z" fill="#F4F2EC" stroke="#141311" stroke-width="2.5"/>
            <polygon points="24,42 32,16 44,30 50,12 58,30 68,18 76,42" fill="#141311"/>
            <rect x="27" y="34" width="46" height="8" fill="#141311"/>
            <line x1="34" y1="48" x2="46" y2="51" stroke="#141311" stroke-width="3" stroke-linecap="round"/>
            <line x1="66" y1="48" x2="54" y2="51" stroke="#141311" stroke-width="3" stroke-linecap="round"/>
            <circle cx="41" cy="56" r="2.8" fill="#141311"/>
            <circle cx="59" cy="56" r="2.8" fill="#141311"/>
            <line x1="44" y1="67" x2="56" y2="66" stroke="#141311" stroke-width="2.4" stroke-linecap="round"/>
        ` + frameClose;
    }
    if (npcId === 'lina') {
        // Tabib Klinik: kerudung/cap perawat putih dengan lambang silang, rambut lembut
        return frameOpen + bg + `
            <path d="M24 44 C22 24, 78 24, 76 44 L80 86 L20 86 Z" fill="#4A4740"/>
            <path d="M24 78 L76 78 L84 100 L16 100 Z" fill="#F4F2EC" stroke="#141311" stroke-width="2.5"/>
            <path d="M30 47 C30 25, 70 25, 70 47 C70 67, 59 77, 50 77 C41 77, 30 67, 30 47 Z" fill="#F4F2EC" stroke="#141311" stroke-width="2.5"/>
            <polygon points="28,32 50,18 72,32 68,39 32,39" fill="#F4F2EC" stroke="#141311" stroke-width="2"/>
            <path d="M50 23 V33 M45 28 H55" stroke="#141311" stroke-width="2.2"/>
            <path d="M36 55 Q41 51 46 55" stroke="#141311" stroke-width="2.2" fill="none" stroke-linecap="round"/>
            <path d="M54 55 Q59 51 64 55" stroke="#141311" stroke-width="2.2" fill="none" stroke-linecap="round"/>
            <path d="M44 65 Q50 70 56 65" stroke="#141311" stroke-width="2" fill="none" stroke-linecap="round"/>
        ` + frameClose;
    }
    // mira: Pustakawati berkacamata bulat
    return frameOpen + bg + `
        <path d="M22 44 C20 18, 80 18, 78 44 L82 90 L18 90 Z" fill="#141311"/>
        <path d="M26 78 L74 78 L82 100 L18 100 Z" fill="#E8E5DC" stroke="#141311" stroke-width="2.5"/>
        <path d="M30 47 C30 25, 70 25, 70 47 C70 67, 59 77, 50 77 C41 77, 30 67, 30 47 Z" fill="#F4F2EC" stroke="#141311" stroke-width="2.5"/>
        <path d="M28 45 C32 22, 68 22, 72 45 C64 33, 55 43, 50 34 C44 43, 36 33, 28 45 Z" fill="#141311"/>
        <circle cx="40" cy="54" r="7" fill="none" stroke="#141311" stroke-width="2"/>
        <circle cx="60" cy="54" r="7" fill="none" stroke="#141311" stroke-width="2"/>
        <line x1="47" y1="54" x2="53" y2="54" stroke="#141311" stroke-width="2"/>
        <circle cx="40" cy="54" r="2.2" fill="#141311"/>
        <circle cx="60" cy="54" r="2.2" fill="#141311"/>
        <path d="M45 66 Q50 69 55 66" stroke="#141311" stroke-width="2" fill="none" stroke-linecap="round"/>
    ` + frameClose;
}
