const express = require("express");

const app = express();
const PORT = 4000;

app.get("/", (req, res) => {
  res.send("Hello from the AI PDF Toolkit backend!");
});

app.listen(PORT, () => {
  console.log("Server running on http://localhost:" + PORT);
});