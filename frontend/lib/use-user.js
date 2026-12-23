"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, clearToken, getToken } from "@/lib/api";

// Load the logged-in user. Only a rejected login sends them to the login page;
// if the server is down they stay logged in and `error` says why.
export function useUser() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");

  const logout = useCallback(() => {
    clearToken();
    router.replace("/login");
  }, [router]);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
      return;
    }
    api("/api/auth/me")
      .then(setUser)
      .catch((err) => {
        if (err.status === 401) logout();
        else setError(err.message);
      });
  }, [router, logout]);

  return { user, error, logout };
}
