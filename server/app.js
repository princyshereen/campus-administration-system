
require('dotenv').config();

const dns = require('node:dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

const express = require('express');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const studentRoutes = require("./routes/student.route.js");
const staffRoutes = require("./routes/staff.route.js");
const parentRoutes = require("./routes/parents.route.js");
const departmentRoutes = require("./routes/department.route.js");
const formSchemaRoutes = require("./routes/formSchema.route.js");
const authRoutes = require("./routes/auth.route.js");

const app = express();

if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET must be configured before starting the server.');
    process.exit(1);
}

// Middleware
const allowedOrigins = [
    'http://localhost:5173',
    'https://campus-administration-system.netlify.app'
];

app.use((req, res, next) => {
    const origin = req.get("Origin");

    if (allowedOrigins.includes(origin)) {
        res.setHeader("Access-Control-Allow-Origin", origin);
        res.setHeader("Vary", "Origin");
        res.setHeader("Access-Control-Allow-Credentials", "true");
        res.setHeader(
            "Access-Control-Allow-Methods",
            "GET,POST,PUT,PATCH,DELETE,OPTIONS"
        );
        res.setHeader(
            "Access-Control-Allow-Headers",
            "Content-Type, Authorization"
        );
    }

    if (req.method === "OPTIONS") {
        return res.sendStatus(204);
    }

    next();
});
app.use(express.json());
app.use(cookieParser());

app.get("/api", (req, res) => {
    res.status(200).json({
        message: "Campus Administration API is running"
    });
});
// // Home route
// app.get('/', (req, res) => {
//     res.send('Hello');
// });
app.use("/api", studentRoutes);
app.use("/api", staffRoutes);
app.use("/api", parentRoutes);
app.use("/api", departmentRoutes);
app.use("/api", formSchemaRoutes);
app.use("/api", authRoutes);
// MongoDB connection
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URL);

        console.log('DB Connected');

        const port = process.env.PORT || 3000;
        app.listen(port, () => {
            console.log(`Server Running on port ${port}`);
        });

    } catch (error) {
        console.error('DB connection error:', error.message);
        process.exit(1);
    }
};

connectDB();











// require('dotenv').config()
// const express = require('express')
// const mongoose = require('mongoose')

// const app = express();
// app.use(express.json())
// app.route('/').get((req,res)=>{
//     res.send("Hello")
// })
// // app.route('/home').get((req,res)=>{
// //     res.send("Welcome Home")
// // })
// // app.route('/greet/:name').get((req,res)=>{
// //     const{name}=req.params
// //     res.send(`Hey!! IT's YOU ${name}`)
// // })
// mongoose.connect(process.env.MONGODB_URL)
//     .then(()=>{
//         console.log("DB Connected")
//         app.listen(3000,()=>{
//             console.log("Server Running")
//         })
//     })
//     .catch((err)=>console.error("DB connection error:", err))
    


