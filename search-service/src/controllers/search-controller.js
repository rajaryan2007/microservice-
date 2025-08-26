const Search = require('../models/Search')
const logger = require('../utils/logger')


const searchPostController = async(req,res)=>{
    logger.info("serach endpoint hit!")
    try {
        const {query} = req.query
        
        if(!query){
            return res.status(400).json({
                success:false,
                message:"Search query is required"
            });
        };
        



        const results = await Search.find({
            $text:{$search:query}
        },
        {
            score:{$meta:"textScore"}
        }   
    ).sort({score:{$meta:'textScore'}}).limit(10);

    res.json(results);

    } catch (error) {
        logger.error("error while searching post",error);
        res.status(500).json({
            success:false,
            message:"error searhing  post",
        });
    }
}

module.exports = {searchPostController};

