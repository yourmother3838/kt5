import mongoose from "mongoose";

export default async function connectDB(params) {
    try {
        await mongoose.connect("mongodb://localhost:27017/car")

        console.log("Успешное подключение к БД");
        
    } catch (error) {
        console.log("Ошибка подключения к бд:" + error);
        process.exit(1)
        
    }
}