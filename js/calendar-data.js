/* ==============================================================
   CALENDAR & SEASONAL EVENTS DATA (FASE 5)
   80-day seasonal cycle (4 seasons x 20 days),
   Festivals, NPC Special Days, and Sora's Birthday.
   ============================================================== */
const SEASON_LENGTH = 20;

const SEASONS_DB = [
    { id: 'spring', name: 'Musim Semi',  icon: 'fa-seedling',   flavor: 'Bunga putih mulai mekar di sela-sela kabut pagi.' },
    { id: 'summer', name: 'Musim Panas', icon: 'fa-sun',        flavor: 'Udara siang hangat, malam dipenuhi kunang-kunang.' },
    { id: 'autumn', name: 'Musim Gugur', icon: 'fa-leaf',       flavor: 'Daun kering gugur lembut di halaman pondok kayu.' },
    { id: 'winter', name: 'Musim Dingin', icon: 'fa-snowflake', flavor: 'Embun beku menempel di kaca; lentera terasa makin hangat.' }
];

const CALENDAR_EVENTS_DB = [
    {
        id: 'ev_lantern_small',
        day: 7,
        kind: 'Festival',
        title: 'Festival Lentera Kecil',
        npcId: null,
        desc: 'Desa menyalakan lentera kertas di sepanjang jalan untuk menyambut malam minggu pertama.',
        reward: { bondExp: 35, gold: 30, morale: 20, mat: 0, itemId: null, rp: 0, npcRel: 0, healFull: false, clearTrauma: false }
    },
    {
        id: 'ev_sora_bday',
        day: 10,
        kind: 'Spesial',
        title: 'Ulang Tahun Sora',
        npcId: null,
        desc: 'Hari paling istimewa di pondok! Sora tersenyum haru meniup lilin kecil di atas roti madu buatan bersama.',
        reward: { bondExp: 60, gold: 0, morale: 20, mat: 0, itemId: 'bread', rp: 0, npcRel: 0, healFull: true, clearTrauma: true }
    },
    {
        id: 'ev_spring_market',
        day: 15,
        kind: 'Festival',
        title: 'Pasar Malam Musim Semi',
        npcId: 'bima',
        desc: 'Bima membuka lapak khusus dengan hadiah bahan kerajinan dan roti hangat untuk para petualang.',
        reward: { bondExp: 20, gold: 0, morale: 10, mat: 1, itemId: 'bread', rp: 0, npcRel: 8, healFull: false, clearTrauma: false }
    },
    {
        id: 'ev_kira_eval',
        day: 22,
        kind: 'NPC',
        title: 'Hari Evaluasi Guild Kira',
        npcId: 'kira',
        desc: 'Kira memuji konsistensi laporan misi Raka & Sora dan memberikan tambahan poin reputasi.',
        reward: { bondExp: 20, gold: 25, morale: 0, mat: 0, itemId: null, rp: 25, npcRel: 12, healFull: false, clearTrauma: false }
    },
    {
        id: 'ev_starry_night',
        day: 28,
        kind: 'Festival',
        title: 'Malam Bintang Terang',
        npcId: null,
        desc: 'Kabut menipis sejenak sehingga langit berbintang tampak jelas di atas atap pondok kayu.',
        reward: { bondExp: 45, gold: 0, morale: 20, mat: 0, itemId: 'tea', rp: 0, npcRel: 0, healFull: false, clearTrauma: true }
    },
    {
        id: 'ev_daru_forge',
        day: 34,
        kind: 'NPC',
        title: 'Syukuran Bengkel Daru',
        npcId: 'daru',
        desc: 'Daru merayakan tahun berdirinya tungku besi dan membagikan serpihan logam serta bonus perak.',
        reward: { bondExp: 15, gold: 30, morale: 0, mat: 1, itemId: null, rp: 0, npcRel: 12, healFull: false, clearTrauma: false }
    },
    {
        id: 'ev_lina_clinic',
        day: 40,
        kind: 'NPC',
        title: 'Peringatan Klinik Lina',
        npcId: 'lina',
        desc: 'Lina membagikan teh herba racikan baru untuk menjaga kebugaran Raka dan Sora.',
        reward: { bondExp: 20, gold: 0, morale: 15, mat: 0, itemId: 'tea', rp: 0, npcRel: 12, healFull: true, clearTrauma: true }
    },
    {
        id: 'ev_harvest_fest',
        day: 45,
        kind: 'Festival',
        title: 'Festival Panen Pondok',
        npcId: null,
        desc: 'Warga desa saling bertukar hasil panen; Sora menyiapkan sup hangat terbaiknya.',
        reward: { bondExp: 30, gold: 60, morale: 15, mat: 0, itemId: 'soup', rp: 0, npcRel: 0, healFull: false, clearTrauma: false }
    },
    {
        id: 'ev_mira_archive',
        day: 52,
        kind: 'NPC',
        title: 'Malam Arsip Mira',
        npcId: 'mira',
        desc: 'Mira mengajak membaca catatan sejarah kuno tentang asal mula Kabut Tinta Sunyi.',
        reward: { bondExp: 30, gold: 0, morale: 10, mat: 1, itemId: null, rp: 15, npcRel: 12, healFull: false, clearTrauma: false }
    },
    {
        id: 'ev_winter_lantern',
        day: 60,
        kind: 'Festival',
        title: 'Malam Lentera Musim Dingin',
        npcId: null,
        desc: 'Festival penutup musim paling hangat. Seluruh desa berharap fajar putih segera tiba.',
        reward: { bondExp: 55, gold: 50, morale: 25, mat: 2, itemId: null, rp: 20, npcRel: 0, healFull: true, clearTrauma: true }
    }
];
