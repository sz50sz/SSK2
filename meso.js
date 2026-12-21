// 3セットを並べ、同じカード位置のまま中央セットへ戻す無限カルーセル
(() => {
    const carousel = document.querySelector('.featured__scroll');
    const track = document.querySelector('.featured__track');
    if (!carousel || !track) return;

    const originals = [...track.querySelectorAll('.featured-card')];
    if (originals.length < 2) return;

    const makeSet = (items, setName) => items.map((item, index) => {
        const card = item.cloneNode(true);
        card.dataset.loopSet = setName;
        card.dataset.cardIndex = index;
        if (setName !== 'middle') card.setAttribute('aria-hidden', 'true');
        return card;
    });

    const before = makeSet(originals, 'before');
    const middle = makeSet(originals, 'middle');
    const after = makeSet(originals, 'after');
    track.replaceChildren(...before, ...middle, ...after);

    const allCards = [...track.querySelectorAll('.featured-card')];
    let scrollTimer;
    let isRepositioning = false;
    let isInitialized = false;

    // 初期配置・ループ位置補正では拡大縮小のtransitionを発生させない
    const withoutMotion = (callback) => {
        allCards.forEach(card => card.classList.add('no-transition'));
        callback();
        // スタイルを確定させてからtransitionを戻す
        void track.offsetWidth;
        requestAnimationFrame(() => {
            allCards.forEach(card => card.classList.remove('no-transition'));
        });
    };

    const getCycleWidth = () => {
        const first = track.querySelector('[data-loop-set="before"]');
        const middleFirst = track.querySelector('[data-loop-set="middle"]');
        return middleFirst.offsetLeft - first.offsetLeft;
    };

    const getNearestCard = () => {
        const center = carousel.getBoundingClientRect().left + carousel.clientWidth / 2;
        return allCards.reduce((nearest, card) => {
            const rect = card.getBoundingClientRect();
            const distance = Math.abs(rect.left + rect.width / 2 - center);
            return distance < nearest.distance ? { card, distance } : nearest;
        }, { card: allCards[0], distance: Infinity }).card;
    };

    const updateActive = () => {
        const nearest = getNearestCard();
        allCards.forEach(card => card.classList.toggle('is-active', card === nearest));
    };

    const recenterIfNeeded = () => {
        if (isRepositioning) return;
        const cycleWidth = getCycleWidth();
        if (!cycleWidth) return;
        const left = carousel.scrollLeft;
        // 前後セットに入ったら、同じ見た目のカード位置を中央セットへ移す
        if (left < cycleWidth * 0.5 || left > cycleWidth * 1.5) {
            isRepositioning = true;
            withoutMotion(() => {
                carousel.scrollLeft = left < cycleWidth * 0.5
                    ? left + cycleWidth
                    : left - cycleWidth;
                updateActive();
            });
            // 補正によるscrollイベントが終わるまでガード
            requestAnimationFrame(() => { isRepositioning = false; });
            return;
        }
        updateActive();
        isRepositioning = false;
    };

    const settle = () => {
        recenterIfNeeded();
        updateActive();
    };

    carousel.addEventListener('scroll', () => {
        if (!isRepositioning) updateActive();
        clearTimeout(scrollTimer);
        scrollTimer = setTimeout(settle, 140);
    }, { passive: true });
    carousel.addEventListener('scrollend', settle);

    const initialCard = middle[0];
    withoutMotion(() => {
        carousel.scrollLeft = initialCard.offsetLeft + initialCard.offsetWidth / 2 - carousel.clientWidth / 2;
        updateActive();
    });
    isInitialized = true;

    window.addEventListener('resize', () => {
        const nearest = getNearestCard();
        carousel.scrollLeft = nearest.offsetLeft + nearest.offsetWidth / 2 - carousel.clientWidth / 2;
        recenterIfNeeded();
        updateActive();
    });
})();

// index.htmlで作成したルーム一覧をselect.htmlにも表示する
(() => {
    const list = document.querySelector('#select-room-list');
    if (!list) return;

    const roomsStorageKey = 'doodo-rooms-v1';
    const selectedStorageKey = 'doodo-select-target-rooms-v1';

    const readRooms = () => {
        try {
            const rooms = JSON.parse(localStorage.getItem(roomsStorageKey) || '[]');
            return Array.isArray(rooms)
                ? rooms.filter(room => room && typeof room.name === 'string' && room.name.trim())
                : [];
        } catch (error) {
            console.warn('ルーム一覧を読み込めませんでした。', error);
            return [];
        }
    };

    const readSelectedPins = () => {
        try {
            const selected = JSON.parse(localStorage.getItem(selectedStorageKey) || '[]');
            return Array.isArray(selected) ? selected : [];
        } catch {
            return [];
        }
    };

    const selectedPins = new Set(readSelectedPins());
    const rooms = readRooms();
    list.replaceChildren();

    if (rooms.length === 0) {
        const empty = document.createElement('li');
        empty.className = 'groups__empty';
        empty.textContent = 'ルームがありません';
        list.append(empty);
        return;
    }

    rooms.forEach((room, index) => {
        const item = document.createElement('li');
        item.className = 'groups__unit';
        item.dataset.pin = room.pin || '';
        item.setAttribute('role', 'button');
        item.setAttribute('tabindex', '0');
        item.setAttribute('aria-pressed', String(selectedPins.has(room.pin)));
        if (selectedPins.has(room.pin)) item.classList.add('is-selected');

        const icon = document.createElement('img');
        icon.src = './images/temp-icon.png';
        icon.alt = '';
        icon.setAttribute('aria-hidden', 'true');

        const name = document.createElement('p');
        name.textContent = room.name;
        item.append(icon, name);

        const toggleSelection = () => {
            if (selectedPins.has(room.pin)) {
                selectedPins.delete(room.pin);
                item.classList.remove('is-selected');
            } else {
                selectedPins.add(room.pin);
                item.classList.add('is-selected');
            }
            item.setAttribute('aria-pressed', String(selectedPins.has(room.pin)));
            localStorage.setItem(selectedStorageKey, JSON.stringify([...selectedPins]));
        };

        item.addEventListener('click', toggleSelection);
        item.addEventListener('keydown', event => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                toggleSelection();
            }
        });
        list.append(item);
    });
})();

// お絵描き画面で保存した画像を、送信画面の白い枠に表示
(() => {
    const galleryCard = document.querySelector('.gallery-card');
    if (!galleryCard) return;

    const drawing = localStorage.getItem('doodo-drawing');
    if (!drawing) return;

    const image = document.createElement('img');
    image.src = drawing;
    image.alt = '作成したらくがき';
    image.className = 'gallery-card__drawing';
    galleryCard.replaceChildren(image);
})();
