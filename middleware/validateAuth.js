const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

const checkEmailAndPassword = (email, password) => {
    if (typeof email !== "string" || !EMAIL_PATTERN.test(email.trim())) {
        return "A valid email is required";
    }

    if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) {
        return `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;
    }

    return null;
};

const validateRegister = (req, res, next) => {
    const { name, email, password } = req.body;

    if (typeof name !== "string" || name.trim() === "") {
        return res.status(400).json({
            message: "Name is required"
        });
    }

    const error = checkEmailAndPassword(email, password);
    if (error) {
        return res.status(400).json({ message: error });
    }

    next();
};

const validateLogin = (req, res, next) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: "Email and password are required"
        });
    }

    next();
};

module.exports = {
    validateRegister,
    validateLogin
};
