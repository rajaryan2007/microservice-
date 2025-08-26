const logger = require('../utils/logger');

const authenticateRequest = (req,res,next)=>{
    const userId = req.headers['x-user-id']
    if(!userId){
        logger.warn('access to without user ID ')
        return res.status(401).json({
            success:false,
            message:'authencation required login to contine'
        })
    }
    req.user = {userId}
    next();
};

module.exports= {authenticateRequest};