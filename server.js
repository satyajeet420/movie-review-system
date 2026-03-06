const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const authroutes = require("./routes/auth");
const reviewRoutes = require("./routes/review");

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect("mongodb://localhost:27017/movieDB")
  .then(() => console.log("MongoDB connected (local)"))
  .catch(err => console.log(err));
app.use("/api/auth", authroutes);
app.use("/api/reviews", reviewRoutes);

app.listen(5000, () => {
  console.log("Server running on port 5000");
});