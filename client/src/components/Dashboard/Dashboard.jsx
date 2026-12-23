import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// Dashboard now redirects to Profile, which shows all stats and activity.
const Dashboard = () => {
  const navigate = useNavigate();
  useEffect(() => {
    navigate('/profile', { replace: true });
  }, [navigate]);
  return null;
};

export default Dashboard;