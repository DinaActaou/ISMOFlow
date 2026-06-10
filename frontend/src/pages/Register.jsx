import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/client';

const Register = () => {
    const [formData, setFormData] = useState({ name: '', email: '', password: '', study_year: '', study_field: '' });
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        try {
            await api.post('/api/auth/register', {
                ...formData,
                role: 'student'
            });
            navigate('/login');
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur lors de l\'inscription.');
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
                        <h2 style={{ marginBottom: '0.5rem' }}>Compte Stagiaire</h2>
                        <p style={{ marginBottom: '2rem' }}>Rejoignez la plateforme et simplifiez vos démarches.</p>

                        {error && (
                            <div style={{ backgroundColor: '#fef2f2', color: '#b91c1c', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1.5rem', fontSize: '0.875rem', border: '1px solid #fecaca' }}>
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Nom complet</label>
                                <input
                                    type="text"
                                    name="name"
                                    className="form-control"
                                    required
                                    value={formData.name}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="form-group">
                                <label>Adresse Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    className="form-control"
                                    required
                                    value={formData.email}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="form-group">
                                <label>Mot de passe</label>
                                <input
                                    type="password"
                                    name="password"
                                    className="form-control"
                                    required
                                    value={formData.password}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="form-group">
                                <label>Filière d'étude</label>
                                <select
                                    name="study_field"
                                    className="form-control"
                                    required
                                    value={formData.study_field}
                                    onChange={handleChange}
                                    style={{ cursor: 'pointer', backgroundColor: 'var(--bg-color)' }}
                                >
                                    <option value="" disabled>Sélectionnez votre filière</option>
                                    <option value="Développement digital">Développement digital</option>
                                    <option value="Intelligence Artificielle">Intelligence Artificielle</option>
                                    <option value="Infographie">Infographie</option>
                                    <option value="Infrastructure">Infrastructure</option>
                                </select>
                            </div>
                            <div className="form-group" style={{ marginBottom: '2rem' }}>
                                <label>Année d'étude</label>
                                <select
                                    name="study_year"
                                    className="form-control"
                                    required
                                    value={formData.study_year}
                                    onChange={handleChange}
                                    style={{ cursor: 'pointer', backgroundColor: 'var(--bg-color)' }}
                                >
                                    <option value="" disabled>Sélectionnez votre année</option>
                                    <option value="1ère année">1ère année</option>
                                    <option value="2ème année">2ème année</option>
                                </select>
                            </div>
                            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={isLoading}>
                                {isLoading ? 'Inscription en cours...' : 'Créer mon compte'}
                            </button>
                        </form>

                        <p style={{ textAlign: 'center', marginTop: '2rem', fontSize: '0.875rem' }}>
                            Déjà un compte ? <Link to="/login" style={{ color: 'var(--ofppt-blue)', textDecoration: 'none', fontWeight: '500' }}>Se connecter</Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
