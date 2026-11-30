// Tabs
function showTab(tab){
  document.getElementById('tab-clients').classList.add('hidden');
  document.getElementById('tab-opps').classList.add('hidden');
  document.getElementById('tab-drafter').classList.add('hidden');
  document.getElementById('tab-'+tab).classList.remove('hidden');
}

// Load saved
let clients = JSON.parse(localStorage.getItem('ap_clients')||'[]');
let opps = JSON.parse(localStorage.getItem('ap_opps')||'[]');
renderClients(); renderOpps();

function addClient(){
  const c = {
    name: document.getElementById('clientName').value,
    type: document.getElementById('clientType').value,
    goal: document.getElementById('clientGoal').value,
    profile: document.getElementById('clientProfile').value
  };
  if(!c.name) return alert('Add name');
  clients.push(c);
  localStorage.setItem('ap_clients', JSON.stringify(clients));
  renderClients();
  alert('Client saved!');
}

function renderClients(){
  document.getElementById('clientList').innerHTML = clients.map((c,i)=>`
    <div class="border p-3 rounded">
      <b>${c.name}</b> - ${c.type}<br>
      <span class="text-sm text-gray-600">${c.goal}</span><br>
      <span class="text-xs">${c.profile}</span><br>
      <button onclick="deleteClient(${i})" class="text-red-500 text-xs mt-1">Delete</button>
    </div>`).join('');
}

function deleteClient(i){ clients.splice(i,1); localStorage.setItem('ap_clients', JSON.stringify(clients)); renderClients(); }

function addOpp(){
  const o = {
    name: document.getElementById('oppName').value,
    type: document.getElementById('oppType').value,
    deadline: document.getElementById('oppDeadline').value,
    link: document.getElementById('oppLink').value,
    forWho: document.getElementById('oppFor').value,
    status: document.getElementById('oppStatus').value
  };
  if(!o.name) return alert('Add opportunity name');
  opps.push(o);
  localStorage.setItem('ap_opps', JSON.stringify(opps));
  renderOpps();
  alert('Opportunity saved!');
}

function renderOpps(){
  // Sort by deadline
  let sorted = [...opps].sort((a,b)=> new Date(a.deadline) - new Date(b.deadline));
  document.getElementById('oppList').innerHTML = sorted.map((o,i)=>`
    <div class="border p-3 rounded">
      <b>${o.name}</b> [${o.type}]<br>
      <span class="text-sm">For: ${o.forWho} | Deadline: ${o.deadline || 'No date'} | Status: ${o.status}</span><br>
      <a href="${o.link}" target="_blank" class="text-blue-600 text-xs">Open Link</a>
      <button onclick="deleteOpp(${i})" class="text-red-500 text-xs ml-2">Delete</button>
    </div>`).join('');
}

function deleteOpp(i){ opps.splice(i,1); localStorage.setItem('ap_opps', JSON.stringify(opps)); renderOpps(); }

// AI Prompt Generator
function generatePrompt(){
  const type = document.getElementById('draftType').value;
  const target = document.getElementById('draftTarget').value;
  const profile = document.getElementById('draftProfile').value;

  const prompt = `You are an expert application writer for study abroad, grants, and investors.

TASK: Write a ${type} for: ${target}

CLIENT PROFILE:
${profile}

RULES:
1. Use only facts from the profile. Do NOT invent grades, achievements, or funding.
2. Make it specific to ${target} - mention why this school / grant / investor is a fit.
3. Keep tone professional, confident, human - not robotic.
4. Structure: Hook (2 lines) -> Background -> Why this opportunity -> What they will do after -> Closing.
5. Keep it under 500 words unless I ask for more.
6. At the end, list: [MISSING INFO] - what documents or details are still needed to submit.

Write the draft now.`;

  document.getElementById('promptOutput').value = prompt;
}

function copyPrompt(){
  const el = document.getElementById('promptOutput');
  el.select(); document.execCommand('copy');
  alert('Prompt copied! Paste it into ChatGPT / Meta AI.');
}
