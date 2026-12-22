// 画面を右スワイプすると前のページへ戻る
(() => {
    let startX = 0;
    let startY = 0;
    let tracking = false;
    const fallbackPages = {
        'group.html': 'index.html',
        'paint.html': 'group.html',
        'select.html': 'paint.html'
    };

    document.addEventListener('touchstart', (event) => {
        if (event.touches.length !== 1) return;
        const target = event.target;
        // 描画中や横スクロールカルーセルの操作は邪魔しない
        if (target.closest('canvas, .featured__scroll, input, textarea, select, button, a')) return;
        startX = event.touches[0].clientX;
        startY = event.touches[0].clientY;
        tracking = true;
    }, { passive: true });

    document.addEventListener('touchend', (event) => {
        if (!tracking || !event.changedTouches.length) return;
        tracking = false;
        const dx = event.changedTouches[0].clientX - startX;
        const dy = event.changedTouches[0].clientY - startY;
        if (dx < 90 || Math.abs(dy) > 70) return;

        if (window.history.length > 1) {
            window.history.back();
        } else {
            const page = location.pathname.split('/').pop();
            if (fallbackPages[page]) location.href = fallbackPages[page];
        }
    }, { passive: true });

    document.addEventListener('touchcancel', () => { tracking = false; }, { passive: true });
})();
