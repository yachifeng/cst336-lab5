import express from 'express';
import mysql from 'mysql2/promise';

const app = express();

// Set up view engine and static folder
app.set("view engine", "ejs");
app.use(express.static("public"));

// Enable URL
app.use(express.urlencoded({ extended: true }));

// Database connection pool
const pool = mysql.createPool({
  host: "sql3.freesqldatabase.com",
  user: "sql3833676",
  password: "c4qhTndQbW",
  database: "sql3833676",
  port: 3306,
  connectionLimit: 10,
  waitForConnections: true
});

// Home route
app.get('/', async (req, res) => {
  let authorSql = `SELECT authorId, firstName, lastName FROM q_authors ORDER BY lastName`;
  let categorySql = `SELECT DISTINCT category FROM q_quotes ORDER BY category`;

  try {
    const [authors] = await pool.query(authorSql);
    const [categories] = await pool.query(categorySql);
    res.render('index', { authors: authors, categories: categories });
  } catch (err) {
    console.error(err);
    res.status(500).send("Database error");
  }
});

// Search by keyword route
app.get('/searchByKeyword', async (req, res) => {
  let keyword = req.query.keyword;
  let sql = `SELECT authorId, firstName, lastName, quote, likes
             FROM q_quotes
             NATURAL JOIN q_authors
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

// Search by author route
app.get('/searchByAuthor', async (req, res) => {
  let authorId = req.query.authorId;
  let sql = `SELECT authorId, firstName, lastName, quote, likes
             FROM q_quotes
             NATURAL JOIN q_authors
             WHERE authorId = ?`;

  try {
    const [rows] = await pool.query(sql, [authorId]);
    res.render("results", { quotes: rows });
  } catch (err) {
    console.error(err);
    res.status(500).send("Database error");
  }
});

// Search by category route
app.get('/searchByCategory', async (req, res) => {
  let category = req.query.category;
  let sql = `SELECT authorId, firstName, lastName, quote, likes
             FROM q_quotes
             NATURAL JOIN q_authors
             WHERE category = ?`;

  try {
    const [rows] = await pool.query(sql, [category]);
    res.render("results", { quotes: rows });
  } catch (err) {
    console.error(err);
    res.status(500).send("Database error");
  }
});

// Search by likes range route
app.get('/searchByLikes', async (req, res) => {
  let min = req.query.minLikes;
  let max = req.query.maxLikes;
  let sql = `SELECT authorId, firstName, lastName, quote, likes
             FROM q_quotes
             NATURAL JOIN q_authors
             WHERE likes BETWEEN ? AND ?`;

  try {
    const [rows] = await pool.query(sql, [min, max]);
    res.render("results", { quotes: rows });
  } catch (err) {
    console.error(err);
    res.status(500).send("Database error");
  }
});

// Web API route to get author details by ID
app.get('/api/author/:id', async (req, res) => {
  let authorId = req.params.id;
  let sql = `SELECT * FROM q_authors WHERE authorId = ?`;

  try {
    const [rows] = await pool.query(sql, [authorId]);
    res.send(rows);
  } catch (err) {
    console.error(err);
    res.status(500).send({ error: "Database error" });
  }
});

// DB test route
app.get("/dbTest", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT CURDATE()");
    res.send(rows);
  } catch (err) {
    res.status(500).send("Database error: " + err.message);
  }
});

// Start server
app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});