import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaEnvelope, FaSignInAlt } from 'react-icons/fa';
import PublicLayout from './PublicLayout';
import { API_URL } from '../api';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');
        setIsSubmitting(true);

        try {
            const response = await fetch(`${API_URL}/api/password-reset/request/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });
            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(data.message || 'Could not process your request.');
            }

            setSubmitted(true);
        } catch (requestError) {
            setError(requestError.message || 'Unable to reach the server. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <PublicLayout>
            <main className="container py-5 nk-auth-page nk-auth-login-page">
                <div className="row justify-content-center">
                    <div className="col-md-5 p-4">
                        <h3 className="text-center mb-4 nk-auth-title">
                            <FaEnvelope className="me-2" /> Reset your password
                        </h3>
                        <section className="card p-4 shadow-sm nk-auth-card">
                            {submitted ? (
                                <div role="status" aria-live="polite">
                                    <p>
                                        If an account exists for that email, a password reset
                                        link will be sent shortly.
                                    </p>
                                    <Link to="/login" className="nk-auth-register-link">
                                        <FaSignInAlt className="me-1" /> Back to login
                                    </Link>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit}>
                                    <p className="text-muted">
                                        Enter the email address on your account and we’ll send
                                        you a reset link.
                                    </p>
                                    <div className="mb-3">
                                        <label htmlFor="reset-email" className="form-label">
                                            Email address
                                        </label>
                                        <input
                                            id="reset-email"
                                            type="email"
                                            className="form-control"
                                            autoComplete="email"
                                            value={email}
                                            onChange={(event) => setEmail(event.target.value)}
                                            required
                                        />
                                    </div>
                                    {error && (
                                        <p className="text-danger" role="alert">{error}</p>
                                    )}
                                    <button
                                        type="submit"
                                        className="btn btn-success w-100 nk-brand-button"
                                        disabled={isSubmitting}
                                    >
                                        {isSubmitting ? 'Sending…' : 'Send reset link'}
                                    </button>
                                    <Link
                                        to="/login"
                                        className="d-block text-center mt-3 nk-auth-register-link"
                                    >
                                        Back to login
                                    </Link>
                                </form>
                            )}
                        </section>
                    </div>
                </div>
            </main>
        </PublicLayout>
    );
};

export default ForgotPassword;
