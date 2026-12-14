import {useEffect, useState} from 'react';
import { createCanvasFromPixels, createUrlPng } from '../../utils/drawingUtils';

const DrawingThumbnail = ({drawing}) => {
    const [url, setUrl] = useState(null);

    const THUMBNAIL_SIZE = 300

    useEffect(() => {
        let cancelled = false;
        let objectUrl = null;

        createThumbnail(
            drawing.pixels,
            drawing.size_x,
            drawing.size_y
        ).then(url => {
            if (cancelled) {
                URL.revokeObjectURL(url);
                return;
            }

            objectUrl = url;
            setUrl(url);
        }).catch(error => {
            console.error('Error while creating drawing thumbnail:', error);
        });

        return () => {
            cancelled = true;

            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, [drawing.pixels, drawing.size_x, drawing.size_y]);

    async function createThumbnail(pixels, sourceSizeX, sourceSizeY) {
        const sourceCanvas = createCanvasFromPixels(pixels, sourceSizeX, sourceSizeY);
        const output = document.createElement('canvas');
        const outputCtx = output.getContext('2d');

        if (!outputCtx) {
            throw new Error('Canvas 2D context is unavailable.');
        }

        [output.width, output.height] = [THUMBNAIL_SIZE, THUMBNAIL_SIZE];
        outputCtx.imageSmoothingEnabled = false;
        
        outputCtx.fillStyle = "#FFFFFF"
        outputCtx.fillRect(0, 0, THUMBNAIL_SIZE, THUMBNAIL_SIZE)

        const scale = Math.max(
            THUMBNAIL_SIZE / sourceSizeX,
            THUMBNAIL_SIZE / sourceSizeY
        );

        const outputSizeX = sourceSizeX * scale
        const outputSizeY = sourceSizeY * scale
        const outputOffsetX = (THUMBNAIL_SIZE - outputSizeX) / 2;
        const outputOffsetY = (THUMBNAIL_SIZE - outputSizeY) / 2;

        outputCtx.drawImage(
            sourceCanvas,
            0,
            0,
            sourceSizeX,
            sourceSizeY,
            outputOffsetX,
            outputOffsetY,
            outputSizeX,
            outputSizeY
        );

        return createUrlPng(output);
    }
   
    return (
        <>
            <div>
                {url && (
                    <img
                        src={url}
                        alt={drawing.name || 'Drawing'}
                        className="w-full h-full hover:scale-120 transition-transform duration-200"
                    />
                )}
            </div>
        </>
    );
}

export default DrawingThumbnail;