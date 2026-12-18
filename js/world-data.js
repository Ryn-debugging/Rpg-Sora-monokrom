/* ==============================================================
   WORLD & GUILD DATA DEFINITIONS (FASE 1)
   Static read-only databases for Town Locations, NPCs,
   Guild Ranks (F-S), and Quest Board (Daily/Weekly/Story).
   ============================================================== */
const TOWN_LOCATIONS = [
    {
        id: 'guild',
        name: 'Guild Hall Kabut Putih',
        shortName: 'Guild Hall',
        icon: 'fa-shield-halved',
        npcId: 'kira',
        tag: 'PUSAT MISI',
        desc: 'Markas para petualang. Ambil misi harian, mingguan, dan cerita untuk menaikkan Rank Guild (F–S).'
    },
    {
        id: 'market',
        name: 'Pasar Lentera Tua',
        shortName: 'Market',
        icon: 'fa-store',
        npcId: 'bima',
        tag: 'PERDAGANGAN',
        desc: 'Lapak logistik di jantung desa. Beli Serpihan Kabut dan bekal siap santap dengan Perak.'
    },
    {
        id: 'blacksmith',
        name: 'Bengkel Besi Daru',
        shortName: 'Blacksmith',
        icon: 'fa-hammer',
        npcId: 'daru',
        tag: 'TEMPA',
        desc: 'Tungku hangat tempat mengasah pedang Raka, memperkuat zirah, dan meneliti perlengkapan ekspedisi.'
    },
    {
        id: 'clinic',
        name: 'Klinik Daun Putih',
        shortName: 'Clinic',
        icon: 'fa-notes-medical',
        npcId: 'lina',
        tag: 'PEMULIHAN',
        desc: 'Klinik kecil yang tenang untuk merawat luka fisik dan meredakan beban pikiran akibat kabut.'
    },
    {
        id: 'library',
        name: 'Perpustakaan Arsip Tinta',
        shortName: 'Library',
        icon: 'fa-book-open',
        npcId: 'mira',
        tag: 'ARSIP',
        desc: 'Rak buku kuno berisi catatan monster, sejarah Kabut Tinta Sunyi, dan ilmu taktik.'
    }
];

const GUILD_RANKS = [
    { rank: 'F', name: 'Pemula', minRp: 0, bonusText: 'Akses Papan Misi Dasar' },
    { rank: 'E', name: 'Penjelajah', minRp: 60, bonusText: 'Bonus +5 Perak/quest harian' },
    { rank: 'D', name: 'Penjaga', minRp: 150, bonusText: 'Bonus +10 Perak/quest harian' },
    { rank: 'C', name: 'Veteran', minRp: 280, bonusText: 'Bonus +15 Perak/quest harian' },
    { rank: 'B', name: 'Pelindung', minRp: 450, bonusText: 'Bonus +25 Perak/quest harian' },
    { rank: 'A', name: 'Pahlawan', minRp: 680, bonusText: 'Bonus +35 Perak/quest harian' },
    { rank: 'S', name: 'Legenda Fajar', minRp: 960, bonusText: 'Gelar Tertinggi Guild!' }
];

const NPCS_DB = {
    kira: {
        id: 'kira',
        name: 'Kira',
        role: 'Resepsionis Guild',
        icon: 'fa-clipboard-list',
        greetings: {
            low: '"Selamat datang di Guild Hall, Raka. Papan misi baru sudah kupasang—pilih sesuai kesiapanmu dan Sora ya."',
            mid: '"Oh, Raka! Catatan misimu makin rapi belakangan ini. Sora pasti bangga punya kakak sekuat dirimu."',
            high: '"Raka, semua anggota guild membicarakan kerja samamu dengan Sora. Selama kalian berdua ada di sini, desa ini tenang."',
            rain: '"Hujan deras di luar... Jangan lupa keringkan jubahmu dulu sebelum membaca papan misi, Raka."'
        }
    },
    bima: {
        id: 'bima',
        name: 'Bima',
        role: 'Pedagang Pasar',
        icon: 'fa-coins',
        greetings: {
            low: '"Mampir, mampir! Stok Serpihan Kabut dan bekal hangat masih ada untuk para petualang."',
            mid: '"Pelanggan setiaku datang! Kuberi harga jujur supaya perjalananmu dengan Sora makin lancar."',
            high: '"Kalau untuk Raka dan Sora, barang terbaik selalu kusisihkan paling depan!"',
            rain: '"Sepi begini paling enak minum teh panas. Kalau butuh bekal cepat, ambil saja di lapakku."'
        }
    },
    daru: {
        id: 'daru',
        name: 'Daru',
        role: 'Pandai Besi',
        icon: 'fa-gavel',
        greetings: {
            low: '"Hmph. Pedangmu masih layak dipakai, tapi kalau mau menembus kabut lebih dalam, harus sering diasah."',
            mid: '"Kualitas tebasanmu makin tajam, nak. Terus rawat senjatamu seperti kamu menjaga adikmu."',
            high: '"Seumur hidupku menempa besi, jarang kulihat tekad sebersih milikmu. Meja tempaku selalu terbuka!"',
            rain: '"Bara tungku terasa lebih hangat saat hujan. Ayo periksa mata pedangmu."'
        }
    },
    lina: {
        id: 'lina',
        name: 'Lina',
        role: 'Tabib Klinik',
        icon: 'fa-kit-medical',
        greetings: {
            low: '"Jangan menahan luka sendirian, Raka. Klinik Daun Putih selalu siap merawatmu."',
            mid: '"Syukurlah kondisi fisikmu cukup baik hari ini. Sampaikan salam hangatku untuk Sora juga ya."',
            high: '"Kamu sudah menjaga begitu banyak orang di luar sana. Di sini, izinkan aku yang menjagamu sebentar."',
            rain: '"Udara lembap bikin tubuh cepat letih. Kalau kepalamu terasa berat, istirahat di sini dulu ya."'
        }
    },
    mira: {
        id: 'mira',
        name: 'Mira',
        role: 'Pustakawati Arsip',
        icon: 'fa-glasses',
        greetings: {
            low: '"Ssst... tapi kamu boleh bicara pelan. Semua arsip tentang monster kabut kusimpan di rak utara."',
            mid: '"Aku menemukan catatan lama soal sihir lentera. Mungkin Sora akan menyukainya juga."',
            high: '"Setiap kali kamu pulang membawa cerita baru, rasaku halaman sejarah desa ini ikut hidup kembali."',
            rain: '"Suara hujan di atap perpustakaan... waktu terbaik untuk membaca catatan taktik, bukan?"'
        }
    }
};

// 15 Quest sesuai target MVP Fase 1 (5 Harian, 5 Mingguan, 5 Cerita)
const QUESTS_DB = [
    // --- HARIAN (5) ---
    {
        id: 'd_hunt_1',
        category: 'daily',
        title: 'Patroli Pinggir Hutan',
        desc: 'Kalahkan 1 monster kabut di ekspedisi mana pun.',
        event: 'defeat_enemy',
        target: 1,
        rewardGold: 35,
        rewardMat: 1,
        rewardRp: 18
    },
    {
        id: 'd_talk_sora',
        category: 'daily',
        title: 'Waktu Tenang Bersama Sora',
        desc: 'Lakukan 1x Ngobrol & Pulihkan Batin (Deep Talk) di pondok.',
        event: 'deep_talk',
        target: 1,
        rewardGold: 25,
        rewardMat: 0,
        rewardRp: 15
    },
    {
        id: 'd_cook_1',
        category: 'daily',
        title: 'Bekal Hangat Hari Ini',
        desc: 'Masak 1 bekal di Dapur Pondok bersama Sora.',
        event: 'cook_item',
        target: 1,
        rewardGold: 20,
        rewardMat: 1,
        rewardRp: 12
    },
    {
        id: 'd_visit_town',
        category: 'daily',
        title: 'Sapa Warga Desa',
        desc: 'Ajak bicara 2 NPC berbeda di lokasi kota.',
        event: 'talk_npc',
        target: 2,
        rewardGold: 30,
        rewardMat: 0,
        rewardRp: 15
    },
    {
        id: 'd_study_lib',
        category: 'daily',
        title: 'Riset Catatan Kabut',
        desc: 'Baca arsip taktik 1x di Perpustakaan Arsip Tinta.',
        event: 'study_library',
        target: 1,
        rewardGold: 25,
        rewardMat: 1,
        rewardRp: 15
    },

    // --- MINGGUAN (5) ---
    {
        id: 'w_hunt_5',
        category: 'weekly',
        title: 'Pembersihan Jalur Utara',
        desc: 'Kalahkan total 5 monster kabut.',
        event: 'defeat_enemy',
        target: 5,
        rewardGold: 110,
        rewardMat: 2,
        rewardRp: 55
    },
    {
        id: 'w_boss_1',
        category: 'weekly',
        title: 'Buruan Pemimpin Kabut',
        desc: 'Kalahkan 1 BOSS di akhir wilayah ekspedisi.',
        event: 'defeat_boss',
        target: 1,
        rewardGold: 130,
        rewardMat: 3,
        rewardRp: 65
    },
    {
        id: 'w_craft_2',
        category: 'weekly',
        title: 'Kerajinan Tangan Pondok',
        desc: 'Buat 2 Jimat Pelindung atau Dekorasi Pondok.',
        event: 'craft_item',
        target: 2,
        rewardGold: 90,
        rewardMat: 2,
        rewardRp: 45
    },
    {
        id: 'w_upgrade_1',
        category: 'weekly',
        title: 'Perawatan Peralatan',
        desc: 'Lakukan 1x Upgrade Tempa atau Grimoire.',
        event: 'upgrade_gear',
        target: 1,
        rewardGold: 80,
        rewardMat: 1,
        rewardRp: 40
    },
    {
        id: 'w_npc_5',
        category: 'weekly',
        title: 'Wajah Ramah di Desa',
        desc: 'Ngobrol dengan NPC kota sebanyak 5 kali.',
        event: 'talk_npc',
        target: 5,
        rewardGold: 95,
        rewardMat: 2,
        rewardRp: 45
    },

    // --- CERITA UTAMA (5) ---
    {
        id: 's_first_visit',
        category: 'story',
        title: 'Laporan Pertama ke Guild',
        desc: 'Kunjungi Guild Hall dan sapa Resepsionis Kira.',
        event: 'visit_location',
        targetFilter: 'guild',
        target: 1,
        rewardGold: 45,
        rewardMat: 1,
        rewardRp: 35
    },
    {
        id: 's_clear_w1',
        category: 'story',
        title: 'Membelah Hutan Kabut Kelabu',
        desc: 'Selesaikan Wilayah 1: Hutan Kabut Kelabu.',
        event: 'clear_stage',
        targetFilter: 0,
        target: 1,
        rewardGold: 140,
        rewardMat: 2,
        rewardRp: 80
    },
    {
        id: 's_bond_2',
        category: 'story',
        title: 'Janji Kakak & Adik',
        desc: 'Capai Ikatan Lv.2 atau lakukan 2x Deep Talk.',
        event: 'deep_talk',
        target: 2,
        rewardGold: 100,
        rewardMat: 2,
        rewardRp: 60
    },
    {
        id: 's_clear_w2',
        category: 'story',
        title: 'Menembus Benteng Zirah Retak',
        desc: 'Selesaikan Wilayah 2: Benteng Zirah Retak.',
        event: 'clear_stage',
        targetFilter: 1,
        target: 1,
        rewardGold: 220,
        rewardMat: 3,
        rewardRp: 120
    },
    {
        id: 's_clear_w3',
        category: 'story',
        title: 'Fajar Putih di Singgasana Malam',
        desc: 'Kalahkan Final Boss di Wilayah 3: Singgasana Malam Abadi.',
        event: 'clear_stage',
        targetFilter: 2,
        target: 1,
        rewardGold: 400,
        rewardMat: 5,
        rewardRp: 250
    }
];

const MARKET_STOCK = [
    {
        id: 'buy_material',
        name: 'Serpihan Kabut (x1)',
        icon: 'fa-gem',
        cost: 35,
        baseStock: 4,
        desc: 'Bahan kerajinan Jimat Pelindung & Dekorasi Pondok.',
        kind: 'material',
        amount: 1
    },
    {
        id: 'buy_soup',
        name: 'Sup Hangat Kemasan (x1)',
        icon: 'fa-bowl-rice',
        cost: 42,
        baseStock: 3,
        desc: 'Langsung masuk ke Tas Bekal tanpa memakan waktu masak.',
        kind: 'item',
        itemId: 'soup',
        amount: 1
    },
    {
        id: 'buy_bread',
        name: 'Roti Gandum Madu (x1)',
        icon: 'fa-bread-slice',
        cost: 42,
        baseStock: 3,
        desc: 'Bekal pemulih MP praktis untuk dibawa ke dungeon.',
        kind: 'item',
        itemId: 'bread',
        amount: 1
    },
    {
        id: 'buy_tea',
        name: 'Teh Herba Putih (x1)',
        icon: 'fa-mug-hot',
        cost: 58,
        baseStock: 2,
        desc: 'Minuman pereda Beban Pikiran siap bawa ke ekspedisi.',
        kind: 'item',
        itemId: 'tea',
        amount: 1
    }
];

const ODD_JOBS_DB = [
    {
        id: 'job_guard',
        name: 'Jaga Gerbang Desa',
        location: 'Guild Hall',
        icon: 'fa-shield-halved',
        pay: 45,
        hpCost: 20,
        mpCost: 0,
        bonusLabel: '+10 RP Guild',
        npcId: 'kira',
        desc: 'Berjaga di pos gerbang utara selama 1 fase waktu.'
    },
    {
        id: 'job_market',
        name: 'Bantu Bongkar Muat Lapak',
        location: 'Market',
        icon: 'fa-boxes-stacked',
        pay: 50,
        hpCost: 0,
        mpCost: 15,
        bonusLabel: '+6 Hubungan Bima',
        npcId: 'bima',
        desc: 'Angkut peti logistik pagi untuk pedagang pasar.'
    },
    {
        id: 'job_smith',
        name: 'Pompa Bara Tungku',
        location: 'Blacksmith',
        icon: 'fa-fire-burner',
        pay: 55,
        hpCost: 20,
        mpCost: 0,
        bonusLabel: '+10 EXP Ikatan',
        npcId: 'daru',
        desc: 'Membantu Daru menjaga suhu tungku tempa besi.'
    },
    {
        id: 'job_clinic',
        name: 'Racik Ramuan Dasar',
        location: 'Clinic',
        icon: 'fa-mortar-pestle',
        pay: 40,
        hpCost: 0,
        mpCost: 10,
        bonusLabel: '+6 Hubungan Lina & +1 Teh jika stok kosong',
        npcId: 'lina',
        desc: 'Membantu Lina memilah daun obat putih di klinik.'
    }
];

const WEEKLY_UPKEEP_BASE = 60;
const GUILD_WEEKLY_STIPENDS = [20, 35, 55, 80, 110, 145, 200]; // F..S
