'use strict';

const DEFAULT_PRESET_PHOTO = 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=85';

const state = {
    mode: 'local',
    currentUser: null,
    activeFilter: 'ALL',
    activeSpotlightIdx: 0,
    activeChatId: null,
    carouselTimer: null,
    isCarouselPaused: false,
    menus: [],
    wishlist: [],
    orders: [],
    chats: [],
    currentHubTab: 'orders',
    sellerRecapFilter: 'auto',
    openReviewOrderId: null,
    openPaymentOrderId: null,
    editingMenuId: null,
    demoSampleOverrides: {}
};

let uploadedSellerImageURL = DEFAULT_PRESET_PHOTO;
let pendingSellerPhotoFile = null;

function escapeHtml(str) {
    return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function buildWaLink(phone, message) {
    const digits = String(phone || '').replace(/\D/g, '');
    if (digits.length < 8) return '';
    const intl = digits.startsWith('0') ? '62' + digits.slice(1) : digits;
    return `https://wa.me/${intl}?text=${encodeURIComponent(message || '')}`;
}

function safeImageUrl(url) {
    const val = String(url || '').trim();
    if (/^(https?:\/\/|data:image\/|blob:)/i.test(val)) return val;
    return DEFAULT_PRESET_PHOTO;
}

function formatIDR(num) {
    return 'Rp ' + Number(num || 0).toLocaleString('id-ID');
}

function showToast(title, message, isError = false) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `pointer-events-auto rounded-2xl p-4 shadow-2xl border-2 animate-fade-slide ${isError ? 'bg-crimson text-cream border-cream/40' : 'bg-espresso text-cream border-sand/40'}`;
    const iconSvg = isError
        ? `<svg class="w-4 h-4 text-cream shrink-0 mt-0.5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"/></svg>`
        : `<svg class="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`;
    toast.innerHTML = `
        <div class="flex items-start justify-between gap-3">
            <div class="flex items-start gap-2.5">
                ${iconSvg}
                <div>
                    <p class="text-[11px] uppercase tracking-widest font-bold text-sand">${escapeHtml(title)}</p>
                    <p class="text-xs text-cream/95 mt-1 leading-relaxed">${escapeHtml(message)}</p>
                </div>
            </div>
            <button type="button" onclick="this.parentElement.parentElement.remove()" class="text-xs text-cream/75 hover:text-cream font-bold px-1">✕</button>
        </div>
    `;
    container.appendChild(toast);
    setTimeout(() => {
        if (toast.parentElement) toast.remove();
    }, 4500);
}

function showAuthModalAlert(message, isError = true) {
    const box = document.getElementById('authModalAlert');
    if (!box) return;
    box.textContent = message;
    box.className = isError
        ? 'mb-4 px-4 py-3 rounded-2xl text-xs font-semibold border bg-crimson/10 text-crimson border-crimson/35'
        : 'mb-4 px-4 py-3 rounded-2xl text-xs font-semibold border bg-emerald-900/10 text-emerald-800 border-emerald-700/30';
}

function hideAuthModalAlert() {
    const box = document.getElementById('authModalAlert');
    if (box) box.classList.add('hidden');
}

function renderModeBadge() {
    const badge = document.getElementById('bitenusModeBadge');
    if (!badge) return;
    if (state.mode === 'firebase') {
        badge.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span><span>Firebase Cloud</span>`;
        badge.title = 'Terhubung ke Firebase Auth, Firestore & Storage';
    } else {
        badge.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-amber-300"></span><span>Mode Lokal (Demo)</span>`;
        badge.title = 'Berjalan offline dengan localStorage. Isi firebase-config.js untuk mengaktifkan Firebase Cloud.';
    }
}

function showModeInfoToast() {
    if (state.mode === 'firebase') {
        showToast('Firebase Cloud Aktif', 'Semua menu, pesanan, ulasan, dan wishlist tersinkronisasi real-time ke Firebase.');
    } else {
        showToast('Mode Lokal (Fallback)', 'Data tersimpan aman di browser (localStorage). Lengkapi firebase-config.js untuk sinkronisasi online multi-perangkat.');
    }
}

function getMyOrders() {
    if (!state.currentUser) return [];
    return state.orders.filter((o) => o.buyerUid === state.currentUser.uid);
}

function updateOrderBadge() {
    const el = document.getElementById('orderBadgeCount');
    if (el) el.textContent = String(getMyOrders().length);
}

function updateChatBadge() {
    const el = document.getElementById('chatBadgeCount');
    if (el) el.textContent = String(state.currentUser ? state.chats.length : 0);
}

function renderAuthHeader() {
    const slot = document.getElementById('authHeaderSlot');
    if (!slot) return;
    if (state.currentUser) {
        const initial = (state.currentUser.name || 'B').trim().charAt(0).toUpperCase();
        slot.innerHTML = `
            <div class="flex items-center gap-2">
                <button type="button" onclick="openProfileModal()" class="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cream/10 border border-cream/30 hover:bg-cream/20 transition-all text-left" title="Lihat & Edit Profil BINUSIAN">
                    <span class="w-6 h-6 rounded-full bg-crimson text-cream text-[11px] font-bold flex items-center justify-center uppercase">${escapeHtml(initial)}</span>
                    <div class="hidden md:block leading-tight">
                        <div class="text-xs font-bold text-cream">${escapeHtml(state.currentUser.name)}</div>
                        <div class="text-[10px] text-sand/75">${escapeHtml(state.currentUser.major)}</div>
                    </div>
                </button>
                <button type="button" onclick="logoutUser()" class="px-3.5 py-2 rounded-full border border-cream/30 text-[11px] uppercase tracking-wider text-cream hover:bg-crimson hover:border-crimson transition-all">
                    Sign Out
                </button>
            </div>
        `;
    } else {
        slot.innerHTML = `
            <button type="button" onclick="openAuthModal('signin')" class="px-5 py-2 rounded-full bg-cream text-espresso text-xs uppercase tracking-widest font-semibold hover:bg-sand transition-all">
                Sign In
            </button>
        `;
    }
    updateOrderBadge();
    updateChatBadge();
}

function getSpotlightSlides() {
    const slides = state.menus.filter((m) => m.isSpotlight);
    return slides.length > 0 ? slides : state.menus.slice(0, 5);
}

function resetProgressAnimation() {
    const bar = document.getElementById('carouselProgressBar');
    if (!bar) return;
    bar.classList.remove('slide-progress-active');
    void bar.offsetWidth;
    bar.classList.add('slide-progress-active');
    if (state.isCarouselPaused) {
        bar.classList.add('paused-animation');
    } else {
        bar.classList.remove('paused-animation');
    }
}

function startCarouselTimer() {
    clearInterval(state.carouselTimer);
    resetProgressAnimation();
    state.carouselTimer = setInterval(() => {
        if (!state.isCarouselPaused) {
            const slides = getSpotlightSlides();
            if (slides.length === 0) return;
            state.activeSpotlightIdx = (state.activeSpotlightIdx + 1) % slides.length;
            renderSpotlight();
        }
    }, 4500);
}

function pauseCarousel() {
    state.isCarouselPaused = true;
    const bar = document.getElementById('carouselProgressBar');
    const status = document.getElementById('carouselStatusText');
    if (bar) bar.classList.add('paused-animation');
    if (status) status.textContent = 'Dijeda (Hover)';
}

function resumeCarousel() {
    state.isCarouselPaused = false;
    const bar = document.getElementById('carouselProgressBar');
    const status = document.getElementById('carouselStatusText');
    if (bar) bar.classList.remove('paused-animation');
    if (status) status.textContent = 'Auto-Slide Aktif (4.5d)';
}

function selectSpotlight(idx) {
    state.activeSpotlightIdx = idx;
    renderSpotlight();
    startCarouselTimer();
}

function nextSlide() {
    const slides = getSpotlightSlides();
    if (slides.length === 0) return;
    state.activeSpotlightIdx = (state.activeSpotlightIdx + 1) % slides.length;
    renderSpotlight();
    startCarouselTimer();
}

function prevSlide() {
    const slides = getSpotlightSlides();
    if (slides.length === 0) return;
    state.activeSpotlightIdx = (state.activeSpotlightIdx - 1 + slides.length) % slides.length;
    renderSpotlight();
    startCarouselTimer();
}

function renderSpotlight() {
    const spotlightMenus = getSpotlightSlides();
    const container = document.getElementById('spotlightDisplay');
    const counterLabel = document.getElementById('slideCounterLabel');
    const thumbsContainer = document.getElementById('carouselThumbnails');

    if (!container || spotlightMenus.length === 0) return;
    if (state.activeSpotlightIdx >= spotlightMenus.length) {
        state.activeSpotlightIdx = 0;
    }

    const item = spotlightMenus[state.activeSpotlightIdx];
    const isClosed = item.isOpen === false;
    const isSoldOut = item.quotaLeft <= 0;
    const canOrder = !isClosed && !isSoldOut;
    const ing = Array.isArray(item.ingredients) ? item.ingredients : ['Bahan Pilihan', 'Homemade Segar', 'Halal'];

    if (counterLabel) {
        const currentNum = String(state.activeSpotlightIdx + 1).padStart(2, '0');
        const totalNum = String(spotlightMenus.length).padStart(2, '0');
        counterLabel.textContent = `${currentNum} / ${totalNum}`;
    }

    resetProgressAnimation();

    container.innerHTML = `
        <div class="animate-fade-slide">
            <div class="text-center mb-2">
                <span class="inline-block px-4 py-1 rounded-full bg-crimson text-cream text-[11px] uppercase tracking-[0.22em] font-semibold shadow-sm">
                    ${escapeHtml(item.spotlightTag || 'SPOTLIGHT PO')} — ${escapeHtml(item.spotlightStat || `${item.soldWeek || 0} Terjual`)}
                </span>
            </div>

            <h1 class="font-display font-bold text-4xl sm:text-6xl lg:text-[82px] text-center uppercase tracking-tight leading-[0.95] text-cream relative z-10">
                ${escapeHtml(item.title)}
            </h1>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center -mt-2 sm:-mt-5">
                <div class="lg:col-span-3 space-y-3 order-2 lg:order-1 text-xs">
                    <div class="flex items-center justify-between py-2 border-b editorial-border-light">
                        <span class="text-sand/60 font-serif italic text-sm">/01</span>
                        <span class="text-cream font-medium text-right">${escapeHtml(ing[0] || '-')}</span>
                    </div>
                    <div class="flex items-center justify-between py-2 border-b editorial-border-light">
                        <span class="text-sand/60 font-serif italic text-sm">/02</span>
                        <span class="text-cream font-medium text-right">${escapeHtml(ing[1] || '-')}</span>
                    </div>
                    <div class="flex items-center justify-between py-2 border-b editorial-border-light">
                        <span class="text-sand/60 font-serif italic text-sm">/03</span>
                        <span class="text-cream font-medium text-right">${escapeHtml(ing[2] || '-')}</span>
                    </div>

                    <div class="pt-5">
                        <div class="font-display text-3xl font-bold text-cream">${formatIDR(item.price)}</div>
                        <p class="text-sand/75 text-xs mt-1.5 leading-relaxed">${escapeHtml(item.subtitle)} — oleh ${escapeHtml(item.seller)} (${escapeHtml(item.majorBatch)}).</p>
                        <div class="mt-5 flex flex-wrap gap-2.5">
                            <button type="button" onclick="openOrderModal('${escapeHtml(item.id)}')" ${canOrder ? '' : 'disabled'}
                                class="px-6 py-3 rounded-full text-xs uppercase tracking-widest font-bold transition-all shadow-lg ${canOrder ? 'bg-cream text-espresso hover:bg-crimson hover:text-cream' : 'bg-cream/25 text-cream/60 cursor-not-allowed'}">
                                ${isClosed ? 'PO Ditutup' : (isSoldOut ? 'Kuota Penuh' : 'Ikut PO Sekarang')}
                            </button>
                            <button type="button" onclick="startChatWithSeller('${escapeHtml(item.id)}')"
                                class="px-5 py-3 rounded-full border border-cream/40 text-cream text-xs uppercase tracking-widest font-semibold hover:bg-cream/15 transition-all">
                                Chat Penjual
                            </button>
                        </div>
                    </div>
                </div>

                <div class="lg:col-span-6 flex justify-center order-1 lg:order-2">
                    <div class="relative w-64 h-64 sm:w-80 sm:h-80 lg:w-[390px] lg:h-[390px] rounded-full overflow-hidden border-4 border-sand/20 hero-plate-shadow group">
                        <img src="${safeImageUrl(item.image)}" alt="${escapeHtml(item.title)}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" onerror="this.src='https://placehold.co/800x800/EFE6D5/3E2315?text=${encodeURIComponent(item.title)}'">
                    </div>
                </div>

                <div class="lg:col-span-3 space-y-4 order-3 text-xs">
                    <div class="py-2.5 border-b editorial-border-light flex justify-between gap-4">
                        <span class="text-sand/65 uppercase tracking-wider">Tutup PO</span>
                        <span class="font-bold text-cream text-right">${escapeHtml(item.closeIn)}</span>
                    </div>
                    <div class="py-2.5 border-b editorial-border-light flex justify-between gap-4">
                        <span class="text-sand/65 uppercase tracking-wider">Sisa Kuota</span>
                        <span class="font-bold text-sand text-right">${isClosed ? 'Ditutup' : `${item.quotaLeft} dari ${item.quotaTotal} Porsi`}</span>
                    </div>
                    <div class="py-2.5 border-b editorial-border-light flex justify-between gap-4">
                        <span class="text-sand/65 uppercase tracking-wider">Drop-Off</span>
                        <span class="font-medium text-cream text-right">${escapeHtml(item.dropoff)}</span>
                    </div>

                    <div class="bg-espressoDark/70 border editorial-border-light rounded-2xl p-4 mt-4">
                        <div class="flex items-center justify-between mb-1.5">
                            <span class="text-[10px] uppercase tracking-widest text-sand font-semibold">Ulasan BINUSIAN</span>
                            <span class="text-xs font-bold text-cream">${Number(item.rating || 5).toFixed(1)} / 5.0</span>
                        </div>
                        <p class="font-serif italic text-sm text-cream/90 leading-snug">"${escapeHtml(item.reviewQuote || 'Menu favorit mahasiswa BINUS Medan!')}"</p>
                        <p class="text-[11px] text-sand/65 mt-2">— ${escapeHtml(item.reviewAuthor || 'BINUSIAN Medan')}</p>
                    </div>
                </div>
            </div>
        </div>
    `;

    if (thumbsContainer) {
        thumbsContainer.innerHTML = spotlightMenus.map((slide, i) => {
            const isActive = i === state.activeSpotlightIdx;
            return `
                <button type="button" onclick="selectSpotlight(${i})" class="text-left p-2.5 rounded-2xl border transition-all flex items-center gap-3 ${isActive ? 'bg-cream text-espresso border-cream shadow-md' : 'bg-espressoDark/50 text-cream border-cream/15 hover:border-cream/40'}">
                    <img src="${safeImageUrl(slide.image)}" alt="${escapeHtml(slide.title)}" class="w-11 h-11 rounded-xl object-cover shrink-0">
                    <div class="min-w-0 flex-1">
                        <div class="text-[9px] uppercase tracking-wider font-bold truncate ${isActive ? 'text-crimson' : 'text-sand/75'}">${escapeHtml(slide.spotlightTag || 'PO AKTIF')}</div>
                        <div class="font-display text-xs font-bold uppercase truncate mt-0.5">${escapeHtml(slide.title)}</div>
                        <div class="text-[10px] truncate ${isActive ? 'text-muted' : 'text-sand/60'}">${formatIDR(slide.price)} • ${slide.soldWeek || 0} terjual</div>
                    </div>
                </button>
            `;
        }).join('');
    }
}

function setFilter(filterKey) {
    state.activeFilter = filterKey;
    document.querySelectorAll('.filter-pill').forEach((btn) => {
        btn.className = 'filter-pill px-4 py-2 rounded-full text-xs uppercase tracking-wider font-medium border editorial-border text-espresso hover:bg-sand transition-all whitespace-nowrap';
    });
    const activeBtn = document.getElementById(`filter-${filterKey}`);
    if (activeBtn) {
        activeBtn.className = 'filter-pill px-4 py-2 rounded-full text-xs uppercase tracking-wider font-semibold bg-espresso text-cream transition-all whitespace-nowrap';
    }
    renderMenuGrid();
}

function renderMenuGrid() {
    const container = document.getElementById('menuGridContainer');
    if (!container) return;
    const query = (document.getElementById('catalogSearch')?.value || '').toLowerCase();

    const filtered = state.menus.filter((item) => {
        const matchesSearch =
            String(item.title || '').toLowerCase().includes(query) ||
            String(item.seller || '').toLowerCase().includes(query) ||
            String(item.majorBatch || '').toLowerCase().includes(query) ||
            String(item.subtitle || '').toLowerCase().includes(query);
        if (!matchesSearch) return false;
        if (state.activeFilter === 'ALL') return true;
        if (state.activeFilter === 'OPEN_TODAY' || state.activeFilter === 'READY_BESOK') {
            return item.statusTag === state.activeFilter;
        }
        return item.category === state.activeFilter;
    });

    if (filtered.length === 0) {
        container.innerHTML = `
            <div class="col-span-full py-12 text-center border editorial-border rounded-3xl bg-sand/40">
                <p class="font-serif italic text-xl text-espresso">Belum ada kloter PO yang sesuai dengan filter pencarian.</p>
                <button type="button" onclick="document.getElementById('catalogSearch').value=''; setFilter('ALL');" class="mt-4 px-5 py-2 rounded-full bg-espresso text-cream text-xs uppercase tracking-wider">Reset Filter</button>
            </div>
        `;
        return;
    }

    container.innerHTML = filtered.map((item) => {
        const isClosed = item.isOpen === false;
        const isSoldOut = item.quotaLeft <= 0;
        const disabled = isClosed || isSoldOut;
        const badgeText = isClosed ? 'PO Ditutup' : (isSoldOut ? 'Sold Out' : `Sisa ${item.quotaLeft} Slot`);
        const btnText = isClosed ? 'PO Ditutup' : (isSoldOut ? 'Kuota Penuh' : 'Pesan Pre-Order');
        const ingredients = Array.isArray(item.ingredients) ? item.ingredients : [];

        return `
            <article class="group flex flex-col justify-between bg-sand/55 rounded-3xl p-4 border editorial-border hover:border-espresso/40 transition-all">
                <div>
                    <div class="relative rounded-2xl overflow-hidden aspect-[4/3] bg-sand mb-4">
                        <img src="${safeImageUrl(item.image)}" alt="${escapeHtml(item.title)}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" onerror="this.src='https://placehold.co/600x450/EFE6D5/3E2315?text=${encodeURIComponent(item.title)}'">
                        <div class="absolute top-3 left-3 flex flex-wrap gap-1.5">
                            <span class="px-3 py-1 rounded-full ${isClosed ? 'bg-crimson/90' : 'bg-espresso/90'} text-cream text-[10px] uppercase tracking-wider font-semibold">
                                ${badgeText}
                            </span>
                        </div>
                        <div class="absolute bottom-3 right-3">
                            <span class="px-2.5 py-1 rounded-full bg-cream/95 text-espresso text-[10px] font-bold">
                                Rating ${Number(item.rating || 5).toFixed(1)}
                            </span>
                        </div>
                    </div>

                    <div class="flex items-start justify-between gap-2 mb-2">
                        <h3 class="font-display text-lg font-bold text-espresso uppercase leading-snug">${escapeHtml(item.title)}</h3>
                        <span class="font-display text-base font-bold text-crimson whitespace-nowrap">${formatIDR(item.price)}</span>
                    </div>

                    <p class="text-xs text-muted line-clamp-2 leading-relaxed mb-3">${escapeHtml(item.subtitle)}</p>

                    <div class="flex flex-wrap gap-1 mb-3">
                        ${ingredients.map((ing) => `<span class="px-2 py-0.5 rounded-md bg-cream border editorial-border text-[10px] text-espresso/90">${escapeHtml(ing)}</span>`).join('')}
                    </div>

                    <div class="py-2.5 px-3 rounded-xl bg-cream border editorial-border text-[11px] space-y-1 mb-4">
                        <div class="flex justify-between gap-2">
                            <span class="text-muted">Penjual</span>
                            <span class="font-semibold text-espresso text-right">${escapeHtml(item.seller)} (${escapeHtml(item.majorBatch)})</span>
                        </div>
                        <div class="flex justify-between gap-2">
                            <span class="text-muted">Drop-Off</span>
                            <span class="font-medium text-ink text-right">${escapeHtml(item.deliveryDay)}</span>
                        </div>
                    </div>
                </div>

                <div class="grid grid-cols-3 gap-2">
                    <button type="button" onclick="openOrderModal('${escapeHtml(item.id)}')" ${disabled ? 'disabled' : ''} class="col-span-2 py-2.5 rounded-full text-xs uppercase tracking-widest font-bold transition-all ${disabled ? 'bg-muted/30 text-muted cursor-not-allowed' : 'border border-espresso text-espresso hover:bg-espresso hover:text-cream'}">
                        ${btnText}
                    </button>
                    <button type="button" onclick="startChatWithSeller('${escapeHtml(item.id)}')" class="py-2.5 rounded-full border border-crimson text-crimson text-[11px] uppercase tracking-wider font-bold hover:bg-crimson hover:text-cream transition-all">
                        Chat
                    </button>
                </div>
            </article>
        `;
    }).join('');
}

function getVoterKey() {
    return state.currentUser ? state.currentUser.uid : 'guest-local';
}

function renderWishlist() {
    const container = document.getElementById('wishlistContainer');
    if (!container) return;
    const voterKey = getVoterKey();

    if (state.wishlist.length === 0) {
        container.innerHTML = `<p class="text-xs text-sand/75 py-4">Belum ada request menu. Jadilah yang pertama mengajukan!</p>`;
        return;
    }

    container.innerHTML = state.wishlist.map((w) => {
        const voted = Array.isArray(w.voterIds) && w.voterIds.includes(voterKey);
        return `
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-cream/10 border editorial-border-light">
                <div class="min-w-0">
                    <h4 class="text-sm font-bold text-cream">${escapeHtml(w.title)}</h4>
                    <p class="text-[11px] text-sand/70 mt-0.5">Diajukan oleh ${escapeHtml(w.requester)}</p>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                    <button type="button" onclick="prefillPOFromWishlist('${escapeHtml(w.title)}')" class="px-3 py-2 rounded-full border border-cream/30 text-[10px] uppercase tracking-wider font-semibold text-sand hover:bg-cream hover:text-espresso transition-all">
                        Buka PO Ini →
                    </button>
                    <button type="button" onclick="toggleVote('${escapeHtml(w.id)}')" class="px-4 py-2 rounded-full text-xs font-bold tracking-wider transition-all shrink-0 ${voted ? 'bg-cream text-espresso' : 'border border-cream/40 text-cream hover:bg-cream/15'}">
                        ${voted ? 'Voted' : 'Upvote'} (${Number(w.votes || 0)})
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function prefillPOFromWishlist(title) {
    const titleInput = document.getElementById('newMenuTitle');
    if (!titleInput) return;
    titleInput.value = title;
    titleInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => titleInput.focus(), 300);
    showToast('Form Kloter PO Diisi', `Nama menu "${title}" siap dilengkapi detailnya untuk dibuka PO.`);
}

async function toggleVote(id) {
    if (state.mode === 'firebase' && !state.currentUser) {
        openAuthModal('signin');
        showToast('Sign In Diperlukan', 'Silakan Sign In akun @binus.ac.id untuk memberi vote Titip PO.', true);
        return;
    }
    try {
        await window.BiteNusService.toggleWishlistVote(id, getVoterKey());
    } catch (err) {
        showToast('Gagal Vote', err.message, true);
    }
}

async function submitWishlist(e) {
    e.preventDefault();
    if (state.mode === 'firebase' && !state.currentUser) {
        openAuthModal('signin');
        showToast('Sign In Diperlukan', 'Silakan Sign In akun @binus.ac.id untuk mengajukan request menu.', true);
        return;
    }
    const input = document.getElementById('wishlistInput');
    const title = input.value.trim();
    if (!title) return;
    const btn = e.target.querySelector('button[type="submit"]');
    if (btn) btn.disabled = true;

    try {
        const author = state.currentUser
            ? `${state.currentUser.name} - ${state.currentUser.major}`
            : 'Mahasiswa BINUS Medan';
        await window.BiteNusService.addWishlist({
            title,
            requester: author,
            requesterUid: getVoterKey()
        });
        input.value = '';
        showToast('Request Titip PO Terkirim', `Permintaan "${title}" berhasil ditambahkan ke papan voting BINUSIAN.`);
    } catch (err) {
        showToast('Gagal Mengirim Request', err.message, true);
    } finally {
        if (btn) btn.disabled = false;
    }
}

function openAuthModal(mode = 'signin') {
    hideAuthModalAlert();
    document.getElementById('authModal').classList.remove('hidden');
    switchAuthTab(mode);
}

function switchAuthTab(mode) {
    hideAuthModalAlert();
    const signInForm = document.getElementById('signInForm');
    const registerForm = document.getElementById('registerForm');
    const tabSignIn = document.getElementById('tabSignIn');
    const tabRegister = document.getElementById('tabRegister');
    const title = document.getElementById('authModalTitle');

    if (mode === 'signin') {
        signInForm.classList.remove('hidden');
        registerForm.classList.add('hidden');
        tabSignIn.className = 'py-2 rounded-full text-xs uppercase tracking-wider font-bold bg-espresso text-cream transition-all';
        tabRegister.className = 'py-2 rounded-full text-xs uppercase tracking-wider font-semibold text-espresso transition-all';
        title.textContent = 'Sign In BINUSIAN';
    } else {
        signInForm.classList.add('hidden');
        registerForm.classList.remove('hidden');
        tabRegister.className = 'py-2 rounded-full text-xs uppercase tracking-wider font-bold bg-espresso text-cream transition-all';
        tabSignIn.className = 'py-2 rounded-full text-xs uppercase tracking-wider font-semibold text-espresso transition-all';
        title.textContent = 'Registrasi BINUSIAN';
    }
}

async function handleSignIn(e) {
    e.preventDefault();
    hideAuthModalAlert();
    const email = document.getElementById('loginEmail').value.trim().toLowerCase();
    const password = document.getElementById('loginPassword').value;
    const btn = e.target.querySelector('button[type="submit"]');
    if (btn) btn.disabled = true;

    try {
        const user = await window.BiteNusService.signIn(email, password);
        e.target.reset();
        closeModal('authModal');
        showToast('Berhasil Sign In', `Selamat datang kembali, ${user.name} (${user.major}).`);
    } catch (err) {
        showAuthModalAlert(err.message, true);
        showToast('Sign In Gagal', err.message, true);
    } finally {
        if (btn) btn.disabled = false;
    }
}

async function handleRegister(e) {
    e.preventDefault();
    hideAuthModalAlert();
    const name = document.getElementById('regName').value.trim();
    const nim = document.getElementById('regNim').value.trim();
    const major = document.getElementById('regMajor').value.trim();
    const email = document.getElementById('regEmail').value.trim().toLowerCase();
    const wa = document.getElementById('regWa').value.trim();
    const password = document.getElementById('regPassword').value;
    const btn = e.target.querySelector('button[type="submit"]');
    if (btn) btn.disabled = true;

    try {
        const user = await window.BiteNusService.register({ name, nim, major, email, wa, password });
        e.target.reset();
        closeModal('authModal');
        showToast('Akun Terverifikasi', `Selamat bergabung di BiteNus, ${user.name} (${user.major})!`);
    } catch (err) {
        showAuthModalAlert(err.message, true);
        showToast('Registrasi Gagal', err.message, true);
    } finally {
        if (btn) btn.disabled = false;
    }
}

async function demoLogin() {
    hideAuthModalAlert();
    try {
        const user = await window.BiteNusService.demoLogin();
        closeModal('authModal');
        showToast('Berhasil Sign In (Demo)', `Masuk sebagai ${user.name} (${user.major}).`);
    } catch (err) {
        showAuthModalAlert(err.message, true);
        showToast('Demo Sign In Gagal', err.message, true);
    }
}

async function logoutUser() {
    try {
        await window.BiteNusService.signOut();
        showToast('Berhasil Sign Out', 'Sesi akun BINUSIAN kamu telah diakhiri.');
    } catch (err) {
        showToast('Gagal Sign Out', err.message, true);
    }
}

function updateOrderTotal(unitPrice) {
    const qtyEl = document.getElementById('orderQty');
    const previewEl = document.getElementById('orderTotalPreview');
    if (!qtyEl || !previewEl) return;
    const qty = Math.max(1, parseInt(qtyEl.value, 10) || 1);
    previewEl.textContent = formatIDR(unitPrice * qty);
}

function toggleOrderPaymentInfo() {
    const select = document.getElementById('orderPayment');
    const box = document.getElementById('orderPaymentInfoBox');
    if (!select || !box) return;
    if (select.value.includes('COD')) {
        box.classList.add('hidden');
    } else {
        box.classList.remove('hidden');
    }
}

function openOrderModal(menuId) {
    const item = state.menus.find((m) => m.id === menuId);
    if (!item) return;
    if (item.isOpen === false) {
        showToast('Kloter Ditutup', 'Penjual sedang menutup kloter PO ini.', true);
        return;
    }
    if (item.quotaLeft <= 0) {
        showToast('Kuota Penuh', 'Maaf, kuota porsi kloter ini sudah habis.', true);
        return;
    }

    const modal = document.getElementById('orderModal');
    const content = document.getElementById('orderModalContent');

    const userNotice = state.currentUser
        ? `<div class="p-3 rounded-xl bg-sand/70 border editorial-border text-xs flex justify-between items-center mb-4">
                <span>Pemesan Terverifikasi: <strong>${escapeHtml(state.currentUser.name)}</strong> (${escapeHtml(state.currentUser.major)})</span>
                <span class="text-[10px] uppercase tracking-wider font-bold text-crimson">Verified</span>
           </div>`
        : `<div class="p-3 rounded-xl bg-crimson/10 border border-crimson/30 text-xs flex justify-between items-center mb-4">
                <span>Kamu belum Sign In akun BINUSIAN.</span>
                <button type="button" onclick="closeModal('orderModal'); openAuthModal('signin')" class="underline font-bold text-crimson">Sign In Dulu</button>
           </div>`;

    const dropoffOptions = [...new Set([
        item.dropoff,
        'Lobi Utama BINUS Medan',
        'Kantin Lt. 1 BINUS Medan',
        'Area Parkir Mahasiswa'
    ].filter(Boolean))];

    const ingredients = Array.isArray(item.ingredients) ? item.ingredients : [];
    const variants = Array.isArray(item.variants) && item.variants.length > 0 ? item.variants : ['Original'];
    const ratingVal = Number(item.rating || 5).toFixed(1);
    const revCount = Number(item.reviewCount || 0);

    content.innerHTML = `
        <span class="text-[10px] uppercase tracking-[0.24em] text-crimson font-bold">Form Pre-Order Kampus</span>
        <h3 class="font-display text-2xl font-bold text-espresso mt-1">${escapeHtml(item.title)}</h3>
        <p class="text-xs text-muted mb-3">Oleh ${escapeHtml(item.seller)} (${escapeHtml(item.majorBatch)}) • Sisa ${item.quotaLeft} Porsi • Rating ${ratingVal}/5.0 (${revCount} ulasan)</p>

        ${item.reviewQuote ? `
            <div class="p-3 rounded-2xl bg-espresso text-cream mb-3 text-xs">
                <p class="font-serif italic text-sm text-cream/95">"${escapeHtml(item.reviewQuote)}"</p>
                <p class="text-[10px] text-sand/75 mt-1">— ${escapeHtml(item.reviewAuthor || 'BINUSIAN Medan')}</p>
            </div>
        ` : ''}

        <div class="p-3 rounded-2xl bg-sand/50 border editorial-border mb-4">
            <div class="text-[10px] uppercase tracking-widest font-bold text-espresso mb-1.5">Bahan Utama yang Digunakan</div>
            <div class="flex flex-wrap gap-1.5">
                ${ingredients.map((ing) => `<span class="px-2.5 py-1 rounded-full bg-cream border editorial-border text-[11px] font-medium text-ink">${escapeHtml(ing)}</span>`).join('')}
            </div>
        </div>

        ${userNotice}

        <form onsubmit="submitPreOrder(event, '${escapeHtml(item.id)}')" class="space-y-4">
            <div class="grid grid-cols-2 gap-3">
                <div>
                    <label class="block text-[11px] uppercase tracking-wider font-bold text-espresso mb-1">Jumlah Porsi</label>
                    <input type="number" id="orderQty" required min="1" max="${item.quotaLeft}" value="1" oninput="updateOrderTotal(${item.price})" class="w-full px-3.5 py-2 rounded-xl bg-sand/60 border editorial-border text-xs focus:outline-none focus:border-espresso">
                </div>
                <div>
                    <label class="block text-[11px] uppercase tracking-wider font-bold text-espresso mb-1">Pilih Varian</label>
                    <select id="orderVariant" class="w-full px-3 py-2 rounded-xl bg-sand/60 border editorial-border text-xs focus:outline-none focus:border-espresso">
                        ${variants.map((v) => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`).join('')}
                    </select>
                </div>
            </div>

            <div class="grid grid-cols-2 gap-3">
                <div>
                    <label class="block text-[11px] uppercase tracking-wider font-bold text-espresso mb-1">Sesi Ambil Kampus</label>
                    <select id="orderSchedule" class="w-full px-3 py-2 rounded-xl bg-sand/60 border editorial-border text-xs focus:outline-none focus:border-espresso">
                        <option value="Besok 12.00 - 13.00 WIB">Istirahat Siang (12.00)</option>
                        <option value="Besok 15.00 - 16.00 WIB">Pergantian Sore (15.00)</option>
                        <option value="Besok 17.30 - 18.30 WIB">Pulang Kuliah (17.30)</option>
                    </select>
                </div>
                <div>
                    <label class="block text-[11px] uppercase tracking-wider font-bold text-espresso mb-1">Titik Drop-Off</label>
                    <select id="orderDropoff" class="w-full px-3 py-2 rounded-xl bg-sand/60 border editorial-border text-xs focus:outline-none focus:border-espresso">
                        ${dropoffOptions.map((loc) => `<option value="${escapeHtml(loc)}">${escapeHtml(loc)}</option>`).join('')}
                    </select>
                </div>
            </div>

            <div>
                <label class="block text-[11px] uppercase tracking-wider font-bold text-espresso mb-1">Metode Pembayaran</label>
                <select id="orderPayment" onchange="toggleOrderPaymentInfo()" class="w-full px-3 py-2 rounded-xl bg-sand/60 border editorial-border text-xs focus:outline-none focus:border-espresso">
                    <option value="QRIS / Transfer (Full Payment)">QRIS / Transfer BCA (Verifikasi Otomatis)</option>
                    <option value="COD Kampus saat Pickup">COD Kampus saat Pickup</option>
                </select>
                <div id="orderPaymentInfoBox" class="mt-2 p-3 rounded-xl bg-sand/50 border editorial-border text-[11px] space-y-2">
                    <div class="flex items-center justify-between">
                        <span class="font-bold text-espresso">Transfer BCA / QRIS BiteNus Medan</span>
                        <span class="font-mono font-bold text-crimson">8001-2745-99</span>
                    </div>
                    <p class="text-muted leading-snug">a/n BiteNus Campus Pool. Bisa isi bukti transfer sekarang atau konfirmasi nanti di menu <strong>Pesanan Saya</strong>.</p>
                    <input type="text" id="orderPaymentRef" placeholder="Kode Referensi / Nama Pengirim (Opsional)" class="w-full px-3 py-1.5 rounded-lg bg-cream border editorial-border text-xs focus:outline-none focus:border-espresso">
                </div>
            </div>

            <div>
                <label class="block text-[11px] uppercase tracking-wider font-bold text-espresso mb-1">Catatan Khusus (Opsional)</label>
                <input type="text" id="orderNotes" placeholder="Contoh: Saus dipisah atau tidak pakai pedas" class="w-full px-3.5 py-2 rounded-xl bg-sand/60 border editorial-border text-xs focus:outline-none focus:border-espresso">
            </div>

            <div class="p-3 rounded-2xl bg-sand/70 border editorial-border flex items-center justify-between">
                <span class="text-xs font-semibold text-espresso">Total Pembayaran</span>
                <span id="orderTotalPreview" class="font-display text-xl font-bold text-crimson">${formatIDR(item.price)}</span>
            </div>

            <button type="submit" class="w-full py-3 rounded-full bg-crimson text-cream text-xs uppercase tracking-widest font-bold hover:bg-crimsonDark transition-all mt-2">
                Konfirmasi Pre-Order
            </button>
        </form>
    `;

    modal.classList.remove('hidden');
}

async function submitPreOrder(e, menuId) {
    e.preventDefault();
    if (!state.currentUser) {
        closeModal('orderModal');
        openAuthModal('signin');
        showToast('Sign In Diperlukan', 'Silakan Sign In menggunakan akun @binus.ac.id sebelum memesan PO.', true);
        return;
    }

    const qty = parseInt(document.getElementById('orderQty').value, 10);
    const variant = document.getElementById('orderVariant').value;
    const schedule = document.getElementById('orderSchedule').value;
    const dropoff = document.getElementById('orderDropoff').value;
    const payment = document.getElementById('orderPayment').value;
    const payRefEl = document.getElementById('orderPaymentRef');
    const paymentRef = (!payment.includes('COD') && payRefEl) ? payRefEl.value.trim() : '';
    const notes = document.getElementById('orderNotes').value.trim();
    const btn = e.target.querySelector('button[type="submit"]');
    if (btn) btn.disabled = true;

    try {
        const created = await window.BiteNusService.createOrder({
            menuId,
            qty,
            variant,
            schedule,
            dropoff,
            payment,
            paymentRef,
            notes,
            buyer: state.currentUser
        });
        closeModal('orderModal');
        showToast('Pre-Order Berhasil Dicatat', `${created.qty}x ${created.menu} (${created.orderCode}) dijadwalkan di ${created.dropoff}.`);
    } catch (err) {
        showToast('Gagal Memesan PO', err.message, true);
    } finally {
        if (btn) btn.disabled = false;
    }
}

function previewSellerPhoto(event) {
    const file = event.target.files[0];
    if (!file) return;
    pendingSellerPhotoFile = file;
    const reader = new FileReader();
    reader.onload = function (ev) {
        const preview = document.getElementById('newMenuPreviewImg');
        if (preview) preview.src = ev.target.result;
    };
    reader.readAsDataURL(file);
    showToast('Foto Siap Diunggah', `Pratinjau foto "${file.name}" siap dipublikasikan bersama kloter PO.`);
}

function applyPresetPhoto(url) {
    pendingSellerPhotoFile = null;
    uploadedSellerImageURL = url;
    const fileInput = document.getElementById('newMenuPhotoFile');
    if (fileInput) fileInput.value = '';
    const preview = document.getElementById('newMenuPreviewImg');
    if (preview) preview.src = url;
}

async function handleQuickCreatePO(e) {
    e.preventDefault();
    if (!state.currentUser) {
        openAuthModal('signin');
        showToast('Sign In Diperlukan', 'Sign In sebagai mahasiswa BINUSIAN untuk membuka kloter PO.', true);
        return;
    }

    const btn = e.target.querySelector('button[type="submit"]');
    const originalBtnText = btn ? btn.textContent : '';
    if (btn) {
        btn.disabled = true;
        btn.textContent = 'Menyimpan Kloter PO...';
    }

    try {
        let imageUrl = uploadedSellerImageURL;
        if (pendingSellerPhotoFile) {
            imageUrl = await window.BiteNusService.uploadMenuImage(pendingSellerPhotoFile, state.currentUser.uid);
        }

        const title = document.getElementById('newMenuTitle').value.trim().toUpperCase();
        const subtitle = document.getElementById('newMenuSubtitle').value.trim();
        const ing1 = document.getElementById('newMenuIng1').value.trim();
        const ing2 = document.getElementById('newMenuIng2').value.trim();
        const ing3 = document.getElementById('newMenuIng3').value.trim();
        const variantsRaw = document.getElementById('newMenuVariants').value.trim();
        const variantsList = variantsRaw.split(',').map((v) => v.trim()).filter(Boolean);

        const price = parseInt(document.getElementById('newMenuPrice').value, 10);
        const quota = parseInt(document.getElementById('newMenuQuota').value, 10);
        const category = document.getElementById('newMenuCategory').value;
        const dropoff = document.getElementById('newMenuDropoff').value;
        const deliveryDay = document.getElementById('newMenuDelivery').value.trim() || 'Besok - 12.00 WIB';
        const closeIn = document.getElementById('newMenuCloseIn').value.trim() || '06 Jam 00 Menit';

        await window.BiteNusService.createMenu({
            title,
            subtitle,
            seller: state.currentUser.name,
            sellerUid: state.currentUser.uid,
            sellerEmail: state.currentUser.email,
            sellerWa: state.currentUser.wa || '',
            majorBatch: state.currentUser.major,
            price,
            quotaTotal: quota,
            quotaLeft: quota,
            soldWeek: 0,
            rating: 5.0,
            reviewCount: 0,
            closeIn,
            deliveryDay,
            dropoff,
            statusTag: 'OPEN_TODAY',
            category,
            isSpotlight: false,
            spotlightTag: '',
            spotlightStat: '',
            reviewQuote: '',
            reviewAuthor: '',
            ingredients: [ing1, ing2, ing3],
            variants: variantsList.length > 0 ? variantsList : ['Original'],
            image: imageUrl
        });

        e.target.reset();
        pendingSellerPhotoFile = null;
        uploadedSellerImageURL = DEFAULT_PRESET_PHOTO;
        const preview = document.getElementById('newMenuPreviewImg');
        if (preview) preview.src = uploadedSellerImageURL;
        setFilter('ALL');
        showToast('Kloter PO Berhasil Dipublikasikan', `${title} kini tampil di katalog BiteNus.`);
    } catch (err) {
        showToast('Gagal Membuka Kloter PO', err.message, true);
    } finally {
        if (btn) {
            btn.disabled = false;
            btn.textContent = originalBtnText;
        }
    }
}

function openHubModal(tab = 'orders') {
    state.currentHubTab = tab;
    document.getElementById('hubModal').classList.remove('hidden');
    switchHubTab(tab);
}

function switchHubTab(tab) {
    state.currentHubTab = tab;
    renderHubBody();
}

function getOrderStatusBadgeClass(status) {
    if (status === 'Completed') return 'bg-emerald-700 text-white';
    if (status === 'Cancelled') return 'bg-muted/40 text-ink line-through';
    if (status === 'Ready Pickup') return 'bg-crimson text-cream';
    if (status === 'Payment Submitted') return 'bg-amber-700 text-white';
    return 'bg-espresso text-cream';
}

function toggleReviewBox(orderId) {
    state.openReviewOrderId = state.openReviewOrderId === orderId ? null : orderId;
    state.openPaymentOrderId = null;
    renderHubBody();
}

function togglePaymentConfirmBox(orderId) {
    state.openPaymentOrderId = state.openPaymentOrderId === orderId ? null : orderId;
    state.openReviewOrderId = null;
    renderHubBody();
}

async function handleConfirmOrderPayment(e, orderId) {
    e.preventDefault();
    const refInput = document.getElementById(`payRef-${orderId}`);
    const paymentRef = refInput ? refInput.value.trim() : '';
    try {
        await window.BiteNusService.confirmPayment(orderId, paymentRef);
        state.openPaymentOrderId = null;
        renderHubBody();
        showToast('Konfirmasi Bayar Terkirim', 'Bukti transfer / kode referensi telah dicatat untuk verifikasi penjual.');
    } catch (err) {
        showToast('Gagal Konfirmasi Bayar', err.message, true);
    }
}

function toggleEditSellerMenu(menuId) {
    state.editingMenuId = state.editingMenuId === menuId ? null : menuId;
    renderHubBody();
}

async function handleSaveSellerMenuEdit(e, menuId) {
    e.preventDefault();
    const price = parseInt(document.getElementById(`editPrice-${menuId}`).value, 10);
    const quotaLeft = Math.max(0, parseInt(document.getElementById(`editQuotaLeft-${menuId}`).value, 10) || 0);
    const deliveryDay = document.getElementById(`editDelivery-${menuId}`).value.trim();
    const closeIn = document.getElementById(`editCloseIn-${menuId}`).value.trim();
    const menu = state.menus.find((m) => m.id === menuId);
    const quotaTotal = Math.max(menu ? Number(menu.quotaTotal || 0) : quotaLeft, quotaLeft);

    try {
        await window.BiteNusService.updateMenu(menuId, {
            price,
            quotaLeft,
            quotaTotal,
            deliveryDay,
            closeIn
        });
        state.editingMenuId = null;
        renderHubBody();
        showToast('Kloter PO Diperbarui', `Perubahan pada ${menu ? menu.title : 'menu'} berhasil disimpan.`);
    } catch (err) {
        showToast('Gagal Memperbarui PO', err.message, true);
    }
}

async function handleSubmitOrderReview(e, orderId, menuId) {
    e.preventDefault();
    if (!state.currentUser) return;
    const ratingEl = document.getElementById(`reviewRating-${orderId}`);
    const commentEl = document.getElementById(`reviewComment-${orderId}`);
    const rating = ratingEl ? parseInt(ratingEl.value, 10) : 5;
    const comment = commentEl ? commentEl.value.trim() : '';

    try {
        await window.BiteNusService.submitReview({
            menuId,
            orderId,
            rating,
            comment,
            buyer: state.currentUser
        });
        state.openReviewOrderId = null;
        renderHubBody();
        showToast('Ulasan Terkirim', 'Terima kasih! Rating & ulasan kamu telah memperbarui menu PO.');
    } catch (err) {
        showToast('Gagal Mengirim Ulasan', err.message, true);
    }
}

async function cancelMyOrder(orderId) {
    try {
        await window.BiteNusService.updateOrderStatus(orderId, 'Cancelled');
        renderHubBody();
        showToast('Pesanan Dibatalkan', 'Pesanan dibatalkan dan kuota porsi telah dikembalikan.');
    } catch (err) {
        showToast('Gagal Membatalkan', err.message, true);
    }
}

function setSellerRecapFilter(filterType) {
    state.sellerRecapFilter = filterType;
    renderHubBody();
}

function getSellerRecapRows() {
    const mySellerOrders = state.currentUser
        ? state.orders.filter((o) => o.sellerUid === state.currentUser.uid || o.seller === state.currentUser.name)
        : [];

    const fallbackDemo = window.BiteNusService.getDefaultDemoRecap().map((r) => ({
        ...r,
        status: state.demoSampleOverrides[r.id] || r.status,
        isDemoSample: state.mode === 'firebase'
    }));

    const allOrders = state.orders.length > 0 ? state.orders : fallbackDemo;

    let effectiveFilter = state.sellerRecapFilter;
    if (effectiveFilter === 'auto') {
        effectiveFilter = mySellerOrders.length > 0 ? 'mine' : 'all';
    }

    return {
        effectiveFilter,
        rows: effectiveFilter === 'mine' ? mySellerOrders : allOrders
    };
}

async function changeOrderStatus(orderId, newStatus, isDemoSample = false) {
    if (isDemoSample) {
        state.demoSampleOverrides[orderId] = newStatus;
        renderHubBody();
        showToast('Status Demo Diperbarui', `Status pesanan ${orderId} diubah menjadi ${newStatus}.`);
        return;
    }
    try {
        await window.BiteNusService.updateOrderStatus(orderId, newStatus);
        renderHubBody();
        showToast('Status Diperbarui', `Status pesanan berhasil diubah menjadi "${newStatus}".`);
    } catch (err) {
        showToast('Gagal Memperbarui Status', err.message, true);
        renderHubBody();
    }
}

async function toggleMenuOpen(menuId, currentIsOpen) {
    try {
        await window.BiteNusService.updateMenu(menuId, { isOpen: !currentIsOpen });
        renderHubBody();
        showToast('Status Kloter Diperbarui', !currentIsOpen ? 'Kloter PO dibuka kembali.' : 'Kloter PO sementara ditutup.');
    } catch (err) {
        showToast('Gagal Memperbarui PO', err.message, true);
    }
}

async function addMenuQuota(menuId, extra) {
    const menu = state.menus.find((m) => m.id === menuId);
    if (!menu) return;
    try {
        await window.BiteNusService.updateMenu(menuId, {
            quotaTotal: (menu.quotaTotal || 0) + extra,
            quotaLeft: (menu.quotaLeft || 0) + extra
        });
        renderHubBody();
        showToast('Kuota Ditambah', `+${extra} porsi ditambahkan ke ${menu.title}.`);
    } catch (err) {
        showToast('Gagal Menambah Kuota', err.message, true);
    }
}

async function removeSellerMenu(menuId) {
    const menu = state.menus.find((m) => m.id === menuId);
    if (!menu) return;
    try {
        await window.BiteNusService.deleteMenu(menuId);
        renderHubBody();
        showToast('Kloter PO Dihapus', `${menu.title} telah dihapus dari katalog.`);
    } catch (err) {
        showToast('Gagal Menghapus PO', err.message, true);
    }
}

function renderHubBody() {
    const modal = document.getElementById('hubModal');
    if (!modal || modal.classList.contains('hidden')) return;

    const tabOrders = document.getElementById('hubTabOrders');
    const tabSeller = document.getElementById('hubTabSeller');
    const body = document.getElementById('hubModalBody');
    const tab = state.currentHubTab || 'orders';

    if (tab === 'orders') {
        tabOrders.className = 'px-5 py-2 rounded-full text-xs uppercase tracking-wider font-bold bg-espresso text-cream transition-all';
        tabSeller.className = 'px-5 py-2 rounded-full text-xs uppercase tracking-wider font-semibold border editorial-border text-espresso hover:bg-sand transition-all';

        if (!state.currentUser) {
            body.innerHTML = `
                <div class="py-12 text-center space-y-3">
                    <p class="font-serif italic text-xl text-espresso">Sign In untuk melihat riwayat Pre-Order kamu.</p>
                    <p class="text-xs text-muted">Gunakan akun @binus.ac.id atau Demo Sign In untuk melacak pesanan kampus.</p>
                    <button type="button" onclick="closeModal('hubModal'); openAuthModal('signin')" class="mt-2 px-6 py-2.5 rounded-full bg-espresso text-cream text-xs uppercase tracking-widest font-bold hover:bg-crimson transition-all">
                        Sign In BINUSIAN
                    </button>
                </div>
            `;
            return;
        }

        const myOrders = getMyOrders();
        if (myOrders.length === 0) {
            body.innerHTML = `
                <div class="py-12 text-center">
                    <p class="font-serif italic text-xl text-espresso">Belum ada pesanan Pre-Order aktif.</p>
                    <p class="text-xs text-muted mt-1">Pilih makanan dari Spotlight atau Katalog untuk mulai memesan.</p>
                </div>
            `;
            return;
        }

        body.innerHTML = `
            <div class="space-y-4">
                ${myOrders.map((o) => {
                    const canCancel = o.status === 'Pending Verification' || o.status === 'Confirmed (COD)' || o.status === 'Payment Submitted';
                    const canConfirmPay = o.status === 'Pending Verification';
                    const canReview = (o.status === 'Completed' || o.status === 'Ready Pickup') && !o.reviewed;
                    const isReviewOpen = state.openReviewOrderId === o.id;
                    const isPayOpen = state.openPaymentOrderId === o.id;
                    const sellerWaLink = buildWaLink(
                        o.sellerWa || '081260001122',
                        `Halo ${o.seller || 'Penjual'}, saya ${o.buyer} mau koordinasi pickup BiteNus order ${o.orderCode || o.id} (${o.qty}x ${o.menu}).`
                    );
                    return `
                        <div class="p-4 rounded-2xl bg-sand/60 border editorial-border space-y-3">
                            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div>
                                    <div class="flex flex-wrap items-center gap-2">
                                        <span class="text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-espresso text-cream">${escapeHtml(o.orderCode || o.id)}</span>
                                        <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${getOrderStatusBadgeClass(o.status)}">${escapeHtml(o.status)}</span>
                                        ${o.reviewed ? `<span class="px-2.5 py-0.5 rounded-full bg-cream border editorial-border text-[10px] font-bold text-espresso">Diulas ${o.reviewRating}/5</span>` : ''}
                                        ${o.paymentRef ? `<span class="px-2.5 py-0.5 rounded-full bg-cream border editorial-border text-[10px] font-mono text-espresso">Ref: ${escapeHtml(o.paymentRef)}</span>` : ''}
                                    </div>
                                    <h4 class="font-display text-lg font-bold text-espresso mt-1.5">${o.qty}x ${escapeHtml(o.menu)} (${escapeHtml(o.variant)})</h4>
                                    <p class="text-xs text-muted mt-0.5">Penjual: ${escapeHtml(o.seller || '-')} • Jadwal: ${escapeHtml(o.schedule)} • Titik: ${escapeHtml(o.dropoff)}</p>
                                    ${o.notes ? `<p class="text-[11px] text-ink/80 mt-1 italic">Catatan: "${escapeHtml(o.notes)}"</p>` : ''}
                                </div>
                                <div class="text-left sm:text-right shrink-0">
                                    <div class="font-display text-lg font-bold text-espresso">${formatIDR(o.total)}</div>
                                    <span class="text-[11px] text-muted block">${escapeHtml(o.payment)}</span>
                                    <div class="flex flex-wrap sm:justify-end gap-2 mt-2">
                                        ${sellerWaLink ? `<a href="${sellerWaLink}" target="_blank" rel="noopener noreferrer" class="px-3 py-1 rounded-full border border-espresso/40 text-espresso text-[10px] uppercase tracking-wider font-bold hover:bg-espresso hover:text-cream transition-all">Chat WA Penjual</a>` : ''}
                                        ${canConfirmPay ? `<button type="button" onclick="togglePaymentConfirmBox('${escapeHtml(o.id)}')" class="px-3 py-1 rounded-full bg-amber-700 text-white text-[10px] uppercase tracking-wider font-bold hover:bg-amber-800 transition-all">Konfirmasi Bayar</button>` : ''}
                                        ${canCancel ? `<button type="button" onclick="cancelMyOrder('${escapeHtml(o.id)}')" class="px-3 py-1 rounded-full border border-crimson/40 text-crimson text-[10px] uppercase tracking-wider font-bold hover:bg-crimson hover:text-cream transition-all">Batalkan</button>` : ''}
                                        ${canReview ? `<button type="button" onclick="toggleReviewBox('${escapeHtml(o.id)}')" class="px-3 py-1 rounded-full bg-espresso text-cream text-[10px] uppercase tracking-wider font-bold hover:bg-crimson transition-all">Beri Ulasan</button>` : ''}
                                    </div>
                                </div>
                            </div>

                            ${isPayOpen ? `
                                <form onsubmit="handleConfirmOrderPayment(event, '${escapeHtml(o.id)}')" class="pt-3 border-t editorial-border space-y-2">
                                    <div class="text-[11px] text-espresso font-semibold">Transfer ke BCA 8001-2745-99 a/n BiteNus Campus Pool sejumlah ${formatIDR(o.total)}, lalu masukkan bukti/nama pengirim:</div>
                                    <div class="flex flex-col sm:flex-row gap-2">
                                        <input type="text" id="payRef-${escapeHtml(o.id)}" required placeholder="Contoh: QRIS-ARA-22K atau No. Ref Transfer" class="flex-1 px-3.5 py-2 rounded-xl bg-cream border editorial-border text-xs">
                                        <button type="submit" class="px-4 py-2 rounded-xl bg-crimson text-cream text-[11px] uppercase tracking-wider font-bold hover:bg-crimsonDark">Kirim Bukti Bayar</button>
                                    </div>
                                </form>
                            ` : ''}

                            ${isReviewOpen ? `
                                <form onsubmit="handleSubmitOrderReview(event, '${escapeHtml(o.id)}', '${escapeHtml(o.menuId || '')}')" class="pt-3 border-t editorial-border space-y-2.5">
                                    <div class="grid grid-cols-1 sm:grid-cols-4 gap-2">
                                        <div>
                                            <label class="block text-[10px] uppercase tracking-wider font-bold text-espresso mb-1">Rating</label>
                                            <select id="reviewRating-${escapeHtml(o.id)}" class="w-full px-3 py-2 rounded-xl bg-cream border editorial-border text-xs">
                                                <option value="5">5 / 5 — Sangat Enak</option>
                                                <option value="4">4 / 5 — Enak</option>
                                                <option value="3">3 / 5 — Cukup</option>
                                                <option value="2">2 / 5 — Kurang</option>
                                                <option value="1">1 / 5 — Kecewa</option>
                                            </select>
                                        </div>
                                        <div class="sm:col-span-3">
                                            <label class="block text-[10px] uppercase tracking-wider font-bold text-espresso mb-1">Ulasan Singkat</label>
                                            <div class="flex gap-2">
                                                <input type="text" id="reviewComment-${escapeHtml(o.id)}" required placeholder="Ceritakan rasa & porsinya..." class="flex-1 px-3.5 py-2 rounded-xl bg-cream border editorial-border text-xs">
                                                <button type="submit" class="px-4 py-2 rounded-xl bg-crimson text-cream text-[11px] uppercase tracking-wider font-bold hover:bg-crimsonDark">Kirim</button>
                                            </div>
                                        </div>
                                    </div>
                                </form>
                            ` : ''}
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    } else {
        tabSeller.className = 'px-5 py-2 rounded-full text-xs uppercase tracking-wider font-bold bg-espresso text-cream transition-all';
        tabOrders.className = 'px-5 py-2 rounded-full text-xs uppercase tracking-wider font-semibold border editorial-border text-espresso hover:bg-sand transition-all';

        const { effectiveFilter, rows } = getSellerRecapRows();
        const activeRows = rows.filter((r) => r.status !== 'Cancelled');
        const totalOrders = activeRows.length;
        const totalPortions = activeRows.reduce((sum, r) => sum + Number(r.qty || 0), 0);
        const totalRevenue = activeRows.reduce((sum, r) => sum + Number(r.total || 0), 0);

        const myMenus = state.currentUser
            ? state.menus.filter((m) => m.sellerUid === state.currentUser.uid)
            : [];

        const statuses = ['Pending Verification', 'Payment Submitted', 'Confirmed', 'Confirmed (COD)', 'Preparing', 'Ready Pickup', 'Completed', 'Cancelled'];

        body.innerHTML = `
            <div class="space-y-6">
                <div class="grid grid-cols-3 gap-3">
                    <div class="p-3.5 rounded-2xl bg-sand/60 border editorial-border">
                        <div class="text-[10px] uppercase tracking-wider text-muted font-bold">Total Pesanan</div>
                        <div class="font-display text-2xl font-bold text-espresso mt-0.5">${totalOrders}</div>
                    </div>
                    <div class="p-3.5 rounded-2xl bg-sand/60 border editorial-border">
                        <div class="text-[10px] uppercase tracking-wider text-muted font-bold">Total Porsi</div>
                        <div class="font-display text-2xl font-bold text-espresso mt-0.5">${totalPortions}</div>
                    </div>
                    <div class="p-3.5 rounded-2xl bg-sand/60 border editorial-border">
                        <div class="text-[10px] uppercase tracking-wider text-muted font-bold">Estimasi Omzet</div>
                        <div class="font-display text-lg sm:text-2xl font-bold text-crimson mt-0.5">${formatIDR(totalRevenue)}</div>
                    </div>
                </div>

                <div class="p-4 rounded-2xl bg-sand/40 border editorial-border">
                    <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <div>
                            <h5 class="font-display text-base font-bold text-espresso">Kloter PO Saya</h5>
                            <p class="text-[11px] text-muted">Kelola status buka/tutup, edit harga & kuota, atau hapus kloter PO buatanmu.</p>
                        </div>
                        <a href="#titip-po" onclick="closeModal('hubModal')" class="px-3.5 py-1.5 rounded-full bg-espresso text-cream text-[10px] uppercase tracking-wider font-bold hover:bg-crimson transition-all">
                            + Buka Kloter PO
                        </a>
                    </div>
                    ${myMenus.length === 0 ? `
                        <p class="text-xs text-muted italic">
                            ${state.currentUser ? 'Kamu belum membuka kloter PO sendiri. Isi form "Buka Kloter PO Makananmu" di bawah katalog untuk mulai berjualan.' : 'Sign In dulu untuk melihat dan mengelola kloter PO milikmu.'}
                        </p>
                    ` : `
                        <div class="space-y-2">
                            ${myMenus.map((m) => {
                                const isEditing = state.editingMenuId === m.id;
                                return `
                                <div class="p-3 rounded-xl bg-cream border editorial-border space-y-2.5">
                                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                                        <div>
                                            <div class="flex items-center gap-2">
                                                <span class="font-display text-sm font-bold text-espresso">${escapeHtml(m.title)}</span>
                                                <span class="px-2 py-0.5 rounded-full text-[9px] uppercase font-bold ${m.isOpen === false ? 'bg-crimson text-cream' : 'bg-espresso text-cream'}">
                                                    ${m.isOpen === false ? 'Ditutup' : 'Aktif'}
                                                </span>
                                            </div>
                                            <p class="text-[11px] text-muted mt-0.5">${formatIDR(m.price)} • Sisa ${m.quotaLeft}/${m.quotaTotal} Porsi • Terjual ${m.soldWeek || 0}</p>
                                        </div>
                                        <div class="flex flex-wrap items-center gap-1.5">
                                            <button type="button" onclick="toggleEditSellerMenu('${escapeHtml(m.id)}')" class="px-3 py-1 rounded-full border editorial-border text-[10px] uppercase font-bold text-espresso hover:bg-sand">
                                                ${isEditing ? 'Tutup Edit' : 'Edit'}
                                            </button>
                                            <button type="button" onclick="toggleMenuOpen('${escapeHtml(m.id)}', ${m.isOpen !== false})" class="px-3 py-1 rounded-full border editorial-border text-[10px] uppercase font-bold text-espresso hover:bg-sand">
                                                ${m.isOpen === false ? 'Buka PO' : 'Tutup PO'}
                                            </button>
                                            <button type="button" onclick="addMenuQuota('${escapeHtml(m.id)}', 5)" class="px-3 py-1 rounded-full border editorial-border text-[10px] uppercase font-bold text-espresso hover:bg-sand">
                                                +5 Kuota
                                            </button>
                                            <button type="button" onclick="removeSellerMenu('${escapeHtml(m.id)}')" class="px-3 py-1 rounded-full border border-crimson/40 text-[10px] uppercase font-bold text-crimson hover:bg-crimson hover:text-cream">
                                                Hapus
                                            </button>
                                        </div>
                                    </div>
                                    ${isEditing ? `
                                        <form onsubmit="handleSaveSellerMenuEdit(event, '${escapeHtml(m.id)}')" class="pt-2.5 border-t editorial-border grid grid-cols-2 sm:grid-cols-5 gap-2 items-end">
                                            <div>
                                                <label class="block text-[9px] uppercase font-bold text-espresso mb-1">Harga (Rp)</label>
                                                <input type="number" id="editPrice-${escapeHtml(m.id)}" required min="5000" step="500" value="${Number(m.price || 0)}" class="w-full px-2.5 py-1.5 rounded-lg bg-sand/60 border editorial-border text-xs">
                                            </div>
                                            <div>
                                                <label class="block text-[9px] uppercase font-bold text-espresso mb-1">Sisa Kuota</label>
                                                <input type="number" id="editQuotaLeft-${escapeHtml(m.id)}" required min="0" value="${Number(m.quotaLeft || 0)}" class="w-full px-2.5 py-1.5 rounded-lg bg-sand/60 border editorial-border text-xs">
                                            </div>
                                            <div>
                                                <label class="block text-[9px] uppercase font-bold text-espresso mb-1">Pengantaran</label>
                                                <input type="text" id="editDelivery-${escapeHtml(m.id)}" required value="${escapeHtml(m.deliveryDay || '')}" class="w-full px-2.5 py-1.5 rounded-lg bg-sand/60 border editorial-border text-xs">
                                            </div>
                                            <div>
                                                <label class="block text-[9px] uppercase font-bold text-espresso mb-1">Tutup PO</label>
                                                <input type="text" id="editCloseIn-${escapeHtml(m.id)}" required value="${escapeHtml(m.closeIn || '')}" class="w-full px-2.5 py-1.5 rounded-lg bg-sand/60 border editorial-border text-xs">
                                            </div>
                                            <button type="submit" class="px-3 py-1.5 rounded-lg bg-espresso text-cream text-[10px] uppercase font-bold hover:bg-crimson transition-all">Simpan</button>
                                        </form>
                                    ` : ''}
                                </div>
                            `;
                            }).join('')}
                        </div>
                    `}
                </div>

                <div>
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                        <div>
                            <h4 class="font-display text-xl font-bold text-espresso">Auto-Rekap Pesanan Kloter</h4>
                            <p class="text-xs text-muted">Perbarui status pengantaran dan unduh rekap CSV untuk belanja bahan.</p>
                        </div>
                        <div class="flex flex-wrap items-center gap-2">
                            <div class="inline-flex p-0.5 rounded-full bg-sand border editorial-border">
                                <button type="button" onclick="setSellerRecapFilter('mine')" class="px-3 py-1 rounded-full text-[10px] uppercase tracking-wider font-bold ${effectiveFilter === 'mine' ? 'bg-espresso text-cream' : 'text-espresso'}">
                                    Pesanan Kloter Saya
                                </button>
                                <button type="button" onclick="setSellerRecapFilter('all')" class="px-3 py-1 rounded-full text-[10px] uppercase tracking-wider font-bold ${effectiveFilter === 'all' ? 'bg-espresso text-cream' : 'text-espresso'}">
                                    Semua Pesanan (Demo)
                                </button>
                            </div>
                            <button type="button" onclick="exportRecapCSV()" class="px-4 py-2 rounded-full bg-crimson text-cream text-xs uppercase tracking-wider font-bold hover:bg-crimsonDark transition-all">
                                Export Rekap CSV
                            </button>
                        </div>
                    </div>
                    <div class="overflow-x-auto border editorial-border rounded-2xl">
                        <table class="w-full text-left text-xs">
                            <thead class="bg-espresso text-cream uppercase tracking-wider text-[10px]">
                                <tr>
                                    <th class="p-3">ID</th>
                                    <th class="p-3">Pemesan</th>
                                    <th class="p-3">Menu & Varian</th>
                                    <th class="p-3">Qty</th>
                                    <th class="p-3">Titik Ambil</th>
                                    <th class="p-3">Status</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y editorial-border bg-sand/40">
                                ${rows.length === 0 ? `
                                    <tr>
                                        <td colspan="6" class="p-6 text-center text-muted italic">Belum ada pesanan masuk pada filter ini.</td>
                                    </tr>
                                ` : rows.map((r) => {
                                    const buyerWaLink = buildWaLink(
                                        r.buyerWa,
                                        `Halo ${r.buyer}, pesanan BiteNus ${r.orderCode || r.id} (${r.qty}x ${r.menu}) siap dikoordinasikan untuk ${r.dropoff}.`
                                    );
                                    return `
                                    <tr>
                                        <td class="p-3 font-bold whitespace-nowrap">${escapeHtml(r.orderCode || r.id)}</td>
                                        <td class="p-3">
                                            <div>${escapeHtml(r.buyer)} <span class="text-muted">(${escapeHtml(r.major)})</span></div>
                                            <div class="flex items-center gap-2 mt-0.5">
                                                ${buyerWaLink ? `<a href="${buyerWaLink}" target="_blank" rel="noopener noreferrer" class="text-[10px] font-bold text-crimson underline">WA Pembeli</a>` : ''}
                                                ${r.paymentRef ? `<span class="text-[10px] text-muted font-mono">Ref: ${escapeHtml(r.paymentRef)}</span>` : ''}
                                            </div>
                                        </td>
                                        <td class="p-3">${escapeHtml(r.menu)} — ${escapeHtml(r.variant)}</td>
                                        <td class="p-3 font-bold">${r.qty}</td>
                                        <td class="p-3">${escapeHtml(r.dropoff)}</td>
                                        <td class="p-3">
                                            <select onchange="changeOrderStatus('${escapeHtml(r.id)}', this.value, ${Boolean(r.isDemoSample)})"
                                                class="px-2.5 py-1 rounded-full bg-espresso text-cream text-[10px] font-semibold cursor-pointer">
                                                ${statuses.map((st) => `<option value="${st}" ${r.status === st ? 'selected' : ''}>${st}</option>`).join('')}
                                            </select>
                                        </td>
                                    </tr>
                                `;
                                }).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;
    }
}

function csvEscape(val) {
    const s = String(val == null ? '' : val).replace(/"/g, '""');
    return `"${s}"`;
}

function exportRecapCSV() {
    const { rows } = getSellerRecapRows();
    if (rows.length === 0) {
        showToast('Tidak Ada Data', 'Belum ada data pesanan untuk diekspor.', true);
        return;
    }
    const headers = ['Order ID', 'Pemesan', 'Jurusan', 'Menu', 'Varian', 'Qty', 'Total', 'Titik Drop-Off', 'Pembayaran', 'Status'];
    const csvRows = rows.map((r) => [
        r.orderCode || r.id,
        r.buyer,
        r.major,
        r.menu,
        r.variant,
        r.qty,
        r.total || 0,
        r.dropoff,
        r.payment || '-',
        r.status
    ].map(csvEscape).join(','));

    const csvString = '\uFEFF' + [headers.map(csvEscape).join(','), ...csvRows].join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'rekap_po_bitenus_medan.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Rekap Berhasil Diunduh', 'File rekap_po_bitenus_medan.csv telah disimpan.');
}

function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
}

function toggleMobileMenu() {
    const menu = document.getElementById('mobileMenu');
    if (menu) menu.classList.toggle('hidden');
}

async function handleNewsletter(e) {
    e.preventDefault();
    const input = document.getElementById('newsletterEmail');
    const email = input.value.trim();
    try {
        const res = await window.BiteNusService.subscribeNewsletter(email);
        input.value = '';
        showToast('Notifikasi Aktif', `Jadwal kloter PO terbaru akan dikirim ke ${res.email}.`);
    } catch (err) {
        showToast('Gunakan Email BINUS', err.message, true);
    }
}

window.addEventListener('DOMContentLoaded', () => {
    ['authModal', 'orderModal', 'hubModal', 'profileModal', 'chatModal'].forEach((id) => {
        const modal = document.getElementById(id);
        if (modal) {
            modal.addEventListener('click', (ev) => {
                if (ev.target === modal) closeModal(id);
            });
        }
    });

    document.addEventListener('keydown', (ev) => {
        if (ev.key === 'Escape') {
            ['authModal', 'orderModal', 'hubModal', 'profileModal', 'chatModal'].forEach(closeModal);
        }
    });

    window.BiteNusService.init({
        onModeChange(newMode) {
            state.mode = newMode;
            renderModeBadge();
        },
        onAuth(user) {
            state.currentUser = user;
            renderAuthHeader();
            renderWishlist();
            renderHubBody();
            const chatModal = document.getElementById('chatModal');
            if (chatModal && !chatModal.classList.contains('hidden')) {
                openChatModal();
            }
        },
        onMenus(menus) {
            state.menus = menus;
            renderSpotlight();
            renderMenuGrid();
            renderHubBody();
        },
        onWishlist(wishlist) {
            state.wishlist = wishlist;
            renderWishlist();
        },
        onOrders(orders) {
            state.orders = orders;
            updateOrderBadge();
            renderHubBody();
        },
        onChats(chats) {
            state.chats = chats || [];
            updateChatBadge();
            const chatModal = document.getElementById('chatModal');
            if (chatModal && !chatModal.classList.contains('hidden') && state.currentUser) {
                renderActiveChatInterface();
            }
        }
    });

    startCarouselTimer();
});

function openProfileModal() {
    if (!state.currentUser) {
        openAuthModal('signin');
        return;
    }
    const u = state.currentUser;
    const modal = document.getElementById('profileModal');
    const content = document.getElementById('profileModalContent');
    if (!modal || !content) return;

    const initial = (u.name || 'B').trim().charAt(0).toUpperCase();
    content.innerHTML = `
        <div class="flex items-center gap-4 pb-5 border-b editorial-border">
            <div class="w-16 h-16 rounded-full bg-espresso text-cream font-display text-2xl font-bold flex items-center justify-center uppercase shrink-0">
                ${escapeHtml(initial)}
            </div>
            <div class="min-w-0">
                <span class="px-2.5 py-0.5 rounded-full bg-crimson text-cream text-[10px] uppercase tracking-widest font-bold">Verified BINUSIAN</span>
                <h3 class="font-display text-2xl font-bold text-espresso mt-1 truncate">${escapeHtml(u.name)}</h3>
                <p class="text-xs text-muted truncate">${escapeHtml(u.major)} • NIM ${escapeHtml(u.nim)}</p>
            </div>
        </div>

        <form onsubmit="updateUserProfile(event)" class="mt-5 space-y-3.5">
            <div>
                <label class="block text-[11px] uppercase tracking-wider font-bold text-espresso mb-1">Nama Lengkap</label>
                <input type="text" id="profName" required value="${escapeHtml(u.name)}" class="w-full px-3.5 py-2 rounded-xl bg-sand/60 border editorial-border text-xs">
            </div>
            <div class="grid grid-cols-2 gap-3">
                <div>
                    <label class="block text-[11px] uppercase tracking-wider font-bold text-espresso mb-1">NIM</label>
                    <input type="text" id="profNim" required value="${escapeHtml(u.nim)}" class="w-full px-3.5 py-2 rounded-xl bg-sand/60 border editorial-border text-xs">
                </div>
                <div>
                    <label class="block text-[11px] uppercase tracking-wider font-bold text-espresso mb-1">Jurusan & Angkatan</label>
                    <input type="text" id="profMajor" required value="${escapeHtml(u.major)}" class="w-full px-3.5 py-2 rounded-xl bg-sand/60 border editorial-border text-xs">
                </div>
            </div>
            <div class="grid grid-cols-2 gap-3">
                <div>
                    <label class="block text-[11px] uppercase tracking-wider font-bold text-espresso mb-1">Email Kampus</label>
                    <input type="email" readonly value="${escapeHtml(u.email)}" class="w-full px-3.5 py-2 rounded-xl bg-sand/30 border editorial-border text-xs text-muted cursor-not-allowed">
                </div>
                <div>
                    <label class="block text-[11px] uppercase tracking-wider font-bold text-espresso mb-1">Nomor WhatsApp</label>
                    <input type="tel" id="profWa" required value="${escapeHtml(u.wa || '')}" class="w-full px-3.5 py-2 rounded-xl bg-sand/60 border editorial-border text-xs">
                </div>
            </div>

            <div class="grid grid-cols-3 gap-2.5 pt-2">
                <div class="p-3 rounded-2xl bg-sand/60 border editorial-border text-center">
                    <div class="font-display text-xl font-bold text-espresso">${getMyOrders().length}</div>
                    <div class="text-[10px] uppercase tracking-wider text-muted">Total PO</div>
                </div>
                <div class="p-3 rounded-2xl bg-sand/60 border editorial-border text-center">
                    <div class="font-display text-xl font-bold text-espresso">${state.chats.length}</div>
                    <div class="text-[10px] uppercase tracking-wider text-muted">Obrolan</div>
                </div>
                <div class="p-3 rounded-2xl bg-sand/60 border editorial-border text-center">
                    <div class="font-display text-xl font-bold text-crimson">Aktif</div>
                    <div class="text-[10px] uppercase tracking-wider text-muted">Status</div>
                </div>
            </div>

            <div class="flex gap-2.5 pt-3">
                <button type="submit" class="flex-1 py-2.5 rounded-full bg-espresso text-cream text-xs uppercase tracking-widest font-bold hover:bg-crimson transition-all">
                    Simpan Perubahan
                </button>
                <button type="button" onclick="closeModal('profileModal'); openChatModal()" class="px-5 py-2.5 rounded-full border border-espresso text-espresso text-xs uppercase tracking-wider font-bold hover:bg-sand transition-all">
                    Buka Chat
                </button>
            </div>
        </form>
    `;
    modal.classList.remove('hidden');
}

async function updateUserProfile(e) {
    e.preventDefault();
    if (!state.currentUser) return;
    const btn = e.target.querySelector('button[type="submit"]');
    if (btn) btn.disabled = true;

    try {
        const updated = await window.BiteNusService.updateProfile(state.currentUser.uid, {
            name: document.getElementById('profName').value.trim(),
            nim: document.getElementById('profNim').value.trim(),
            major: document.getElementById('profMajor').value.trim(),
            wa: document.getElementById('profWa').value.trim()
        });
        state.currentUser = updated;
        renderAuthHeader();
        closeModal('profileModal');
        showToast('Profil Diperbarui', 'Data akun BINUSIAN kamu berhasil disimpan.');
    } catch (err) {
        showToast('Gagal Memperbarui Profil', err.message, true);
    } finally {
        if (btn) btn.disabled = false;
    }
}

async function startChatWithSeller(menuId) {
    if (!state.currentUser) {
        openAuthModal('signin');
        showToast('Daftar / Sign In Dulu', 'Untuk menjaga keamanan kampus, kamu wajib Sign In atau daftar akun BINUSIAN sebelum chat penjual.', true);
        return;
    }
    const menu = state.menus.find((m) => m.id === menuId);
    if (!menu) return;

    try {
        const room = await window.BiteNusService.ensureChatRoom(menu, state.currentUser);
        state.activeChatId = room.id;
        updateChatBadge();
        openChatModal();
    } catch (err) {
        showToast('Gagal Membuka Chat', err.message, true);
    }
}

function openChatModal() {
    const modal = document.getElementById('chatModal');
    const body = document.getElementById('chatModalBody');
    if (!modal || !body) return;

    if (!state.currentUser) {
        body.innerHTML = `
            <div class="p-8 sm:p-12 text-center max-w-md mx-auto">
                <span class="inline-block px-3.5 py-1 rounded-full bg-crimson/10 text-crimson text-[10px] uppercase tracking-widest font-bold mb-3">Akses Terbatas BINUSIAN</span>
                <h4 class="font-display text-2xl sm:text-3xl font-bold text-espresso">Daftar atau Sign In untuk Mulai Chat</h4>
                <p class="text-xs text-muted mt-2.5 leading-relaxed">
                    Fitur pesan langsung ke penjual mahasiswa hanya tersedia bagi pengguna yang sudah mendaftar dengan akun terverifikasi <span class="font-semibold text-espresso">@binus.ac.id</span> agar komunikasi transaksi tetap aman.
                </p>
                <div class="flex flex-col sm:flex-row gap-2.5 justify-center mt-6">
                    <button type="button" onclick="closeModal('chatModal'); openAuthModal('register')" class="px-6 py-3 rounded-full bg-crimson text-cream text-xs uppercase tracking-widest font-bold hover:bg-crimsonDark transition-all">
                        Daftar Akun Baru
                    </button>
                    <button type="button" onclick="closeModal('chatModal'); openAuthModal('signin')" class="px-6 py-3 rounded-full border border-espresso text-espresso text-xs uppercase tracking-widest font-bold hover:bg-sand transition-all">
                        Sign In
                    </button>
                </div>
            </div>
        `;
        modal.classList.remove('hidden');
        return;
    }

    renderActiveChatInterface();
    modal.classList.remove('hidden');
}

function selectChatRoom(chatId) {
    state.activeChatId = chatId;
    renderActiveChatInterface();
}

function getCurrentTimeStr() {
    const now = new Date();
    return String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
}

function renderActiveChatInterface() {
    const body = document.getElementById('chatModalBody');
    if (!body || !state.currentUser) return;

    if (!state.chats || state.chats.length === 0) {
        body.innerHTML = `
            <div class="p-10 text-center space-y-3">
                <p class="font-serif italic text-xl text-espresso">Belum ada percakapan aktif.</p>
                <p class="text-xs text-muted">Klik tombol "Chat" pada salah satu menu PO di Katalog atau Spotlight untuk mulai bertanya ke penjual.</p>
            </div>
        `;
        return;
    }

    const activeRoom = state.chats.find((c) => c.id === state.activeChatId) || state.chats[0];
    state.activeChatId = activeRoom.id;
    const isSellerSelf = activeRoom.sellerUid === state.currentUser.uid;
    const counterpartName = isSellerSelf ? (activeRoom.buyerName || 'Pembeli BINUSIAN') : activeRoom.sellerName;
    const counterpartMajor = isSellerSelf ? (activeRoom.buyerMajor || 'BINUS Medan') : activeRoom.sellerMajor;
    const msgs = Array.isArray(activeRoom.messages) ? activeRoom.messages : [];

    body.innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-12 min-h-[430px]">
            <div class="md:col-span-4 bg-sand/60 border-b md:border-b-0 md:border-r editorial-border p-3 space-y-2 max-h-[200px] md:max-h-[450px] overflow-y-auto">
                <div class="px-2 py-1 text-[10px] uppercase tracking-widest font-bold text-muted">Daftar Obrolan PO</div>
                ${state.chats.map((c) => {
                    const isSelected = c.id === activeRoom.id;
                    const roomMsgs = Array.isArray(c.messages) ? c.messages : [];
                    const lastMsg = roomMsgs[roomMsgs.length - 1];
                    const peerName = c.sellerUid === state.currentUser.uid ? (c.buyerName || 'Pembeli') : c.sellerName;
                    return `
                        <button type="button" onclick="selectChatRoom('${escapeHtml(c.id)}')" class="w-full text-left p-3 rounded-2xl border transition-all ${isSelected ? 'bg-espresso text-cream border-espresso shadow-sm' : 'bg-cream text-ink border-transparent hover:border-espresso/30'}">
                            <div class="flex items-center justify-between gap-2">
                                <span class="font-bold text-xs truncate">${escapeHtml(peerName)}</span>
                                <span class="text-[9px] shrink-0 ${isSelected ? 'text-sand/75' : 'text-muted'}">${lastMsg ? escapeHtml(lastMsg.time) : ''}</span>
                            </div>
                            <div class="text-[10px] font-semibold uppercase tracking-wider mt-0.5 truncate ${isSelected ? 'text-sand' : 'text-crimson'}">${escapeHtml(c.menuTitle)}</div>
                            <p class="text-[11px] truncate mt-1 ${isSelected ? 'text-cream/80' : 'text-muted'}">${lastMsg ? escapeHtml(lastMsg.text) : 'Mulai percakapan...'}</p>
                        </button>
                    `;
                }).join('')}
            </div>

            <div class="md:col-span-8 flex flex-col justify-between bg-cream">
                <div class="px-5 py-3.5 border-b editorial-border bg-sand/30 flex items-center justify-between gap-3">
                    <div class="min-w-0">
                        <div class="text-xs font-bold text-espresso truncate">${escapeHtml(counterpartName)} <span class="font-normal text-muted">(${escapeHtml(counterpartMajor)})</span></div>
                        <div class="text-[11px] text-crimson font-semibold truncate">Menu: ${escapeHtml(activeRoom.menuTitle)} • Drop-off: ${escapeHtml(activeRoom.dropoff)}</div>
                    </div>
                    <span class="px-2.5 py-1 rounded-full bg-espresso text-cream text-[10px] uppercase tracking-wider shrink-0">Online</span>
                </div>

                <div id="chatMessagesScroll" class="p-5 space-y-3 overflow-y-auto max-h-[260px] flex-1">
                    ${msgs.map((m) => {
                        const isMe = m.senderUid
                            ? m.senderUid === state.currentUser.uid
                            : (isSellerSelf ? m.sender === 'seller' : m.sender === 'buyer');
                        const authorLabel = isMe ? state.currentUser.name : (m.senderName || counterpartName);
                        return `
                            <div class="flex flex-col ${isMe ? 'items-end' : 'items-start'}">
                                <div class="max-w-[80%] px-4 py-2.5 rounded-2xl text-xs leading-relaxed ${isMe ? 'bg-espresso text-cream rounded-br-sm' : 'bg-sand text-ink border editorial-border rounded-bl-sm'}">
                                    ${escapeHtml(m.text)}
                                </div>
                                <span class="text-[9px] text-muted mt-1 px-1">${escapeHtml(authorLabel)} • ${escapeHtml(m.time)}</span>
                            </div>
                        `;
                    }).join('')}
                </div>

                <div class="p-3.5 border-t editorial-border bg-sand/30 space-y-2.5">
                    <div class="flex gap-1.5 overflow-x-auto no-scrollbar">
                        <button type="button" onclick="sendQuickChat('Kak, slot PO untuk besok masih tersedia?')" class="px-3 py-1 rounded-full bg-cream border editorial-border text-[10px] text-espresso hover:bg-sand whitespace-nowrap">Slot masih tersedia?</button>
                        <button type="button" onclick="sendQuickChat('Bisa COD di Lobi Utama jam 12.00 WIB?')" class="px-3 py-1 rounded-full bg-cream border editorial-border text-[10px] text-espresso hover:bg-sand whitespace-nowrap">Bisa COD Lobi Utama?</button>
                        <button type="button" onclick="sendQuickChat('Apakah menu ini 100% halal?')" class="px-3 py-1 rounded-full bg-cream border editorial-border text-[10px] text-espresso hover:bg-sand whitespace-nowrap">Menu 100% halal?</button>
                    </div>
                    <form onsubmit="sendChatMessage(event)" class="flex gap-2">
                        <input type="text" id="chatMessageInput" required placeholder="Tulis pesan ke ${escapeHtml(counterpartName)}..." class="flex-1 px-4 py-2.5 rounded-full bg-cream border editorial-border text-xs focus:outline-none focus:border-espresso">
                        <button type="submit" class="px-5 py-2.5 rounded-full bg-crimson text-cream text-xs uppercase tracking-wider font-bold hover:bg-crimsonDark transition-all">
                            Kirim
                        </button>
                    </form>
                </div>
            </div>
        </div>
    `;

    const scrollBox = document.getElementById('chatMessagesScroll');
    if (scrollBox) scrollBox.scrollTop = scrollBox.scrollHeight;
}

function sendQuickChat(text) {
    const input = document.getElementById('chatMessageInput');
    if (input) {
        input.value = text;
        sendChatMessage(new Event('submit', { cancelable: true }));
    }
}

async function sendChatMessage(e) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    if (!state.currentUser) {
        openChatModal();
        return;
    }
    const input = document.getElementById('chatMessageInput');
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;

    const activeRoom = state.chats.find((c) => c.id === state.activeChatId) || state.chats[0];
    if (!activeRoom) return;

    const isSellerSelf = activeRoom.sellerUid === state.currentUser.uid;
    input.value = '';
    input.disabled = true;

    try {
        await window.BiteNusService.sendChatMessage(activeRoom.id, {
            senderUid: state.currentUser.uid,
            sender: isSellerSelf ? 'seller' : 'buyer',
            senderName: state.currentUser.name,
            text,
            time: getCurrentTimeStr()
        });

        if (!isSellerSelf && activeRoom.isSeedSeller) {
            setTimeout(async () => {
                try {
                    await window.BiteNusService.sendChatMessage(activeRoom.id, {
                        senderUid: activeRoom.sellerUid || 'seed-seller',
                        sender: 'seller',
                        senderName: activeRoom.sellerName,
                        text: `Terima kasih sudah menghubungi ${activeRoom.sellerName}. Pesanmu sudah diterima, pesanan bisa langsung di-checkout sebelum batas tutup PO ya.`,
                        time: getCurrentTimeStr()
                    });
                } catch (replyErr) {
                    console.warn('Auto-reply chat gagal:', replyErr.message);
                }
            }, 900);
        }
    } catch (err) {
        showToast('Gagal Mengirim Pesan', err.message, true);
    } finally {
        input.disabled = false;
        input.focus();
    }
}
