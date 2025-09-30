import React, { useEffect, useState } from "react";
import { db, auth } from "../firebase";
import { collection, getDocs } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";

export default function LeaderPage() {
  const [data, setData] = useState([]);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  useEffect(() => {
    const fetchAll = async () => {
      const members = ["neha", "chris", "sofia", "roney", "siva"];
      let allTasks = [];
      for (let m of members) {
        const snap = await getDocs(collection(db, "tasks", m, "userTasks"));
        snap.forEach(d => allTasks.push({ user: m, ...d.data() }));
      }
      setData(allTasks);
    };
    fetchAll();
  }, []);

  return (
    <div className="p-8 min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white">
      <button
        onClick={handleLogout}
        className="absolute top-6 right-6 bg-red-500 px-4 py-2 rounded-xl hover:bg-red-600 shadow-lg"
      >
        Logout
      </button>

      <h2 className="text-4xl font-extrabold mb-6 text-center tracking-wide">
        👑 Leader Dashboard
      </h2>

      <div className="overflow-x-auto rounded-lg shadow-lg bg-gray-800">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-700 text-blue-300">
              <th className="p-3">User</th>
              <th className="p-3">Task</th>
              <th className="p-3">Status</th>
              <th className="p-3">PDF</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d, i) => (
              <tr key={i} className="border-b border-gray-600 hover:bg-gray-700 transition">
                <td className="p-3 capitalize">{d.user}</td>
                <td className="p-3">{d.title}</td>
                <td className="p-3">
                  {d.status === "completed" ? (
                    <span className="text-green-400 font-semibold">Completed</span>
                  ) : (
                    <span className="text-red-400 font-semibold">Not Completed</span>
                  )}
                </td>
                <td className="p-3">
                  {d.pdfUrl ? (
                    <a href={d.pdfUrl} target="_blank" rel="noreferrer" className="text-blue-400 underline">
                      View PDF
                    </a>
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
