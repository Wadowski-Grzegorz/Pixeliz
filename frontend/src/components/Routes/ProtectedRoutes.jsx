import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../Auth/AuthProvider';

export const ProtectedRoutes = () => {
    const { isAuthenticated, loadingAuth } = useAuth();
    
    if(loadingAuth){
        return <div>Loading...</div>
    }

    if(!isAuthenticated){
        return <Navigate to="/login"/>
    }

    return <Outlet/>
}