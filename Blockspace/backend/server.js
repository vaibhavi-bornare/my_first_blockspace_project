const express = require('express');
const cors = require('cors');
require('dotenv').config();

const db = require('./db');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = 5000;

// MIDDLEWARE
app.use(cors());
app.use(express.json());


// HOME API
app.get('/', (req, res) => {
    res.send("Welcome to Blockspace Backend!");
});


// REGISTRATION API
app.post('/api/register', async (req, res) => {

    try {

        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters"
            });
        }

        const [existingUser] = await db.promise().query(
            "SELECT * FROM users WHERE email = ?",
            [email]
        );

        if (existingUser.length > 0) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await db.promise().query(
            "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
            [name, email, hashedPassword]
        );

        res.status(201).json({
            message: "Registration successful!",
            user: { name, email }
        });

    } catch (error) {

        console.log("Registration Error:", error);

        res.status(500).json({
            message: "Registration failed!"
        });

    }

});


// LOGIN API
app.post('/api/login', async (req, res) => {

    try {

        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const [users] = await db.promise().query(
            "SELECT * FROM users WHERE email = ?",
            [email]
        );

        if (users.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const user = users[0];

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        res.status(200).json({
            message: "Login successful!",
            user: {
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {

        console.log("Login Error:", error);

        res.status(500).json({
            message: "Login failed!"
        });

    }

});


// CREATE BLOG API
app.post('/api/blogs', async (req, res) => {

    try {

        const {
            title,
            excerpt,
            category,
            content,
            author,
            authorEmail
        } = req.body;

        if (!title || !excerpt || !category || !content || !authorEmail) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const [result] = await db.promise().query(
            `INSERT INTO blogs
            (title, excerpt, category, content, author, author_email)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [title, excerpt, category, content, author, authorEmail]
        );

        const [blogs] = await db.promise().query(
            "SELECT * FROM blogs WHERE id = ?",
            [result.insertId]
        );

        res.status(201).json({
            message: "Blog published successfully!",
            blog: blogs[0]
        });

    } catch (error) {

        console.log("Create Blog Error:", error);

        res.status(500).json({
            message: "Blog publishing failed!"
        });

    }

});


// GET ALL BLOGS API
app.get('/api/blogs', async (req, res) => {

    try {

        const [blogs] = await db.promise().query(
            "SELECT * FROM blogs ORDER BY created_at DESC"
        );

        res.status(200).json({
            blogs: blogs
        });

    } catch (error) {

        console.log("Get Blogs Error:", error);

        res.status(500).json({
            message: "Failed to fetch blogs!"
        });

    }

});


// GET SINGLE BLOG API
app.get('/api/blogs/:id', async (req, res) => {

    try {

        const blogId = req.params.id;

        const [blogs] = await db.promise().query(
            "SELECT * FROM blogs WHERE id = ?",
            [blogId]
        );

        if (blogs.length === 0) {
            return res.status(404).json({
                message: "Blog not found!"
            });
        }

        res.status(200).json({
            blog: blogs[0]
        });

    } catch (error) {

        console.log("Get Single Blog Error:", error);

        res.status(500).json({
            message: "Failed to fetch blog!"
        });

    }

});


// UPDATE BLOG API
app.put('/api/blogs/:id', async (req, res) => {

    try {

        const {
            title,
            excerpt,
            category,
            content,
            authorEmail
        } = req.body;

        const blogId = req.params.id;

        if (!title || !excerpt || !category || !content || !authorEmail) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const [result] = await db.promise().query(
            `UPDATE blogs
            SET title = ?, excerpt = ?, category = ?, content = ?
            WHERE id = ? AND author_email = ?`,
            [title, excerpt, category, content, blogId, authorEmail]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Blog not found!"
            });
        }

        res.status(200).json({
            message: "Blog updated successfully!"
        });

    } catch (error) {

        console.log("Update Blog Error:", error);

        res.status(500).json({
            message: "Blog update failed!"
        });

    }

});


// DELETE BLOG API
app.delete('/api/blogs/:id', async (req, res) => {

    try {

        const { authorEmail } = req.body;
        const blogId = req.params.id;

        if (!authorEmail) {
            return res.status(400).json({
                message: "Author email is required"
            });
        }

        const [result] = await db.promise().query(
            "DELETE FROM blogs WHERE id = ? AND author_email = ?",
            [blogId, authorEmail]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Blog not found!"
            });
        }

        res.status(200).json({
            message: "Blog deleted successfully!"
        });

    } catch (error) {

        console.log("Delete Blog Error:", error);

        res.status(500).json({
            message: "Blog deletion failed!"
        });

    }

});


// START SERVER
app.listen(PORT, () => {

    console.log(`Server running on port ${PORT}`);

});