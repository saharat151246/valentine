const coupons = [
    "นวดไหล่ 30 นาที", "ตามใจ 1 วันเต็ม", "ตี๋น้อย",
    "หอมแก้ม 10 ที", "จุ้บหน้าผาก 10 ที", "มีเพศสัมพันธ์",
    "เด้า 10 ที", "ซื้อขนม", "กอด", "ขออะไรก็ได้ 1 อย่าง"
];

let scratchedStatus = new Array(coupons.length).fill(false);

function goToSurprise() {
    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('surprise-screen').classList.remove('hidden');
    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
}

function goToCoupon() {
    document.getElementById('surprise-screen').classList.add('hidden');
    document.getElementById('coupon-screen').classList.remove('hidden');
    initCoupons();
}

function initCoupons() {
    const grid = document.getElementById('coupon-grid');
    grid.innerHTML = ''; 
    coupons.forEach((text, index) => {
        const div = document.createElement('div');
        div.className = 'coupon-item';
        div.innerHTML = `
            <div class="coupon-content">${text}</div>
            <canvas id="canv-${index}"></canvas>
        `;
        grid.appendChild(div);
        // ใช้ setTimeout เพื่อรอให้ Browser วาดขนาด Div เสร็จก่อนค่อยคำนวณ Canvas
        setTimeout(() => setupScratch(index), 50);
    });
}

function setupScratch(index) {
    const canvas = document.getElementById(`canv-${index}`);
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    
    // ตั้งค่าความละเอียดตามขนาดจริงบนหน้าจอ (Responsive Fix)
    const rect = canvas.parentNode.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;

    let isDrawing = false;

    // เคลือบผิว
    ctx.fillStyle = '#ffb3c1';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'white';
    ctx.font = `bold ${Math.floor(canvas.width/8)}px Prompt`;
    ctx.textAlign = 'center';
    ctx.fillText('ขูดเลย!', canvas.width/2, canvas.height/2 + 5);

    function getPos(e) {
        const b = canvas.getBoundingClientRect();
        const cx = e.clientX || (e.touches ? e.touches[0].clientX : 0);
        const cy = e.clientY || (e.touches ? e.touches[0].clientY : 0);
        return { x: cx - b.left, y: cy - b.top };
    }

    function scratch(e) {
        if (!isDrawing) return;
        const p = getPos(e);
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(p.x, p.y, canvas.width/8, 0, Math.PI * 2);
        ctx.fill();
        if (Math.random() > 0.95) checkScratch(canvas, index);
    }

    canvas.addEventListener('mousedown', () => isDrawing = true);
    canvas.addEventListener('touchstart', (e) => { isDrawing = true; scratch(e); }, {passive: false});
    window.addEventListener('mousemove', scratch);
    window.addEventListener('touchmove', (e) => { if(isDrawing) { e.preventDefault(); scratch(e); } }, {passive: false});
    window.addEventListener('mouseup', () => isDrawing = false);
    window.addEventListener('touchend', () => isDrawing = false);
}

function checkScratch(canvas, index) {
    if (scratchedStatus[index]) return; 
    const ctx = canvas.getContext('2d');
    const pix = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let trans = 0;
    for (let i = 3; i < pix.length; i += 4) { if (pix[i] < 128) trans++; }
    if ((trans / (canvas.width * canvas.height)) * 100 > 40) {
        scratchedStatus[index] = true;
        document.getElementById('modal-item-name').innerText = coupons[index];
        document.getElementById('coupon-modal').classList.remove('hidden');
        confetti({ particleCount: 30, spread: 50, origin: { y: 0.8 } });
    }
}

function closeModal() { document.getElementById('coupon-modal').classList.add('hidden'); }