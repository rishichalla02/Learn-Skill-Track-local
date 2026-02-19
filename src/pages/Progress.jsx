import { useEffect, useState } from "react";
import { useStudent } from "../context/StudentContext";
import "../style/progress.css";

const Progress = () => {
  const { subjects } = useStudent();
  const [progress, setProgress] = useState({});
  const authUser = localStorage.getItem("authUser");

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem(`dailyProgress_${authUser}`));
    if (saved && saved.subjects) {
      setProgress(saved.subjects);
    }
  }, []);

  const totalGoal = subjects.reduce((sum, s) => sum + s.dailyGoalMinutes, 0);

  const totalStudied = subjects.reduce((sum, s) => {
    return sum + (progress[s.id]?.studied || 0);
  }, 0);

  const overallPercent =
    totalGoal > 0 ? Math.min((totalStudied / totalGoal) * 100, 100) : 0;

  return (
    <div className="progress-container">
      <h1>Study Progress</h1>

      {/* Overall Progress */}
      <div className="overall-card">
        <h2>Overall Progress</h2>
        <div className="overall-bar">
          <div
            className="overall-fill"
            style={{ width: `${overallPercent}%` }}
          />
        </div>
        <p>{Math.round(overallPercent)}% completed today</p>
      </div>

      {/* Subject-wise Progress */}
      <div className="subject-progress">
        {subjects.map((sub) => {
          const studied = progress[sub.id]?.studied || 0;
          const goal = sub.dailyGoalMinutes;
          const percent = Math.min((studied / goal) * 100, 100);
          const completed = studied >= goal;

          return (
            <div className="progress-card" key={sub.id}>
              <div className="progress-header">
                <h3>{sub.name}</h3>
                <span className={completed ? "done" : "pending"}>
                  {completed ? "Completed" : "In Progress"}
                </span>
              </div>

              <p>
                {studied} / {goal} minutes
              </p>

              <div className="progress-bar">
                <div
                  className={`progress-fill ${
                    completed ? "completed-bar" : ""
                  }`}
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Progress;