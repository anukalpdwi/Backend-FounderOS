import { AuthenticateWithRedirectCallback } from "@clerk/clerk-react";
import React from "react";

const SSOCallback: React.FC = () => {
  return <AuthenticateWithRedirectCallback />;
};

export default SSOCallback;