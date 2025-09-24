// src/context/AuthContext.tsx

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { useNavigate } from "react-router-dom";
import { loginUser, myDetails, verifyOtp } from "@/api/authApi";
import { LoginPayload } from "@/types/auth";
import {
  fetchAllPermissions,
  fetchEntityStats,
  fetchUserPermissions,
} from "@/api/adminApi";

// Define User type
interface User {
  user_id: string;
  username: string;
  role: string;
  name?: string;
}

interface GetEntityStatsType {
  totalNontagged: ReactNode;
  totaltagged: number;
  totActiveDevices: number;
  totInActiveDevices: number;
  totalAdmins: number;
  totalAnalysts: number;
  totalCategory: number;
  totalCity: number;
  totalFacilities: number;
  totalOrganization: number;
  totalRegion: number;
  totalSubCategory: number;
  totalSuperadmin: number;
  totalTechnicians: number;
  totalVariant: number;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (data: LoginPayload) => Promise<any>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  getEntityStats: GetEntityStatsType;
  userPermissions: string[];
  mfaRequired: boolean;
  tempCredentials: LoginPayload | null;
  verifyUserOtp: (otp: string) => Promise<any>;
  fetchAllEntity: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [getEntityStats, setGetEntityStats] = useState<any>();
  const [userPermissions, setUserPermissions] = useState<string[]>([]);
  const [mfaRequired, setMfaRequired] = useState(false);
  const [tempCredentials, setTempCredentials] = useState<LoginPayload | null>(
    null
  );

  const checkAuth = async () => {
    try {
      const res = await myDetails();
      setUser(res);
      setMfaRequired(false);
      setTempCredentials(null);
    } catch (err) {
      setUser(null);
      setMfaRequired(false);
      setTempCredentials(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (data: LoginPayload) => {
    try {
      const res = await loginUser(data);
      // if (res?.data?.otpRequired) {
      if (true) {
        setMfaRequired(false);
        setTempCredentials(data);
        navigate("/dashboard");
        return res;
      } else {
        // Direct login if MFA not required
        await checkAuth();
        navigate("/");
        return res;
      }
    } catch (err) {
      console.error("Login failed:", err);
      throw err;
    }
  };

  const verifyUserOtp = async (otp: string) => {
    if (!tempCredentials) {
      navigate("/login");
      throw new Error("No pending login request. Please log in again.");
    }

    try {
      const payload = {
        username: tempCredentials.username,
        password: tempCredentials.password,
        otp: otp,
      };
      const res = await verifyOtp(payload);

      if (res.success) {
        await checkAuth(); // Re-fetch user details and set login state
        return res;
      } else {
        throw new Error(res.message || "OTP verification failed.");
      }
    } catch (err) {
      console.error("OTP verification failed:", err);
      throw err;
    }
  };

  const logout = async () => {
    try {
      // Your logout logic here
      setUser(null);
      setMfaRequired(false);
      setTempCredentials(null);
      navigate("/login");
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const fetchAllEntity = async () => {
    const response = await fetchEntityStats();
    if (response?.success) {
      setGetEntityStats(response.data.statuses);
    }
  };

  const fetchPermissionsData = async () => {
    if (!user) return;
    const userPermRes = await fetchUserPermissions(user.user_id);
    const userPermIds = userPermRes.data;
    const allPermRes = await fetchAllPermissions();
    const allPermissions = allPermRes.data;
    const userPermNames = allPermissions
      .filter((p: any) => userPermIds.includes(p.permission_id.toString()))
      .map((p: any) => p.permission_name);
    setUserPermissions(userPermNames);
  };

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (user) {
      fetchAllEntity();
      fetchPermissionsData();
    }
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        checkAuth,
        getEntityStats,
        userPermissions,
        mfaRequired,
        tempCredentials,
        verifyUserOtp,
        fetchAllEntity,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
