const amqp = require("amqplib")
const logger = require('./logger');

let connection = null;
let channel = null;

const EXCHANGE_NAME = 'facebook_events';

async function connectRabbitToMQ() {
    try {
        connection = await amqp.connect(process.env.RABBITMQ_URL);
        channel = await connection.createChannel();
        await channel.assertExchange(EXCHANGE_NAME, 'topic', { durable: false });
        logger.info("connected to rabbit mq");
        return channel;
    } catch (error) {
        logger.error("error connecting to rabbit mq", { message: error.message, stack: error.stack });
        throw error;
    }
}

async function publishEvent(routingKey, message) {
    if (!channel) {
        await connectRabbitToMQ();
    }
    channel.publish(EXCHANGE_NAME, routingKey, Buffer.from(JSON.stringify(message)));
    logger.info(`Event published: ${routingKey}`);
}

async function consumeEvent(routingKey, callback) {
    if (!channel) {
        await connectRabbitToMQ();
    }
    const q = await channel.assertQueue("", { exclusive: true });
    await channel.bindQueue(q.queue, EXCHANGE_NAME, routingKey);
    channel.consume(q.queue, (msg) => {
        if (msg !== null) {
            try {
                const content = JSON.parse(msg.content.toString());
                callback(content);
                channel.ack(msg);
            } catch (err) {
                logger.error("Error in event handler", { message: err.message, stack: err.stack });
                channel.nack(msg, false, false); // discard bad message
            }
        }
    });
    logger.info(`Subscribed to events: ${routingKey}`);
}

module.exports = { connectRabbitToMQ, publishEvent, consumeEvent };



