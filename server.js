const express = require("express");
const multer = require("multer");
const path = require("path");
const sqlite3 = require("sqlite3").verbose();
const QRCode = require("qrcode");

const app = express();

app.use(express.static("public"));
app.use(express.json());

// ================= DATABASE =================

const db = new sqlite3.Database(path.join(__dirname, "printhub.db"));

db.run(`
CREATE TABLE IF NOT EXISTS orders(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    orderId TEXT,
    fileName TEXT,
    printType TEXT,
    pages INTEGER,
    copies INTEGER,
    amount INTEGER,
    status TEXT
)
`);

// ================= HOME =================

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// ================= FILE UPLOAD =================

const storage = multer.diskStorage({

    destination: function (req, file, cb) {
        cb(null, "uploads/");
    },

    filename: function (req, file, cb) {
        cb(null, Date.now() + "-" + file.originalname);
    }

});

const upload = multer({ storage });

// ================= UPLOAD =================

app.post("/upload", upload.single("document"), (req, res) => {

    const orderId =
        "PH" + Math.floor(100000 + Math.random() * 900000);

    const fileName = req.file.filename;

    db.run(

        `INSERT INTO orders
        (orderId,fileName,printType,pages,copies,amount,status)
        VALUES(?,?,?,?,?,?,?)`,

        [
            orderId,
            fileName,
            "",
            0,
            0,
            0,
            "Waiting for Payment"
        ],

        function (err) {

            if (err) {

                console.log(err);
                return res.status(500).send("Database Error");

            }

            console.log("Order Saved:", orderId);

            res.send("Uploaded Successfully");

        }

    );

});

// ================= ALL ORDERS =================

app.get("/orders", (req, res) => {

    db.all(

        "SELECT * FROM orders",

        [],

        (err, rows) => {

            if (err) {

                res.status(500).send(err);

            } else {

                res.json(rows);

            }

        }

    );

});

// ================= LATEST ORDER =================

app.get("/latest-order", (req, res) => {

    db.get(

        "SELECT * FROM orders ORDER BY id DESC LIMIT 1",

        [],

        (err, row) => {

            if (err) {

                res.status(500).send(err);

            } else {

                res.json(row || {});

            }

        }

    );

});

// ================= UPDATE ORDER =================

app.post("/update-order", (req, res) => {

    const {

        printType,
        pages,
        copies,
        amount

    } = req.body;

    db.run(

        `UPDATE orders
        SET
        printType=?,
        pages=?,
        copies=?,
        amount=?,
        status=?
        WHERE id=(
            SELECT id
            FROM orders
            ORDER BY id DESC
            LIMIT 1
        )`,

        [

            printType,
            pages,
            copies,
            amount,
            "Ready for Payment"

        ],

        function (err) {

            if (err) {

                console.log(err);

                return res.status(500).send("Database Error");

            }

            console.log("Order Updated");

            res.send("Order Updated");

        }

    );

});

// ================= GENERATE QR =================

const uploadURL = "http://192.168.0.178:3000/upload.html";

QRCode.toFile(

    path.join(__dirname, "public", "upload-qr.png"),

    uploadURL,

    function (err) {

        if (err) {

            console.log(err);

        } else {

            console.log("Upload QR Code Generated Successfully!");

        }

    }

);

// ================= SERVER =================

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {

    console.log(`Server running on port ${PORT}`);

});