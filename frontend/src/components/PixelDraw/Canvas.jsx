import { useEffect, useRef, useState } from 'react';

const PIXEL_SIZE = 15;

const Canvas = ({ pixels, width, height, color, onPixelPaint, redraw }) => {
    const canvasDrawingRef = useRef(null);
    const canvasGridRef = useRef(null);

    const [isDrawing, setIsDrawing] = useState(false);

    useEffect(() =>{
        drawCanvas();
        drawGrid();
    }, [redraw])

    const drawCanvas = () => {
        const ctx = canvasDrawingRef.current.getContext("2d");

        for(let x = 0; x < width; x++){
            for(let y = 0; y < height; y++){
                ctx.fillStyle = pixels[y * width + x];
                ctx.fillRect(x * PIXEL_SIZE, y * PIXEL_SIZE, PIXEL_SIZE, PIXEL_SIZE);
            }    
        }
    }

    const drawGrid = () => {
        const ctx = canvasGridRef.current.getContext("2d");
        ctx.strokeStyle = '#808080';
        
        for(let i = 0; i <= width; i++){
            ctx.beginPath();
            ctx.moveTo(i * PIXEL_SIZE, 0);
            ctx.lineTo(i * PIXEL_SIZE, height * PIXEL_SIZE);
            ctx.stroke();
        }

        for(let i = 0; i <= height; i++){
            ctx.beginPath();
            ctx.moveTo(0, i * PIXEL_SIZE);
            ctx.lineTo(width * PIXEL_SIZE, i * PIXEL_SIZE);
            ctx.stroke();
        }
    }

    const paintPixel = (event) => {
        const ctx = canvasDrawingRef.current.getContext("2d");
        const {offsetX, offsetY} = event.nativeEvent;
        const x = Math.floor(offsetX / PIXEL_SIZE);
        const y = Math.floor(offsetY / PIXEL_SIZE);
        
        if (color === 'transparent') {
            ctx.clearRect(x * PIXEL_SIZE, y * PIXEL_SIZE, PIXEL_SIZE, PIXEL_SIZE);
        } else {
            ctx.fillStyle = color;
            ctx.fillRect(x * PIXEL_SIZE, y * PIXEL_SIZE, PIXEL_SIZE, PIXEL_SIZE);
        }

        onPixelPaint(y * width + x);
    }

    const handleMouseDown = (event) => {
        setIsDrawing(true);
        paintPixel(event);
    };

    const handleMouseUp = () => {
        setIsDrawing(false);
    };

    const handleMouseMove = (event) => {
        if(isDrawing){
            paintPixel(event);
        }
    }

    return(
        <>
            <div className="relative bg-[#FFFFFF]">
                <canvas 
                    ref={canvasDrawingRef}
                    height={height * PIXEL_SIZE}
                    width={width * PIXEL_SIZE}
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                    className="relative top-0 left-0 z-0"
                />

                <canvas 
                    ref={canvasGridRef}
                    height={height * PIXEL_SIZE}
                    width={width * PIXEL_SIZE}
                    className="absolute top-0 left-0 z-[1] pointer-events-none"
                />
            </div>    
        </>
    );
}

export default Canvas;