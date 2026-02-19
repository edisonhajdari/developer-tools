const Joi = require('joi');

const linkSchema = Joi.object({
  title: Joi.string().min(2).max(120).required(),
  url: Joi.string().uri({ scheme: ['http', 'https'] }).required(),
  description: Joi.string().allow('').max(300).default(''),
  icon: Joi.string().allow('').max(80).default('settings'),
  category: Joi.string().allow('').max(80).default('General'),
  isActive: Joi.boolean().default(true),
  metadata: Joi.object().unknown(true).default({})
});

const iconUploadSchema = Joi.object({
  filename: Joi.string().allow('').max(200).default('icon'),
  fileData: Joi.string()
    .pattern(/^data:image\/[a-zA-Z0-9.+-]+;base64,[A-Za-z0-9+/=]+$/)
    .required()
});

const loginSchema = Joi.object({
  username: Joi.string().required(),
  password: Joi.string().required()
});

module.exports = { linkSchema, loginSchema, iconUploadSchema };
