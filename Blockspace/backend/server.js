const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const db = require('./db');
const authMiddleware = require('./middleware/authMiddleware');

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;


// ==================================
// HOME API
// ==================================

app.get('/', (req, res) => {
    res.send('Welcome to BlogSpace! Backend is running successfully.');
});


// ==================================
// REGISTER API
// ==================================

app.post('/api/register', async (req, res) => {

    try {

        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const sql = `
            INSERT INTO users (name, email, password)
            VALUES (?, ?, ?)
        `;

        db.query(sql, [name, email, hashedPassword], (err, result) => {

            if (err) {
                console.log("REGISTER ERROR:", err);

                return res.status(500).json({
                    message: "Registration failed"
                });
            }

            res.status(201).json({
                message: "Registration successful!"
            });

        });

    } catch (error) {

        console.log("REGISTER SERVER ERROR:", error);

        res.status(500).json({
            message: "Server error"
        });

    }

});


// ==================================
// LOGIN API
// ==================================

app.post('/api/login', (req, res) => {

    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: "Email and password are required"
        });
    }

    const sql = "SELECT * FROM users WHERE email = ?";

    db.query(sql, [email], async (err, result) => {

        if (err) {
            console.log("LOGIN ERROR:", err);

            return res.status(500).json({
                message: "Database error"
            });
        }

        if (result.length === 0) {
            return res.status(401).json({
                message: "User not found"
            });
        }

        try {

            const user = result[0];

            const isMatch = await bcrypt.compare(
                password,
                user.password
            );

            if (!isMatch) {
                return res.status(401).json({
                    message: "Invalid password"
                });
            }

            const token = jwt.sign(
                {
                    id: user.id,
                    email: user.email
                },
                process.env.JWT_SECRET,
                {
                    expiresIn: '1h'
                }
            );

            res.status(200).json({

                message: "Login successful!",

                token: token,

                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email
                }

            });

        } catch (error) {

            console.log("LOGIN SERVER ERROR:", error);

            res.status(500).json({
                message: "Login failed"
            });

        }

    });

});


// ==================================
// CREATE BLOG API (PROTECTED)
// ==================================

app.post('/api/blogs', authMiddleware, (req, res) => {

    const { title, excerpt, category, content, author } = req.body;

    const authorEmail = req.user.email;

    if (!title || !excerpt || !category || !content || !author) {
        return res.status(400).json({
            message: "All blog fields are required"
        });
    }

    const sql = `
        INSERT INTO blogs
        (title, excerpt, category, content, author, author_email)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [title, excerpt, category, content, author, authorEmail],
        (err, result) => {

            if (err) {
                console.log("CREATE BLOG ERROR:", err);

                return res.status(500).json({
                    message: "Blog creation failed"
                });
            }

            res.status(201).json({
                message: "Blog created successfully!",
                blogId: result.insertId
            });

        }
    );

});


// ==================================
// GET ALL BLOGS API (PUBLIC)
// ==================================

app.get('/api/blogs', (req, res) => {

    console.log("GET ALL BLOGS API CALLED");

    const sql = "SELECT * FROM blogs ORDER BY created_at DESC";

    db.query(sql, (err, result) => {

        if (err) {

            console.log("========== FETCH BLOGS ERROR ==========");
            console.log("Error Code:", err.code);
            console.log("Error Message:", err.sqlMessage || err.message);
            console.log("=======================================");

            return res.status(500).json({
                message: "Unable to fetch blogs",
                errorCode: err.code,
                errorDetails: err.sqlMessage || err.message
            });

        }

        console.log("BLOGS FETCHED SUCCESSFULLY:", result.length);

        res.status(200).json(result);

    });

});


// ==================================
// GET MY BLOGS API (PROTECTED)
// ==================================

app.get('/api/my-blogs', authMiddleware, (req, res) => {

    const email = req.user.email;

    const sql = `
        SELECT * FROM blogs
        WHERE author_email = ?
        ORDER BY created_at DESC
    `;

    db.query(sql, [email], (err, result) => {

        if (err) {

            console.log("FETCH MY BLOGS ERROR:", err);

            return res.status(500).json({
                message: "Unable to fetch your blogs"
            });

        }

        res.status(200).json(result);

    });

});


// ==================================
// GET SINGLE BLOG API
// ==================================

app.get('/api/blogs/:id', (req, res) => {

    const { id } = req.params;

    const sql = "SELECT * FROM blogs WHERE id = ?";

    db.query(sql, [id], (err, result) => {

        if (err) {

            console.log("SINGLE BLOG ERROR:", err);

            return res.status(500).json({
                message: "Database error"
            });

        }

        if (result.length === 0) {

            return res.status(404).json({
                message: "Blog not found"
            });

        }

        res.status(200).json(result[0]);

    });

});


// ==================================
// UPDATE BLOG API (PROTECTED)
// ==================================

app.put('/api/blogs/:id', authMiddleware, (req, res) => {

    const { id } = req.params;

    const { title, excerpt, category, content } = req.body;

    const email = req.user.email;

    const sql = `
        UPDATE blogs
        SET title = ?, excerpt = ?, category = ?, content = ?
        WHERE id = ? AND author_email = ?
    `;

    db.query(
        sql,
        [title, excerpt, category, content, id, email],
        (err, result) => {

            if (err) {

                console.log("UPDATE BLOG ERROR:", err);

                return res.status(500).json({
                    message: "Blog update failed"
                });

            }

            if (result.affectedRows === 0) {

                return res.status(404).json({
                    message: "Blog not found or access denied"
                });

            }

            res.status(200).json({
                message: "Blog updated successfully!"
            });

        }
    );

});


// ==================================
// DELETE BLOG API (PROTECTED)
// ==================================

app.delete('/api/blogs/:id', authMiddleware, (req, res) => {

    const { id } = req.params;

    const email = req.user.email;

    const sql = `
        DELETE FROM blogs
        WHERE id = ? AND author_email = ?
    `;

    db.query(sql, [id, email], (err, result) => {

        if (err) {

            console.log("DELETE BLOG ERROR:", err);

            return res.status(500).json({
                message: "Blog deletion failed"
            });

        }

        if (result.affectedRows === 0) {

            return res.status(404).json({
                message: "Blog not found or access denied"
            });

        }

        res.status(200).json({
            message: "Blog deleted successfully!"
        });

    });

});


// ==================================
// SERVER START
// ==================================

app.listen(PORT, () => {

    console.log(`Server running on port ${PORT}`);

});