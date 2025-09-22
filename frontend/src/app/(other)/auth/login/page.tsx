// src/pages/auth/Login/page.tsx

import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import logoDark from "@/assets/images/logo-dark.png";
import logo from "@/assets/images/logo.png";
import { Card, Col, Form, Row, InputGroup } from "react-bootstrap";
import PageBreadcrumb from "@/components/PageBreadcrumb";
import { Link } from "react-router-dom";
import { currentYear } from "@/context/constants";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";

type LoginFormInputs = {
  username: string;
  password: string;
};

const LoginPage = () => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<LoginFormInputs>();

  const { login, mfaRequired } = useAuth();
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  useEffect(() => {
    if (mfaRequired) {
      navigate('/mfa');
    }
  }, [mfaRequired, navigate]);

  const onSubmit = async (data: LoginFormInputs) => {
    console.log("data==>", data);
    try {
      await login(data);
    } catch (err: any) {
      console.error("Login Failed:", err);
      if (err.response && err.response.data?.errors.length > 0) {
        const errors = err.response.data.errors;
        errors.forEach((error: { field: string; message: string }) => {
          setError(error.field as keyof LoginFormInputs, {
            type: "server",
            message: error.message,
          });
        });
      } else {
        setError("username", { message: "Invalid username or password" });
        setError("password", { message: "Invalid username or password" });
      }
    }
  };

  return (
    <>
      <PageBreadcrumb title="Login" />
      <div className="hydro-auth-container d-flex min-vh-100">
        <Row className="g-0 justify-content-center w-100 mx-xxl-5 px-xxl-4 m-3 hydro-auth-row">
          <Col xs={12} md={6} className="hydro-auth-col d-flex flex-column">
            <div className="hydro-login-panel-left d-flex flex-column align-items-center justify-content-center p-4">
              <div className="hydro-login-content-wrapper text-center w-100" style={{ maxWidth: 400 }}>
                <div className="hydro-login-welcome-text mb-4">
                  <h2 className="hydro-login-welcome-heading mb-2">Welcome</h2>
                  <p className="hydro-login-signin-text">Sign in to your account</p>
                  <p className="hydro-login-credentials-text">
                    Enter your credentials to access your account
                  </p>
                </div>
                <Form
                  className="hydro-login-form text-start mb-3"
                  onSubmit={handleSubmit(onSubmit)}
                  noValidate
                >
                  <Form.Group
                    className="mb-3 hydro-form-group"
                    controlId="hydro-username-input"
                  >
                    <Form.Label className="form-label hydro-form-label">
                      Email or Username
                    </Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="Email or Username"
                      className="hydro-form-control"
                      {...register("username", {
                        required: "Username or email is required",
                      })}
                      isInvalid={!!errors.username}
                    />
                    {errors.username && (
                      <Form.Text className="text-danger hydro-error-text">
                        {errors.username.message}
                      </Form.Text>
                    )}
                  </Form.Group>
                  <Form.Group
                    className="mb-3 hydro-form-group position-relative"
                    controlId="hydro-password-input"
                  >
                    <Form.Label className="form-label hydro-form-label">
                      Password
                    </Form.Label>
                    <InputGroup>
                      <Form.Control
                        type={showPassword ? "text" : "password"}
                        placeholder="Password"
                        className="hydro-form-control"
                        {...register("password", {
                          required: "Password is required",
                        })}
                        isInvalid={!!errors.password}
                      />
                      <InputGroup.Text
                        onClick={togglePasswordVisibility}
                        style={{ cursor: "pointer", userSelect: "none" }}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        title={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="20"
                            height="20"
                            fill="currentColor"
                            viewBox="0 0 16 16"
                          >
                            <path d="M13.359 11.238C12.238 12.614 10.718 13.5 8 13.5c-3.198 0-5.928-2.276-7-5.5a9.127 9.127 0 0 1 1.59-2.725L1.146 4.854a.5.5 0 0 1 .708-.708l12 12a.5.5 0 0 1-.708.708l-1.787-1.787z"></path>
                            <path d="M10.478 8.522a2.5 2.5 0 0 1-3.653-3.653l3.653 3.653z"></path>
                            <path d="M8 5.5a2.5 2.5 0 0 1 2.5 2.5c0 .634-.268 1.183-.7 1.577L13.5 11a8.099 8.099 0 0 0 1.5-2.5C14 5.05 11.5 3 8 3c-1.344 0-2.597.5-3.58 1.32l1.26 1.259A2.498 2.498 0 0 1 8 5.5z"></path>
                          </svg>
                        ) : (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="20"
                            height="20"
                            fill="currentColor"
                            viewBox="0 0 16 16"
                          >
                            <path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8zM8 12.5a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z" />
                            <path d="M8 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />
                          </svg>
                        )}
                      </InputGroup.Text>
                    </InputGroup>
                    {errors.password && (
                      <Form.Text className="text-danger hydro-error-text">
                        {errors.password.message}
                      </Form.Text>
                    )}
                  </Form.Group>
                  <div className="d-flex justify-content-between mb-3 hydro-login-options">
                    <div className="form-check hydro-remember-me">
                      <input
                        type="checkbox"
                        className="form-check-input hydro-checkbox-input"
                        id="hydro-checkbox-signin"
                      />
                      <label
                        className="form-check-label hydro-checkbox-label"
                        htmlFor="hydro-checkbox-signin"
                      >
                        Keep me signed in
                      </label>
                    </div>
                    <Link
                      to="/auth/recover-password"
                      className="hydro-forgot-password-link"
                    >
                      Forgot Password?
                    </Link>
                  </div>
                  <div className="d-grid hydro-login-button-container">
                    <button
                      className="btn hydro-signin-button"
                      type="submit"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "Logging in..." : "Sign In"}
                    </button>
                  </div>
                </Form>
                <p className="hydro-copyright-text mt-4 text-center mb-0">
                  {currentYear} © Hydroscope All Rights Reserved
                </p>
              </div>
            </div>
          </Col>
          <Col
            xs={12}
            md={6}
            className="hydro-logo-panel-right d-flex flex-column align-items-center justify-content-center text-center p-4"
          >
            <Link to="/" className="hydro-brand-logo-link mb-3">
              <img src={logo} alt="Hydroscope logo" className="hydro-main-logo" />
            </Link>
          </Col>
        </Row>
      </div>
    </>
  );
};

export default LoginPage;