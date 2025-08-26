require('dotenv').config();
const express = require('express');
const mongoose = require("mongoose");
const Redis = require("ioredis");
const cors = require("cors");
const helmet = require("helmet");
const errorHandler = require("./middleware/error-handler");
const logger = require('./utils/logger')
const { connectRabbitToMQ, consumeEvent } = require("./utils/rabbitmq");
const searchRouter = require("./routes/Search-routes");
const{handlerPostCreated,handlePostDeleted }= require('./eventHandler/search-event-handler');

const app = express();
const PORT = process.env.PORT || 3004;

// MongoDB connection
mongoose.connect(process.env.MONGODB_URL)
  .then(() => logger.info("Connected to MongoDB"))
  .catch((e) => logger.error("Mongo connection error", e));

// Redis connection
const redisClient = new Redis(process.env.REDIS_URL);
redisClient.on("connect", () => logger.info("Connected to Redis"));
redisClient.on("error", (err) => logger.error("Redis error", err));

// Middlewares
app.use(helmet());
app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  logger.info(`Received ${req.method} request to ${req.url}`);
  logger.info(`Request body: ${JSON.stringify(req.body)}`);
  next();
});

app.use('/api/search', searchRouter);
app.use(errorHandler);

// Start server
async function startServer() {
  try {
    await connectRabbitToMQ();
    await consumeEvent('post.created', handlerPostCreated);
    await consumeEvent('post.deleted', handlePostDeleted);
    app.listen(PORT, () => {
      logger.info(`Search service running on port ${PORT}`);
    });
  } catch (e) {
    logger.error(e, 'Failed to start search service');
    process.exit(1);
  }
}

startServer();
