import { useEffect, useState } from "react";
import { api } from "../api";

const Dashboard = ({ onLogout }) => {
  const [stats, setStats] = useState(null);
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [dashRes, interviewRes] = await Promise.all([
        api.get("/dashboard"),
        api.get("/interviews"),
      ]);

      setStats(dashRes.data);
      setInterviews(interviewRes.data);
    } catch (err) {
      console.error(err);
      if (err.response?.status === 401) {
        onLogout();
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading && !stats) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <p className="text-sm text-slate-500">Loading dashboard...</p>
      </div>
    );
  }

  

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-5xl mx-auto px-4 pt-8 pb-10">
        {/* Header */}
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              Interview Progress Dashboard
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Track your interview journey powered by your email.
            </p>
          </div>
          <button
            onClick={onLogout}
            className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
          >
            Logout
          </button>
        </header>

        {/* Stats */}
        {stats && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5">
              <Card title="Total Interviews" value={stats.totalInterviews} />
              <Card title="Mock" value={stats.mockCount} />
              <Card title="Real" value={stats.realCount} />
              <Card title="Total Rounds" value={stats.totalRounds} />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
              <Card title="Applied" value={stats.statusCount.applied} />
              <Card
                title="In Progress"
                value={stats.statusCount.inProgress}
              />
              <Card title="Rejected" value={stats.statusCount.rejected} />
              <Card title="Selected" value={stats.statusCount.selected} />
            </div>

            <p className="text-xs text-slate-500 mb-8">
              This dashboard updates automatically by reading interview-related
              emails sent to your registered email address.
            </p>
          </>
        )}

        {/* Email Tracked Interviews */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-slate-900">
              Email Tracked Interviews
            </h2>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">
                      Company
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">
                      Role
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">
                      Type
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">
                      Job
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">
                      Status
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">
                      Updated At
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {interviews.map((iv) => (
                    <tr
                      key={iv.id}
                      className="border-t border-slate-100 hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-4 py-2 text-slate-800">
                        {iv.company_name}
                      </td>
                      <td className="px-4 py-2 text-slate-800">
                        {iv.role_title}
                      </td>
                      <td className="px-4 py-2 capitalize text-slate-700">
                        {iv.interview_type}
                      </td>
                      <td className="px-4 py-2 capitalize text-slate-700">
                        {iv.job_type}
                      </td>
                      <td className="px-4 py-2">
                        <StatusBadge status={iv.current_status} />
                      </td>
                      <td className="px-4 py-2 text-slate-500">
                        {new Date(
                          iv.updated_at || iv.created_at
                        ).toLocaleString()}
                      </td>
                    </tr>
                  ))}

                  {interviews.length === 0 && (
                    <tr>
                      <td
                        colSpan="6"
                        className="px-4 py-8 text-center text-slate-500 text-sm"
                      >
                        No interview emails processed yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

const Card = ({ title, value }) => (
  <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col items-center justify-center">
    <div className="text-[11px] font-medium text-slate-500 mb-1 uppercase tracking-wide text-center">
      {title}
    </div>
    <div className="text-xl font-semibold text-slate-900">{value}</div>
  </div>
);

const StatusBadge = ({ status }) => {
  const normalized = (status || "").toLowerCase();

  let classes =
    "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ";
  if (normalized === "selected") {
    classes += "bg-emerald-50 text-emerald-700 border border-emerald-200";
  } else if (normalized === "rejected") {
    classes += "bg-rose-50 text-rose-700 border border-rose-200";
  } else if (normalized === "in progress") {
    classes += "bg-amber-50 text-amber-700 border border-amber-200";
  } else {
    classes += "bg-slate-50 text-slate-700 border border-slate-200";
  }

  return <span className={classes}>{status || "Unknown"}</span>;
};

export default Dashboard;
