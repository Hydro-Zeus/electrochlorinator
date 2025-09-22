import jwt from "jsonwebtoken";
import config from "../config";

export const generateToken = (payload: any) => {
  if (!config.jwtSecret) {
    throw new Error("JWT_SECRET is not defined in config");
  }
  return jwt.sign(payload, config.jwtSecret, {
    expiresIn: "7d",
  });
};

export const getDateForExcelSheet = () => {
  const date = new Date();

  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const month = months[date.getMonth()];
  const day = date.getDate();
  const year = date.getFullYear();

  let hours = date.getHours();
  const minutes = date
    .getMinutes()
    .toString()
    .padStart(2, "0");

  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  if (hours === 0) hours = 12;

  const formattedDate = `${month} ${day}, ${year} ${hours}:${minutes} ${ampm}`;
  return formattedDate;
};

export const encodeBase64 = (input: string): string => {
  return Buffer.from(input, "utf-8").toString("base64");
};
