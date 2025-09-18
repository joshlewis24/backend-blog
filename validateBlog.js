function validateBlog(req, res, next) {
  if (req.method === "POST") {
    const { title, content } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: "title and content are required" });
    }
  }
  next();
}

module.exports = validateBlog;
