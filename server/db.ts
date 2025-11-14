import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";
import dotenv from 'dotenv';

neonConfig.webSocketConstructor = ws;
dotenv.config({ path: '.env' })

// Environment-specific database configuration
function getDatabaseConfig() {
  const nodeEnv = process.env.NODE_ENV || 'development';
  const isDevelopment = nodeEnv === 'development';
  
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL must be set. Did you forget to provision a database?");
  }

  // Log environment for debugging
  console.log(`Database environment: ${nodeEnv}`);
  
  return {
    connectionString: process.env.DATABASE_URL,
    isDevelopment,
    environment: nodeEnv
  };
}

const config = getDatabaseConfig();
export const pool = new Pool({ connectionString: config.connectionString });
export const db = drizzle({ client: pool, schema });

// Export environment config for use in other parts of the application
export const dbConfig = config;