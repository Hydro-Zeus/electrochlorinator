import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import "./Invite.css";
import { registerInvitedUser, RegisterUserPayload } from '@/api/adminApi';
import { showErrorToast, showSuccessToast } from '@/helpers/showToast';
import { NavLink } from 'react-router-dom';

type CreateAccountFormInputs = {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
  terms: boolean;
};

const CreateAccountPage = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    getValues, // To get current form values for payload
  } = useForm<CreateAccountFormInputs>();

  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  // Example: email ko URL se extract karna, ya invite token se
  // For now, hardcoded ya mock value use kar sakte ho.
  // Assuming a token might be in the URL, e.g., /create-account?token=...
  // Par abhi ke liye, hum sirf form field se value lenge.
  const invitedUserEmail = 'test9@yopmail.com'; // Change this to dynamic value later.

  const onSubmit = async (data: CreateAccountFormInputs) => {
    setLoading(true);
    setApiError(''); // Clear previous errors

    try {
      const payload: RegisterUserPayload = {
        username: data.username,
        first_name: data.firstName,
        last_name: data.lastName,
        email: data.email, // Assuming email is already filled from invite
        password: data.password,
      };

      const response = await registerInvitedUser(payload);

      if (response.success) {
        showSuccessToast("Success", response.message || "Account created successfully!");
        console.log("Account created successfully:", response.data);
        navigate('/login'); // Ya jo bhi next page ho
      } else {
        setApiError(response.message || 'Failed to create account.');
        showErrorToast("Error", response.message || "Failed to create account.");
      }
    } catch (error: any) {
      console.error("API Error:", error);
      const errorMessage = error?.response?.data?.message || 'Something went wrong. Please try again.';
      setApiError(errorMessage);
      showErrorToast("Error", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Default values set karna
  const defaultValues = {
    email: invitedUserEmail,
  };

  return (
    <div className="create-account-bg d-flex justify-content-center align-items-center min-vh-100">
      <Card className="create-account-card shadow-lg p-0">
        <Card.Body className="p-0">
          <div className="create-account-inner p-5">
            <div className="text-center mb-4">
              <h5 className="fw-semibold mb-2">Welcome!</h5>
              <p className="mb-4">Now, Let's open a secure account for you</p>
            </div>
            {apiError && <Alert variant="danger">{apiError}</Alert>}
            <Form onSubmit={handleSubmit(onSubmit)} autoComplete="off">
              <h6 className="mb-3 fw-bold">Personal Details</h6>
              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <Form.Group controlId="firstName" className="mb-0">
                    <Form.Label>First Name</Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="eg. John"
                      className="create-account-input"
                      {...register('firstName', { required: 'First Name is required' })}
                      isInvalid={!!errors.firstName}
                    />
                    <Form.Control.Feedback type="invalid">
                      {errors.firstName?.message}
                    </Form.Control.Feedback>
                  </Form.Group>
                </div>
                <div className="col-md-6">
                  <Form.Group controlId="lastName" className="mb-0">
                    <Form.Label>Last Name</Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="eg. Doe"
                      className="create-account-input"
                      {...register('lastName', { required: 'Last Name is required' })}
                      isInvalid={!!errors.lastName}
                    />
                    <Form.Control.Feedback type="invalid">
                      {errors.lastName?.message}
                    </Form.Control.Feedback>
                  </Form.Group>
                </div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <Form.Group controlId="username">
                    <Form.Label>Username</Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="eg. JohnDoe"
                      className="create-account-input"
                      {...register('username', { required: 'Username is required' })}
                      isInvalid={!!errors.username}
                    />
                    <Form.Control.Feedback type="invalid">
                      {errors.username?.message}
                    </Form.Control.Feedback>
                  </Form.Group>
                </div>
                <div className="col-md-6">
                  <Form.Group controlId="password">
                    <Form.Label>Password</Form.Label>
                    <Form.Control
                      type="password"
                      placeholder="Enter your password"
                      className="create-account-input"
                      {...register('password', {
                        required: 'Password is required',
                        minLength: {
                          value: 6,
                          message: 'Password must be at least 6 characters long',
                        },
                      })}
                      isInvalid={!!errors.password}
                    />
                    <Form.Control.Feedback type="invalid">
                      {errors.password?.message}
                    </Form.Control.Feedback>
                  </Form.Group>
                </div>
              </div>

              <Form.Group className="mb-3">
                <Form.Label>Email Address</Form.Label>
                <Form.Control
                  type="email"
                  placeholder="rajkthakre.weqne@hydrogen.com"
                  className="create-account-input"
                  {...register('email', { required: 'Email is required', pattern: /^\S+@\S+$/i })}
                  isInvalid={!!errors.email}
                  readOnly
                  defaultValue={invitedUserEmail}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.email?.message}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-4 d-flex align-items-center">
                <Form.Check
                  type="checkbox"
                  id="terms-checkbox"
                  {...register('terms', { required: 'You must agree to the terms' })}
                  isInvalid={!!errors.terms}
                  className="me-2"
                />
                <Form.Label htmlFor="terms-checkbox" className="mb-0 small text-muted">
                  I have read, understood and consent to the authorizations.
                </Form.Label>
                <Form.Control.Feedback type="invalid" className='ms-2'>
                  {errors.terms?.message}
                </Form.Control.Feedback>
              </Form.Group>

              <div className="d-grid">
                <Button
                  type="submit"
                  variant="primary"
                  className="btn-create-account d-flex align-items-center justify-content-center"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" className="me-2" />
                      Loading...
                    </>
                  ) : (
                    <>
                      Agree and login to your account
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-arrow-right ms-2" viewBox="0 0 16 16">
                        <path fillRule="evenodd" d="M1 8a.5.5 0 0 1 .5-.5h11.793l-3.147-3.146a.5.5 0 0 1 .708-.708l4 4a.5.5 0 0 1 0 .708l-4 4a.5.5 0 0 1-.708-.708L13.293 8.5H1.5A.5.5 0 0 1 1 8z" />
                      </svg>
                    </>
                  )}
                </Button>
              </div>
            </Form>
            <div className="text-center mt-3">
              <NavLink to="/login" className="text-muted small">
                Already have an account? Log in
              </NavLink>
            </div>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
};

export default CreateAccountPage;