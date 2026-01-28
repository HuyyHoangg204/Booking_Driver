import mysql from "mysql2/promise";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, "../.env") });

async function createDb() {
  try {
    // Connect without selecting a database
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || "localhost",
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASS || "root",
    });

    const dbName = process.env.DB_NAME || "safeway";

    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
    console.log(`✅ Database '${dbName}' check/creation completed.`);

    await connection.end();
  } catch (error) {
    console.error("❌ Error initializing database:", error);
    process.exit(1);
  }
}

createDb();
