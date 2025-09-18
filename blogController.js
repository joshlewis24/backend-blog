const path = require("path");
const fs = require("fs");
const { readDB, writeDB } = require("../models/dbModel");

function getNextId(blogs) {
  if (!blogs || blogs.length === 0) return 1;
  return Math.max(...blogs.map((b) => b.id)) + 1;
}

async function createBlog(req, res) {
  try {
    const { title, content } = req.body;
    const db = await readDB();
    const blogs = db.blogs || [];
    const id = getNextId(blogs);

    let image = null;
    if (req.file) image = req.file.filename;

    const newBlog = { id, title, content, image };
    blogs.push(newBlog);
    db.blogs = blogs;
    await writeDB(db);

    res.status(201).json(newBlog);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
}

async function getAllBlogs(req, res) {
  try {
    const db = await readDB();
    let blogs = db.blogs || [];

    // search by title
    if (req.query.search) {
      const term = req.query.search.toLowerCase();
      blogs = blogs.filter((b) => b.title.toLowerCase().includes(term));
    }

    // pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 0;
    if (limit > 0) {
      const start = (page - 1) * limit;
      blogs = blogs.slice(start, start + limit);
    }

    res.json(blogs);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
}

async function getBlogById(req, res) {
  const id = parseInt(req.params.id);
  const db = await readDB();
  const blog = db.blogs.find((b) => b.id === id);
  if (!blog) return res.status(404).json({ message: "Blog not found" });
  res.json(blog);
}

async function updateBlog(req, res) {
  const id = parseInt(req.params.id);
  const db = await readDB();
  const blogs = db.blogs;
  const idx = blogs.findIndex((b) => b.id === id);
  if (idx === -1) return res.status(404).json({ message: "Blog not found" });

  const { title, content } = req.body;
  if (title) blogs[idx].title = title;
  if (content) blogs[idx].content = content;

  if (req.file) {
    if (blogs[idx].image) {
      const oldPath = path.join(__dirname, "..", "uploads", blogs[idx].image);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }
    blogs[idx].image = req.file.filename;
  }

  db.blogs = blogs;
  await writeDB(db);
  res.json(blogs[idx]);
}

async function deleteBlog(req, res) {
  const id = parseInt(req.params.id);
  const db = await readDB();
  const blogs = db.blogs;
  const idx = blogs.findIndex((b) => b.id === id);
  if (idx === -1) return res.status(404).json({ message: "Blog not found" });

  const [removed] = blogs.splice(idx, 1);
  if (removed.image) {
    const imgPath = path.join(__dirname, "..", "uploads", removed.image);
    if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
  }

  db.blogs = blogs;
  await writeDB(db);
  res.json({ message: "Blog deleted" });
}

module.exports = {
  createBlog,
  getAllBlogs,
  getBlogById,
  updateBlog,
  deleteBlog,
};
