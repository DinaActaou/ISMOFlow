import React, { useState, useEffect, useContext } from 'react';
import api from '../api/client';
import { AuthContext } from '../context/AuthContext';
import { LogOut, Filter, Bell, Check, Trash2 } from 'lucide-react';

const AdminDashboard = () => {
    const { user, logout } = useContext(AuthContext);
    const [activeTab, setActiveTab] = useState('requests');
    const [requests, setRequests] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('All');
    const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);

    useEffect(() => {
        fetchRequests();
        fetchUsers();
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
            const res = await api.get('/api/admin/requests');
            setRequests(res.data);
        } catch (err) {
            console.error("Erreur de récupération des demandes:", err);
        } finally {
            if (activeTab === 'requests') setLoading(false);
        }
    };

    const fetchUsers = async () => {
        try {
            const res = await api.get('/api/admin/users');
            setUsers(res.data);
        } catch (err) {
            console.error("Erreur de récupération des utilisateurs:", err);
        } finally {
            if (activeTab === 'users') setLoading(false);
        }
    };

    const handleUpdateStatus = async (id, newStatus) => {
        try {
            await api.put(`/api/admin/requests/${id}/status`, { status: newStatus });
            fetchRequests();
        } catch (err) {
            console.error("Erreur de mise à jour:", err);
            alert("Erreur lors de la mise à jour du statut.");
        }
    };

    const handleUserStatusUpdate = async (id, newStatus) => {
        try {
            await api.put(`/api/admin/users/${id}/status`, { status: newStatus });
            fetchUsers();
        } catch (err) {
            console.error("Erreur de mise à jour du stagiaire:", err);
            alert("Erreur lors de la mise à jour du stagiaire.");
        }
    };

    const handleDeleteUser = async (id) => {
        if (!window.confirm("Êtes-vous sûr de vouloir supprimer définitivement ce compte et toutes ses demandes associées ?")) return;
        try {
            await api.delete(`/api/admin/users/${id}`);
            fetchUsers();
        } catch (err) {
            console.error("Erreur lors de la suppression:", err);
            alert("Erreur lors de la suppression du stagiaire.");
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'Pending': return <span className="badge badge-pending">En attente</span>;
            case 'In Progress': return <span className="badge badge-progress">En cours</span>;
            case 'Rejected': return <span className="badge badge-rejected">Rejeté</span>;
            case 'Ready': return <span className="badge badge-ready">Prêt</span>;
            case 'pending': return <span className="badge badge-pending">En attente</span>;
            case 'approved': return <span className="badge badge-ready">Approuvé</span>;
            case 'rejected': return <span className="badge badge-rejected">Rejeté</span>;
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

    const filteredRequests = filter === 'All' ? requests : requests.filter(r => r.status === filter);

    return (
        <div className="dashboard-layout">
            <header className="topbar">
                <img src="/ofpptlogo.png" alt="OFPPT Logo" className="topbar-logo" />
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <div style={{ textAlign: 'right' }}>
                        <div style={{ fontWeight: '600', fontSize: '0.875rem' }}>{user?.name}</div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Administrateur ISMO</div>
                    </div>

                    {/* Notifications Dropdown */}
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
                <div className="page-header" style={{ alignItems: 'flex-end', borderBottom: '1px solid var(--border-color)', paddingBottom: '0' }}>
                    <div style={{ paddingBottom: '1.5rem' }}>
                        <h1>Espace Administration</h1>
                        <p>Gestion et suivi des stagiaires et de leurs documents.</p>
                    </div>
                </div>

                {/* Tabs */}
                <div style={{ display: 'flex', gap: '2rem', marginBottom: '1.5rem', borderBottom: '2px solid var(--border-color)', marginTop: '-2px' }}>
                    <button 
                        onClick={() => setActiveTab('requests')}
                        style={{ 
                            background: 'none', border: 'none', padding: '1rem 0', cursor: 'pointer', fontWeight: '600', fontSize: '1rem',
                            color: activeTab === 'requests' ? 'var(--ofppt-blue)' : 'var(--text-muted)',
                            borderBottom: activeTab === 'requests' ? '2px solid var(--ofppt-blue)' : '2px solid transparent',
                            marginBottom: '-2px'
                        }}
                    >
                        Demandes de documents
                    </button>
                    <button 
                        onClick={() => setActiveTab('users')}
                        style={{ 
                            background: 'none', border: 'none', padding: '1rem 0', cursor: 'pointer', fontWeight: '600', fontSize: '1rem',
                            color: activeTab === 'users' ? 'var(--ofppt-blue)' : 'var(--text-muted)',
                            borderBottom: activeTab === 'users' ? '2px solid var(--ofppt-blue)' : '2px solid transparent',
                            marginBottom: '-2px'
                        }}
                    >
                        Comptes Stagiaires
                    </button>
                </div>

                {activeTab === 'requests' && (
                    <>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: 'white', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '0 0.75rem', height: '42px' }}>
                                <Filter size={16} style={{ color: 'var(--text-muted)' }} />
                                <select
                                    value={filter}
                                    onChange={(e) => setFilter(e.target.value)}
                                    style={{ border: 'none', backgroundColor: 'transparent', outline: 'none', cursor: 'pointer' }}
                                >
                                    <option value="All">Tous les statuts</option>
                                    <option value="Pending">En attente</option>
                                    <option value="In Progress">En cours</option>
                                    <option value="Ready">Prêt</option>
                                    <option value="Rejected">Rejeté</option>
                                </select>
                            </div>
                        </div>

                        {loading ? (
                            <div className="loader">Chargement des requêtes...</div>
                        ) : (
                            <div className="card" style={{ overflowX: 'auto' }}>
                                <table className="table" style={{ minWidth: '800px' }}>
                                    <thead>
                                        <tr>
                                            <th>Stagiaire</th>
                                            <th>Document Demande</th>
                                            <th>Date</th>
                                            <th>Statut de traitement</th>
                                            <th style={{ textAlign: 'right' }}>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredRequests.length === 0 ? (
                                            <tr>
                                                <td colSpan="5" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                                                    Aucune demande ne correspond à vos critères.
                                                </td>
                                            </tr>
                                        ) : (
                                            filteredRequests.map(req => (
                                                <tr key={req._id}>
                                                    <td>
                                                        <div style={{ fontWeight: '600', color: 'var(--text-main)' }}>{req.student_id?.name || 'Stagiaire inconnu'}</div>
                                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>{req.student_id?.email}</div>
                                                    </td>
                                                    <td style={{ fontWeight: '500' }}>{getDocLabel(req.request_type)}</td>
                                                    <td style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{new Date(req.created_at).toLocaleDateString('fr-FR')}</td>
                                                    <td>{getStatusBadge(req.status)}</td>
                                                    <td style={{ textAlign: 'right' }}>
                                                        <select
                                                            className="form-control"
                                                            value={req.status}
                                                            onChange={(e) => handleUpdateStatus(req._id, e.target.value)}
                                                            style={{ width: 'auto', display: 'inline-block', padding: '0.5rem 2rem 0.5rem 1rem', cursor: 'pointer' }}
                                                        >
                                                            <option value="Pending">Remettre En attente</option>
                                                            <option value="In Progress">Marquer En cours</option>
                                                            <option value="Ready">Marquer Prêt</option>
                                                            <option value="Rejected">Rejeter la demande</option>
                                                        </select>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </>
                )}

                {activeTab === 'users' && (
                    <>
                        {loading ? (
                            <div className="loader">Chargement des utilisateurs...</div>
                        ) : (
                            <div className="card" style={{ overflowX: 'auto' }}>
                                <table className="table" style={{ minWidth: '800px' }}>
                                    <thead>
                                        <tr>
                                            <th>Stagiaire</th>
                                            <th>Filière & Année</th>
                                            <th>Date d'inscription</th>
                                            <th>Statut du compte</th>
                                            <th style={{ textAlign: 'right' }}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.length === 0 ? (
                                            <tr>
                                                <td colSpan="5" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                                                    Aucun stagiaire inscrit.
                                                </td>
                                            </tr>
                                        ) : (
                                            users.map(u => (
                                                <tr key={u._id}>
                                                    <td>
                                                        <div style={{ fontWeight: '600' }}>{u.name}</div>
                                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>{u.email}</div>
                                                    </td>
                                                    <td>
                                                        {(u.study_field || u.study_year) ? (
                                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                                                {u.study_field && <span style={{ fontSize: '0.85rem', fontWeight: '500' }}>{u.study_field}</span>}
                                                                {u.study_year && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{u.study_year}</span>}
                                                            </div>
                                                        ) : (
                                                            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontStyle: 'italic' }}>Non renseigné</span>
                                                        )}
                                                    </td>
                                                    <td style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{new Date(u.created_at).toLocaleDateString('fr-FR')}</td>
                                                    <td>{getStatusBadge(u.status)}</td>
                                                    <td style={{ textAlign: 'right' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.75rem' }}>
                                                            <div style={{ position: 'relative' }}>
                                                                <select
                                                                    className="form-control"
                                                                    value={u.status}
                                                                    onChange={(e) => handleUserStatusUpdate(u._id, e.target.value)}
                                                                    style={{ width: '140px', padding: '0.45rem 2rem 0.45rem 1rem', cursor: 'pointer', margin: 0, height: '36px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-color)', fontSize: '0.85rem' }}
                                                                >
                                                                    <option value="pending">En attente</option>
                                                                    <option value="approved">Approuver</option>
                                                                    <option value="rejected">Rejeter</option>
                                                                </select>
                                                            </div>
                                                            <button 
                                                                onClick={() => handleDeleteUser(u._id)}
                                                                style={{ 
                                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                                    background: '#fef2f2', border: '1px solid #fecaca', color: '#ef4444', 
                                                                    cursor: 'pointer', width: '36px', height: '36px', borderRadius: 'var(--radius-sm)',
                                                                    transition: 'all 0.2s', padding: 0
                                                                }}
                                                                onMouseOver={(e) => { e.currentTarget.style.background = '#fee2e2'; }}
                                                                onMouseOut={(e) => { e.currentTarget.style.background = '#fef2f2'; }}
                                                                title="Supprimer le stagiaire"
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </>
                )}
            </main>
        </div>
    );
};

export default AdminDashboard;
