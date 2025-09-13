import { useState } from 'react'
import { useNavigate } from "react-router-dom"
import axios from "axios"
import React from 'react';
import { Link } from "react-router-dom";
import { useUser } from '../src/context/UserContext.jsx';

import "../../design/css/signup.css"


const Signup = () => {
    const {login} = useUser()
    const navigate = useNavigate();
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")
    const [formData, setFormData] = useState({
        username: "",
        password: "",
        profile_pic_url: ""
    })

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(
            {
                ...formData,
                [name]: value
            }
        )
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        setSuccess("")

        try {
            const response = await axios.post("http://localhost:8000/signup", formData)
            console.log("Signup successful: ", response.data)
            setSuccess("Signup Successful")

            login({ username: formData.username });

            setFormData({
                username: "",
                password: "",
                profile_pic_url: ""
            })

            setTimeout(() => {
                navigate('/home')
            }, 2000)
        }
        catch (err) {
            if (err.response) {
                const { status, message } = err.response.data
                if (message == "username already exists") {
                    setError(message)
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
            <h1 className="auth-title">Sign Up</h1>

            {error && <p className="auth-error">{error}</p>}
            {success && <p className="auth-success">{success}</p>}

            <form className="auth-form" onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="username">Username</label>
                    <input id="username" name="username" type="text" value={formData.username} onChange={handleChange} required />
                </div>
                <div>
                    <label htmlFor="password">Password</label>
                    <input id="password" name="password" type="password" value={formData.password} onChange={handleChange} required />
                </div>
                <div>
                    <label htmlFor="profilePic">Profile Picture URL (optional)</label>
                    <input id="profile_pic_url" name="profile_pic_url" type="url" value={formData.profile_pic_url} onChange={handleChange} />
                </div>

                <button type="submit" className="btn btn-primary">Create Account</button>
            </form>
            <p className="auth-footer">
                Already have an account? <Link to="/login">Log In</Link>
            </p>
        </main>
    )
}

export default Signup;