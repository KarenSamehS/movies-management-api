const app = require("./app");

const PORT = 3000;
const db = require("./config/db");

if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is missing. Add it to your .env file.");
    process.exit(1);
}

db.connect((err) => {
    if (err) {
        console.error("Database connection failed:", err);
        return;
    }

    console.log("Connected to MySQL successfully!");

    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
});


