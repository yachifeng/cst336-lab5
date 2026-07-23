// Search by keyword route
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

// Search by author route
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

// Search by category route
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

// Search by likes range route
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