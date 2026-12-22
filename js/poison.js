// // 3セットを並べた無限カルーセル。ルームが作成されるまで空の状態にする。
// (() => {
//     const carousel = document.querySelector('.featured');
//     const track = document.querySelector('.featured__track');
//     if (!carousel || !track) return;

//     const rooms = [];
//     const colors = ['#f7c9dc', '#c9eaff', '#fff0b8', '#c9f2cf'];
//     let cards = [];
//     let scrollTimer;
//     let isRepositioning = false;

//     const buildCard = (room, index, setName) => {
//         const card = document.createElement('article');
//         card.className = 'featured-card';
//         card.style.backgroundColor = colors[index % colors.length];
//         card.dataset.loopSet = setName;
//         card.dataset.cardIndex = index;
//         if (setName !== 'middle') card.setAttribute('aria-hidden', 'true');
//         const label = document.createElement('span');
//         label.className = 'featured-card__label';
//         label.textContent = room.name;
//         card.append(label);
//         return card;
//     };

//     const getNearestCard = () => {
//         const center = carousel.getBoundingClientRect().left + carousel.clientWidth / 2;
//         return cards.reduce((nearest, card) => {
//             const rect = card.getBoundingClientRect();
//             const distance = Math.abs(rect.left + rect.width / 2 - center);
//             return distance < nearest.distance ? { card, distance } : nearest;
//         }, { card: cards[0], distance: Infinity }).card;
//     };
//     const updateActive = () => {
//         if (!cards.length) return;
//         const nearest = getNearestCard();
//         cards.forEach(card => card.classList.toggle('is-active', card === nearest));
//     };
//     const withoutMotion = callback => {
//         cards.forEach(card => card.classList.add('no-transition'));
//         callback();
//         void track.offsetWidth;
//         requestAnimationFrame(() => cards.forEach(card => card.classList.remove('no-transition')));
//     };
//     const getCycleWidth = () => {
//         const first = track.querySelector('[data-loop-set="before"]');
//         const middleFirst = track.querySelector('[data-loop-set="middle"]');
//         return first && middleFirst ? middleFirst.offsetLeft - first.offsetLeft : 0;
//     };
//     const recenter = () => {
//         if (isRepositioning || rooms.length < 2) return;
//         const cycle = getCycleWidth();
//         if (!cycle) return;
//         const left = carousel.scrollLeft;
//         if (left < cycle * .5 || left > cycle * 1.5) {
//             isRepositioning = true;
//             withoutMotion(() => {
//                 carousel.scrollLeft = left < cycle * .5 ? left + cycle : left - cycle;
//                 updateActive();
//             });
//             requestAnimationFrame(() => { isRepositioning = false; });
//         } else updateActive();
//     };
//     const render = () => {
//         const sets = ['before', 'middle', 'after'];
//         track.replaceChildren(...sets.flatMap(set => rooms.map((room, index) => buildCard(room, index, set))));
//         cards = [...track.querySelectorAll('.featured-card')];
//         carousel.hidden = rooms.length === 0;
//         if (!rooms.length) return;
//         const middleFirst = track.querySelector('[data-loop-set="middle"]');
//         withoutMotion(() => {
//             carousel.scrollLeft = middleFirst.offsetLeft + middleFirst.offsetWidth / 2 - carousel.clientWidth / 2;
//             updateActive();
//         });
//     };
//     window.addFeaturedRoom = room => { rooms.push(room); render(); };

//     carousel.addEventListener('scroll', () => {
//         if (!isRepositioning) updateActive();
//         clearTimeout(scrollTimer);
//         scrollTimer = setTimeout(recenter, 140);
//     }, { passive: true });
//     carousel.addEventListener('scrollend', recenter);
//     window.addEventListener('resize', () => {
//         if (!cards.length) return;
//         const nearest = getNearestCard();
//         carousel.scrollLeft = nearest.offsetLeft + nearest.offsetWidth / 2 - carousel.clientWidth / 2;
//         recenter();
//         updateActive();
//     });
// })();

// トップ：送った絵を新しい順に表示（ループなし）
(() => {
    const carousel = document.querySelector('.featured');
    const track = document.querySelector('.featured__track');
    if (!carousel || !track) return;

    let messages = [];
    try {
        messages = JSON.parse(localStorage.getItem('doodo-messages-v1') || '[]');
    } catch (error) {
        console.error('画像を読み込めませんでした。', error);
    }

    // // 同じ絵を複数のグループに送った場合は、1枚にまとめる
    // const images = [...new Set(messages.map(m => m.image).filter(Boolean).reverse())];
    // if (!images.length) {
    //     carousel.style.display = 'none';
    //     return;
    // }

    // const colors = ['#f7c9dc', '#c9eaff', '#fff0b8', '#c9f2cf'];
    // const cards = images.map((src, index) => {
    //     const card = document.createElement('article');
    //     card.className = 'featured-card';
    //     card.style.backgroundColor = colors[index % colors.length];

    //     const image = document.createElement('img');
    //     image.src = src;
    //     image.alt = '送ったイラスト';
    //     image.style.width = '100%';
    //     image.style.height = '100%';
    //     image.style.objectFit = 'contain';

    //     card.append(image);
    //     return card;
    // });
    // track.replaceChildren(...cards);

    let rooms = [];
    try {
        rooms = JSON.parse(localStorage.getItem('doodo-rooms-v1') || '[]');
    } catch (error) {
        console.error('ルームを読み込めませんでした。', error);
    }

    // 絵ごとに、送り先のグループ名をまとめる（新しい順）
    const images = new Map();
    [...messages].reverse().forEach(message => {
        if (!message.image) return;
        if (!images.has(message.image)) images.set(message.image, new Set());
        const room = rooms.find(r => String(r.code || r.pin) === String(message.pin));
        if (room) images.get(message.image).add(room.name);
    });
    if (!images.size) {
        carousel.style.display = 'none';
        return;
    }

    const colors = ['#f7c9dc', '#c9eaff', '#fff0b8', '#c9f2cf'];
    const cards = [...images].map(([src, names], index) => {
        const card = document.createElement('article');
        card.className = 'featured-card';
        card.style.backgroundColor = colors[index % colors.length];
        card.style.position = 'relative';

        const image = document.createElement('img');
        image.src = src;
        image.alt = '送ったイラスト';
        image.style.width = '100%';
        image.style.height = '100%';
        image.style.objectFit = 'contain';
        card.append(image);

        // 右上のグループ名タグ
        if (names.size) {
            const tag = document.createElement('span');
            tag.className = 'featured-card__label';
            tag.textContent = [...names].join('・');
            card.append(tag);
        }
        return card;
    });
    track.replaceChildren(...cards);

    const updateActive = () => {
        const box = carousel.getBoundingClientRect();
        const center = box.left + box.width / 2;
        const distance = card => {
            const rect = card.getBoundingClientRect();
            return Math.abs(rect.left + rect.width / 2 - center);
        };
        const nearest = cards.reduce((a, b) => distance(b) < distance(a) ? b : a);
        cards.forEach(card => card.classList.toggle('is-active', card === nearest));
    };

    const layout = () => {
        const space = Math.max(0, (carousel.clientWidth - cards[0].offsetWidth) / 2);
        track.style.width = 'max-content';
        track.style.paddingInline = `${space}px`;
        updateActive();
    };

    carousel.addEventListener('scroll', updateActive, { passive: true });
    window.addEventListener('resize', layout);
    layout();
})();

// ルーム作成・コード参加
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
        const storageKey = 'doodo-rooms-v1';
        let modalMode = 'create';

        const readRooms = () => {
            try { return JSON.parse(localStorage.getItem(storageKey) || '[]'); }
            catch { return []; }
        };
        const saveRooms = rooms => localStorage.setItem(storageKey, JSON.stringify(rooms));
        const randomHex = byteLength => {
            const bytes = new Uint8Array(byteLength);
            crypto.getRandomValues(bytes);
            return [...bytes].map(byte => byte.toString(16).padStart(2, '0')).join('').toUpperCase();
        };
        // ルーム名をコードに含め、さらに96bitの乱数を付けてブラウザをまたいでも衝突しにくくする。
        const makeRoomCode = name => {
            const encodedName = btoa(unescape(encodeURIComponent(name)))
                .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
            return `DD-${encodedName}-${randomHex(12)}`;
        };
        const decodeRoomCode = code => {
            const match = /^DD-([A-Za-z0-9_-]+)-([A-F0-9]{24})$/i.exec(code.trim());
            if (!match) return null;
            try {
                const base64 = match[1].replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - match[1].length % 4) % 4);
                const name = decodeURIComponent(escape(atob(base64)));
                return name.trim() ? { name, code: `DD-${match[1]}-${match[2].toUpperCase()}` } : null;
            } catch { return null; }
        };
        const closeMenu = () => {
            if (addMenu) addMenu.hidden = true;
            addButton?.setAttribute('aria-expanded', 'false');
        };
        const closeModal = () => {
            backdrop.hidden = true;
            error.textContent = '';
            input.value = '';
        };
        const openModal = mode => {
            modalMode = mode;
            closeMenu();
            modalTitle.textContent = mode === 'create' ? '新しいルーム' : 'コードで参加';
            inputLabel.textContent = mode === 'create' ? 'ルーム名' : 'ルームコード';
            input.placeholder = mode === 'create' ? 'ルーム名(15文字以内)' : 'DD-から始まるコード';
            input.maxLength = mode === 'create' ? 15 : 160;
            input.inputMode = 'text';
            input.value = '';
            confirmButton.textContent = mode === 'create' ? '✓' : '➜';
            confirmButton.setAttribute('aria-label', mode === 'create' ? 'ルームを作成' : 'コードで参加');
            backdrop.hidden = false;
            requestAnimationFrame(() => input.focus());
        };
        const addRoomToView = (room, isNew = false) => {
            if (list) {
                const item = document.createElement('li');
                item.className = 'group-list__item';

                if (room.solo) item.style.marginBottom = '32px';

                const link = document.createElement('a');
                link.className = 'group-link';
                link.href = `group.html?room=${encodeURIComponent(room.name)}&code=${encodeURIComponent(room.code)}`;
                link.dataset.code = room.code;
                link.addEventListener('click', () => {
                    localStorage.setItem('doodo-selected-room-v1', JSON.stringify({ name: room.name, code: room.code }));
                });
                const icon = document.createElement('span');
                icon.className = 'group-link__icon';
                icon.setAttribute('aria-hidden', 'true');
                const name = document.createElement('span');
                name.className = 'group-link__name';
                name.textContent = room.name;
                link.append(icon, name);
                item.append(link);
                list.append(item);
                if (isNew) list.scrollTo({ top: list.scrollHeight, behavior: 'smooth' });
            }
            window.addFeaturedRoom?.(room);
        };

        // 以前作成したルームにもコードを付与して保存する。
        let rooms = readRooms().filter(room => !room.seeded && room.name !== 'グループ名');

        // 自分専用ルームがなければ、最初に追加する
        if (!rooms.some(room => room.solo)) {
            rooms.unshift({ name: 'マイルーム', solo: true, seeded: false });
        }

        rooms.forEach(room => {
            if (!room.code) room.code = makeRoomCode(room.name);
            room.pin = room.code; // 旧データとの互換用
        });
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
                const room = { name: value, code: makeRoomCode(value), seeded: false };
                room.pin = room.code;
                rooms.push(room);
                saveRooms(rooms);
                addRoomToView(room, true);
                closeModal();
                return;
            }

            const joined = decodeRoomCode(value);
            if (!joined) {
                error.textContent = 'コードが正しくないみたい。もう一度確認してね';
                input.focus();
                return;
            }
            if (rooms.some(room => room.code === joined.code)) {
                error.textContent = 'このルームにはすでに参加しているよ';
                input.focus();
                return;
            }
            // コード内のルーム名を復元して、このブラウザのルーム一覧に追加する。
            const room = { name: joined.name, code: joined.code, pin: joined.code, joined: true, seeded: false };
            rooms.push(room);
            saveRooms(rooms);
            addRoomToView(room, true);
            closeModal();
        };
        confirmButton.addEventListener('click', submit);
        form.addEventListener('submit', event => { event.preventDefault(); submit(); });
    };

    if (document.querySelector('.bottom-nav__button--add')) initializeRoomControls();
    else document.addEventListener('footer:loaded', initializeRoomControls, { once: true });
})();
