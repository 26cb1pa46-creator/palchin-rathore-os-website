// Shared navigation, theme and interactive learning tools.
document.addEventListener('DOMContentLoaded', () => {
  const themeToggle = document.getElementById('themeToggle');
  if (localStorage.getItem('oslearn-theme') === 'dark') document.body.classList.add('dark');
  themeToggle?.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    localStorage.setItem('oslearn-theme', document.body.classList.contains('dark') ? 'dark' : 'light');
  });
  document.getElementById('menuToggle')?.addEventListener('click', () => {
    document.getElementById('mainNav')?.classList.toggle('open');
  });

  // Process life-cycle simulator
  const states = [
    ['New', 'The process is being created. The OS prepares its process control information.'],
    ['Ready', 'The process is in memory and waiting for the CPU to be assigned.'],
    ['Running', 'The CPU is currently executing instructions from this process.'],
    ['Waiting', 'The process is waiting for an event, such as an I/O operation, to finish.'],
    ['Terminated', 'The process has completed or has been stopped by the operating system.']
  ];
  let stateIndex = 0;
  const renderState = () => {
    document.querySelectorAll('.state').forEach((button, i) => button.classList.toggle('active', i === stateIndex));
    const explain = document.getElementById('stateExplain');
    if (explain) explain.innerHTML = `<b>${states[stateIndex][0]}</b><p>${states[stateIndex][1]}</p>`;
    const next = document.getElementById('nextState');
    if (next) next.disabled = stateIndex === states.length - 1;
  };
  document.querySelectorAll('.state').forEach((button, i) => button.addEventListener('click', () => { stateIndex = i; renderState(); }));
  document.getElementById('nextState')?.addEventListener('click', () => { stateIndex = Math.min(stateIndex + 1, states.length - 1); renderState(); });
  document.getElementById('resetState')?.addEventListener('click', () => { stateIndex = 0; renderState(); });

  // Memory frame calculator
  document.getElementById('calculateMemory')?.addEventListener('click', () => {
    const size = Number(document.getElementById('memorySize').value);
    const page = Number(document.getElementById('pageSize').value);
    const output = document.getElementById('memoryResult');
    if (!Number.isFinite(size) || size <= 0) { output.textContent = 'Enter a memory size greater than zero.'; return; }
    const frames = Math.floor(size / page);
    output.innerHTML = `${size} KB ÷ ${page} KB = <b>${frames} complete frames</b> (${size % page} KB unused)`;
  });

  // Search/filter the sample file table
  const fileSearch = document.getElementById('fileSearch');
  fileSearch?.addEventListener('input', () => {
    const query = fileSearch.value.toLowerCase();
    let visible = 0;
    document.querySelectorAll('#fileRows tr').forEach(row => {
      const match = row.textContent.toLowerCase().includes(query);
      row.hidden = !match;
      if (match) visible++;
    });
    const count = document.getElementById('fileCount');
    if (count) count.textContent = `Showing ${visible} of 5 sample files.`;
  });

  // Multi-step quiz with score calculation
  const questions = [...document.querySelectorAll('.question')];
  let current = 0;
  const showQuestion = () => {
    questions.forEach((q, i) => q.classList.toggle('active', i === current));
    const progress = document.getElementById('quizProgress');
    if (progress) progress.textContent = `Question ${current + 1} of ${questions.length}`;
    const fill = document.getElementById('progressFill');
    if (fill) fill.style.width = `${((current + 1) / questions.length) * 100}%`;
    const prev = document.getElementById('prevQuestion');
    const next = document.getElementById('nextQuestion');
    const submit = document.getElementById('submitQuiz');
    if (prev) prev.disabled = current === 0;
    if (next) next.classList.toggle('hidden', current === questions.length - 1);
    if (submit) submit.classList.toggle('hidden', current !== questions.length - 1);
  };
  document.getElementById('nextQuestion')?.addEventListener('click', () => { current = Math.min(current + 1, questions.length - 1); showQuestion(); });
  document.getElementById('prevQuestion')?.addEventListener('click', () => { current = Math.max(current - 1, 0); showQuestion(); });
  document.getElementById('submitQuiz')?.addEventListener('click', () => {
    const unanswered = questions.findIndex((q, i) => !q.querySelector(`input[name="q${i + 1}"]:checked`));
    if (unanswered !== -1) { current = unanswered; showQuestion(); alert('Please answer every question before submitting.'); return; }
    let score = 0;
    questions.forEach((q, i) => { if (q.querySelector(`input[name="q${i + 1}"]:checked`)?.value === q.dataset.answer) score++; });
    const result = document.getElementById('quizResult');
    result.innerHTML = `You scored <b>${score} / ${questions.length}</b>. ${score === 5 ? 'Excellent work!' : score >= 3 ? 'Good effort—review the topics you missed.' : 'Keep learning and try again!'}`;
    result.classList.remove('hidden');
    document.getElementById('retryQuiz').classList.remove('hidden');
    document.getElementById('quizForm').classList.add('hidden');
  });
  document.getElementById('retryQuiz')?.addEventListener('click', () => {
    document.getElementById('quizForm').reset();
    document.getElementById('quizForm').classList.remove('hidden');
    document.getElementById('quizResult').classList.add('hidden');
    document.getElementById('retryQuiz').classList.add('hidden');
    current = 0; showQuestion();
  });

  // Client-side form validation and DOM feedback
  document.getElementById('contactForm')?.addEventListener('submit', event => {
    event.preventDefault();
    const form = event.currentTarget;
    const name = form.studentName.value.trim();
    const email = form.studentEmail.value.trim();
    const message = form.message.value.trim();
    const feedback = document.getElementById('formFeedback');
    if (name.length < 2) { feedback.textContent = 'Please enter a name with at least 2 characters.'; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { feedback.textContent = 'Please enter a valid email address.'; return; }
    if (message.length < 10) { feedback.textContent = 'Please enter a message of at least 10 characters.'; return; }
    feedback.textContent = `Thanks, ${name}! Your demo form passed validation. No message was sent to a server.`;
    form.reset();
  });
});