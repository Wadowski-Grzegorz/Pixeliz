import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DrawingThumbnail from "./DrawingThumbnail";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEllipsisVertical } from "@fortawesome/free-solid-svg-icons";

const DrawingCard = ({drawing, role, openContextMenu, onFinishNameEditing, isRenaming}) => {
    const [renameValue, setRenameValue] = useState(drawing.name || 'drawing');

    useEffect(() => {
        if (isRenaming) setRenameValue(drawing.name || 'drawing');
    }, [drawing.name, isRenaming]);

    const handleNameFinish = (override) => {
        onFinishNameEditing(override ? renameValue.trim() : null);
    }

    return(
        <>
            <div className="relative w-25 h-25 rounded-lg overflow-hidden hover:scale-105 transition-transform duration-200">
                <Link 
                    className="block w-full h-full"
                    to={`/drawing/${drawing.id}`}
                    onContextMenu={(e) => {openContextMenu(e, {'drawing': drawing, 'role': role})}}
                    state={{
                        pixels: drawing.pixels,
                        sizeX: drawing.size_x,
                        sizeY: drawing.size_y,
                        name: drawing.name,
                        id: drawing.id
                    }}
                >
                    <DrawingThumbnail drawing={drawing}/>
                </Link>
                
                {isRenaming ? (
                    <input className="absolute bottom-0 bg-myBack/50 w-full text-center text-myTextMedium truncate break-words border-none outline-none mt-0 p-0"
                    value={renameValue}
                    onChange={(e) => setRenameValue(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') handleNameFinish(true);
                        if (e.key === 'Escape') handleNameFinish(false);
                    }}
                    onBlur={() => handleNameFinish(true)}
                    autoFocus/>
                ) : (
                    <p className="absolute bottom-0 bg-myBack/50 w-full text-center text-myTextMedium truncate break-words group-hover:opacity-0 transition-opacity duration-300">
                        {drawing.name || "drawing"}
                    </p>
                )}

                <button 
                    className="absolute right-1 top-1 border-none" 
                    onClick={(e) => {openContextMenu(e, {'drawing': drawing, 'role': role})}}
                >
                    <FontAwesomeIcon className= "text-myTextHeavy" icon={faEllipsisVertical} />
                </button>
            </div>
        </>
    );
}

export default DrawingCard;