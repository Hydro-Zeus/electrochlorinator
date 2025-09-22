import Joi from 'joi';

export const userLoginSchema = Joi.object({
    username: Joi.string().required().messages({
        "string.empty": "Username cannot be empty.",
        "any.required": "Username is required."
    }),
    password: Joi.string().pattern(/^[a-zA-Z0-9]{8,20}$/).required().messages({
        "string.empty": "Password cannot be empty.",
        "string.pattern.base": "Password must be between 8 to 20 characters and contain only letters and numbers.",
        "any.required": "Password is required."
    })
});
