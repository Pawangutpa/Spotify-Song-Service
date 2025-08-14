import {neon} from "@neondatabase/serverless";
import dotenv from 'dotenv';
dotenv.config();

export const sql=neon(process.env.PSQL_DB_URL as string);