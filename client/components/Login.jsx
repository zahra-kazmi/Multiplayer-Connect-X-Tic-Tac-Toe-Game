import { useState } from 'react'
import { useNavigate } from "react-router-dom"
import axios from "axios"
import React from 'react';
import { Link } from "react-router-dom";
import { useUser } from '../src/context/UserContext.jsx';

import "../../design/css/login.css"

const Login = () => {
    const { login } = useUser()
    const navigate = useNavigate();
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")
    const [formData, setFormData] = useState(
        {
            username: "",
            password: ""
        }
    )

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        })
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("")
        setSuccess("")

        try {
            const response = await axios.post("http://localhost:8000/login", formData)
            console.log("Login successful", response.data)
            setSuccess("Login successful")
            login({ username: formData.username });

            setFormData({
                username: "",
                password: ""
            })
            setTimeout(() => {
                navigate("/home")
            }, 2000);
        }
        catch (err) {
            if (err.response) {
                const { status, message } = err.response.data
                if (message == 'username does not exist') {
                    setError("Username does not exist")
                }
                else if (message == 'incorrect password') {

                    setError("Password is incorrect")
                }
                else {
                    setError("An error occurred. Please try again.");
                }
            }
            else {
                setError("An error occurred. Please try again.");
            }
        }
    }
    return (
        <main className="auth-container">
            <h1 className="auth-title">Login</h1>

            {error && <p className="auth-error">{error}</p>}
            {success && <p className="auth-success">{success}</p>}

            <form className="auth-form" onSubmit={handleSubmit}>
                <div>
                    <label for="username">Username</label>
                    <input id="username" name="username" type="text" value={formData.username} onChange={handleChange} required />
                </div>
                <div>
                    <label for="password">Password</label>
                    <input id="password" name="password" type="password" value={formData.password} onChange={handleChange} required />
                </div>

                <button type="submit" className="btn btn-primary">Log In</button>
            </form>
            <p className="auth-footer">
                Don’t have an account? <Link to="/signup">Sign Up</Link>
            </p>
        </main>
    )
}

export default Login