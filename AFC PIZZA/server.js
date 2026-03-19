const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// --- API Routes ---

// Submit a new order
app.post('/api/order', (req, res) => {
    const { name, phone, items, total } = req.body;
    
    if (!name || !phone || !items || !total) {
        return res.status(400).json({ error: 'Missing required order fields' });
    }
    
    // Store items as a JSON string
    const itemsJson = JSON.stringify(items);
    
    const sql = `INSERT INTO orders (customer_name, customer_phone, total_amount, items) VALUES (?, ?, ?, ?)`;
    db.run(sql, [name, phone, total, itemsJson], function(err) {
        if (err) {
            console.error(err.message);
            return res.status(500).json({ error: 'Failed to save order' });
        }
        res.status(201).json({ 
            message: 'Order placed successfully!', 
            orderId: this.lastID 
        });
    });
});

// Submit a contact message (optional feature addition)
app.post('/api/contact', (req, res) => {
    const { name, email, message } = req.body;
    
    if (!name || !message) {
        return res.status(400).json({ error: 'Name and message are required' });
    }
    
    const sql = `INSERT INTO messages (name, email, message) VALUES (?, ?, ?)`;
    db.run(sql, [name, email, message], function(err) {
        if (err) {
            console.error(err.message);
            return res.status(500).json({ error: 'Failed to save message' });
        }
        res.status(201).json({ 
            message: 'Message sent successfully!',
            messageId: this.lastID
        });
    });
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
