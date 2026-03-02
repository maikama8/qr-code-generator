const qrInput = document.getElementById('qrInput');
const generateBtn = document.getElementById('generateBtn');
const qrCanvas = document.getElementById('qrCanvas');
const qrSection = document.querySelector('.qr-section');
const downloadPngBtn = document.getElementById('downloadPng');
const downloadSvgBtn = document.getElementById('downloadSvg');
const fgColorInput = document.getElementById('fgColor');
const bgColorInput = document.getElementById('bgColor');
const logoUpload = document.getElementById('logoUpload');

let logoImage = null;

logoUpload.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                logoImage = img;
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    } else {
        logoImage = null;
    }
});

generateBtn.addEventListener('click', generateQRCode);
qrInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') generateQRCode();
});

function generateQRCode() {
    const text = qrInput.value.trim();
    
    if (!text) {
        alert('Please enter text or URL');
        return;
    }
    
    const fgColor = fgColorInput.value;
    const bgColor = bgColorInput.value;
    
    const ctx = qrCanvas.getContext('2d');
    const size = 300;
    qrCanvas.width = size;
    qrCanvas.height = size;
    
    const qr = qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    
    const moduleCount = qr.getModuleCount();
    const cellSize = size / moduleCount;
    
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, size, size);
    
    ctx.fillStyle = fgColor;
    for (let row = 0; row < moduleCount; row++) {
        for (let col = 0; col < moduleCount; col++) {
            if (qr.isDark(row, col)) {
                ctx.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
            }
        }
    }
    
    if (logoImage) {
        const logoSize = size * 0.2;
        const logoX = (size - logoSize) / 2;
        const logoY = (size - logoSize) / 2;
        
        ctx.fillStyle = bgColor;
        ctx.fillRect(logoX - 5, logoY - 5, logoSize + 10, logoSize + 10);
        
        ctx.drawImage(logoImage, logoX, logoY, logoSize, logoSize);
    }
    
    qrSection.classList.add('active');
}

downloadPngBtn.addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = 'qrcode.png';
    link.href = qrCanvas.toDataURL();
    link.click();
});

downloadSvgBtn.addEventListener('click', () => {
    const text = qrInput.value.trim();
    if (!text) return;
    
    const fgColor = fgColorInput.value;
    const bgColor = bgColorInput.value;
    
    const qr = qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    
    const moduleCount = qr.getModuleCount();
    const size = 300;
    const cellSize = size / moduleCount;
    
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">`;
    svg += `<rect width="${size}" height="${size}" fill="${bgColor}"/>`;
    
    for (let row = 0; row < moduleCount; row++) {
        for (let col = 0; col < moduleCount; col++) {
            if (qr.isDark(row, col)) {
                svg += `<rect x="${col * cellSize}" y="${row * cellSize}" width="${cellSize}" height="${cellSize}" fill="${fgColor}"/>`;
            }
        }
    }
    
    svg += '</svg>';
    
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = 'qrcode.svg';
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
});
