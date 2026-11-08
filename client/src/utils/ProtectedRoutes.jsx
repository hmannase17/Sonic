import { Outlet, Navigate } from 'react-router-dom';

function ProtectedRoutes({ isLoggedIn, authLoading }) {
    if (authLoading) {
        return null; // Wait until session check completes before making routing decisions
    }

    return isLoggedIn ? <Outlet /> : <Navigate to='/login' replace />;
}

export default ProtectedRoutes;