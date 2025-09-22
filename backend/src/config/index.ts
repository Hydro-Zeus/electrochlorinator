import dotenv from "dotenv";
dotenv.config();

interface MqttConfig {
  host: string;
  port: string;
  username: string;
  password: string;
  topic: string;
  mqttProtocol: string;
}

interface SmtpConfig {
  enabled: boolean;
  host: string;
  port: string;
  security: string;
  username: string;
  password: string;
  fromEmail: string;
}

interface AppConfig {
  pgUser: string;
  pgHost: string;
  pgDatabase: string;
  pgPassword: string;
  pgPort: number;
  pgSslEnabled: boolean;
  port: number;
  corsOrigin: string;
  enableScheduler: string;
  mqtt: MqttConfig;
  frontendUrl: string;
  environment: string;
  smtp: SmtpConfig;
  frontEndURL: string;
  jwtSecret: string;
  backendURL: string;
}

const config: AppConfig = {
  jwtSecret: process.env.JWT_SECRET || "your_jwt_secret",
  pgUser: process.env.PG_USER || "your_pg_user",
  pgHost: process.env.PG_HOST || "localhost",
  pgDatabase: process.env.PG_DATABASE || "your_pg_database",
  pgPassword: process.env.PG_PASSWORD || "your_pg_password",
  pgPort: parseInt(process.env.PG_PORT || "5432", 10),
  pgSslEnabled: process.env.PG_SSL_ENABLED === "true",
  port: parseInt(process.env.PORT || "5001", 10),
  corsOrigin:
    process.env.CORS_ORIGIN || "http://localhost:5173",
  mqtt: {
    host: process.env.MQTT_HOST || "localhost",
    port: process.env.MQTT_PORT || "1883",
    username: process.env.MQTT_USERNAME || "",
    password: process.env.MQTT_PASSWORD || "",
    topic: process.env.MQTT_TOPIC || "",
    mqttProtocol:
      process.env.MQTT_BROKER_PROTOCOL || "mqtt",
  },
  environment: process.env.NODE_ENV || "dev",
  enableScheduler: process.env.ENABLE_SCHEDULER || "false",
  frontendUrl:
    process.env.CORS_ORIGIN || "http://localhost:5173",
  smtp: {
    enabled: Boolean(process.env.SMTP_ENABLE) || false,
    host: process.env.SMTP_HOST || "",
    port: process.env.SMTP_PORT || "",
    security: process.env.SMTP_SECURITY || "",
    username: process.env.SMTP_USERNAME || "",
    password: process.env.SMTP_PASSWORD || "",
    fromEmail: process.env.FROM_EMAIL || "",
  },
  frontEndURL: process.env.FRONTEND_URL || "",
  backendURL: process.env.BACKEND_URL || "",
};

export default config;
