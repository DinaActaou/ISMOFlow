import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../api/client';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        try {
            await api.post('/api/auth/logout');
        } catch {
        }

        try {
            const res = await api.post('/api/auth/login', { email, password });
            login(res.data.role, res.data.name, res.data.id, res.data.status);

            if (res.data.role === 'admin') {
                navigate('/admin');
            } else {
                navigate('/dashboard');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur lors de la connexion.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <div className="auth-sidebar">
                    <img src="/ofpptlogo.png" alt="Logo de l'OFPPT" className="auth-sidebar-logo" />
                    <h1 style={{ color: 'var(--ofppt-blue)' }}>ISMOFlow</h1>
                </div>

                <div className="auth-content">
                    <div className="auth-form-wrapper">
                        <h2 style={{ marginBottom: '0.5rem' }}>Bienvenue sur ISMOFlow</h2>
                        <p style={{ marginBottom: '2rem' }}>Accédez à votre portail de gestion administrative.</p>

                        {error && (
                            <div style={{ backgroundColor: '#fef2f2', color: '#b91c1c', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1.5rem', fontSize: '0.875rem', border: '1px solid #fecaca' }}>
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Adresse Email</label>
                                <input
                                    type="email"
                                    className="form-control"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                            <div className="form-group" style={{ marginBottom: '2rem' }}>
                                <label>Mot de passe</label>
                                <input
                                    type="password"
                                    className="form-control"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={isLoading}>
                                {isLoading ? 'Connexion en cours...' : 'Se connecter'}
                            </button>
                        </form>

                        <p style={{ textAlign: 'center', marginTop: '2rem', fontSize: '0.875rem' }}>
                            Vous n'avez pas de compte ? <Link to="/register" style={{ color: 'var(--ofppt-blue)', textDecoration: 'none', fontWeight: '500' }}>S'inscrire</Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
