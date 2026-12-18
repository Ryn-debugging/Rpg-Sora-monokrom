/* ==============================================================
   CHARACTER PROGRESSION DATA (FASE 3)
   Static definitions for Equipment (3 slots, 3 rarities)
   and Skill Tree (Raka & Sora, 2 branches each).
   ============================================================== */
const EQUIPMENT_DB = {
    // --- WEAPON SLOT ---
    w_iron: {
        id: 'w_iron',
        slot: 'weapon',
        name: 'Pedang Besi Pondok',
        rarity: 'Umum',
        costGold: 0,
        costMat: 0,
        bonus: { atk: 0, def: 0, maxHp: 0, maxMp: 0, soraPower: 0, critChance: 0 },
        desc: 'Pedang sederhana warisan ayah yang selalu dirawat Raka.'
    },
    w_mist: {
        id: 'w_mist',
        slot: 'weapon',
        name: 'Pedang Belah Kabut',
        rarity: 'Langka',
        costGold: 95,
        costMat: 2,
        bonus: { atk: 10, def: 0, maxHp: 0, maxMp: 0, soraPower: 0, critChance: 0.04 },
        desc: 'Bilah tempaan perak yang ringan dan mudah menembus kabut tebal.'
    },
    w_dawn: {
        id: 'w_dawn',
        slot: 'weapon',
        name: 'Pedang Fajar Putih',
        rarity: 'Istimewa',
        costGold: 220,
        costMat: 4,
        bonus: { atk: 20, def: 2, maxHp: 0, maxMp: 0, soraPower: 0, critChance: 0.08 },
        desc: 'Pedang berlapis cahaya lentera, dirancang membelah kegelapan malam.'
    },

    // --- ARMOR SLOT ---
    a_coat: {
        id: 'a_coat',
        slot: 'armor',
        name: 'Jubah Kain Penjaga',
        rarity: 'Umum',
        costGold: 0,
        costMat: 0,
        bonus: { atk: 0, def: 0, maxHp: 0, maxMp: 0, soraPower: 0, critChance: 0 },
        desc: 'Jubah hangat buatan Sora yang nyaman dipakai patroli harian.'
    },
    a_mail: {
        id: 'a_mail',
        slot: 'armor',
        name: 'Zirah Rantai Perak',
        rarity: 'Langka',
        costGold: 90,
        costMat: 2,
        bonus: { atk: 0, def: 6, maxHp: 30, maxMp: 0, soraPower: 0, critChance: 0 },
        desc: 'Zirah kokoh yang menjaga dada Raka tetap aman saat menangkis.'
    },
    a_aegis: {
        id: 'a_aegis',
        slot: 'armor',
        name: 'Zirah Perisai Fajar',
        rarity: 'Istimewa',
        costGold: 210,
        costMat: 4,
        bonus: { atk: 0, def: 12, maxHp: 60, maxMp: 0, soraPower: 0, critChance: 0 },
        desc: 'Zirah kebanggaan penjaga desa dengan perlindungan berlapis.'
    },

    // --- ACCESSORY SLOT ---
    acc_scarf: {
        id: 'acc_scarf',
        slot: 'accessory',
        name: 'Syal Rajutan Sora',
        rarity: 'Umum',
        costGold: 0,
        costMat: 0,
        bonus: { atk: 0, def: 0, maxHp: 0, maxMp: 0, soraPower: 0, critChance: 0 },
        desc: 'Syal sederhana pengingat kehangatan pondok saat bertugas.'
    },
    acc_ring: {
        id: 'acc_ring',
        slot: 'accessory',
        name: 'Cincin Kompas Perak',
        rarity: 'Langka',
        costGold: 85,
        costMat: 2,
        bonus: { atk: 6, def: 0, maxHp: 0, maxMp: 10, soraPower: 8, critChance: 0 },
        desc: 'Menyelaraskan fokus tebasan Raka dengan doa Lentera Sora.'
    },
    acc_crest: {
        id: 'acc_crest',
        slot: 'accessory',
        name: 'Lencana Ikatan Abadi',
        rarity: 'Istimewa',
        costGold: 195,
        costMat: 4,
        bonus: { atk: 10, def: 3, maxHp: 0, maxMp: 20, soraPower: 14, critChance: 0.05 },
        desc: 'Simbol kerja sama kakak dan adik yang memperkuat seluruh sinergi.'
    }
};

const EQUIPMENT_SLOTS = [
    { id: 'weapon', label: 'Senjata', icon: 'fa-khanda' },
    { id: 'armor', label: 'Zirah', icon: 'fa-shield-halved' },
    { id: 'accessory', label: 'Aksesori', icon: 'fa-ring' }
];

const SKILL_TREE_DB = [
    // --- RAKA: CABANG SERANGAN ---
    {
        id: 'r_slash_mastery',
        owner: 'raka',
        branch: 'Serangan',
        name: 'Tebasan Terlatih',
        spCost: 1,
        requires: null,
        desc: 'Passive: +12% Damage dasar Raka di seluruh pertarungan.'
    },
    {
        id: 'r_crit_edge',
        owner: 'raka',
        branch: 'Serangan',
        name: 'Tajam Fajar',
        spCost: 2,
        requires: 'r_slash_mastery',
        desc: 'Passive: +12% peluang Kritikal & +20% Crit Damage.'
    },
    // --- RAKA: CABANG KETANGGUHAN ---
    {
        id: 'r_iron_will',
        owner: 'raka',
        branch: 'Ketangguhan',
        name: 'Tekad Baja',
        spCost: 1,
        requires: null,
        desc: 'Permanen: +30 Max HP & +4 DEF untuk Raka.'
    },
    {
        id: 'r_counter_stance',
        owner: 'raka',
        branch: 'Ketangguhan',
        name: 'Sikap Balasan',
        spCost: 2,
        requires: 'r_iron_will',
        desc: 'Passive: +12 Barrier tambahan saat Tangkis & pengurangan DMG lebih kuat.'
    },

    // --- SORA: CABANG SIHIR & HEALING ---
    {
        id: 's_bright_lantern',
        owner: 'sora',
        branch: 'Sihir & Heal',
        name: 'Lentera Terang',
        spCost: 1,
        requires: null,
        desc: 'Passive: +15% jumlah pemulihan HP dari skill Obati Luka Sora.'
    },
    {
        id: 's_ink_ward',
        owner: 'sora',
        branch: 'Sihir & Heal',
        name: 'Segel Perisai Tinta',
        spCost: 2,
        requires: 's_bright_lantern',
        desc: 'Passive: +18% kekuatan Perisai Doa Sora.'
    },
    // --- SORA: CABANG SUPPORT & TAKTIK ---
    {
        id: 's_tactical_eye',
        owner: 'sora',
        branch: 'Support Taktik',
        name: 'Mata Taktis',
        spCost: 1,
        requires: null,
        desc: 'Permanen: +10 Power Support Sora (meningkatkan Heal & Shield).'
    },
    {
        id: 's_warm_chorus',
        owner: 'sora',
        branch: 'Support Taktik',
        name: 'Seruan Hangat',
        spCost: 2,
        requires: 's_tactical_eye',
        desc: 'Passive: +5 MP tambahan saat Semangati & +8% Resonansi Ikatan/aksi.'
    }
];
