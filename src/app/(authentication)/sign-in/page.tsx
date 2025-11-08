import { SignInForm } from "@/features/authentication/components/sign-in-form";
import { SignedInRedirector } from "@/features/authentication/utils/signed-in-redirector";

const SignInPage = async () => {
  await SignedInRedirector();
  return ( 
    <div className="h-full flex items-center justify-center">
      <SignInForm />
    </div>
  );
};
 
export default SignInPage;