const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const userModel = require("../models/userModel");

const SALT_ROUNDS = 10;

const createToken = (user) => {
    return jwt.sign(
        { id: user.id, name: user.name, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || "1h" }
    );
};

const publicUser = (user) => ({
    id: user.id,
    name: user.name,
    email: user.email
});

const register = async (req, res) => {
    const name = req.body.name.trim();
    const email = req.body.email.trim().toLowerCase();

    try {
        const passwordHash = await bcrypt.hash(req.body.password, SALT_ROUNDS);

        userModel.createUser({ name, email, passwordHash }, (err, result) => {
            if (err) {
                if (err.code === "ER_DUP_ENTRY") {
                    return res.status(409).json({
                        message: "An account with this email already exists"
                    });
                }
                return res.status(500).json({
                    message: "Error creating account"
                });
            }

            const user = { id: result.insertId, name, email };

            res.status(201).json({
                token: createToken(user),
                user: publicUser(user)
            });
        });
    } catch (err) {
        res.status(500).json({
            message: "Error creating account"
        });
    }
};

const login = (req, res) => {
    const email = String(req.body.email).trim().toLowerCase();
    const password = String(req.body.password);

    userModel.findUserByEmail(email, async (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Error logging in"
            });
        }

        const user = results[0];
        const passwordMatches = user && (await bcrypt.compare(password, user.password_hash));

        // Same message for "no such email" and "wrong password",
        // so the API does not reveal which emails have accounts.
        if (!passwordMatches) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        res.status(200).json({
            token: createToken(user),
            user: publicUser(user)
        });
    });
};

module.exports = {
    register,
    login
};
