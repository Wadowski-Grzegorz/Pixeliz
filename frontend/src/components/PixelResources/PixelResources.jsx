import { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEllipsisVertical, faRotateRight } from "@fortawesome/free-solid-svg-icons";
import { useAuth } from "../Auth/AuthProvider";
import DrawingThumbnail from "./DrawingThumbnail";
import { downloadPixels } from '../../utils/drawingUtils'

const PixelResources = () =>{

    const [drawingsRoles, setDrawingsRoles] = useState([]);
    const { isAuthenticated } = useAuth();
    const [contextMenu, setContextMenu] = useState({ 
        pixels: null,
        name: null,
        sizeX: null,
        sizeY: null,
        visible: false, 
        x: 0, 
        y: 0,
        drawingId: null,
        canDelete: false,
        canRename: false,
    });
    const contextMenuRef = useRef(null);

    const [renamingId, setRenamingId] = useState(null);

    useEffect(() => {
        if (!contextMenu.visible) return;
        
        const handleClickOutside = (event) => {
            if (contextMenuRef.current && !contextMenuRef.current.contains(event.target)) {
                setContextMenu({ ...contextMenu, visible: false });
            }
        }

        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        }
    }, [contextMenu.visible])

    const fetchDrawings = () =>{
        axios.get(`/api/drawing/me`)
            .then(response =>{
                setDrawingsRoles(response.data)
            })
            .catch(error => console.error('Error fetching drawings.', error));
    };

    useEffect(() =>{
        if(isAuthenticated){
            fetchDrawings();
        }
    }, [isAuthenticated]);
    
    const openContextMenu = (e, ob) => {
        e.preventDefault();
        setContextMenu({ 
            pixels: ob.drawing.pixels,
            name: ob.drawing.name,
            sizeX: ob.drawing.size_x,
            sizeY: ob.drawing.size_y,
            visible: true, 
            x: e.clientX, 
            y: e.clientY, 
            drawingId: ob.drawing.id,
            canDelete: ob.role.delete,
            canRename: ob.role.write,
        })
    }
    
    const closeContextMenu = () => {
        setContextMenu(current => ({ ...current, visible: false }));
    }
    
    const renameDrawing = async (id, newName) => {
        const response = await axios.put(`/api/drawing/${id}`, {
            name: newName
        });
        setDrawingsRoles(
            dr => dr.map(
                ob => ob.drawing.id === id 
                ? {
                    ...ob, 
                    drawing: {
                        ...ob.drawing,
                        name: response.data.name
                    }
                } 
                : ob
            )
        );
    }

    const renamingFinished = async (newName) => {
        if(!newName){
            setRenamingId(null);
            return;
        }
        
        try{
            await renameDrawing(renamingId, newName);
            setRenamingId(null);
        } catch (error){
            console.error('Error renaming a drawing.', error);
        }
    }
    
    const handleRename = async () => {
        closeContextMenu();
        setRenamingId(contextMenu.drawingId);
    }

    const deleteDrawing = async (id) => {
        try {
            await axios.delete(`/api/drawing/${id}`);
            setDrawingsRoles(dr => dr.filter(ob => ob.drawing.id !== id));
        } catch(error) {
            console.error('Error deleting a drawing.', error);
        }
    }

    const handleDownload = async () => {
        try {
            await downloadPixels(
                contextMenu.pixels,
                contextMenu.sizeX,
                contextMenu.sizeY,
                contextMenu.name
            );
        } catch (error) {
            console.error('Error while downloading drawing:', error);
        } finally {
            closeContextMenu();
        }
    }

    return(
        <>
            <div className="flex flex-row justify-center gap-3 mb-5">
                <h1 className="font-bold">Resources</h1>

                <button onClick={fetchDrawings} className="border-none">
                    <FontAwesomeIcon icon={faRotateRight} />
                </button>
            </div>

            <div className="flex flex-wrap gap-x-8 gap-y-4 px-4">
                {
                    drawingsRoles.map((ob) =>
                        <div key={ob.drawing.id} className="relative">
                            <Link 
                                to={`/drawing/${ob.drawing.id}`}
                                className="block w-25"
                                onContextMenu={(e) => {openContextMenu(e, ob)}}
                                state={{
                                    pixels: ob.drawing.pixels,
                                    sizeX: ob.drawing.size_x,
                                    sizeY: ob.drawing.size_y,
                                    name: ob.drawing.name,
                                    id: ob.drawing.id
                                }}
                            >
                                <DrawingThumbnail 
                                    drawing={ob.drawing}
                                    isRenaming={renamingId === ob.drawing.id}
                                    onFinishNameEditing={renamingFinished}/>
                            </Link>
                            <button 
                                className="absolute right-1 top-1 border-none" 
                                onClick={(e) => {openContextMenu(e, ob)}}
                            >
                                <FontAwesomeIcon className= "text-myTextHeavy" icon={faEllipsisVertical} />
                            </button>
                        </div>
                    )
                }
            </div>
            {
                contextMenu.visible && (
                    <div 
                        ref={contextMenuRef}
                        className="absolute w-max shadow-md shadow-black/30 bg-[#524c42] rounded-sm" 
                        style={{ top: contextMenu.y, left: contextMenu.x }}
                    >
                        <ul>
                            <li>
                                <button onClick={handleDownload}>
                                    Download
                                </button>
                            </li>
                            {
                                contextMenu.canRename && 
                                <li>
                                    <button onClick={handleRename}>
                                        Rename
                                    </button>
                                </li>
                            }
                            {
                                contextMenu.canDelete && 
                                <li>
                                    <button onClick={() => {
                                        closeContextMenu();
                                        deleteDrawing(contextMenu.drawingId);
                                    }}>
                                        Delete
                                    </button>
                                </li>
                            }
                            <li>
                                <div className='mx-1 my-0.4 h-px bg-myFinish'/>
                                <button onClick={() => {
                                    window.open(`/drawing/${contextMenu.drawingId}`, '_blank', 'noopener,noreferrer');
                                    closeContextMenu();
                                }}>
                                    Open in new tab
                                </button>
                            </li>
                        </ul>
                    </div>
                )
            }
        </>
    );
}

export default PixelResources;