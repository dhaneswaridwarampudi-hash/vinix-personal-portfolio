
const express = require('express');
const path = require('path');
const { Database } = require('node:sqlite');

const app = express();
const PORT = 3000;

// Connect to SQLite database
const db = new Database(
    path.join(__dirname, 'portfolio.db')
);

// Create contact messages table
db.exec(`
    CREATE TABLE IF NOT EXISTS contact_messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        message TEXT NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
`);

// Middleware
app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Contact form API
app.post('/api/contact', (req, res) => {
    const { name, email, message } = req.body || {};

    if (
        typeof name !== 'string' ||
        typeof email !== 'string' ||
        typeof message !== 'string' ||
        !name.trim() ||
        !email.trim() ||
        !message.trim()
    ) {
        return res.status(400).json({
            error: 'Please complete all fields.'
        });
    }

    if (
        name.length > 100 ||
        email.length > 254 ||
        message.length > 2000
    ) {
        return res.status(400).json({
            error: 'One or more fields are too long.'
        });
    }

    try {
        const statement = db.prepare(`
            INSERT INTO contact_messages (name, email, message)
            VALUES (?, ?, ?)
        `);

        statement.run(
            name.trim(),
            email.trim(),
            message.trim()
        );

        res.status(201).json({
            message: 'Your message was saved successfully!'
        });

    } catch (error) {
        console.error('Database error:', error);

        res.status(500).json({
            error: 'Unable to save your message.'
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Portfolio server running at http://localhost:${PORT}`);
});
