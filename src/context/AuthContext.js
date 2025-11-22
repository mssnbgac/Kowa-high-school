import React, { createContext, useContext, useState, useEffect } from 'react';
import { mockUsers, mockPayments } from '../utils/mockData';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [payments, setPayments] = useState(mockPayments);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for stored user session
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = (email, password) => {
    const foundUser = mockUsers.find(u => u.email === email && u.password === password);
    if (foundUser) {
      const userSession = { ...foundUser };
      delete userSession.password; // Don't store password in session
      setUser(userSession);
      localStorage.setItem('currentUser', JSON.stringify(userSession));
      return { success: true };
    }
    return { success: false, error: 'Invalid credentials' };
  };

  const register = (userData) => {
    // Check if user already exists
    const existingUser = mockUsers.find(u => u.email === userData.email);
    if (existingUser) {
      return { success: false, error: 'User already exists' };
    }

    const newUser = {
      id: Date.now(),
      ...userData,
      role: 'student',
      registrationDate: new Date().toISOString()
    };

    mockUsers.push(newUser);
    const userSession = { ...newUser };
    delete userSession.password;
    setUser(userSession);
    localStorage.setItem('currentUser', JSON.stringify(userSession));
    return { success: true };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('currentUser');
  };

  const makePayment = (paymentData) => {
    const newPayment = {
      id: Date.now(),
      studentId: user.id,
      studentName: user.name,
      ...paymentData,
      status: 'pending',
      date: new Date().toISOString(),
      receiptNumber: `RCP-${Date.now()}`
    };

    setPayments(prev => [...prev, newPayment]);
    return { success: true, payment: newPayment };
  };

  const confirmPayment = (paymentId) => {
    setPayments(prev => 
      prev.map(payment => 
        payment.id === paymentId 
          ? { ...payment, status: 'confirmed', confirmedDate: new Date().toISOString() }
          : payment
      )
    );
  };

  const value = {
    user,
    payments,
    login,
    register,
    logout,
    makePayment,
    confirmPayment,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}