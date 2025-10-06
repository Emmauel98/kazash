import mongoose from "mongoose";

export const connectDB = async (url:string) => {
  try {
    const connect = await mongoose.connect(url, {
      ssl: true,
      tlsAllowInvalidCertificates: true,
    });
    console.log(`connected to Database`);
  } catch (error) {
    console.log(`${error}`);
  }
};