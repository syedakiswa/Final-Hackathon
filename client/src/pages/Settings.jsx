function Settings() {
  return (
    <div className="page-content">
      <h2>Settings</h2>
      <p>Manage your admin account settings</p>

      <div className="settings-card">
        <h3>Admin Profile</h3>
        <p>Manage your account information.</p>

        <label>Name</label>
        <input type="text" placeholder="Admin Name" />

        <label>Email</label>
        <input type="email" placeholder="Admin Email" />

        <button>Save Changes</button>
      </div>
      
    </div>
  );
}

export default Settings;