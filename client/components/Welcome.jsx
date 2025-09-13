import React from 'react';
import { Link } from "react-router-dom";

import "../../design/css/welcome.css"

const Welcome = () => {
    return (
        <>
            <main className="welcome-container">
                <h1 className="welcome-title">Welcome to ColorGrid</h1>
                <p className="welcome-subtitle">A real‑time, multiplayer grid conquest game.</p>
                <div className="welcome-buttons">
                    <div>
                        <Link to="/login">Log In</Link>
                    </div>
                    <div>
                        <Link to="/signup">Sign up</Link>
                    </div>
                </div>
            </main>
        </>
    )
}

export default Welcome;