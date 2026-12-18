/* i18n.js — teks antarmuka (id / en) + nama item */
(function () {
	'use strict';
	const T = {
		id: {
			title: 'Savior Wish',
			shop: 'Toko', inventory: 'Inventaris', history: 'Riwayat', settings: 'Pengaturan',
			beginner: 'Permohonan Pemula', 'character-event': 'Permohonan Event Karakter',
			'weapon-event': 'Permohonan Event Senjata', chronicled: 'Permohonan Chronicled',
			standard: 'Permohonan Pengembara',
			tabBeginner: 'Pemula', tabWeapon: 'Senjata', tabChronicled: 'Chronicled', tabStandard: 'Standar',
			wish1: 'Wish ×1', wishN: 'Wish ×{n}', details: 'Detail', path: 'Jalur Epitomized',
			pity5: 'Pity ★5', pity4: 'Pity ★4', guaranteed: 'Dijamin dapat rate-up berikutnya', fiftyfifty: 'Status 50/50',
			guaranteedYes: 'Dijamin', guaranteedNo: '50/50',
			intertwined: 'Intertwined Fate', acquaint: 'Acquaint Fate', primogem: 'Primogem', genesis: 'Genesis Crystal',
			stardust: 'Masterless Stardust', starglitter: 'Masterless Starglitter',
			notEnough: 'Fate tidak cukup. Tukarkan Primogem di Toko.', unlimited: 'Mode tanpa batas',
			skip: 'Lewati', tapContinue: 'Ketuk untuk lanjut', close: 'Tutup', new: 'BARU',
			character: 'Karakter', weapon: 'Senjata', all: 'Semua',
			stellaFortuna: 'Stella Fortuna', obtained: 'Didapat',
			// Detail
			rateInfo: 'Informasi Peluang', baseRate5: 'Peluang dasar ★5', baseRate4: 'Peluang dasar ★4',
			softPity: 'Soft pity ★5 mulai', hardPity: 'Hard pity ★5', winRate: 'Peluang menang rate-up (★5)',
			featured5: 'Rate-up ★5', rateup4: 'Rate-up ★4', pool5: 'Kolam ★5 (non rate-up)', pool4: 'Kolam ★4', pool3: 'Kolam ★3',
			// Path
			pathTitle: 'Jalur Epitomized', pathHint: 'Pilih satu senjata sebagai target. Fate Point terkumpul tiap kali kamu tidak mendapat target.',
			pathNone: 'Belum ada target', fatePoint: 'Fate Point', chooseTarget: 'Pilih target', cancelPath: 'Batalkan target',
			chronTitle: 'Jalur Chronicled', chronHint: 'Pilih karakter atau senjata ★5 sebagai target.',
			changeTargetWarn: 'Mengganti target akan mereset Fate Point. Lanjutkan?',
			pathNotAvailable: 'Banner senjata ini tidak memakai sistem Epitomized Path.',
			// Shop
			exchange: 'Tukar Fate', exchangeFrom: 'Tukar dari', exchangeTo: 'Menjadi', qty: 'Jumlah', doExchange: 'Tukar',
			price: 'Harga', balance: 'Saldo', exchanged: 'Penukaran berhasil', topup: 'Isi Genesis → Primogem',
			topupHint: 'Ubah Genesis Crystal jadi Primogem (1:1).', addGenesis: '+ Tambah 6480 Genesis (gratis, simulasi)', convert: 'Konversi',
			// History
			noHistory: 'Belum ada riwayat wish.', total: 'Total wish', page: 'Hal.', time: 'Waktu', item: 'Item', type: 'Tipe', pity: 'Pity',
			resetHistory: 'Hapus riwayat', confirmReset: 'Yakin? Tindakan ini tidak bisa dibatalkan.',
			// Inventory
			emptyInv: 'Belum punya item. Mulai wish dulu!', owned: 'Dimiliki',
			// Settings
			version: 'Versi / Patch', phase: 'Fase', sound: 'Suara', muted: 'Bisukan suara', autoskip: 'Lewati animasi otomatis',
			unlimitedLbl: 'Fate tak terbatas', multipull: 'Jumlah Wish multi', language: 'Bahasa',
			backup: 'Cadangan Data', exportBtn: 'Ekspor JSON', importBtn: 'Impor JSON', resetAll: 'Reset semua data',
			rates: 'Atur Peluang', saveRates: 'Simpan', resetRatesBtn: 'Reset default', ratesSaved: 'Peluang disimpan',
			imported: 'Data berhasil diimpor', importFail: 'Gagal impor: file tidak valid', dataReset: 'Semua data direset',
			banner: 'Banner', resetFates: 'Isi ulang saldo awal',
			rate_baseRate5: 'Dasar ★5 (%)', rate_max5: 'Maks pity ★5', rate_hard5: 'Soft pity ★5', rate_baseRate4: 'Dasar ★4 (%)',
			rate_max4: 'Maks pity ★4', rate_hard4: 'Soft pity ★4', rate_winRate: 'Win rate (%)', rate_charRate: 'Rate karakter (%)',
			rate_selectedRate: 'Rate target (%)', rate_radRate: 'Radiance (%)',
			captured: 'Capturing Radiance!', win: 'Menang', lose: 'Kalah 50/50', fate: 'Fate', selected: 'Target',
			vision: 'Vision', refinement: 'Refinement', constellation: 'Konstelasi', stars: 'Bintang',
			releasedFrom: 'Rilis', disclaimer: 'Proyek penggemar. Tidak berafiliasi dengan HoYoverse. Semua aset milik HoYoverse.',
			setupTitle: 'Kustomisasi Banner & Pity', setupBtn: 'Atur Item & Pity',
			setupHint: 'Pilih item Bintang 5 & Bintang 3, ubah nama dan gambarnya, serta atur pity gacha sebelum mulai.',
			startGacha: 'Simpan & Mulai Gacha',
			star5Items: 'Item Bintang 5 (★5)', star4Items: 'Item Bintang 4 (★4)', star3Items: 'Item Bintang 3 (★3)',
			alwaysFeatured3Lbl: '★3 selalu dari daftar pilihan (100%)',
			addCustomItem: '+ Buat Item Baru', pickFromList: '+ Pilih dari Daftar',
			itemNameLbl: 'Nama Item', uploadImg: 'Upload Gambar',
			imgUrlPlaceholder: 'Atau tempel URL gambar...', resetImg: 'Reset', removeItem: 'Hapus',
			pitySettings: 'Pengaturan Pity & Peluang',
			currentPity5: 'Pity ★5 Saat Ini', currentPity4: 'Pity ★4 Saat Ini',
			hardPity5: 'Maks Pity ★5 (Hard Pity)', softPity5: 'Soft Pity ★5 Mulai', hardPity4: 'Maks Pity ★4',
			useCustomPoolLbl: 'Aktifkan item pilihan kustom di banner Event Karakter',
			alwaysFeatured5Lbl: '★5 selalu dari daftar pilihan (100%, tanpa 50/50)',
			alwaysFeatured4Lbl: '★4 selalu dari daftar pilihan (100%)',
			guaranteedNext5: 'Jamin ★5 Rate-up berikutnya (Guaranteed)',
			searchItem: 'Cari karakter atau senjata...', customItemDefault: 'Item Kustom',
			customBadge: 'KUSTOM', presetPity: 'Preset Pity:',
			noItemSelected: 'Belum ada item dipilih. Tambahkan minimal 1 item.',
			limitLbl: 'Limit (0 = ∞)', soldOut: 'Habis', allLimitReached: 'Semua item sudah mencapai batas limit!',
			resetCounts: 'Reset Hitungan Limit', countsReset: 'Hitungan limit direset'
		},
		en: {
			title: 'Savior Wish',
			shop: 'Shop', inventory: 'Inventory', history: 'History', settings: 'Settings',
			beginner: "Beginners' Wish", 'character-event': 'Character Event Wish',
			'weapon-event': 'Weapon Event Wish', chronicled: 'Chronicled Wish',
			standard: 'Wanderlust Invocation',
			tabBeginner: 'Beginner', tabWeapon: 'Weapon', tabChronicled: 'Chronicled', tabStandard: 'Standard',
			wish1: 'Wish ×1', wishN: 'Wish ×{n}', details: 'Details', path: 'Epitomized Path',
			pity5: '★5 Pity', pity4: '★4 Pity', guaranteed: 'Next rate-up is guaranteed', fiftyfifty: '50/50 status',
			guaranteedYes: 'Guaranteed', guaranteedNo: '50/50',
			intertwined: 'Intertwined Fate', acquaint: 'Acquaint Fate', primogem: 'Primogem', genesis: 'Genesis Crystal',
			stardust: 'Masterless Stardust', starglitter: 'Masterless Starglitter',
			notEnough: 'Not enough Fates. Exchange Primogems in the Shop.', unlimited: 'Unlimited mode',
			skip: 'Skip', tapContinue: 'Tap to continue', close: 'Close', new: 'NEW',
			character: 'Character', weapon: 'Weapon', all: 'All',
			stellaFortuna: 'Stella Fortuna', obtained: 'Obtained',
			rateInfo: 'Probability Info', baseRate5: '★5 base rate', baseRate4: '★4 base rate',
			softPity: '★5 soft pity starts', hardPity: '★5 hard pity', winRate: 'Rate-up win chance (★5)',
			featured5: '★5 Rate-up', rateup4: '★4 Rate-up', pool5: '★5 pool (non rate-up)', pool4: '★4 pool', pool3: '★3 pool',
			pathTitle: 'Epitomized Path', pathHint: 'Pick one weapon as your target. Fate Points build up each time you miss it.',
			pathNone: 'No target yet', fatePoint: 'Fate Point', chooseTarget: 'Choose target', cancelPath: 'Cancel target',
			chronTitle: 'Chronicled Path', chronHint: 'Pick a ★5 character or weapon as your target.',
			changeTargetWarn: 'Changing the target will reset your Fate Points. Continue?',
			pathNotAvailable: 'This weapon banner does not use the Epitomized Path.',
			exchange: 'Exchange Fates', exchangeFrom: 'Exchange from', exchangeTo: 'Into', qty: 'Quantity', doExchange: 'Exchange',
			price: 'Price', balance: 'Balance', exchanged: 'Exchange successful', topup: 'Genesis → Primogem',
			topupHint: 'Convert Genesis Crystals to Primogems (1:1).', addGenesis: '+ Add 6480 Genesis (free, simulated)', convert: 'Convert',
			noHistory: 'No wish history yet.', total: 'Total wishes', page: 'Page', time: 'Time', item: 'Item', type: 'Type', pity: 'Pity',
			resetHistory: 'Clear history', confirmReset: 'Are you sure? This cannot be undone.',
			emptyInv: 'Nothing here yet. Go make some wishes!', owned: 'Owned',
			version: 'Version / Patch', phase: 'Phase', sound: 'Sound', muted: 'Mute sound', autoskip: 'Auto-skip animation',
			unlimitedLbl: 'Unlimited Fates', multipull: 'Multi-wish amount', language: 'Language',
			backup: 'Data Backup', exportBtn: 'Export JSON', importBtn: 'Import JSON', resetAll: 'Reset all data',
			rates: 'Edit Probabilities', saveRates: 'Save', resetRatesBtn: 'Reset to default', ratesSaved: 'Probabilities saved',
			imported: 'Data imported', importFail: 'Import failed: invalid file', dataReset: 'All data reset',
			banner: 'Banner', resetFates: 'Restore starting balance',
			rate_baseRate5: '★5 base (%)', rate_max5: '★5 max pity', rate_hard5: '★5 soft pity', rate_baseRate4: '★4 base (%)',
			rate_max4: '★4 max pity', rate_hard4: '★4 soft pity', rate_winRate: 'Win rate (%)', rate_charRate: 'Character rate (%)',
			rate_selectedRate: 'Target rate (%)', rate_radRate: 'Radiance (%)',
			captured: 'Capturing Radiance!', win: 'Won', lose: 'Lost 50/50', fate: 'Fate', selected: 'Target',
			vision: 'Vision', refinement: 'Refinement', constellation: 'Constellation', stars: 'Stars',
			releasedFrom: 'Released', disclaimer: 'Fan-made project. Not affiliated with HoYoverse. All assets belong to HoYoverse.',
			setupTitle: 'Custom Banner & Pity Setup', setupBtn: 'Customize',
			setupHint: 'Pick your 5★ & 3★ items, rename or change their images, and set your gacha pity before wishing.',
			startGacha: 'Save & Start Wishing',
			star5Items: '5-Star Items (★5)', star4Items: '4-Star Items (★4)', star3Items: '3-Star Items (★3)',
			alwaysFeatured3Lbl: '★3 always from selected list (100%)',
			addCustomItem: '+ Create New Item', pickFromList: '+ Pick from List',
			itemNameLbl: 'Item Name', uploadImg: 'Upload Image',
			imgUrlPlaceholder: 'Or paste image URL...', resetImg: 'Reset', removeItem: 'Remove',
			pitySettings: 'Pity & Rate Settings',
			currentPity5: 'Current ★5 Pity', currentPity4: 'Current ★4 Pity',
			hardPity5: 'Max ★5 Pity (Hard Pity)', softPity5: '★5 Soft Pity Starts', hardPity4: 'Max ★4 Pity',
			useCustomPoolLbl: 'Use custom selected items on Character Event banner',
			alwaysFeatured5Lbl: '★5 always from selected list (100%, no 50/50)',
			alwaysFeatured4Lbl: '★4 always from selected list (100%)',
			guaranteedNext5: 'Guarantee next ★5 Rate-up',
			searchItem: 'Search character or weapon...', customItemDefault: 'Custom Item',
			customBadge: 'CUSTOM', presetPity: 'Pity Presets:',
			noItemSelected: 'No items selected yet. Add at least 1 item.',
			limitLbl: 'Limit (0 = ∞)', soldOut: 'Sold Out', allLimitReached: 'All items have reached their limit!',
			resetCounts: 'Reset Limit Counts', countsReset: 'Limit counts reset'
		}
	};

	let lang = 'id';
	const NAMES = window.WSDATA.names || {};

	const t = (key, vars) => {
		let s = (T[lang] && T[lang][key]) || T.en[key] || key;
		if (vars) Object.keys(vars).forEach((k) => (s = s.replace(`{${k}}`, vars[k])));
		return s;
	};

	// "amos-bow" -> "Amos' Bow" (pakai tabel nama resmi, fallback ke format otomatis)
	const itemName = (slug) => {
		if (!slug) return '';
		const custom = window.WS && window.WS.Store && window.WS.Store.s && window.WS.Store.s.custom;
		if (custom) {
			if (custom.names && custom.names[slug]) return custom.names[slug];
			if (custom.customItems && custom.customItems[slug] && custom.customItems[slug].name) return custom.customItems[slug].name;
		}
		const n = NAMES[slug];
		if (n) return typeof n === 'string' ? n : n.name || slug; // karakter: { name, title }
		return slug
			.replace(/-/g, ' ')
			.replace(/_/g, "'")
			.split(' ')
			.map((w) => w.charAt(0).toUpperCase() + w.slice(1))
			.join(' ');
	};

	window.I18N = {
		t,
		itemName,
		get lang() {
			return lang;
		},
		set lang(v) {
			lang = T[v] ? v : 'id';
		},
		apply() {
			document.documentElement.lang = lang;
			document.querySelectorAll('[data-i18n]').forEach((el) => (el.textContent = t(el.dataset.i18n)));
		}
	};
})();
