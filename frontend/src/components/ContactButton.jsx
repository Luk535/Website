import React from 'react';
import { Mail } from 'lucide-react';
import { contactEmail } from '../mock';

const ContactButton = () => (
  <section className="contact-section">
    <a
      href={`https://mail.google.com/mail/?view=cm&fs=1&to=${contactEmail}`}
      target="_blank"
      rel="noreferrer"
      className="contact-button"
    >
      <span className="contact-text">Contact</span>
      <div className="mail-icon-3d">
        <Mail size={48} strokeWidth={1.75} />
      </div>
    </a>
  </section>
);

export default ContactButton;
