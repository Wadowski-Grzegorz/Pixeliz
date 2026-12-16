import { useState } from 'react';
import { useNavigate } from 'react-router-dom';


const PixelCreateForm = ({togglePop}) => {

    const [formData, setFormData] = useState({name: "", width: "", height: ""});
    const navigate = useNavigate();

    const handleSubmit = (event) => {
        event.preventDefault();
        togglePop();
        navigate("/", {state: formData});
        window.location.reload();
    }

    const handleChange = (event) => {
        setFormData(data => ({
            ...data,
            [event.target.name]: 
                event.target.type === "number" 
                ? Number(event.target.value)
                : event.target.value
        }));
    }

    return(
        <>
            <form onSubmit={handleSubmit}>
                <label>
                    Drawing name:
                    <input  type="text" 
                            name="name" 
                            value={formData.name} 
                            onChange={handleChange}/>
                </label>
                <label>
                    Size:
                    <input type="number" name="width" value={formData.width} placeholder="width" min={1} onChange={handleChange}/>
                    <input type="number" name="height" value={formData.height} placeholder="height" min={1} onChange={handleChange}/>
                </label>
                <button type="submit">Submit</button>
            </form>
        </>
    );
}

export default PixelCreateForm;