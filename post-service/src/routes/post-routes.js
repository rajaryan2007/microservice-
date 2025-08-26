const express = require("express");
const { createPost,getAllPosts,getPost,deletePost } = require("../controllers/post-controller");
const { authenticateRequest } = require("../middleware/atuh-middleware");

const router = express.Router(); // ✅ Use Router instead of express()

// Middleware to check if the user is authenticated
router.use(authenticateRequest);

// Routes
router.post("/create-post", createPost);
router.get("/all-post",getAllPosts);
router.get("/:id",getPost);
router.delete("/:id",deletePost);
module.exports = router;
