import { h } from '../../lib/dom.js';
import { openBackend } from './backend.js';
import { openEditor } from './editor.js';
import { openMessages } from './messages.js';
import { resources } from './resources.js';

const login = document.querySelector('#connexion');
const form = document.querySelector('#formulaire-connexion');
const demo = document.querySelector('#demonstration');
const loginError = form.querySelector('.login__error');
const dashboard = document.querySelector('#tableau-de-bord');
const tabsNode = document.querySelector('#onglets');
const panel = document.querySelector('#rubrique');

const backend = await openBackend();
let screen; // rubrique affichée : { canLeave, isDirty }

const tabs = [
  ...resources.map((resource) => ({ label: resource.tab, open: () => openEditor(panel, resource, backend, logout) })),
  { label: 'Messages', open: () => openMessages(panel, backend, logout) },
];

async function showTab(tab) {
  if (screen && !screen.canLeave()) return;
  screen = undefined;
  tabButtons.forEach((button, i) => { button.setAttribute('aria-pressed', String(tabs[i] === tab)); button.disabled = true; });
  panel.replaceChildren(h('p', { role: 'status' }, 'Chargement…'));
  try {
    screen = await tab.open();
  } catch (error) {
    console.error(error);
    panel.replaceChildren(h('div', { class: 'panel__form' }, h('p', { class: 'panel__error', role: 'alert' }, error.message), h('button', { class: 'btn', type: 'button', onclick: () => showTab(tab) }, 'Réessayer')));
  }
  tabButtons.forEach((button) => { button.disabled = false; });
}

const tabButtons = tabs.map((tab) => h('button', { class: 'pill tab', type: 'button', 'aria-pressed': 'false', onclick: () => showTab(tab) }, tab.label));
tabsNode.replaceChildren(...tabButtons, ...(backend.demo ? [h('p', { class: 'tabs__demo' }, 'Mode démonstration : les modifications restent dans ce navigateur.')] : []));

function openDashboard() {
  login.hidden = true;
  dashboard.hidden = false;
  showTab(tabs[0]);
}

async function logout() {
  if (screen && !screen.canLeave()) return;
  screen = undefined;
  await backend.logout();
  location.href = '/recrutement/';
}

addEventListener('beforeunload', (event) => { if (screen?.isDirty()) event.preventDefault(); });

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = form.querySelector('button');
  button.disabled = true;
  loginError.hidden = true;
  try {
    await backend.login(form.email.value.trim(), form.password.value);
    form.reset();
    openDashboard();
  } catch (error) {
    loginError.textContent = error.message;
    loginError.hidden = false;
  }
  button.disabled = false;
});
demo.querySelector('button').addEventListener('click', openDashboard);

form.hidden = backend.demo;
demo.hidden = !backend.demo;
const connected = !backend.demo && (await backend.session().catch(() => false));
if (connected) openDashboard();
else login.hidden = false;
