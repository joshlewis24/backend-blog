const fs = require("fs").promises;
const path = require("path");
const DB_PATH = path.join(__dirname, "..", "db.json");

async function readDB() {
  try {
    const raw = await fs.readFile(DB_PATH, "utf-8");
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === "ENOENT") {
      await fs.writeFile(DB_PATH, JSON.stringify({ blogs: [] }, null, 2));
      return { blogs: [] };
    }
    throw err;
  }
}

async function writeDB(data) {
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2));
}

module.exports = { readDB, writeDB };
