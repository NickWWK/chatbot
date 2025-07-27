import express from "express";
import mongoose from "mongoose";
import shoprouter from "./routers/shoproutes.js";
import productrouter from "./routers/productroutes.js";
import qnarouter from "./routers/qnaroutes.js";
import { authenticate } from "./user-login.js";
import jwt from "jsonwebtoken";


// connect database
mongoose.connect("mongodb://localhost:27017/supermarketDB", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
});

// <----------------------Routes----------------------------->

const app = express();
app.use(express.json());
app.use("/", shoprouter, productrouter, qnarouter);

// <---------------------- Login ------------------------------------>

app.post("/login", authenticate, (req, res) => {
    const token = jwt.sign(req.user, "secret_key", { "expiresIn": "30d" });
    res.json({ token });
});



let server = app.listen(3000, () => {
    let host = server.address().address;
    let port = server.address().port;
    console.log(`Please visit the website http://${host}:${port}`);
});