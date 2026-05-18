import { useEffect, useState } from "react";
import axios from "axios";
import { useParams, Link } from "react-router-dom";
import { Badge } from "../components/ui/badge";
import { ArrowLeft, Clock, User as UserIcon, Calendar, FileText, CheckCircle2, Circle, AlertCircle } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { format, formatDistanceToNow } from "date-fns";

export const ComplaintDetailsPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [complaint, setComplaint] = useState<any>(null);
  const [status, setStatus] = useState("");
  const [assignedTo, setAssignedTo] = useState("");

  const fetchComplaint = async () => {
    try {
      const res = await axios.get(`/api/complaints/${id}`);
      setComplaint(res.data);
      setStatus(res.data.status);
      setAssignedTo(res.data.assignedTo || "");
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchComplaint();
  }, [id]);

  const handleUpdate = async () => {
    await axios.put(`/api/complaints/${id}`, { status, assignedTo });
    fetchComplaint();
  };

  if (!complaint) return (
    <div className="flex h-[50vh] items-center justify-center text-gray-500 font-medium">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 rounded-full border-4 border-purple-200 border-t-purple-600 animate-spin" />
        Loading Details...
      </div>
    </div>
  );

  const statuses = ["Submitted", "In Review", "Resolved"];
  const currentIdx = statuses.indexOf(complaint.status);

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8">
      <Link to={user?.role === "admin" ? "/admin" : "/dashboard"} className="inline-flex items-center text-sm font-bold text-gray-500 hover:text-purple-600 mb-6 transition-colors bg-white hover:bg-purple-50 px-4 py-2 rounded-lg shadow-sm border border-gray-100">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
      </Link>

      <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/40 border border-gray-100 overflow-hidden">
        <div className="border-b border-gray-100 p-8 sm:p-10 bg-gradient-to-br from-gray-50 to-white relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
            <FileText className="w-48 h-48" />
          </div>
          
          <div className="flex flex-wrap items-center gap-3 mb-5 relative">
            <span className="text-[11px] font-extrabold text-purple-700 bg-purple-100 px-3 py-1.5 rounded-lg uppercase tracking-widest">{complaint.category}</span>
            <Badge variant="outline" className={`border-0 font-bold ${
              complaint.status === "Resolved" ? "bg-emerald-50 text-emerald-700" :
              complaint.status === "In Review" ? "bg-blue-50 text-blue-700" :
              "bg-amber-50 text-amber-700"
            }`}>{complaint.status}</Badge>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-3 leading-tight relative">{complaint.title}</h1>
          <p className="text-gray-400 text-sm font-mono relative tracking-wide">ID: <span className="text-gray-500 font-bold">{complaint.id}</span></p>
        </div>

        {/* Timeline */}
        <div className="px-8 py-10 border-b border-gray-100 bg-[#f8f9fa]">
          <h3 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-10 text-center">Resolution Progress Tracker</h3>
          <div className="flex items-center justify-between relative max-w-3xl mx-auto">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1.5 bg-gray-200 rounded-full" />
            <div className="absolute left-0 top-1/2 -translate-y-1/2 h-1.5 bg-purple-500 rounded-full transition-all duration-700 ease-out shadow-sm" style={{ width: `${(currentIdx / (statuses.length - 1)) * 100}%` }} />
            
            {statuses.map((s, i) => (
              <div key={s} className="relative flex flex-col items-center">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center border-[6px] border-[#f8f9fa] ${i <= currentIdx ? "bg-purple-600 text-white shadow-[0_0_0_2px_rgba(147,51,234,0.2)]" : "bg-gray-200 text-gray-400"} z-10 transition-colors duration-700`}>
                  {i <= currentIdx ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                </div>
                <span className={`absolute -bottom-8 text-[11px] font-bold uppercase tracking-widest ${i <= currentIdx ? "text-purple-700" : "text-gray-400"} whitespace-nowrap`}>{s}</span>
              </div>
            ))}
          </div>
          <div className="h-6"></div>
        </div>

        <div className="p-8 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 space-y-10">
              <section>
                <h3 className="text-sm font-extrabold text-gray-900 uppercase tracking-widest flex items-center mb-5 gap-2">
                  <FileText className="h-4 w-4 text-purple-600" /> Description
                </h3>
                <div className="prose max-w-none text-gray-700 text-[15px] bg-gray-50/50 p-6 rounded-2xl border border-gray-100 leading-relaxed min-h-[120px]">
                  <p className="whitespace-pre-wrap m-0 font-medium">{complaint.description}</p>
                </div>
              </section>

              {complaint.imageUrl && (
                <section>
                  <h3 className="text-sm font-extrabold text-gray-900 uppercase tracking-widest mb-5">Attached Image</h3>
                  <div className="rounded-2xl shadow-sm border border-gray-100 overflow-hidden bg-gray-50 p-2">
                    <img src={complaint.imageUrl} alt="Complaint Attachment" className="rounded-xl w-full h-auto max-h-[500px] object-contain bg-black/5" />
                  </div>
                </section>
              )}
            </div>

            <div className="space-y-6">
              <div className="bg-gray-50/80 p-6 rounded-2xl border border-gray-100">
                <h3 className="text-[11px] font-extrabold text-gray-400 mb-6 uppercase tracking-widest">Metadata</h3>
                <ul className="space-y-5">
                  <li className="flex items-start">
                    <div className="bg-white p-2 rounded-lg shadow-sm border border-gray-100 mr-3">
                      <UserIcon className="h-4 w-4 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-500 font-extrabold uppercase tracking-widest">Submitted By</p>
                      <p className="text-sm font-bold text-gray-900 mt-0.5">{complaint.user?.name}</p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <div className="bg-white p-2 rounded-lg shadow-sm border border-gray-100 mr-3">
                      <Calendar className="h-4 w-4 text-blue-500" />
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-500 font-extrabold uppercase tracking-widest">Reported</p>
                      <p className="text-sm font-bold text-gray-900 mt-0.5" title={format(new Date(complaint.createdAt), "PPpp")}>
                        {format(new Date(complaint.createdAt), "MMM d, yyyy")}
                      </p>
                      <p className="text-[11px] text-gray-400 font-medium mt-0.5">
                         {formatDistanceToNow(new Date(complaint.createdAt), { addSuffix: true })}
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <div className="bg-white p-2 rounded-lg shadow-sm border border-gray-100 mr-3">
                      <Clock className="h-4 w-4 text-emerald-500" />
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-500 font-extrabold uppercase tracking-widest">Last Updated</p>
                      <p className="text-sm font-bold text-gray-900 mt-0.5" title={format(new Date(complaint.updatedAt), "PPpp")}>
                        {formatDistanceToNow(new Date(complaint.updatedAt), { addSuffix: true })}
                      </p>
                    </div>
                  </li>
                  {complaint.status === "Resolved" && complaint.resolvedAt && (
                  <li className="flex items-start">
                    <div className="bg-emerald-50 p-2 rounded-lg shadow-sm border border-emerald-100 mr-3">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-[10px] text-emerald-600 font-extrabold uppercase tracking-widest">Resolved On</p>
                      <p className="text-sm font-bold text-emerald-900 mt-0.5">
                        {format(new Date(complaint.resolvedAt), "dd MMM yyyy")}
                      </p>
                      <p className="text-[10px] font-bold text-emerald-700/80 mt-0.5">
                        Resolved at: {format(new Date(complaint.resolvedAt), "hh:mm a")}
                      </p>
                    </div>
                  </li>
                  )}
                  {complaint.assignedTo && (
                    <li className="flex items-start mt-4 pt-4 border-t border-gray-200">
                      <div className="bg-purple-100 p-2 rounded-lg shadow-sm border border-purple-200 mr-3">
                        <UserIcon className="h-4 w-4 text-purple-700" />
                      </div>
                      <div>
                        <p className="text-[10px] text-purple-600 font-extrabold uppercase tracking-widest">Assigned To</p>
                        <p className="text-sm font-bold text-purple-900 mt-0.5">{complaint.assignedTo}</p>
                      </div>
                    </li>
                  )}
                </ul>
              </div>

              {user?.role === "admin" && (
                <div className="bg-purple-50/80 p-6 rounded-2xl border border-purple-100/50">
                  <h3 className="text-[11px] font-extrabold text-purple-600 mb-5 uppercase tracking-widest flex items-center gap-2">
                    <AlertCircle className="w-3.5 h-3.5" /> Admin Actions
                  </h3>
                  <div className="space-y-5">
                    <div className="space-y-2">
                      <label className="text-[11px] font-bold text-purple-800 uppercase tracking-widest">Resolution Status</label>
                      <Select value={status} onValueChange={setStatus}>
                        <SelectTrigger className="bg-white border-purple-200 shadow-sm font-bold">
                          <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Submitted" className="font-medium">Pending</SelectItem>
                          <SelectItem value="In Review" className="font-medium">In Review</SelectItem>
                          <SelectItem value="Resolved" className="font-medium text-emerald-600">Resolved</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[11px] font-bold text-purple-800 uppercase tracking-widest">Assign Staff Member</label>
                      <Input value={assignedTo} onChange={e => setAssignedTo(e.target.value)} placeholder="e.g. John Facility Mgr" className="bg-white border-purple-200 shadow-sm font-medium" />
                    </div>
                    <Button onClick={handleUpdate} className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-5 rounded-xl shadow-md transition-all hover:shadow-lg mt-2">Update Record</Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
