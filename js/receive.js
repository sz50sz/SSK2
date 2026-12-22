// グループごとの画像受信処理（絵の枚数だけカードを作る）
(() => {
    const track = document.querySelector('.featured__track');
    if (!track) return;

    const readJSON = (key, fallback) => {
        try {
            return JSON.parse(localStorage.getItem(key)) ?? fallback;
        } catch (error) {
            console.error(`${key} を読み込めませんでした。`, error);
            return fallback;
        }
    };

    // 現在のグループのコードを取得
    const selectedRoom = readJSON('doodo-selected-room-v1', null);
    let currentPin = selectedRoom?.code || selectedRoom?.pin;

    if (!currentPin && selectedRoom) {
        const matched = readJSON('doodo-rooms-v1', [])
            .find(room => room.name === selectedRoom.name);
        currentPin = matched?.code || matched?.pin;
    }

    // このグループ宛ての絵だけを、新しい順に取得
    const receivedImages = currentPin
        ? readJSON('doodo-messages-v1', [])
            .filter(message => message.image && String(message.pin) === String(currentPin))
            .reverse()
        : [];

    const colors = ['#f7c9dc', '#c9eaff', '#fff0b8', '#c9f2cf'];

    const cards = receivedImages.map((message, index) => {
        const card = document.createElement('article');
        card.className = 'featured-card';
        card.style.backgroundColor = colors[index % colors.length];

        const image = document.createElement('img');
        image.src = message.image;
        image.alt = '受信したイラスト';
        image.style.width = '100%';
        image.style.height = '100%';
        image.style.objectFit = 'contain';

        card.append(image);
        return card;
    });

    // 元からあるカードは、ここで全部置き換わる
    track.replaceChildren(...cards);
})();
// // グループごとの画像受信処理
// (() => {

//     const track = document.querySelector('.featured__track');

//     if (!track) return;

//     // 現在のグループ情報を取得
//     let selectedRoom = null;

//     try {
//         selectedRoom = JSON.parse(
//             localStorage.getItem('doodo-selected-room-v1') || 'null'
//         );
//     } catch (error) {
//         console.error('グループ情報を取得できませんでした。', error);
//         return;
//     }

//     if (!selectedRoom) return;

//     // PINコードを取得
//     let currentPin = selectedRoom.code || selectedRoom.pin;

//     // PINコードがない場合はグループ一覧から取得
//     if (!currentPin) {
//         try {
//             const rooms = JSON.parse(
//                 localStorage.getItem('doodo-rooms-v1') || '[]'
//             );

//             const matched = rooms.find(
//                 room => room.name === selectedRoom.name
//             );

//             currentPin = matched?.code || matched?.pin || '';

//         } catch (error) {
//             console.error('PINコードを取得できませんでした。', error);
//         }
//     }

//     if (!currentPin) return;

//     // 保存された画像を取得
//     let messages = [];

//     try {
//         messages = JSON.parse(
//             localStorage.getItem('doodo-messages-v1') || '[]'
//         );
//     } catch (error) {
//         console.error('画像を取得できませんでした。', error);
//         return;
//     }

//     // 現在のグループ宛ての画像だけ取得
//     const receivedImages = messages.filter(message => {
//         return String(message.pin) === String(currentPin);
//     });

//     // 新しい画像から順番に表示
//     receivedImages.reverse();

//     // カルーセル内のすべてのカードを取得
//     const cards = track.querySelectorAll('.featured-card');

//     cards.forEach(card => {

//         // カードの番号を取得
//         const index = Number(card.dataset.cardIndex);

//         const message = receivedImages[index];

//         if (!message) {
//             card.replaceChildren();
//             return;
//         }

//         const image = document.createElement('img');

//         image.src = message.image;
//         image.alt = '受信したイラスト';

//         image.style.width = '100%';
//         image.style.height = '100%';
//         image.style.objectFit = 'contain';

//         card.replaceChildren(image);

//     });

//     console.log('グループの画像を読み込みました！');

// })();