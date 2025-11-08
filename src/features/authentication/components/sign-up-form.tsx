"use client"

import { CardWrapper } from "./_helper_components/card-wrapper";
import { useLoginProviders } from "../hooks/use-login-provider";

export const SignUpForm = () => {
  const { IS_GOOGLE_LOGIN_ENABLED, IS_GITHUB_LOGIN_ENABLED } = useLoginProviders();
  const showSocial = IS_GOOGLE_LOGIN_ENABLED || IS_GITHUB_LOGIN_ENABLED;
  
  return (
    <CardWrapper
      headerLabel="Create an account"
      backButtonLabel="Already have an account?"
      backButtonHref="/sign-in"
      showSocial={showSocial}
    >
      <div className="text-center">
        Sign-up using Google or Github account.
      </div>
    </CardWrapper>
  );
};