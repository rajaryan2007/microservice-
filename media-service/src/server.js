require("dotenv").config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require("cors");
const helmet = require("helmet");
const mediaRoutes = require("./routes/media-routes");
const errorHandler = require('./middleware/error-handler');
const logger = require("./utils/logger");
const { connectRabbitToMQ, consumeEvent } = require("./utils/rabbitmq")
const handlePostDeleted = require("./EventHandlers/media-event-handler")
const app = express();
const PORT = process.env.PORT || 3003

mongoose.connect(process.env.MONGODB_URL)
  .then(() => logger.info("Connected to MongoDB"))
  .catch((e) => logger.error("Mongo connection error", e));


app.use(cors());
app.use(helmet());
app.use(express.json())

app.use((req, res, next) => {
  logger.info(`Received ${req.method} request to ${req.url}`);
  if (req.is("application/json")) {
    logger.info(`Request body: ${JSON.stringify(req.body)}`);
  } else {
    logger.info(`Request body skipped (content-type: ${req.headers["content-type"]})`);
  }
  next();
});

//later work implement ip based rate limiting fo sensitive endpoints

app.use('/api/media', mediaRoutes)
app.use(errorHandler)

async function startServer() {
  try {
    await connectRabbitToMQ();

    //consume all the events
    await consumeEvent('post.deleted', handlePostDeleted)

    app.listen(PORT, () => {
      logger.info(`Media sevice runnign okn port ${PORT}`);
    })

  } catch (error) {
    logger.error("failed to connect to server")
    process.exit(1)
  }
}

startServer();


process.on("undhandld Rejection at", (reason, promise) => {
  logger.error('unhandled Rejection at', promise, "reason:", reason);
});
app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
});
