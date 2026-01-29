// backend/config/db.js
import mysql from "mysql2/promise";

const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "FastCar$88Moon",
  database: "smartlease",
});

export default pool;
