const canvas = document.getElementById("canvas");

if (canvas) {
    const ctx = canvas.getContext("2d");

    const colorButtons = document.querySelectorAll(".tools__color");
    const sizeButtons = document.querySelectorAll(".tools__size-button");
    const eraserButton = document.getElementById("eraser");
    const clearButton = document.getElementById("clearButton");
    const doneButton = document.getElementById("done");

    if (doneButton) {
        doneButton.addEventListener("click", () => {
            // 描いた内容を画像として保存し、select.htmlでそのまま表示する
            try {
                localStorage.setItem("doodo-drawing", canvas.toDataURL("image/png"));
            } catch (error) {
                console.error("描画データを保存できませんでした", error);
            }
            window.location.href = "select.html";
        });
    }

    let currentColor = "#000000";
    let currentSize = 2;
    let isEraser = false;
    let isDrawing = false;

    const dpr = window.devicePixelRatio || 1;

    // 消しゴム・ペンの表示切り替え（トグル）
    function updateEraserButton() {
        if (eraserButton) {
            eraserButton.textContent = isEraser ? "ペン" : "消しゴム";
            eraserButton.classList.toggle("is-active", isEraser);
        }

        colorButtons.forEach((button) => {
            button.style.display = isEraser ? "none" : "";
        });
    }

    updateEraserButton();

    // Canvas
    function resizeCanvas() {
        const rect = canvas.getBoundingClientRect();

        if (!rect.width || !rect.height) return;

        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);

        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
    }

    resizeCanvas();

    // 座標取得
    function getPosition(event) {
        const rect = canvas.getBoundingClientRect();

        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;

        return {
            x: (event.clientX - rect.left) * scaleX,
            y: (event.clientY - rect.top) * scaleY,
            scaleX: scaleX,
            scaleY: scaleY
        };
    }

    // 太さ
    function getCurrentSize() {
        return currentSize;
    }

    // 太さの選択
    sizeButtons.forEach((button) => {
        button.addEventListener("click", () => {
            currentSize = Number(button.dataset.size);

            sizeButtons.forEach((item) => {
                item.classList.remove("is-active");
            });

            button.classList.add("is-active");
        });
    });

    // 色の変更（色を選んだらペンモードに戻す）
    colorButtons.forEach((button) => {
        button.addEventListener("click", () => {
            currentColor = button.dataset.color;
            isEraser = false;

            colorButtons.forEach((item) => {
                item.classList.remove("is-active");
            });

            button.classList.add("is-active");
            updateEraserButton();
        });
    });

    // 消しゴム・ペンの切り替え
    if (eraserButton) {
        eraserButton.addEventListener("click", () => {
            isEraser = !isEraser;
            updateEraserButton();
        });
    }

    // 描画設定
    function setDrawingStyle(position) {
        ctx.globalCompositeOperation = isEraser
            ? "destination-out"
            : "source-over";

        ctx.lineWidth = getCurrentSize() * position.scaleX;
        ctx.strokeStyle = currentColor;
        ctx.fillStyle = currentColor;
    }

    // 描き始め
    canvas.addEventListener("pointerdown", (event) => {
        event.preventDefault();

        isDrawing = true;
        canvas.setPointerCapture(event.pointerId);

        const position = getPosition(event);

        setDrawingStyle(position);

        ctx.beginPath();
        ctx.arc(
            position.x,
            position.y,
            getCurrentSize() * position.scaleX / 2,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(position.x, position.y);
    });

    // 描いている途中
    canvas.addEventListener("pointermove", (event) => {
        if (!isDrawing) return;

        event.preventDefault();

        const position = getPosition(event);

        setDrawingStyle(position);

        ctx.lineTo(position.x, position.y);
        ctx.stroke();
    });

    // 描き終わり
    function stopDrawing() {
        isDrawing = false;
        ctx.beginPath();
    }

    canvas.addEventListener("pointerup", stopDrawing);
    canvas.addEventListener("pointercancel", stopDrawing);
    canvas.addEventListener("lostpointercapture", stopDrawing);

    // 一括削除
    if (clearButton) {
        clearButton.addEventListener("click", () => {
            const result = confirm("描いた内容をすべて消しますか？");

            if (result) {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
            }
        });
    }
}