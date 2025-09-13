import { useState } from 'react'

import axios from "axios"
import React from 'react';
import { Link } from "react-router-dom";
import { useUser } from '../src/context/UserContext.jsx';

import "../../design/css/update-profile.css"
import Navbar from './Navbar.jsx';

const UpdateProfile = () => {
    const { user, login } = useUser()
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")
    const [formData, setFormData] = useState({
        old_username: user.username,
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
            const response = await axios.post("http://localhost:8000/update-profile", formData)
            console.log("Profile Updated: ", response.data)
            setSuccess("Profile Updated")

            login({ username: formData.username });

            setFormData({
                old_username: formData.username,
                username: "",
                password: "",
                profile_pic_url: ""
            })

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
        <>
            <Navbar />

            <main className="update-container">
                <h1 className="update-title">Update Profile</h1>


                {error && <p className="auth-error">{error}</p>}
                {success && <p className="auth-success">{success}</p>}
                <form className="update-form" onSubmit={handleSubmit}>
                    <label for="username">Username</label>
                    <input id="username" name="username" type="text" value={formData.username} onChange={handleChange} required />

                    <label for="password">New Password</label>
                    <input id="password" name="password" type="password" value={formData.password} onChange={handleChange} required />

                    <label for="profilePic">Profile Picture URL</label>
                    <input id="profile_pic_url" name="profile_pic_url" type="url" value={formData.profile_pic_url} onChange={handleChange} />

                    <button type="submit" className="btn btn-primary">Save Changes</button>
                </form>
            </main>
        </>
    )
}

export default UpdateProfile;