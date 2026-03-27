const express = require("express");
const cors = require("cors");
const path = require("path");
const { connectDB, getDB } = require("./db");

const app = express();

app.use(cors({ origin: "*" }));
app.use(express.json());

// Serve frontend
app.use(express.static(path.join(__dirname, "public")));

async function startServer() {
    await connectDB();

    /* DASHBOARD */
    app.get("/api/dashboard", async (req, res) => {
        const db = getDB();
        res.json({
            totalBooks: await db.collection("books").countDocuments(),
            issuedBooks: await db.collection("issued").countDocuments(),
            returnedBooks: await db.collection("returned").countDocuments()
        });
    });

    /* BOOKS */
    app.post("/api/books", async (req, res) => {
        const db = getDB();
        await db.collection("books").insertOne(req.body);
        res.json({ message: "Book Added" });
    });

    app.get("/api/books", async (req, res) => {
        const db = getDB();
        res.json(await db.collection("books").find().toArray());
    });

    app.delete("/api/books/:id", async (req, res) => {
        const db = getDB();
        const { ObjectId } = require("mongodb");
        await db.collection("books").deleteOne({ _id: new ObjectId(req.params.id) });
        res.json({ message: "Deleted" });
    });

    /* ISSUE */
    app.post("/api/issue", async (req, res) => {
        const db = getDB();
        await db.collection("issued").insertOne(req.body);
        res.json({ message: "Issued" });
    });

    app.get("/api/issue", async (req, res) => {
        const db = getDB();
        res.json(await db.collection("issued").find().toArray());
    });

    /* RETURN */
    app.post("/api/return", async (req, res) => {
        const db = getDB();
        let data = req.body;

        let fine = 0;
        if (new Date(data.returnDate) > new Date(data.dueDate)) {
            fine = Math.ceil((new Date(data.returnDate) - new Date(data.dueDate)) / (1000*60*60*24)) * 10;
        }

        data.fine = fine;

        await db.collection("returned").insertOne(data);
        res.json({ fine });
    });

    app.get("/api/return", async (req, res) => {
        const db = getDB();
        res.json(await db.collection("returned").find().toArray());
    });

    /* REPORT */
    app.get("/api/reports", async (req, res) => {
        const db = getDB();

        const returned = await db.collection("returned").find().toArray();

        let totalFine = 0;
        returned.forEach(r => totalFine += r.fine || 0);

        res.json({
            books: await db.collection("books").countDocuments(),
            issued: await db.collection("issued").countDocuments(),
            returned: returned.length,
            totalFine
        });
    });

    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => console.log("🚀 Running on port " + PORT));
}

startServer();