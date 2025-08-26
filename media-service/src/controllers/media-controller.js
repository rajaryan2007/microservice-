
const { uploadMediaToCloudinary } = require('../utils/cloudinary');
const logger = require('../utils/logger');
const Media = require("../models/Media")

const uploadMedia = async(req,res)=>{
   logger.info('starting media upload')
   console.log(req.file);
   try{
        if(!req.file){
            logger.error('no found Please add a file and try again !')
            return res.status(400).json({
                success:false,
                message:'no file found please add a file and try again '
            })
        }
        
        const {originalname,mimetype,buffer} = req.file
        const userId = req.user.userId

        logger.info(`file details: name-${originalname},type-${mimetype},`);
        logger.info('uploading to cloudinary starting...')

        const cloudinaryUplaodResult = await uploadMediaToCloudinary(req.file);
        logger.info(`Cloudnary upload sucessfully public Id -${cloudinaryUplaodResult.public_id}`)

        const newlyCreatedMedia = new Media({
            publicId: cloudinaryUplaodResult.public_id,
            originalName:originalname,
            mimeType:mimetype,
            url:cloudinaryUplaodResult.secure_url,
            userId
        });

        await newlyCreatedMedia.save();
        res.status(201).json({
            success:true,
            mediaId:newlyCreatedMedia._id,
            url:newlyCreatedMedia.url,
            message:'media upload is successfully'
        });
   }catch(error){
        logger.error("error creating post",error);
        res.status(500).json({
            success:false,
            message:"error creating post"
        });
   }
};

const getAllMedias = async(req,res)=>{
    try {
        const results = await Media.find({});
        res.json({results})
    } catch (error) {
        logger.error("error fetching media",error);
        res.status(500).json({
            success:false,
            message:"Error fetching medias"
        });
    }
}

module.exports = {uploadMedia,getAllMedias};