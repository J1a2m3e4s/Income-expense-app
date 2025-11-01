const mysql = require('mysql2');

const pool = mysql.createPool({
  host: 'localhost',      // or your MySQL server IP
  user: 'root',           // your MySQL username
  password: 'Slime0083',           // your MySQL password
  database: 'income_expense_db'
});

module.exports = pool.promise();