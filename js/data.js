/* ==============================================================
   3. GAME STATE & DATA DEFINITIONS
   ============================================================== */
const SAVE_KEY = 'MONOCHROME_BOND_MANGA_SAVE_V3';
const LEGACY_SAVE_KEYS = ['MONOCHROME_BOND_MANGA_SAVE_V2', 'MONOCHROME_BOND_MANGA_SAVE_V1'];
const SAVE_VERSION = 7;

const WEATHER_TYPES = [
    { id: 'clear', name: '☀️ TEDUH', desc: 'Udara tenang, lentera menyala stabil.', talkMult: 1.0 },
    { id: 'mist', name: '🌫️ BERKABUT', desc: 'Kabut tebal di luar jendela (+15% Perak dari monster).', talkMult: 1.2 },
    { id: 'rain', name: '🌧️ HUJAN DERAS', desc: 'Hujan mengetuk atap pondok (Bonus 2x EXP Ikatan saat Ngobrol di rumah!).', talkMult: 2.0 }
];

const LUNCHBOX_NOTES = [
    "\"Kak Raka, jangan lupa tarik napas dulu ya sebelum mengayunkan pedang! Aku selalu di belakangmu! —Sora\"",
    "\"Semoga bumbu sup hari ini pas di lidah Kakak! Habiskan ya biar tenaga Kakak pulih penuh! —Sora\"",
    "\"Kalau tangan Kakak mulai lelah, ingatlah kita punya pondok hangat untuk pulang bersama. —Sora\"",
    "\"Aku menyelipkan doa pelindung di lipatan serbet bekal ini. Hati-hati di garis depan ya, Kak! —Sora\""
];

const CHARMS_DB = {
    doll: {
        id: 'doll',
        name: 'Boneka Kain Pelindung',
        matCost: 2,
        goldCost: 40,
        desc: 'Menahan serangan mematikan 1x per ekspedisi (Bertahan di 1 HP + 45 Barrier).'
    },
    ribbon: {
        id: 'ribbon',
        name: 'Pita Doa Lentera',
        matCost: 2,
        goldCost: 45,
        desc: 'Pulihkan +10 HP & +6 MP secara otomatis setiap akhir giliran tempur.'
    },
    bell: {
        id: 'bell',
        name: 'Lonceng Perak Adik',
        matCost: 3,
        goldCost: 60,
        desc: 'Tingkatkan Crit DMG +25% & mulai pertarungan dengan +30% Resonansi Ikatan.'
    }
};

const DECOR_DB = {
    rug: {
        id: 'rug',
        name: 'Karpet Rajutan Hangat',
        matCost: 2,
        goldCost: 50,
        desc: 'Menghangatkan lantai pondok (+15 Max HP Permanen & cegah dingin malam).'
    },
    flower: {
        id: 'flower',
        name: 'Pot Bunga Fajar Putih',
        matCost: 2,
        goldCost: 50,
        desc: 'Mekar di ambang jendela (+10 Max MP & pulihkan +10% Semangat setiap pagi).'
    },
    garland: {
        id: 'garland',
        name: 'Rangkaian Lentera Doa',
        matCost: 3,
        goldCost: 65,
        desc: 'Menghiasi dinding pondok (+10 Power Support Sora & +15 EXP Ikatan).'
    }
};

const defaultState = {
    saveVersion: SAVE_VERSION,
    day: 1,
    timeIndex: 0, // 0: Pagi, 1: Siang, 2: Sore, 3: Malam
    weather: 'clear',
    gold: 120,
    materials: 2,
    bondLv: 1,
    bondExp: 0,
    bondMax: 100,
    talkEpisodeIndex: 0,
    worldRestored: false,
    seenPrologue: false,
    trauma: null, // null or 'Tangan Gemetar (-15% ATK)' / 'Bayang Kabut (-Max MP)'
    charmsOwned: [],
    equippedCharm: null,
    decorOwned: [],
    raka: {
        hp: 180,
        maxHp: 180,
        mp: 60,
        maxMp: 60,
        morale: 100,
        atk: 26,
        def: 12,
        weaponLv: 1,
        armorLv: 1
    },
    sora: {
        power: 32,
        lanternLv: 1,
        grimoireLv: 1,
        activeBlessing: 'Lentera Penjaga (+12% DMG)'
    },
    inventory: {
        soup: 2,
        bread: 1,
        tea: 1
    },
    stagesCleared: [false, false, false, false],
    guild: {
        rp: 0,
        weeklyCycleDay: 1
    },
    npcRelations: {
        kira: 0,
        bima: 0,
        daru: 0,
        lina: 0,
        mira: 0
    },
    npcTalkedToday: [],
    libraryStudiedDay: 0,
    quests: {
        active: [],     // list of quest IDs
        progress: {},   // { [questId]: number }
        claimed: []     // list of claimed quest IDs
    },
    economy: {
        marketStock: {
            buy_material: 4,
            buy_soup: 3,
            buy_bread: 3,
            buy_tea: 2
        },
        marketDay: 1,
        jobsDoneToday: [],
        weeklyIncome: 0,
        weeklyExpense: 0,
        nextUpkeepDay: 8,
        recentLogs: [] // [{ day, label, delta }]
    },
    equipment: {
        owned: ['w_iron', 'a_coat', 'acc_scarf'],
        equipped: {
            weapon: 'w_iron',
            armor: 'a_coat',
            accessory: 'acc_scarf'
        }
    },
    unlockedSkills: [],
    calendarEventsSeen: [],
    story: {
        flags: {},
        completedChapters: [],
        npcStoriesSeen: [],
        unlockedEndings: []
    },
    endgame: {
        ngPlusCount: 0,
        difficulty: 'normal',
        inheritancePoints: 0,
        achievements: []
    }
};

let state = JSON.parse(JSON.stringify(defaultState));

const ITEMS_DB = {
    soup: {
        id: 'soup',
        name: 'Sup Hangat Adik',
        icon: 'fa-bowl-rice',
        cost: 35,
        desc: 'Pulihkan 90 HP, +10% Semangat & tambah +5 Max HP Permanen saat dimasak.',
        combatDesc: '+90 HP, +10% Semangat & Surat Adik'
    },
    bread: {
        id: 'bread',
        name: 'Roti Gandum Madu',
        icon: 'fa-bread-slice',
        cost: 35,
        desc: 'Pulihkan 35 MP, +10% Semangat & tambah +3 Max MP Permanen saat dimasak.',
        combatDesc: '+35 MP, +10% Semangat & Surat Adik'
    },
    tea: {
        id: 'tea',
        name: 'Teh Herba Putih',
        icon: 'fa-mug-hot',
        cost: 50,
        desc: 'Pulihkan 65 HP, 25 MP, hapus Beban Pikiran & +25% Semangat Hati Raka.',
        combatDesc: '+65 HP, +25 MP & Hapus Trauma'
    }
};

const DEEP_TALK_EPISODES = [
    {
        title: "Bab 1: Jubah yang Berdebu Abu",
        expr: "worried",
        prompt: "Sora berlutut di dekat pintu kayu, menepuk-nepuk abu kelabu dari jubah Raka dengan raut wajah cemas namun lembut.\n\n\"Kak Raka... Hari ini langkah kaki Kakak terdengar lebih berat saat membuka pintu. Apa monster di luar sana membuat Kakak terluka?\"",
        choices: [
            {
                label: "\"Tidak apa-apa Sora, begitu melihat senyummu di pintu, lelahku langsung hilang.\"",
                replyExpr: "touched",
                reply: "Wajah Sora merona hangat dan ia tersenyum lega sambil menggenggam lengan Raka.\n\n\"Kakak selalu saja berusaha terlihat tangguh di depanku! Mulai besok, biar lenteraku yang menerangi celah musuh supaya Kakak tidak perlu menahan semuanya sendirian.\"",
                blessing: "Semangat Pelindung (+15% ATK)",
                bondGain: 45
            },
            {
                label: "\"Jujur tadi cukup berat, Sora... Tapi aku bersyukur ada kamu yang menungguku pulang.\"",
                replyExpr: "smile",
                reply: "Sora menepuk punggung tangan Raka dengan penuh kasih sayang.\n\n\"Terima kasih sudah jujur padaku, Kak! Di dalam pondok ini, Kakak boleh melepas zirah dan bersandar padaku. Aku sudah menyiapkan sup hangat untuk Kakak!\"",
                blessing: "Ketulusan Adik (+22 Perisai Awal)",
                bondGain: 50
            }
        ]
    },
    {
        title: "Bab 2: Catatan Pinggir di Grimoire Adik",
        expr: "focus",
        prompt: "Di bawah temaram lentera meja makan, Sora tampak serius menulis catatan taktik di buku Grimoire miliknya dengan pena bulu.\n\n\"Kak Raka, lihat! Aku menggambar sketsa gerakan monster kabut tadi siang supaya besok aku bisa memberi aba-aba titik lemah mereka lebih cepat untuk Kakak!\"",
        choices: [
            {
                label: "\"Kamu luar biasa, Sora. Kamu benar-benar partner taktis terbaikku.\"",
                replyExpr: "cheer",
                reply: "Sora mengangkat kedua tangannya dengan mata berbinar penuh semangat!\n\n\"Hehe, serahkan padaku! Kakak yang menjadi pedang di garis depan, dan aku yang menjadi mata serta perisai doa dari belakang!\"",
                blessing: "Fokus Grimoire (+30% Crit DMG)",
                bondGain: 55
            },
            {
                label: "(Selimuti bahu Sora) \"Jangan begadang terlalu larut, nanti partner terbaikku mengantuk.\"",
                replyExpr: "touched",
                reply: "Sora menarik selimut itu ke bahunya sambil tersenyum hangat.\n\n\"Siap, Kapten Kakak! Kalau begitu aku tutup bukunya sekarang, dan kita minum teh hangat sama-sama ya sebelum tidur!\"",
                blessing: "Hangatnya Pondok (Regen +14 HP/Turn)",
                bondGain: 55
            }
        ]
    },
    {
        title: "Bab 3: Janji di Balik Jendela Hitam-Putih",
        expr: "smile",
        prompt: "Sora menatap keluar jendela berteralis ke arah hutan yang tampak seperti lukisan tinta hitam-putih, lalu menyentuh pita bunga di rambutnya.\n\n\"Kak... Kalau suatu hari nanti Kabut Sunyi ini berhasil kita belah, hal apa yang paling ingin Kakak lakukan bersamaku?\"",
        choices: [
            {
                label: "\"Mengajakmu berjalan-jalan ke padang rumput luas tanpa perlu membawa pedang lagi.\"",
                replyExpr: "touched",
                reply: "Mata Sora berkaca-kaca karena haru bahagia.\n\n\"Janji ya, Kak Raka! Sampai hari itu tiba, aku akan terus menjaga nyala lentera ini tepat di belakang punggung Kakak!\"",
                blessing: "Janji Fajar Putih (+20% Semua Stat)",
                bondGain: 65
            },
            {
                label: "\"Mencicipi semua resep masakan baru yang ingin kamu buat di dapur kita.\"",
                replyExpr: "cheer",
                reply: "Sora tertawa riang hingga suasana pondok kayu terasa begitu hidup.\n\n\"Kalau itu sih aku sudah punya daftarnya! Ayo kita pastikan kita selalu pulang dengan selamat setiap hari!\"",
                blessing: "Berkah Dapur Adik (+15% Max Efek Obat)",
                bondGain: 60
            }
        ]
    },
    {
        title: "Bab 4: Suara Kompas di Tengah Kabut",
        expr: "worried",
        prompt: "Angin malam mengetuk kaca jendela. Sora duduk merapat di samping Raka sambil memeluk Grimoire-nya.\n\n\"Kak Raka... Monster di Jantung Malam Abadi suka membisikkan keputusasaan. Kalau hati Kakak mulai goyah di sana, dengarkan suaraku baik-baik ya!\"",
        choices: [
            {
                label: "\"Suaramu adalah kompas yang selalu menarikku kembali, Sora. Kita pasti menang.\"",
                replyExpr: "cheer",
                reply: "Sora mengangguk mantap dengan tekad bulat.\n\n\"Selama Kakak menggenggam pedang itu, doaku dan suaraku tidak akan pernah putus melindungi Kakak!\"",
                blessing: "Kompas Suara Adik (Kebal Putus Asa)",
                bondGain: 75
            }
        ]
    }
];

const QUICK_SISTER_INTERACTIONS = [
    {
        expr: "smile",
        label: "Senyum Hangat",
        text: "\"Kak Raka, jangan lupa tarik napas dalam-dalam ya. Selama ada Kakak di rumah, pondok kecil kita rasanya seperti istana paling aman di dunia.\""
    },
    {
        expr: "cheer",
        label: "Semangat!",
        text: "\"Semangat, Kak Raka! Kalau ada monster besar yang berani menghalangi jalan Kakak, biar aku yang membuka titik lemahnya dengan Grimoire-ku!\""
    },
    {
        expr: "worried",
        label: "Perhatian",
        text: "\"Kak, bahu Kakak agak tegang tuh... Sini duduk sebentar di dekat meja makan, jangan memaksakan diri kalau stamina Kakak sedang turun ya.\""
    },
    {
        expr: "focus",
        label: "Fokus Taktik",
        text: "\"Aku sudah menghafal pola serangan monster di wilayah berikutnya! Ingat ya Kak, saat musuh bersiap menghantam keras, gunakan Perisai Doa-ku dan Tangkis!\""
    },
    {
        expr: "touched",
        label: "Terharu",
        text: "\"Hehe, terima kasih sudah mengusap kepalaku, Kak Raka... Aku berjanji akan selalu menjadi support system terbaik untuk Kakak!\""
    }
];

const DUNGEON_STAGES = [
    {
        id: 0,
        name: "Hutan Kabut Kelabu",
        subtitle: "Wilayah 1 • Pepohonan Tinta yang Membisu",
        recommended: "Rekomendasi: Ikatan Lv.1+ • Hadiah: ~150 Perak",
        waves: [
            { name: "Serigala Bayangan", hp: 120, atk: 20, gold: 32, svgType: "wolf" },
            { name: "Hantu Kabut Rawa", hp: 160, atk: 26, gold: 42, svgType: "wraith" },
            { name: "BOSS: Treant Akar Tinta", hp: 270, atk: 34, gold: 90, svgType: "treant", isBoss: true }
        ]
    },
    {
        id: 1,
        name: "Benteng Zirah Retak",
        subtitle: "Wilayah 2 • Reruntuhan Menara Kuno",
        recommended: "Rekomendasi: Ikatan Lv.2+ • Hadiah: ~280 Perak",
        waves: [
            { name: "Ksatria Zirah Retak", hp: 215, atk: 34, gold: 58, svgType: "knight" },
            { name: "Gargoyle Sayap Batu", hp: 260, atk: 40, gold: 68, svgType: "gargoyle" },
            { name: "BOSS: Golem Reruntuhan", hp: 430, atk: 50, gold: 160, svgType: "golem", isBoss: true }
        ]
    },
    {
        id: 2,
        name: "Singgasana Malam Abadi",
        subtitle: "Wilayah Akhir • Pusat Kabut Penguras Harapan",
        recommended: "Rekomendasi: Ikatan Lv.4+ • Akhir Kisah",
        waves: [
            { name: "Bayangan Keraguan", hp: 320, atk: 46, gold: 95, svgType: "wraith" },
            { name: "Algojo Zirah Hitam", hp: 380, atk: 54, gold: 115, svgType: "knight" },
            { name: "FINAL BOSS: Raja Kabut Kelabu", hp: 700, atk: 66, gold: 320, svgType: "overlord", isBoss: true }
        ]
    },
    {
        id: 3,
        isSecret: true,
        name: "Celak Hitam Abadi",
        subtitle: "Wilayah Rahasia / NG+ • Gema Cermin Masa Lalu",
        recommended: "Syarat: Tamat / NG+ • Secret Boss",
        waves: [
            { name: "Anjing Gema Tinta", hp: 390, atk: 58, gold: 140, svgType: "echo" },
            { name: "Ksatria Tanpa Nama", hp: 460, atk: 64, gold: 165, svgType: "knight" },
            { name: "SECRET BOSS: Bayangan Cermin Raka", hp: 860, atk: 76, gold: 450, svgType: "mirror", isBoss: true }
        ]
    }
];
