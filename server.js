const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Helper function to read data
function readData() {
    if (!fs.existsSync(DATA_FILE)) {
        const initialData = {
            balance: 25000.50,
            transactions: [
                { id: 1, title: "car service", amount: 10000, type: "credit", date: "Just now" },
                { id: 2, title: "Freelance Fee", amount: 3000, type: "credit", date: "Just now" },
                { id: 3, title: "Dinner", amount: 500, type: "debit", date: "Just now" }
            ]
        };
        fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2));
    }
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

// Helper function to write data
function writeData(data) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// 1. Get Account Info
app.get('/api/account', (req, res) => {
    const data = readData();
    res.json(data);
});

// 2. Add New Transaction API
app.post('/api/transaction', (req, res) => {
    const { title, amount, type } = req.body;
    
    if (!title || !amount || !type) {
        return res.status(400).json({ error: "Invalid data" });
    }

    const data = readData();
    const numericAmount = parseFloat(amount);

    if (type === 'credit') {
        data.balance += numericAmount;
    } else {
        data.balance -= numericAmount;
    }

    const newTx = {
        id: Date.now(),
        title,
        amount: numericAmount,
        type,
        date: "Just now"
    };

    data.transactions.unshift(newTx);
    writeData(data);

    res.json({ success: true, balance: data.balance, transaction: newTx });
});

// 3. Delete Transaction API
app.delete('/api/transaction/:id', (req, res) => {
    const { id } = req.params;
    const data = readData();

    const txToDelete = data.transactions.find(t => t.id == id);
    if (!txToDelete) {
        return res.status(404).json({ error: "Transaction not found" });
    }

    if (txToDelete.type === 'credit') {
        data.balance -= txToDelete.amount;
    } else {
        data.balance += txToDelete.amount;
    }

    data.transactions = data.transactions.filter(t => t.id != id);

    writeData(data);
    res.json({ success: true, balance: data.balance });
});

app.listen(PORT, () => {
    console.log(`🚀 FinTech Backend running at http://localhost:${PORT}`);
});