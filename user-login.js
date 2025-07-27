import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

const app = express();
app.use(express.json());

const users = [{
    "id": "1001", "username": "Celeste", "password":
        "$2b$10$mim5bK.8vWt.9bau06G6LuTIAb27NjmhlWXrocdyzXMs00chVq3Vi"
}]

const authenticate = (req, res, next) => {
    const { username, password } = req.body;
    const user = users.find(u => u.username === username);
    if (user && bcrypt.compareSync(password, user.password)) {
        req.user = { "id": user.userid, "username": user.username };
        next();
    } else {
        res.status(401).json({ "message": "Invalid credentials" });
    }
};

const authorize = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (authHeader === undefined || authHeader === null) {
            return res.sendStatus(401);
        }
        const token = authHeader.split(" ")[1];
        if (token == null) return res.sendStatus(401);
        jwt.verify(token, "secret_key", (err, user) => {
            if (err) return res.sendStatus(403);
            req.user = user;
            next();
        });
    } catch (err) {
        console.log(err);
    }
};

export { authenticate, authorize }