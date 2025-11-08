"use client";

import { useState, useEffect } from "react";

export function useLoginProviders() {
  const [providers, setProviders] = useState({
    IS_GOOGLE_LOGIN_ENABLED: false,
    IS_GITHUB_LOGIN_ENABLED: false,
  });

  useEffect(() => {
    // Read from process.env during client-side render (Next.js exposes NEXT_PUBLIC_ envs)
    const googleEnabled = process.env.NEXT_PUBLIC_IS_GOOGLE_LOGIN_ENABLED === "true";
    const githubEnabled = process.env.NEXT_PUBLIC_IS_GITHUB_LOGIN_ENABLED === "true";

    setProviders({
      IS_GOOGLE_LOGIN_ENABLED: googleEnabled,
      IS_GITHUB_LOGIN_ENABLED: githubEnabled,
    });
  }, []);

  return providers;
}
