import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useUser } from '../src/context/UserContext.jsx';
import axios from 'axios';
const Navbar2 = ({refreshCoinsTrigger }) => {
    const { user, logout } = useUser();
    const [coins, setCoins] = useState(0)
    const [url, setUrl] = useState("")
    const navigate = useNavigate();

    const handleLogout = () => {
        logout()
        navigate('/login');
    };
    useEffect(() => {
        if (user) { 
            const getCoins = async () => {
                try {
                    const response = await axios.get(`http://localhost:8000/${user.username}/coins`);
                    setCoins(response.data.coins);
                    setUrl(response.data.url);
                } catch (err) {
                    console.log(err);
                }
            };
            getCoins();
        }
    }, [user, refreshCoinsTrigger]);

    if (!user) {
        return null; 
    }


    return (
        <header className="navbar">
            <Link to="/home" className="nav-logo">🎨 ColorGrid</Link>
            <div className="nav-right">
                <span className="coins">💰 <span id="coinBalance">{coins}</span></span>
                <div className="profile-dropdown">
                    <img src={url ? url : "https://th.bing.com/th/id/OIP.eMLmzmhAqRMxUZad3zXE5QHaHa?rs=1&pid=ImgDetMain"} alt="You" className="profile-pic" />
                    <span className="username">{user.username}</span>
                    <div className="dropdown-menu">
                        <Link to="/update-profile">Update Profile</Link>
                        <button onClick={handleLogout}>
                            Logout
                        </button>
                    </div>
                </div>
            </div>
        </header>
    )
};

export default Navbar2;
