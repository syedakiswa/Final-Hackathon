function ContactSupport() {
  return (
    <div className="page-content">
      <h2>Contact Support</h2>
      <p>Need help? Our support team is here for you.</p>

      <div className="settings-card">
        <h3>Get in Touch</h3>

        <label>Support Email</label>
        <input
          type="email"
          value="support@sahulat.com"
          readOnly
        />

        <label>Subject</label>
        <input type="text" placeholder="Enter subject" />

        <label>Message</label>
        <textarea
          placeholder="Describe your issue..."
          rows="5"
        />

        <button>Send Message</button>
      </div>
    </div>
  );
}

export default ContactSupport;