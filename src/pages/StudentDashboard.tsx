import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { PlusCircle, Search, CheckCircle2, Circle, Clock } from "lucide-react";
import { Badge } from "../components/ui/badge";
import { PublicComplaintFeed } from "../components/PublicComplaintFeed";
import { socket } from "../lib/socket";
import { format, formatDistanceToNow } from "date-fns";

export const StudentDashboard = () => {
  const [complaints, setComplaints] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Academics");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  
  const fetchComplaints = async () => {
    try {
      const res = await axios.get("/api/complaints");
      setComplaints(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchComplaints();

    socket.on("complaint_created", () => fetchComplaints());
    socket.on("complaint_updated", () => fetchComplaints());
    socket.on("complaint_deleted", () => fetchComplaints());

    return () => {
      socket.off("complaint_created");
      socket.off("complaint_updated");
      socket.off("complaint_deleted");
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData();
    formData.append("title", title);
    formData.append("category", category);
    formData.append("description", description);
    if (image) formData.append("image", image);

    try {
      await axios.post("/api/complaints", formData);
      setSuccessMsg("Complaint registered successfully!");
      setOpen(false);
      setTitle("");
      setDescription("");
      setImage(null);
      // Wait for socket or fetch manually, already fetched via socket, but fetching again is fine
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const renderTimeline = (status: string) => {
    const statuses = ["Submitted", "In Review", "Resolved"];
    const currentIdx = statuses.indexOf(status);

    return (
      <div className="flex items-center justify-between relative mt-4 mb-2">
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-gray-100 rounded-full" />
        <div className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-purple-500 rounded-full transition-all duration-500" style={{ width: `${(currentIdx / (statuses.length - 1)) * 100}%` }} />
        
        {statuses.map((s, i) => (
          <div key={s} className="relative flex flex-col items-center group">
            <div className={`w-6 h-6 rounded-full flex items-center justify-center border-2 border-white ${i <= currentIdx ? "bg-purple-600 text-white" : "bg-gray-200 text-gray-400"} z-10 shadow-sm transition-colors duration-500`}>
              {i <= currentIdx ? <CheckCircle2 className="w-3 h-3" /> : <Circle className="w-3 h-3" />}
            </div>
            {/* Tooltip for status */}
            <div className="absolute -bottom-6 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-800 text-white text-[10px] px-2 py-1 rounded whitespace-nowrap z-20 pointer-events-none">
              {s}
            </div>
          </div>
        ))}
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

        {/* Student Specific Section */}
        <div className="flex flex-col h-[calc(100vh-8rem)] min-h-[600px]">
          {successMsg && (
            <div className="mb-6 bg-green-50 text-green-700 p-4 rounded-xl flex items-center gap-2 border border-green-100 shadow-sm">
              <CheckCircle2 className="w-5 h-5" />
              {successMsg}
            </div>
          )}

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div>
              <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">My Complaints</h2>
              <p className="text-sm text-gray-500 mt-1.5 font-medium">Track and manage your specific reported issues</p>
            </div>
            
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger className="inline-flex items-center justify-center whitespace-nowrap bg-purple-600 text-white hover:bg-purple-700 shadow-md hover:shadow-lg px-6 py-4 text-sm font-bold rounded-xl transition-all hover:-translate-y-0.5">
                <PlusCircle className="mr-2 h-5 w-5" /> Register New Complaint
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px] border-0 shadow-2xl rounded-2xl">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-extrabold text-gray-900">Register New Complaint</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-5 pt-4">
                  <div className="space-y-2">
                    <Label className="font-semibold text-gray-700">Issue Title</Label>
                    <Input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Brief summary of the issue" className="bg-gray-50/50 border-gray-200 focus:bg-white" />
                  </div>
                  <div className="space-y-2">
                    <Label className="font-semibold text-gray-700">Category</Label>
                    <Select value={category} onValueChange={setCategory}>
                      <SelectTrigger className="bg-gray-50/50 border-gray-200 focus:bg-white">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Academics">Academics</SelectItem>
                        <SelectItem value="Hostel">Hostel</SelectItem>
                        <SelectItem value="Infrastructure">Infrastructure</SelectItem>
                        <SelectItem value="IT">IT Support</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="font-semibold text-gray-700">Detailed Description</Label>
                    <Textarea required value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Provide all necessary information..." className="h-32 bg-gray-50/50 border-gray-200 focus:bg-white resize-none"/>
                  </div>
                  <div className="space-y-2">
                    <Label className="font-semibold text-gray-700">Photographic Evidence (Optional)</Label>
                    <Input type="file" accept="image/*" onChange={(e) => setImage(e.target.files?.[0] || null)} className="bg-gray-50/50 border-gray-200" />
                  </div>
                  <Button type="submit" disabled={loading} className="w-full bg-purple-600 hover:bg-purple-700 py-6 text-base font-bold rounded-xl shadow-md mt-4 transition-all">
                    {loading ? "Submitting..." : "Submit Complaint"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 gap-6 overflow-y-auto custom-scrollbar pr-2 flex-1 pb-12">
            {complaints.length === 0 ? (
              <div className="col-span-full py-20 text-center bg-gray-50/50 border-2 border-dashed border-gray-200 rounded-2xl">
                 <Search className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                 <h3 className="text-xl font-bold text-gray-900">No complaints registered</h3>
                 <p className="text-gray-500 mt-2 font-medium">When you submit a complaint, it will appear here.</p>
              </div>
            ) : (
              complaints.map((c: any) => (
                <Card key={c.id} className="hover:shadow-xl transition-all duration-300 border-gray-100 rounded-2xl overflow-hidden flex flex-col group bg-white hover:-translate-y-1">
                  <CardHeader className="pb-3 bg-[#f8f9fa] border-b border-gray-100">
                    <div className="flex justify-between items-start mb-3">
                      <span className="text-[11px] font-extrabold text-purple-700 bg-purple-100 px-3 py-1.5 rounded-lg tracking-wider uppercase shadow-sm">{c.category}</span>
                      <Badge variant="outline" className={`border-0 font-bold ${
                        c.status === "Resolved" ? "bg-emerald-50 text-emerald-700" :
                        c.status === "In Review" ? "bg-blue-50 text-blue-700" :
                        "bg-amber-50 text-amber-700"
                      }`}>{c.status}</Badge>
                    </div>
                    <CardTitle className="text-xl font-bold mt-1 text-gray-900 line-clamp-1" title={c.title}>{c.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed h-11">{c.description}</p>
                      
                      {c.status === "Resolved" && c.resolvedAt && (
                        <div className="mt-3">
                          <p className="text-[11px] font-bold text-gray-500">
                            Resolved on: {new Date(c.resolvedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </p>
                          <p className="text-[11px] font-medium text-gray-400">
                            Resolved at: {new Date(c.resolvedAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      )}

                      {c.imageUrl && (
                        <div className="w-full h-32 bg-gray-50 rounded-xl mt-5 overflow-hidden border border-gray-100">
                          <img src={c.imageUrl} alt="attached" className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-500" />
                        </div>
                      )}
                    </div>

                    <div className="mt-8">
                      <div className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-3">Progress Tracker</div>
                      {renderTimeline(c.status)}
                      
                      <div className="flex justify-between items-center text-xs mt-8 pt-5 border-t border-gray-100">
                        <div className="flex items-center gap-1.5 text-gray-500 font-medium">
                           <Clock className="w-3.5 h-3.5" />
                           <span title={format(new Date(c.createdAt), "PPpp")}>
                             {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}
                           </span>
                        </div>
                        <Link to={`/complaints/${c.id}`} className="font-bold text-purple-600 hover:text-purple-700 flex items-center gap-1">
                          View Details <span className="text-lg leading-none">&rarr;</span>
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

