    import '../styles/message-slide-card.css'

    export default function MessageSlideCard({children}){
        return <>
            <div className="card">  
                <div className="profile-container">
                    <img src="/" alt="profile-pic" className="profile-pic" />
                </div>

                <div className="message">This is a message</div>

                <div className="button-container">{children}</div>
            </div>
        </>
    }