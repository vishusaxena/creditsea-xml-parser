require("dotenv").config();
const express = require("express");
const uploadRoutes = require("./routes/uploadRoute");
const { connectToDB } = require("./config/db");
const cors = require("cors");
const PORT = process.env.PORT || 8000;

const app = express();
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cors());

connectToDB(process.env.MONGO_URI);

app.use("/", uploadRoutes);

app.listen(PORT, () => {
  console.log(`server started at PORT:${PORT}`);
});
