/* ==============================================================
   9. DARK-FANTASY MANGA INK MONSTER ILLUSTRATIONS (SVG)
   ============================================================== */
function getMangaEnemySvg(type) {
    if (type === 'wolf') {
        return `
        <svg width="210" height="175" viewBox="0 0 220 180" class="drop-shadow-[4px_4px_0px_#141311]">
            <!-- Jagged Shadow Aura -->
            <polygon points="110,10 135,35 170,20 160,55 200,70 175,105 205,140 160,150 170,175 110,160 50,175 60,150 15,140 45,105 20,70 60,55 50,20 85,35" fill="#F4F2EC" stroke="#141311" stroke-width="2.5"/>
            <!-- Wolf Head & Fur in Sumi Ink -->
            <path d="M45 140 L62 42 L90 74 L110 52 L130 74 L158 42 L175 140 L140 162 L80 162 Z" fill="#141311" stroke="#141311" stroke-width="2"/>
            <!-- White Manga Hatching Fur Lines -->
            <path d="M75 65 L85 90 M145 65 L135 90 M95 75 L110 95 L125 75" stroke="#F4F2EC" stroke-width="2" fill="none"/>
            <!-- Piercing White Eyes -->
            <polygon points="75,98 98,106 80,114" fill="#F4F2EC"/>
            <polygon points="145,98 122,106 140,114" fill="#F4F2EC"/>
            <!-- Snarling Fangs -->
            <path d="M82 136 L138 136 L130 154 L90 154 Z" fill="#F4F2EC"/>
            <polyline points="86,136 94,148 102,136 110,148 118,136 126,148 134,136" fill="none" stroke="#141311" stroke-width="2.5"/>
        </svg>`;
    } else if (type === 'wraith' || type === 'treant') {
        return `
        <svg width="210" height="180" viewBox="0 0 220 185" class="drop-shadow-[4px_4px_0px_#141311]">
            <circle cx="110" cy="92" r="76" fill="url(#mangaDots)" stroke="#141311" stroke-width="2" stroke-dasharray="6,4"/>
            <path d="M55 175 L68 65 L35 30 L85 48 L110 14 L135 48 L185 30 L152 65 L165 175 Z" fill="#141311" stroke="#F4F2EC" stroke-width="2"/>
            <!-- Hollow Mask Face -->
            <ellipse cx="110" cy="95" rx="36" ry="44" fill="#F4F2EC" stroke="#141311" stroke-width="3"/>
            <circle cx="96" cy="88" r="8" fill="#141311"/>
            <circle cx="124" cy="88" r="8" fill="#141311"/>
            <circle cx="96" cy="88" r="2.5" fill="#F4F2EC"/>
            <circle cx="124" cy="88" r="2.5" fill="#F4F2EC"/>
            <path d="M92 118 L102 110 L110 120 L118 110 L128 118" stroke="#141311" stroke-width="3" fill="none"/>
        </svg>`;
    } else if (type === 'knight' || type === 'gargoyle' || type === 'golem') {
        return `
        <svg width="215" height="185" viewBox="0 0 220 185" class="drop-shadow-[4px_4px_0px_#141311]">
            <!-- Heavy Pauldrons & Armor -->
            <path d="M30 85 L75 55 L145 55 L190 85 L175 175 L45 175 Z" fill="#141311" stroke="#141311" stroke-width="3"/>
            <path d="M45 90 L75 68 L145 68 L175 90 L162 170 L58 170 Z" fill="#E8E5DC" stroke="#141311" stroke-width="2.5"/>
            <!-- Armor Cracks & Crosshatching -->
            <line x1="110" y1="68" x2="110" y2="170" stroke="#141311" stroke-width="3"/>
            <path d="M70 105 L95 125 L82 145" stroke="#141311" stroke-width="2.5" fill="none"/>
            <!-- Horned Greathelm -->
            <path d="M78 28 L60 10 L72 52 L148 52 L160 10 L142 28 L110 20 Z" fill="#141311"/>
            <rect x="80" y="32" width="60" height="52" fill="#F4F2EC" stroke="#141311" stroke-width="3"/>
            <!-- Visor Slits -->
            <rect x="88" y="50" width="44" height="8" fill="#141311"/>
            <line x1="98" y1="64" x2="98" y2="78" stroke="#141311" stroke-width="2.5"/>
            <line x1="110" y1="64" x2="110" y2="78" stroke="#141311" stroke-width="2.5"/>
            <line x1="122" y1="64" x2="122" y2="78" stroke="#141311" stroke-width="2.5"/>
        </svg>`;
    } else if (type === 'mirror') {
        // SECRET BOSS: BAYANGAN CERMIN RAKA
        return `
        <svg width="235" height="195" viewBox="0 0 240 200" class="drop-shadow-[5px_5px_0px_#141311]">
            <polygon points="120,10 198,98 120,190 42,98" fill="url(#mangaDots)" stroke="#141311" stroke-width="2.5"/>
            <polygon points="120,26 180,98 120,174 60,98" fill="#F4F2EC" stroke="#141311" stroke-width="2"/>
            <!-- Dark Mirror Silhouette & Greatsword -->
            <line x1="65" y1="168" x2="178" y2="30" stroke="#141311" stroke-width="10" stroke-linecap="round"/>
            <line x1="65" y1="168" x2="178" y2="30" stroke="#F4F2EC" stroke-width="2"/>
            <path d="M84 176 L92 92 L120 72 L148 92 L156 176 Z" fill="#141311" stroke="#F4F2EC" stroke-width="2"/>
            <circle cx="120" cy="64" r="22" fill="#141311" stroke="#F4F2EC" stroke-width="2.5"/>
            <polygon points="108,60 118,64 109,68" fill="#F4F2EC"/>
            <polygon points="132,60 122,64 131,68" fill="#F4F2EC"/>
            <!-- Cracked Reflection Lines -->
            <path d="M90 36 L112 72 L96 98 M152 142 L134 114 L156 96" stroke="#141311" stroke-width="2" fill="none"/>
        </svg>`;
    } else if (type === 'echo') {
        // ANJING GEMA TINTA
        return `
        <svg width="215" height="175" viewBox="0 0 220 180" class="drop-shadow-[4px_4px_0px_#141311]">
            <circle cx="110" cy="90" r="72" fill="url(#mangaDenseDots)" stroke="#141311" stroke-width="2" stroke-dasharray="5,5"/>
            <path d="M40 135 L58 34 L88 68 L110 38 L132 68 L162 34 L180 135 L142 162 L78 162 Z" fill="#141311" stroke="#F4F2EC" stroke-width="2.5"/>
            <path d="M110 52 L110 156" stroke="#F4F2EC" stroke-width="2" stroke-dasharray="6,4"/>
            <polygon points="74,94 98,100 78,112" fill="#F4F2EC"/>
            <polygon points="146,94 122,100 142,112" fill="#F4F2EC"/>
            <polyline points="82,136 92,148 102,136 110,148 118,136 128,148 138,136" fill="none" stroke="#F4F2EC" stroke-width="2.5"/>
        </svg>`;
    } else {
        // FINAL BOSS: RAJA KABUT KELABU
        return `
        <svg width="235" height="190" viewBox="0 0 240 190" class="drop-shadow-[5px_5px_0px_#141311]">
            <circle cx="120" cy="95" r="84" fill="url(#mangaDenseDots)" stroke="#141311" stroke-width="2.5"/>
            <!-- Crown & Sovereign Cloak -->
            <path d="M35 180 C25 95, 65 35, 120 25 C175 35, 215 95, 205 180 L170 160 L120 182 L70 160 Z" fill="#141311" stroke="#F4F2EC" stroke-width="2.5"/>
            <!-- Jagged Crown of Ink -->
            <polygon points="75,42 90,8 108,35 120,4 132,35 150,8 165,42" fill="#F4F2EC" stroke="#141311" stroke-width="2.5"/>
            <!-- Glowing White Eyes in Abyss -->
            <polygon points="88,78 112,86 92,94" fill="#F4F2EC"/>
            <polygon points="152,78 128,86 148,94" fill="#F4F2EC"/>
            <!-- Core Seal on Chest -->
            <circle cx="120" cy="132" r="22" fill="#F4F2EC" stroke="#141311" stroke-width="3"/>
            <polygon points="120,112 104,142 136,142" fill="#141311"/>
        </svg>`;
    }
}
