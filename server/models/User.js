import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
    username:
    {
        type: String,
        required: true,
        unique: true,
    },
    password:
    {
        type: String,
        required: true,
    },
    profile_picture_url:
    {
        type: String,
        default: '',
    },
    coins:
    {
        type: Number,
        default: 0
    },
    games_won:
    {
        type: Number,
        default: 0
    },
    games_lost:
    {
        type: Number,
        default: 0
    },
    games_drawn:
    {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

const User = mongoose.model('User', userSchema);
export default User;