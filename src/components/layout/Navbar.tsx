import { useAuth } from "../../hooks/useAuth";
import { Link, useNavigate } from "react-router-dom";
import { LogOut, Home, LayoutDashboard, Shield } from "lucide-react";

export const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <nav className="bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-center shadow-[0_2px_10px_rgba(0,0,0,0.02)] relative z-50">
      <div className="flex items-center space-x-4">
        <Link to="/" className="text-xl font-extrabold flex items-center gap-2 text-purple-700 tracking-tight">
          <Home className="w-5 h-5 text-purple-600" />
          CampusCare
        </Link>
      </div>

      <div className="flex items-center space-x-4">
        {user ? (
          <>
            <div className="text-[11px] font-extrabold text-purple-700 bg-purple-50 px-3 py-1.5 rounded-lg uppercase tracking-widest cursor-default shadow-sm border border-purple-100/50">
              {user.name} ({user.role})
            </div>
            <button
              onClick={handleLogout}
              className="text-gray-500 hover:text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors flex items-center gap-2 text-sm font-bold"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </>
        ) : (
          <div className="flex items-center space-x-3">
            <Link 
              to="/login"
              className="text-sm font-bold text-gray-600 hover:text-purple-700 px-4 py-2 rounded-lg hover:bg-purple-50 transition-colors"
            >
              Sign In
            </Link>
            
            <Link 
              to="/register"
              className="text-sm font-bold bg-purple-600 text-white px-5 py-2.5 rounded-lg hover:bg-purple-700 transition shadow-sm hover:shadow-md"
            >
              Sign Up
            </Link>

            <div className="w-px h-6 bg-gray-200 mx-2"></div>

            <Link 
              to="/admin-login"
              className="text-sm font-bold text-gray-700 flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gray-50 hover:bg-gray-100 border border-gray-200 transition shadow-sm"
            >
              <Shield className="w-4 h-4 text-gray-500" />
              Admin
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};
