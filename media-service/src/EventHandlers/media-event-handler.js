const { deleteMediaFromCloudinary } = require("../utils/cloudinary");
const Media = require("../models/Media")
const handlerPostDeleted = async (event) => {
    console.log(event, "eventeventevent");
    const {postId,mediaIds}= event
    try {
        const mediaToDelete = await Media.find({_id:{$in:mediaIds}})
        for(const media of mediaToDelete){
            await deleteMediaFromCloudinary(media.publicId)
            await Media.findByIdAndDelete(media._id)

            logger.info(`deleted media ${media._id} associated with this deleted post ${postId}`)
             
        }
        logger.info(`processed deletion of media for post id ${postId}`)
    } catch (error) {
        res.status(500).json({
            success:true,
            Message:"falid to delete at handlerPostDelete"
        })
    }
};
module.exports = handlerPostDeleted