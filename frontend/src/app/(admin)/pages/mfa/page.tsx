// src/pages/auth/MFA/page.tsx

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Card, Form, Button, Alert, Spinner } from "react-bootstrap";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { showErrorToast, showSuccessToast } from '@/helpers/showToast';

import "./Mfa.css";

type MfaFormInputs = {
  otp: string;
};

const Mfa = () => {
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<MfaFormInputs>();

  const { verifyUserOtp, mfaRequired, tempCredentials } = useAuth();
  const navigate = useNavigate();
  const [apiError, setApiError] = useState<string | null>(null);

  // Redirect if MFA is not required or no temporary credentials exist
  if (!mfaRequired || !tempCredentials) {
    navigate('/auth/login');
    return null;
  }

  const onSubmit = async (data: MfaFormInputs) => {
    setApiError(null);
    try {
      await verifyUserOtp(data.otp);
      showSuccessToast("Success", "OTP verified successfully!");
      navigate('/'); // Redirection to dashboard on success
    } catch (err: any) {
      console.error("OTP verification failed:", err);
      const errorMessage = err.message || "Invalid OTP. Please try again.";
      setApiError(errorMessage);
      setError("otp", { type: "server", message: errorMessage });
    }
  };

  const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (/^\d*$/.test(val) && val.length <= 6) {
      if (errors.otp) {
        clearErrors("otp");
      }
    }
  };

  return (
    <div className="mfa-container d-flex justify-content-center align-items-center min-vh-100 p-3">
      <Card className="mfa-card p-4 shadow-sm">
        <Card.Body>
          <h4 className="text-center mb-3">Enter OTP</h4>
          <p className="text-center text-muted mb-4">
            Please enter the 6-digit OTP sent to your registered email or phone.
          </p>
          {apiError && <Alert variant="danger">{apiError}</Alert>}
          <Form onSubmit={handleSubmit(onSubmit)} noValidate>
            <Form.Group controlId="otp" className="mb-3">
              <Form.Label className="mfa-label">OTP</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter 6-digit OTP"
                onChange={handleOtpChange}
                {...register("otp", {
                  required: "OTP is required",
                  pattern: {
                    value: /^\d{6}$/,
                    message: "Please enter a valid 6-digit OTP",
                  },
                })}
                isInvalid={!!errors.otp}
                autoComplete="one-time-code"
                inputMode="numeric"
                maxLength={6}
                className="mfa-input"
              />
              {errors.otp && <Form.Text className="text-danger">{errors.otp.message}</Form.Text>}
            </Form.Group>
            <div className="d-grid">
              <Button type="submit" variant="primary" className="mfa-submit-btn" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Spinner animation="border" size="sm" />
                    <span className="ms-2">Verifying...</span>
                  </>
                ) : (
                  "Verify OTP"
                )}
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
};

export default Mfa;