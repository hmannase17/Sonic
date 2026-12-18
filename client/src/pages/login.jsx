import { API_URL } from "../utils/api";
import Footer from '../components/footer'
import Animation from "/src/components/animation";
import { useState } from "react"
import { Link } from "react-router-dom";
import { useLocation, useNavigate } from "react-router-dom";


import "../styles/login.css";

export default function Login({setGlobalUser}){  // global user
    const [username, setUsername] = useState("");  // local state
    const [password, setPassword] = useState("");
    const [mode, setMode] = useState("login");

    const [email, setEmail] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    function modeButtonHandler(e){
        setMode(e.currentTarget.value);
        setUsername("");
        setPassword("");
        setEmail("");
        setConfirmPassword("");
    }

    return <>
        <HeaderLogin />

        <div className='center-div'>
            <div className='left-div'>
                <div className="login-showcase-wrap">
                    <div className="login-showcase">
                        <div className="showcase-card">
                            <div className="showcase-img-container">
                                <img src="/img/logo.png" alt="Sonic Logo"></img>    
                                <div className="showcase-badge">
                                    <span className="live-pulse"></span>
                                    <span>In-Sync Audio</span>
                                </div>
                            </div>

                            <div className="showcase-details">
                                <p className="showcase-desc">
                                     &quot;Music sounds better together. Start a room and share it with your friends.&quot;
                                </p>

                                <div className="showcase-sync-indicator">
                                    <div className="soundwave-bar bar-1"></div>
                                    <div className="soundwave-bar bar-2"></div>
                                    <div className="soundwave-bar bar-3"></div>
                                    <div className="soundwave-bar bar-4"></div>
                                    <div className="soundwave-bar bar-5"></div>
                                    <span className="sync-text">Real-time device sync ready</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className='right-div'>
                <div className="login-card">

                    {/* Header */}
                    <div className="login-card-header">
                        <span className="login-eyebrow">
                            {mode === "login" ? "WELCOME BACK" : "JOIN SONIC"}
                        </span>
                        <h1 className="login-title">
                            {mode === "login" ? "Log In" : "Sign Up"}
                        </h1>
                        <p className="login-subtitle">
                            {mode === "login"
                                ? "Enter your credentials to start listening."
                                : "Create an account to host and join rooms."}
                        </p>
                    </div>

                    {/* Tab switcher */}
                    <div className="mode-tabs">
                        <button
                            className={`mode-btn ${mode === "login" ? "mode-btn--active" : ""}`}
                            onClick={(e) => modeButtonHandler(e)}
                            value="login"
                        >
                            Log In
                        </button>
                        <button
                            className={`mode-btn ${mode === "signup" ? "mode-btn--active" : ""}`}
                            onClick={(e) => modeButtonHandler(e)}
                            value="signup"
                        >
                            Sign Up
                        </button>
                    </div>

                    {/* Forms */}
                    {mode === "login" ? <LoginForm
                                            username={username}
                                            setUsername={setUsername}
                                            setGlobalUser={setGlobalUser}
                                            password={password}
                                            setPassword={setPassword}
                                        /> 
                                        : <SignUpForm
                                            username={username}
                                            setUsername={setUsername}
                                            setGlobalUser={setGlobalUser}
                                            email={email}
                                            setEmail={setEmail}
                                            password={password}
                                            setPassword={setPassword}
                                            confirmPassword={confirmPassword}
                                            setConfirmPassword={setConfirmPassword}  
                                        />
                    }

                </div>
            </div>

        </div>

        <Footer />
    </>
}

function HeaderLogin(){
    return <>
        <header className="header">
        <Link to="/" className="header-brand">
            <img src="/img/logo-without-text.png" alt="Sonic Logo" className="header-logo" />
            <span className="header-title">Sonic</span>
        </Link>
        
        <div className="header-message">
            Music sounds better together
        </div>

        <div className="header-right">
            <Animation />    
        </div>
        </header>
    </>
}

function LoginForm({ username, setUsername, setGlobalUser, password, setPassword }) {
    const [showPassword, setShowPassword] = useState(false);
    const [message, setMessage] = useState("");
    
    const navigate = useNavigate();
    const location = useLocation();

    async function handleSubmit(e) {
        e.preventDefault();

        try{
            // Determine if input looks like an email or username
            const isEmail = username.includes("@");
            const body = isEmail
                ? { email: username, password }
                : { username, password };

            const response = await fetch(`${API_URL}/api/auth/login`, 
                {
                    method: "post",
                    credentials: "include",
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(body)
                }
            );
    
            const data = await response.json();
    
            if (!response.ok) {
                setMessage(data.message);
                return;
            }
    
            setGlobalUser(data.user);
            navigate(location.state?.from || "/home", { replace: true });
        } catch (error) {
            console.error(error);
            setMessage("Unable to connect to the server. Please try again.");
            return;
        }
    }
    
    return (
        <form className="auth-form" onSubmit={handleSubmit}>

            <div className="form-group">
                <label htmlFor="login-username">Username / Email</label>
                <input
                    type="text"
                    id="login-username"
                    value={username}
                    onChange={(e) => {
                        setUsername(e.target.value);
                        setMessage("");
                    }}
                    placeholder="Enter your username or email"
                    autoComplete="username"
                    required
                    />
            </div>

            <div className="form-group">
                <div className="form-group-label-row">
                    <label htmlFor="login-password">Password</label>
                    <button
                        type="button"
                        className="btn-toggle-pw"
                        onClick={() => setShowPassword(prev => !prev)}
                        >
                        {showPassword ? "Hide" : "Show"}
                    </button>
                </div>
                <input
                    type={showPassword ? "text" : "password"}
                    id="login-password"
                    value={password}
                    onChange={(e) => {
                        setPassword(e.target.value);
                        setMessage("");
                    }}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    />
            </div>

            <div className="message">{message}</div>

            <div className="form-actions">
                <button type="submit" className="btn-auth-submit">
                    <span>Log In</span>
                    <span className="btn-icon">→</span>
                </button>
            </div>

        </form>
    );
}

function SignUpForm({username, setUsername, setGlobalUser, email, setEmail, password, setPassword, confirmPassword, setConfirmPassword}) {
    const [showPassword, setShowPassword] = useState(false);
    const [message, setMessage] = useState("");
    
    const navigate = useNavigate();
    const location = useLocation();

    async function handleSubmit(e) {
        e.preventDefault();
        
        if (password !== confirmPassword) {
            setMessage("Passwords do not match");  // add error here later
            return;
        }
        
        // make request
        try {
            const response = await fetch(`${API_URL}/api/auth/signup`, 
                {
                    method: "post",
                    credentials: "include",
                    headers: {
                            'Content-Type': 'application/json'
                        },
                    body: JSON.stringify({
                        username,
                        email,
                        password
                    })
                }
            );
    
            const data = await response.json();
    
            if (!response.ok) {  // fails
                setMessage(data.message);
                return;
            }
    
            // navigate to the room page, and update the user details as well
            setGlobalUser(data.user);  // set the object
            setEmail(data.user.email);
    
            navigate(location.state?.from || "/home", { replace: true });

        } catch (error) {
            console.error(error);
            setMessage("Unable to connect to the server. Please try again.");
        }              
    }
    
    return (
        <form className="auth-form" onSubmit={handleSubmit}>

            <div className="form-group">
                <label htmlFor="signup-username">Username</label>
                <input
                    type="text"
                    id="signup-username"
                    value={username}
                    onChange={(e) => {
                        setUsername(e.target.value)
                        setMessage("");
                    }}
                    placeholder="Choose a username"
                    autoComplete="username"
                    required
                />
            </div>

            <div className="form-group">
                <label htmlFor="signup-email">Email</label>
                <input
                    type="email"
                    id="signup-email"
                    value={email}
                    onChange={(e) => {
                        setEmail(e.target.value);
                        setMessage("");
                    }}
                    placeholder="Enter your email"
                    autoComplete="email"
                    required
                />
            </div>

            <div className="form-group">
                <div className="form-group-label-row">
                    <label htmlFor="signup-password">Password</label>
                    <button
                        type="button"
                        className="btn-toggle-pw"
                        onClick={() => setShowPassword(prev => !prev)}
                    >
                        {showPassword ? "Hide" : "Show"}
                    </button>
                </div>
                <input
                    type={showPassword ? "text" : "password"}
                    id="signup-password"
                    value={password}
                    onChange={(e) => {
                        setPassword(e.target.value);
                        setMessage("");
                    }}
                    placeholder="Create a password"
                    autoComplete="new-password"
                    required
                />
            </div>

            <div className="form-group">
                <label htmlFor="confirm-password">Confirm Password</label>
                <input
                    type={showPassword ? "text" : "password"}
                    id="confirm-password"
                    value={confirmPassword}
                    onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        setMessage("");
                    }}
                    placeholder="Confirm your password"
                    autoComplete="new-password"
                    required
                />
            </div>

            <div className="message">{message}</div>

            <div className="form-actions">
                <button type="submit" className="btn-auth-submit">
                    <span>Create Account</span>
                    <span className="btn-icon">→</span>
                </button>
            </div>

        </form>
    );
}
