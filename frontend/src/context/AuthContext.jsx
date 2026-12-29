import React, { createContext, useContext, useState, useEffect } from 'react';
import { api, clearTokens, hasSession, SESSION_EXPIRED_EVENT, storeTokens } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('fresveg_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [userProfile, setUserProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('fresveg_profile');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(true);

  const remember = (userObj, profile) => {
    setUser(userObj);
    setUserProfile(profile);
    localStorage.setItem('fresveg_user', JSON.stringify(userObj));
    localStorage.setItem('fresveg_profile', JSON.stringify(profile));
  };

  // Restore the session on app load, and end it when it can no longer be renewed.
  useEffect(() => {
    window.addEventListener(SESSION_EXPIRED_EVENT, logout);
    const restore = async () => {
      if (hasSession()) {
        try {
          const profile = await api.getAuthMe();
          remember(profile, profile);
        } catch (err) {
          // Without a connection the saved profile stays; an ended session triggers the event above.
          console.warn('Could not load the profile:', err.message);
        }
      } else {
        logout();
      }
      setLoading(false);
    };
    restore();
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, logout);
  }, []);

  // Keycloak OIDC Login (email or mobile number)
  const login = async (identifier, password, method = 'email') => {
    try {
      const response = await api.loginUser(identifier, password, method);
      const { user: userObj } = response;
      storeTokens(response);
      remember(userObj, userObj);

      return userObj;
    } catch (error) {
      console.error('Keycloak Login Error:', error);
      throw error;
    }
  };

  // Keycloak OIDC Register (supports email or phone OTP verification)
  const register = async (email, password, displayName, role = 'customer', phone = '', verificationChannel = 'email') => {
    try {
      const response = await api.registerUser({
        email,
        password,
        displayName,
        role,
        phone,
        verificationChannel
      });
      const { user: userObj, verification } = response;
      storeTokens(response);
      remember(userObj, userObj);

      return Object.assign({}, userObj, { verification: verification || null });
    } catch (error) {
      console.error('Keycloak Register Error:', error);
      throw error;
    }
  };

  // Account Recovery & Contact Verification
  const requestPasswordReset = async (email) => {
    return await api.forgotPassword(email);
  };

  const confirmPasswordReset = async ({ email, otp, newPassword }) => {
    return await api.resetPassword({ email, otp, newPassword });
  };

  const sendVerificationCode = async ({ channel = 'email', email, phone, uid } = {}) => {
    return await api.sendVerificationOtp({
      channel,
      email: email ?? user?.email,
      phone: phone ?? userProfile?.phone ?? user?.phone,
      uid: uid ?? user?.uid
    });
  };

  const verifyContactCode = async ({ channel = 'email', target, email, phone, otp, uid } = {}) => {
    const res = await api.verifyContactOtp({
      channel,
      target,
      email: email ?? user?.email,
      phone: phone ?? target ?? userProfile?.phone ?? user?.phone,
      otp,
      uid: uid ?? user?.uid
    });
    if (res?.user) {
      remember(res.user, res.user);
    }
    return res;
  };

  // Phone OTP Verification Helpers
  const sendPhoneOTP = async (phoneNumber) => {
    return await sendVerificationCode({ channel: 'phone', phone: phoneNumber });
  };

  const verifyPhoneOTP = async (otp, phoneNumber) => {
    return await verifyContactCode({ channel: 'phone', phone: phoneNumber, target: phoneNumber, otp });
  };

  // Logout
  const logout = async () => {
    clearTokens();
    localStorage.removeItem('fresveg_user');
    localStorage.removeItem('fresveg_profile');
    setUser(null);
    setUserProfile(null);
  };

  // Update Profile Data
  const updateProfile = async (newData) => {
    try {
      if (!user) return;

      const updatedProfile = await api.updateUserProfile(user.uid, {
        email: user.email,
        ...newData
      });

      const updatedUserObj = {
        ...user,
        displayName: updatedProfile.displayName || user.displayName,
        email: updatedProfile.email || user.email,
        phone: updatedProfile.phone ?? user.phone,
        emailVerified: Boolean(updatedProfile.emailVerified),
        phoneVerified: Boolean(updatedProfile.phoneVerified),
        photoURL: updatedProfile.photoURL || user.photoURL
      };

      remember(updatedUserObj, updatedProfile);
    } catch (error) {
      console.error('Error updating profile:', error);
      throw error;
    }
  };

  // Reload the profile, for example after a role change
  const loadUserProfile = async () => {
    try {
      const profile = await api.getAuthMe();
      setUserProfile(profile);
      localStorage.setItem('fresveg_profile', JSON.stringify(profile));
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const value = {
    user,
    userProfile,
    loading,
    login,
    register,
    requestPasswordReset,
    confirmPasswordReset,
    sendVerificationCode,
    verifyContactCode,
    sendPhoneOTP,
    verifyPhoneOTP,
    logout,
    updateProfile,
    loadUserProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
