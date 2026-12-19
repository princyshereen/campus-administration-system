
require('dotenv').config();

const dns = require('node:dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

const express = require('express');
const mongoose = require('mongoose');
const studentRoutes = require("./routes/student.route.js");
const staffRoutes = require("./routes/staff.route.js");
const parentRoutes = require("./routes/parents.route.js");
const departmentRoutes = require("./routes/department.route.js");
const formSchemaRoutes = require("./routes/formSchema.route.js");

const app = express();

// Middleware
app.use((req, res, next) => {
    const origin = req.get("Origin");
    const localFrontendOrigin = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

    if (origin && localFrontendOrigin.test(origin)) {
        res.setHeader("Access-Control-Allow-Origin", origin);
        res.setHeader("Vary", "Origin");
        res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
        res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    }

    if (req.method === "OPTIONS") {
        return res.sendStatus(204);
    }

    next();
});
app.use(express.json());


// // Home route
// app.get('/', (req, res) => {
//     res.send('Hello');
// });
app.use("/api", studentRoutes);
app.use("/api", staffRoutes);
app.use("/api", parentRoutes);
app.use("/api", departmentRoutes);
app.use("/api", formSchemaRoutes);
// MongoDB connection
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URL);

        console.log('DB Connected');

        app.listen(3000, () => {
            console.log('Server Running on port 3000');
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
    


