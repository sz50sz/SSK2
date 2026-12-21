// index.htmlで選択したルーム名をgroup.htmlの #selected-group-name に表示する
(() => {
    const label = document.getElementById('selected-group-name');
    if (!label) return;

    // URLで渡されたルーム名を最優先（日本語・記号もdecodeURIComponentで復元）
    const params = new URLSearchParams(window.location.search);
    const roomNameFromUrl = params.get('room');

    if (roomNameFromUrl && roomNameFromUrl.trim()) {
        label.textContent = roomNameFromUrl;
        const pin = params.get('pin') || '';
        localStorage.setItem('doodo-selected-room-v1', JSON.stringify({
            name: roomNameFromUrl,
            pin
        }));
        return;
    }

    // URLパラメータがない場合はLocalStorageに保存した選択中ルームを使う
    try {
        const selectedRoom = JSON.parse(localStorage.getItem('doodo-selected-room-v1') || 'null');
        if (selectedRoom && typeof selectedRoom.name === 'string' && selectedRoom.name.trim()) {
            label.textContent = selectedRoom.name;
        }
    } catch (error) {
        console.warn('選択中のルーム名を読み込めませんでした。', error);
    }
})();
