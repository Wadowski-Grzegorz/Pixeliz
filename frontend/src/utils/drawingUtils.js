
export const downloadDrawing = async (drawing, filename='drawing') => {
    try {
        const url = await createUrlPNG(drawing);
        const link = document.createElement('a');

        link.href = url;
        link.download = filename + '.png';
        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);
        return true;
    } catch (error) {
        console.error('Error while downloading drawing:', error);
        return false;
    }
}

export const downloadPixels = async (pixels, width, height, filename='drawing') => {
    try {
        if (!Array.isArray(pixels) || !Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0) {
            throw new Error('Invalid pixel data.');
        }

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        if (!ctx) {
            throw new Error('Canvas 2D context is unavailable.');
        }

        [canvas.width, canvas.height] = [width, height];

        pixels.forEach((color, index) => {
            const x = index % width;
            const y = Math.floor(index / width);
            if (y >= height) {
                return;
            }
            ctx.fillStyle = color;
            ctx.fillRect(x, y, 1, 1);
        });

        return await downloadDrawing(canvas, filename);
    } catch (error) {
        console.error('Error while downloading:', error);
        return false;
    }
}

export const createUrlPNG = (canvas) => {
    return new Promise((resolve, reject) => {
        if (!canvas || typeof canvas.toBlob !== 'function') {
            reject(new Error('A valid canvas is required.'));
            return;
        }

            canvas.toBlob(
                blob => blob
                    ? resolve(URL.createObjectURL(blob))
                    : reject(new Error('Canvas to blob failed.')),
                    'image/png'
            )
    });
}