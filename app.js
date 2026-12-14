import { generateLocalDraft } from './drafts.js';

const form = document.querySelector('#content-form');
const generateBtn = document.querySelector('#generate-btn');
const regenerateBtn = document.querySelector('#regenerate-btn');
const copyBtn = document.querySelector('#copy-btn');
const downloadBtn = document.querySelector('#download-btn');
const output = document.querySelector('#draft-output');
const emptyState = document.querySelector('#empty-state');
const statusMessage = document.querySelector('#status-message');
const draftStatus = document.querySelector('#draft-status');

let currentDraft = '';
let version = 0;
let variant = 0;

function getFormData() {
  return Object.fromEntries(new FormData(form).entries());
}

function generate(isRegeneration = false) {
  generateBtn.disabled = true;
  regenerateBtn.disabled = true;
  draftStatus.textContent = 'WORKING';
  statusMessage.textContent = isRegeneration ? 'Creating another version…' : 'Creating your draft…';

  try {
    const data = getFormData();
    const draft = generateLocalDraft(data, variant);
    currentDraft = draft;
    output.textContent = currentDraft;
    output.hidden = false;
    emptyState.hidden = true;
    copyBtn.disabled = false;
    downloadBtn.disabled = false;
    regenerateBtn.disabled = false;

    version = isRegeneration ? version + 1 : 1;
    draftStatus.textContent = 'LOCAL DRAFT';
    statusMessage.textContent = `Draft ${version} created. Review it before using it.`;
  } catch (error) {
    statusMessage.textContent = error.message || 'Could not generate.';
    draftStatus.textContent = 'ERROR';
  } finally {
    generateBtn.disabled = false;
  }
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  variant = 0;
  generate(false);
});

regenerateBtn.addEventListener('click', () => {
  variant += 1;
  generate(true);
});

copyBtn.addEventListener('click', async () => {
  if (!currentDraft) return;
  await navigator.clipboard.writeText(currentDraft);
  statusMessage.textContent = 'Draft copied to clipboard.';
});

downloadBtn.addEventListener('click', () => {
  if (!currentDraft) return;
  const blob = new Blob([currentDraft], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `humbu-${form.elements.contentType.value}-draft.txt`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  statusMessage.textContent = 'Download started.';
});
