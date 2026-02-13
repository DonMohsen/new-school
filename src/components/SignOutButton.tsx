"use client";

import { signOut } from "next-auth/react";

const SignOutButton = () => {
  return (
    <button
      className="bg-white rounded-full px-3 py-2 text-xs text-gray-700 ring-1 ring-gray-200"
      onClick={() => signOut({ callbackUrl: "/auth/signin" })}
    >
      Sign Out
    </button>
  );
};

export default SignOutButton;
