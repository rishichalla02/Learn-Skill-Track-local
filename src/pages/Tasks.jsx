import { useEffect, useState } from "react";
import { useStudent } from "../context/StudentContext";
import Button from "../components/ui/Button";
import InputField from "../components/form/InputField";
import "../style/tasks.css";

const Tasks = () => {
  const { subjects } = useStudent();
  const today = new Date().toISOString().split("T")[0];
  const authUser = localStorage.getItem("authUser");

  const [progress, setProgress] = useState({});
  const [minutes, setMinutes] = useState({});

  // Load daily progress

  useEffect(() => {
    if (!authUser) return;

    const storageKey = `dailyProgress_${authUser}`;
    const saved = JSON.parse(localStorage.getItem(storageKey));

    const today = new Date().toISOString().split("T")[0];

    if (saved && saved.date === today) {
      setProgress(saved.subjects || {});
    } else {
      // Reset progress for new day
      const freshData = {
        date: today,
        subjects: {},
      };
      // Ensure weekly history initializes today with 0
      const historyKey = `weeklyHistory_${authUser}`;
      const history = JSON.parse(localStorage.getItem(historyKey)) || {};

      if (!history[today]) {
        history[today] = 0;
        localStorage.setItem(historyKey, JSON.stringify(history));
      }

      localStorage.setItem(storageKey, JSON.stringify(freshData));
      setProgress({});
    }
  }, [authUser]);

  const handleAddMinutes = (subject) => {
    const addMin = Number(minutes[subject.id]);
    if (!addMin) return;

    setProgress((prev) => {
      const current = prev[subject.id]?.studied || 0;
      const updatedStudied = Math.min(
        current + addMin,
        subject.dailyGoalMinutes,
      );

      const updatedProgress = {
        ...prev,
        [subject.id]: {
          studied: updatedStudied,
          goal: subject.dailyGoalMinutes,
        },
      };

      localStorage.setItem(
        `dailyProgress_${authUser}`,
        JSON.stringify({
          date: today,
          subjects: updatedProgress,
        }),
      );

      const historyKey = `weeklyHistory_${authUser}`;
      const existingHistory =
        JSON.parse(localStorage.getItem(historyKey)) || {};

      const todayTotal = Object.values(updatedProgress).reduce(
        (sum, item) => sum + (item.studied || 0),
        0,
      );

      existingHistory[today] = todayTotal;

      localStorage.setItem(historyKey, JSON.stringify(existingHistory));

      return updatedProgress;
    });

    setMinutes((prev) => ({ ...prev, [subject.id]: "" }));
  };

  const handleReset = (subjectId) => {
    setProgress((prev) => {
      const updated = { ...prev };
      delete updated[subjectId];

      localStorage.setItem(
        `dailyProgress_${authUser}`,
        JSON.stringify({ date: today, subjects: updated }),
      );
      return updated;
    });
  };

  return (
    <div className="task-container">
      <h1>Daily Study Tasks</h1>

      {subjects.map((sub) => {
        const studied = progress[sub.id]?.studied || 0;
        const goal = sub.dailyGoalMinutes;
        const completed = studied >= goal;
        const percent = Math.min((studied / goal) * 100, 100);

        return (
          <div className="task-card" key={sub.id}>
            <div className="task-header">
              <h3>{sub.name}</h3>
              <span className={completed ? "done" : "pending"}>
                {completed ? "Completed" : "In Progress"}
              </span>
            </div>

            <p className="task-progress">
              {studied} / {goal} minutes
            </p>

            <div className="progress-bar">
              <div
                className={`progress-fill ${completed ? "completed-bar" : ""}`}
                style={{ width: `${percent}%` }}
              />
            </div>

            <div className="task-action">
              <InputField
                type="number"
                placeholder="Minutes studied"
                value={minutes[sub.id] || ""}
                disabled={completed}
                onChange={(e) =>
                  setMinutes({
                    ...minutes,
                    [sub.id]: e.target.value,
                  })
                }
              />

              <Button
                variant="secondary"
                disabled={completed}
                onClick={() => handleAddMinutes(sub)}
              >
                Add
              </Button>

              <Button
                variant="danger"
                disabled={!completed}
                onClick={() => handleReset(sub.id)}
              >
                Reset
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default Tasks;
