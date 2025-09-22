import logger from "./logger";
import nodemailer, { SendMailOptions } from "nodemailer";
import config from "../config";

const isSmtpEnabled = config.smtp.enabled;

const smtpConfig: any = {
  host: config.smtp.host,
  port: Number(config.smtp.port),
  secure: config.smtp.security,
  auth: {
    user: config.smtp.username,
    pass: config.smtp.password,
  },
};

let transporter = nodemailer.createTransport(smtpConfig);

export const sendEmail = async (
  options: SendMailOptions,
) => {
  if (isSmtpEnabled) {
    const mailOptions = {
      from: config.smtp.fromEmail,
      ...options,
    };
    logger.info("mailOptions: %o", mailOptions);
    try {
      const info = await transporter.sendMail(mailOptions);
      logger.info("Email sent: %s", info.messageId);
    } catch (error) {
      logger.error("Error sending email: %o", error);
      // throw error;
    }
  } else {
    logger.info("Email sending is disabled");
  }
};
