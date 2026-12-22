// index.htmlで選択したルーム名・コードをgroup.htmlに表示する
(() => {
    const label = document.getElementById('selected-group-name');
    const codeLabel = document.getElementById('selected-group-code');
    if (!label) return;

    const params = new URLSearchParams(window.location.search);
    let selectedRoom = null;
    const roomNameFromUrl = params.get('room');
    const codeFromUrl = params.get('code');

    if (roomNameFromUrl && roomNameFromUrl.trim()) {
        selectedRoom = { name: roomNameFromUrl, code: codeFromUrl || '' };
        localStorage.setItem('doodo-selected-room-v1', JSON.stringify(selectedRoom));
    } else {
        try { selectedRoom = JSON.parse(localStorage.getItem('doodo-selected-room-v1') || 'null'); }
        catch (error) { console.warn('選択中のルーム情報を読み込めませんでした。', error); }
    }

    if (selectedRoom && typeof selectedRoom.name === 'string') {
        label.textContent = selectedRoom.name;
        if (!selectedRoom.code) {
            try {
                const rooms = JSON.parse(localStorage.getItem('doodo-rooms-v1') || '[]');
                const matched = rooms.find(room => room.name === selectedRoom.name);
                selectedRoom.code = matched?.code || matched?.pin || '';
            } catch { /* 表示できるコードがない場合は空欄 */ }
        }
        if (codeLabel) codeLabel.textContent = selectedRoom.code ? `コード: ${selectedRoom.code}` : 'コード: 未設定';

        const savedRooms = JSON.parse(localStorage.getItem('doodo-rooms-v1') || '[]');
        if (codeLabel && savedRooms.some(room => room.solo && room.code === selectedRoom.code)) {
            codeLabel.hidden = true;
        }
    }
})();
