const express = require("express");
const multer = require("multer");
const path = require("path");
const sqlite3 = require("sqlite3").verbose();

const app = express();


// Serve frontend files
app.use(express.static("public"));

app.use(express.json());


// Database

const db = new sqlite3.Database(path.join(__dirname, "printhub.db"));

// Create table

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



// Home page

app.get("/",(req,res)=>{

    res.sendFile(
        path.join(__dirname,"public","index.html")
    );

});




// Upload settings

const storage = multer.diskStorage({

    destination:function(req,file,cb){

        cb(null,"uploads/");

    },


    filename:function(req,file,cb){

        cb(null,Date.now()+"-"+file.originalname);

    }

});


const upload = multer({storage});




// Upload document and save order

app.post("/upload", upload.single("document"), (req,res)=>{

console.log(req.body);
console.log(req.file);
    let orderId =
    "PH" + Math.floor(100000 + Math.random()*900000);


    let fileName = req.file.filename;


    let printType = req.body.printType || "Black & White";


    let pages = req.body.pages || 1;


    let copies = req.body.copies || 1;


    console.log(req.body);

let amount = req.body.amount || 0;


    db.run(

        `INSERT INTO orders
        (orderId,fileName,printType,pages,copies,amount,status)
        VALUES(?,?,?,?,?,?,?)`,

        [

            orderId,

            fileName,

            printType,

            pages,

            copies,

            amount,

            "Printing"

        ],


        function(err){


            if(err){

                console.log(err);

                res.status(500).send("Database Error");

            }

            else{


                console.log("Order Saved:",orderId);


                res.send("Uploaded Successfully");


            }


        }

    );


});




// Send orders to admin dashboard

app.get("/orders",(req,res)=>{


    db.all(

        "SELECT * FROM orders",

        [],


        (err,rows)=>{


            if(err){

                res.status(500).send(err);

            }

            else{

                res.json(rows);

            }


        }

    );


});




// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {

    console.log(`Server running on port ${PORT}`);

});