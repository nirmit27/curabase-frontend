import React, { useEffect, useMemo, useState } from "react";

import {
  getCurrentUser,
  changePassword as changePasswordRequest,
  loginUser,
  logoutUser,
  registerUser,
} from "./auth";
import { AuthContext } from "./sessionContext";


export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCurrentUser()
      .then(setUser)
      .catch((error) => {
        if (error?.response?.status !== 401) {
          console.error("Unable to restore the current session.", error);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      refreshUser: async () => {
        const currentUser = await getCurrentUser();
        setUser(currentUser);
        return currentUser;
      },
      login: async (credentials) => {
        const authenticatedUser = await loginUser(credentials);
        setUser(authenticatedUser);
        return authenticatedUser;
      },
      register: async (form) => {
        const authenticatedUser = await registerUser(form);
        setUser(authenticatedUser);
        return authenticatedUser;
      },
      changePassword: async (credentials) => {
        const currentUser = await changePasswordRequest(credentials);
        setUser(currentUser);
        return currentUser;
      },
      logout: async () => {
        try {
          await logoutUser();
        } finally {
          setUser(null);
        }
      },
    }),
    [user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
