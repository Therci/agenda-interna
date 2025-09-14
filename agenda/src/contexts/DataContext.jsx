import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const DataContext = createContext();

const API_BASE_URL = 'http://localhost:3001/api';

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

export const DataProvider = ({ children }) => {
  const { user, isAuthenticated, getAuthHeaders } = useAuth();

  const [auditoriums, setAuditoriums] = useState([]);
  const [events, setEvents] = useState([]);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({
    totalEvents: 0,
    upcomingEvents: 0,
    totalAuditoriums: 0,
    totalUsers: 0
  });
  const [loading, setLoading] = useState(false);

  // Fetch all data when user is authenticated
  useEffect(() => {
    if (isAuthenticated()) {
      fetchAllData();
    }
  }, [user]);

  const fetchAllData = async () => {
    if (!isAuthenticated()) return;

    setLoading(true);
    try {
      await Promise.all([
        fetchAuditoriums(),
        fetchEvents(),
        fetchUsers(),
        fetchStats()
      ]);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAuditoriums = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/auditoriums`, {
        headers: getAuthHeaders(),
      });

      if (response.ok) {
        const data = await response.json();
        setAuditoriums(data);
      } else {
        console.error('Failed to fetch auditoriums');
      }
    } catch (error) {
      console.error('Error fetching auditoriums:', error);
    }
  };

  const fetchEvents = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/events`, {
        headers: getAuthHeaders(),
      });

      if (response.ok) {
        const data = await response.json();
        setEvents(data);
      } else {
        console.error('Failed to fetch events');
      }
    } catch (error) {
      console.error('Error fetching events:', error);
    }
  };

  const fetchUsers = async () => {
    if (user?.role !== 'admin') return;

    try {
      const response = await fetch(`${API_BASE_URL}/users`, {
        headers: getAuthHeaders(),
      });

      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      } else {
        console.error('Failed to fetch users');
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/stats/overview`, {
        headers: getAuthHeaders(),
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data);
      } else {
        console.error('Failed to fetch stats');
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  // Auditorium CRUD operations
  const createAuditorium = async (auditoriumData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auditoriums`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(auditoriumData),
      });

      if (response.ok) {
        const newAuditorium = await response.json();
        setAuditoriums(prev => [...prev, newAuditorium]);
        return newAuditorium;
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create auditorium');
      }
    } catch (error) {
      console.error('Error creating auditorium:', error);
      throw error;
    }
  };

  const updateAuditorium = async (id, auditoriumData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auditoriums/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(auditoriumData),
      });

      if (response.ok) {
        const updatedAuditorium = await response.json();
        setAuditoriums(prev =>
          prev.map(aud => aud.id === id ? updatedAuditorium : aud)
        );
        return updatedAuditorium;
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update auditorium');
      }
    } catch (error) {
      console.error('Error updating auditorium:', error);
      throw error;
    }
  };

  const deleteAuditorium = async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auditoriums/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });

      if (response.ok) {
        setAuditoriums(prev => prev.filter(aud => aud.id !== id));
        return true;
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete auditorium');
      }
    } catch (error) {
      console.error('Error deleting auditorium:', error);
      throw error;
    }
  };

  // Event CRUD operations
  const createEvent = async (eventData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/events`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(eventData),
      });

      if (response.ok) {
        const newEvent = await response.json();
        setEvents(prev => [...prev, newEvent]);
        return newEvent;
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create event');
      }
    } catch (error) {
      console.error('Error creating event:', error);
      throw error;
    }
  };

  const updateEvent = async (id, eventData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/events/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(eventData),
      });

      if (response.ok) {
        const updatedEvent = await response.json();
        setEvents(prev =>
          prev.map(event => event.id === id ? updatedEvent : event)
        );
        return updatedEvent;
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update event');
      }
    } catch (error) {
      console.error('Error updating event:', error);
      throw error;
    }
  };

  const deleteEvent = async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/events/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });

      if (response.ok) {
        setEvents(prev => prev.filter(event => event.id !== id));
        return true;
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete event');
      }
    } catch (error) {
      console.error('Error deleting event:', error);
      throw error;
    }
  };

  // User CRUD operations (Admin only)
  const createUser = async (userData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/users`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(userData),
      });

      if (response.ok) {
        const newUser = await response.json();
        setUsers(prev => [...prev, newUser]);
        return newUser;
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create user');
      }
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  };

  const updateUser = async (id, userData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/users/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(userData),
      });

      if (response.ok) {
        const updatedUser = await response.json();
        setUsers(prev =>
          prev.map(u => u.id === id ? updatedUser : u)
        );
        return updatedUser;
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update user');
      }
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  };

  const deleteUser = async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/users/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });

      if (response.ok) {
        setUsers(prev => prev.filter(u => u.id !== id));
        return true;
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete user');
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      throw error;
    }
  };

  // Refresh data
  const refreshData = () => {
    fetchAllData();
  };

  const value = {
    auditoriums,
    events,
    users,
    stats,
    loading,
    createAuditorium,
    updateAuditorium,
    deleteAuditorium,
    createEvent,
    updateEvent,
    deleteEvent,
    createUser,
    updateUser,
    deleteUser,
    refreshData,
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};