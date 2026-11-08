const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateLogin = (req, res, next) => {
    const { username, email, password } = req.body;

    // Normalize inputs
    if (typeof username === "string") req.body.username = username.trim();
    if (typeof email === "string") req.body.email = email.trim().toLowerCase();

    const { username: user, email: mail } = req.body;

    if (!user && !mail) {
        return res.status(400).json({
            success: false,
            message: "Enter either Username or Email"
        });
    }

    if (user) {
        if (typeof user !== "string" || !usernameRegex.test(user)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Username"
            });
        }
    } 
    else if (mail) {
        if (typeof mail !== "string" || !emailRegex.test(mail)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Email"
            });
        }
    }

    if (typeof password !== "string" || password.length < 6) {
        return res.status(400).json({
            success: false,
            message: "Password must contain at least 6 characters"
        });
    }

    next();
};

export const validateSignUp = (req, res, next) => {
    const { username, email, password } = req.body;

    if (typeof username === "string") req.body.username = username.trim();
    if (typeof email === "string") req.body.email = email.trim().toLowerCase();

    const { username: user, email: mail } = req.body;

    if (typeof user !== "string" || !usernameRegex.test(user)) {
        return res.status(400).json({
            success: false,
            message: "Username must be 3-20 characters and contain only letters, numbers or underscores"
        });
    }

    if (typeof mail !== "string" || !emailRegex.test(mail)) {
        return res.status(400).json({
            success: false,
            message: "Invalid Email"
        });
    }

    if (typeof password !== "string" || password.length < 6) {
        return res.status(400).json({
            success: false,
            message: "Password must contain at least 6 characters"
        });
    }

    next();
};

export const validateLeaveRoom = (req, res, next) => {
    
};
