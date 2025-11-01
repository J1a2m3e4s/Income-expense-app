const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const mysql = require("mysql2/promise");

const app = express();
app.use(cors());
app.use(bodyParser.json());

const PORT = 4000;

// MySQL connection pool
const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "Slime0083",
  database: "income_expense_db",
});

// Test route
app.get("/", (req, res) => res.send("Backend is running"));

// GET all entries with optional month filter
app.get("/api/entries", async (req, res) => {
  try {
    const { month } = req.query; // Get month from query string (?month=2024-11)
    
    let query = "SELECT id, type, title, amount, date, created_at, updated_at FROM entries";
    let params = [];
    
    // Add month filter if provided
    if (month) {
      query += " WHERE DATE_FORMAT(date, '%Y-%m') = ?";
      params.push(month);
    }
    
    query += " ORDER BY date DESC, created_at DESC";
    
    const [rows] = await db.execute(query, params);
    res.json(rows);
  } catch (err) {
    console.error("Error fetching entries:", err);
    res.status(500).json({ error: err.message });
  }
});

// POST new entry
app.post("/api/entries", async (req, res) => {
  const { type, title, amount, date } = req.body;
  if (!type || !title || !amount || !date) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  try {
    const [result] = await db.execute(
      "INSERT INTO entries (type, title, amount, date) VALUES (?, ?, ?, ?)",
      [type, title, amount, date]
    );

    const [rows] = await db.execute(
      "SELECT * FROM entries WHERE id = ?",
      [result.insertId]
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    console.error("Error adding entry:", err);
    res.status(500).json({ error: err.message });
  }
});

// PUT update entry
app.put("/api/entries/:id", async (req, res) => {
  const { id } = req.params;
  const { type, title, amount, date } = req.body;

  try {
    await db.execute(
      "UPDATE entries SET type=?, title=?, amount=?, date=? WHERE id=?",
      [type, title, amount, date, id]
    );

    const [rows] = await db.execute("SELECT * FROM entries WHERE id = ?", [id]);
    res.json(rows[0]);
  } catch (err) {
    console.error("Error updating entry:", err);
    res.status(500).json({ error: err.message });
  }
});

// DELETE entry
app.delete("/api/entries/:id", async (req, res) => {
  const { id } = req.params;

  try {
    await db.execute("DELETE FROM entries WHERE id=?", [id]);
    res.json({ message: "Deleted successfully" });
  } catch (err) {
    console.error("Error deleting entry:", err);
    res.status(500).json({ error: err.message });
  }
});

// Start server
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));