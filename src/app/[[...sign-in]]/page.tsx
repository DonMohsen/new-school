import { redirect } from "next/navigation";

const LegacySignInPage = () => {
  redirect("/auth/signin");
};

export default LegacySignInPage;
