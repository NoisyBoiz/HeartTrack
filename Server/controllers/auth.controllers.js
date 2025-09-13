const Users = require("../models/users.js");
const Notifications = require("../utils/notifications.js");
const jwt = require("jsonwebtoken");

const login = async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) return res.status(400).json({ message: Notifications.fillAllFields });

    try {
        const user = await Users.findOne({ username });
        if (!user) return res.status(400).json({ message: Notifications.userNotFound });
        if (user.password !== password) return res.status(400).json({ message: Notifications.usernameOrPasswordIncorrect });

        const token = jwt.sign(
            { _id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.status(200).json({ message: "Đăng nhập thành công!", token, user });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Lỗi máy chủ. Vui lòng thử lại sau." });
    }
};

const register = async (req, res) => {
    const { fullname, username, password } = req.body;

    if (!fullname || !username || !password) 
        return res.status(400).json({ message: Notifications.fillAllFields });

    if (username.length < 3 || !/^[a-zA-Z0-9_]+$/.test(username)) 
        return res.status(400).json({ message: Notifications.usernameNotValid });

    try {
        const existingUser = await Users.findOne({ username });
        if (existingUser) return res.status(400).json({ message: Notifications.usernameExists });

        const newUser = new Users({ fullname, username, password });
        await newUser.save();
        res.status(201).json({ message: Notifications.success });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: Notifications.serverError, error });
    }
};

module.exports = { login, register };
