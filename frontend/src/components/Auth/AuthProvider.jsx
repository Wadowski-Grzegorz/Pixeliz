import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import axios from 'axios';

const AuthContext = createContext();

const AuthProvider = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loadingAuth, setLoadingAuth] = useState(true);
    const [userName, setUserName] = useState("");

    useEffect(() => {
        const checkSession = async () => {
            try{
                await axios.get('/api/user/summary');
                setIsAuthenticated(true);
            } catch(error){
                setIsAuthenticated(false);
            } finally{
                setLoadingAuth(false);
            }
        }

        checkSession();
    }, []);

    useEffect(() => {
        const setUserSummary = async () => {
            try{
                const response = await axios.get('/api/user/summary');
                setUserName(response.data.name);
            }
            catch(error){
                console.error('Get user summary error', error);
                setIsAuthenticated(false);
            }
        }

        if(isAuthenticated){
            setUserSummary();
        }
    }, [isAuthenticated]);

    const logout = async () => {
        try{
            const response = await axios.post('/api/auth/logout');
            setIsAuthenticated(false);
            setUserName("");
        } catch(error){
            console.error('Logout error', error);
        }
    }

    const contextValue = useMemo(
        () => ({
            isAuthenticated,
            setIsAuthenticated,
            loadingAuth,
            userName,
            logout
        }),
        [isAuthenticated, loadingAuth, userName]
    );

    return(
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    return useContext(AuthContext);
}

export default AuthProvider;