// 3セットを並べた無限カルーセル。ルームが作成されるまで空の状態にする。
(() => {
    const carousel = document.querySelector('.featured');
    const track = document.querySelector('.featured__track');
    if (!carousel || !track) return;

    const rooms = [];
    const colors = ['#f7c9dc', '#c9eaff', '#fff0b8', '#c9f2cf'];
    let cards = [];
    let scrollTimer;
    let isRepositioning = false;

    const buildCard = (room, index, setName) => {
        const card = document.createElement('article');
        card.className = 'featured-card';
        card.style.backgroundColor = colors[index % colors.length];
        card.dataset.loopSet = setName;
        card.dataset.cardIndex = index;
        if (setName !== 'middle') card.setAttribute('aria-hidden', 'true');
        const label = document.createElement('span');
        label.className = 'featured-card__label';
        label.textContent = room.name;
        card.append(label);
        return card;
    };

    const getNearestCard = () => {
        const center = carousel.getBoundingClientRect().left + carousel.clientWidth / 2;
        return cards.reduce((nearest, card) => {
            const rect = card.getBoundingClientRect();
            const distance = Math.abs(rect.left + rect.width / 2 - center);
            return distance < nearest.distance ? { card, distance } : nearest;
        }, { card: cards[0], distance: Infinity }).card;
    };
    const updateActive = () => {
        if (!cards.length) return;
        const nearest = getNearestCard();
        cards.forEach(card => card.classList.toggle('is-active', card === nearest));
    };
    const withoutMotion = callback => {
        cards.forEach(card => card.classList.add('no-transition'));
        callback();
        void track.offsetWidth;
        requestAnimationFrame(() => cards.forEach(card => card.classList.remove('no-transition')));
    };
    const getCycleWidth = () => {
        const first = track.querySelector('[data-loop-set="before"]');
        const middleFirst = track.querySelector('[data-loop-set="middle"]');
        return first && middleFirst ? middleFirst.offsetLeft - first.offsetLeft : 0;
    };
    const recenter = () => {
        if (isRepositioning || rooms.length < 2) return;
        const cycle = getCycleWidth();
        if (!cycle) return;
        const left = carousel.scrollLeft;
        if (left < cycle * .5 || left > cycle * 1.5) {
            isRepositioning = true;
            withoutMotion(() => {
                carousel.scrollLeft = left < cycle * .5 ? left + cycle : left - cycle;
                updateActive();
            });
            requestAnimationFrame(() => { isRepositioning = false; });
        } else updateActive();
    };
    const render = () => {
        const sets = ['before', 'middle', 'after'];
        track.replaceChildren(...sets.flatMap(set => rooms.map((room, index) => buildCard(room, index, set))));
        cards = [...track.querySelectorAll('.featured-card')];
        carousel.hidden = rooms.length === 0;
        if (!rooms.length) return;
        const middleFirst = track.querySelector('[data-loop-set="middle"]');
        withoutMotion(() => {
            carousel.scrollLeft = middleFirst.offsetLeft + middleFirst.offsetWidth / 2 - carousel.clientWidth / 2;
            updateActive();
        });
    };
    window.addFeaturedRoom = room => { rooms.push(room); render(); };

    carousel.addEventListener('scroll', () => {
        if (!isRepositioning) updateActive();
        clearTimeout(scrollTimer);
        scrollTimer = setTimeout(recenter, 140);
    }, { passive: true });
    carousel.addEventListener('scrollend', recenter);
    window.addEventListener('resize', () => {
        if (!cards.length) return;
        const nearest = getNearestCard();
        carousel.scrollLeft = nearest.offsetLeft + nearest.offsetWidth / 2 - carousel.clientWidth / 2;
        recenter();
        updateActive();
    });
})();
// ルーム作成・PINコード参加（このデモでは同じブラウザ内に保存）
(() => {
    const initializeRoomControls = () => {
    const addButton = document.querySelector('.bottom-nav__button--add');
    const addMenu = document.querySelector('#add-menu');
    const backdrop = document.querySelector('#modal-backdrop');
    const modalTitle = document.querySelector('#room-modal-title');
    const confirmButton = document.querySelector('#room-modal-confirm');
    const form = document.querySelector('#room-form');
    const input = document.querySelector('#room-input');
    const inputLabel = document.querySelector('#room-input-label');
    const error = document.querySelector('#room-error');
    const list = document.querySelector('.group-list');
    const track = document.querySelector('.featured__track');
    const storageKey = 'doodo-rooms-v1';
    let modalMode = 'create';

    const readRooms = () => {
        try { return JSON.parse(localStorage.getItem(storageKey) || '[]'); }
        catch { return []; }
    };
    const saveRooms = rooms => localStorage.setItem(storageKey, JSON.stringify(rooms));
    const makePin = rooms => {
        let pin;
        do { pin = String(Math.floor(100000 + Math.random() * 900000)); }
        while (rooms.some(room => room.pin === pin));
        return pin;
    };
    const closeMenu = () => { addMenu.hidden = true; addButton.setAttribute('aria-expanded', 'false'); };
    const closeModal = () => { backdrop.hidden = true; error.textContent = ''; input.value = ''; };
    const openModal = mode => {
        modalMode = mode;
        closeMenu();
        modalTitle.textContent = mode === 'create' ? '新しいルーム' : 'コードで参加';
        inputLabel.textContent = mode === 'create' ? 'ルーム名' : 'PINコード';
        input.placeholder = mode === 'create' ? 'ルーム名(15文字以内)' : 'PINコード';
        input.maxLength = mode === 'create' ? 15 : 6;
        input.inputMode = mode === 'create' ? 'text' : 'numeric';
        input.value = '';
        confirmButton.textContent = mode === 'create' ? '✓' : '➜';
        confirmButton.setAttribute('aria-label', mode === 'create' ? 'ルームを作成' : 'コードで参加');
        backdrop.hidden = false;
        requestAnimationFrame(() => input.focus());
    };
    const addRoomToView = (room, isNew = false) => {
        const item = document.createElement('li');
        item.className = 'group-list__item';
        const link = document.createElement('a');
        link.className = 'group-link';
        // 選択したルーム名をURLとLocalStorageの両方でgroup.htmlへ渡す
        link.href = `group.html?room=${encodeURIComponent(room.name)}&pin=${encodeURIComponent(room.pin)}`;
        link.dataset.pin = room.pin;
        link.addEventListener('click', () => {
            localStorage.setItem('doodo-selected-room-v1', JSON.stringify({
                name: room.name,
                pin: room.pin
            }));
        });
        const icon = document.createElement('span');
        icon.className = 'group-link__icon';
        icon.setAttribute('aria-hidden', 'true');
        const name = document.createElement('span');
        name.className = 'group-link__name';
        name.textContent = room.name;
        link.append(icon, name);
        item.append(link);
        if (list) {
            list.append(item);
            if (isNew) list.scrollTo({ top: list.scrollHeight, behavior: 'smooth' });
        }

        window.addFeaturedRoom?.(room);
    };

    // 仮置きしていた「グループ名」は初期ルームとして扱わず、作成済みルームだけを表示する。
    let rooms = readRooms().filter(room => !room.seeded && room.name !== 'グループ名');
    saveRooms(rooms);
    rooms.forEach(room => addRoomToView(room));

    if (!addButton || !addMenu || !backdrop || !modalTitle || !confirmButton || !form || !input || !inputLabel || !error) return;

    addButton.addEventListener('click', () => {
        const willOpen = addMenu.hidden;
        addMenu.hidden = !willOpen;
        addButton.setAttribute('aria-expanded', String(willOpen));
    });
    document.querySelectorAll('[data-open-modal]').forEach(button => {
        button.addEventListener('click', () => openModal(button.dataset.openModal));
    });
    document.addEventListener('click', event => {
        if (!addMenu.hidden && !addMenu.contains(event.target) && !addButton.contains(event.target)) closeMenu();
    });
    backdrop.addEventListener('click', event => { if (event.target === backdrop) closeModal(); });
    document.addEventListener('keydown', event => { if (event.key === 'Escape') { closeModal(); closeMenu(); } });

    const submit = () => {
        const value = input.value.trim();
        error.textContent = '';
        if (modalMode === 'create') {
            if (!value) { error.textContent = 'ルーム名を入力してね'; input.focus(); return; }
            if (rooms.some(room => room.name === value)) { error.textContent = '同じ名前のルームがあるよ'; input.focus(); return; }
            const room = { name: value, pin: makePin(rooms), seeded: false };
            rooms.push(room);
            saveRooms(rooms);
            addRoomToView(room, true);
            closeModal();
        } else {
            // PINコード参加は画面遷移のみ。参加処理は今後実装する。
            closeModal();
        }
    };
    confirmButton.addEventListener('click', submit);
    form.addEventListener('submit', event => { event.preventDefault(); submit(); });
    input.addEventListener('input', () => { if (modalMode === 'join') input.value = input.value.replace(/\D/g, '').slice(0, 6); });
    };

    // 共通フッターの読み込み完了後に、追加ボタンのイベントを登録する。
    if (document.querySelector('.bottom-nav__button--add')) {
        initializeRoomControls();
    } else {
        document.addEventListener('footer:loaded', initializeRoomControls, { once: true });
    }
})();
