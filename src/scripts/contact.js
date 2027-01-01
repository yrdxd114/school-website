import { sendError, sendMessage } from '../lib/content.js';
import { h } from '../lib/dom.js';

const form = document.querySelector('#contact');
const errorNode = form.querySelector('.form-message');

// « Postuler » sans lien dédié ouvre cette page avec le poste prérempli.
const poste = new URLSearchParams(location.search).get('poste');
if (poste) form.message.value = `Candidature : ${poste.slice(0, 150)}\n\n`;

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = form.querySelector('button');
  button.disabled = true;
  errorNode.hidden = true;
  try {
    const { name, email, message, website } = Object.fromEntries(new FormData(form));
    if (!website) await sendMessage({ name: name.trim(), email: email.trim(), message: message.trim() });
    form.replaceChildren(h('div', { class: 'contact__thanks', role: 'status' }, 'Merci, votre message a bien été transmis à notre équipe.'));
  } catch (error) {
    errorNode.textContent = sendError(error);
    errorNode.hidden = false;
    button.disabled = false;
  }
});
