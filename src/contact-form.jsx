import { useState } from 'react';
import { contactLimits, gmailDraftUrl } from './contact-fields.js';

export function ContactForm({ recipient }) {
  const [error, setError] = useState('');

  function openDraft(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const name = fields.get('name').trim();
    const message = fields.get('message').trim();

    if (!name || !message) {
      setError('Enter your name and a message.');
      return;
    }

    setError('');
    window.open(gmailDraftUrl(recipient, name, message), '_blank', 'noopener,noreferrer');
  }

  return (
    <form className="contact-form" onSubmit={openDraft} aria-describedby="contact-form-help">
      <label>
        Name
        <input name="name" autoComplete="name" required maxLength={contactLimits.name} />
      </label>
      <label>
        Message
        <textarea name="message" required rows={4} maxLength={contactLimits.message} />
      </label>
      <button type="submit" className="primary-action">Send</button>
      <p id="contact-form-help" className="contact-form-help">
        Opens a draft in Gmail. Review it and click Send there.
      </p>
      {error && <p className="contact-form-error" role="alert">{error}</p>}
    </form>
  );
}
