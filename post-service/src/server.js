require("dotenv").config();
const express = require("express");
const mongoose = require('mongoose');
const Redis = require('ioredis');
const cors = require('cors');
const helmet = require('helmet');
const postRoutes = require("./routes/post-routes");
const errorHandler = require("./middleware/error-handler");
const logger = require('./utils/logger');
const {connectRabbitToMQ} = require("./utils/rabbitmq");

const app = express();
const PORT = process.env.PORT || 3002;

mongoose
    .connect(process.env.MONGODB_URL)
    .then(()=>logger.info("connted to mongodb"))
    .catch((e)=>logger.error("mongo connection error",e));

    const redisClient = new Redis(process.env.REDIS_URL);
  
app.use(helmet());
app.use(cors());
app.use(express.json());



// Log requests
app.use((req, res, next) => {
  logger.info(`Received ${req.method} request to ${req.url}`);
  logger.info(`Request body: ${JSON.stringify(req.body)}`);
  next();
});
 //**implermetn ip based rate limiting for sensitive endpoints */



 //routes -> pass redus client to routes 
 app.use('/api/posts',(req,res,next)=>{
    req.redisClient = redisClient
    next();
 },postRoutes)

 app.use(errorHandler)


async function startServer() {
   try {
      await connectRabbitToMQ();
      logger.info(`post service rabbit mq running on port${PORT} `)
   } catch (error) {
      logger.error("failed to connect to server")
      process.exit(1)
   }
}

startServer();

 app.listen(PORT,()=>{
    logger.info(`identity service running on port ${PORT}`);
 });




 //unhandled promise rejection 

 process.on("unhandledRejection",(reason,promise)=>{
    logger.error("Unhandled rejection at",promise,"reasone",reason);
 });
 




