import { LoginButton } from "@/components/auth/login-button";
import { BookmarkIcon } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-primary-50 via-white to-primary-100">
      <div className="text-center space-y-8 px-4">
        <div className="flex justify-center">
          <div className="bg-primary-600 text-white p-4 rounded-2xl shadow-lg">
            <BookmarkIcon size={48} strokeWidth={1.5} />
          </div>
        </div>
        
        <div className="space-y-4">
          <h1 className="text-5xl font-bold text-gray-900 tracking-tight">
            Smart Bookmark App
          </h1>
          <p className="text-xl text-gray-600 max-w-md mx-auto">
            Save, organize, and manage your bookmarks with real-time sync across all your devices.
          </p>
        </div>

        <div className="flex justify-center pt-4">
          <LoginButton />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto pt-12 text-left">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="text-primary-600 font-semibold mb-2">Google OAuth</div>
            <p className="text-gray-600 text-sm">Secure, seamless authentication with your Google account.</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="text-primary-600 font-semibold mb-2">Real-Time Sync</div>
            <p className="text-gray-600 text-sm">See your bookmarks update instantly across all open tabs.</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="text-primary-600 font-semibold mb-2">Private & Secure</div>
            <p className="text-gray-600 text-sm">Your bookmarks are private with row-level security enforced.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
