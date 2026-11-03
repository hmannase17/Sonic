import {Outlet, Navigate} from 'react-router-dom';

function ProtectedRoutes({isLoggedIn, isAuthLoading}){
    // if(!isAuthLoading){

    //     return <>
    //         <h1> you are being authenticated wait, include session check here later !!</h1>

    //         {/* // fix this */}
    //         {/* <Navigate to = '/login' /> */}
    //     </>

    // }

    return isLoggedIn ? <Outlet /> : <Navigate to = '/login' />;
};

export default ProtectedRoutes;