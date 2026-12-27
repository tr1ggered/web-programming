const hardSkills = document.getElementById('hard-skills');
const copyButton = document.getElementById('copy-hard-skills');
const copyStatus = document.getElementById('copy-status');
let copyCount = 0;

copyButton.addEventListener('click', () => {
  const copy = hardSkills.cloneNode(true);
  copy.removeAttribute('id');
  copy.querySelector('ol').type = 'i';
  document.body.append(copy);
  copyCount += 1;
  copyStatus.textContent = `Копия № ${copyCount} добавлена в конец страницы.`;
});
