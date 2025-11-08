"use client"

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BeatLoader } from "react-spinners";

import { FormError } from "@/components/custom/form-error";
import { FormSuccess } from "@/components/custom/form-success";

import { CardWrapper } from "./_helper_components/card-wrapper";
import { useExistingUserVerification } from "../api/use-existing-user-verification";

export const ExistingUserVerificationForm = () => {
  const searchParams = useSearchParams();
  // use to display error/success messages
  const [error, setError] = useState<string | undefined>();
  const [success, setSuccess] = useState<string | undefined>();
  
  const token = searchParams.get("token");
  const { mutate } = useExistingUserVerification();

  useEffect(() => {
    if (!token) {
      setError("Missing token!");
      return;
    }

    mutate(token, {
      onSuccess(data) {
        setError(undefined);

        if ("success" in data) {
          setSuccess(data.success);
        } else if ("error" in data) {
          setSuccess(undefined);
          setError(data.error);
        }
      },
      onError(error) {
        setError(error.message);
        setSuccess(undefined);
      },
    });
  }, [token, mutate]);
  
  return (
    <CardWrapper
      headerLabel="Confirming your verification"
      backButtonLabel="Back to sign-in"
      backButtonHref="/sign-in"
    >
      <div className="flex items-center w-full justify-center">
        {!success && !error && (
          <BeatLoader />
        )}
        <FormSuccess message={success} />
        {!success && (
          <FormError message={error} />
        )}
      </div>
    </CardWrapper>
  );
};