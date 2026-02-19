import { useState } from "react";
import { useNavigate } from "react-router-dom";
import InputField from "../../components/form/InputField";
import Button from "../../components/ui/Button";
import Loader from "../../components/ui/Loader";
import { useAuth } from "../../context/AuthContext";
import "../../style/login.css";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please enter email and password.");
      return;
    }

    // USER-SCOPED PROFILE CHECK
    const storedProfile = JSON.parse(
      localStorage.getItem(`studentProfile_${email}`)
    );

    if (!storedProfile) {
      setError("No account found. Please register first.");
      return;
    }

    if (storedProfile.password !== password) {
      setError("Invalid password.");
      return;
    }

    setLoading(true);

    setTimeout(() => {
      login(email); // sets authUser
      setLoading(false);
      navigate("/dashboard");
    }, 1000);
  };

  return (
    <div className="login-container">
      {loading && <Loader text="Logging in..." />}

      <form className="login-card" onSubmit={handleLogin}>
        <h2 className="title">Login</h2>

        {error && <div className="error-msg">{error}</div>}

        <InputField
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <InputField
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <Button type="submit" variant="primary">
          Login
        </Button>

        <p className="register-link">
          Don't have an account?{" "}
          <span onClick={() => navigate("/register")}>Register</span>
        </p>
      </form>
    </div>
  );
};

export default Login;