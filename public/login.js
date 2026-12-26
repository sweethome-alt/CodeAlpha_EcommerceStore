const message = document.getElementById('message');
if (location.search.includes('registered')) message.textContent = 'Account created! Now log in.';

async function send(action) {
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;
  const confirmBox = document.getElementById('confirm');
  if (confirmBox && confirmBox.value !== password) {
    message.textContent = 'Passwords do not match';
    return;
  }
  const response = await fetch('/api/' + action, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  const data = await response.json();
  message.textContent = data.message;
  if (data.message.startsWith('Registered')) location.href = 'login.html?registered';
  if (data.message === 'Login successful') location.href = 'index.html';
}