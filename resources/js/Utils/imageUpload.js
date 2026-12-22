export function compressImageToDataUrl(file, maxWidth = 360, maxHeight = 360, quality = 0.78) {
    return new Promise((resolve, reject) => {
        if (!file || !file.type.startsWith('image/')) {
            reject(new Error('يرجى اختيار ملف صورة صالح (JPG / PNG / WebP).'));
            return;
        }

        const reader = new FileReader();
        reader.onerror = () => reject(new Error('تعذر قراءة الصورة المختارة.'));
        reader.onload = () => {
            const img = new Image();
            img.onerror = () => reject(new Error('الملف المختار ليس صورة صالحة.'));
            img.onload = () => {
                let { width, height } = img;
                const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
                width = Math.round(width * ratio);
                height = Math.round(height * ratio);

                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(0, 0, width, height);
                ctx.drawImage(img, 0, 0, width, height);

                const dataUrl = canvas.toDataURL('image/jpeg', quality);
                resolve(dataUrl);
            };
            img.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
}
