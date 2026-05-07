"use client";

import { createClient } from "@/lib/supabase/client";
import { Chrome } from "lucide-react";
import { useState } from "react";

export function LoginButton() {
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    setIsLoading(true);
    const supabase = createClient();
    const redirectTo = `${window.location.origin}/auth/callback`;
    console.log("[DEBUG LOGIN] window.location.origin:", window.location.origin);
    console.log("[DEBUG LOGIN] redirectTo:", redirectTo);
    
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo,
      },
    });

    if (error) {
      console.error("Login error:", error);
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleLogin}
      disabled={isLoading}
      className="flex items-center gap-3 px-8 py-4 bg-white text-gray-700 font-medium rounded-xl shadow-md hover:shadow-lg hover:bg-gray-50 transition-all duration-200 border border-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <Chrome size={24} className="text-primary-500" />
      {isLoading ? "Connecting..." : "Sign in with Google"}
    </button>
  );
}
