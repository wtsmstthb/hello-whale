const express = require('express');
const { Pool } = require('pg');

const app = express();

const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: 5432,
});

app.get('/', async (req, res) => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS visits (
        id SERIAL PRIMARY KEY,
        count INT NOT NULL
      )
    `);

    const existing = await pool.query('SELECT * FROM visits LIMIT 1');

    let count;
    if (existing.rows.length === 0) {
      count = 1;
      await pool.query('INSERT INTO visits (count) VALUES ($1)', [count]);
    } else {
      count = existing.rows[0].count + 1;
      await pool.query('UPDATE visits SET count = $1 WHERE id = $2', [count, existing.rows[0].id]);
    }

    res.send(`<h1>Hello Bana</h1><p>This page has been visited ${count} times.</p>`);
  } catch (err) {
    res.status(500).send('Error: ' + err.message);
  }
});

app.listen(3000, () => console.log('Server running on port 3000'));