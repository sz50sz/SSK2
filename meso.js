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

const groups = document.querySelectorAll('.groups__unit');

groups.forEach((group) => {
    group.addEventListener('click', () => {
        group.classList.toggle('is-selected');
    });
});