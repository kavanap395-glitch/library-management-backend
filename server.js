const express = require("express");
const cors = require("cors");
const path = require("path");
const { connectDB, getDB } = require("./db");

const app = express();
app.use(cors());
app.use(express.json());

// Serve frontend
app.use(express.static(path.join(__dirname, "public")));

/* =========================
   START SERVER
========================= */
async function startServer() {
    await connectDB();

    /* ===== DASHBOARD ===== */
    app.get("/api/dashboard", async (req, res) => {
        const db = getDB();

        const totalBooks = await db.collection("books").countDocuments();
        const issuedBooks = await db.collection("issued").countDocuments();
        const returnedBooks = await db.collection("returned").countDocuments();

        res.json({ totalBooks, issuedBooks, returnedBooks });
    });

    /* ===== MANAGE BOOKS ===== */
    app.post("/api/books", async (req, res) => {
        const db = getDB();
        const book = req.body;

        await db.collection("books").insertOne(book);
        res.json({ message: "Book Added" });
    });

    app.get("/api/books", async (req, res) => {
        const db = getDB();
        const books = await db.collection("books").find().toArray();
        res.json(books);
    });

    app.delete("/api/books/:id", async (req, res) => {
        const db = getDB();
        const { ObjectId } = require("mongodb");

        await db.collection("books").deleteOne({ _id: new ObjectId(req.params.id) });
        res.json({ message: "Book Deleted" });
    });

    /* ===== ISSUE BOOK ===== */
    app.post("/api/issue", async (req, res) => {
        const db = getDB();
        await db.collection("issued").insertOne(req.body);
        res.json({ message: "Book Issued" });
    });

    app.get("/api/issue", async (req, res) => {
        const db = getDB();
        const data = await db.collection("issued").find().toArray();
        res.json(data);
    });

    /* ===== RETURN BOOK ===== */
    app.post("/api/return", async (req, res) => {
        const db = getDB();

        let data = req.body;

        // Fine calculation
        let fine = 0;
        let returnD = new Date(data.returnDate);
        let dueD = new Date(data.dueDate);

        if (returnD > dueD) {
            let days = Math.ceil((returnD - dueD) / (1000 * 60 * 60 * 24));
            fine = days * 10;
        }

        data.fine = fine;

        await db.collection("returned").insertOne(data);

        res.json({ message: "Book Returned", fine });
    });

    app.get("/api/return", async (req, res) => {
        const db = getDB();
        const data = await db.collection("returned").find().toArray();
        res.json(data);
    });

    /* ===== REPORTS ===== */
    app.get("/api/reports", async (req, res) => {
        const db = getDB();

        const books = await db.collection("books").countDocuments();
        const issued = await db.collection("issued").countDocuments();
        const returned = await db.collection("returned").countDocuments();

        const returnedData = await db.collection("returned").find().toArray();

        let totalFine = 0;
        returnedData.forEach(r => totalFine += r.fine || 0);

        res.json({
            books,
            issued,
            returned,
            totalFine,
            returnedData
        });
    });

    /* ===== START SERVER ===== */
    app.listen(3000, () => {
        console.log("🚀 Server running on http://localhost:3000");
    });
}

startServer();