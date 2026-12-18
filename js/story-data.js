/* ==============================================================
   MAIN STORY, SIDE STORIES & BRANCHING ENDINGS DATA (FASE 6)
   ============================================================== */
const STORY_CHAPTERS_DB = [
    {
        id: 'ch_1',
        order: 1,
        title: 'Bab 1: Kabut Pertama di Ambang Pintu',
        unlockLabel: 'Terbuka sejak awal perjalanan',
        summary: 'Sebelum melangkah jauh ke luar desa, Raka dan Sora berjanji tentang hal apa yang paling penting dijaga di tengah dunia hitam-putih.',
        choices: [
            {
                id: 'c1_sword',
                label: 'Berjanji menjadi perisai terkuat di garis depan.',
                flagKey: 'promise_sword',
                reply: '"Kalau begitu, biar lenteraku selalu menerangi langkah Kakak di garis depan!"',
                reward: { bondExp: 20, rp: 15, morale: 10 }
            },
            {
                id: 'c1_hearth',
                label: 'Berjanji pondok kayu harus selalu hangat dan aman.',
                flagKey: 'promise_hearth',
                reply: '"Janji! Apa pun yang terjadi di luar sana, kita akan selalu pulang ke meja makan ini bersama."',
                reward: { bondExp: 25, rp: 10, morale: 15 }
            }
        ]
    },
    {
        id: 'ch_2',
        order: 2,
        title: 'Bab 2: Jejak Lentera di Hutan Kelabu',
        unlockLabel: 'Syarat: Selesaikan Wilayah 1 atau Deep Talk Bab 2',
        summary: 'Setelah menembus tepian Hutan Kabut Kelabu, Sora menemukan simbol tinta kuno yang menghubungkan monster dengan hilangnya warna.',
        choices: [
            {
                id: 'c2_truth',
                label: 'Telusuri akar misteri Kabut Tinta Sunyi.',
                flagKey: 'truth_seeker',
                reply: '"Baik, aku akan mencatat setiap pola simbol itu di Grimoire-ku!"',
                reward: { bondExp: 25, rp: 20, mat: 1 }
            },
            {
                id: 'c2_bond',
                label: 'Fokus membantu warga desa agar tidak kehilangan harapan.',
                flagKey: 'bond_keeper',
                reply: '"Benar, selama harapan warga tetap menyala, kabut ini tidak akan menang."',
                reward: { bondExp: 30, rp: 15, gold: 40 }
            }
        ]
    },
    {
        id: 'ch_3',
        order: 3,
        title: 'Bab 3: Gema dari Benteng Retak',
        unlockLabel: 'Syarat: Selesaikan Wilayah 2 atau Ikatan Lv.3',
        summary: 'Angin malam membawa kabar tentang Singgasana Malam Abadi. Raka memutuskan siapa yang akan diajak melangkah menuju pertempuran akhir.',
        choices: [
            {
                id: 'c3_guild',
                label: 'Ajak Guild Hall & warga bersiap bersama.',
                flagKey: 'guild_ally',
                reply: '"Semua orang di desa siap mendukung kita. Kita tidak lagi berjuang sendirian!"',
                reward: { bondExp: 30, rp: 35, gold: 50 }
            },
            {
                id: 'c3_vow',
                label: 'Percayakan semuanya pada ikatan berdua dengan Sora.',
                flagKey: 'quiet_vow',
                reply: '"Selama tanganku menggenggam lentera dan Kakak memegang pedang, itu sudah cukup untukku."',
                reward: { bondExp: 45, rp: 15, morale: 20 }
            }
        ]
    },
    {
        id: 'ch_4',
        order: 4,
        title: 'Bab 4: Fajar di Atas Singgasana Malam',
        unlockLabel: 'Syarat: Kalahkan Final Boss Wilayah 3',
        summary: 'Kabut kelabu mulai memudar. Pilihan terakhir Raka akan menentukan kenangan seperti apa yang ditulis di halaman terakhir kisah mereka.',
        choices: [
            {
                id: 'c4_dawn',
                label: 'Nyalakan lentera bersama seluruh warga di alun-alun.',
                flagKey: 'ending_light',
                reply: '"Lihat Kak... warna-warna pagi mulai kembali satu per satu!"',
                reward: { bondExp: 50, rp: 40, morale: 20 }
            },
            {
                id: 'c4_home',
                label: 'Pulang lebih dulu ke pondok untuk sarapan tenang berdua.',
                flagKey: 'ending_home',
                reply: '"Hehe, itu penutup kisah paling hangat yang bisa kubayangkan, Kak Raka."',
                reward: { bondExp: 60, rp: 20, morale: 25 }
            }
        ]
    }
];

const NPC_SIDE_STORIES_DB = [
    {
        id: 'kira',
        npcId: 'kira',
        title: 'Surat Laporan Pertama Kira',
        reqRel: 30,
        story: 'Kira menunjukkan buku catatan lama ayahnya yang ternyata pernah berpatroli bersama ayah Raka. Ia meminta kalian menjaga tradisi lentera guild tetap hidup.',
        reward: { rp: 25, gold: 35, bondExp: 15 }
    },
    {
        id: 'bima',
        npcId: 'bima',
        title: 'Timbangan Perak Lama',
        reqRel: 30,
        story: 'Bima bercerita bagaimana pasar desa sempat hampir tutup sebelum Raka dan Sora rutin datang. Ia menghadiahkan satu kantong kecil bahan cadangan.',
        reward: { mat: 2, gold: 30, bondExp: 10 }
    },
    {
        id: 'daru',
        npcId: 'daru',
        title: 'Bara Terakhir di Tungku',
        reqRel: 30,
        story: 'Daru membuka lemari kecil berisi cetak biru pedang penjaga desa dan mengaku bangga melihat tekad Raka melindungi adiknya.',
        reward: { mat: 2, atk: 2, bondExp: 15 }
    },
    {
        id: 'lina',
        npcId: 'lina',
        title: 'Resep Teh Ibu Lina',
        reqRel: 30,
        story: 'Lina menitipkan daun teh pilihan agar Sora tidak mudah cemas saat Raka pergi ke dungeon.',
        reward: { itemId: 'tea', morale: 15, bondExp: 15 }
    },
    {
        id: 'mira',
        npcId: 'mira',
        title: 'Halaman yang Hilang',
        reqRel: 30,
        story: 'Mira menemukan satu halaman dongeng kuno: kabut akan selalu menipis ketika dua orang saling menjaga tanpa rasa putus asa.',
        reward: { bondExp: 30, rp: 15, maxMp: 5 }
    }
];

const ENDINGS_DB = [
    {
        id: 'end_true',
        title: 'True Ending: Fajar Putih Abadi',
        reqDesc: 'Kalahkan Final Boss + Ikatan Lv.4+ + minimal 2 Side Story NPC selesai.',
        epilogue: 'Di bawah langit yang kembali jernih, seluruh desa merayakan pulihnya cahaya pagi. Raka dan Sora meletakkan pedang serta grimoire di samping jendela pondok yang hangat, sementara sahabat-sahabat dari Guild, Pasar, Bengkel, Klinik, dan Perpustakaan datang membawa senyum.'
    },
    {
        id: 'end_guild',
        title: 'Ending: Pelindung Desa Kabut Putih',
        reqDesc: 'Kalahkan Final Boss + pilih jalur bersama Guild atau Rank Guild D+.',
        epilogue: 'Nama Raka & Sora tertulis di halaman kehormatan Guild Hall sebagai duet pelindung terbaik. Setiap pagi selalu ada misi baru, tapi mereka tidak lagi berjalan sendirian.'
    },
    {
        id: 'end_hearth',
        title: 'Ending: Lentera Hangat di Pondok Kayu',
        reqDesc: 'Kalahkan Final Boss + pilih janji kehangatan pondok / berdua.',
        epilogue: 'Tanpa keramaian berlebihan, Raka dan Sora merayakan kemenangan dengan sup hangat dan teh herba di meja kayu. Dunia luar damai, dan rumah mereka tetap menjadi tempat paling nyaman.'
    },
    {
        id: 'end_dawn',
        title: 'Ending: Langkah Menuju Esok',
        reqDesc: 'Kalahkan Final Boss Wilayah 3.',
        epilogue: 'Kabut kelabu telah sirna dari Singgasana Malam Abadi. Dengan langkah ringan, kakak dan adik itu kembali pulang menyongsong hari esok yang penuh harapan.'
    }
];
