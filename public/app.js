async function loadQuestions() {
  const res = await fetch('/api/questions');
  const qs = await res.json();
  const container = document.getElementById('questions');
  container.innerHTML = '';
  qs.forEach(q => {
    const div = document.createElement('div');
    div.innerHTML = `<h3>Q${q.id} (${q.type})</h3><div>${q.stem}</div>`;
    if (q.options) {
      const ol = document.createElement('div');
      q.options.forEach((opt, idx) => {
        const key = String.fromCharCode(65 + idx);
        const b = document.createElement('button');
        b.textContent = key + '. ' + opt.content;
        b.addEventListener('click', () => submitAnswer(q.id, key));
        ol.appendChild(b);
      });
      div.appendChild(ol);
    } else {
      const input = document.createElement('input');
      input.type = 'text';
      const btn = document.createElement('button');
      btn.textContent = '提交';
      btn.addEventListener('click', () => submitAnswer(q.id, input.value));
      div.appendChild(input); div.appendChild(btn);
    }
    container.appendChild(div);
  });
}

async function submitAnswer(questionId, answer) {
  const res = await fetch('/api/submit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ questionId, user: 'demo', userAnswer: answer }) });
  const j = await res.json();
  alert('结果: ' + JSON.stringify(j));
}

document.getElementById('load').addEventListener('click', loadQuestions);
