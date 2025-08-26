const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const RefershToken = require('../models/refersh');


const generateToken =  async (user) => {
    const accessToken = jwt.sign({
        userId: user._id,
        username: user.username

    }, process.env.JWT_SECRET_KEY, {
        expiresIn: '60m'
    });
    const refreshToken = crypto.randomBytes(64).toString('hex');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7)//refresh token expires in 7 days

    await RefershToken.create({
        token:refreshToken,
        userId: user._id,
        expiresAt
    });
   

    return { accessToken,refreshToken };
}

module.exports = generateToken;