const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");

const app = express();
const PORT = 5001;
const SECRET_KEY = "super_secret_key"; // 🔒 use .env in prod

// Middleware
app.use(cors({ origin: "http://localhost:3001", credentials: true }));
app.use(express.json());
app.use(cookieParser());

// MySQL connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'root1234',
    database: 'Venkadesan'
});

db.connect((err) => {
    if (err) {
        console.error('MySQL connection error:', err);
    } else {
        console.log('Connected to MySQL database');
    }
});

// Users (dummy for now, later fetch from DB)
const USERS = [
    { username: "admin1", password: "adminHere" },
    { username: "admin2", password: "admin123" },
];

// ✅ Login
app.post("/login", (req, res) => {
    const { username, password } = req.body;
    const user = USERS.find(u => u.username === username && u.password === password);

    if (!user) return res.status(401).json({ success: false, message: "Invalid" });

    const token = jwt.sign({ username }, SECRET_KEY, { expiresIn: "1h" });

    res.cookie("token", token, {
        httpOnly: true,
        secure: false, // true in production (https)
        sameSite: "strict",
    });

    res.json({ success: true });
});

// ✅ Dashboard data
app.get("/dashboard-data", (req, res) => {
    const token = req.cookies.token;
    if (!token) return res.status(401).json({ success: false, message: "No token" });

    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        res.json({ success: true, message: `Welcome ${decoded.username}` });
    } catch (err) {
        console.error(err);
        res.status(401).json({ success: false, message: "Invalid token" });
    }
});

// ✅ Get candidates
app.get('/votes', (req, res) => {
    db.query('SELECT * FROM candidatesVote', (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ message: 'Database error', error: err });
        }
        res.json(results);
    });
});

// ✅ Update candidate votes
app.post('/update-votes', (req, res) => {
    const updatedCandidates = req.body; // array from frontend

    if (!Array.isArray(updatedCandidates)) {
        return res.status(400).json({ message: "Invalid data format" });
    }

    // Loop pannitu update panna
    updatedCandidates.forEach((candidate) => {
        db.query(
            'UPDATE candidatesVote SET vote = ? WHERE id = ?',
            [candidate.vote, candidate.id],
            (err, result) => {
                if (err) {
                    console.error("DB Error:", err);
                    return res.status(500).json({ message: "DB error", error: err });
                }
            }
        );
    });

    res.json({ message: "Votes updated successfully" });
});


app.post("/logout", (req, res) => {
    res.clearCookie("token");
    res.json({ success: true });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
