import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FaLock } from 'react-icons/fa';
import PublicLayout from './PublicLayout';
import { API_URL } from '../api';

const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const uid = searchParams.get('uid') || '';
    const token = searchParams.get('token') || '';
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');

        if (password !== confirmPassword) {
            setError('The passwords do not match.');
            return;
        }

        setIsSubmitting(true);
        try {
            const response = await fetch(`${API_URL}/api/password-reset/confirm/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ uid, token, new_password: password }),
            });
            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(data.message || 'Could not reset your password.');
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
                            <FaLock className="me-2" /> Choose a new password
                        </h3>
                        <section className="card p-4 shadow-sm nk-auth-card">
                            {submitted ? (
                                <div role="status" aria-live="polite">
                                    <p>Your password has been reset. You can now sign in.</p>
                                    <Link to="/login" className="nk-auth-register-link">
                                        Back to login
                                    </Link>
                                </div>
                            ) : !uid || !token ? (
                                <div role="alert">
                                    <p>This reset link is missing or invalid.</p>
                                    <Link to="/forgot-password" className="nk-auth-register-link">
                                        Request another reset link
                                    </Link>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit}>
                                    <div className="mb-3">
                                        <label htmlFor="new-password" className="form-label">
                                            New password
                                        </label>
                                        <input
                                            id="new-password"
                                            type="password"
                                            className="form-control"
                                            autoComplete="new-password"
                                            minLength={8}
                                            value={password}
                                            onChange={(event) => setPassword(event.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label htmlFor="confirm-password" className="form-label">
                                            Confirm new password
                                        </label>
                                        <input
                                            id="confirm-password"
                                            type="password"
                                            className="form-control"
                                            autoComplete="new-password"
                                            minLength={8}
                                            value={confirmPassword}
                                            onChange={(event) => setConfirmPassword(event.target.value)}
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
                                        {isSubmitting ? 'Saving…' : 'Reset password'}
                                    </button>
                                </form>
                            )}
                        </section>
                    </div>
                </div>
            </main>
        </PublicLayout>
    );
};

export default ResetPassword;
