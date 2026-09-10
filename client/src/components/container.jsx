import "../styles/container.css";

import MessageSlideCard from "/src/components/message-slide-card";

export default function Container({isNotificationOn, isFriendOn}){
    return <div className='container'>
        <div className="top">
            {isNotificationOn ? <Mark /> : <></>}
            {isFriendOn ? <Search /> : <></>}
        </div>

        <MessageSlideCard>{!isFriendOn && isNotificationOn ? <YesNo /> : <></>}
                          {isFriendOn && !isNotificationOn ? <Invite /> : <></>}
        </MessageSlideCard>
        <MessageSlideCard>{!isFriendOn && isNotificationOn ? <YesNo /> : <></>}
                          {isFriendOn && !isNotificationOn ? <Invite /> : <></>}
        </MessageSlideCard>
        <MessageSlideCard>{!isFriendOn && isNotificationOn ? <YesNo /> : <></>}
                          {isFriendOn && !isNotificationOn ? <Invite /> : <></>}
        </MessageSlideCard>
        <MessageSlideCard>{!isFriendOn && isNotificationOn ? <YesNo /> : <></>}
                          {isFriendOn && !isNotificationOn ? <Invite /> : <></>}
        </MessageSlideCard>
        <MessageSlideCard>{!isFriendOn && isNotificationOn ? <YesNo /> : <></>}
                          {isFriendOn && !isNotificationOn ? <Invite /> : <></>}
        </MessageSlideCard>
        <MessageSlideCard>{!isFriendOn && isNotificationOn ? <YesNo /> : <></>}
                          {isFriendOn && !isNotificationOn ? <Invite /> : <></>}
        </MessageSlideCard>
        <MessageSlideCard>{!isFriendOn && isNotificationOn ? <YesNo /> : <></>}
                          {isFriendOn && !isNotificationOn ? <Invite /> : <></>}
        </MessageSlideCard>
        <MessageSlideCard>{!isFriendOn && isNotificationOn ? <YesNo /> : <></>}
                        {isFriendOn && !isNotificationOn ? <Invite /> : <></>}
        </MessageSlideCard>

    </div>
}

function Search(){
    function onSubmitHandler(e){
        e.preventDefault();
        const query = e.target[0].value;

        // transform query also
        // NOW do the search option
        console.log(query);
    }

    return <>
        <div>
            <form onSubmit={(e) => {onSubmitHandler(e)}}>
                <input type="text" placeholder="Search here"></input>
                <button type="submit">Search</button>
            </form>
        </div>
    </>
}

function Mark(){
    function onClickHandler(){
        // mark all notifications as read
        console.log("all read");
    }

    return <>
        <div>
            <button onClick={onClickHandler}>Mark all as read</button>            
        </div>
    </>
}

function YesNo(){
    function onClickhandler(e){
        if(e.target.value === 'yes'){
            // create room and make the friend who invited the host (if not any room exists)
            // return room id and add this user to it, if the user is inactive
            console.log("yes");
        }
        else if(e.target.value === 'no'){
            // create room and make the friend who invited the host (if not any room exists)
            // return room id and add this user to it, if the user is inactive
            // remove that notification from there
            console.log("no");
        }
    }

    return <>
        <button value="yes" onClick={(e) => {onClickhandler(e)}}>Yes</button>
        <button value="no" onClick={(e) => {onClickhandler(e)}}>No</button>
    </>
}

function Invite(){
    function onClickHandler(){
        // send a invite to the user
        console.log("invite");
    }

    return <>
        <button onClick={onClickHandler}>Invite</button>
    </>
}

