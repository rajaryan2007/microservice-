const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',
        required:true
    },
    content:{
        type:String,
        required:true,

    },
    mediaIds:[
        {type:String}
    ],
    createAt:{
        type:Date,
        default:Date.now
    }
},{timestamps:true})
//because we will be be having a diff sevice for search 
postSchema.index({content:'text'})

const Post = mongoose.model('Post',postSchema);

module.exports = Post;