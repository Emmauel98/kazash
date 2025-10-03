import Joi from "joi";

export const createWalletSchema = Joi.object({
  userId: Joi.string().required(),
  currency: Joi.string().optional()
});

export const transferSchema = Joi.object({
  fromWalletId: Joi.string().required(),
  toWalletId: Joi.string().required(),
  amount: Joi.number().positive().required()
});
