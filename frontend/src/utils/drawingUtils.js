
export const downloadDrawing = async (drawing, filename='drawing') => {
    const url = await createUrlPng(drawing);
    const downloadName = filename?.trim() || 'drawing';
    let link;

    try {
        link = document.createElement('a');
        link.href = url;
        link.download = downloadName + '.png';
        document.body.appendChild(link);
        link.click();
    } finally {
        link?.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
}

export const downloadPixels = async (pixels, width, height, filename='drawing') => {
    const canvas = createCanvasFromPixels(pixels, width, height);
    await downloadDrawing(canvas, filename);
}

export const createCanvasFromPixels = (pixels, width, height) => {
    validatePixelDrawing(pixels, width, height);

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) {
        throw new Error('Canvas 2D context is unavailable.');
    }

    [canvas.width, canvas.height] = [width, height];

    pixels.forEach((color, index) => {
        const x = index % width;
        const y = Math.floor(index / width);
        ctx.fillStyle = color;
        ctx.fillRect(x, y, 1, 1);
    });

    return canvas;
}

export const createUrlPng = (canvas) => {
    return new Promise((resolve, reject) => {
        if (!canvas || typeof canvas.toBlob !== 'function') {
            reject(new Error('A valid canvas is required.'));
            return;
        }

        canvas.toBlob(
            blob => {
                try {
                    blob
                        ? resolve(URL.createObjectURL(blob))
                        : reject(new Error('Canvas to blob failed.'));
                } catch (error) {
                    reject(error);
                }
            },
            'image/png'
        );
    });
}

export const validatePixelDrawing = (pixels, width, height) => {
    if (!Array.isArray(pixels)) {
        throw new TypeError('Pixels must be an array.');
    }

    if (!Number.isInteger(width) || width <= 0) {
        throw new RangeError('Width must be a positive integer.');
    }

    if (!Number.isInteger(height) || height <= 0) {
        throw new RangeError('Height must be a positive integer.');
    }

    if (pixels.length !== width * height) {
        throw new RangeError(
            `Pixels must contain exactly ${width * height} values.`
        );
    }
};