import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle, ShieldAlert, Zap } from "lucide-react";
import { PublicComplaintFeed } from "../components/PublicComplaintFeed";

export const LandingPage = () => {
  return (
    <div className="flex flex-col min-h-[calc(100vh-64px)]">
      <main className="flex-1 w-full flex flex-col items-center pt-20 text-center px-4">
        <div className="max-w-3xl mx-auto mb-16">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-gray-900 mb-6">
            Student Complaint <span className="text-purple-600">Portal</span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-500 max-w-2xl mx-auto">
            A simple, transparent way to report issues, track resolutions, and keep our campus infrastructure running smoothly.
          </p>
        </div>

        {/* Public Feed Section */}
        <div className="w-full bg-white border-y border-gray-100 py-12">
          <PublicComplaintFeed />
        </div>

        {/* Features Section */}
        <div className="grid md:grid-cols-3 gap-8 my-24 max-w-5xl px-4">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center text-center hover:shadow-md transition">
              <div className="h-14 w-14 rounded-full bg-purple-100 flex items-center justify-center mb-6">
                <Zap className="h-7 w-7 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-900">Fast Reporting</h3>
              <p className="text-gray-500 text-sm leading-relaxed">Submit complaints instantly with specific categories and optional image evidence.</p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center text-center hover:shadow-md transition">
              <div className="h-14 w-14 rounded-full bg-purple-100 flex items-center justify-center mb-6">
                <CheckCircle className="h-7 w-7 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-900">Live Tracking</h3>
              <p className="text-gray-500 text-sm leading-relaxed">Follow your complaint's journey from submission to resolution in real-time.</p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center text-center hover:shadow-md transition">
              <div className="h-14 w-14 rounded-full bg-purple-100 flex items-center justify-center mb-6">
                <ShieldAlert className="h-7 w-7 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-900">Direct Communication</h3>
              <p className="text-gray-500 text-sm leading-relaxed">Issues are routed directly to the responsible administrative department securely.</p>
            </div>
        </div>
      </main>
    </div>
  );
};

