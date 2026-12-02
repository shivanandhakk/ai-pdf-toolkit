require("dotenv").config();
const { Client } = require("pg");

async function main() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  console.log("Connected to the database!");

  await client.query("CREATE EXTENSION IF NOT EXISTS vector");

  const result = await client.query(
    "SELECT extversion FROM pg_extension WHERE extname = 'vector'"
  );
  console.log("pgvector version:", result.rows[0].extversion);

  await client.end();
}

main().catch((err) => {
  console.error("Error:", err.message);
});