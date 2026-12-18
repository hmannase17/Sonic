import { Link } from "react-router-dom";
import '../styles/header.css'

function Header({isLoggedIn}) {
  return (
    <header className="header">
      <Link to="/" className="header-brand">
        <img src="img/logo-without-text.png" alt="Sonic Logo" className="header-logo" />
        <span className="header-title">Sonic</span>
      </Link>
      
      <div className="header-message">
          Music sounds better together
      </div>

      <div className="header-actions">
        {!isLoggedIn && <LoginBtn />}

        <Link to={isLoggedIn ? "/profile" : "/"} className="profile-link">
          <div className="profile-icon">
            👤
          </div>
        </Link>
      </div>
    </header>
  );
}

function LoginBtn(){
    return <>
        <Link to="/login" className="login-link btn">
            <button className="button">Login</button>
        </Link>
    </>
}

export default Header;
