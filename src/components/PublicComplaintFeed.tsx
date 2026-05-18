import { useState, useEffect } from "react";
import axios from "axios";
import { Badge } from "./ui/badge";
import { Filter, Clock } from "lucide-react";
import { socket } from "../lib/socket";
import { format, formatDistanceToNow } from "date-fns";

export const PublicComplaintFeed = () => {
  const [complaints, setComplaints] = useState<any[]>([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);

  const fetchComplaints = async () => {
    try {
      const res = await axios.get("/api/complaints/public");
      setComplaints(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();

    socket.on("complaint_created", () => {
      fetchComplaints();
    });

    socket.on("complaint_updated", () => {
      fetchComplaints();
    });

    socket.on("complaint_deleted", () => {
      fetchComplaints();
    });

    return () => {
      socket.off("complaint_created");
      socket.off("complaint_updated");
      socket.off("complaint_deleted");
    };
  }, []);

  const filtered = filter === "All" ? complaints : complaints.filter((c: any) => c.status === filter);

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Loading public feed...</div>;
  }

  return (
    <div className="w-full h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          Campus Activity
        </h2>
        <div className="flex bg-gray-100/80 p-1 rounded-xl overflow-x-auto w-full sm:w-auto backdrop-blur-sm border border-gray-200/50">
          {["All", "Submitted", "In Review", "Resolved"].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 text-sm font-semibold rounded-lg whitespace-nowrap transition-all duration-200 ${filter === f ? "bg-white text-purple-700 shadow-sm ring-1 ring-black/5" : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="relative flex-1 overflow-hidden bg-white/50 backdrop-blur-sm rounded-2xl border border-gray-100/50 p-4 shadow-[inset_0_2px_20px_rgba(0,0,0,0.02)]">
        
        {/* Gradient overlays for smooth scrolling effect */}
        <div className="absolute top-0 left-0 right-0 h-20 bg-gradient-to-b from-[#f8f9fa] to-transparent z-10 pointer-events-none" />
        <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-[#f8f9fa] to-transparent z-10 pointer-events-none" />

        {filtered.length === 0 ? (
          <div className="h-full flex items-center justify-center text-gray-400 font-medium">No complaints found.</div>
        ) : (
          <div className="flex flex-col gap-5 w-full animate-infinite-scroll">
            {/* Duplicate array for infinite scroll effect */}
            {[...filtered, ...filtered].map((c: any, index) => (
              <div key={`${c.id}-${index}`} className="bg-white/80 backdrop-blur p-5 rounded-2xl shadow-sm border border-gray-100/60 hover:shadow-md transition-all duration-300 hover:-translate-y-0.5">
                 <div className="flex justify-between items-start mb-3">
                  <div className="text-xs font-bold text-purple-700 bg-purple-50/80 px-2.5 py-1 rounded-lg uppercase tracking-wider">{c.category}</div>
                  <Badge variant="outline" className={`font-semibold border-0 ${
                    c.status === "Resolved" ? "bg-emerald-50 text-emerald-700" :
                    c.status === "In Review" ? "bg-blue-50 text-blue-700" :
                    "bg-amber-50 text-amber-700"
                  }`}>{c.status}</Badge>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2 leading-tight">{c.title}</h3>
                <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed mb-4">{c.description}</p>
                
                {c.status === "Resolved" && c.resolvedAt && (
                  <div className="mb-4 bg-emerald-50/50 p-2 rounded-lg border border-emerald-100/50">
                    <p className="text-[11px] font-bold text-gray-500">
                      Resolved on: {format(new Date(c.resolvedAt), "dd MMM yyyy")}
                    </p>
                    <p className="text-[11px] font-medium text-gray-400">
                      Resolved at: {format(new Date(c.resolvedAt), "hh:mm a")}
                    </p>
                  </div>
                )}

                {c.imageUrl && (
                  <div className="w-full h-32 bg-gray-50 rounded-xl overflow-hidden relative mb-4">
                    <img src={c.imageUrl} alt="Complaint Evidence" className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="mt-auto flex items-center gap-1.5 text-[11px] text-gray-500 font-medium bg-gray-50/50 w-fit px-2 py-1 rounded-md">
                  <Clock className="w-3 h-3" />
                  <span title={format(new Date(c.createdAt), "PPpp")}>
                    {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}
                  </span>
                  <span className="opacity-50 px-1">•</span>
                  <span>{format(new Date(c.createdAt), "MMM d, h:mm a")}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
