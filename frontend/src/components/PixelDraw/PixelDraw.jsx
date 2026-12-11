import { useEffect, useRef, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { useAuth } from '../Auth/AuthProvider';
import axios from 'axios';
import RoleAdd from '../Roles/RoleAdd'
import Contributors from '../Roles/Contributors'
import { downloadDrawing } from '../../utils/drawingUtils';

const PIXEL_SIZE = 15;
const COLORS = ['#000000', '#FFFFFF', '#964B00', '#6B1D8C', '#1DEB1A', '#0C16C9', '#CADB0F', '#DB0416']

const PixelDraw = () => {
    const dataDrawingRef = useRef(null);
    const canvasDrawingRef = useRef(null);
    const canvasGridRef = useRef(null);

    const location = useLocation();
    const { startDrawingId } = useParams();
    const { isAuthenticated } = useAuth();

    const [drawingInfo, setDrawingInfo] = useState({
        row: location.state?.sizeX || 30,
        column: location.state?.sizeY || 30,
        id: 0,
        name: "",
    });

    const [currentColor, setCurrentColor] = useState('#FFFFFF');
    const [isDrawing, setIsDrawing] = useState(false);

    const [redraw, setRedraw] = useState(false);

    const [addedFlag, setAddedFlag] = useState(0);
    const [saveDenyLogin, setSaveDenyLogin] = useState(false);
    const [rolePermissionDenySave, setRolePermissionDenySave] = useState(false);

    const [saveNamePlaceholder, setSaveNamePlaceholder] = useState("");

    if (!dataDrawingRef.current) {
        dataDrawingRef.current = Array(drawingInfo.row * drawingInfo.column).fill('#FFFFFF');
    }

    useEffect(() => {
        drawPixels();
        drawGrid();
    }, [redraw]);

    useEffect(() => {
        if(startDrawingId){
            loadDrawing(startDrawingId);
        }
    }, []);

    useEffect(() => {
        if(isAuthenticated){
            setSaveNamePlaceholder("Name your drawing");
        } else{
            setSaveNamePlaceholder("Only for logged in users");
        }
    }, [isAuthenticated])

    const drawPixels = () =>{
        const ctx = canvasDrawingRef.current.getContext("2d");
        for(let x = 0; x < drawingInfo.row; x++){
            for(let y = 0; y < drawingInfo.column; y++){
                ctx.fillStyle = dataDrawingRef.current[y * drawingInfo.row + x];
                ctx.fillRect(x * PIXEL_SIZE, y * PIXEL_SIZE, PIXEL_SIZE, PIXEL_SIZE);
            }    
        }
    }

    const drawGrid = () =>{
        const ctx = canvasGridRef.current.getContext("2d");
        ctx.strokeStyle = '#808080';
        
        for(let i = 0; i <= drawingInfo.row; i++){
            ctx.beginPath();
            ctx.moveTo(i * PIXEL_SIZE, 0);
            ctx.lineTo(i * PIXEL_SIZE, drawingInfo.column * PIXEL_SIZE);
            ctx.stroke();
        }

        for(let i = 0; i <= drawingInfo.column; i++){
            ctx.beginPath();
            ctx.moveTo(0, i * PIXEL_SIZE);
            ctx.lineTo(drawingInfo.row * PIXEL_SIZE, i * PIXEL_SIZE);
            ctx.stroke();
        }
    };

    const paintPixel = (event) => {
        const ctx = canvasDrawingRef.current.getContext("2d");
        const {offsetX, offsetY} = event.nativeEvent;
        const x = Math.floor(offsetX / PIXEL_SIZE);
        const y = Math.floor(offsetY / PIXEL_SIZE);

        const index = y * drawingInfo.row + x;
        
        if(dataDrawingRef.current[index] === currentColor){
            return;
        }

        dataDrawingRef.current[index] = currentColor;
        ctx.fillStyle = currentColor;

        ctx.fillRect(x * PIXEL_SIZE, y * PIXEL_SIZE, PIXEL_SIZE, PIXEL_SIZE);
    };

    const handleMouseDown = (event) => {
        if(isAuthenticated){
            clickDrawingStat();
        }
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

    const changeColor = (color) => {
        setCurrentColor(color);
    }

    const saveDrawing = async () => {
        try {
            const response = await axios.post('/api/drawing',
                {
                    pixels: dataDrawingRef.current,
                    name: drawingInfo.name,
                    size_x: drawingInfo.row,
                    size_y: drawingInfo.column
                },
                {headers: {"Content-Type": "application/json"}}
            );
            setDrawingInfo(drawingInfo => ({...drawingInfo, id: response.data.id}));
        } catch(error){
            console.error('Error while saving drawing:', error);
        }
    }

    const updateDrawing = async (id) => {
        try {
            setRolePermissionDenySave(false);
            const response = await axios.put(`/api/drawing/${id}`,
                {
                    pixels: dataDrawingRef.current,
                    name: drawingInfo.name
                },
                {headers: {"Content-Type": "application/json"}}
            );
        } catch(error){
            if(error.response && error.response.request.status === 403){
                setRolePermissionDenySave(true);
            } else{
                console.error('Error while saving drawing:', error);
            }
        }
    }
    
    const loadDrawing = async (id) => {
        if(!id || id <= 0){
            return;
        }
        try {
            const response = await axios.get(`/api/drawing/${id}`);
            const data = response.data;
            dataDrawingRef.current = data.drawing.pixels;
            setDrawingInfo({
                id: data.drawing.id,
                name: data.drawing.name,
                row: data.drawing.size_x,
                column: data.drawing.size_y,
            });
            setRedraw(redraw => !redraw);
        } catch(error){
            console.error('Error while loading drawing:', error);
        }
    }

    const saveOrUpdateDrawing = async () => {
        if(!isAuthenticated){
            setSaveDenyLogin(true);
            return;
        }

        if(drawingInfo.id > 0){
            updateDrawing(drawingInfo.id);
        }else{
            saveDrawing();
        }
    }

    const clickDrawingStat = async () => {
        try {
            await axios.post('/api/user/stats');
        } catch(error){
            console.error('Error while sending click information:', error);
        }
    }

    const incAddedFlag = () => {
        setAddedFlag(prev => prev + 1);
    }

    const handleDownload = async () => {
        try {
            await downloadDrawing(canvasDrawingRef.current, drawingInfo.name);
        } catch (error) {
            console.error('Error while downloading drawing:', error);
        }
    }

    return(
        <div className="flex flex-col items-center justify-center relative">
            <div className="relative">
                <canvas 
                    ref={canvasDrawingRef}
                    height={drawingInfo.column * PIXEL_SIZE}
                    width={drawingInfo.row * PIXEL_SIZE}
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                    className="relative top-0 left-0 z-0"
                />

                <canvas 
                    ref={canvasGridRef}
                    height={drawingInfo.column * PIXEL_SIZE}
                    width={drawingInfo.row * PIXEL_SIZE}
                    className="absolute top-0 left-0 z-[1] pointer-events-none"
                />
            </div>
            
            <div className="flex fixed items-center bottom-1 left-1/2 
                            md:left-auto md:top-1/2 md:right-1 z-[2]  
                            -translate-x-1/2 md:translate-x-0 md:-translate-y-1/2">
                <div className="flex flex-row md:flex-col items-center justify-center">
                    {COLORS.map((color) => (
                        <button 
                            key={color} 
                            onClick={() => changeColor(color)}
                            style={{ backgroundColor: color }}
                            className="!border-black !rounded-none w-8 h-8 !px-0 !py-0">
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex flex-col mt-2 gap-1">
                { saveDenyLogin && (
                    <p className="text-error mb-2">
                        You must be logged in to save.
                    </p>
                )}
                { rolePermissionDenySave && (
                    <p className="text-error mb-2">
                        You don't have permissions to edit.
                    </p>
                )}
                <div className="flex flex-row gap-2 pb-1">
                    <input
                        type="text"
                        value={drawingInfo.name}
                        onChange={(e) => setDrawingInfo({...drawingInfo, name: e.target.value})}
                        className="!mt-0"
                        placeholder={saveNamePlaceholder}/>
                    <button onClick={saveOrUpdateDrawing}>Save</button>
                    <button onClick={handleDownload}>Download</button>
                </div>
            
                { isAuthenticated && (
                    <div className="border-t-1 border-myBack pt-2">
                        <RoleAdd drawingId={drawingInfo.id} incAddedFlag={incAddedFlag}/>
                    </div>
                )}
            </div>

            { isAuthenticated && (
                <div className="flex justify-between w-full mt-30 px-5 gap-5">
                    <div className="flex flex-row items-center">
                        <Contributors drawingId={drawingInfo.id} reload={addedFlag}/>
                    </div>
                </div>
            )}
        </div>
    );
}

export default PixelDraw;