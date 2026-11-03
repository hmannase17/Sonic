export const authenticateUser = (req, res, next) => {

    // const token = req.cookies.token;

    // if (!token) {
    //     return res.status(401).json({
    //         success: false,
    //         message: "Please login first"
    //     });
    // }

    // Verify JWT here

    next();
};

