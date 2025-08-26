const logger = require('../utils/logger')
const Search = require('../models/Search')
async function handlerPostCreated(event) {
    try {
        const newSearchPost = new Search({
            postId:event.postId,
            userId:event.userId,
            content:event.content,
            createdAt:event.createdAt||new Date(),
        })

        await newSearchPost.save();
        logger.info(
            `Search post created ${event.postId},${newSearchPost._id.toString()}`

        );

    } catch (error) {
        logger.error(error,"error handling post creation")
    }
    
};


async function handlePostDeleted(event) {
    try {
        await Search.findOneAndDelete({postId:event.postId})
        logger.info(`Search post deleted ${event.postId}`)
    } catch (error) {
        logger.error(error,"Error handlong post deletion event")
    }    
}





module.exports = {handlerPostCreated,handlePostDeleted};