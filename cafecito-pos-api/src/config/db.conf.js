/* db.conf.js */
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const connectDB = async () => {
    try{
        const conn = await mongoose.connect(
            process.env.MONGODB_URI || "mongodb://localhost:27017/cafecito-pos",
        );
    
    } catch ( error ) {
        console.error( "Error conectando a MongoDB:", error);
        process.exit(1);
    }
};

export default connectDB;
/* end db.conf.js */