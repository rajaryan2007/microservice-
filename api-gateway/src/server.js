require('dotenv').config();
const express = require('express');
const cors = require('cors')
const Redis = require('ioredis');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const { RedisStore } = require('rate-limit-redis');
const logger = require('./utils/logger.js');
const proxy = require('express-http-proxy');
const errorHandler = require('./middleware/errorHadler.js');
const { validateToken } = require('./middleware/auth-middleware.js');

const app = express();
const PORT = process.env.PORT || 3000;

const redisClient = new Redis(process.env.REDIS_URL);
app.use(helmet());
app.use(cors());
app.use(express.json());

//rate limiting 
const rateLimitOptions = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  StandardHeader: true,
  legacyHeader: false,
  handler: (req, res) => {
    logger.warn(`Senstive endpoint rate limit exceeded for IP:${req.ip}`);
    res.status(429).json({ success: false, message: "too many requests" });
  },
  store: new RedisStore({
    sendCommand: (...args) => redisClient.call(...args),

  }),
});
app.use(rateLimitOptions);

app.use((req, res, next) => {
  logger.info(`Recevied body ${req.method} request to ${req.url}`)
  logger.info(`Request body, ${req.body}`);
  next();
});

const proxyOptions = {
  proxyReqPathResolver: (req) => {
    return req.originalUrl.replace(/^\/v1/, "/api")
  },
  proxyErrorHandler: (err, res, next) => {
    logger.error(`proxy error :${err.message}`);
    res.status(500).json({
      message: `Internal server error`, error: err.message
    })

  }
}
//setting up proxy for our idnetity serivce




app.use("/v1/auth", proxy(process.env.IDENTITY_SERVICE_URL, {
  ...proxyOptions,
  proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
    proxyReqOpts.headers["Content-Type"] = "application/json"
    return proxyReqOpts
  },
  userResDecorator: (proxyRes, proxyResData, userReq, userRes) => {
    logger.info(`Response recevied from indentity sevice:${proxyRes.statusCode}`)

    return proxyResData
    //return return proxyReqOpts;
  }
}
)
);


//setting up proxy for our post set service 
app.use("/v1/posts", validateToken, proxy(process.env.POST_SERVICE_URL, {
  ...proxyOptions,
  proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
    proxyReqOpts.headers['Content-type'] = "application/json";
    proxyReqOpts.headers['x-user-id'] = srcReq.user.userId

    //return proxyResData;
    return proxyReqOpts;
  },
  userResDecorator: (proxyRes, proxyResData, userReq, userRes) => {
    logger.info(`Response recevied from indentity sevice:${proxyRes.statusCode}`)

    return proxyResData

  }
}))

//setting up proxy for media serivce
app.use('/v1/media', validateToken, proxy(process.env.MEDIA_SERVICE_URL, {
  ...proxyOptions,
  proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
    proxyReqOpts.headers['x-user-id'] = srcReq.user.userId;

    // Correct content-type check
    if (!srcReq.headers['content-type'].startsWith('multipart/form-data')) {
      proxyReqOpts.headers['content-type'] = "application/json";
    }

    return proxyReqOpts;
  },
  parseReqBody: false
}));


//SETTING PROXY FOR SEARCH SERVICE
app.use("/v1/search", validateToken,proxy(process.env.SEARCH_SERVICE_URL, {
  ...proxyOptions,
  proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
    proxyReqOpts.headers['Content-type'] = "application/json";
    proxyReqOpts.headers['x-user-id'] = srcReq.user.userId

    //return proxyResData;
    return proxyReqOpts;
  },
  userResDecorator: (proxyRes, proxyResData, userReq, userRes) => {
    logger.info(`Response recevied from indentity sevice:${proxyRes.statusCode}`)

    return proxyResData

  }
}))


app.use(errorHandler);

app.listen(PORT, () => {
  logger.info(`Indentity service is running on port ${process.env.IDENTITY_SERVICE_URL}`);
  logger.info(`Post service is running on port ${process.env.POST_SERVICE_URL}`);
  logger.info(`Media service is running on port ${process.env.MEDIA_SERVICE_URL}`);
  logger.info(`Search service is running on port ${process.env.SEARCH_SERVICE_URL}`)
  logger.info(`REDIS URL ${process.env.REDIS_URL}`);
});









