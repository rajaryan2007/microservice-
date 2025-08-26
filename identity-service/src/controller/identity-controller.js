require('dotenv').config();
const logger = require('../utils/logger.js');
const { validateRegistertion, validateLogin } = require('../utils/validation.js');
const User = require('../models/user.js')
const generateToken = require('../utils/generatetoken.js');
const RefershToken = require('../models/refersh.js');

//user registration
const registrationUser = async (req, res) => {
  logger.info('REgistration endpoint hit ..');

  try {
    //validation the schema
    const { error } = validateRegistertion(req.body);
    if (error) {
      logger.warn(error.details[0].message);
      return res.status(400).json({ message: error.details[0].message });
    }
    const { email, password, username } = req.body;
    let user = await User.findOne({ $or: [{ email }, { username }] });
    if (user) {
      logger.warn('User already exits');
      return res.status(400).json({ message: 'User already exits' });
    }

    user = new User({
      email,
      password,
      username
    });

    await user.save();
    logger.warn('User created successfully', user.Id);

    const { accessToken, refreshToken } = await generateToken(user);
    res.status(201).json({
      success: 'true',
      message: 'user registered suceessfully',
      accessToken,
      refreshToken,
    });

  } catch (error) {
    logger.error('Registration error corred', error);
    res.status(500).json({
      success: 'false',
      message: 'some internal error'
    });
  }
};
//user login
const loginUser = async (req, res) => {
  logger.info("Login endpoint hit..");
  try {
    //validate the schema
    const { error } = validateLogin(req.body);
    if (error) {
      logger.warn("validation error", error.details[0].message);
      return res.status(400).json({
        success: false,
        message: error.detail[0].message,
      });

    }
    const { email, password } = req.body;
    const user = await User.findOne({ email })

    if (!user) {
      logger.warn('invalid user')
      return res.status(400).json({
        success: false,
        message: 'invalid credentials'
      });
    }
    //valid password
    const isValidPassword = await user.comparePassword(password);
    if (!isValidPassword) {
      logger.warn("invalid password");
      return res.status(400).json({
        success: false,
        message: 'invalid password'
      });
    }

    const { accessToken, refreshToken } = await generateToken(user);

    res.json({
      accessToken,
      refreshToken,
      userId: user._id
    })



  } catch (e) {
    logger.error("login error occured ", e);
    res.status(500).json({
      success: false,
      message: 'internal server error ',
    });
  }

};
//refersh token
const refreshTokenControler = async (req, res) => {
  logger.info('refresh token endpoint hit');
  try {
    const { refreshToken } = req.body
    if (!refreshToken) {
      logger.warn('Refersh token missing');
      return res.status(400).json({
        success: false,
        message: 'Refersh token missing',
      });
    }

    const storedToken = await RefershToken.findOne({ token: refreshToken })
    if (!storedToken || storedToken.expiresAt < new Data()) {
      logger.warn('lnvaild ro expires refersh token')
      return res.status(401).json({
        success: false,
        message: 'invalid or expried refersh token'
      });
    }
    const user = await User.findById(storedToken.user)

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    const { accessToken: newAccessToken, refreshToken: newrefreshToken } = await generateToken(user);
    //delete the old refersh token
    await RefershToken.deleteOne({ _id: storedToken._id })

    res.json({
      accessToken: newAccessToken,
      RefershToken: newrefreshToken
    })
  } catch (e) {
    logger.error("refresh token error occured ", e);
    res.status(500).json({
      success: false,
      message: 'internal server error ',
    });
  }
}

//logout

const logoutUser = async (req,res) =>{
  logoutUser.info("logout endpoint hit ");
  try {
      const {RefershToken} = req.body
      if(!RefershToken){
        logger.warn("refersh token missing")
        return res.status(400).json({
          success:false,
          message:"refersh token missing",
        });
      }
      await RefershToken.deleteOne({token:refreshToken})
      logout.info('refersh token deleted for logout')
      res.json({
        success:true,
        message:"U logout succesfully from the server"
      });
          

  } catch (e) {
    logger.error("logout  error occured ", e);
    res.status(500).json({
      success: false,
      message: 'internal server error ',
    });
  
  }
}


module.exports = { registrationUser, loginUser ,refreshTokenControler,logoutUser}; 
