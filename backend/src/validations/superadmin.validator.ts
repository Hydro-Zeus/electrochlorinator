import Joi from 'joi';

export const createProjectSchema = Joi.object({
  name: Joi.string().trim().required().messages({
    'string.empty': 'Project name cannot be empty.',
    'any.required': 'Project name is required.'
  }),

  description: Joi.string().trim().required().messages({
    'string.empty': 'Description cannot be empty.',
    'any.required': 'Description is required.'
  }),

  date: Joi.date().iso().required().messages({
    'date.base': 'Date must be a valid ISO format.',
    'any.required': 'Date is required.'
  }),

  projectId: Joi.string().alphanum().trim().required().messages({
    'string.empty': 'Project ID cannot be empty.',
    'string.alphanum': 'Project ID must only contain alphanumeric characters.',
    'any.required': 'Project ID is required.'
  })
});
