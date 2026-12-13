export const contactLimits = { name: 100, message: 700 };

export function gmailDraftUrl(recipient, name, message) {
  const url = new URL('https://mail.google.com/mail/');
  url.search = new URLSearchParams({
    view: 'cm',
    fs: '1',
    to: recipient,
    su: 'New portfolio message',
    body: 'Name: ' + name + '\n\n' + message
  }).toString();
  return url.href;
}
