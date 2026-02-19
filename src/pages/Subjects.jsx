import { useState } from "react";
import { useStudent } from "../context/StudentContext";
import Button from "../components/ui/Button";
import InputField from "../components/form/InputField";
import Loader from "../components/ui/Loader";
import "../style/subject.css";

const Subjects = () => {
  const { subjects, addSubject, deleteSubject } = useStudent();

  const [name, setName] = useState("");
  const [dailyGoalMinutes, setDGM] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const handleAddSubject = () => {
    if (!name || !dailyGoalMinutes) {
      alert("Please fill in all fields.");
      return;
    }

    setActionLoading(true);

    addSubject({
      id: name.toLowerCase().replace(/\s+/g, "_") + "_" + Date.now(),
      name,
      dailyGoalMinutes: Number(dailyGoalMinutes),
      isCustom: true,
    });

    setName("");
    setDGM("");
    setTimeout(() => setActionLoading(false), 500);
  };

  const handleDeleteSubject = (id) => {
    setActionLoading(true);
    deleteSubject(id);
    setTimeout(() => setActionLoading(false), 500);
  };

  if (!subjects) {
    return <Loader text="Loading Subjects..." />;
  }

  return (
    <div className="p-6 max-w-3xl mx-auto list-box">
      <h1 className="text-2xl font-bold mb-4">Subjects</h1>

      <div className="border p-4 rounded mb-6">
        <h2 className="text-lg font-semibold mb-2">
          {actionLoading ? "Processing..." : "Add Subject"}
        </h2>

        <InputField
          label="Subject Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Subject Name"
        />

        <InputField
          type="number"
          label="Daily Goal (Minutes)"
          value={dailyGoalMinutes}
          onChange={(e) => setDGM(e.target.value)}
          placeholder="Daily Goal (Minutes)"
        />

        <Button variant="primary" disabled={actionLoading} onClick={handleAddSubject}>
          Add Subject
        </Button>
      </div>

      <div className="space-y-3">
        {subjects.map((sub) => (
          <div
            key={sub.id}
            className="flex justify-between items-center border p-3 rounded"
          >
            <div>
              <h3 className="font-semibold">{sub.name}</h3>
              <p className="text-sm text-gray-600">
                Daily Goal: {sub.dailyGoalMinutes} min
              </p>
            </div>

            {sub.isCustom && (
              <Button
                variant="danger"
                disabled={actionLoading}
                onClick={() => handleDeleteSubject(sub.id)}
              >
                Delete
              </Button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Subjects;
