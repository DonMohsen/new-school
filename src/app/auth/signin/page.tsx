"use client";

import Image from "next/image";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

const SignInForm = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const error = searchParams.get("error");

  const handleCredentialsSignIn = async () => {
    setIsSubmitting(true);
    setSubmitError(null);
    const result = await signIn("credentials", {
      identifier,
      password,
      redirect: false,
      callbackUrl: "/",
    });
    setIsSubmitting(false);

    if (result?.ok) {
      router.push(result.url ?? "/");
      return;
    }

    if (result?.error) {
      setSubmitError(
        result.error === "CredentialsSignin"
          ? "Invalid username or password."
          : "Sign-in failed. Please try again."
      );
      return;
    }

    setSubmitError("Sign-in failed. Please try again.");
  };

  return (
    <div className="h-screen flex items-center justify-center bg-lamaSkyLight">
      <div className="bg-white p-12 rounded-md shadow-2xl flex flex-col gap-4">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Image src="/logo.png" alt="" width={24} height={24} />
          SchooLama
        </h1>
        <p className="text-gray-400">Sign in with Google or credentials</p>
        {error && (
          <p className="text-xs text-red-500">
            {error === "CredentialsSignin"
              ? "Invalid username or password."
              : "Sign-in failed. Please try again."}
          </p>
        )}
        {submitError && !error && (
          <p className="text-xs text-red-500">{submitError}</p>
        )}
        <div className="flex flex-col gap-2">
          <input
            className="p-2 rounded-md ring-1 ring-gray-300 text-sm"
            placeholder="Email or Username"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
          />
          <input
            className="p-2 rounded-md ring-1 ring-gray-300 text-sm"
            placeholder="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            className="bg-gray-900 text-white rounded-md text-sm p-[10px] disabled:opacity-60"
            disabled={isSubmitting}
            onClick={handleCredentialsSignIn}
          >
            {isSubmitting ? "Signing in..." : "Sign in with credentials"}
          </button>
        </div>
        <div className="text-xs text-gray-400 text-center">or</div>
        <button
          className="bg-blue-500 text-white rounded-md text-sm p-[10px]"
          onClick={() => signIn("google")}
        >
          Continue with Google
        </button>
      </div>
    </div>
  );
};

const SignInPage = () => {
  return (
    <Suspense fallback={<div className="h-screen bg-lamaSkyLight" />}>
      <SignInForm />
    </Suspense>
  );
};

export default SignInPage;
