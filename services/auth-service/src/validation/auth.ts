import Joi from "joi";

export const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  name: Joi.string().optional()
});

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

export function validate(schema: any) {
  return (req: any, res: any, next: any) => {
    const { error } = schema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details.map((d:any)=>d.message).join(", ") });
    next();
  };
}
