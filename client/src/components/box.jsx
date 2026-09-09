import '../styles/box.css'
import { useNavigate } from "react-router-dom";

export default function Animation({children}){
    const navigate = useNavigate();
    const lowered = children.toLowerCase().replace(" ", "-");
    const imgSrc = `/img/${lowered}.png`;  // absolute path from public folder

    function onClickHandler(e){
        const page = e.target.value;
        
        navigate(`/${page}`);
    }

    return <>
        <div className="box-container">
            <img src={imgSrc} alt="art-logo"></img>
            <button value={lowered} onClick={(e) => {onClickHandler(e)}}> {children} </button>
        </div>
    </>
}