/**
 * useAuthFetch — authenticated fetch wrapper using Clerk session token.
 *
 * Usage:
 *   const authFetch = useAuthFetch();
 *   const data = await authFetch("/pipeline");
 */
"use client";

import { useAuth } from "@clerk/nextjs";
import { useCallback } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export function useAuthFetch() {
  const { getToken } = useAuth();

  return useCallback(
    async (path: string, options: RequestInit = {}): Promise<Response> => {
      const token = await getToken();
      return fetch(`${API}${path}`, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(options.headers ?? {}),
        },
        credentials: "include",
      });
    },
    [getToken]
  );
}
