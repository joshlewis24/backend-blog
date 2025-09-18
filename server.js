const express = require("express");
const path = require("path");
const fs = require("fs");
const blogRoutes = require("./routes/blogRoutes");
const imageRoutes = require("./routes/imageRoutes");
const { requestLogger } = require("./middlewares/requestLogger");

const app = express();
const PORT = process.env.PORT || 3000;

// Ensure uploads folder exists
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);

// Built-in middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(uploadsDir));

// Custom logger middleware
app.use(requestLogger);

// Routes
app.use("/blogs", blogRoutes);
app.use("/images", imageRoutes);

app.get("/", (req, res) => res.json({ message: "Blog Management API running" }));

app.listen(PORT, () =>
  console.log(`✅ Server running at http://localhost:${PORT}`)
);
