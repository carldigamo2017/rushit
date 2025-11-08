import React from 'react';

import { SignedInRedirector } from "@/features/authentication/utils/signed-in-redirector";

// TODO: Beautify the landing page.
const LandingPageLayout = async ({
  children
}: {
  children: React.ReactNode;
}) => {
  await SignedInRedirector();

  return (
    <div>
      {children}
    </div>
  )
}

export default LandingPageLayout
