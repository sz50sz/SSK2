// footer.htmlを読み込み、[data-include="footer"]の位置に挿入する。
// 他のHTMLでも同じ要素とこのスクリプトを追加すれば共通フッターを利用できる。
(async () => {
    const mount = document.querySelector('[data-include="footer"]');
    if (!mount) return;

    try {
        const response = await fetch('./footer.html');
        if (!response.ok) throw new Error(`footer.htmlの読み込みに失敗しました: ${response.status}`);
        mount.innerHTML = await response.text();
        document.dispatchEvent(new CustomEvent('footer:loaded'));
    } catch (error) {
        console.error(error);
    }
})();
