/* ==========================================================
   ui.js — Antarmuka (vanilla JS, DOM langsung, tanpa framework)
   ========================================================== */
(function () {
	'use strict';
	const W = window.WS;
	const { t, itemName } = window.I18N;
	const S = () => W.Store.s;
	const IMG = 'assets/images/';
	const $ = (sel, root = document) => root.querySelector(sel);
	const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

	let patch, phase, banners = [], active = 0, busy = false;

	const EVENT_TYPES = ['character-event', 'weapon-event', 'chronicled'];
	const isEvent = (type) => EVENT_TYPES.includes(type);
	const fateKey = (type) => (isEvent(type) ? 'intertwined' : 'acquaint');
	const REGION_ELEMENT = {
		mondstadt: 'anemo', liyue: 'geo', inazuma: 'electro', sumeru: 'dendro',
		fontaine: 'hydro', natlan: 'pyro', snezhnaya: 'cryo'
	};
	const PLACEHOLDER = IMG + 'utility/placeholder-face.webp';

	/* ---------------- Util ---------------- */
	const fmt = (n) => Number(n || 0).toLocaleString();
	const stars = (n) => '★'.repeat(n);
	const item = (name) => W.resolveItem(name);
	const customImg = (it) => (S().custom && S().custom.images && S().custom.images[it.name]) || '';

	const faceSrc = (it) => {
		const c = customImg(it);
		if (c) return c;
		return it.type === 'character'
			? `${IMG}characters/face/${it.rarity}star/${it.name}.webp`
			: `${IMG}weapons/${it.weaponType}/${it.rarity}star/${it.name}.webp`;
	};
	const cardSrc = (it) => {
		const c = customImg(it);
		if (c) return c;
		if (it.type !== 'character') return faceSrc(it);
		return it.rarity === 5 && (W.D.wishcards || []).includes(it.name)
			? `${IMG}characters/wishcard/5star/${it.name}.webp`
			: `${IMG}characters/splash-art/${it.rarity}star/${it.name}.webp`;
	};
	const splashSrc = (it) => {
		const c = customImg(it);
		if (c) return c;
		return it.type === 'character' ? `${IMG}characters/splash-art/${it.rarity}star/${it.name}.webp` : faceSrc(it);
	};

	const imgTag = (src, cls = '', alt = '', fallback = PLACEHOLDER) =>
		`<img class="${cls}" src="${src}" alt="${alt}" loading="lazy" onerror="this.onerror=null;this.src='${fallback}'">`;

	const thumb = (name, extra = '') => {
		const it = item(name);
		return `<div class="thumb r${it.rarity} ${extra}" title="${itemName(name)}">
			${imgTag(faceSrc(it), '', itemName(name))}<span>${itemName(name)}</span></div>`;
	};

	/* ---------------- Audio ---------------- */
	const sfxCache = {};
	let backsound = null;
	const play = (name = 'click') => {
		if (S().config.muted) return;
		try {
			const a = new Audio(`assets/sfx/${name}.ogg`);
			a.volume = 0.7;
			sfxCache[name] = a;
			a.play().catch(() => {});
		} catch (e) { /* abaikan */ }
	};
	const stopSfx = (name) => {
		const a = sfxCache[name];
		if (a) { a.pause(); a.currentTime = 0; }
	};
	const startBacksound = () => {
		if (S().config.muted) return;
		if (!backsound) { backsound = new Audio('assets/sfx/wish-backsound.ogg'); backsound.loop = true; backsound.volume = 0.35; }
		backsound.play().catch(() => {});
	};
	const stopBacksound = () => { if (backsound) { backsound.pause(); backsound.currentTime = 0; } };

	/* ---------------- Toast ---------------- */
	const toast = (msg, kind = '') => {
		const el = document.createElement('div');
		el.className = 'toast ' + kind;
		el.textContent = msg;
		$('#toasts').appendChild(el);
		setTimeout(() => el.classList.add('out'), 2600);
		setTimeout(() => el.remove(), 3100);
	};

	/* ---------------- Banner ---------------- */
	const currentBanner = () => banners[active] || {};

	const loadBanners = (keepActive = false) => {
		banners = W.buildBannerList(patch, phase);
		if (!keepActive || active >= banners.length) active = 0;
	};

	const bannerLabel = (b) => {
		switch (b.type) {
			case 'character-event': {
				const cu = S().custom;
				if (cu && cu.useCustomPool && cu.star5 && cu.star5.length > 0) return itemName(cu.star5[0]);
				return itemName(b.character);
			}
			case 'weapon-event': return t('tabWeapon');
			case 'chronicled': return t('tabChronicled');
			case 'standard': return t('tabStandard');
			default: return t('tabBeginner');
		}
	};

	const renderTabs = () => {
		const el = $('#banner-tabs');
		if (el) el.innerHTML = '';
	};

	const bannerArtUrl = (b) => {
		switch (b.type) {
			case 'character-event': return `${IMG}banner/character-events/${b.bannerName}.webp`;
			case 'weapon-event': return `${IMG}banner/weapons/${b.bannerName}.webp`;
			case 'standard': return `${IMG}banner/standard/${b.bannerName}.webp`;
			case 'beginner': return `${IMG}banner/beginner/beginner.webp`;
			case 'chronicled': return `${IMG}banner/blank/chronicled-${REGION_ELEMENT[b.region] || 'anemo'}.webp`;
			default: return '';
		}
	};

	const renderBannerView = () => {
		const b = currentBanner();
		if (!b.type) { $('#banner-view').innerHTML = ''; return; }
		const cu = S().custom || {};
		const useCustomChar = b.type === 'character-event' && cu.useCustomPool;

		if (useCustomChar) {
			const list5 = cu.star5 && cu.star5.length ? cu.star5 : W.DEFAULT_STAR5;
			const list4 = cu.star4 && cu.star4.length ? cu.star4 : W.DEFAULT_STAR4;
			const list3 = cu.star3 && cu.star3.length ? cu.star3 : W.DEFAULT_STAR3;
			const limitBadge = (slug) => {
				const lim = parseInt((cu.limits && cu.limits[slug]) || 0);
				if (lim <= 0) return '';
				const cnt = (cu.counts && cu.counts[slug]) || 0;
				const out = cnt >= lim;
				return `<div class="sc-limit ${out ? 'out' : ''}">${out ? t('soldOut') : `${cnt}/${lim}`}</div>`;
			};
			const renderCard = (slug, star) => {
				const it = item(slug);
				const lim = parseInt((cu.limits && cu.limits[slug]) || 0);
				const out = lim > 0 && ((cu.counts && cu.counts[slug]) || 0) >= lim;
				const img = star === 5 ? splashSrc(it) : faceSrc(it);
				const fallback = star === 5 ? faceSrc(it) : PLACEHOLDER;
				return `<div class="sc-card r${star} ${out ? 'soldout' : ''}">
					<div class="sc-badge">${stars(star)}</div>
					${limitBadge(slug)}
					<div class="sc-img-wrap">${imgTag(img, 'sc-img', itemName(slug), fallback)}</div>
					<div class="sc-name">${itemName(slug)}</div>
				</div>`;
			};
			$('#banner-view').innerHTML = `
				<div class="custom-stage">
					<div class="custom-stage-bg" style="background-image:url('${IMG}banner/blank/chronicled-electro.webp')"></div>
					<div class="custom-stage-overlay"></div>
					<button class="btn-ghost btn-edit-banner" data-open="setup">⚙ ${t('setupBtn')}</button>
					<div class="sc-layout">
						<div class="sc-group sc-g5">
							<div class="sc-label"><span>★5</span> ${cu.alwaysFeatured5 ? '100% Rate-Up' : '50/50'}</div>
							<div class="sc-row5">${list5.map((s) => renderCard(s, 5)).join('')}</div>
						</div>
						<div class="sc-group sc-g4">
							<div class="sc-label"><span>★4</span> ${cu.alwaysFeatured4 ? '100% Rate-Up' : '50/50'}</div>
							<div class="sc-row4">${list4.map((s) => renderCard(s, 4)).join('')}</div>
						</div>
						<div class="sc-group sc-g3">
							<div class="sc-label"><span>★3</span> Banner Only</div>
							<div class="sc-row4">${list3.map((s) => renderCard(s, 3)).join('')}</div>
						</div>
					</div>
				</div>`;
			return;
		}

		let info = '';
		if (b.type === 'character-event') {
			info = `<div class="info-row"><b>★5</b>${thumb(b.character)}</div>
				<div class="info-row"><b>★4</b>${(b.rateup || []).map((n) => thumb(n)).join('')}</div>`;
		} else if (b.type === 'weapon-event') {
			info = `<div class="info-row"><b>★5</b>${(b.featured || []).map((f) => thumb(f.name)).join('')}</div>
				<div class="info-row"><b>★4</b>${(b.rateup || []).map((n) => thumb(n)).join('')}</div>`;
		} else if (b.type === 'chronicled') {
			info = `<div class="info-row"><b>★5</b>${b.characters['5star'].map((n) => thumb(n)).join('')}${b.weapons['5star'].map((n) => thumb(n)).join('')}</div>`;
		} else if (b.type === 'standard') {
			const pool = W.std5StarCharlist(b.stdver);
			info = `<div class="info-row"><b>★5</b>${pool.map((c) => thumb(c.name)).join('')}</div>`;
		} else if (b.type === 'beginner') {
			info = `<div class="info-row"><b>★4</b>${thumb('noelle')}</div>`;
		}
		const title = b.type === 'chronicled'
			? `<div class="chron-title"><h3>${t('chronicled')}</h3><p>${(b.region || '').toUpperCase()}</p></div>` : '';
		$('#banner-view').innerHTML = `
			<div class="banner-frame ${b.type}">
				<img class="banner-img" src="${bannerArtUrl(b)}" alt="${t(b.type)}" onerror="this.style.visibility='hidden'">
				${title}
			</div>
			<div class="banner-info">${info}</div>`;
	};

	const pathButtonLabel = (b) => {
		if (b.type === 'weapon-event' && b.fatepointsystem) {
			const f = W.Fatepoint.info(patch, phase, 'weapon-event');
			const max = parseFloat(patch) >= 5 ? 1 : 2;
			return `${t('path')} ${f.selected !== null ? `· ${f.point}/${max}` : ''}`;
		}
		if (b.type === 'chronicled') {
			const f = W.Fatepoint.info(patch, phase, 'chronicled');
			return `${t('chronTitle')} ${f.selected ? `· ${f.point}/1` : ''}`;
		}
		return '';
	};

	const renderFooter = () => {
		const b = currentBanner();
		if (!b.type) return;
		$('#foot-info').innerHTML = '';

		$('#foot-actions').innerHTML = `
			<button class="btn-ghost" data-action="details">${t('details')}</button>`;

		$('#foot-wish').innerHTML = `
			<button class="btn-wish btn-wish-single" data-action="roll" data-n="1">
				<span class="lbl">${t('wish1')}</span>
			</button>`;
	};

	const renderBalances = () => {
		const el = $('#balances');
		if (el) el.innerHTML = '';
	};

	const renderAll = () => {
		renderBalances();
		renderTabs();
		renderBannerView();
		renderFooter();
		document.body.dataset.banner = currentBanner().type || '';
	};

	/* ---------------- Modal ---------------- */
	let modalClose = null;
	const openModal = (title, html, onMount, cls = '') => {
		$('#modal-title').textContent = title;
		$('#modal-body').innerHTML = html;
		$('.modal').className = 'modal ' + cls;
		$('#modal-root').classList.remove('hidden');
		if (onMount) onMount($('#modal-body'));
	};
	const closeModal = () => {
		$('#modal-root').classList.add('hidden');
		$('#modal-body').innerHTML = '';
		if (modalClose) { modalClose(); modalClose = null; }
	};

	/* ----- Kustomisasi Awal: Pilih Item Bintang 5, 4 & 3, Nama, Gambar, Pity ----- */
	const seedCustomDefaults = () => {
		const cu = S().custom;
		cu.customItems = Object.assign({}, W.DEFAULT_CUSTOM_ITEMS, cu.customItems || {});
		cu.names = Object.assign({}, W.DEFAULT_CUSTOM_NAMES, cu.names || {});
		cu.images = Object.assign({}, W.DEFAULT_CUSTOM_IMAGES, cu.images || {});
		if (!cu.snackSeeded) {
			cu.star5 = W.DEFAULT_STAR5.slice();
			cu.star4 = W.DEFAULT_STAR4.slice();
			cu.star3 = W.DEFAULT_STAR3.slice();
			cu.snackSeeded = true;
			W.Store.save();
		} else {
			if (!cu.star5 || cu.star5.length === 0) cu.star5 = W.DEFAULT_STAR5.slice();
			if (!cu.star4 || cu.star4.length === 0) cu.star4 = W.DEFAULT_STAR4.slice();
			if (!cu.star3 || cu.star3.length === 0) cu.star3 = W.DEFAULT_STAR3.slice();
		}
	};

	const resizeImageFile = (file, maxDim = 720) => new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onerror = () => reject(new Error('Read error'));
		reader.onload = () => {
			const img = new Image();
			img.onerror = () => reject(new Error('Image error'));
			img.onload = () => {
				let { width, height } = img;
				if (width > maxDim || height > maxDim) {
					const ratio = Math.min(maxDim / width, maxDim / height);
					width = Math.round(width * ratio);
					height = Math.round(height * ratio);
				}
				const canvas = document.createElement('canvas');
				canvas.width = width;
				canvas.height = height;
				const ctx = canvas.getContext('2d');
				ctx.drawImage(img, 0, 0, width, height);
				const out = canvas.toDataURL('image/webp', 0.85);
				resolve(out.startsWith('data:image/webp') ? out : canvas.toDataURL('image/png'));
			};
			img.src = reader.result;
		};
		reader.readAsDataURL(file);
	});

	const showItemPicker = (targetStar) => {
		let filterType = 'all';
		let query = '';
		const cu = S().custom;
		const targetList = targetStar === 5 ? cu.star5 : targetStar === 4 ? cu.star4 : cu.star3;

		const renderPicker = () => {
			const q = query.trim().toLowerCase();
			const pool = W.ALL_ITEMS.filter((it) => {
				if (filterType !== 'all' && it.type !== filterType) return false;
				if (!q) return true;
				return itemName(it.name).toLowerCase().includes(q) || it.name.toLowerCase().includes(q);
			}).sort((a, b) => b.rarity - a.rarity || a.name.localeCompare(b.name));

			openModal(`${t('pickFromList')} (★${targetStar})`, `
				<div class="picker-bar">
					<input type="text" id="pk-q" placeholder="${t('searchItem')}" value="${query.replace(/"/g, '&quot;')}">
					<div class="seg">${['all', 'character', 'weapon'].map((f) => `<button class="${f === filterType ? 'on' : ''}" data-pkf="${f}">${t(f)}</button>`).join('')}</div>
				</div>
				<div class="picker-grid">
					${pool.slice(0, 120).map((it) => {
						const added = targetList.includes(it.name);
						return `<button class="pk-item r${it.rarity} ${added ? 'added' : ''}" data-pk="${it.name}">
							${imgTag(faceSrc(it), '', itemName(it.name))}
							<b>${itemName(it.name)}</b>
							<span>★${it.rarity}</span>
						</button>`;
					}).join('')}
				</div>
				<div class="row-end"><button class="btn-primary" id="pk-back">← ${t('close')}</button></div>`,
			(body) => {
				const qEl = $('#pk-q', body);
				qEl.focus();
				qEl.setSelectionRange(qEl.value.length, qEl.value.length);
				qEl.addEventListener('input', (e) => { query = e.target.value; renderPicker(); });
				$$('[data-pkf]', body).forEach((btn) => btn.addEventListener('click', () => { filterType = btn.dataset.pkf; renderPicker(); }));
				$$('[data-pk]', body).forEach((btn) => btn.addEventListener('click', () => {
					const slug = btn.dataset.pk;
					const idx = targetList.indexOf(slug);
					if (idx >= 0) targetList.splice(idx, 1);
					else targetList.push(slug);
					W.Store.save();
					play();
					renderPicker();
				}));
				$('#pk-back', body).addEventListener('click', () => { play(); showSetupModal(); });
			}, 'wide');
		};
		renderPicker();
	};

	const showSetupModal = () => {
		seedCustomDefaults();
		const cu = S().custom;
		const curBanner = currentBanner();
		const bt = curBanner.type === 'character-event' ? 'character-event' : (curBanner.type || 'character-event');
		const p5 = W.Pity.get(`pity5-${bt}`);
		const max5 = W.getRate(bt, 'max5');
		const hard5 = W.getRate(bt, 'hard5');
		const g5 = W.Guaranteed.get(`${bt}-5star`);

		const renderItemEditor = (slug, star) => {
			const it = item(slug);
			const displayName = itemName(slug);
			const imgSrc = faceSrc(it);
			const hasCustomImg = !!(cu.images && cu.images[slug]);
			const lim = parseInt((cu.limits && cu.limits[slug]) || 0);
			const cnt = (cu.counts && cu.counts[slug]) || 0;
			return `<div class="ce-card r${star}" data-slug="${slug}" data-star="${star}">
				<div class="ce-thumb">
					${imgTag(imgSrc, '', displayName, PLACEHOLDER)}
				</div>
				<div class="ce-fields">
					<div class="ce-row">
						<input type="text" class="ce-name" value="${displayName.replace(/"/g, '&quot;')}" placeholder="${t('itemNameLbl')}">
						<label class="ce-lim-lbl">${t('limitLbl')}: <input type="number" class="ce-limit" min="0" value="${lim}"></label>
						<span class="ce-cnt">${cnt}/${lim > 0 ? lim : '∞'}</span>
						<button type="button" class="btn-danger btn-xs ce-del" title="${t('removeItem')}">✕</button>
					</div>
					<div class="ce-row ce-img-actions">
						<label class="btn-ghost btn-xs ce-upload-lbl">${t('uploadImg')}<input type="file" class="ce-file" accept="image/*" hidden></label>
						<input type="text" class="ce-url" value="${hasCustomImg && !cu.images[slug].startsWith('data:') ? cu.images[slug].replace(/"/g, '&quot;') : ''}" placeholder="${t('imgUrlPlaceholder')}">
						${hasCustomImg ? `<button type="button" class="btn-ghost btn-xs ce-reset-img">${t('resetImg')}</button>` : ''}
					</div>
				</div>
			</div>`;
		};

		openModal(t('setupTitle'), `
			<p class="hint">${t('setupHint')}</p>
			<div class="form">
				<label class="chk"><input type="checkbox" id="cu-enable" ${cu.useCustomPool ? 'checked' : ''}> ${t('useCustomPoolLbl')}</label>
			</div>

			<h3>${t('star5Items')}</h3>
			<div class="form">
				<label class="chk"><input type="checkbox" id="cu-always5" ${cu.alwaysFeatured5 ? 'checked' : ''}> ${t('alwaysFeatured5Lbl')}</label>
			</div>
			<div class="ce-list" id="ce-list-5">
				${cu.star5.length ? cu.star5.map((s) => renderItemEditor(s, 5)).join('') : `<p class="hint">${t('noItemSelected')}</p>`}
			</div>
			<div class="ce-toolbar">
				<button type="button" class="btn-ghost btn-sm" id="ce-pick-5">${t('pickFromList')}</button>
				<button type="button" class="btn-ghost btn-sm" id="ce-add-5">${t('addCustomItem')}</button>
			</div>

			<h3>${t('star4Items')}</h3>
			<div class="form">
				<label class="chk"><input type="checkbox" id="cu-always4" ${cu.alwaysFeatured4 ? 'checked' : ''}> ${t('alwaysFeatured4Lbl')}</label>
			</div>
			<div class="ce-list" id="ce-list-4">
				${cu.star4.length ? cu.star4.map((s) => renderItemEditor(s, 4)).join('') : `<p class="hint">${t('noItemSelected')}</p>`}
			</div>
			<div class="ce-toolbar">
				<button type="button" class="btn-ghost btn-sm" id="ce-pick-4">${t('pickFromList')}</button>
				<button type="button" class="btn-ghost btn-sm" id="ce-add-4">${t('addCustomItem')}</button>
			</div>

			<h3>${t('star3Items')}</h3>
			<div class="ce-list" id="ce-list-3">
				${cu.star3.length ? cu.star3.map((s) => renderItemEditor(s, 3)).join('') : `<p class="hint">${t('noItemSelected')}</p>`}
			</div>
			<div class="ce-toolbar">
				<button type="button" class="btn-ghost btn-sm" id="ce-pick-3">${t('pickFromList')}</button>
				<button type="button" class="btn-ghost btn-sm" id="ce-add-3">${t('addCustomItem')}</button>
			</div>

			<h3>${t('pitySettings')}</h3>
			<div class="pity-presets">
				<span>${t('presetPity')}</span>
				<button type="button" class="btn-ghost btn-xs" data-preset="0">0</button>
				<button type="button" class="btn-ghost btn-xs" data-preset="50">50</button>
				<button type="button" class="btn-ghost btn-xs" data-preset="73">73 (Soft)</button>
				<button type="button" class="btn-ghost btn-xs" data-preset="89">89 (1× ★5!)</button>
			</div>
			<div class="form rates">
				<label>${t('currentPity5')}<input type="number" id="cu-p5" min="0" max="999" value="${p5}"></label>
				<label>${t('hardPity5')}<input type="number" id="cu-max5" min="1" max="999" value="${max5}"></label>
				<label>${t('softPity5')}<input type="number" id="cu-hard5" min="1" max="999" value="${hard5}"></label>
			</div>
			<div class="form">
				<label class="chk"><input type="checkbox" id="cu-guar5" ${g5 ? 'checked' : ''}> ${t('guaranteedNext5')}</label>
			</div>

			<div class="row-end" style="gap:0.6rem">
				<button type="button" class="btn-ghost" id="cu-reset-counts">${t('resetCounts')}</button>
				<button type="button" class="btn-primary btn-lg" id="cu-start">${t('startGacha')}</button>
			</div>`,
		(body) => {
			$('#cu-enable', body).addEventListener('change', (e) => { cu.useCustomPool = e.target.checked; W.Store.save(); renderAll(); });
			$('#cu-always5', body).addEventListener('change', (e) => { cu.alwaysFeatured5 = e.target.checked; W.Store.save(); renderAll(); });
			$('#cu-always4', body).addEventListener('change', (e) => { cu.alwaysFeatured4 = e.target.checked; W.Store.save(); renderAll(); });

			$('#ce-pick-5', body).addEventListener('click', () => { play(); showItemPicker(5); });
			$('#ce-pick-4', body).addEventListener('click', () => { play(); showItemPicker(4); });
			$('#ce-pick-3', body).addEventListener('click', () => { play(); showItemPicker(3); });

			const addCustom = (star) => {
				const id = `custom-${star}-${Date.now().toString(36)}`;
				const targetArr = star === 5 ? cu.star5 : star === 4 ? cu.star4 : cu.star3;
				const num = targetArr.length + 1;
				cu.customItems[id] = { name: id, type: 'character', rarity: star, vision: star === 5 ? 'pyro' : 'anemo' };
				cu.names[id] = `${t('customItemDefault')} ★${star} #${num}`;
				targetArr.push(id);
				W.Store.save();
				play();
				showSetupModal();
			};
			$('#ce-add-5', body).addEventListener('click', () => addCustom(5));
			$('#ce-add-4', body).addEventListener('click', () => addCustom(4));
			$('#ce-add-3', body).addEventListener('click', () => addCustom(3));

			$$('.ce-card', body).forEach((card) => {
				const slug = card.dataset.slug;
				const star = parseInt(card.dataset.star);
				const list = star === 5 ? cu.star5 : star === 4 ? cu.star4 : cu.star3;

				$('.ce-name', card).addEventListener('input', (e) => {
					const val = e.target.value;
					if (val.trim()) cu.names[slug] = val;
					else delete cu.names[slug];
					W.Store.save();
					renderTabs();
					renderBannerView();
				});

				$('.ce-limit', card).addEventListener('change', (e) => {
					if (!cu.limits) cu.limits = {};
					const v = Math.max(0, parseInt(e.target.value) || 0);
					e.target.value = v;
					if (v > 0) cu.limits[slug] = v;
					else delete cu.limits[slug];
					const cnt = (cu.counts && cu.counts[slug]) || 0;
					$('.ce-cnt', card).textContent = `${cnt}/${v > 0 ? v : '∞'}`;
					W.Store.save();
					renderBannerView();
				});

				$('.ce-del', card).addEventListener('click', () => {
					const idx = list.indexOf(slug);
					if (idx >= 0) list.splice(idx, 1);
					W.Store.save();
					play('close');
					showSetupModal();
				});

				$('.ce-file', card).addEventListener('change', async (e) => {
					const file = e.target.files[0];
					if (!file) return;
					try {
						const dataUrl = await resizeImageFile(file);
						cu.images[slug] = dataUrl;
						W.Store.save();
						play();
						showSetupModal();
					} catch (err) {
						toast('Gagal memuat gambar', 'err');
					}
				});

				$('.ce-url', card).addEventListener('change', (e) => {
					const url = e.target.value.trim();
					if (url) cu.images[slug] = url;
					else delete cu.images[slug];
					W.Store.save();
					showSetupModal();
				});

				const resetBtn = $('.ce-reset-img', card);
				if (resetBtn) {
					resetBtn.addEventListener('click', () => {
						if (W.DEFAULT_CUSTOM_IMAGES[slug]) cu.images[slug] = W.DEFAULT_CUSTOM_IMAGES[slug];
						else delete cu.images[slug];
						W.Store.save();
						showSetupModal();
					});
				}
			});

			$$('[data-preset]', body).forEach((btn) => btn.addEventListener('click', () => {
				const maxVal = Math.max(1, parseInt($('#cu-max5', body).value) || 90);
				const v = Math.min(parseInt(btn.dataset.preset), Math.max(0, maxVal - 1));
				$('#cu-p5', body).value = v;
				play();
			}));

			$('#cu-reset-counts', body).addEventListener('click', () => {
				cu.counts = {};
				W.Store.save();
				play();
				toast(t('countsReset'));
				showSetupModal();
				renderBannerView();
			});

			$('#cu-start', body).addEventListener('click', () => {
				const newMax5 = Math.max(1, parseInt($('#cu-max5', body).value) || 90);
				const newHard5 = Math.max(1, Math.min(newMax5, parseInt($('#cu-hard5', body).value) || 74));
				const newP5 = Math.max(0, Math.min(newMax5, parseInt($('#cu-p5', body).value) || 0));

				W.setRate(bt, 'max5', newMax5);
				W.setRate(bt, 'hard5', newHard5);
				W.Pity.set(`pity5-${bt}`, newP5);
				W.Guaranteed.set(`${bt}-5star`, $('#cu-guar5', body).checked);

				cu.initialized = true;
				W.Store.save();
				play();
				closeModal();
				// Switch to character-event banner if custom pool is enabled
				if (cu.useCustomPool) {
					const charIdx = banners.findIndex((b) => b.type === 'character-event');
					if (charIdx >= 0) active = charIdx;
				}
				renderAll();
			});
		}, 'wide');
	};

	/* ----- Detail banner ----- */
	const gridOf = (names) => `<div class="grid">${names.map((n) => thumb(n)).join('')}</div>`;
	const showDetails = () => {
		const b = currentBanner();
		const type = b.type;
		const rateRows = [
			[t('baseRate5'), W.getRate(type, 'baseRate5') + '%'],
			[t('softPity'), W.getRate(type, 'hard5')],
			[t('hardPity'), W.getRate(type, 'max5')],
			[t('baseRate4'), W.getRate(type, 'baseRate4') + '%']
		];
		const cu = S().custom || {};
		if (type === 'character-event' && !(cu.useCustomPool && cu.alwaysFeatured5)) {
			rateRows.push([t('winRate'), W.getRate(type, 'winRate') + '%']);
		}
		let f5 = [], p5 = [], f4 = [], p4 = [], p3 = [];
		if (type === 'character-event') {
			if (cu.useCustomPool && cu.star5 && cu.star5.length) {
				f5 = cu.star5.slice();
			} else {
				f5 = [b.character];
			}
			p5 = cu.useCustomPool && cu.alwaysFeatured5 ? [] : W.get5StarItem({ banner: 'character-event', stdver: b.stdver, rateupItem: [b.character] }).map((x) => x.name);
			f4 = cu.useCustomPool && cu.star4 && cu.star4.length ? cu.star4.slice() : b.rateup || [];
			p4 = cu.useCustomPool && cu.alwaysFeatured4 ? [] : W.get4StarItem({ banner: 'character-event', rateupNamelist: b.rateup, version: patch, phase }).map((x) => x.name);
			p3 = cu.useCustomPool && cu.star3 && cu.star3.length ? cu.star3.slice() : W.DEFAULT_STAR3;
		} else {
			p3 = W.get3StarItem().map((x) => x.name);
		}
		const sec = (title, names) => (names.length ? `<h3>${title}</h3>${gridOf(names)}` : '');
		openModal(
			t(type),
			`<table class="kv">${rateRows.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('')}</table>` +
				sec(t('featured5'), f5) + sec(t('pool5'), p5) + sec(t('rateup4'), f4) + sec(t('pool4'), p4) + sec(t('pool3'), p3),
			null, 'wide'
		);
	};

	/* ----- Jalur Epitomized / Chronicled ----- */
	const showPath = () => {
		const b = currentBanner();
		if (b.type === 'weapon-event') {
			if (!b.fatepointsystem) return openModal(t('pathTitle'), `<p>${t('pathNotAvailable')}</p>`);
			const max = parseFloat(patch) >= 5 ? 1 : 2;
			const render = () => {
				const info = W.Fatepoint.info(patch, phase, 'weapon-event');
				openModal(t('pathTitle'), `
					<p class="hint">${t('pathHint')}</p>
					<div class="path-grid">${b.featured.map((f, i) => {
						const it = item(f.name);
						return `<button class="path-card r5 ${info.selected === i ? 'sel' : ''}" data-path="${i}">
							${imgTag(faceSrc(it), '', itemName(f.name))}<b>${itemName(f.name)}</b>
							${info.selected === i ? `<em>${t('fatePoint')}: ${info.point}/${max}</em>` : ''}</button>`;
					}).join('')}</div>
					<div class="row-end">${info.selected !== null ? `<button class="btn-ghost" data-path-cancel>${t('cancelPath')}</button>` : `<span class="hint">${t('pathNone')}</span>`}</div>`,
				(body) => {
					$$('[data-path]', body).forEach((el) => el.addEventListener('click', () => {
						const i = parseInt(el.dataset.path);
						const cur = W.Fatepoint.info(patch, phase, 'weapon-event');
						if (cur.selected === i) return;
						if (cur.selected !== null && cur.point > 0 && !confirm(t('changeTargetWarn'))) return;
						W.Fatepoint.set(patch, phase, 'weapon-event', { point: 0, selected: i, type: 'weapon' });
						W.Store.save(); play(); render(); renderFooter();
					}));
					const c = $('[data-path-cancel]', body);
					if (c) c.addEventListener('click', () => {
						W.Fatepoint.remove(patch, phase, 'weapon-event');
						W.Store.save(); play('close'); render(); renderFooter();
					});
				});
			};
			render();
			return;
		}
		// Chronicled
		const render = () => {
			const info = W.Fatepoint.info(patch, phase, 'chronicled');
			const cell = (name, type) => {
				const it = item(name);
				const sel = info.selected === name;
				return `<button class="path-card r5 ${sel ? 'sel' : ''}" data-ch="${name}" data-type="${type}">
					${imgTag(faceSrc(it), '', itemName(name))}<b>${itemName(name)}</b>${sel ? `<em>${t('fatePoint')}: ${info.point}/1</em>` : ''}</button>`;
			};
			openModal(t('chronTitle'), `
				<p class="hint">${t('chronHint')}</p>
				<h3>${t('character')}</h3><div class="path-grid">${b.characters['5star'].map((n) => cell(n, 'character')).join('')}</div>
				<h3>${t('weapon')}</h3><div class="path-grid">${b.weapons['5star'].map((n) => cell(n, 'weapon')).join('')}</div>
				<div class="row-end">${info.selected ? `<button class="btn-ghost" data-path-cancel>${t('cancelPath')}</button>` : `<span class="hint">${t('pathNone')}</span>`}</div>`,
			(body) => {
				$$('[data-ch]', body).forEach((el) => el.addEventListener('click', () => {
					const cur = W.Fatepoint.info(patch, phase, 'chronicled');
					if (cur.selected === el.dataset.ch) return;
					if (cur.selected && cur.point > 0 && !confirm(t('changeTargetWarn'))) return;
					W.Fatepoint.set(patch, phase, 'chronicled', { point: 0, selected: el.dataset.ch, type: el.dataset.type });
					W.Store.save(); play(); render(); renderFooter();
				}));
				const c = $('[data-path-cancel]', body);
				if (c) c.addEventListener('click', () => {
					W.Fatepoint.remove(patch, phase, 'chronicled');
					W.Store.save(); play('close'); render(); renderFooter();
				});
			}, 'wide');
		};
		render();
	};

	/* ----- Toko / Exchange ----- */
	const PRICE = { starglitter: 5, stardust: 125, primogem: 160 };
	const showShop = () => {
		play('shopopen');
		const b = S().balance;
		openModal(t('shop'), `
			<h3>${t('exchange')}</h3>
			<div class="form">
				<label>${t('exchangeFrom')}
					<select id="ex-src">${Object.keys(PRICE).map((k) => `<option value="${k}">${t(k)} (${fmt(b[k])}) — ${t('price')} ${PRICE[k]}</option>`).join('')}</select></label>
				<label>${t('exchangeTo')}
					<select id="ex-dst"><option value="intertwined">${t('intertwined')}</option><option value="acquaint">${t('acquaint')}</option></select></label>
				<label>${t('qty')}
					<input id="ex-qty" type="number" min="1" value="1"></label>
				<button class="btn-primary" id="ex-go">${t('doExchange')}</button>
			</div>
			<h3>${t('topup')}</h3>
			<p class="hint">${t('topupHint')} (${t('genesis')}: ${fmt(b.genesis)})</p>
			<div class="form">
				<label>${t('qty')}<input id="gn-qty" type="number" min="1" value="${b.genesis || 60}"></label>
				<button class="btn-primary" id="gn-go">${t('convert')}</button>
				<button class="btn-ghost" id="gn-add">${t('addGenesis')}</button>
			</div>`,
		(body) => {
			$('#ex-go', body).addEventListener('click', () => {
				const src = $('#ex-src', body).value, dst = $('#ex-dst', body).value;
				const qty = Math.max(1, parseInt($('#ex-qty', body).value) || 1);
				const cost = qty * PRICE[src];
				if (S().balance[src] < cost) return toast(t('notEnough'), 'err');
				S().balance[src] -= cost;
				S().balance[dst] += qty;
				W.Store.save(); play('exchange'); toast(t('exchanged'));
				renderBalances(); renderFooter(); showShop();
			});
			$('#gn-go', body).addEventListener('click', () => {
				const q = Math.min(S().balance.genesis, Math.max(1, parseInt($('#gn-qty', body).value) || 0));
				if (!q || S().balance.genesis < 1) return toast(t('notEnough'), 'err');
				S().balance.genesis -= q; S().balance.primogem += q;
				W.Store.save(); play('exchange'); renderBalances(); showShop();
			});
			$('#gn-add', body).addEventListener('click', () => {
				S().balance.genesis += 6480; W.Store.save(); play('exchange'); showShop();
			});
		});
	};

	/* ----- Riwayat ----- */
	const showHistory = (bannerType = 'character-event', pageNo = 1) => {
		play('history');
		const list = S().history.filter((h) => h.banner === bannerType).slice().reverse();
		const per = 10;
		const pages = Math.max(1, Math.ceil(list.length / per));
		pageNo = Math.min(pageNo, pages);
		const rows = list.slice((pageNo - 1) * per, pageNo * per);
		openModal(t('history'), `
			<div class="form"><span class="hint">${t('total')}: <b>${list.length}</b></span></div>
			${rows.length ? `<table class="tbl"><thead><tr><th>${t('item')}</th><th>${t('type')}</th><th>${t('time')}</th></tr></thead><tbody>
				${rows.map((r) => `<tr class="r${r.rarity}"><td>${stars(r.rarity)} ${itemName(r.name)}${r.status === 'lose' ? ' <em class="lose">✗</em>' : r.status === 'captured' ? ' <em class="cap">✦</em>' : ''}</td>
				<td>${t(r.type)}</td><td>${r.time}</td></tr>`).join('')}</tbody></table>`
				: `<p class="hint">${t('noHistory')}</p>`}
			<div class="pager"><button class="btn-ghost" id="h-prev" ${pageNo <= 1 ? 'disabled' : ''}>‹</button>
				<span>${t('page')} ${pageNo} / ${pages}</span>
				<button class="btn-ghost" id="h-next" ${pageNo >= pages ? 'disabled' : ''}>›</button></div>
			<div class="row-end"><button class="btn-danger" id="h-reset">${t('resetHistory')}</button></div>`,
		(body) => {
			$('#h-prev', body).addEventListener('click', () => showHistory(bannerType, pageNo - 1));
			$('#h-next', body).addEventListener('click', () => showHistory(bannerType, pageNo + 1));
			$('#h-reset', body).addEventListener('click', () => {
				if (!confirm(t('confirmReset'))) return;
				S().history = []; W.Store.save(); showHistory(bannerType, 1);
			});
		}, 'wide');
	};

	/* ----- Inventaris ----- */
	const showInventory = (filter = 'all') => {
		play('inventory');
		const owned = Object.entries(S().owned).map(([name, o]) => ({ ...item(name), qty: o.wish + o.manual }));
		const list = owned
			.filter((o) => filter === 'all' || o.type === filter)
			.sort((a, b) => b.rarity - a.rarity || b.qty - a.qty || a.name.localeCompare(b.name));
		openModal(t('inventory'), `
			<div class="seg">${['all', 'character', 'weapon'].map((f) => `<button class="${f === filter ? 'on' : ''}" data-f="${f}">${t(f)}</button>`).join('')}</div>
			${list.length ? `<div class="inv-grid">${list.map((o) => `
				<div class="inv r${o.rarity}" title="${itemName(o.name)}">
					${imgTag(cardSrc(o), '', itemName(o.name), faceSrc(o))}
					<b>${itemName(o.name)}</b>
					<em>${o.type === 'character' ? 'C' + Math.min(o.qty - 1, 6) : 'R' + Math.min(o.qty, 5)} · ×${o.qty}</em>
				</div>`).join('')}</div>` : `<p class="hint">${t('emptyInv')}</p>`}`,
		(body) => $$('[data-f]', body).forEach((b) => b.addEventListener('click', () => showInventory(b.dataset.f))), 'wide');
	};

	/* ----- Pengaturan ----- */
	const RATE_KEYS = ['baseRate5', 'hard5', 'max5', 'baseRate4', 'hard4', 'max4', 'winRate', 'charRate', 'selectedRate'];
	const showSettings = () => {
		const c = S().config;
		const phases = (W.D.events[patch] || []).map((p) => p.phase);
		openModal(t('settings'), `
			<h3>${t('version')}</h3>
			<div class="form">
				<label>${t('version')}<select id="s-patch">${W.allPatches().slice().reverse().map((p) => `<option value="${p}" ${p === patch ? 'selected' : ''}>${p}</option>`).join('')}</select></label>
				<label>${t('phase')}<select id="s-phase">${phases.map((p) => `<option value="${p}" ${p === phase ? 'selected' : ''}>${p}</option>`).join('')}</select></label>
				<label>${t('language')}<select id="s-lang"><option value="id" ${c.lang === 'id' ? 'selected' : ''}>Bahasa Indonesia</option><option value="en" ${c.lang === 'en' ? 'selected' : ''}>English</option></select></label>
			</div>
			<h3>${t('sound')}</h3>
			<div class="form">
				<label class="chk"><input type="checkbox" id="s-muted" ${c.muted ? 'checked' : ''}> ${t('muted')}</label>
				<label class="chk"><input type="checkbox" id="s-skip" ${c.autoskip ? 'checked' : ''}> ${t('autoskip')}</label>
				<label class="chk"><input type="checkbox" id="s-unl" ${c.unlimited ? 'checked' : ''}> ${t('unlimitedLbl')}</label>
			</div>
			<h3>${t('rates')}</h3>
			<div class="form"><label>${t('banner')}<select id="r-banner">${['character-event', 'weapon-event', 'chronicled', 'standard'].map((x) => `<option value="${x}">${t(x)}</option>`).join('')}</select></label></div>
			<div id="r-fields" class="form rates"></div>
			<div class="form"><button class="btn-primary" id="r-save">${t('saveRates')}</button><button class="btn-ghost" id="r-reset">${t('resetRatesBtn')}</button></div>
			<h3>${t('backup')}</h3>
			<div class="form">
				<button class="btn-ghost" id="b-export">${t('exportBtn')}</button>
				<button class="btn-ghost" id="b-import">${t('importBtn')}</button>
				<input type="file" id="b-file" accept=".json,application/json" hidden>
				<button class="btn-ghost" id="b-fates">${t('resetFates')}</button>
				<button class="btn-danger" id="b-reset">${t('resetAll')}</button>
			</div>
			<p class="hint small">${t('disclaimer')}</p>`,
		(body) => {
			const rerenderAfter = () => { loadBanners(); renderAll(); };
			$('#s-patch', body).addEventListener('change', (e) => {
				patch = e.target.value;
				const ph = (W.D.events[patch] || []).map((p) => p.phase);
				if (!ph.includes(phase)) phase = ph[0];
				c.version = patch; c.phase = phase; W.Store.save(); active = 0; rerenderAfter(); showSettings();
			});
			$('#s-phase', body).addEventListener('change', (e) => {
				phase = parseInt(e.target.value); c.phase = phase; W.Store.save(); active = 0; rerenderAfter();
			});
			$('#s-lang', body).addEventListener('change', (e) => {
				c.lang = e.target.value; window.I18N.lang = c.lang; W.Store.save(); window.I18N.apply(); renderAll(); showSettings();
			});
			$('#s-muted', body).addEventListener('change', (e) => { c.muted = e.target.checked; W.Store.save(); });
			$('#s-skip', body).addEventListener('change', (e) => { c.autoskip = e.target.checked; W.Store.save(); });
			$('#s-unl', body).addEventListener('change', (e) => { c.unlimited = e.target.checked; W.Store.save(); renderBalances(); renderFooter(); });

			const fields = () => {
				const bt = $('#r-banner', body).value;
				const init = W.SETUP.probabilityRates[bt];
				$('#r-fields', body).innerHTML = RATE_KEYS.filter((k) => init[k] !== undefined).map((k) =>
					`<label>${t('rate_' + k)}<input type="number" step="any" data-k="${k}" value="${W.getRate(bt, k)}"></label>`).join('');
			};
			$('#r-banner', body).addEventListener('change', fields); fields();
			$('#r-save', body).addEventListener('click', () => {
				const bt = $('#r-banner', body).value;
				$$('#r-fields input', body).forEach((i) => W.setRate(bt, i.dataset.k, i.value));
				W.Store.save(); toast(t('ratesSaved')); renderFooter();
			});
			$('#r-reset', body).addEventListener('click', () => {
				W.resetRates($('#r-banner', body).value); W.Store.save(); fields(); renderFooter();
			});

			$('#b-export', body).addEventListener('click', () => {
				const blob = new Blob([W.Store.exportJSON()], { type: 'application/json' });
				const a = document.createElement('a');
				a.href = URL.createObjectURL(blob); a.download = 'wish-simulator-backup.json'; a.click();
				setTimeout(() => URL.revokeObjectURL(a.href), 1000);
			});
			$('#b-import', body).addEventListener('click', () => $('#b-file', body).click());
			$('#b-file', body).addEventListener('change', (e) => {
				const f = e.target.files[0]; if (!f) return;
				const r = new FileReader();
				r.onload = () => {
					try {
						W.Store.importJSON(r.result);
						const cf = S().config; window.I18N.lang = cf.lang; patch = cf.version; phase = cf.phase;
						loadBanners(); window.I18N.apply(); renderAll(); toast(t('imported')); closeModal();
					} catch (err) { toast(t('importFail'), 'err'); }
				};
				r.readAsText(f);
			});
			$('#b-fates', body).addEventListener('click', () => {
				const base = W.SETUP.initialAmount;
				Object.assign(S().balance, { primogem: base.primogem, intertwined: base.fates, acquaint: base.fates });
				W.Store.save(); renderBalances();
			});
			$('#b-reset', body).addEventListener('click', () => {
				if (!confirm(t('confirmReset'))) return;
				W.Store.reset(); const cf = S().config;
				patch = cf.version; phase = cf.phase; window.I18N.lang = cf.lang;
				loadBanners(); seedCustomDefaults(); window.I18N.apply(); renderAll(); toast(t('dataReset')); showSetupModal();
			});
		}, 'wide');
	};

	/* ---------------- Wish: roll + animasi ---------------- */
	const layer = $('#wish-layer');
	const video = $('#wish-video');
	const reveal = $('#wish-reveal');
	const listEl = $('#wish-list');
	const skipBtn = $('#wish-skip');
	let current = null; // { results, queue, idx }

	const hideLayer = () => {
		layer.classList.add('hidden');
		video.pause(); video.removeAttribute('src'); video.load();
		reveal.classList.add('hidden'); listEl.classList.add('hidden'); skipBtn.classList.add('hidden');
		['reveal-3star', 'reveal-4star', 'reveal-5star', 'result-list'].forEach(stopSfx);
		stopBacksound();
		busy = false;
	};

	const videoFor = (results) => {
		const single = results.length === 1;
		const max = Math.max(...results.map((r) => r.rarity));
		if (results.some((r) => r.captured)) return 'capturing-radiance';
		if (max === 3) return '3star-single';
		return `${max}star-${single ? 'single' : 'multi'}`;
	};

	const statusText = (r) => {
		if (r.captured || r.status === 'captured') return t('captured');
		if (r.status === 'win' || r.status === 'guaranteed') return t('win');
		if (r.status === 'selected') return t('selected');
		if (r.status === 'lose') return t('lose');
		return '';
	};

	const showReveal = () => {
		const { queue, idx } = current;
		if (idx >= queue.length) return showList();
		const r = queue[idx];
		const it = item(r.name);
		const elem = r.vision || it.vision;
		const bgUrl = r.rarity === 5
			? `${IMG}utility/bg-catalyst.webp`
			: (r.type === 'character' && elem ? `${IMG}background/element-${elem}-bg.webp` : `${IMG}utility/bg-${r.weaponType || it.weaponType}.webp`);
		const bonus = r.bonusQty
			? `<div class="bonus"><img src="${IMG}utility/${r.bonusType === 'stardust' ? 'masterless-stardust' : 'masterless-starglitter'}.webp" alt=""> ×${r.bonusQty}</div>` : '';
		const status = statusText(r);
		reveal.className = `r${r.rarity}`;
		reveal.innerHTML = `
			<div class="rv-bg" style="background-image:url('${IMG}background/splash-background.webp')"></div>
			<div class="rv-elem" style="background-image:url('${bgUrl}')"></div>
			<div class="rv-card">
				${imgTag(splashSrc(it), 'rv-art ' + it.type, itemName(r.name), faceSrc(it))}
			</div>
			<div class="rv-info">
				<div class="rv-stars">${stars(r.rarity)}</div>
				<div class="rv-name">${itemName(r.name)}</div>
				<div class="rv-meta">${r.type === 'character' ? (elem ? elem.toUpperCase() : '') : (it.weaponType || '').toUpperCase()}
					${r.isNew && r.type === 'character' ? `<span class="tag">${t('new')}</span>` : ''}
					${r.stelaFortuna ? `<span class="tag fortuna">${t('stellaFortuna')}</span>` : ''}</div>
				${status ? `<div class="rv-status">${status}</div>` : ''}
				${bonus}
				<div class="rv-hint">${t('tapContinue')}</div>
			</div>`;
		reveal.classList.remove('hidden');
		// restart animasi
		reveal.firstElementChild.style.animation = 'none'; void reveal.offsetWidth; reveal.firstElementChild.style.animation = '';
		stopSfx('reveal-3star'); stopSfx('reveal-4star'); stopSfx('reveal-5star');
		play(`reveal-${r.rarity}star`);
	};

	const startReveal = () => {
		video.pause();
		video.classList.add('hidden');
		const { results } = current;
		current.queue = results.length === 1 ? results : results.filter((r) => r.rarity >= 4);
		current.idx = 0;
		skipBtn.textContent = t('skip');
		skipBtn.classList.remove('hidden');
		showReveal();
	};

	const showList = () => {
		video.classList.add('hidden');
		reveal.classList.add('hidden');
		skipBtn.classList.add('hidden');
		const { results } = current;
		const sorted = results.slice();
		listEl.innerHTML = `
			<div class="wl-bg"></div>
			<div class="wl-grid n${sorted.length}">
				${sorted.map((r, i) => {
					const it = item(r.name);
					return `<div class="wl-card r${r.rarity}" style="animation-delay:${i * 90}ms">
						${imgTag(cardSrc(it), 'wl-art ' + it.type, itemName(r.name), faceSrc(it))}
						<div class="wl-stars">${stars(r.rarity)}</div>
						<div class="wl-name">${itemName(r.name)}</div>
						${r.isNew && r.type === 'character' ? `<span class="tag">${t('new')}</span>` : ''}
					</div>`;
				}).join('')}
			</div>
			<button class="btn-primary wl-close" id="wl-close">${t('close')}</button>`;
		listEl.classList.remove('hidden');
		play('result-list');
		$('#wl-close').addEventListener('click', closeResult);
	};

	const closeResult = () => {
		play('close');
		hideLayer();
		current = null;
		renderAll();
	};

	const playWish = (results) => {
		current = { results };
		layer.classList.remove('hidden');
		listEl.classList.add('hidden'); reveal.classList.add('hidden');
		startBacksound();
		if (S().config.autoskip) return showList();
		const name = videoFor(results);
		video.classList.remove('hidden');
		video.muted = !!S().config.muted;
		video.src = `assets/videos/${name}.mp4`;
		skipBtn.textContent = t('skip');
		skipBtn.classList.remove('hidden');
		video.onended = startReveal;
		video.onerror = startReveal;
		video.play().catch(startReveal);
	};

	const doRoll = (count) => {
		if (busy) return;
		const b = currentBanner();
		if (!b.type || count < 1) return;
		const cu = S().custom || {};
		if (b.type === 'character-event' && cu.useCustomPool) {
			const avail5 = !cu.alwaysFeatured5 || !cu.star5 || cu.star5.length === 0 || W.availableCustom(cu.star5).length > 0;
			const avail4 = !cu.alwaysFeatured4 || !cu.star4 || cu.star4.length === 0 || W.availableCustom(cu.star4).length > 0;
			const pool3 = cu.star3 && cu.star3.length > 0 ? cu.star3 : W.DEFAULT_STAR3;
			const avail3 = W.availableCustom(pool3).length > 0;
			if (!avail5 && !avail4 && !avail3) {
				toast(t('allLimitReached'), 'err');
				return;
			}
		}
		busy = true;
		play('roll');
		const ctx = W.makeContext(patch, phase, banners, active);
		const results = [];
		for (let i = 0; i < count; i++) results.push(W.roll(b.type, ctx));
		W.Store.save();
		playWish(results);
	};

	/* ---------------- Event global ---------------- */
	document.addEventListener('click', (e) => {
		const el = e.target.closest('[data-action],[data-open]');
		if (el && !layer.contains(el)) {
			if (el.dataset.open) {
				play();
				const fn = { setup: showSetupModal, shop: showShop, inventory: () => showInventory(), history: () => showHistory(currentBanner().type === 'beginner' ? 'beginner' : currentBanner().type), settings: showSettings }[el.dataset.open];
				if (fn) fn();
				return;
			}
			switch (el.dataset.action) {
				case 'tab': active = parseInt(el.dataset.i); play('changebanner'); renderAll(); break;
				case 'roll': doRoll(parseInt(el.dataset.n)); break;
				case 'details': play(); showDetails(); break;
				case 'path': play(); showPath(); break;
			}
		}
	});
	$('#modal-close').addEventListener('click', () => { play('close'); closeModal(); });
	$('#modal-root').addEventListener('mousedown', (e) => { if (e.target.id === 'modal-root') closeModal(); });

	// klik pada layer wish: lanjut ke item berikutnya
	reveal.addEventListener('click', () => { if (!current) return; current.idx += 1; showReveal(); });
	skipBtn.addEventListener('click', (e) => {
		e.stopPropagation();
		if (!current) return;
		play();
		if (!reveal.classList.contains('hidden') || video.classList.contains('hidden')) return showList();
		startReveal();
	});
	video.addEventListener('click', () => skipBtn.classList.remove('hidden'));

	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape') {
			if (!$('#modal-root').classList.contains('hidden')) return closeModal();
			if (current && !listEl.classList.contains('hidden')) return closeResult();
			if (current) return showList();
		}
		if ((e.key === 'Enter' || e.key === ' ') && current && !reveal.classList.contains('hidden')) {
			e.preventDefault(); current.idx += 1; showReveal();
		}
	});

	/* ---------------- Init ---------------- */
	const init = () => {
		W.Store.load();
		const c = S().config;
		window.I18N.lang = c.lang;
		patch = W.D.events[c.version] ? c.version : W.SETUP.version;
		const ph = (W.D.events[patch] || []).map((p) => p.phase);
		phase = ph.includes(c.phase) ? c.phase : ph[0];
		loadBanners();
		seedCustomDefaults();
		window.I18N.apply();
		renderAll();
		if (!S().custom.initialized) {
			showSetupModal();
		}
	};
	init();
})();
