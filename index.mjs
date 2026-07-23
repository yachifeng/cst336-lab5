import express from 'express';
import mysql from 'mysql2/promise';

const app = express();
const port = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.use(express.static('public'));

// Database connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'quotes',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Home route
app.get('/', async (req, res) => {
  try {
    let categorySql = "SELECT DISTINCT category FROM q_quotes ORDER BY category";
    let authorSql = "SELECT authorId, firstName, lastName FROM q_authors ORDER BY lastName";

    const [categories] = await pool.query(categorySql);
    const [authors] = await pool.query(authorSql);

    res.render("index", { categories, authors });
  } catch (err) {
    console.error(err);
    res.status(500).send("Database error");
  }
});

// API route for author info modal
app.get('/api/author/:id', async (req, res) => {
  let authorId = req.params.id;
  let sql = "SELECT * FROM q_authors WHERE authorId = ?";

  try {
    const [rows] = await pool.query(sql, [authorId]);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// Search by keyword
app.get('/searchByKeyword', async (req, res) => {
  let keyword = req.query.keyword;
  let sql = `SELECT q_quotes.authorId, firstName, lastName, quote, likes
             FROM q_quotes
             JOIN q_authors ON q_quotes.authorId = q_authors.authorId
             WHERE quote LIKE ?`;
  let sqlParams = [`%${keyword}%`];

  try {
    const [rows] = await pool.query(sql, sqlParams);
    res.render("results", { quotes: rows });
  } catch (err) {
    console.error(err);
    res.status(500).send("Database error");
  }
});

// Search by author
app.get('/searchByAuthor', async (req, res) => {
  let authorId = req.query.authorId;
  let sql = `SELECT q_quotes.authorId, firstName, lastName, quote, likes
             FROM q_quotes
             JOIN q_authors ON q_quotes.authorId = q_authors.authorId
             WHERE q_quotes.authorId = ?`;

  try {
    const [rows] = await pool.query(sql, [authorId]);
    res.render("results", { quotes: rows });
  } catch (err) {
    console.error(err);
    res.status(500).send("Database error");
  }
});

// Search by category
app.get('/searchByCategory', async (req, res) => {
  let category = req.query.category;
  let sql = `SELECT q_quotes.authorId, firstName, lastName, quote, likes
             FROM q_quotes
             JOIN q_authors ON q_quotes.authorId = q_authors.authorId
             WHERE category = ?`;

  try {
    const [rows] = await pool.query(sql, [category]);
    res.render("results", { quotes: rows });
  } catch (err) {
    console.error(err);
    res.status(500).send("Database error");
  }
});

// Search by likes range
app.get('/searchByLikes', async (req, res) => {
  let min = req.query.minLikes;
  let max = req.query.maxLikes;
  let sql = `SELECT q_quotes.authorId, firstName, lastName, quote, likes
             FROM q_quotes
             JOIN q_authors ON q_quotes.authorId = q_authors.authorId
             WHERE likes BETWEEN ? AND ?`;

  try {
    const [rows] = await pool.query(sql, [min, max]);
    res.render("results", { quotes: rows });
  } catch (err) {
    console.error(err);
    res.status(500).send("Database error");
  }
});

// Start server
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});