const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");

const Blog = require("./models/blog");

const userRoute = require("./routes/user.js");
const blogRoute = require("./routes/blog.js");
const { checkForAuthenticationCookie } = require("./middlewares/authentication.js");

const app = express();
const PORT = 8000;

// ✅ MongoDB connection
mongoose
  .connect(process.env.MONGO_URL || "mongodb://127.0.0.1:27017/blogify")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// ✅ View engine setup
app.set("view engine", "ejs");
app.set("views", path.resolve("./views"));

// ✅ Middlewares
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());   // fixed typo
app.use(checkForAuthenticationCookie("token"));
app.use(express.static(path.resolve("./public")));

// ✅ Routes
app.get("/", async (req, res) => {
  try {
    const allBlogs = await Blog.find({});
    res.render("home", {
      user: req.user,
      blogs: allBlogs,
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error loading homepage");
  }
});

app.use("/user", userRoute);
app.use("/blog", blogRoute);

// ✅ Start server
app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));
