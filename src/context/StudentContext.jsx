import { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext";
import {
  schoolSubjects,
  collegeSubjects,
  SUBJECTS_VERSION,
} from "../data/defaultSubjects";

const StudentContext = createContext();

export const StudentProvider = ({ children }) => {
  const { authUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [studyLogs, setStudyLogs] = useState([]);

  /* ================= LOAD ON APP START ================= */
  useEffect(() => {
    if (!authUser) {
      setProfile(null);
      setSubjects([]);
      setTasks([]);
      setStudyLogs([]);
      return;
    }
    const userEmail = authUser;
    if (!userEmail) return;

    const profileKey = `studentProfile_${userEmail}`;
    const versionKey = `subjectsVersion_${userEmail}`;
    const subjectsKey = `subjects_${userEmail}`;
    const tasksKey = `tasks_${userEmail}`;
    const logsKey = `studyLogs_${userEmail}`;

    const storedProfile = JSON.parse(localStorage.getItem(profileKey));
    if (!storedProfile) return;

    setProfile(storedProfile);

    const educationType = storedProfile.educationType?.toLowerCase();
    const defaultSubjects =
      educationType === "school" ? schoolSubjects : collegeSubjects;

    const storedSubjects = JSON.parse(localStorage.getItem(subjectsKey)) || [];
    const storedVersion = Number(localStorage.getItem(versionKey)) || 0;

    let finalSubjects = storedSubjects;

    /* ===== FIRST LOGIN ===== */
    if (!storedSubjects.length) {
      finalSubjects = defaultSubjects;
      localStorage.setItem(subjectsKey, JSON.stringify(finalSubjects));
      localStorage.setItem(versionKey, SUBJECTS_VERSION);
    } else if (storedVersion < SUBJECTS_VERSION) {
      /* ===== VERSIONED MIGRATION ===== */
      const mergedDefaults = defaultSubjects.map((def) => {
        const existing = storedSubjects.find((s) => s.id === def.id);

        if (existing && existing.isUserModified) return existing;
        if (existing) return { ...existing, ...def, isUserModified: false };
        return def;
      });

      const customSubjects = storedSubjects.filter(
        (s) => !defaultSubjects.some((d) => d.id === s.id),
      );

      finalSubjects = [...mergedDefaults, ...customSubjects];

      localStorage.setItem(subjectsKey, JSON.stringify(finalSubjects));
      localStorage.setItem(versionKey, SUBJECTS_VERSION);
    }

    setSubjects(finalSubjects);

    setTasks(JSON.parse(localStorage.getItem(tasksKey)) || []);
    setStudyLogs(JSON.parse(localStorage.getItem(logsKey)) || []);
  }, [authUser]);

  /* ================= PROFILE ================= */
  const updateProfile = (updatedProfile) => {
    const userEmail = localStorage.getItem("authUser");
    if (!userEmail) return;

    const profileKey = `studentProfile_${userEmail}`;
    setProfile(updatedProfile);
    localStorage.setItem(profileKey, JSON.stringify(updatedProfile));
  };

  /* ================= SUBJECTS ================= */
  const addSubject = (subject) => {
    const userEmail = localStorage.getItem("authUser");
    if (!userEmail) return;

    const subjectsKey = `subjects_${userEmail}`;
    const updated = [...subjects, subject];
    setSubjects(updated);
    localStorage.setItem(subjectsKey, JSON.stringify(updated));
  };

  const deleteSubject = (id) => {
    const userEmail = localStorage.getItem("authUser");
    if (!userEmail) return;

    const subjectsKey = `subjects_${userEmail}`;
    const updated = subjects.filter((sub) => sub.id !== id);
    setSubjects(updated);
    localStorage.setItem(subjectsKey, JSON.stringify(updated));
  };

  /* ================= TASKS ================= */
  const updateTasks = (updatedTasks) => {
    const userEmail = localStorage.getItem("authUser");
    if (!userEmail) return;

    const tasksKey = `tasks_${userEmail}`;
    setTasks(updatedTasks);
    localStorage.setItem(tasksKey, JSON.stringify(updatedTasks));
  };

  /* ================= STUDY LOGS ================= */
  const addStudyLog = (log) => {
    const userEmail = localStorage.getItem("authUser");
    if (!userEmail) return;

    const logsKey = `studyLogs_${userEmail}`;
    const updated = [...studyLogs, log];
    setStudyLogs(updated);
    localStorage.setItem(logsKey, JSON.stringify(updated));
  };

  return (
    <StudentContext.Provider
      value={{
        profile,
        subjects,
        tasks,
        studyLogs,
        updateProfile,
        addSubject,
        deleteSubject,
        updateTasks,
        addStudyLog,
      }}
    >
      {children}
    </StudentContext.Provider>
  );
};

export const useStudent = () => useContext(StudentContext);
