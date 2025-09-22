import { LoginPayload } from '@/types/auth'
import axiosInstance from './axiosInstance'

export const loginUser = async (data: LoginPayload) => {
    const response = await axiosInstance.post('/login', data)
    return response.data
}

export const myDetails = async () => {
    const response = await axiosInstance.get('/me')
    return response.data
}


export const logoutUser = async () => {
    const response = await axiosInstance.post('/logout')
    return response.data
}


export interface VerifyOtpPayload {
  username: string;
  password: string;
  otp: string;
}

export interface VerifyOtpApiResponse {
  success: boolean;
  statusCode: number;
  message: string;
}

export const verifyOtp = async (payload: VerifyOtpPayload): Promise<VerifyOtpApiResponse> => {
  const response = await axiosInstance.post(`/verify-otp`, payload);
  return response.data;
};

