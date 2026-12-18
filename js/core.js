/* ==========================================================
   core.js  —  Penyimpanan + Mesin Gacha (vanilla JS, tanpa framework)
   Port dari: helpers/dataAPI/api-localstore.js, helpers/gacha/*
   ========================================================== */
(function () {
	'use strict';
	const D = window.WSDATA;
	const SETUP = D.setup;
	const STORAGE_KEY = 'WishSimulatorVanilla.v1';

	const DEFAULT_CUSTOM_ITEMS = {
		'oishi-red-pack': { name: 'oishi-red-pack', type: 'character', rarity: 5, vision: 'pyro' },
		'marshmallow': { name: 'marshmallow', type: 'character', rarity: 4, vision: 'anemo' },
		'sticker-1': { name: 'sticker-1', type: 'character', rarity: 4, vision: 'electro' },
		'sticker-2': { name: 'sticker-2', type: 'character', rarity: 4, vision: 'hydro' },
		'mie-gelas-baso-sapi': { name: 'mie-gelas-baso-sapi', type: 'character', rarity: 3, vision: 'geo' },
		'mie-gelas-soto-ayam': { name: 'mie-gelas-soto-ayam', type: 'character', rarity: 3, vision: 'anemo' },
		'mie-gelas-kari-ayam': { name: 'mie-gelas-kari-ayam', type: 'character', rarity: 3, vision: 'pyro' }
	};
	const DEFAULT_CUSTOM_NAMES = {
		'oishi-red-pack': 'Oishi Red Pack',
		'marshmallow': 'Marshmallow',
		'sticker-1': 'Stiker 1',
		'sticker-2': 'Stiker 2',
		'mie-gelas-baso-sapi': 'Mie Gelas Baso Sapi',
		'mie-gelas-soto-ayam': 'Mie Gelas Soto Ayam',
		'mie-gelas-kari-ayam': 'Mie Gelas Kari Ayam'
	};
	const DEFAULT_CUSTOM_IMAGES = {
		'oishi-red-pack': 'assets/images/oishiredpack.png',
		'marshmallow': 'assets/images/marshmallow.png',
		'sticker-1': 'assets/images/sticker1.png',
		'sticker-2': 'assets/images/sticker2.png',
		'mie-gelas-baso-sapi': 'assets/images/mie-gelas-baso-sapi.png',
		'mie-gelas-soto-ayam': 'assets/images/mie-gelas-soto-ayam.png',
		'mie-gelas-kari-ayam': 'assets/images/mie-gelas-kari-ayam.png'
	};
	const DEFAULT_STAR5 = ['oishi-red-pack'];
	const DEFAULT_STAR4 = ['marshmallow', 'sticker-1', 'sticker-2'];
	const DEFAULT_STAR3 = ['mie-gelas-baso-sapi', 'mie-gelas-soto-ayam', 'mie-gelas-kari-ayam'];

	/* ---------------- Storage ---------------- */
	const defaultState = () => ({
		balance: {
			primogem: SETUP.initialAmount.primogem,
			genesis: SETUP.initialAmount.genesis,
			intertwined: SETUP.initialAmount.fates,
			acquaint: SETUP.initialAmount.fates,
			stardust: 0,
			starglitter: 0
		},
		pity: {},
		rollCounter: {},
		guaranteed: {},
		owned: {},
		fatepoint: [],
		rates: {},
		history: [],
		historySeq: 0,
		config: {
			version: SETUP.version,
			phase: SETUP.wishPhase,
			muted: false,
			autoskip: false,
			unlimited: false,
			multipull: 1,
			lang: 'id'
		},
		custom: {
			initialized: false,
			snackSeeded: true,
			stickerSeeded: true,
			useCustomPool: true,
			alwaysFeatured5: true,
			alwaysFeatured4: true,
			alwaysFeatured3: true,
			star5: DEFAULT_STAR5.slice(),
			star4: DEFAULT_STAR4.slice(),
			star3: DEFAULT_STAR3.slice(),
			customItems: { ...DEFAULT_CUSTOM_ITEMS },
			names: { ...DEFAULT_CUSTOM_NAMES },
			images: { ...DEFAULT_CUSTOM_IMAGES },
			limits: {},
			counts: {}
		}
	});

	let state;
	const Store = {
		load() {
			try {
				const raw = localStorage.getItem(STORAGE_KEY);
				const base = defaultState();
				if (!raw) return (state = base);
				const saved = JSON.parse(raw);
				const balance = Object.assign({}, base.balance, saved.balance || {});
				const config = Object.assign({}, base.config, saved.config || {});
				const custom = Object.assign({}, base.custom, saved.custom || {});
				state = Object.assign(base, saved);
				state.balance = balance;
				state.config = config;
				state.custom = custom;
				if (!saved.custom || !saved.custom.snackSeeded) {
					state.custom.star5 = DEFAULT_STAR5.slice();
					state.custom.star4 = DEFAULT_STAR4.slice();
					state.custom.star3 = DEFAULT_STAR3.slice();
					state.custom.snackSeeded = true;
					state.custom.stickerSeeded = true;
				} else if (!saved.custom.stickerSeeded) {
					const s4 = Array.isArray(state.custom.star4) ? state.custom.star4 : [];
					for (const slug of ['sticker-1', 'sticker-2']) {
						if (!s4.includes(slug)) s4.push(slug);
					}
					state.custom.star4 = s4;
					state.custom.stickerSeeded = true;
				}
				state.custom.customItems = Object.assign({}, DEFAULT_CUSTOM_ITEMS, (saved.custom && saved.custom.customItems) || {});
				state.custom.names = Object.assign({}, DEFAULT_CUSTOM_NAMES, (saved.custom && saved.custom.names) || {});
				state.custom.images = Object.assign({}, DEFAULT_CUSTOM_IMAGES, (saved.custom && saved.custom.images) || {});
			} catch (e) {
				console.error('Gagal memuat data, memakai data baru', e);
				state = defaultState();
			}
			return state;
		},
		save() {
			try {
				localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
			} catch (e) {
				console.error('Gagal menyimpan data', e);
			}
		},
		get s() {
			return state;
		},
		reset() {
			state = defaultState();
			Store.save();
		},
		exportJSON() {
			return JSON.stringify({ app: 'WishSimulatorVanilla', version: 1, data: state }, null, 1);
		},
		importJSON(text) {
			const parsed = JSON.parse(text);
			if (!parsed || !parsed.data) throw new Error('Format cadangan tidak valid');
			const base = defaultState();
			const balance = Object.assign({}, base.balance, parsed.data.balance || {});
			const config = Object.assign({}, base.config, parsed.data.config || {});
			const custom = Object.assign({}, base.custom, parsed.data.custom || {});
			state = Object.assign(base, parsed.data);
			state.balance = balance;
			state.config = config;
			state.custom = custom;
			Store.save();
		}
	};

	/* Helper statistik kecil */
	const Pity = {
		get: (key) => state.pity[key] || 0,
		set(key, v) {
			state.pity[key] = v;
		}
	};
	const RollCounter = {
		get: (b) => state.rollCounter[b] || 0,
		set(b, v) {
			state.rollCounter[b] = v;
		}
	};
	const Guaranteed = {
		get: (b) => !!state.guaranteed[b],
		set(b, v) {
			state.guaranteed[b] = v;
		}
	};
	const Owned = {
		get: (name) => state.owned[name] || null,
		put(name, type) {
			const cur = state.owned[name] || { type, wish: 0, manual: 0 };
			cur.wish += 1;
			state.owned[name] = cur;
			return cur;
		}
	};
	const Fatepoint = {
		find(version, phase, banner) {
			return state.fatepoint.findIndex(
				(f) => f.version === version && f.phase === phase && f.banner === banner
			);
		},
		info(version, phase, banner) {
			const i = Fatepoint.find(version, phase, banner);
			if (i < 0) return { selected: null, point: 0, type: banner === 'chronicled' ? null : 'weapon' };
			const { selected, point, type } = state.fatepoint[i];
			return { selected, point, type };
		},
		set(version, phase, banner, { point, selected, type = 'weapon' }) {
			const i = Fatepoint.find(version, phase, banner);
			const rec = { version, phase, banner, point, selected, type };
			if (i < 0) state.fatepoint.push(rec);
			else state.fatepoint[i] = rec;
		},
		remove(version, phase, banner) {
			const i = Fatepoint.find(version, phase, banner);
			if (i >= 0) state.fatepoint.splice(i, 1);
		}
	};

	/* ---------------- Probabilitas ---------------- */
	const rates = ({ currentPity = 0, maxPity = 90, baseRate = 0.6, rateIncreasedAt = 74 } = {}) => {
		if (baseRate <= 0 && currentPity < maxPity) return 0;
		if (currentPity < rateIncreasedAt) return baseRate;
		if (currentPity >= maxPity) return 100;
		const rateIncreasedBy = (100 - baseRate) / (maxPity + 1 - rateIncreasedAt);
		const rateBeforeCurrentPity = (currentPity + 1 - rateIncreasedAt) * rateIncreasedBy;
		return rateBeforeCurrentPity + baseRate;
	};

	const prob = (items) => {
		const chances = [];
		for (let i = 0; i < items.length; i++) chances[i] = items[i].chance + (chances[i - 1] || 0);
		const random = Math.random() * chances[chances.length - 1];
		return items[chances.findIndex((c) => c > random)];
	};

	const getRate = (banner, key) => {
		if (banner === 'beginner') return SETUP.probabilityRates['character-event'][key];
		const initial = SETUP.probabilityRates[banner] || {};
		const local = state.rates[banner] || {};
		if (!(local[key] || local[key] >= 0)) return initial[key] || 0;
		const val = parseFloat(local[key]);
		if (isNaN(val)) return local[key] || 0;
		return val || 0;
	};
	const setRate = (banner, key, val) => {
		const local = state.rates[banner] || {};
		const v = parseFloat(val);
		local[key] = isNaN(v) ? val : v;
		state.rates[banner] = local;
	};
	const resetRates = (banner) => {
		delete state.rates[banner];
	};

	/* ---------------- Database item ---------------- */
	const CHARS = D.characters.map((c) => ({ type: 'character', ...c }));
	const WEAPONS = D.weapons.map((w) => ({ type: 'weapon', ...w }));
	const ALL_ITEMS = [...CHARS, ...WEAPONS];
	const availableCustom = (list) => {
		const cu = state.custom || {};
		const limits = cu.limits || {};
		const counts = cu.counts || {};
		return (list || []).filter((slug) => {
			const lim = parseInt(limits[slug]) || 0;
			return lim <= 0 || (counts[slug] || 0) < lim;
		});
	};
	const recordCustomCount = (slug) => {
		if (!state.custom.counts) state.custom.counts = {};
		state.custom.counts[slug] = (state.custom.counts[slug] || 0) + 1;
	};
	const BY_NAME = {};
	ALL_ITEMS.forEach((i) => {
		if (!BY_NAME[i.name]) BY_NAME[i.name] = i;
	});
	const resolveItem = (slug) => {
		const c = state && state.custom && state.custom.customItems && state.custom.customItems[slug];
		if (c) return c;
		return BY_NAME[slug] || { name: slug, type: 'character', rarity: 5, vision: 'anemo' };
	};

	const getAllChars = (star) => CHARS.filter((c) => c.rarity === star);
	const getAllWeapons = (star) => WEAPONS.filter((w) => w.rarity === star);
	const standardWeapons = (star, includes = []) =>
		getAllWeapons(star).filter(({ limited, name }) => !limited || includes.includes(name));

	const filterByReleased = (list, version = null, phase = null) =>
		list.filter(({ release }) => {
			if (!release) return true;
			const [v, phs] = release.split('-');
			if (parseFloat(version) < parseFloat(v)) return false;
			if (parseFloat(version) === parseFloat(v) && phase <= parseInt(phs)) return false;
			return true;
		});

	const rand = (array) => {
		if (!Array.isArray(array)) return array;
		if (array.length < 2) return array[0];
		return array[Math.floor(Math.random() * array.length)];
	};

	const char4starList = (banner) => {
		if (banner === 'standard') return getAllChars(4);
		return getAllChars(4).filter(({ name }) => !D.onlyStandard.includes(name));
	};

	const get3StarItem = () => standardWeapons(3);

	const get4StarItem = ({
		banner = 'standard',
		region = null,
		version = null,
		phase = null,
		type = null,
		useRateup = false,
		rateupNamelist = []
	} = {}) => {
		if (useRateup) {
			const isChar = banner === 'character-event' || banner === 'beginner';
			const DBList = isChar ? getAllChars(4) : getAllWeapons(4);
			return DBList.filter(({ name }) => rateupNamelist.includes(name));
		}
		if (banner === 'beginner') {
			return char4starList(banner).filter(({ release }) => release === '1.0-0');
		}
		let items;
		const isChron = banner === 'chronicled';
		const lsChars = isChron ? getAllChars(4) : char4starList(banner);
		const lsWp = isChron ? getAllWeapons(4) : standardWeapons(4);
		if (type == 'all') items = [...lsChars, ...lsWp];
		else if (type === 'character') items = lsChars;
		else if (type === 'weapon') items = lsWp;
		else {
			const charRate = getRate(banner, 'charRate');
			const { itemType } = prob([
				{ itemType: 'char', chance: charRate },
				{ itemType: 'wp', chance: 100 - charRate }
			]);
			items = itemType === 'wp' ? lsWp : lsChars;
		}
		const result = filterByReleased(items, version, phase);
		if (!isChron) return result.filter(({ name }) => !rateupNamelist.includes(name));
		return result.filter(({ origin, name }) => origin === region || rateupNamelist.includes(name));
	};

	const std5StarCharlist = (stdver = 1, includes = []) => {
		const { characters: names } = D.standard.find(({ version }) => version === stdver) || D.standard[0];
		return getAllChars(5).filter(({ name }) => names.includes(name) || includes.includes(name));
	};

	const get5StarItem = ({
		banner = 'standard',
		region = null,
		stdver = 1,
		type = null,
		useRateup = false,
		rateupItem = []
	} = {}) => {
		if (useRateup && banner.match(/character|chronicled/)) {
			const loadItems = type === 'weapon' ? getAllWeapons : getAllChars;
			let featured = loadItems(5).find(({ name }) => name === rateupItem[0]);
			// Data upstream kadang menandai karakter baru sebagai ★4 di database; paksa jadi ★5 jika dipakai sebagai rate-up ★5
			if (!featured) {
				const any = (type === 'weapon' ? WEAPONS : CHARS).find(({ name }) => name === rateupItem[0]);
				if (any) featured = { ...any, rarity: 5 };
			}
			return featured || {};
		}
		if (banner.match('chronicled')) {
			let resultList = [];
			if (!type || type === 'all') resultList = [...std5StarCharlist(stdver, rateupItem), ...standardWeapons(5, rateupItem)];
			else if (type === 'weapon') resultList = standardWeapons(5, rateupItem);
			else resultList = std5StarCharlist(stdver, rateupItem);
			return resultList.filter(({ name }) => rateupItem.includes(name));
		}
		if (useRateup && banner === 'weapon-event') {
			return getAllWeapons(5).filter(({ name }) => rateupItem.includes(name));
		}
		if (banner === 'weapon-event') {
			return standardWeapons(5).filter(({ name }) => !rateupItem.includes(name));
		}
		if (banner === 'beginner') return std5StarCharlist(1);
		if (banner === 'standard' || !banner) {
			let list;
			if (type === 'all') list = [...std5StarCharlist(stdver), ...standardWeapons(5)];
			else if (type === 'character') list = std5StarCharlist(stdver);
			else if (type === 'weapon') list = standardWeapons(5);
			else {
				const charRate = getRate(banner, 'charRate');
				const { itemType } = prob([
					{ itemType: 'char', chance: charRate },
					{ itemType: 'wp', chance: 100 - charRate }
				]);
				list = itemType === 'wp' ? standardWeapons(5) : std5StarCharlist(stdver);
			}
			return list;
		}
		// Kalah 50/50 di banner karakter
		return std5StarCharlist(stdver).filter(({ name }) => !rateupItem.includes(name));
	};

	const isRateup = (banner) => {
		const winRate = getRate(banner, 'winRate');
		const { item } = prob([
			{ item: 'rateup', chance: winRate },
			{ item: 'std', chance: 100 - winRate }
		]);
		return item === 'rateup';
	};

	const checkGuaranteed = (banner, rarity) => {
		const status = Guaranteed.get(`${banner}-${rarity}star`);
		const sys = getRate(banner, 'guaranteed');
		return { status, never: sys === 'never', always: sys === 'always' };
	};

	/* ---------------- Logika tiap banner ---------------- */
	// ctx: { version, phase, stdver, featured[], rateup[], weapons, chronicled, indexOfBanner }
	const wishCharacter = (rarity, ctx) => {
		const custom = state.custom || {};
		const useCustom = !!custom.useCustomPool;

		if (rarity === 3) {
			const pool3 = (Array.isArray(custom.star3) && custom.star3.length > 0)
				? custom.star3
				: DEFAULT_STAR3;
			const avail3 = availableCustom(pool3);
			if (avail3.length > 0) {
				const picked = rand(avail3);
				recordCustomCount(picked);
				return { ...resolveItem(picked), rarity: 3 };
			}
			return null;
		}

		if (rarity === 4) {
			if (useCustom && Array.isArray(custom.star4) && custom.star4.length > 0) {
				const { status: g, never, always } = checkGuaranteed('character-event', 4);
				const useRateup = custom.alwaysFeatured4 || (g && !never) || always || isRateup('character-event');
				if (useRateup) {
					const avail4 = availableCustom(custom.star4);
					if (avail4.length > 0) {
						Guaranteed.set('character-event-4star', false);
						const picked = rand(avail4);
						recordCustomCount(picked);
						return { ...resolveItem(picked), rarity: 4 };
					}
				}
			}
			const { status: g, never, always } = checkGuaranteed('character-event', 4);
			const useRateup = (g && !never) || always || isRateup('character-event');
			const list = get4StarItem({
				banner: 'character-event',
				rateupNamelist: ctx.rateup,
				useRateup,
				version: ctx.version,
				phase: ctx.phase
			});
			Guaranteed.set('character-event-4star', !useRateup);
			return rand(list);
		}

		const hasCustom5 = useCustom && Array.isArray(custom.star5) && custom.star5.length > 0;
		const { status: g, never, always } = checkGuaranteed('character-event', 5);
		const useRateup = (hasCustom5 && custom.alwaysFeatured5) || (g && !never) || always || isRateup('character-event');

		// Capturing Radiance (mulai v5.0)
		let captured = false;
		if (parseFloat(ctx.version) >= 5.0 && !useRateup) {
			const radianceRoll = (RollCounter.get('radiance') || 0) + 1;
			const radianceRate = radianceRoll < 2 ? 0 : radianceRoll * 25;
			const { r } = prob([
				{ r: 'lose', chance: 100 - radianceRate },
				{ r: 'win', chance: radianceRate }
			]);
			captured = r === 'win';
			RollCounter.set('radiance', captured ? 0 : radianceRoll);
		}

		let result;
		if (hasCustom5 && (useRateup || captured)) {
			const avail5 = availableCustom(custom.star5);
			if (avail5.length > 0) {
				const picked = rand(avail5);
				recordCustomCount(picked);
				result = { ...resolveItem(picked), rarity: 5 };
			}
		}
		if (!result) {
			const list = get5StarItem({
				banner: 'character-event',
				stdver: ctx.stdver,
				rateupItem: [ctx.featured[ctx.indexOfBanner].character],
				useRateup: useRateup || captured
			});
			result = rand(list);
		}
		const statusGuaranteed = (g && !never) || always;
		const rateUpStatus = statusGuaranteed ? 'guaranteed' : 'win';
		const regularStatus = useRateup ? rateUpStatus : 'lose';
		const status = captured ? 'captured' : regularStatus;
		Guaranteed.set('character-event-5star', !(useRateup || captured));
		if (status === 'win') RollCounter.set('radiance', 0);
		return { ...result, status, captured };
	};

	const wishWeapon = (rarity, ctx) => {
		if (rarity === 3) return rand(get3StarItem());
		const W = ctx.weapons;

		if (rarity === 4) {
			const { status: g, never, always } = checkGuaranteed('weapon-event', 4);
			const useRateup = (g && !never) || always || isRateup('weapon-event');
			const list = get4StarItem({
				banner: 'weapon-event',
				rateupNamelist: W.rateup,
				useRateup,
				version: ctx.version,
				phase: ctx.phase
			});
			Guaranteed.set('weapon-event-4star', !useRateup);
			return rand(list);
		}

		const fateON = !!W.fatepointsystem;
		const { status: g, never, always } = checkGuaranteed('weapon-event', 5);
		let useRateup = (g && !never) || always || isRateup('weapon-event');
		let calcFate = false;
		let rateupItem = W.featured.map(({ name }) => name);
		let info = null;

		if (fateON) {
			info = Fatepoint.info(ctx.version, ctx.phase, 'weapon-event');
			const { selected, point } = info;
			calcFate = selected !== null && selected > -1;
			let useSelected = false;
			if (calcFate && useRateup) {
				const selectedRate = getRate('weapon-event', 'selectedRate');
				const { item } = prob([
					{ item: 'selected', chance: selectedRate },
					{ item: 'random', chance: 100 - selectedRate }
				]);
				useSelected = item === 'selected';
			}
			const maxPoint = parseFloat(ctx.version) >= 5.0 ? 1 : 2;
			if (useSelected || (calcFate && point >= maxPoint)) {
				useRateup = true;
				rateupItem = [rateupItem[selected]];
			}
		}

		const list = get5StarItem({ banner: 'weapon-event', rateupItem, useRateup });
		const result = rand(list);

		// verifikasi fate point
		let fatepointFull = false;
		if (fateON && info && info.selected !== null) {
			const selectedWeapon = W.featured[info.selected].name;
			if (result.name === selectedWeapon) {
				Fatepoint.remove(ctx.version, ctx.phase, 'weapon-event');
				const maxPoint = parseFloat(ctx.version) >= 5.0 ? 1 : 2;
				fatepointFull = info.point === maxPoint;
			} else {
				Fatepoint.set(ctx.version, ctx.phase, 'weapon-event', {
					point: info.point + 1,
					selected: info.selected,
					type: 'weapon'
				});
			}
		}

		const statusGuaranteed = (g && !never) || always;
		const rateUpStatus = statusGuaranteed ? 'guaranteed' : 'win';
		const fpStatus = calcFate && fatepointFull ? 'selected' : rateUpStatus;
		const status = useRateup ? fpStatus : 'lose';
		Guaranteed.set('weapon-event-5star', !useRateup);
		return { ...result, status };
	};

	const wishChronicled = (rarity, ctx) => {
		const C = ctx.chronicled;
		const ch = C.characters;
		const wp = C.weapons;
		if (rarity === 3) return rand(get3StarItem());

		if (rarity === 4) {
			const list = get4StarItem({
				banner: 'chronicled',
				version: ctx.version,
				phase: ctx.phase,
				region: C.region,
				rateupNamelist: [...ch['4star'], ...wp['4star']]
			});
			return rand(list);
		}

		const { point, selected, type } = Fatepoint.info(ctx.version, ctx.phase, 'chronicled');
		const rateUpNameList = type === 'weapon' ? wp['5star'] : ch['5star'];
		const rateupList = rateUpNameList.filter((name) => name !== selected);
		let useRateup = point > 0 && !!selected;

		if (point < 1 && !!selected) {
			const selectedRate = getRate('chronicled', 'selectedRate');
			const { item } = prob([
				{ item: 'selected', chance: selectedRate },
				{ item: 'random', chance: 100 - selectedRate }
			]);
			useRateup = item === 'selected';
		}

		const list = get5StarItem({
			banner: 'chronicled',
			region: C.region,
			stdver: ctx.stdver,
			rateupItem: useRateup ? [selected] : rateupList,
			useRateup,
			type
		});
		const result = { ...rand(list) };

		// verifikasi fate point
		let full = false;
		if (selected) {
			if (result.name === selected) {
				Fatepoint.set(ctx.version, ctx.phase, 'chronicled', { point: 0, selected: null, type: null });
				full = point === 1;
			} else {
				Fatepoint.set(ctx.version, ctx.phase, 'chronicled', { point: 1, selected, type });
			}
		}
		const randomStatus = !selected ? 'unset' : 'lose';
		const fpStatus = full ? 'selected' : randomStatus;
		result.status = point < 1 && result.name === selected ? 'win' : fpStatus;
		return result;
	};

	const wishStandard = (rarity, ctx) => {
		if (rarity === 3) return rand(get3StarItem());
		if (rarity === 4) return rand(get4StarItem({ banner: 'standard', version: ctx.version, phase: ctx.phase }));
		return rand(get5StarItem({ banner: 'standard', stdver: ctx.stdver }));
	};

	const wishBeginner = (rarity) => {
		const alreadyGetFeatured = Guaranteed.get('beginner');
		if (rarity === 3) return rand(get3StarItem());
		if (rarity === 4) {
			if (!alreadyGetFeatured) {
				const result = get4StarItem({ rateupNamelist: ['noelle'], banner: 'beginner', useRateup: true });
				Guaranteed.set('beginner', true);
				return rand(result);
			}
			return rand(get4StarItem({ banner: 'beginner' }));
		}
		return rand(get5StarItem({ banner: 'beginner' }));
	};

	const getItem = (rarity, banner, ctx) => {
		const d = new Date();
		const time = `${d.toLocaleDateString()} ${d.toLocaleTimeString()}`;
		let item;
		let bannerName = '';
		if (banner === 'beginner') {
			item = wishBeginner(rarity);
			bannerName = 'beginner';
		} else if (banner === 'standard') {
			item = wishStandard(rarity, ctx);
			bannerName = `wanderlust-invocation-${ctx.stdver}`;
		} else if (banner === 'weapon-event') {
			item = wishWeapon(rarity, ctx);
			bannerName = ctx.weapons.bannerName;
		} else if (banner === 'chronicled') {
			item = wishChronicled(rarity, ctx);
			bannerName = ctx.chronicled.bannerName;
		} else {
			item = wishCharacter(rarity, ctx);
			bannerName = ctx.featured[ctx.indexOfBanner].bannerName;
		}
		return { time, banner, bannerName, ...item };
	};

	/* ---------------- Roll tunggal ---------------- */
	const getMilestoneQty = (rarity, type, isFullConstellation, isNew) => {
		if (type === 'weapon') {
			if (rarity === 3) return 15;
			if (rarity === 4) return 2;
			return 10;
		}
		if (isNew) return 0;
		if (rarity === 4) return isFullConstellation ? 5 : 2;
		return isFullConstellation ? 25 : 10;
	};

	const roll = (banner, ctx) => {
		const pity5 = Pity.get(`pity5-${banner}`) + 1;
		const pity4 = Pity.get(`pity4-${banner}`) + 1;
		const maxPity = getRate(banner, 'max5');

		let chance5 = rates({
			baseRate: getRate(banner, 'baseRate5'),
			rateIncreasedAt: getRate(banner, 'hard5'),
			currentPity: pity5,
			maxPity
		});
		let chance4 = rates({
			baseRate: getRate(banner, 'baseRate4'),
			rateIncreasedAt: getRate(banner, 'hard4'),
			currentPity: pity4,
			maxPity: getRate(banner, 'max4')
		});
		chance4 = Math.min(chance4, Math.max(0, 100 - chance5));
		let chance3 = Math.max(0, 100 - chance5 - chance4);

		const cu = state.custom || {};
		if (banner === 'character-event' && cu.useCustomPool) {
			const no5 = cu.alwaysFeatured5 && cu.star5 && cu.star5.length > 0 && availableCustom(cu.star5).length === 0;
			const no4 = cu.alwaysFeatured4 && cu.star4 && cu.star4.length > 0 && availableCustom(cu.star4).length === 0;
			const pool3 = (Array.isArray(cu.star3) && cu.star3.length > 0) ? cu.star3 : DEFAULT_STAR3;
			const no3 = availableCustom(pool3).length === 0;
			if (no5) chance5 = 0;
			if (no4) chance4 = 0;
			if (no3) chance3 = 0;
			const total = chance5 + chance4 + chance3;
			if (total > 0 && total < 100) {
				chance5 = (chance5 / total) * 100;
				chance4 = (chance4 / total) * 100;
				chance3 = (chance3 / total) * 100;
			}
		}

		const { rarity } = prob([
			{ rarity: 3, chance: chance3 },
			{ rarity: 4, chance: chance4 },
			{ rarity: 5, chance: chance5 }
		]);

		let pity = 1;
		RollCounter.set(banner, RollCounter.get(banner) + 1);
		if (rarity === 5) {
			Pity.set(`pity4-${banner}`, pity4);
			Pity.set(`pity5-${banner}`, 0);
			pity = pity5;
		}
		if (rarity === 4) {
			Pity.set(`pity4-${banner}`, 0);
			Pity.set(`pity5-${banner}`, pity5);
			pity = pity4;
		}
		if (rarity === 3) {
			Pity.set(`pity4-${banner}`, pity4);
			Pity.set(`pity5-${banner}`, pity5);
		}

		let item = getItem(rarity, banner, ctx);
		if (!item || !item.name) item = { ...getItem(rarity, 'standard', { ...ctx, stdver: ctx.stdver || 1 }), banner };
		const owned = Owned.put(item.name, item.type);
		const numberOwned = owned.manual + owned.wish - 1;
		const isNew = numberOwned < 1;

		// simpan riwayat
		state.historySeq += 1;
		state.history.push({
			id: state.historySeq,
			banner,
			bannerName: item.bannerName,
			name: item.name,
			type: item.type,
			rarity: item.rarity,
			pity,
			time: item.time,
			status: item.status || null
		});

		const isFull = numberOwned > 6;
		if (item.type === 'character' && !isNew) item.stelaFortuna = !isFull;
		const bonusType = item.rarity === 3 ? 'stardust' : 'starglitter';
		const bonusQty = getMilestoneQty(item.rarity, item.type, isFull, isNew);
		return { pity, isNew, bonusType, bonusQty, ...item };
	};

	/* ---------------- Daftar banner untuk versi aktif ---------------- */
	const allPatches = () => SETUP.allPatch.map((p) => p.toFixed(1));

	const buildBannerList = (patch, phase) => {
		const data = (D.events[patch] || []).find((d) => d.phase === phase);
		if (data && data.banners && data.banners.events && data.banners.events.featured.length) {
			const { events, standardVersion: stdver } = data.banners;
			return [{ ...events.featured[0], type: 'character-event', rateup: events.rateup, stdver }];
		}
		return [{ type: 'character-event', bannerName: 'custom', character: 'furina', rateup: [], stdver: 5 }];
	};

	const makeContext = (patch, phase, banners, bannerIdx) => {
		const nowBanner = banners[bannerIdx];
		const events = banners.filter((b) => b.type === 'character-event');
		const weapons = banners.find((b) => b.type === 'weapon-event');
		const chronicled = banners.find((b) => b.type === 'chronicled');
		const std = banners.find((b) => b.type === 'standard');
		const indexOfBanner = nowBanner.type === 'character-event' ? events.findIndex((e) => e.bannerName === nowBanner.bannerName) : 0;
		return {
			version: patch,
			phase,
			stdver: (std && std.stdver) || 1,
			featured: events,
			rateup: events[0] ? events[0].rateup : [],
			weapons,
			chronicled,
			indexOfBanner
		};
	};

	window.WS = {
		D, SETUP, Store, Pity, RollCounter, Guaranteed, Owned, Fatepoint,
		DEFAULT_STAR5, DEFAULT_STAR4, DEFAULT_STAR3,
		DEFAULT_CUSTOM_ITEMS, DEFAULT_CUSTOM_NAMES, DEFAULT_CUSTOM_IMAGES,
		rates, prob, getRate, setRate, resetRates,
		CHARS, WEAPONS, ALL_ITEMS, BY_NAME, resolveItem, availableCustom, getAllChars, getAllWeapons, standardWeapons,
		get3StarItem, get4StarItem, get5StarItem, std5StarCharlist, char4starList, filterByReleased,
		roll, buildBannerList, makeContext, allPatches
	};
})();
