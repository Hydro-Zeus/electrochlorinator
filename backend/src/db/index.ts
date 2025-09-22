import logger from "../services/logger";
// src/db/index.ts
import config from "../config/index";
import pkg from "pg";
const { Pool } = pkg;

// Define an interface for the query result rows.
// T must extend pkg.QueryResultRow to satisfy pg's type constraint.
interface QueryResult<T extends pkg.QueryResultRow = any>
  extends pkg.QueryResult<T> {}

export const pool = new Pool({
  user: config.pgUser,
  host: config.pgHost,
  database: config.pgDatabase,
  password: config.pgPassword,
  port: config.pgPort,
  // --- IMPORTANT: Add these pool configuration options ---
  max: 20, // Maximum number of clients in the pool. Adjust based on your concurrency.
  // If you expect more simultaneous DB operations, increase this.
  idleTimeoutMillis: 10000, // How long a client can remain idle before being closed by the pool.
  // Set this to slightly LESS than your Supabase pooler's idle timeout.
  // Supabase often has a 10-15 second idle timeout.
  // So, setting it to 8-10 seconds here is a good proactive measure.
  connectionTimeoutMillis: 5000, // How long the pool will try to connect to the database before throwing an error.
  ssl: config.pgSslEnabled // Assuming you have a config for SSL.
    ? { rejectUnauthorized: false } // Use `false` for self-signed or if you're not managing certificates.
    : false,
});

// --- CRUCIAL: Add this event listener to handle pool errors ---
pool.on("error", (err: Error, client: pkg.PoolClient) => {
  logger.error(
    "Unhandled database client error:",
    err.message,
  );
  logger.error(
    "Client that caused the error will be removed from the pool.",
  );
  // The 'pg-pool' library handles removing the problematic client and
  // replacing it with a new one for subsequent requests automatically.
});

// Optional: Add other listeners for better insights
pool.on("connect", () => {
  logger.info(
    "A new client successfully connected to PostgreSQL.",
  );
});

pool.on("acquire", () => {
  logger.info(
    "A client was successfully acquired from the PostgreSQL pool.",
  );
});

pool.on("remove", () => {
  logger.info(
    "A client was removed from the PostgreSQL pool.",
  );
});

export const ConnectDB = async (): Promise<void> => {
  try {
    await pool.query("SELECT 1");
    logger.info(`PostgreSQL Connected !!`);
  } catch (error: any) {
    logger.error(
      "PostgreSQL Connection Failed: %s",
      error.message || error,
    );
    // It's usually better to let the process exit here if initial connection fails
    process.exit(1);
  }
};

export const query = async <
  T extends pkg.QueryResultRow = any,
>(
  text: string,
  params?: any[],
): Promise<QueryResult<T>> => {
  return pool.query<T>(text, params);
};

export const getDbClient =
  async (): Promise<pkg.PoolClient> => {
    return pool.connect(); // Pool se ek client connection request karo
  };

export const endDbPool = async (): Promise<void> => {
  logger.info("Ending PostgreSQL connection pool...");
  await pool.end();
  logger.info("PostgreSQL connection pool ended.");
};
