import React, { useState, useEffect, useContext } from 'react';
import api from '../api/client';
import { AuthContext } from '../context/AuthContext';
import { LogOut, Plus, FileText, Bell, Check, Trash2 } from 'lucide-react';

const StudentDashboard = () => {
    const { user, logout } = useContext(AuthContext);
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const [requestType, setRequestType] = useState('School Certificate');
    const [description, setDescription] = useState('');

    const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);

    useEffect(() => {
        fetchRequests();
        fetchNotifications();

        const interval = setInterval(fetchNotifications, 15000);
        return () => clearInterval(interval);
    }, []);

    const fetchNotifications = async () => {
        try {
            const res = await api.get('/api/notifications');
            setNotifications(res.data);
        } catch (err) {
            console.error("Erreur notifications:", err);
        }
    };

    const markAsRead = async (id) => {
        try {
            await api.put(`/api/notifications/${id}/read`);
            fetchNotifications();
        } catch (err) {
            console.error("Erreur marquage notification:", err);
        }
    };

    const markAllAsRead = async () => {
        try {
            await api.put('/api/notifications/read-all');
            fetchNotifications();
        } catch (err) {
            console.error("Erreur marquage global:", err);
        }
    };

    const unreadCount = notifications.filter(n => !n.is_read).length;

    const fetchRequests = async () => {
        try {
            const res = await api.get('/api/requests');
            setRequests(res.data);
        } catch (err) {
            console.error("Erreur de récupération des demandes:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/api/requests', { request_type: requestType, description });
            setIsModalOpen(false);
            setDescription('');
            fetchRequests();
        } catch (err) {
            console.error("Erreur de création:", err);
            alert("Erreur lors de la création de la demande. Veuillez réessayer.");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Voulez-vous vraiment supprimer cette demande ?")) return;
        try {
            await api.delete(`/api/requests/${id}`);
            fetchRequests();
        } catch (err) {
            console.error("Erreur de suppression:", err);
            alert("Erreur lors de la suppression. Veuillez réessayer.");
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'Pending': return <span className="badge badge-pending">En attente</span>;
            case 'In Progress': return <span className="badge badge-progress">En cours</span>;
            case 'Rejected': return <span className="badge badge-rejected">Rejeté</span>;
            case 'Ready': return <span className="badge badge-ready">Prêt</span>;
            default: return <span className="badge">{status}</span>;
        }
    };

    const getDocLabel = (type) => {
        switch (type) {
            case 'School Certificate': return 'Attestation de scolarité';
            case 'Transcript': return 'Relevé de notes';
            case 'Internship Agreement': return 'Convention de stage';
            default: return type;
        }
    };

    return (
        <div className="dashboard-layout">
            <header className="topbar">
                <img src="/ofpptlogo.png" alt="OFPPT Logo" className="topbar-logo" />
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <div style={{ textAlign: 'right' }}>
                        <div style={{ fontWeight: '600', fontSize: '0.875rem' }}>{user?.name}</div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Espace Stagiaire</div>
                    </div>

                    <div style={{ position: 'relative' }}>
                        <button
                            onClick={() => {
                                if (!showNotifications && unreadCount > 0) {
                                    markAllAsRead();
                                }
                                setShowNotifications(!showNotifications);
                            }}
                            className="btn btn-outline"
                            style={{ padding: '0.5rem', borderRadius: '50%', position: 'relative' }}
                            title="Notifications"
                        >
                            <Bell size={18} />
                            {unreadCount > 0 && (
                                <span style={{ position: 'absolute', top: '-1px', right: '-1px', backgroundColor: '#ef4444', color: 'white', fontSize: '0.6rem', fontWeight: 'bold', minWidth: '16px', height: '16px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 4px', border: '2px solid white', transform: 'translate(25%, -25%)' }}>
                                    {unreadCount}
                                </span>
                            )}
                        </button>

                        {showNotifications && (
                            <div style={{ position: 'absolute', top: '120%', right: '0', backgroundColor: 'var(--bg-color)', width: '300px', borderRadius: 'var(--radius-md)', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', zIndex: 100, border: '1px solid var(--border-color)', overflow: 'hidden' }}>
                                <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', fontWeight: '600', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span>Notifications</span>
                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 'normal' }}>{unreadCount} non lue(s)</span>
                                </div>
                                <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                                    {notifications.length === 0 ? (
                                        <div style={{ padding: '1.5rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Aucune notification</div>
                                    ) : (
                                        notifications.map(notif => (
                                            <div key={notif._id} style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', backgroundColor: notif.is_read ? 'transparent' : 'rgba(0, 85, 159, 0.05)', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                                                <div style={{ flex: 1 }}>
                                                    <div style={{ fontWeight: '600', fontSize: '0.875rem', marginBottom: '0.25rem', color: notif.is_read ? 'var(--text-muted)' : 'var(--ofppt-blue)' }}>{notif.title}</div>
                                                    {notif.sender_name && (
                                                        <div style={{ fontSize: '0.75rem', color: 'var(--ofppt-blue)', fontWeight: '500', marginBottom: '0.25rem' }}>
                                                            De : {notif.sender_name}
                                                        </div>
                                                    )}
                                                    <p style={{ margin: 0, fontSize: '0.875rem', color: notif.is_read ? 'var(--text-muted)' : 'var(--text-main)', fontWeight: notif.is_read ? 'normal' : '400' }}>{notif.message}</p>
                                                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{new Date(notif.created_at).toLocaleString('fr-FR')}</span>
                                                </div>
                                                {!notif.is_read && (
                                                    <button onClick={() => markAsRead(notif._id)} title="Marquer comme lu" style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--ofppt-blue)', padding: '0.25rem' }}>
                                                        <Check size={16} />
                                                    </button>
                                                )}
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    <button onClick={logout} className="btn btn-outline" style={{ padding: '0.5rem', borderRadius: '50%' }} title="Déconnexion">
                        <LogOut size={18} />
                    </button>
                </div>
            </header>

            <main className="main-content">
                <div className="page-header">
                    <div>
                        <h1>Mon Espace</h1>
                        <p>Gérez et suivez l'acheminement de vos documents administratifs en temps réel.</p>
                    </div>
                    <button 
                         onClick={() => setIsModalOpen(true)} 
                         className="btn btn-primary"
                         disabled={user?.status !== 'approved'}
                         title={user?.status !== 'approved' ? "Votre compte doit être validé d'abord" : ""}
                    >
                        <Plus size={18} style={{ marginRight: '0.5rem' }} />
                        Ajouter demande
                    </button>
                </div>

                {user?.status !== 'approved' && (
                    <div style={{ backgroundColor: '#fffbeb', color: '#b45309', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '2rem', border: '1px solid #fde68a', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <span style={{ fontSize: '1.25rem' }}>⚠️</span>
                        <div>
                            <strong style={{ display: 'block', fontSize: '0.875rem' }}>Compte en attente de validation</strong>
                            <span style={{ fontSize: '0.875rem' }}>Vous pourrez soumettre des demandes de documents dès que l'administration aura approuvé votre compte.</span>
                        </div>
                    </div>
                )}

                {loading ? (
                    <div className="loader">Chargement des données...</div>
                ) : (
                    <div className="card">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Document demandé</th>
                                    <th>Date de création</th>
                                    <th>Statut de traitement</th>
                                    <th style={{ width: '80px', textAlign: 'center' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {requests.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                                            <FileText size={48} style={{ opacity: 0.2, margin: '0 auto 1rem auto', display: 'block' }} />
                                            Vous n'avez soumis aucune demande pour le moment.
                                        </td>
                                    </tr>
                                ) : (
                                    requests.map(req => (
                                        <tr key={req._id}>
                                            <td style={{ fontWeight: '500' }}>
                                                {getDocLabel(req.request_type)}
                                            </td>
                                            <td>{new Date(req.created_at).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })}</td>
                                            <td>{getStatusBadge(req.status)}</td>
                                            <td style={{ textAlign: 'center' }}>
                                                <button 
                                                    onClick={() => handleDelete(req._id)}
                                                    style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '0.25rem' }}
                                                    title="Supprimer la demande"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </main>

            {/* Modal for new request */}
            {isModalOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(4px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 50 }}>
                    <div className="card" style={{ width: '100%', maxWidth: '500px', padding: '2rem' }}>
                        <h2 style={{ marginBottom: '1.5rem' }}>Formuler une demande</h2>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Type de document</label>
                                <select
                                    className="form-control"
                                    value={requestType}
                                    onChange={(e) => setRequestType(e.target.value)}
                                    required
                                >
                                    <option value="School Certificate">Attestation de scolarité</option>
                                    <option value="Transcript">Relevé de notes</option>
                                    <option value="Internship Agreement">Convention de stage</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Précisions / Description (Optionnel)</label>
                                <textarea
                                    className="form-control"
                                    rows="4"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Indiquez l'année scolaire, le motif, etc."
                                />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
                                <button type="button" className="btn btn-outline" onClick={() => setIsModalOpen(false)}>Annuler</button>
                                <button type="submit" className="btn btn-primary">Envoyer la demande</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StudentDashboard;
