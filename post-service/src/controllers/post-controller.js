const mongoose = require("mongoose");
const logger = require("../utils/logger");
const { validateCreatePost } = require("../utils/validation");
const { publishEvent } = require('../utils/rabbitmq');
const Post = require("../models/Post");

async function invalidatePostCache(req,input){
    try{
    const cachedKey = `post ${input}`
    await req.redisClient.del(cachedKey); 

    const keys = await req.redisClient.keys("post:*");
    if(keys.length>0){
        await req.redisClient.del(keys)
    }
}
catch(err){
    logger.error("error incalidatiog cache",err)

}
}
const createPost = async (req, res) => {
    logger.info("Create the createpost endpoiint hit ");

    try {
         const { error } = validateCreatePost(req.body);
    if (error) {
      logger.warn("validation error", error.details[0].message);
      return res.status(400).json({
        success: false,
        message: error.detail[0].message,
      });

    }
        const { content, mediaIds } = req.body;
        const newlyCreatedPost = new Post({
            user: req.user.userId,
            content,
            mediaIds: mediaIds || [],
            
        })

        await newlyCreatedPost.save();
        
        await publishEvent('post.created',{
          postId:newlyCreatedPost._id.toString(),
          userId:newlyCreatedPost.user.toString(),
          content:newlyCreatedPost.content,
          createdAt:newlyCreatedPost.createAt
        })
 

        await invalidatePostCache(req,newlyCreatedPost._id.toString());
        logger.info("post created successfully", newlyCreatedPost);
        
        res.status(201).json({
            success: true,
            message: 'post created successfully',

        });

    } catch (error) {
        logger.error('error creating post', error)
        res.status(500).json({
            success: false,
            message: 'Error creating post',

        })
    }
}

const getAllPosts = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const startIndex = (page - 1) * limit;

        const cacheKey = `post:${page}:${limit}`;
        const cachedPosts = await req.redisClient.get(cacheKey);

        if (cachedPosts) {
            return res.json(JSON.parse(cachedPosts));
        }

        const posts = await Post.find({})
            .sort({ createdAt: -1 }) // corrected field name
            .skip(startIndex)
            .limit(limit);

        const total = await Post.countDocuments(); // corrected method

        const result = {
            posts,
            currentPage: page,
            totalPages: Math.ceil(total / limit), // corrected variable
            totalPosts: total
        };

        await req.redisClient.setex(cacheKey, 300, JSON.stringify(result));
        res.json(result);
    } catch (error) {
        console.error("Error fetching posts:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

const getPost = async (req, res) => {
    try {
        const postId = req.params.id;
        const cacheKey = `post ${postId}`;
        const cachedPost = await req.redisClient.get(cacheKey);

        if(cachedPost){
            return res.json(JSON.parse(cachedPosts));
        }
        const singlePostDetailsbyId = await Post.findById(postId)

        if(!singlePostDetailsbyId){
            return res.status(404).json({
                message :"post not found",
                success:false
            });
        }

        await req.redisClient.setex(cachedPost,3600,JSON.stringify(singlePostDetailsbyId));
        res.json(singlePostDetailsbyId);
    } catch (error) {
        logger.error("error getting post", error)
        res.status(500).json({
            success: false,
            message: "error fetching posts by ID"
        })
    }
}

const deletePost = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID",
      });
    }

    const post = await Post.findOneAndDelete({
      _id: req.params.id,
      //user: req.user.userId,
    });

    if (!post) {
      return res.status(404).json({
        message: "post not found",
        success: false,
      });
    }

    await publishEvent("post.deleted", {
      postId: post._id.toString(),
      userId: req.user.userId,
      mediaIds: post.mediaIds,
    });

    await invalidatePostCache(req, req.params.id);

    res.json({
      success: true,
      message: "post deleted successfully",
    });
  } catch (error) {
    logger.error("error deleting post", error);
    res.status(500).json({
      success: false,
      message: "error deleting post",
    });
  }
};
module.exports ={createPost,getAllPosts,getPost,deletePost}