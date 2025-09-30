import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { db, storage, auth } from "../firebase";
import { collection, doc, setDoc, getDocs, updateDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { signOut } from "firebase/auth";

const TASKS_TEMPLATE = [
  { id: "task1", date: "01-10-2026", title: "Problem Understanding", desc: "Analyze the problem deeply before jumping into solutions." },
  { id: "task2", date: "02-10-2026", title: "Solution Breakdown", desc: "List possible solutions and break down top 2–3 modules." },
  { id: "task3", date: "03-10-2026", title: "Base Prototype", desc: "Develop a working model focusing on the core module." },
  { id: "task4", date: "04-10-2026", title: "Add-on & Optimization", desc: "Implement unique features and improvements." },
  { id: "task5", date: "05-10-2026", title: "Automation", desc: "Automate processes where possible and scale efficiently." }
];

export default function MemberPage() {
  const { username } = useParams();
  const [tasks, setTasks] = useState([]);
  const [pdfs, setPdfs] = useState({});
  const navigate = useNavigate();

  // Logout
  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  // Fetch or initialize tasks
  useEffect(() => {
    const fetchTasks = async () => {
      const colRef = collection(db, "tasks", username, "userTasks");
      const snapshot = await getDocs(colRef);

      if (snapshot.empty) {
        for (let t of TASKS_TEMPLATE) {
          await setDoc(doc(db, "tasks", username, "userTasks", t.id), {
            title: t.title,
            desc: t.desc,
            date: t.date,
            status: "not completed",
            pdfUrl: null
          });
        }
        return fetchTasks();
      }

      const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      const ordered = TASKS_TEMPLATE.map(t => {
        const found = data.find(d => d.id === t.id);
        return found ? found : { ...t, status: "not completed", pdfUrl: null };
      });
      setTasks(ordered);
    };

    fetchTasks();
  }, [username]);

  // Complete a task
  const handleComplete = async (taskId) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    let pdfUrl = task.pdfUrl || null;

    if (pdfs[taskId]) {
      const fileRef = ref(storage, `${username}/${taskId}.pdf`);
      await uploadBytes(fileRef, pdfs[taskId]);
      pdfUrl = await getDownloadURL(fileRef);
    }

    await updateDoc(doc(db, "tasks", username, "userTasks", taskId), {
      status: "completed",
      pdfUrl
    });

    // Refresh tasks
    const snapshot = await getDocs(collection(db, "tasks", username, "userTasks"));
    const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    const ordered = TASKS_TEMPLATE.map(t => {
      const found = data.find(d => d.id === t.id);
      return found ? found : { ...t, status: "not completed", pdfUrl: null };
    });
    setTasks(ordered);
  };

  const completed = tasks.filter(t => t?.status === "completed").length;

  return (
    <div className="p-8 min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white relative">
      {/* Logout */}
      <button
        onClick={handleLogout}
        className="absolute top-6 right-6 bg-red-500 px-4 py-2 rounded-xl hover:bg-red-600 shadow-lg transition transform hover:scale-105"
      >
        Logout
      </button>

      {/* Welcome */}
      <h1 className="text-4xl font-extrabold mb-6 text-center tracking-wide">
        Welcome, <span className="text-blue-400">{username}</span>
      </h1>

      {/* Progress bar */}
      <div className="mb-8 text-center">
        <p className="text-lg">Progress: {completed} / {TASKS_TEMPLATE.length} tasks completed</p>
        <div className="w-1/2 mx-auto bg-gray-700 rounded-full h-3 mt-2">
          <div
            className="bg-blue-500 h-3 rounded-full transition-all"
            style={{ width: `${(completed / TASKS_TEMPLATE.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Tasks Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {tasks.map(task => (
          <div
            key={task?.id}
            className="bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-700 hover:border-blue-400 hover:shadow-blue-400/50 transition duration-300 transform hover:scale-105"
          >
            <h2 className="text-2xl font-bold text-blue-300">{task?.title}</h2>
            <p className="text-gray-400 mt-2">{task?.desc}</p>
            <p className="mt-2 text-sm text-gray-500">📅 {task?.date}</p>
            <p className="mt-1">
              <strong>Status:</strong>{" "}
              <span className={task?.status === "completed" ? "text-green-400" : "text-red-400"}>
                {task?.status}
              </span>
            </p>

            {task?.status === "not completed" && (
              <div className="flex items-center gap-3 mt-3">
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={e => setPdfs(prev => ({ ...prev, [task.id]: e.target.files[0] }))}
                  className="text-sm bg-gray-700 text-white px-2 py-1 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
                <button
                  onClick={() => handleComplete(task.id)}
                  className="bg-green-600 px-4 py-2 rounded hover:bg-green-700 transition transform hover:scale-105"
                >
                  Complete
                </button>
              </div>
            )}

            {task?.pdfUrl && (
              <a href={task.pdfUrl} target="_blank" rel="noreferrer" className="text-blue-400 mt-3 inline-block underline">
                View PDF
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
