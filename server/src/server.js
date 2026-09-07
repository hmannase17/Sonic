const express = require('express');
const dotenv = require('dotenv');

const authRoutes = require('./routes/auth.route');

const app = express();
dotenv.config();  // loads env file

const PORT = process.PORT || 3000 ;

app.listen(PORT, (req, res) => {
    console.log("hey, thanks for joining TWIN");
})

app.use('/api/auth', authRoutes);

app.get("/" , (req, res) => {
    console.log("USER visited"); // fix this and continue
    // console.log(authRoutes); // fix this and continue
    res.send("<h1>Hello</h1>");
    
})

