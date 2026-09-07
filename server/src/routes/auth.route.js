const express = require('express');

const router = express.Router();

router.get("/login" , (req, res) => {
    res.send("<h1>LOGIN</h1>");
})

router.get("/signup" , (req, res) => {
    res.send("<h1>SIGNUP</h1>");
})

router.get("/logout" , (req, res) => {
    res.send("<h1>LOGOUT</h1>");
})

module.exports = router;