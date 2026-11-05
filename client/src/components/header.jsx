import { Link } from "react-router-dom";
import '../styles/header.css'

function Header({isLoggedIn, isNotificationOn, setIsNotificationOn, isFriendOn, setIsFriendOn}) {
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
        {isLoggedIn ? <FriendAndNotification  
                        isNotificationOn={isNotificationOn}
                        setIsNotificationOn={setIsNotificationOn}
                        isFriendOn={isFriendOn}
                        setIsFriendOn={setIsFriendOn}
        /> : <LoginBtn />}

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

function FriendAndNotification({ isNotificationOn, setIsNotificationOn, isFriendOn, setIsFriendOn }){
    function onIsNotificationOnHandler(){
        setIsFriendOn(false);
        setIsNotificationOn((prev) => !prev);
    }

    function onIsFriendOnHandler(){
        setIsNotificationOn(false);
        setIsFriendOn((prev) => !prev);
    }

    return <>
        <div className="header-user-actions">
            <button className={`button ${isNotificationOn ? "active" : ""}`} onClick={onIsNotificationOnHandler}>Notifications</button>
            <button className={`button ${isFriendOn ? "active" : ""}`} onClick={onIsFriendOnHandler}>Friends</button>
        </div>
    </>
}

export default Header;
