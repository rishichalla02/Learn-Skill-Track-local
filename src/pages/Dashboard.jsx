import { useEffect, useState } from "react";
import { useStudent } from "../context/StudentContext";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import "../style/dashboard.css";

const Dashboard = () => {
  const { subjects } = useStudent();
  const authUser = localStorage.getItem("authUser");

  const [progress, setProgress] = useState({});
  const [weeklyData, setWeeklyData] = useState([]);
  const [profile, setProfile] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem(`dailyProgress_${authUser}`));
    if (saved && saved.subjects) {
      setProgress(saved.subjects);
    }
  }, []);

  useEffect(() => {
    if (!authUser) return;

    const storedProfile = JSON.parse(
      localStorage.getItem(`studentProfile_${authUser}`),
    );

    if (storedProfile) {
      setProfile(storedProfile);
    }
  }, [authUser]);

  // Weekly Analytics
  useEffect(() => {
    if (!authUser) return;

    const loadWeeklyData = () => {
      const history =
        JSON.parse(localStorage.getItem(`weeklyHistory_${authUser}`)) || {};

      const weekData = [];
      const todayDate = new Date();
      const dayOfWeek = todayDate.getDay();

      const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

      const monday = new Date(todayDate);
      monday.setDate(todayDate.getDate() + mondayOffset);

      for (let i = 0; i < 7; i++) {
        const day = new Date(monday);
        day.setDate(monday.getDate() + i);

        const dateKey = day.toISOString().split("T")[0];

        const label = day.toLocaleDateString("en-US", {
          weekday: "short",
        });

        weekData.push({
          label,
          minutes: history[dateKey] || 0,
        });
      }

      setWeeklyData(weekData);
    };

    loadWeeklyData();

    // reload every 10 seconds (to detect new day without refresh)
    const interval = setInterval(loadWeeklyData, 10000);

    return () => clearInterval(interval);
  }, [authUser]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Calculations

  const totalSubjects = subjects.length;

  const totalGoalMinutes = subjects.reduce(
    (sum, s) => sum + s.dailyGoalMinutes,
    0,
  );

  const totalStudiedMinutes = subjects.reduce((sum, s) => {
    return sum + (progress[s.id]?.studied || 0);
  }, 0);

  const completedTasks = subjects.filter((s) => {
    const studied = progress[s.id]?.studied || 0;
    return studied >= s.dailyGoalMinutes;
  }).length;

  const remainingMinutes = Math.max(totalGoalMinutes - totalStudiedMinutes, 0);

  const pieData = [
    { name: "Studied", value: totalStudiedMinutes },
    { name: "Remaining", value: remainingMinutes },
  ];

  const COLORS = ["#22c55e", "#e2e8f0"];

  // Time and Greeting
  const hour = currentTime.getHours();

  let greeting = "Hello";

  if (hour < 12) greeting = "Good Morning";
  else if (hour < 17) greeting = "Good Afternoon";
  else greeting = "Good Evening";

  const formattedTime = currentTime.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  const formattedDate = currentTime.toLocaleDateString("en-US", {
    weekday: "long",
  });

  return (
    <div className="dashboard-container">
      <div className="dashboard-greeting">
        <h2>
          {greeting}, <span>{profile?.firstName || "Student"}</span> 👋
        </h2>

        <p className="motivation-line">
          Now start your learning with your skill and your timing.
        </p>

        <p className="date-time">
          {formattedDate} | {formattedTime}
        </p>
      </div>

      <h1>Dashboard Overview</h1>

      {/* Stat Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Subjects</h3>
          <p>{totalSubjects}</p>
        </div>
        <div className="stat-card">
          <h3>Completed Tasks</h3>
          <p>{completedTasks}</p>
        </div>
        <div className="stat-card">
          <h3>Total Study Minutes</h3>
          <p>{totalStudiedMinutes}</p>
        </div>
        <div className="stat-card">
          <h3>Daily Goal Minutes</h3>
          <p>{totalGoalMinutes}</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="circular-chart-section">
        <h2>Daily Completion</h2>

        <div className="chart-wrapper">
          <ResponsiveContainer width={250} height={250}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={70}
                outerRadius={100}
                paddingAngle={3}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>

          <div className="center-text">
            {totalGoalMinutes > 0
              ? Math.round((totalStudiedMinutes / totalGoalMinutes) * 100)
              : 0}
            %
          </div>
        </div>
      </div>

      {/* Weekly Analytics */}
      <div className="analytics-section">
        <h2>Weekly Study Analytics</h2>

        <div className="weekly-chart">
          {weeklyData.map((day, index) => (
            <div className="weekly-bar-wrapper" key={index}>
              <div className="weekly-bar-bg">
                <div
                  className="weekly-bar-fill"
                  style={{
                    height: `${day.minutes * 2}px`,
                  }}
                ></div>
              </div>
              <span>{day.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Goal Planner */}
      <div className="goal-section">
        <h2>Goal Planner</h2>
        <p>
          You have completed {completedTasks} out of {totalSubjects} tasks
          today.
        </p>
        <div className="goal-progress">
          <div
            className="goal-fill"
            style={{
              width: `${totalGoalMinutes > 0 ? (totalStudiedMinutes / totalGoalMinutes) * 100 : 0}%`,
            }}
          ></div>
        </div>
      </div>

      {/* Mini Calender view */}
      <div className="calendar-section">
        <h2>Calendar View</h2>
        <div className="calendar-grid">
          {[...Array(30)].map((_, i) => (
            <div
              key={i}
              className={`calendar-day ${
                i === new Date().getDate() - 1 ? "today" : ""
              }`}
            >
              {i + 1}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
