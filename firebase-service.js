(function (global) {
    'use strict';

    const LOCAL_DB_KEY = 'bitenus_db_v1';
    const LOCAL_SESSION_KEY = 'bitenus_session_v1';

    const COL = {
        users: 'bitenus_users',
        menus: 'bitenus_menus',
        orders: 'bitenus_orders',
        wishlist: 'bitenus_wishlist',
        reviews: 'bitenus_reviews',
        newsletter: 'bitenus_newsletter',
        chats: 'bitenus_chats'
    };

    const DEFAULT_MENUS = [
        {
            id: 'po-1',
            title: 'CINNAMON ROLL',
            subtitle: 'Classic Scandinavian Brioche Glaze',
            seller: 'Sarah Wijaya',
            sellerUid: 'seed-seller-1',
            sellerWa: '081260011001',
            majorBatch: 'Sistem Informasi B27',
            price: 22000,
            quotaTotal: 25,
            quotaLeft: 4,
            soldWeek: 94,
            rating: 4.9,
            reviewCount: 38,
            closeIn: '02 Jam 45 Menit',
            deliveryDay: 'Besok - 12.00 WIB',
            dropoff: 'Lobi Utama BINUS Medan',
            statusTag: 'OPEN_TODAY',
            category: 'DESSERT',
            isOpen: true,
            isSpotlight: true,
            spotlightTag: 'MOST WANTED MINGGU INI',
            spotlightStat: '94 Porsi Terjual Minggu Ini',
            reviewQuote: 'Tekstur rotinya lembut dan kayu manisnya pas banget buat teman nugas siang.',
            reviewAuthor: 'Kevin - Computer Science B26',
            ingredients: ['Whole Milk & Unsalted Butter', 'Ceylon Cinnamon Glaze', 'Freshly Baked Morning Batch'],
            variants: ['Original Cream Cheese', 'Lotus Biscoff', 'Dark Choco Hazelnut'],
            image: 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?auto=format&fit=crop&w=900&q=85',
            createdAt: 1700000001000
        },
        {
            id: 'po-2',
            title: 'MENTAI DIMSUM',
            subtitle: 'Homemade Chicken Shrimp Torched Mentai',
            seller: 'Nadya Putri',
            sellerUid: 'seed-seller-2',
            sellerWa: '081260011002',
            majorBatch: 'DKV B26',
            price: 28000,
            quotaTotal: 30,
            quotaLeft: 7,
            soldWeek: 82,
            rating: 5.0,
            reviewCount: 41,
            closeIn: '05 Jam 15 Menit',
            deliveryDay: 'Besok - 12.00 WIB',
            dropoff: 'Kantin Lt. 1 BINUS Medan',
            statusTag: 'READY_BESOK',
            category: 'TEMAN_NUGAS',
            isOpen: true,
            isSpotlight: true,
            spotlightTag: 'BINUSIAN FAVORITE 5.0/5',
            spotlightStat: '41 Ulasan Bintang Lima Terverifikasi',
            reviewQuote: 'Saus mentainya melimpah dan dimsumnya padat daging ayam udang asli.',
            reviewAuthor: 'Clarissa - Bisnis Digital B27',
            ingredients: ['100% Ayam & Udang Segar', 'Homemade Tobiko Mentai Sauce', 'Isi 6 Pcs Per Box'],
            variants: ['Original Mentai', 'Spicy Samyang Mentai', 'Extra Mozzarella'],
            image: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=900&q=85',
            createdAt: 1700000002000
        },
        {
            id: 'po-3',
            title: 'FUDGY BROWNIES',
            subtitle: 'Belgian Dark Chocolate Shiny Crust',
            seller: 'Raka Pratama',
            sellerUid: 'seed-seller-3',
            sellerWa: '081260011003',
            majorBatch: 'Computer Science B27',
            price: 20000,
            quotaTotal: 20,
            quotaLeft: 2,
            soldWeek: 65,
            rating: 4.8,
            reviewCount: 24,
            closeIn: '01 Jam 10 Menit',
            deliveryDay: 'Hari Ini - 17.30 WIB',
            dropoff: 'Lobi Utama BINUS Medan',
            statusTag: 'OPEN_TODAY',
            category: 'DESSERT',
            isOpen: true,
            isSpotlight: true,
            spotlightTag: 'LAST CALL PO',
            spotlightStat: 'Tersisa 2 Slot Kuota Terakhir',
            reviewQuote: 'Manisnya tidak bikin enek, cocok dimakan bareng kopi pas kelas sore.',
            reviewAuthor: 'Dimas - Sistem Informasi B28',
            ingredients: ['70% Dark Couverture Chocolate', 'Roasted Almond Slices', 'Less Sugar Formula'],
            variants: ['Almond Sea Salt', 'Double Choco Chunk', 'Matcha Swirl'],
            image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=85',
            createdAt: 1700000003000
        },
        {
            id: 'po-4',
            title: 'CHICKEN KATSU CURRY',
            subtitle: 'Japanese Golden Curry Rice Bowl Bundle',
            seller: 'Michelle Tan',
            sellerUid: 'seed-seller-4',
            sellerWa: '081260011004',
            majorBatch: 'Bisnis Digital B26',
            price: 30000,
            quotaTotal: 25,
            quotaLeft: 9,
            soldWeek: 58,
            rating: 4.9,
            reviewCount: 29,
            closeIn: '06 Jam 30 Menit',
            deliveryDay: 'Besok - 12.00 WIB',
            dropoff: 'Kantin Lt. 1 BINUS Medan',
            statusTag: 'READY_BESOK',
            category: 'LAUK_KOST',
            isOpen: true,
            isSpotlight: true,
            spotlightTag: 'FLASH PROMO & BUNDLE',
            spotlightStat: 'Gratis Es Ocha untuk Pemesanan 2 Box',
            reviewQuote: 'Porsinya mengenyangkan buat makan siang di sela jadwal kuliah padat.',
            reviewAuthor: 'Steven - Manajemen B26',
            ingredients: ['Fillet Dada Ayam Crispy', 'Kuah Kari Jepang Rempah', 'Nasi Pulen Hangat'],
            variants: ['Mild Curry', 'Level 2 Spicy Curry'],
            image: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=900&q=85',
            createdAt: 1700000004000
        },
        {
            id: 'po-5',
            title: 'PISTACHIO CROISSANT',
            subtitle: 'Flaky French Butter Viennoiserie',
            seller: 'Evelyn Lim',
            sellerUid: 'seed-seller-5',
            sellerWa: '081260011005',
            majorBatch: 'DKV B27',
            price: 26000,
            quotaTotal: 18,
            quotaLeft: 5,
            soldWeek: 49,
            rating: 4.9,
            reviewCount: 19,
            closeIn: '04 Jam 00 Menit',
            deliveryDay: 'Besok - 12.00 WIB',
            dropoff: 'Lobi Utama BINUS Medan',
            statusTag: 'OPEN_TODAY',
            category: 'DESSERT',
            isOpen: true,
            isSpotlight: true,
            spotlightTag: 'NEWCOMER SPOTLIGHT',
            spotlightStat: 'Kloter Perdana Minggu Ini — 49 Terjual',
            reviewQuote: 'Lapisan pastry-nya renyah banget dan isian pistachio praline-nya wangi.',
            reviewAuthor: 'Felicia - DKV B28',
            ingredients: ['French Cultured Butter', 'Roasted Pistachio Praline Cream', '27 Layers Laminated Dough'],
            variants: ['Pistachio Cream', 'Almond Frangipane'],
            image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=85',
            createdAt: 1700000005000
        },
        {
            id: 'po-6',
            title: 'AYAM SUWIR KEMANGI',
            subtitle: 'Lauk Praktis Anak Kost Pedas Gurih',
            seller: 'Farhan Hakim',
            sellerUid: 'seed-seller-6',
            sellerWa: '081260011006',
            majorBatch: 'Manajemen B26',
            price: 24000,
            quotaTotal: 30,
            quotaLeft: 12,
            soldWeek: 71,
            rating: 4.8,
            reviewCount: 33,
            closeIn: '08 Jam 00 Menit',
            deliveryDay: 'Besok - 17.30 WIB',
            dropoff: 'Area Parkir Mahasiswa',
            statusTag: 'READY_BESOK',
            category: 'LAUK_KOST',
            isOpen: true,
            isSpotlight: false,
            spotlightTag: '',
            spotlightStat: '',
            reviewQuote: 'Praktis buat stok anak kost, rasanya gurih dan kemanginya wangi.',
            reviewAuthor: 'Rendy - Akuntansi B27',
            ingredients: ['Dada Ayam Suwir Tanpa Tulang', 'Daun Kemangi Segar', 'Tersedia Kemasan Bowl / Pouch'],
            variants: ['Nasi + Ayam Suwir', 'Lauk Pouch 250gr (Tahan 3 Hari)'],
            image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=900&q=85',
            createdAt: 1700000006000
        },
        {
            id: 'po-7',
            title: 'CREAMY AGLIO OLIO',
            subtitle: 'Smoked Beef & Garlic Herb Spaghetti',
            seller: 'Jonathan Lie',
            sellerUid: 'seed-seller-7',
            sellerWa: '081260011007',
            majorBatch: 'Sistem Informasi B26',
            price: 25000,
            quotaTotal: 20,
            quotaLeft: 6,
            soldWeek: 44,
            rating: 4.7,
            reviewCount: 16,
            closeIn: '03 Jam 20 Menit',
            deliveryDay: 'Besok - 12.00 WIB',
            dropoff: 'Lobi Utama BINUS Medan',
            statusTag: 'OPEN_TODAY',
            category: 'TEMAN_NUGAS',
            isOpen: true,
            isSpotlight: false,
            spotlightTag: '',
            spotlightStat: '',
            reviewQuote: 'Spaghetti al dente, garlic dan smoked beef-nya berasa banget.',
            reviewAuthor: 'Tania - SI B27',
            ingredients: ['Al Dente Spaghetti', 'Smoked Beef & Chili Flakes', 'Grated Parmesan Cheese'],
            variants: ['Original Garlic', 'Extra Spicy', 'Creamy Truffle'],
            image: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=900&q=85',
            createdAt: 1700000007000
        },
        {
            id: 'po-8',
            title: 'MATCHA TIRAMISU BOX',
            subtitle: 'Uji Matcha Mascarpone Dessert Cup',
            seller: 'Felicia Ong',
            sellerUid: 'seed-seller-8',
            sellerWa: '081260011008',
            majorBatch: 'DKV B28',
            price: 27000,
            quotaTotal: 15,
            quotaLeft: 3,
            soldWeek: 53,
            rating: 5.0,
            reviewCount: 21,
            closeIn: '02 Jam 05 Menit',
            deliveryDay: 'Besok - 15.00 WIB',
            dropoff: 'Lobi Utama BINUS Medan',
            statusTag: 'OPEN_TODAY',
            category: 'TEMAN_NUGAS',
            isOpen: true,
            isSpotlight: false,
            spotlightTag: '',
            spotlightStat: '',
            reviewQuote: 'Matcha-nya autentik dan mascarpone-nya ringan tidak bikin enek.',
            reviewAuthor: 'Viona - DKV B27',
            ingredients: ['Ceremonial Uji Matcha', 'Italian Mascarpone Cream', 'Homemade Ladyfinger'],
            variants: ['Classic Uji Matcha', 'Hojicha Roasted'],
            image: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=900&q=85',
            createdAt: 1700000008000
        }
    ];

    const DEFAULT_WISHLIST = [
        { id: 'w-1', title: 'Risol Mayo Smoked Beef & Telur', requester: 'Kevin - CS B27', requesterUid: 'seed-user-1', votes: 34, voterIds: [], createdAt: 1700000001000 },
        { id: 'w-2', title: 'Salt Bread (Shio Pan) Butter Garlic', requester: 'Clarissa - DKV B26', requesterUid: 'seed-user-2', votes: 29, voterIds: [], createdAt: 1700000002000 },
        { id: 'w-3', title: 'Nasi Kulit Ayam Sambal Matah', requester: 'Dion - SI B27', requesterUid: 'seed-user-3', votes: 21, voterIds: [], createdAt: 1700000003000 }
    ];

    const DEFAULT_SELLER_RECAP = [
        {
            id: 'ORD-101',
            orderCode: 'ORD-101',
            menuId: 'po-1',
            menu: 'CINNAMON ROLL',
            seller: 'Sarah Wijaya',
            sellerUid: 'seed-seller-1',
            sellerWa: '081260011001',
            buyer: 'Kevin Tan',
            buyerUid: 'seed-buyer-1',
            buyerWa: '081260022001',
            major: 'CS B26',
            variant: 'Lotus Biscoff',
            qty: 2,
            unitPrice: 22000,
            total: 44000,
            schedule: 'Besok 12.00 - 13.00 WIB',
            dropoff: 'Lobi Utama BINUS Medan',
            payment: 'QRIS / Transfer (Full Payment)',
            paymentRef: 'BCA-KEVIN-44K',
            notes: '',
            status: 'Confirmed',
            reviewed: false,
            createdAt: 1700000010000
        },
        {
            id: 'ORD-102',
            orderCode: 'ORD-102',
            menuId: 'po-1',
            menu: 'CINNAMON ROLL',
            seller: 'Sarah Wijaya',
            sellerUid: 'seed-seller-1',
            sellerWa: '081260011001',
            buyer: 'Clarissa Lim',
            buyerUid: 'seed-buyer-2',
            buyerWa: '081260022002',
            major: 'DKV B27',
            variant: 'Original Cream Cheese',
            qty: 1,
            unitPrice: 22000,
            total: 22000,
            schedule: 'Besok 12.00 - 13.00 WIB',
            dropoff: 'Kantin Lt. 1 BINUS Medan',
            payment: 'COD Kampus saat Pickup',
            paymentRef: '',
            notes: 'Tanpa topping kacang',
            status: 'Confirmed',
            reviewed: false,
            createdAt: 1700000020000
        }
    ];

    const DEMO_USER_SEED = {
        uid: 'demo-ara-wijaya',
        name: 'Ara Wijaya',
        nim: '2702241982',
        major: 'Sistem Informasi B27',
        email: 'ara.wijaya@binus.ac.id',
        wa: '081265432100'
    };
    const DEMO_PASSWORD = 'bitenus2026';

    function buildStarterChats(buyerUid) {
        const now = Date.now();
        return [
            {
                id: `chat-po-1-${buyerUid}`,
                menuId: 'po-1',
                menuTitle: 'CINNAMON ROLL',
                dropoff: 'Lobi Utama BINUS Medan',
                sellerUid: 'seed-seller-1',
                sellerName: 'Sarah Wijaya',
                sellerMajor: 'Sistem Informasi B27',
                buyerUid,
                buyerName: 'BINUSIAN',
                buyerMajor: 'BINUS Medan',
                isSeedSeller: true,
                updatedAt: now - 120000,
                messages: [
                    { senderUid: 'seed-seller-1', sender: 'seller', senderName: 'Sarah Wijaya', text: 'Halo BINUSIAN, untuk kloter Cinnamon Roll besok ready jam 12.00 di Lobi Utama ya.', time: '10:15', createdAt: now - 180000 },
                    { senderUid: 'seed-seller-1', sender: 'seller', senderName: 'Sarah Wijaya', text: 'Bisa request tambahan glaze atau catatan alergi sebelum jam tutup PO.', time: '10:16', createdAt: now - 120000 }
                ]
            },
            {
                id: `chat-po-2-${buyerUid}`,
                menuId: 'po-2',
                menuTitle: 'MENTAI DIMSUM',
                dropoff: 'Kantin Lt. 1 BINUS Medan',
                sellerUid: 'seed-seller-2',
                sellerName: 'Nadya Putri',
                sellerMajor: 'DKV B26',
                buyerUid,
                buyerName: 'BINUSIAN',
                buyerMajor: 'BINUS Medan',
                isSeedSeller: true,
                updatedAt: now - 60000,
                messages: [
                    { senderUid: 'seed-seller-2', sender: 'seller', senderName: 'Nadya Putri', text: 'Hai, untuk Mentai Dimsum tersedia pilihan Original dan Spicy Samyang. Silakan tanya jika ada pertanyaan.', time: '11:02', createdAt: now - 60000 }
                ]
            }
        ];
    }

    let mode = 'local';
    let fbAuth = null;
    let fbDb = null;
    let fbStorage = null;
    let listeners = {
        onAuth: null,
        onMenus: null,
        onWishlist: null,
        onOrders: null,
        onChats: null,
        onModeChange: null
    };
    let unsubProfile = null;
    let unsubMenus = null;
    let unsubWishlist = null;
    let unsubBuyerOrders = null;
    let unsubSellerOrders = null;
    let unsubBuyerChats = null;
    let unsubSellerChats = null;
    let buyerOrderMap = {};
    let sellerOrderMap = {};
    let buyerChatMap = {};
    let sellerChatMap = {};
    let seededCloud = false;
    let pendingProfile = null;

    function clone(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    function hashSecret(str) {
        let h = 2166136261;
        const s = String(str || '');
        for (let i = 0; i < s.length; i++) {
            h ^= s.charCodeAt(i);
            h = Math.imul(h, 16777619);
        }
        return 'h_' + (h >>> 0).toString(16);
    }

    function formatFirebaseError(err) {
        const code = err && err.code ? String(err.code) : '';
        if (code === 'auth/invalid-email') return 'Format email tidak valid.';
        if (code === 'auth/user-not-found' || code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
            return 'Email atau kata sandi tidak cocok.';
        }
        if (code === 'auth/email-already-in-use') return 'Email @binus.ac.id ini sudah terdaftar. Silakan Sign In.';
        if (code === 'auth/weak-password') return 'Kata sandi minimal 6 karakter.';
        if (code === 'auth/too-many-requests') return 'Terlalu banyak percobaan. Coba lagi beberapa saat.';
        if (code === 'auth/network-request-failed') return 'Koneksi jaringan ke Firebase terputus.';
        if (code === 'permission-denied') return 'Akses ditolak oleh Firestore Rules.';
        return err && err.message ? err.message : 'Terjadi kesalahan saat memproses permintaan.';
    }

    function readLocalDB() {
        try {
            const raw = localStorage.getItem(LOCAL_DB_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && Array.isArray(parsed.menus) && Array.isArray(parsed.wishlist)) {
                    if (!Array.isArray(parsed.users) || parsed.users.length === 0) {
                        parsed.users = [{ ...DEMO_USER_SEED, passwordHash: hashSecret(DEMO_PASSWORD) }];
                    }
                    parsed.menus = parsed.menus.map((m) => {
                        const seed = DEFAULT_MENUS.find((s) => s.id === m.id);
                        return { ...m, sellerWa: m.sellerWa || (seed ? seed.sellerWa : '081260001122') };
                    });
                    if (!Array.isArray(parsed.orders)) parsed.orders = clone(DEFAULT_SELLER_RECAP);
                    if (!Array.isArray(parsed.reviews)) parsed.reviews = [];
                    if (!Array.isArray(parsed.newsletter)) parsed.newsletter = [];
                    if (!Array.isArray(parsed.chats)) parsed.chats = buildStarterChats('demo-ara-wijaya');
                    return parsed;
                }
            }
        } catch (err) {
            console.warn('Gagal membaca localStorage BiteNus:', err);
        }

        const initial = {
            users: [{ ...DEMO_USER_SEED, passwordHash: hashSecret(DEMO_PASSWORD) }],
            menus: clone(DEFAULT_MENUS),
            wishlist: clone(DEFAULT_WISHLIST),
            orders: clone(DEFAULT_SELLER_RECAP),
            reviews: [],
            newsletter: [],
            chats: buildStarterChats('demo-ara-wijaya')
        };
        writeLocalDB(initial);
        return initial;
    }

    function writeLocalDB(db) {
        try {
            localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(db));
        } catch (err) {
            console.warn('Gagal menulis localStorage BiteNus:', err);
            throw new Error('Penyimpanan lokal penuh. Coba gunakan ukuran foto lebih kecil.');
        }
    }

    function emitLocalState() {
        const db = readLocalDB();
        if (listeners.onMenus) listeners.onMenus(clone(db.menus));
        if (listeners.onWishlist) listeners.onWishlist(clone(db.wishlist));
        if (listeners.onOrders) listeners.onOrders(clone(db.orders));
        if (listeners.onChats) listeners.onChats(clone(db.chats || []).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)));
    }

    function getLocalSessionUser() {
        try {
            const uid = localStorage.getItem(LOCAL_SESSION_KEY);
            if (!uid) return null;
            const db = readLocalDB();
            const found = db.users.find((u) => u.uid === uid);
            if (!found) return null;
            const safe = { ...found };
            delete safe.passwordHash;
            return safe;
        } catch (err) {
            return null;
        }
    }

    function setLocalSession(uid) {
        if (uid) localStorage.setItem(LOCAL_SESSION_KEY, uid);
        else localStorage.removeItem(LOCAL_SESSION_KEY);
    }

    function compressImageFile(file, maxSize, quality) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = function (ev) {
                const dataUrl = ev.target.result;
                if (file.type === 'image/gif') {
                    resolve(dataUrl);
                    return;
                }
                const img = new Image();
                img.onload = function () {
                    let width = img.width;
                    let height = img.height;
                    if (width > maxSize || height > maxSize) {
                        if (width > height) {
                            height = Math.round((height * maxSize) / width);
                            width = maxSize;
                        } else {
                            width = Math.round((width * maxSize) / height);
                            height = maxSize;
                        }
                    }
                    const canvas = document.createElement('canvas');
                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, width, height);
                    try {
                        resolve(canvas.toDataURL('image/jpeg', quality));
                    } catch (e) {
                        resolve(dataUrl);
                    }
                };
                img.onerror = function () {
                    resolve(dataUrl);
                };
                img.src = dataUrl;
            };
            reader.onerror = function () {
                reject(new Error('Gagal membaca file foto.'));
            };
            reader.readAsDataURL(file);
        });
    }

    function mergeAndEmitFirebaseOrders() {
        if (!listeners.onOrders) return;
        const merged = { ...buyerOrderMap, ...sellerOrderMap };
        const list = Object.values(merged).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        listeners.onOrders(list);
    }

    function mergeAndEmitFirebaseChats() {
        if (!listeners.onChats) return;
        const merged = { ...buyerChatMap, ...sellerChatMap };
        const list = Object.values(merged).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
        listeners.onChats(list);
    }

    function detachUserListeners() {
        if (unsubProfile) { unsubProfile(); unsubProfile = null; }
        if (unsubBuyerOrders) { unsubBuyerOrders(); unsubBuyerOrders = null; }
        if (unsubSellerOrders) { unsubSellerOrders(); unsubSellerOrders = null; }
        if (unsubBuyerChats) { unsubBuyerChats(); unsubBuyerChats = null; }
        if (unsubSellerChats) { unsubSellerChats(); unsubSellerChats = null; }
        buyerOrderMap = {};
        sellerOrderMap = {};
        buyerChatMap = {};
        sellerChatMap = {};
    }

    function attachChatListeners(uid) {
        if (unsubBuyerChats) { unsubBuyerChats(); unsubBuyerChats = null; }
        if (unsubSellerChats) { unsubSellerChats(); unsubSellerChats = null; }
        buyerChatMap = {};
        sellerChatMap = {};
        if (!uid || !fbDb) {
            if (listeners.onChats) listeners.onChats([]);
            return;
        }
        unsubBuyerChats = fbDb.collection(COL.chats).where('buyerUid', '==', uid).onSnapshot(
            (snap) => {
                buyerChatMap = {};
                snap.forEach((doc) => {
                    buyerChatMap[doc.id] = { id: doc.id, ...doc.data() };
                });
                mergeAndEmitFirebaseChats();
            },
            (err) => console.warn('Chats buyer listener error:', err)
        );
        unsubSellerChats = fbDb.collection(COL.chats).where('sellerUid', '==', uid).onSnapshot(
            (snap) => {
                sellerChatMap = {};
                snap.forEach((doc) => {
                    sellerChatMap[doc.id] = { id: doc.id, ...doc.data() };
                });
                mergeAndEmitFirebaseChats();
            },
            (err) => console.warn('Chats seller listener error:', err)
        );
    }

    async function seedStarterChatsIfEmpty(uid, profile) {
        if (!uid || !fbDb) return;
        try {
            const existing = await fbDb.collection(COL.chats).where('buyerUid', '==', uid).limit(1).get();
            if (!existing.empty) return;
            const starter = buildStarterChats(uid).map((c) => ({
                ...c,
                buyerName: (profile && profile.name) || 'BINUSIAN',
                buyerMajor: (profile && profile.major) || 'BINUS Medan'
            }));
            const batch = fbDb.batch();
            starter.forEach((c) => batch.set(fbDb.collection(COL.chats).doc(c.id), c));
            await batch.commit();
        } catch (err) {
            console.warn('Auto-seed chat dilewati:', err.message);
        }
    }

    function attachOrderListeners(uid) {
        if (unsubBuyerOrders) { unsubBuyerOrders(); unsubBuyerOrders = null; }
        if (unsubSellerOrders) { unsubSellerOrders(); unsubSellerOrders = null; }
        buyerOrderMap = {};
        sellerOrderMap = {};
        if (!uid || !fbDb) {
            if (listeners.onOrders) listeners.onOrders([]);
            return;
        }
        unsubBuyerOrders = fbDb.collection(COL.orders).where('buyerUid', '==', uid).onSnapshot(
            (snap) => {
                buyerOrderMap = {};
                snap.forEach((doc) => {
                    buyerOrderMap[doc.id] = { id: doc.id, ...doc.data() };
                });
                mergeAndEmitFirebaseOrders();
            },
            (err) => console.warn('Orders buyer listener error:', err)
        );
        unsubSellerOrders = fbDb.collection(COL.orders).where('sellerUid', '==', uid).onSnapshot(
            (snap) => {
                sellerOrderMap = {};
                snap.forEach((doc) => {
                    sellerOrderMap[doc.id] = { id: doc.id, ...doc.data() };
                });
                mergeAndEmitFirebaseOrders();
            },
            (err) => console.warn('Orders seller listener error:', err)
        );
    }

    async function seedCloudDataIfEmpty() {
        if (seededCloud || !fbDb) return;
        seededCloud = true;
        try {
            const menusSnap = await fbDb.collection(COL.menus).limit(1).get();
            if (menusSnap.empty) {
                const batch = fbDb.batch();
                DEFAULT_MENUS.forEach((item) => {
                    batch.set(fbDb.collection(COL.menus).doc(item.id), item);
                });
                await batch.commit();
            }
            const wishSnap = await fbDb.collection(COL.wishlist).limit(1).get();
            if (wishSnap.empty) {
                const batch = fbDb.batch();
                DEFAULT_WISHLIST.forEach((w) => {
                    batch.set(fbDb.collection(COL.wishlist).doc(w.id), w);
                });
                await batch.commit();
            }
        } catch (err) {
            seededCloud = false;
            console.warn('Auto-seed Firestore dilewati:', err.message);
        }
    }

    async function ensureMenuDocInFirestore(menuId) {
        const ref = fbDb.collection(COL.menus).doc(menuId);
        const snap = await ref.get();
        if (snap.exists) return;
        const seedItem = DEFAULT_MENUS.find((m) => m.id === menuId);
        if (seedItem) {
            await ref.set(seedItem);
        }
    }

    function deriveProfileFromEmail(uid, email) {
        const raw = String(email || '').split('@')[0].replace(/[._-]+/g, ' ');
        const formatted = raw.replace(/\b\w/g, (l) => l.toUpperCase()) || 'Mahasiswa BINUS';
        return {
            uid,
            name: formatted,
            nim: '2702289104',
            major: 'BINUSIAN Medan',
            email,
            wa: '081260001122'
        };
    }

    const service = {
        getMode() {
            return mode;
        },

        getDefaultDemoRecap() {
            return clone(DEFAULT_SELLER_RECAP);
        },

        init(callbacks) {
            listeners = { ...listeners, ...callbacks };

            const hasFirebaseSDK = typeof global.firebase !== 'undefined';
            const hasConfig = typeof global.isBiteNusFirebaseConfigured === 'function' && global.isBiteNusFirebaseConfigured();

            if (hasFirebaseSDK && hasConfig) {
                try {
                    if (!global.firebase.apps.length) {
                        global.firebase.initializeApp(global.BITENUS_FIREBASE_CONFIG);
                    }
                    fbAuth = global.firebase.auth();
                    fbDb = global.firebase.firestore();
                    fbStorage = typeof global.firebase.storage === 'function' ? global.firebase.storage() : null;
                    mode = 'firebase';

                    if (listeners.onModeChange) listeners.onModeChange(mode);

                    unsubMenus = fbDb.collection(COL.menus).onSnapshot(
                        (snap) => {
                            if (snap.empty) {
                                if (listeners.onMenus) listeners.onMenus(clone(DEFAULT_MENUS));
                                return;
                            }
                            const items = [];
                            snap.forEach((doc) => items.push({ id: doc.id, ...doc.data() }));
                            items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
                            if (listeners.onMenus) listeners.onMenus(items);
                        },
                        (err) => {
                            console.warn('Firestore menus listener error:', err);
                            if (listeners.onMenus) listeners.onMenus(clone(DEFAULT_MENUS));
                        }
                    );

                    unsubWishlist = fbDb.collection(COL.wishlist).onSnapshot(
                        (snap) => {
                            if (snap.empty) {
                                if (listeners.onWishlist) listeners.onWishlist(clone(DEFAULT_WISHLIST));
                                return;
                            }
                            const items = [];
                            snap.forEach((doc) => items.push({ id: doc.id, ...doc.data() }));
                            items.sort((a, b) => (b.votes || 0) - (a.votes || 0));
                            if (listeners.onWishlist) listeners.onWishlist(items);
                        },
                        (err) => {
                            console.warn('Firestore wishlist listener error:', err);
                            if (listeners.onWishlist) listeners.onWishlist(clone(DEFAULT_WISHLIST));
                        }
                    );

                    fbAuth.onAuthStateChanged(async (fbUser) => {
                        detachUserListeners();
                        if (!fbUser) {
                            if (listeners.onOrders) listeners.onOrders([]);
                            if (listeners.onChats) listeners.onChats([]);
                            if (listeners.onAuth) listeners.onAuth(null);
                            return;
                        }
                        try {
                            await seedCloudDataIfEmpty();
                            const userRef = fbDb.collection(COL.users).doc(fbUser.uid);
                            const userDoc = await userRef.get();
                            let activeProfile = userDoc.exists ? userDoc.data() : null;
                            if (!userDoc.exists) {
                                activeProfile = (pendingProfile && pendingProfile.email === fbUser.email)
                                    ? { ...pendingProfile, uid: fbUser.uid }
                                    : deriveProfileFromEmail(fbUser.uid, fbUser.email);
                                await userRef.set(activeProfile, { merge: true });
                            }
                            attachOrderListeners(fbUser.uid);
                            await seedStarterChatsIfEmpty(fbUser.uid, activeProfile);
                            attachChatListeners(fbUser.uid);
                            unsubProfile = userRef.onSnapshot(
                                (doc) => {
                                    if (doc.exists && listeners.onAuth) {
                                        listeners.onAuth({ uid: fbUser.uid, ...doc.data() });
                                    }
                                },
                                (err) => console.warn('Profile listener error:', err)
                            );
                        } catch (err) {
                            console.warn('Gagal memuat profil Firebase:', err);
                            if (listeners.onAuth) listeners.onAuth(deriveProfileFromEmail(fbUser.uid, fbUser.email));
                        }
                    });
                    return mode;
                } catch (err) {
                    console.warn('Inisialisasi Firebase gagal, beralih ke Mode Lokal:', err);
                }
            }

            mode = 'local';
            if (listeners.onModeChange) listeners.onModeChange(mode);
            emitLocalState();
            const current = getLocalSessionUser();
            if (listeners.onAuth) listeners.onAuth(current);
            return mode;
        },

        async signIn(email, password) {
            const cleanEmail = String(email || '').trim().toLowerCase();
            if (!cleanEmail.endsWith('@binus.ac.id')) {
                throw new Error('Harap gunakan email resmi kampus berakhiran @binus.ac.id.');
            }
            if (!password) {
                throw new Error('Kata sandi wajib diisi.');
            }

            if (mode === 'firebase') {
                try {
                    const cred = await fbAuth.signInWithEmailAndPassword(cleanEmail, password);
                    const userDoc = await fbDb.collection(COL.users).doc(cred.user.uid).get();
                    const profile = userDoc.exists
                        ? { uid: cred.user.uid, ...userDoc.data() }
                        : deriveProfileFromEmail(cred.user.uid, cleanEmail);
                    return profile;
                } catch (err) {
                    throw new Error(formatFirebaseError(err));
                }
            }

            const db = readLocalDB();
            const found = db.users.find((u) => u.email.toLowerCase() === cleanEmail);
            if (!found || found.passwordHash !== hashSecret(password)) {
                throw new Error('Email atau kata sandi tidak cocok. Daftar akun baru atau gunakan Demo Sign In.');
            }
            setLocalSession(found.uid);
            const safe = { ...found };
            delete safe.passwordHash;
            if (listeners.onAuth) listeners.onAuth(safe);
            return safe;
        },

        async register({ name, nim, major, email, wa, password }) {
            const cleanEmail = String(email || '').trim().toLowerCase();
            if (!cleanEmail.endsWith('@binus.ac.id')) {
                throw new Error('Pendaftaran wajib menggunakan email mahasiswa @binus.ac.id.');
            }
            if (!password || password.length < 6) {
                throw new Error('Kata sandi minimal 6 karakter.');
            }

            if (mode === 'firebase') {
                const profilePayload = {
                    name: name.trim(),
                    nim: nim.trim(),
                    major: major.trim(),
                    email: cleanEmail,
                    wa: wa.trim(),
                    createdAt: Date.now()
                };
                pendingProfile = profilePayload;
                try {
                    const cred = await fbAuth.createUserWithEmailAndPassword(cleanEmail, password);
                    const profile = { uid: cred.user.uid, ...profilePayload };
                    await fbDb.collection(COL.users).doc(cred.user.uid).set(profile, { merge: true });
                    await seedCloudDataIfEmpty();
                    return profile;
                } catch (err) {
                    throw new Error(formatFirebaseError(err));
                } finally {
                    pendingProfile = null;
                }
            }

            const db = readLocalDB();
            if (db.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
                throw new Error('Email @binus.ac.id ini sudah terdaftar. Silakan Sign In.');
            }
            const uid = 'u-' + Date.now();
            const newUser = {
                uid,
                name: name.trim(),
                nim: nim.trim(),
                major: major.trim(),
                email: cleanEmail,
                wa: wa.trim(),
                passwordHash: hashSecret(password),
                createdAt: Date.now()
            };
            db.users.push(newUser);
            writeLocalDB(db);
            setLocalSession(uid);
            const safe = { ...newUser };
            delete safe.passwordHash;
            if (listeners.onAuth) listeners.onAuth(safe);
            return safe;
        },

        async demoLogin() {
            if (mode === 'firebase') {
                try {
                    return await service.signIn(DEMO_USER_SEED.email, DEMO_PASSWORD);
                } catch (err) {
                    const demoPayload = {
                        name: DEMO_USER_SEED.name,
                        nim: DEMO_USER_SEED.nim,
                        major: DEMO_USER_SEED.major,
                        email: DEMO_USER_SEED.email,
                        wa: DEMO_USER_SEED.wa,
                        createdAt: Date.now()
                    };
                    pendingProfile = demoPayload;
                    try {
                        const cred = await fbAuth.createUserWithEmailAndPassword(DEMO_USER_SEED.email, DEMO_PASSWORD);
                        const profile = { uid: cred.user.uid, ...demoPayload };
                        await fbDb.collection(COL.users).doc(cred.user.uid).set(profile, { merge: true });
                        await seedCloudDataIfEmpty();
                        return profile;
                    } catch (createErr) {
                        throw new Error(formatFirebaseError(createErr));
                    } finally {
                        pendingProfile = null;
                    }
                }
            }

            const db = readLocalDB();
            let demo = db.users.find((u) => u.email === DEMO_USER_SEED.email);
            if (!demo) {
                demo = { ...DEMO_USER_SEED, passwordHash: hashSecret(DEMO_PASSWORD) };
                db.users.push(demo);
                writeLocalDB(db);
            }
            setLocalSession(demo.uid);
            const safe = { ...demo };
            delete safe.passwordHash;
            if (listeners.onAuth) listeners.onAuth(safe);
            return safe;
        },

        async signOut() {
            if (mode === 'firebase') {
                await fbAuth.signOut();
                return;
            }
            setLocalSession(null);
            if (listeners.onAuth) listeners.onAuth(null);
        },

        async uploadMenuImage(file, userUid) {
            if (!file) return null;
            const cfg = global.BITENUS_FIREBASE_CONFIG || {};
            if (mode === 'firebase' && fbStorage && userUid && cfg.useFirebaseStorageBucket === true) {
                try {
                    if (typeof fbStorage.setMaxUploadRetryTime === 'function') {
                        fbStorage.setMaxUploadRetryTime(3000);
                    }
                    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
                    const ref = fbStorage.ref(`${COL.menus}/${userUid}/${Date.now()}_${safeName}`);
                    const task = ref.put(file);
                    await Promise.race([
                        task,
                        new Promise((_, reject) => setTimeout(() => {
                            try { task.cancel(); } catch (e) {}
                            reject(new Error('Storage upload timeout'));
                        }, 3500))
                    ]);
                    return await ref.getDownloadURL();
                } catch (err) {
                    console.warn('Upload ke Firebase Storage gagal, menggunakan kompresi Firestore DataURL:', err.message);
                }
            }
            return await compressImageFile(file, 640, 0.76);
        },

        async createMenu(menuData) {
            const id = 'po-' + Date.now();
            const docData = {
                ...menuData,
                id,
                isOpen: true,
                createdAt: Date.now()
            };

            if (mode === 'firebase') {
                try {
                    await fbDb.collection(COL.menus).doc(id).set(docData);
                    return docData;
                } catch (err) {
                    throw new Error(formatFirebaseError(err));
                }
            }

            const db = readLocalDB();
            db.menus.unshift(docData);
            writeLocalDB(db);
            emitLocalState();
            return docData;
        },

        async updateMenu(menuId, updates) {
            if (mode === 'firebase') {
                try {
                    await fbDb.collection(COL.menus).doc(menuId).update(updates);
                    return;
                } catch (err) {
                    throw new Error(formatFirebaseError(err));
                }
            }

            const db = readLocalDB();
            const idx = db.menus.findIndex((m) => m.id === menuId);
            if (idx === -1) throw new Error('Menu tidak ditemukan.');
            db.menus[idx] = { ...db.menus[idx], ...updates };
            writeLocalDB(db);
            emitLocalState();
        },

        async deleteMenu(menuId) {
            if (mode === 'firebase') {
                try {
                    await fbDb.collection(COL.menus).doc(menuId).delete();
                    return;
                } catch (err) {
                    throw new Error(formatFirebaseError(err));
                }
            }

            const db = readLocalDB();
            db.menus = db.menus.filter((m) => m.id !== menuId);
            writeLocalDB(db);
            emitLocalState();
        },

        async createOrder(orderInput) {
            const { menuId, qty, variant, schedule, dropoff, payment, paymentRef, notes, buyer } = orderInput;
            const orderCode = 'ORD-' + Math.floor(200 + Math.random() * 7999);
            const orderId = 'ord-' + Date.now() + '-' + Math.floor(Math.random() * 999);
            const cleanRef = String(paymentRef || '').trim();
            const initialStatus = payment.includes('COD')
                ? 'Confirmed (COD)'
                : (cleanRef ? 'Payment Submitted' : 'Pending Verification');

            if (mode === 'firebase') {
                try {
                    await ensureMenuDocInFirestore(menuId);
                    const menuRef = fbDb.collection(COL.menus).doc(menuId);
                    const orderRef = fbDb.collection(COL.orders).doc(orderId);

                    let createdOrder = null;
                    await fbDb.runTransaction(async (tx) => {
                        const menuSnap = await tx.get(menuRef);
                        if (!menuSnap.exists) throw new Error('Menu PO tidak ditemukan.');
                        const menu = menuSnap.data();
                        if (menu.isOpen === false) throw new Error('Kloter PO ini sedang ditutup oleh penjual.');
                        if ((menu.quotaLeft || 0) < qty) {
                            throw new Error(`Sisa slot hanya ${menu.quotaLeft || 0} porsi.`);
                        }

                        createdOrder = {
                            id: orderId,
                            orderCode,
                            menuId,
                            menu: menu.title,
                            seller: menu.seller,
                            sellerUid: menu.sellerUid || 'seed-seller',
                            sellerWa: menu.sellerWa || '081260001122',
                            buyer: buyer.name,
                            buyerUid: buyer.uid,
                            buyerEmail: buyer.email,
                            buyerWa: buyer.wa || '',
                            major: buyer.major,
                            variant,
                            qty,
                            unitPrice: menu.price,
                            total: menu.price * qty,
                            schedule,
                            dropoff,
                            payment,
                            paymentRef: cleanRef,
                            notes: notes || '',
                            status: initialStatus,
                            reviewed: false,
                            createdAt: Date.now()
                        };

                        tx.update(menuRef, {
                            quotaLeft: (menu.quotaLeft || 0) - qty,
                            soldWeek: (menu.soldWeek || 0) + qty
                        });
                        tx.set(orderRef, createdOrder);
                    });

                    return createdOrder;
                } catch (err) {
                    throw new Error(formatFirebaseError(err));
                }
            }

            const db = readLocalDB();
            const mIdx = db.menus.findIndex((m) => m.id === menuId);
            if (mIdx === -1) throw new Error('Menu PO tidak ditemukan.');
            const menu = db.menus[mIdx];
            if (menu.isOpen === false) throw new Error('Kloter PO ini sedang ditutup oleh penjual.');
            if (menu.quotaLeft < qty) throw new Error(`Sisa slot hanya ${menu.quotaLeft} porsi.`);

            menu.quotaLeft -= qty;
            menu.soldWeek = (menu.soldWeek || 0) + qty;

            const createdOrder = {
                id: orderId,
                orderCode,
                menuId,
                menu: menu.title,
                seller: menu.seller,
                sellerUid: menu.sellerUid || 'seed-seller',
                sellerWa: menu.sellerWa || '081260001122',
                buyer: buyer.name,
                buyerUid: buyer.uid,
                buyerEmail: buyer.email,
                buyerWa: buyer.wa || '',
                major: buyer.major,
                variant,
                qty,
                unitPrice: menu.price,
                total: menu.price * qty,
                schedule,
                dropoff,
                payment,
                paymentRef: cleanRef,
                notes: notes || '',
                status: initialStatus,
                reviewed: false,
                createdAt: Date.now()
            };

            db.orders.unshift(createdOrder);
            writeLocalDB(db);
            emitLocalState();
            return createdOrder;
        },

        async confirmPayment(orderId, paymentRef) {
            const cleanRef = String(paymentRef || '').trim();
            if (!cleanRef) throw new Error('Masukkan kode referensi / nama pengirim terlebih dahulu.');

            if (mode === 'firebase') {
                try {
                    await fbDb.collection(COL.orders).doc(orderId).update({
                        status: 'Payment Submitted',
                        paymentRef: cleanRef,
                        updatedAt: Date.now()
                    });
                    return;
                } catch (err) {
                    throw new Error(formatFirebaseError(err));
                }
            }

            const db = readLocalDB();
            const oIdx = db.orders.findIndex((o) => o.id === orderId);
            if (oIdx === -1) throw new Error('Pesanan tidak ditemukan.');
            db.orders[oIdx].status = 'Payment Submitted';
            db.orders[oIdx].paymentRef = cleanRef;
            db.orders[oIdx].updatedAt = Date.now();
            writeLocalDB(db);
            emitLocalState();
        },

        async updateOrderStatus(orderId, newStatus) {
            if (mode === 'firebase') {
                try {
                    const orderRef = fbDb.collection(COL.orders).doc(orderId);
                    await fbDb.runTransaction(async (tx) => {
                        const orderSnap = await tx.get(orderRef);
                        if (!orderSnap.exists) throw new Error('Pesanan tidak ditemukan.');
                        const order = orderSnap.data();
                        const oldStatus = order.status;
                        if (oldStatus === newStatus) return;

                        if (order.menuId && (oldStatus === 'Cancelled' || newStatus === 'Cancelled')) {
                            const menuRef = fbDb.collection(COL.menus).doc(order.menuId);
                            const menuSnap = await tx.get(menuRef);
                            if (menuSnap.exists) {
                                const menu = menuSnap.data();
                                if (oldStatus !== 'Cancelled' && newStatus === 'Cancelled') {
                                    tx.update(menuRef, {
                                        quotaLeft: (menu.quotaLeft || 0) + (order.qty || 0),
                                        soldWeek: Math.max(0, (menu.soldWeek || 0) - (order.qty || 0))
                                    });
                                } else if (oldStatus === 'Cancelled' && newStatus !== 'Cancelled') {
                                    if ((menu.quotaLeft || 0) < (order.qty || 0)) {
                                        throw new Error('Kuota menu tidak mencukupi untuk mengaktifkan kembali pesanan ini.');
                                    }
                                    tx.update(menuRef, {
                                        quotaLeft: (menu.quotaLeft || 0) - (order.qty || 0),
                                        soldWeek: (menu.soldWeek || 0) + (order.qty || 0)
                                    });
                                }
                            }
                        }
                        tx.update(orderRef, { status: newStatus, updatedAt: Date.now() });
                    });
                    return;
                } catch (err) {
                    throw new Error(formatFirebaseError(err));
                }
            }

            const db = readLocalDB();
            const oIdx = db.orders.findIndex((o) => o.id === orderId);
            if (oIdx === -1) throw new Error('Pesanan tidak ditemukan.');
            const order = db.orders[oIdx];
            const oldStatus = order.status;
            if (oldStatus === newStatus) return;

            if (order.menuId && (oldStatus === 'Cancelled' || newStatus === 'Cancelled')) {
                const menu = db.menus.find((m) => m.id === order.menuId);
                if (menu) {
                    if (oldStatus !== 'Cancelled' && newStatus === 'Cancelled') {
                        menu.quotaLeft += order.qty || 0;
                        menu.soldWeek = Math.max(0, (menu.soldWeek || 0) - (order.qty || 0));
                    } else if (oldStatus === 'Cancelled' && newStatus !== 'Cancelled') {
                        if (menu.quotaLeft < (order.qty || 0)) {
                            throw new Error('Kuota menu tidak mencukupi untuk mengaktifkan kembali pesanan ini.');
                        }
                        menu.quotaLeft -= order.qty || 0;
                        menu.soldWeek = (menu.soldWeek || 0) + (order.qty || 0);
                    }
                }
            }
            order.status = newStatus;
            order.updatedAt = Date.now();
            writeLocalDB(db);
            emitLocalState();
        },

        async submitReview({ menuId, orderId, rating, comment, buyer }) {
            const cleanRating = Math.min(5, Math.max(1, Number(rating) || 5));
            const cleanComment = String(comment || '').trim();
            if (!cleanComment) throw new Error('Isi ulasan terlebih dahulu.');
            const authorLabel = `${buyer.name} - ${buyer.major}`;

            if (mode === 'firebase') {
                try {
                    const menuRef = fbDb.collection(COL.menus).doc(menuId);
                    const orderRef = fbDb.collection(COL.orders).doc(orderId);
                    const reviewRef = fbDb.collection(COL.reviews).doc('rev-' + Date.now());

                    await fbDb.runTransaction(async (tx) => {
                        const menuSnap = await tx.get(menuRef);
                        const orderSnap = await tx.get(orderRef);
                        if (!orderSnap.exists) throw new Error('Pesanan tidak ditemukan.');
                        if (orderSnap.data().reviewed) throw new Error('Pesanan ini sudah pernah diulas.');

                        if (menuSnap.exists) {
                            const menu = menuSnap.data();
                            const count = menu.reviewCount || 0;
                            const totalScore = (menu.rating || 5) * count + cleanRating;
                            const newCount = count + 1;
                            const newRating = Number((totalScore / newCount).toFixed(1));

                            tx.update(menuRef, {
                                rating: newRating,
                                reviewCount: newCount,
                                reviewQuote: cleanComment,
                                reviewAuthor: authorLabel
                            });
                        }

                        tx.update(orderRef, {
                            reviewed: true,
                            reviewRating: cleanRating,
                            reviewComment: cleanComment
                        });

                        tx.set(reviewRef, {
                            menuId,
                            orderId,
                            buyerUid: buyer.uid,
                            buyerName: buyer.name,
                            major: buyer.major,
                            rating: cleanRating,
                            comment: cleanComment,
                            createdAt: Date.now()
                        });
                    });
                    return;
                } catch (err) {
                    throw new Error(formatFirebaseError(err));
                }
            }

            const db = readLocalDB();
            const order = db.orders.find((o) => o.id === orderId);
            if (!order) throw new Error('Pesanan tidak ditemukan.');
            if (order.reviewed) throw new Error('Pesanan ini sudah pernah diulas.');

            const menu = db.menus.find((m) => m.id === menuId);
            if (menu) {
                const count = menu.reviewCount || 0;
                const newCount = count + 1;
                menu.rating = Number((((menu.rating || 5) * count + cleanRating) / newCount).toFixed(1));
                menu.reviewCount = newCount;
                menu.reviewQuote = cleanComment;
                menu.reviewAuthor = authorLabel;
            }

            order.reviewed = true;
            order.reviewRating = cleanRating;
            order.reviewComment = cleanComment;
            db.reviews.unshift({
                id: 'rev-' + Date.now(),
                menuId,
                orderId,
                buyerUid: buyer.uid,
                rating: cleanRating,
                comment: cleanComment,
                createdAt: Date.now()
            });

            writeLocalDB(db);
            emitLocalState();
        },

        async addWishlist({ title, requester, requesterUid }) {
            const cleanTitle = String(title || '').trim();
            if (!cleanTitle) throw new Error('Nama menu request tidak boleh kosong.');
            const id = 'w-' + Date.now();
            const voterKey = requesterUid || 'guest-local';
            const wishDoc = {
                id,
                title: cleanTitle,
                requester,
                requesterUid: voterKey,
                votes: 1,
                voterIds: [voterKey],
                createdAt: Date.now()
            };

            if (mode === 'firebase') {
                try {
                    const snap = await fbDb.collection(COL.wishlist).limit(1).get();
                    if (snap.empty) {
                        const batch = fbDb.batch();
                        DEFAULT_WISHLIST.forEach((w) => batch.set(fbDb.collection(COL.wishlist).doc(w.id), w));
                        await batch.commit();
                    }
                    await fbDb.collection(COL.wishlist).doc(id).set(wishDoc);
                    return wishDoc;
                } catch (err) {
                    throw new Error(formatFirebaseError(err));
                }
            }

            const db = readLocalDB();
            db.wishlist.unshift(wishDoc);
            writeLocalDB(db);
            emitLocalState();
            return wishDoc;
        },

        async toggleWishlistVote(wishId, voterKey) {
            const key = voterKey || 'guest-local';
            if (mode === 'firebase') {
                try {
                    const snap = await fbDb.collection(COL.wishlist).doc(wishId).get();
                    if (!snap.exists) {
                        const seedWish = DEFAULT_WISHLIST.find((w) => w.id === wishId);
                        if (seedWish) await fbDb.collection(COL.wishlist).doc(wishId).set(seedWish);
                    }
                    const ref = fbDb.collection(COL.wishlist).doc(wishId);
                    await fbDb.runTransaction(async (tx) => {
                        const doc = await tx.get(ref);
                        if (!doc.exists) throw new Error('Item wishlist tidak ditemukan.');
                        const data = doc.data();
                        const voters = Array.isArray(data.voterIds) ? [...data.voterIds] : [];
                        const idx = voters.indexOf(key);
                        let votes = Number(data.votes || 0);
                        if (idx === -1) {
                            voters.push(key);
                            votes += 1;
                        } else {
                            voters.splice(idx, 1);
                            votes = Math.max(0, votes - 1);
                        }
                        tx.update(ref, { voterIds: voters, votes });
                    });
                    return;
                } catch (err) {
                    throw new Error(formatFirebaseError(err));
                }
            }

            const db = readLocalDB();
            const item = db.wishlist.find((w) => w.id === wishId);
            if (!item) return;
            if (!Array.isArray(item.voterIds)) item.voterIds = [];
            const idx = item.voterIds.indexOf(key);
            if (idx === -1) {
                item.voterIds.push(key);
                item.votes = Number(item.votes || 0) + 1;
            } else {
                item.voterIds.splice(idx, 1);
                item.votes = Math.max(0, Number(item.votes || 0) - 1);
            }
            writeLocalDB(db);
            emitLocalState();
        },

        async subscribeNewsletter(email) {
            const cleanEmail = String(email || '').trim().toLowerCase();
            if (!cleanEmail.endsWith('@binus.ac.id')) {
                throw new Error('Masukkan alamat email @binus.ac.id untuk berlangganan notifikasi.');
            }
            const docId = cleanEmail.replace(/[^a-z0-9]/gi, '_');

            if (mode === 'firebase') {
                try {
                    await fbDb.collection(COL.newsletter).doc(docId).set({
                        email: cleanEmail,
                        subscribedAt: Date.now()
                    });
                    return { email: cleanEmail };
                } catch (err) {
                    throw new Error(formatFirebaseError(err));
                }
            }

            const db = readLocalDB();
            if (!db.newsletter.includes(cleanEmail)) {
                db.newsletter.push(cleanEmail);
                writeLocalDB(db);
            }
            return { email: cleanEmail };
        },

        async updateProfile(uid, updates) {
            if (!uid) throw new Error('Sesi akun tidak ditemukan.');
            const payload = {
                name: String(updates.name || '').trim(),
                nim: String(updates.nim || '').trim(),
                major: String(updates.major || '').trim(),
                wa: String(updates.wa || '').trim(),
                updatedAt: Date.now()
            };
            if (!payload.name || !payload.nim || !payload.major || !payload.wa) {
                throw new Error('Semua kolom profil wajib diisi.');
            }

            if (mode === 'firebase') {
                try {
                    await fbDb.collection(COL.users).doc(uid).set(payload, { merge: true });
                    const snap = await fbDb.collection(COL.users).doc(uid).get();
                    return snap.exists ? { uid, ...snap.data() } : { uid, ...payload };
                } catch (err) {
                    throw new Error(formatFirebaseError(err));
                }
            }

            const db = readLocalDB();
            const idx = db.users.findIndex((u) => u.uid === uid);
            if (idx === -1) throw new Error('Akun tidak ditemukan.');
            db.users[idx] = { ...db.users[idx], ...payload };
            writeLocalDB(db);
            const safe = { ...db.users[idx] };
            delete safe.passwordHash;
            if (listeners.onAuth) listeners.onAuth(safe);
            return safe;
        },

        async ensureChatRoom(menu, buyer) {
            if (!menu || !buyer) throw new Error('Data menu atau pengguna tidak valid.');
            const sellerUid = menu.sellerUid || 'seed-seller';
            const roomId = `chat-${menu.id}-${buyer.uid}`;

            if (mode === 'firebase') {
                try {
                    const ref = fbDb.collection(COL.chats).doc(roomId);
                    const snap = await ref.get();
                    if (snap.exists) return { id: snap.id, ...snap.data() };
                    const now = Date.now();
                    const d = new Date(now);
                    const timeStr = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
                    const newRoom = {
                        id: roomId,
                        menuId: menu.id,
                        menuTitle: menu.title,
                        dropoff: menu.dropoff,
                        sellerUid,
                        sellerName: menu.seller,
                        sellerMajor: menu.majorBatch || 'BINUS Medan',
                        buyerUid: buyer.uid,
                        buyerName: buyer.name,
                        buyerMajor: buyer.major || 'BINUS Medan',
                        isSeedSeller: String(sellerUid).startsWith('seed-'),
                        updatedAt: now,
                        messages: [
                            {
                                senderUid: sellerUid,
                                sender: 'seller',
                                senderName: menu.seller,
                                text: `Halo ${buyer.name}, ada yang bisa dibantu mengenai PO ${menu.title}? Jadwal pengantaran di ${menu.dropoff}.`,
                                time: timeStr,
                                createdAt: now
                            }
                        ]
                    };
                    await ref.set(newRoom);
                    return newRoom;
                } catch (err) {
                    throw new Error(formatFirebaseError(err));
                }
            }

            const db = readLocalDB();
            if (!Array.isArray(db.chats)) db.chats = buildStarterChats(buyer.uid);
            let existing = db.chats.find((c) => c.id === roomId || (c.menuId === menu.id && c.buyerUid === buyer.uid));
            if (!existing) {
                const now = Date.now();
                const d = new Date(now);
                const timeStr = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
                existing = {
                    id: roomId,
                    menuId: menu.id,
                    menuTitle: menu.title,
                    dropoff: menu.dropoff,
                    sellerUid,
                    sellerName: menu.seller,
                    sellerMajor: menu.majorBatch || 'BINUS Medan',
                    buyerUid: buyer.uid,
                    buyerName: buyer.name,
                    buyerMajor: buyer.major || 'BINUS Medan',
                    isSeedSeller: String(sellerUid).startsWith('seed-'),
                    updatedAt: now,
                    messages: [
                        {
                            senderUid: sellerUid,
                            sender: 'seller',
                            senderName: menu.seller,
                            text: `Halo ${buyer.name}, ada yang bisa dibantu mengenai PO ${menu.title}? Jadwal pengantaran di ${menu.dropoff}.`,
                            time: timeStr,
                            createdAt: now
                        }
                    ]
                };
                db.chats.unshift(existing);
                writeLocalDB(db);
                emitLocalState();
            }
            return existing;
        },

        async sendChatMessage(chatId, messageObj) {
            if (!chatId || !messageObj || !String(messageObj.text || '').trim()) return;
            const now = Date.now();
            const d = new Date(now);
            const timeStr = messageObj.time || (String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'));
            const msg = {
                senderUid: messageObj.senderUid || '',
                sender: messageObj.sender || 'buyer',
                senderName: messageObj.senderName || 'BINUSIAN',
                text: String(messageObj.text).trim(),
                time: timeStr,
                createdAt: now
            };

            if (mode === 'firebase') {
                try {
                    const ref = fbDb.collection(COL.chats).doc(chatId);
                    await fbDb.runTransaction(async (tx) => {
                        const doc = await tx.get(ref);
                        if (!doc.exists) throw new Error('Ruang obrolan tidak ditemukan.');
                        const data = doc.data();
                        const msgs = Array.isArray(data.messages) ? [...data.messages, msg] : [msg];
                        tx.update(ref, { messages: msgs, updatedAt: now });
                    });
                    return msg;
                } catch (err) {
                    throw new Error(formatFirebaseError(err));
                }
            }

            const db = readLocalDB();
            const room = (db.chats || []).find((c) => c.id === chatId);
            if (!room) throw new Error('Ruang obrolan tidak ditemukan.');
            if (!Array.isArray(room.messages)) room.messages = [];
            room.messages.push(msg);
            room.updatedAt = now;
            writeLocalDB(db);
            emitLocalState();
            return msg;
        }
    };

    global.BiteNusService = service;
})(window);
