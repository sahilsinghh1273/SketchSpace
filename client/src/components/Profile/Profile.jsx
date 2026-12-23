import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../utils/api';

const Profile = () => {
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [userRes, boardsRes] = await Promise.all([
          api.get('/auth'),
          api.get('/boards'),
        ]);
        setUser(userRes.data);
        setBoards(boardsRes.data);
      } catch (err) {
        console.error('Failed to load profile:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleLogout = async () => {
    try { await api.post('/auth/logout'); } catch (e) {}
    logout();
    navigate('/login');
  };

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : '—';

  const lastEdited = boards[0]?.updatedAt
    ? new Date(boards[0].updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : 'Never';

  const initials = user?.name
    ? user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-subtle text-lg animate-pulse">Loading profile...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 pt-32 md:p-12 md:pt-36 max-w-4xl mx-auto">
      {/* Back button */}
      <button
        onClick={() => navigate('/home')}
        className="flex items-center gap-2 text-subtle hover:text-highlight transition-colors group mb-6"
      >
        <svg className="w-5 h-5 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
        Back
      </button>

      {/* Header */}
      <h1 className="text-4xl font-bold text-highlight mb-10">
        Your <span className="text-accent">Profile</span>
      </h1>

      {/* Profile Card */}
      <div className="bg-secondary rounded-2xl border border-white/10 p-8 flex flex-col sm:flex-row items-center sm:items-start gap-8 mb-8 shadow-xl">
        {/* Avatar */}
        <div className="w-24 h-24 rounded-full bg-accent flex items-center justify-center text-primary text-3xl font-bold flex-shrink-0 shadow-lg shadow-accent/30">
          {initials}
        </div>

        {/* Info */}
        <div className="flex-1 text-center sm:text-left">
          <h2 className="text-3xl font-bold text-highlight">{user?.name || 'Unknown User'}</h2>
          <p className="text-subtle mt-1 text-lg">{user?.email || '—'}</p>
          <p className="text-subtle/60 text-sm mt-2">Member since {memberSince}</p>
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="px-5 py-2 rounded-xl border border-red-400/40 text-red-400 hover:bg-red-500/10 transition-colors text-sm font-medium self-start"
        >
          Logout
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
        <StatCard value={boards.length} label="Boards Created" />
        <StatCard value={boards.filter(b => b.collaborators?.length > 0).length} label="Shared Boards" />
        <StatCard value={lastEdited} label="Last Active" small />
      </div>

      {/* Recent Boards */}
      <div className="bg-secondary rounded-2xl border border-white/10 p-6 shadow-xl">
        <h3 className="text-xl font-semibold text-highlight mb-4">Recent Boards</h3>
        {boards.length === 0 ? (
          <p className="text-subtle text-sm">No boards yet. <span className="text-accent cursor-pointer hover:underline" onClick={() => navigate('/home')}>Create one!</span></p>
        ) : (
          <div className="flex flex-col gap-2">
            {boards.slice(0, 5).map(board => (
              <div
                key={board._id}
                onClick={() => navigate(`/whiteboard/${board._id}`)}
                className="flex items-center justify-between px-4 py-3 rounded-xl bg-primary/50 border border-white/5 hover:border-accent/40 hover:bg-primary/80 transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-accent"></div>
                  <span className="text-highlight font-medium group-hover:text-accent transition-colors">{board.boardName || 'Untitled Board'}</span>
                </div>
                <span className="text-subtle/60 text-xs">
                  {board.updatedAt ? new Date(board.updatedAt).toLocaleDateString() : '—'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const StatCard = ({ value, label, small }) => (
  <div className="bg-secondary rounded-2xl border border-white/10 p-5 flex flex-col items-center justify-center text-center shadow-lg">
    <span className={`font-bold text-accent ${small ? 'text-lg' : 'text-4xl'}`}>{value}</span>
    <span className="text-subtle text-sm mt-1">{label}</span>
  </div>
);

export default Profile;