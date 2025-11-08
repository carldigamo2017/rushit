"use client"

import { useLoginProviders } from "../hooks/use-login-provider";
import { CardWrapper } from "./_helper_components/card-wrapper";

export const SignInForm = () => {
  const { IS_GOOGLE_LOGIN_ENABLED, IS_GITHUB_LOGIN_ENABLED } = useLoginProviders();
  const showSocial = IS_GOOGLE_LOGIN_ENABLED || IS_GITHUB_LOGIN_ENABLED;

  return (
    <CardWrapper
      headerLabel="Welcome back"
      backButtonLabel="Don't have an account?"
      backButtonHref="/sign-up"
      showSocial={showSocial}
    >
      <div className="text-center">
        Sign-in using Google or Github account.
      </div>
    </CardWrapper>
  );
};