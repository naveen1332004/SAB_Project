const path = require('path');
const fs = require('fs');

const filePath = path.join(__dirname, '../database/usersData.json');

// Read users
function read() {
    try {
        return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    } catch (e) {
        return [];
    }
}

// Write users
function write(data) {
    try {
        fs.writeFileSync(filePath, JSON.stringify(data, null, 4));
        return true;
    } catch (e) {
        return false;
    }
}

// Login
function login(req, res) {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: 'Fill all fields' });
    }

    const users = read();
    const user = users.find(u => u.username === username && u.password === password);

    if (!user) {
        return res.status(401).json({ message: 'Invalid login' });
    }

    res.json({
        message: 'Login OK',
        user: {
            id: user.id,
            username: user.username,
            email: user.email,
            isAdmin: user.isAdmin
        }
    });
}

// Register
function register(req, res) {
    const { username, password, email } = req.body;

    if (!username || !password || !email) {
        return res.status(400).json({ message: 'Fill all fields' });
    }

    if (password.length < 6) {
        return res.status(400).json({ message: 'Password min 6 chars' });
    }

    const users = read();

    if (users.find(u => u.username === username)) {
        return res.status(409).json({ message: 'Username taken' });
    }

    if (users.find(u => u.email === email)) {
        return res.status(409).json({ message: 'Email taken' });
    }

    const newUser = {
        id: users.length > 0 ? users[users.length - 1].id + 1 : 1,
        username: username,
        password: password,
        email: email,
        isAdmin: false,
        createdAt: new Date().toISOString()
    };

    users.push(newUser);

    if (!write(users)) {
        return res.status(500).json({ message: 'Save failed' });
    }

    res.status(201).json({
        message: 'Registered',
        user: {
            id: newUser.id,
            username: newUser.username,
            email: newUser.email,
            isAdmin: newUser.isAdmin
        }
    });
}

// Get all users
function getAllUsers(req, res) {
    const users = read();
    const safe = users.map(u => ({
        id: u.id,
        username: u.username,
        email: u.email,
        isAdmin: u.isAdmin,
        createdAt: u.createdAt
    }));
    res.json(safe);
}

// Forgot username
function forgotUsername(req, res) {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({ message: 'Email required' });
    }

    const users = read();
    const user = users.find(u => u.email === email);

    if (!user) {
        return res.status(404).json({ message: 'Not found' });
    }

    res.json({ username: user.username });
}

// Forgot password
function forgotPassword(req, res) {
    const { email, username } = req.body;

    if (!email || !username) {
        return res.status(400).json({ message: 'Fill all fields' });
    }

    const users = read();
    const user = users.find(u => u.email === email && u.username === username);

    if (!user) {
        return res.status(404).json({ message: 'Not found' });
    }

    res.json({ message: 'Reset link sent' });
}

module.exports = {
    login,
    register,
    getAllUsers,
    forgotUsername,
    forgotPassword
};