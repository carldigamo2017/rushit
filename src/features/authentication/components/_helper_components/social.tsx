"use client";

// This is the implementation will login to google or github
// without calling server actions
import { signIn } from "next-auth/react";
import { FcGoogle } from "react-icons/fc";
import { FaGithub } from "react-icons/fa";
import { useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import { DEFAULT_LOGIN_REDIRECT } from "@/config/routes";

import { useLoginProviders } from "../../hooks/use-login-provider";

export const Social = () => {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");
  const { IS_GOOGLE_LOGIN_ENABLED, IS_GITHUB_LOGIN_ENABLED } = useLoginProviders();
  const isOnlyGoogleEnabled = IS_GOOGLE_LOGIN_ENABLED && !IS_GITHUB_LOGIN_ENABLED;
  const isOnlyGithubEnabled = IS_GITHUB_LOGIN_ENABLED && !IS_GOOGLE_LOGIN_ENABLED;

  const onClick = (provider: "google" | "github") => {
    signIn(provider, {
      callbackUrl: callbackUrl || DEFAULT_LOGIN_REDIRECT,
      // callbackUrl: DEFAULT_LOGIN_REDIRECT,
    });
  }

  return (
    <div className="w-full flex items-center justify-center gap-x-2">
      {IS_GOOGLE_LOGIN_ENABLED && (
        <Button
          className={isOnlyGoogleEnabled ? "w-full" : "w-1/2"}
          size="sm"
          variant="outline"
          onClick={() => onClick("google")}
        >
          <FcGoogle className="h-5 w-5" />
        </Button>
      )}
      {IS_GITHUB_LOGIN_ENABLED && (
        <Button
          size="sm"
          className={isOnlyGithubEnabled ? "w-full" : "w-1/2"}
          variant="outline"
          onClick={() => onClick("github")}
        >
          <FaGithub className="h-5 w-5" />
        </Button>
      )}
    </div>
  );
};
