import { useState } from "react";
import { useNavigate } from "react-router-dom";
import InputField from "../../components/form/InputField";
import RadioGroup from "../../components/form/RadioGroup";
import Button from "../../components/ui/Button";
import Loader from "../../components/ui/Loader";
import { schoolSubjects, collegeSubjects } from "../../data/defaultSubjects";
import "../../style/register.css";

const Register = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    gender: "",
    educationType: "",
    dob: "",
    mobile: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (Object.values(formData).some((v) => !v)) {
      alert("Please fill all the fields");
      return;
    }

    setLoading(true);

    setTimeout(() => {
      const email = formData.email;

      // Save profile (user-scoped)
      localStorage.setItem(`studentProfile_${email}`, JSON.stringify(formData));

      const subjects =
        formData.educationType === "school" ? schoolSubjects : collegeSubjects;

      // Save user-scoped data
      localStorage.setItem(`subjects_${email}`, JSON.stringify(subjects));
      localStorage.setItem(`subjectsVersion_${email}`, "1");
      localStorage.setItem(`tasks_${email}`, JSON.stringify([]));
      localStorage.setItem(`studyLogs_${email}`, JSON.stringify([]));

      setLoading(false);
      setSuccess(true);

      setTimeout(() => {
        navigate("/login");
      }, 1500);
    }, 1200);
  };

  return (
    <div className="reg-container">
      {loading && <Loader text="Registering Student..." />}
      {success && !loading && (
        <div className="success-msg">
          Registration Successful! Please Login.
        </div>
      )}
      <form onSubmit={handleSubmit} className="reg-card shadow-lg">
        <h2 className="title"> Student Registration </h2>
        <div className="grid">
          <InputField
            name="firstName"
            placeholder="First Name"
            value={formData.firstName}
            onChange={handleChange}
          />
          <InputField
            name="lastName"
            placeholder="Last Name"
            value={formData.lastName}
            onChange={handleChange}
          />
        </div>

        <InputField
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
        />
        <InputField
          type="password"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
        />
        <RadioGroup
          lable="Gender"
          name="gender"
          value={formData.gender}
          options={[
            { label: "Male", value: "Male" },
            { label: "Female", value: "Female" },
          ]}
          onChange={handleChange}
        />

        <RadioGroup
          lable="Education Type"
          name="educationType"
          value={formData.educationType}
          options={[
            { label: "School", value: "school" },
            { label: "College", value: "college" },
          ]}
          onChange={handleChange}
        />

        <InputField
          type="date"
          name="dob"
          value={formData.dob}
          onChange={handleChange}
        />
        <InputField
          type="tel"
          name="mobile"
          placeholder="Mobile Number"
          value={formData.mobile}
          onChange={handleChange}
        />

        <Button variant="primary" type="submit">
          Register
        </Button>

        <p className="login-link">
          Already registered?{" "}
          <span onClick={() => navigate("/login")}>Login</span>
        </p>
      </form>
    </div>
  );
};

export default Register;
