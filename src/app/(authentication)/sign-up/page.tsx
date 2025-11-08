import { SignUpForm } from "@/features/authentication/components/sign-up-form";
// import { SignedInRedirector } from "@/features/auth/utils/signed-in-redirector";

const SignUpPage = async () => {
  // await SignedInRedirector();

  return ( 
    <div className="h-full flex items-center justify-center">
      <SignUpForm />
    </div>
  );
};
 
export default SignUpPage;