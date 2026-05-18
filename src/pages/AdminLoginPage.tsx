import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Shield } from "lucide-react";
import axios from "axios";

export const AdminLoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await axios.post("/api/auth/login", { email, password });
      login(res.data.user);
      navigate("/admin");
    } catch (err: any) {
      setError(err.response?.data?.error || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100">
        <div className="text-center">
          <div className="mx-auto w-16 h-16 bg-purple-100 flex items-center justify-center rounded-2xl mb-6">
             <Shield className="w-8 h-8 text-purple-600" />
          </div>
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Admin Portal</h2>
          <p className="mt-3 text-sm font-medium text-gray-500">Sign in to access centralized management</p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-5">
            <div>
              <label className="text-xs font-bold text-gray-700 uppercase tracking-widest mb-2 block">Admin Email</label>
              <Input 
                 value={email} 
                 onChange={e => setEmail(e.target.value)} 
                 required 
                 className="bg-gray-50/50 border-gray-200 focus:bg-white h-12"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-700 uppercase tracking-widest mb-2 block">Admin Password</label>
              <Input 
                 type="password" 
                 value={password} 
                 onChange={e => setPassword(e.target.value)} 
                 required 
                 className="bg-gray-50/50 border-gray-200 focus:bg-white h-12"
              />
            </div>
          </div>

          {error && <div className="text-sm font-bold text-red-500 bg-red-50 p-3 rounded-lg border border-red-100">{error}</div>}

          <Button type="submit" disabled={loading} className="w-full bg-purple-600 hover:bg-purple-700 h-14 text-base font-bold shadow-md hover:shadow-lg transition-all rounded-xl">
            {loading ? "Authenticating..." : "Secure Login"}
          </Button>
        </form>
      </div>
    </div>
  );
};
