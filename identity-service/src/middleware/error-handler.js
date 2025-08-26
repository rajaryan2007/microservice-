const logger = require('../utils/logger');

const errorHandler = (err,req,res,next)=>{
     logger.error(err.stack)

     res.status(err.status||500).json({
        Message:err.Message|| "internal server error",
     });
};

module.exports = errorHandler;
