// db.js
require("dotenv").config();
const { MongoClient } = require("mongodb");

const url = process.env.MONGO_URL;

// Create client
const client = new MongoClient(url);

let db = null;

// Connect to DB
async function connectDB() {
    try {
        await client.connect();
        db = client.db(); // uses DB from URL
        console.log("✅ MongoDB Connected Successfully");
    } catch (error) {
        console.error("❌ MongoDB Connection Error:", error.message);
        process.exit(1);
    }
}

// Get DB
function getDB() {
    if (!db) {
        throw new Error("❌ DB not connected. Call connectDB first.");
    }
    return db;
}

module.exports = { connectDB, getDB };