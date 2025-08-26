const joi = require('joi')

const validateRegistertion = (data)=>{
    const schema = joi.object({
        username : joi.string().min(3).max(50).required(),
        email : joi.string().min(6).max(255).required().email(),
        password : joi.string().min(6).max(1024).required()
    });
    return schema.validate(data);
};

const validateLogin = (data)=>{
    const schema = joi.object({

        email : joi.string().min(6).max(255).required().email(),
        password : joi.string().min(6).max(1024).required()
    });
    return schema.validate(data);
};

module.exports = {validateRegistertion,validateLogin};