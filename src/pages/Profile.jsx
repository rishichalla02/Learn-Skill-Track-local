import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import InputField from "../components/form/InputField";
import Button from "../components/ui/Button";
import Loader from "../components/ui/Loader";
import "../style/profile.css";

const Profile = () => {
  const { isAuthenticated } = useAuth();
  const authUser = localStorage.getItem("authUser");

  const [profile, setProfile] = useState(null);
  const [originalProfile, setOriginalProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (authUser) {
      const stored = JSON.parse(
        localStorage.getItem(`studentProfile_${authUser}`),
      );
      if (stored) {
        setProfile(stored);
        setOriginalProfile(stored);
      }
    }
  }, [authUser]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = () => {
    localStorage.setItem(`studentProfile_${authUser}`, JSON.stringify(profile));
    setOriginalProfile(profile);
    setIsEditing(false);
    setMessage("Profile updated successfully ✔");
    setTimeout(() => setMessage(""), 3000);
  };

  const handleCancel = () => {
    setProfile(originalProfile);
    setIsEditing(false);
  };

  if (!profile) {
    return <Loader text="Loading Profile..." />;
  }

  return (
    <div className="profile-container">
      <h1>My Profile</h1>

      {message && <div className="success-msg">{message}</div>}

      <div className="profile-card">
        <div className="profile-grid">
          <InputField
            label="First Name"
            name="firstName"
            value={profile.firstName}
            onChange={handleChange}
            disabled={!isEditing}
          />

          <InputField
            label="Last Name"
            name="lastName"
            value={profile.lastName}
            onChange={handleChange}
            disabled={!isEditing}
          />

          <InputField
            label="Email"
            name="email"
            value={profile.email}
            onChange={handleChange}
            disabled={!isEditing}
          />

          <InputField
            label="Mobile"
            name="mobile"
            value={profile.mobile}
            onChange={handleChange}
            disabled={!isEditing}
          />

          <InputField label="Gender" value={profile.gender} disabled />

          <InputField
            label="Education Type"
            value={profile.educationType}
            disabled
          />

          <InputField label="Date of Birth" value={profile.dob} disabled />
        </div>

        <div className="profile-actions">
          {!isEditing ? (
            <Button variant="primary" onClick={() => setIsEditing(true)}>
              Edit Profile
            </Button>
          ) : (
            <>
              <Button variant="primary" onClick={handleSave}>
                Save Changes
              </Button>
              <Button
                variant="secondary"
                style={{ marginTop: "10px" }}
                onClick={handleCancel}
              >
                Cancel
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
