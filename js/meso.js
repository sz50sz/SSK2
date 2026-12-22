// // 3セットを並べ、同じカード位置のまま中央セットへ戻す無限カルーセル
// (() => {
//     const carousel = document.querySelector('.featured__scroll');
//     const track = document.querySelector('.featured__track');
//     if (!carousel || !track) return;

//     const originals = [...track.querySelectorAll('.featured-card')];
//     // 絵が1枚もないときは、カルーセルごと隠す
//     if (originals.length === 0) {
//         carousel.style.display = 'none';
//         return;
//     }
//     // 1枚だけのときはループさせず、中央に表示する
//     if (originals.length === 1) {
//         track.style.minWidth = '100%';
//         track.style.justifyContent = 'center';
//         originals[0].classList.add('is-active');
//         return;
//     }
//     const makeSet = (items, setName) => items.map((item, index) => {
//         const card = item.cloneNode(true);
//         card.dataset.loopSet = setName;
//         card.dataset.cardIndex = index;
//         if (setName !== 'middle') card.setAttribute('aria-hidden', 'true');
//         return card;
//     });

//     const before = makeSet(originals, 'before');
//     const middle = makeSet(originals, 'middle');
//     const after = makeSet(originals, 'after');
//     track.replaceChildren(...before, ...middle, ...after);

//     const allCards = [...track.querySelectorAll('.featured-card')];
//     let scrollTimer;
//     let isRepositioning = false;
//     let isInitialized = false;

//     // 初期配置・ループ位置補正では拡大縮小のtransitionを発生させない
//     const withoutMotion = (callback) => {
//         allCards.forEach(card => card.classList.add('no-transition'));
//         callback();
//         // スタイルを確定させてからtransitionを戻す
//         void track.offsetWidth;
//         requestAnimationFrame(() => {
//             allCards.forEach(card => card.classList.remove('no-transition'));
//         });
//     };

//     const getCycleWidth = () => {
//         const first = track.querySelector('[data-loop-set="before"]');
//         const middleFirst = track.querySelector('[data-loop-set="middle"]');
//         return middleFirst.offsetLeft - first.offsetLeft;
//     };

//     const getNearestCard = () => {
//         const center = carousel.getBoundingClientRect().left + carousel.clientWidth / 2;
//         return allCards.reduce((nearest, card) => {
//             const rect = card.getBoundingClientRect();
//             const distance = Math.abs(rect.left + rect.width / 2 - center);
//             return distance < nearest.distance ? { card, distance } : nearest;
//         }, { card: allCards[0], distance: Infinity }).card;
//     };

//     const updateActive = () => {
//         const nearest = getNearestCard();
//         allCards.forEach(card => card.classList.toggle('is-active', card === nearest));
//     };

//     const recenterIfNeeded = () => {
//         if (isRepositioning) return;
//         const cycleWidth = getCycleWidth();
//         if (!cycleWidth) return;
//         const left = carousel.scrollLeft;
//         // 前後セットに入ったら、同じ見た目のカード位置を中央セットへ移す
//         if (left < cycleWidth * 0.5 || left > cycleWidth * 1.5) {
//             isRepositioning = true;
//             withoutMotion(() => {
//                 carousel.scrollLeft = left < cycleWidth * 0.5
//                     ? left + cycleWidth
//                     : left - cycleWidth;
//                 updateActive();
//             });
//             // 補正によるscrollイベントが終わるまでガード
//             requestAnimationFrame(() => { isRepositioning = false; });
//             return;
//         }
//         updateActive();
//         isRepositioning = false;
//     };

//     const settle = () => {
//         recenterIfNeeded();
//         updateActive();
//     };

//     carousel.addEventListener('scroll', () => {
//         if (!isRepositioning) updateActive();
//         clearTimeout(scrollTimer);
//         scrollTimer = setTimeout(settle, 140);
//     }, { passive: true });
//     carousel.addEventListener('scrollend', settle);

//     const initialCard = middle[0];
//     withoutMotion(() => {
//         carousel.scrollLeft = initialCard.offsetLeft + initialCard.offsetWidth / 2 - carousel.clientWidth / 2;
//         updateActive();
//     });
//     isInitialized = true;

//     window.addEventListener('resize', () => {
//         const nearest = getNearestCard();
//         carousel.scrollLeft = nearest.offsetLeft + nearest.offsetWidth / 2 - carousel.clientWidth / 2;
//         recenterIfNeeded();
//         updateActive();
//     });
// })();


// 絵のカルーセル（ループなし）
(() => {
    const carousel = document.querySelector('.featured__scroll');
    const track = document.querySelector('.featured__track');
    if (!carousel || !track) return;

    const cards = [...track.querySelectorAll('.featured-card')];
    if (!cards.length) {
        carousel.style.display = 'none';
        return;
    }

    // 画面の中央に一番近いカードを強調する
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

    // 最初と最後のカードも中央に来るように、左右に余白をつける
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

// ルーム一覧・複数選択・送信
(() => {
    const list = document.querySelector('#select-room-list');
    if (!list) return;

    const buttons = document.querySelector('.btns');
    const cancel = document.querySelector('.btns__cancel');
    const check = document.querySelector('.btns__check');
    const popup = document.querySelector('.send-popup');

    const roomsStorageKey = 'doodo-rooms-v1';
    const selectedStorageKey = 'doodo-select-target-rooms-v1';

    let isSending = false;

    const readRooms = () => {
        try {
            const rooms = JSON.parse(
                localStorage.getItem(roomsStorageKey) || '[]'
            );

            return Array.isArray(rooms)
                ? rooms.filter(room =>
                    room && typeof room.name === 'string' && room.name.trim()
                )
                : [];
        } catch {
            return [];
        }
    };

    const readSelectedPins = () => {
        try {
            const selected = JSON.parse(
                localStorage.getItem(selectedStorageKey) || '[]'
            );

            return Array.isArray(selected) ? selected : [];
        } catch {
            return [];
        }
    };

    const selectedPins = new Set(readSelectedPins());
    const rooms = readRooms();

    const updateMode = () => {
        if (buttons) {
            buttons.hidden = selectedPins.size === 0 || isSending;
        }

        localStorage.setItem(
            selectedStorageKey,
            JSON.stringify([...selectedPins])
        );
    };

    list.replaceChildren();

    if (rooms.length === 0) {
        const empty = document.createElement('li');
        empty.className = 'groups__empty';
        empty.textContent = 'ルームがありません';
        list.append(empty);
        updateMode();
        return;
    }

    rooms.forEach(room => {
        const item = document.createElement('li');
        item.className = 'groups__unit';
        const pin = String(room.code || room.pin || '');
        item.dataset.pin = pin; item.setAttribute('role', 'button');
        item.setAttribute('tabindex', '0');

        const icon = document.createElement('img');
        icon.src = './images/temp-icon.png';
        icon.alt = '';

        const name = document.createElement('p');
        name.textContent = room.name;

        item.append(icon, name);

        const updateItem = () => {
            const selected = selectedPins.has(pin);
            item.classList.toggle('is-selected', selected);
            item.setAttribute('aria-pressed', String(selected));
        };

        const toggleSelection = () => {
            if (isSending) return;

            if (selectedPins.has(pin)) {
                selectedPins.delete(pin);
            } else {
                selectedPins.add(pin);
            }

            updateItem();
            updateMode();
        };

        item.addEventListener('click', toggleSelection);

        item.addEventListener('keydown', event => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                toggleSelection();
            }
        });

        updateItem();
        list.append(item);
    });

    // ✕で選択解除
    cancel?.addEventListener('click', () => {
        if (isSending) return;

        selectedPins.clear();

        list.querySelectorAll('.groups__unit').forEach(item => {
            item.classList.remove('is-selected');
            item.setAttribute('aria-pressed', 'false');
        });

        updateMode();
    });

    // ✓で送信完了を表示
    check?.addEventListener('click', () => {
        if (isSending || selectedPins.size === 0 || !popup) return;

        isSending = true;
        updateMode();

        popup.hidden = false;

        setTimeout(() => {
            localStorage.removeItem(selectedStorageKey);
            window.location.href = './index.html';
        }, 1200);
    });

    updateMode();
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
