import { createConnection } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import { users } from "./shared/schema.ts";
import { eq } from "drizzle-orm";

const connection = createConnection({
  connectionString: process.env.DATABASE_URL,
});

const db = drizzle(connection);

async function testUserData() {
  try {
    // Get the first user
    const [user] = await db.select().from(users).limit(1);
    
    console.log('=== USER OBJECT STRUCTURE ===');
    console.log('Full user object:', JSON.stringify(user, null, 2));
    console.log('');
    console.log('=== EMAIL NOTIFICATION PROPERTIES ===');
    console.log('user.emailNotifications:', user?.emailNotifications);
    console.log('user.email_notifications:', user?.email_notifications);
    console.log('');
    console.log('=== OTHER PROPERTIES ===');
    console.log('user.firstName:', user?.firstName);
    console.log('user.first_name:', user?.first_name);
    console.log('user.email:', user?.email);
    
    connection.end();
  } catch (error) {
    console.error('Error:', error);
    connection.end();
  }
}

testUserData();