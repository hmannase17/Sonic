import { Outlet, Navigate, useLocation } from 'react-router-dom';

function ProtectedRoutes({ isLoggedIn, authLoading }) {
    const location = useLocation();

    if (authLoading) {
        return null; // Wait until session check completes before making routing decisions
    }

    return isLoggedIn ? <Outlet /> : <Navigate to='/login' state={{ from: location }} replace />;
}

export default ProtectedRoutes;