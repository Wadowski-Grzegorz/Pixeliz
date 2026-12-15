import { useEffect, useRef, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { useAuth } from '../Auth/AuthProvider';
import axios from 'axios';
import RoleAdd from '../Roles/RoleAdd'
import Contributors from '../Roles/Contributors'
import Canvas from './Canvas';
import { downloadPixels } from '../../utils/drawingUtils';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEraser } from '@fortawesome/free-solid-svg-icons';

const COLORS = ['#000000', '#FFFFFF', '#964B00', '#6B1D8C', '#1DEB1A', '#0C16C9', '#CADB0F', '#DB0416']
const EARSER = 'transparent';

const PixelDraw = () => {
    const location = useLocation();
    const { startDrawingId } = useParams();
    const { isAuthenticated } = useAuth();

    const [drawingInfo, setDrawingInfo] = useState({
        width: location.state?.width || 30,
        height: location.state?.height || 30,
        id: 0,
        name: location.state?.name || "",
        name: location.state?.name || "",
    });
    const pixelsRef = useRef(Array(drawingInfo.width * drawingInfo.height).fill('transparent'));
    const [redraw, setRedraw] = useState(false);
    
    const [currentColor, setCurrentColor] = useState('#FFFFFF');

    const [addedFlag, setAddedFlag] = useState(0);
    const [saveDenyLogin, setSaveDenyLogin] = useState(false);
    const [rolePermissionDenySave, setRolePermissionDenySave] = useState(false);

    const [saveNamePlaceholder, setSaveNamePlaceholder] = useState("");
    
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

    const paintPixel = (index) => {
        pixelsRef.current[index] = currentColor;
    }

    const changeColor = (color) => {
        setCurrentColor(color);
    }

    const saveDrawing = async () => {
        try {
            const response = await axios.post('/api/drawing',
                {
                    pixels: pixelsRef.current,
                    name: drawingInfo.name,
                    size_x: drawingInfo.width,
                    size_y: drawingInfo.height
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
                    pixels: pixelsRef.current,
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
            pixelsRef.current = data.drawing.pixels;
            setDrawingInfo({
                id: data.drawing.id,
                name: data.drawing.name,
                width: data.drawing.size_x,
                height: data.drawing.size_y,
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

    const handleMouseDown = () => {
        if(isAuthenticated){
            clickDrawingStat();
        }
    }

    const incAddedFlag = () => {
        setAddedFlag(prev => prev + 1);
    }

    const handleDownload = async () => {
        try {
            await downloadPixels(pixelsRef.current, drawingInfo.width, drawingInfo.height, drawingInfo.name);
        } catch (error) {
            console.error('Error while downloading drawing:', error);
        }
    }

    return(
        <div className="flex flex-col items-center justify-center relative">
            <div onMouseDown={handleMouseDown}>
                <Canvas
                    pixels={pixelsRef.current}
                    width={drawingInfo.width}
                    height={drawingInfo.height}
                    color={currentColor}
                    onPixelPaint={paintPixel}
                    redraw={redraw}
                />
            </div>
            
            <div className="flex fixed items-center bottom-1 left-1/2 
                            md:left-auto md:top-1/2 md:right-1 z-[2]  
                            -translate-x-1/2 md:translate-x-0 md:-translate-y-1/2">
                <div className="flex flex-width md:flex-col items-center justify-center">
                    <button 
                        key={EARSER} 
                        onClick={() => changeColor(EARSER)}
                        style={{ backgroundColor: 'transparent' }}
                        className="!rounded-none border-none w-8 h-8 !px-0 !py-0 overflow-hidden">
                            <FontAwesomeIcon icon={faEraser}  className='text-[30px]'/>
                    </button>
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
                <div className="flex flex-width gap-2 pb-1">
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
                    <div className="flex flex-width items-center">
                        <Contributors drawingId={drawingInfo.id} reload={addedFlag}/>
                    </div>
                </div>
            )}
        </div>
    );
}

export default PixelDraw;