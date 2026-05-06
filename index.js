const Log = require("./logging_middleware/loggingMiddleware")

const express = require("express");
const app = express()
require("dotenv").config()
app.use(express.json())

app.post("/log", async (req, res) => {
    const { stack, level, package: pkg, message } = req.body;

    const result = await Log(stack, level, pkg, message);

    res.json({ data:result });
});

app.listen(3000,()=>{
    console.log("Server on port 3000");
})