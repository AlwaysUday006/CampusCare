import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Button } from "../components/ui/button";
import { Trash2, AlertCircle, Clock as ClockIcon, CheckCircle2, User, Clock } from "lucide-react";
import { PublicComplaintFeed } from "../components/PublicComplaintFeed";
import { socket } from "../lib/socket";
import { format, formatDistanceToNow } from "date-fns";

const COLORS = ['#9333ea', '#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

export const AdminDashboard = () => {
  const [complaints, setComplaints] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);

  const fetchData = async () => {
    try {
      const [compRes, statsRes] = await Promise.all([
        axios.get("/api/complaints"),
        axios.get("/api/analytics")
      ]);
      setComplaints(compRes.data);
      setStats(statsRes.data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchData();

    socket.on("complaint_created", () => fetchData());
    socket.on("complaint_updated", () => fetchData());
    socket.on("complaint_deleted", () => fetchData());

    return () => {
      socket.off("complaint_created");
      socket.off("complaint_updated");
      socket.off("complaint_deleted");
    };
  }, []);

  const handleStatusChange = async (id: string, status: string) => {
    await axios.put(`/api/complaints/${id}`, { status });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this complaint?")) return;
    await axios.delete(`/api/complaints/${id}`);
  };

  if (!stats) return <div className="p-8 text-center text-gray-500 font-medium">Loading Dashboard...</div>;

  const barData = [
    { name: "Resolved", value: stats.resolved, fill: "#10b981" },
    { name: "Open", value: stats.open, fill: "#f59e0b" }
  ];

  const renderColumn = (title: string, status: string, icon: any, colorClass: string, bgClass: string) => {
    const list = complaints.filter((c: any) => c.status === status);
    return (
      <div className={`flex flex-col h-full bg-white/50 backdrop-blur-sm rounded-2xl border border-gray-100 overflow-hidden shadow-[0_2px_10px_rgba(0,0,0,0.02)]`}>
        <div className={`p-5 border-b border-gray-100 flex items-center justify-between ${bgClass}`}>
          <div className="flex items-center gap-2.5">
            {icon}
            <h3 className={`font-bold ${colorClass} tracking-wide`}>{title}</h3>
          </div>
          <span className="bg-white/80 px-3 py-1 rounded-full text-xs font-bold shadow-sm">{list.length}</span>
        </div>
        <div className="p-4 flex-1 overflow-y-auto space-y-4 custom-scrollbar">
          {list.length === 0 ? (
            <div className="text-center text-sm font-medium text-gray-400 py-10 bg-white/40 rounded-xl border border-dashed border-gray-200">No {status.toLowerCase()} requests</div>
          ) : (
            list.map((c: any) => (
              <div key={c.id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100/60 hover:shadow-md transition-all group hover:-translate-y-0.5">
                <div className="flex justify-between items-start mb-3">
                  <span className="text-[10px] font-extrabold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-md tracking-wider uppercase">{c.category}</span>
                    <button onClick={() => handleDelete(c.id)} className="text-red-400 hover:text-white p-1.5 bg-red-50 rounded-lg hover:bg-red-500 transition-colors shadow-sm ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                      <Trash2 className="w-4 h-4" />
                    </button>
                </div>
                <h4 className="font-bold text-gray-900 text-[15px] mb-2 leading-tight">{c.title}</h4>
                
                {c.status === "Resolved" && c.resolvedAt && (
                  <div className="mb-3">
                    <p className="text-[11px] font-bold text-gray-500">
                      Resolved on: {new Date(c.resolvedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                    <p className="text-[11px] font-medium text-gray-400">
                      Resolved at: {new Date(c.resolvedAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                )}
                
                {/* Admin Only Hidden Info */}
                <div className="bg-amber-50/80 rounded-xl p-3 mt-4 mb-4 border border-amber-100/50">
                  <div className="flex items-center gap-1.5 mb-2 text-amber-800">
                     <User className="w-3.5 h-3.5" />
                     <span className="text-[10px] uppercase font-extrabold tracking-widest">Student Identity</span>
                  </div>
                  <div className="text-xs font-bold text-gray-900 truncate">{c.user.name}</div>
                  <div className="text-[11px] text-gray-500 truncate font-medium">{c.user.email}</div>
                </div>

                <div className="flex justify-between items-center mt-3 pt-4 border-t border-gray-50">
                   <div className="flex items-center gap-1.5 text-[11px] text-gray-400 font-medium bg-gray-50/50 w-fit px-2 py-1 rounded-md">
                     <Clock className="w-3 h-3" />
                     <span title={format(new Date(c.createdAt), "PPpp")}>
                       {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}
                     </span>
                   </div>
                  <Link to={`/complaints/${c.id}`} className="font-bold text-xs text-purple-600 hover:text-purple-700 flex items-center gap-1">View <span className="text-sm leading-none">&rarr;</span></Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        {/* Universal Public Feed Column */}
        <div className="flex flex-col h-[calc(100vh-8rem)] min-h-[600px] lg:border-r border-gray-100 lg:pr-8">
          <PublicComplaintFeed />
        </div>

        {/* Admin Specific Section */}
        <div className="flex flex-col h-[calc(100vh-8rem)] min-h-[600px] overflow-y-auto custom-scrollbar pr-2 pb-12">
          <div className="mb-10 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Admin Operations</h1>
            <p className="text-sm font-medium text-gray-500 mt-2">Platform analytics and centralized complaint management</p>
          </div>

          {/* Analytics Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-4">
               <Card className="bg-gradient-to-br from-gray-900 to-gray-800 border-0 text-white shadow-xl shadow-gray-900/20">
                <CardHeader className="pb-2"><CardTitle className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Total Cases</CardTitle></CardHeader>
                <CardContent><div className="text-4xl font-extrabold">{stats.total}</div></CardContent>
              </Card>
              <Card className="bg-white border-0 shadow-lg shadow-gray-200/50">
                <CardHeader className="pb-2"><CardTitle className="text-[11px] font-bold text-emerald-500 uppercase tracking-widest">Resolved</CardTitle></CardHeader>
                <CardContent><div className="text-4xl font-extrabold text-emerald-600">{stats.resolved}</div></CardContent>
              </Card>
              <Card className="bg-white border-0 shadow-lg shadow-gray-200/50">
                <CardHeader className="pb-2"><CardTitle className="text-[11px] font-bold text-blue-500 uppercase tracking-widest">In Review</CardTitle></CardHeader>
                <CardContent><div className="text-4xl font-extrabold text-blue-600">{complaints.filter((c:any) => c.status === "In Review").length}</div></CardContent>
              </Card>
               <Card className="bg-white border-0 shadow-lg shadow-gray-200/50">
                <CardHeader className="pb-2"><CardTitle className="text-[11px] font-bold text-amber-500 uppercase tracking-widest">Pending</CardTitle></CardHeader>
                <CardContent><div className="text-4xl font-extrabold text-amber-500">{complaints.filter((c:any) => c.status === "Submitted").length}</div></CardContent>
              </Card>
            </div>

            <Card className="shadow-lg shadow-gray-200/50 border-0 bg-white">
              <CardContent className="h-48 pt-6">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={stats.byCategory} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={45} outerRadius={75} fill="#8884d8" paddingAngle={5}>
                      {stats.byCategory.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}/>
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* 3 Column Kanban Board */}
          <div className="mb-6">
             <h2 className="text-2xl font-extrabold text-gray-900 mb-8 flex items-center gap-3">
               Review Board <span className="text-sm font-bold bg-purple-100 text-purple-700 px-3 py-1 rounded-lg">Live</span>
             </h2>
             <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-3 gap-4 lg:gap-6 h-full min-h-[500px]">
               {renderColumn("Pending", "Submitted", <AlertCircle className="w-5 h-5 text-amber-500" />, "text-amber-700", "bg-amber-50/50")}
               {renderColumn("In Review", "In Review", <ClockIcon className="w-5 h-5 text-blue-500" />, "text-blue-700", "bg-blue-50/50")}
               {renderColumn("Resolved", "Resolved", <CheckCircle2 className="w-5 h-5 text-emerald-500" />, "text-emerald-700", "bg-emerald-50/50")}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};
