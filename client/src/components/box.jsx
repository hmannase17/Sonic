import "../styles/box.css";
import { useNavigate } from "react-router-dom";

export default function Box({ children }) {
  const navigate = useNavigate();
  const lowered = children.toLowerCase().replace(/\s+/g, "-");
  const imgSrc = `/img/${lowered}.png`;

  function onClickHandler(e) {
    const page = e.currentTarget.value;
    navigate(`/${page}`);
  }

  return (
    <div className="box-container">
      <img src={imgSrc} alt="art-logo" />
      <button value={lowered} onClick={onClickHandler}>
        {children}
      </button>
    </div>
  );
}
