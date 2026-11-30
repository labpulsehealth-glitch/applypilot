function unlock(){
  if(document.getElementById('pinInput').value === '1234'){
    document.getElementById('lockScreen').style.display='none';
  } else { alert('Wrong PIN - try 1234'); }
}
function showTab(tab){
  ['clients','opps','suggest','drafter'].forEach(t=>{
    document.getElementById('tab-'+t).classList.add('hidden');
    document.getElementById('btn-'+t).style.background='white';
    document.getElementById('btn-'+t).style.color='black';
  });
  document.getElementById('tab-'+tab).classList.remove('hidden');
  document.getElementById('btn-'+tab).style.background='#2B1E3B';
  document.getElementById('btn-'+tab).style.color='white';
}
let clients = JSON.parse(localStorage.getItem('ap_clients')||'[]');
let opps = JSON.parse(localStorage.getItem('ap_opps')||'[]');
renderClients(); renderOpps(); updateStats();

function updateStats(){
  document.getElementById('statClients').innerText = clients.length;
  document.getElementById('statOpps').innerText = opps.length;
  let now = new Date(); let due = opps.filter(o=>{
    if(!o.deadline) return false;
    let diff = (new Date(o.deadline)-now)/(1000*60*60*24);
    return diff>=0 && diff<=7;
  }).length;
  document.getElementById('statDue').innerText = due;
}
function daysLeft(dateStr){
  if(!dateStr) return 'No date';
  let diff = Math.ceil((new Date(dateStr)-new Date())/(1000*60*60*24));
  if(diff<0) return '❌ Expired';
  if(diff===0) return '🔥 Due TODAY';
  if(diff<=7) return `⏳ ${diff} days left`;
  return `${diff} days left`;
}
function addClient(){
  const c={name:document.getElementById('clientName').value,type:document.getElementById('clientType').value,goal:document.getElementById('clientGoal').value,profile:document.getElementById('clientProfile').value};
  if(!c.name) return alert('Add name');
  clients.push(c); localStorage.setItem('ap_clients',JSON.stringify(clients)); renderClients(); updateStats(); alert('Client saved!');
}
function renderClients(){
  document.getElementById('clientList').innerHTML = clients.map((c,i)=>{
    let bg = c.type.includes('Study') ? '#F4A9B8' : '#E9C46A';
    return `<div class="card bg-white p-4 shadow-sm border-l-8" style="border-color:${bg}">
      <div class="flex justify-between"><b class="serif text-lg">${c.name}</b><span class="text-xs px-2 py-1 rounded-full" style="background:${bg}">${c.type}</span></div>
      <p class="text-sm text-gray-600 mt-1">${c.goal}</p><p class="text-xs mt-1">${c.profile}</p>
      <button onclick="useForDraft('${c.name}')" class="text-xs font-bold mt-2 mr-3" style="color:#E76F51">Use in Drafter →</button>
      <button onclick="deleteClient(${i})" class="text-xs text-red-500">Delete</button></div>`
  }).join('');
}
function deleteClient(i){ clients.splice(i,1); localStorage.setItem('ap_clients',JSON.stringify(clients)); renderClients(); updateStats(); }
function useForDraft(name){
  let c = clients.find(x=>x.name===name);
  document.getElementById('draftProfile').value = `Name: ${c.name}\nType: ${c.type}\nGoal: ${c.goal}\nProfile: ${c.profile}`;
  showTab('drafter'); window.scrollTo(0,0);
}
function addOpp(){
  const o={name:document.getElementById('oppName').value,type:document.getElementById('oppType').value,deadline:document.getElementById('oppDeadline').value,link:document.getElementById('oppLink').value,forWho:document.getElementById('oppFor').value,status:document.getElementById('oppStatus').value,fit:document.getElementById('oppFit').value};
  if(!o.name) return alert('Add name');
  opps.push(o); localStorage.setItem('ap_opps',JSON.stringify(opps)); renderOpps(); updateStats(); alert('Opportunity saved!');
}
function renderOpps(){
  let sorted=[...opps].sort((a,b)=> new Date(a.deadline)-new Date(b.deadline));
  document.getElementById('oppList').innerHTML = sorted.map((o,i)=>{
    let statusColor = o.status==='Submitted' ? '#8A9A5B' : o.status==='Drafting' ? '#E9C46A' : '#E76F51';
    return `<div class="card bg-white p-4 shadow-sm">
      <div class="flex justify-between"><b class="serif">${o.name}</b><span class="text-xs px-2 py-1 rounded-full font-bold" style="background:${statusColor};color:white">${o.status}</span></div>
      <p class="text-sm text-gray-600">For: ${o.forWho} • ${o.type} • Fit: ${o.fit}%</p>
      <p class="text-sm font-bold mt-1" style="color:#E76F51">${daysLeft(o.deadline)} • ${o.deadline||''}</p>
      <a href="${o.link}" target="_blank" class="text-xs font-bold" style="color:#2B1E3B">Open Link ↗</a>
      <button onclick="deleteOpp(${i})" class="text-xs text-red-500 ml-3">Delete</button></div>`
  }).join('');
}
function deleteOpp(i){ opps.splice(i,1); localStorage.setItem('ap_opps',JSON.stringify(opps)); renderOpps(); updateStats(); }
function generatePrompt(){
  const type=document.getElementById('draftType').value, target=document.getElementById('draftTarget').value, profile=document.getElementById('draftProfile').value;
  document.getElementById('promptOutput').value = `You are an expert application writer for study abroad, grants, and investors.\n\nTASK: Write a ${type} for: ${target}\n\nCLIENT PROFILE:\n${profile}\n\nRULES:\n1. Use ONLY facts from profile. Do NOT invent grades or achievements.\n2. Make it specific to ${target} - why this school/grant/investor is a fit.\n3. Professional, confident, human tone. Not robotic.\n4. Structure: Hook -> Background -> Why this opportunity -> What they will do after -> Closing.\n5. Under 500 words.\n6. At end, list [MISSING INFO] needed to submit.\n\nWrite draft now.`;
}
function copyPrompt(){ let el=document.getElementById('promptOutput'); el.select(); document.execCommand('copy'); alert('Copied! Paste into ChatGPT / Meta AI'); }
function generateChecklist(){
  const link=document.getElementById('suggestLink').value, client=document.getElementById('suggestClient').value;
  document.getElementById('checklistOutput').value = `OPPORTUNITY CHECK for ${client}\nLink: ${link}\n\nBefore you add this, verify:\n1. DEADLINE: What is the exact deadline? Is it still open? (Check official site, not Instagram)\n2. ELIGIBILITY: Does ${client} meet grade / age / country / sector requirement? Yes/No?\n3. COST: Tuition / Application fee / Grant amount? What is the real amount?\n4. DOCUMENTS: What documents are required? Passport, CV, Transcript, SOP, Reference?\n5. FIT SCORE: Out of 100, how well does this fit ${client}? Why?\n6. RED FLAG: Is it asking for payment to apply? If yes, STOP and verify.\n\nIf all 6 are clear, add it to Opportunities tab with Fit Score.`;
}
function copyChecklist(){ let el=document.getElementById('checklistOutput'); el.select(); document.execCommand('copy'); alert('Checklist copied!'); }
