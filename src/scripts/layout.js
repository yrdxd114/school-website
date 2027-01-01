// Menu mobile, liens simulés et inscription à la lettre d'information (toutes les pages).
import { sendError, subscribe } from '../lib/content.js';
import { toast } from '../lib/dom.js';

const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');

function setMenu(open) {
  nav.classList.toggle('is-open', open);
  toggle.setAttribute('aria-expanded', String(open));
}
toggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
document.addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false));
document.addEventListener('click', (e) => !e.target.closest('.header') && setMenu(false));

// Boutons [data-simulation="Eduka"] : un message s'affiche, sans quitter le site.
document.querySelectorAll('[data-simulation]').forEach((button) =>
  button.addEventListener('click', () => toast(`Redirection vers ${button.dataset.simulation}… (simulation)`)));

const form = document.querySelector('#newsletter');
const message = form.parentElement.querySelector('.form-message');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = form.querySelector('button');
  button.disabled = true;
  try {
    await subscribe(form.email.value.trim());
    form.hidden = true;
    message.style.color = 'var(--navy)';
    message.textContent = 'Merci pour votre inscription à la lettre d’information.';
  } catch (error) {
    message.textContent = sendError(error);
  }
  message.hidden = false;
  button.disabled = false;
});
