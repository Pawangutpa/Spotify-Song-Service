import express from 'express';
import dotenv from 'dotenv';
import { createClient } from 'redis'; 
import songRoute from './route.js';
import cors from 'cors';

dotenv.config();

export const redisClient = createClient({
  password: process.env.redis_password,
  socket: {
    host: "redis-11551.c89.us-east-1-3.ec2.redns.redis-cloud.com",
    port: 11551
  }
});

redisClient.connect()
  .then(() => {
    console.log("Connected to Redis successfully");
  })
  .catch((err) => {
    console.error("Redis connection error:", err);
  });

const PORT = process.env.PORT || 8003;

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({
  
}))

app.get("/",(req,res)=>{
    res.send("hii how are uoy");
})

app.use("/api/v1", songRoute);



app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
