// グループへの画像送信処理
(() => {
    const check = document.querySelector('.btns__check');

    if (!check) return;

    check.addEventListener('click', () => {

        const drawing = localStorage.getItem('doodo-drawing');

        if (!drawing) {
            alert('送信するイラストがありません。');
            return;
        }

        let selectedPins = [];

        try {
            selectedPins = JSON.parse(
                localStorage.getItem('doodo-select-target-rooms-v1') || '[]'
            );
        } catch (error) {
            console.error('送信先を取得できませんでした。', error);
            return;
        }

        if (!selectedPins.length) return;

        let messages = [];

        try {
            messages = JSON.parse(
                localStorage.getItem('doodo-messages-v1') || '[]'
            );
        } catch (error) {
            console.error('画像一覧を取得できませんでした。', error);
            return;
        }

        // 選択したグループだけに画像を保存
        selectedPins.forEach(pin => {
            messages.push({
                id: Date.now() + Math.random(),
                pin: String(pin),
                image: drawing,
                date: new Date().toISOString()
            });
        });

        localStorage.setItem(
            'doodo-messages-v1',
            JSON.stringify(messages)
        );

        console.log('イラストを送信しました！');

    });

})();