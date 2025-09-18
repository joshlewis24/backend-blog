const path = require("path");
const fs = require("fs");

function serveImage(req, res) {
  const filename = req.params.filename;
  const filePath = path.join(__dirname, "..", "uploads", filename);
  if (fs.existsSync(filePath)) return res.sendFile(filePath);
  return res.status(404).json({ message: "Image not found" });
}

module.exports = { serveImage };
