import { createContext, useContext, useEffect, useState } from "react";

const UserContext = createContext();

export const useUser = () =>{
    return useContext(UserContext)
}

export const UserProvider = ({ children }) => {
    const [user, setUser] = useState(null)

    useEffect(() => {
        const storedUser = localStorage.getItem('username')
        if (storedUser) {
            setUser(JSON.parse(storedUser))
        }
    }, [])

    const login = (userData) => {
        setUser(userData)
        localStorage.setItem('username', JSON.stringify(userData))
    }

    const logout = () => {
        setUser(null);
        localStorage.removeItem('username');
    };

    return(
        <UserContext.Provider value={{user, login, logout}}>
            {children}
        </UserContext.Provider>
    )

}