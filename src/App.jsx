import React, { useEffect, useState } from "react";
import { DEMO_USERS } from "./data";
import {
  loadUsers,
  saveUsers,
  loadSession,
  saveSession,
  clearSession,
  loadAllAnswers,
  saveAllAnswers,
} from "./utils/storage";
import Topbar from "./components/Topbar";
import Auth from "./components/Auth";
import Test from "./components/Test";
import TeacherDashboard from "./components/TeacherDashboard";
import LandingPage from "./LandingPage";

/**
 * Root App — default export.
 * Holds global user list, current session, and the allAnswers object.
 */
export default function App() {
  // load initial data from localStorage (or demo defaults)
  const [users, setUsers] = useState(() => loadUsers(DEMO_USERS));
  const [session, setSession] = useState(() => loadSession());
  const [allAnswers, setAllAnswers] = useState(() => loadAllAnswers());
  const [view, setView] = useState("landing"); // 'landing' | 'auth' | 'student' | 'teacher'

  // keep users in sync with localStorage
  useEffect(() => {
    saveUsers(users);
  }, [users]);

  // keep allAnswers persisted when changed
  useEffect(() => {
    saveAllAnswers(allAnswers);
  }, [allAnswers]);

  // Set initial view based on session
  useEffect(() => {
    if (session) {
      setView(session.role === "teacher" ? "teacher" : "student");
    } else {
      setView("landing");
    }
  }, [session]);

  // Auth helpers
  function findUser(username) {
    return users.find(
      (u) => u.username.toLowerCase() === username.toLowerCase()
    );
  }

  function signIn(username, password) {
    const user = findUser(username);
    if (user && user.password === password) {
      const s = {
        username: user.username,
        role: user.role,
        name: user.name || user.username,
      };
      setSession(s);
      saveSession(s);
      setView(user.role === "teacher" ? "teacher" : "student");
    } else {
      alert("Invalid credentials");
    }
  }

  function registerLocal(username, password, role = "student", name) {
    if (findUser(username)) {
      alert("Username already exists");
      return;
    }
    const u = { username, password, role, name: name || username };
    const next = [...users, u];
    setUsers(next);
    saveUsers(next);
    // sign in immediately
    signIn(username, password);
  }

  function signOut() {
    if (!window.confirm("Logout?")) return;
    clearSession();
    setSession(null);
    setView("landing");
  }

  // Demo helper
  function fillDemo(u, p) {
    signIn(u, p);
  }

  // persist allAnswers
  function saveAllAnswersLocal(next) {
    setAllAnswers({ ...next });
    saveAllAnswers(next);
  }

  // Go home button behavior
  function goHome() {
    if (!session) {
      setView("landing");
    } else if (session.role === "student") {
      setView("student");
    } else if (session.role === "teacher") {
      setView("teacher");
    }
  }

  // Seed demo users if local storage empty
  useEffect(() => {
    if (!users || users.length === 0) {
      setUsers(DEMO_USERS.slice());
    }
  }, [users]);

  return (
    <div className="wrap">
      <div className="brand">
        <div className="logo">N</div>
        <div>
          <h1>Nexus</h1>
        </div>
      </div>

      <Topbar
        session={session}
        onHome={goHome}
        onLogin={() => setView("auth")}
        onLogout={signOut}
        onOpenDashboard={() => setView("teacher")}
      />

      {/* Landing Page */}
     {view === "landing" && <LandingPage onLogin={() => setView("auth")} />}


      {/* Auth */}
      {!session && view === "auth" && (
        <Auth
          onSignIn={signIn}
          onRegister={(u, p) => registerLocal(u, p, "student", u)}
          fillDemo={fillDemo}
        />
      )}

      {/* Student Test Section */}
      {session && session.role === "student" && view === "student" && (
        <Test
          session={session}
          allAnswers={allAnswers}
          saveAllAnswers={(next) => saveAllAnswersLocal(next)}
        />
      )}

      {/* Teacher Dashboard */}
      {session && session.role === "teacher" && view === "teacher" && (
        <TeacherDashboard
          users={users}
          allAnswers={allAnswers}
          saveAllAnswers={(next) => saveAllAnswersLocal(next)}
        />
      )}
    </div>
  );
}
