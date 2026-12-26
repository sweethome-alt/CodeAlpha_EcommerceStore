async function send(action) {
  const response = await fetch('/api/' + action, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: document.getElementById('username').value,
      password: document.getElementById('password').value
    })
  });
  const data = await response.json();
  document.getElementById('message').textContent = data.message;
  if (data.message === 'Login successful') location.href = 'index.html';
}