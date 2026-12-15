require('dotenv').config();

const mysql = require('mysql2');

const db = mysql.createPool({

    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0

});

// Test Database Connection
db.getConnection((err, connection) => {

    if (err) {
        console.log("Database connection failed:", err);
        return;
    }

    console.log("MySQL Connected Successfully!");

    connection.release();

});

module.exports = db;