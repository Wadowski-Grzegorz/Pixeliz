import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../Auth/AuthProvider';

export const PublicOnlyRoutes = () => {
    const { isAuthenticated, loadingAuth } = useAuth();

    if(loadingAuth){
        return <div>Loading...</div>
    }

    if(isAuthenticated){
        return <Navigate to="/"/>
    }

    return <Outlet/>
}