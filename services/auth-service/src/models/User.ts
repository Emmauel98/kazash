import { Schema, model, Document } from "mongoose";

export interface IRefreshToken {
  tokenHash: string;
  createdAt: Date;
  expiresAt: Date;
}

export interface IUser extends Document {
  email: string;
  password?: string;
  roles: string[]; // ['user'] or ['admin']
  refreshTokens: IRefreshToken[];
  name?: string;
  provider?: string;
  _id: string; // Mongo automatic user Id
}

const RefreshTokenSchema = new Schema<IRefreshToken>({
  tokenHash: { type: String, required: true },
  createdAt: { type: Date, default: () => new Date() },
  expiresAt: { type: Date, required: true }
}, { _id: false });

const UserSchema = new Schema<IUser>({
  email: { type: String, required: true, unique: true },
  password: { type: String },
  roles: { type: [String], default: ["user"] },
  refreshTokens: { type: [RefreshTokenSchema], default: [] },
  name: { type: String },
  provider: { type: String, default: "local" }
}, { timestamps: true });

export const User = model<IUser>("User", UserSchema);
