function unlockApp(){
  let pin = document.getElementById('pinInput').value.trim();
  // Your saved PIN or default 1234
  let savedPin = localStorage.getItem('applypilot_pin') || '1234';
  if(pin === savedPin){
    document.getElementById('lockScreen').classList.add('hidden');
    document.getElementById('mainApp').classList.remove('hidden');
    localStorage.setItem('applypilot_unlocked', 'yes');
    if(typeof renderClients === 'function') renderClients();
    if(typeof renderOpps === 'function') renderOpps();
  } else {
    alert('Wrong PIN. Try 1234 if you have not changed it.');
  }
}

// Auto-unlock if you already unlocked before, and Enter key works
document.addEventListener('DOMContentLoaded', function(){
  let input = document.getElementById('pinInput');
  if(input){
    input.addEventListener('keydown', function(e){
      if(e.key === 'Enter'){ unlockApp(); }
    });
  }
});
function unlock(){ if(document.getElementById('pinInput').value==='1234'){document.getElementById('lockScreen').style.display='none';} else alert('Wrong PIN - try 1234'); }
let clients = JSON.parse(localStorage.getItem('ap_v3_clients')||'[]');
let opps = JSON.parse(localStorage.getItem('ap_v3_opps')||'[]');
// Move old V2 data if exists
if(clients.length===0){ let old=JSON.parse(localStorage.getItem('ap_clients')||'[]'); if(old.length){ clients=old.map(c=>({...c,country:'',course:c.goal||'',grade:'',budget:'',projects:[]})); saveAll(); } }
function saveAll(){ localStorage.setItem('ap_v3_clients',JSON.stringify(clients)); localStorage.setItem('ap_v3_opps',JSON.stringify(opps)); }
renderAll();
function renderAll(){ renderClients(); renderOpps(); updateStats(); fillClientSelects(); }
function updateStats(){
  document.getElementById('statClients').innerText=clients.length;
  document.getElementById('statOpps').innerText=opps.length;
  let now=new Date(); let due=opps.filter(o=>{ if(!o.deadline) return false; let d=(new Date(o.deadline)-now)/(1000*60*60*24); return d>=0&&d<=7; }).length;
  document.getElementById('statDue').innerText=due;
}
function fillClientSelects(){
  let opts = clients.map(c=>`<option value="${c.name}">${c.name}</option>`).join('');
  document.getElementById('oppFor').innerHTML = `<option value="">For which client?</option>`+opts;
  document.getElementById('draftClient').innerHTML = `<option value="">Choose Client...</option>`+opts;
}
function addClient(){
  if(!document.getElementById('clientType').value) return alert('Please pick Select -> Study Abroad or Founder first');
  let isFounder = document.getElementById('clientType').value.includes('Founder');
  let c={name:document.getElementById('clientName').value,type:document.getElementById('clientType').value,
  country:isFounder?document.getElementById('fCountry').value:document.getElementById('clientCountry').value,
  course:isFounder?document.getElementById('fCourse').value:document.getElementById('clientCourse').value,
  grade:isFounder?document.getElementById('fGrade').value:document.getElementById('clientGrade').value,
  budget:isFounder?document.getElementById('fBudget').value:document.getElementById('clientBudget').value,
  profile:document.getElementById('clientProfile').value,projects:[]};
  if(!c.name) return alert('Add name');
  clients.push(c); saveAll(); renderAll(); alert('Client saved with separate boxes!');
}
function renderClients(){
  document.getElementById('clientList').innerHTML = clients.map((c,i)=>{
    let bg = c.type.includes('Study') ? '#F4A9B8' : '#E9C46A';
    let projHtml = (c.projects||[]).map((p,pi)=>`<div class="flex justify-between items-center bg-white border rounded-xl px-3 py-2 mt-2"><span class="text-sm">📌 <b>${p.name}</b> - ${p.note||''}</span><button onclick="deleteProject(${i},${pi})" class="text-xs text-red-500">x</button></div>`).join('');
    return `<div class="card bg-white p-4 shadow-sm border-l-8" style="border-color:${bg}">
      <div class="flex justify-between"><b class="serif text-lg">${c.name}</b><span class="text-xs px-2 py-1 rounded-full" style="background:${bg}">${c.type}</span></div>
      <div class="grid grid-cols-2 gap-2 mt-3">
        <div class="mini-box">🌍 <b>Country</b><br>${c.country||'-'}</div>
        <div class="mini-box">🎓 <b>Degree</b><br>${c.grade||'-'}</div>
<div class="mini-box">📚 <b>Course of Study</b><br>${c.course||c.goal||'-'}</div>
        <div class="mini-box">💰 <b>Budget</b><br>${c.budget||'-'}</div>
      </div>
      ${c.profile?`<p class="text-xs mt-2 text-gray-600">Notes: ${c.profile}</p>`:''}
      <div class="mt-3"><p class="text-sm font-bold">Projects / Startups under ${c.name}:</p>${projHtml||'<p class="text-xs text-gray-500">No project yet - add one below</p>'}
      <div class="flex gap-2 mt-2"><input id="proj-${i}" placeholder="Add project - e.g. Startup 2 / PhD Topic" class="field !mb-0 flex-1"><button onclick="addProject(${i})" class="px-4 rounded-xl font-bold text-white" style="background:#2B1E3B">+ Add</button></div></div>
      <div class="flex gap-3 mt-3"><button onclick="useInAI('${c.name}')" class="text-xs font-bold" style="color:#E76F51">✨ Use in AI →</button><button onclick="deleteClient(${i})" class="text-xs text-red-500">Delete Client</button></div></div>`
  }).join('');
}
function addProject(i){ let inp=document.getElementById('proj-'+i); if(!inp.value) return alert('Type project name'); clients[i].projects = clients[i].projects||[]; clients[i].projects.push({name:inp.value,note:''}); saveAll(); renderAll(); }
function deleteProject(i,pi){ clients[i].projects.splice(pi,1); saveAll(); renderAll(); }
function deleteClient(i){ if(!confirm('Delete this client?')) return; clients.splice(i,1); saveAll(); renderAll(); }
function useInAI(name){ document.getElementById('draftClient').value=name; showTab('drafter'); window.scrollTo(0,0); }
function daysLeft(d){ if(!d) return 'No date'; let diff=Math.ceil((new Date(d)-new Date())/(1000*60*60*24)); if(diff<0) return '❌ Expired'; if(diff===0) return '🔥 Due TODAY'; if(diff<=7) return `⏳ ${diff} days left`; return `${diff} days left`; }
function addOpp(){
  let o={name:document.getElementById('oppName').value,forWho:document.getElementById('oppFor').value,type:document.getElementById('oppType').value,status:document.getElementById('oppStatus').value,deadline:document.getElementById('oppDeadline').value,link:document.getElementById('oppLink').value,fit:document.getElementById('oppFit').value,approved:false, submitted:false, submittedDate:'', rating:0, ratingNote:''};
  if(!o.name) return alert('Add name'); opps.push(o); saveAll(); renderAll(); alert('Opportunity saved!');
}
function renderOpps(){
  let sorted=[...opps].sort((a,b)=>new Date(a.deadline)-new Date(b.deadline));
  document.getElementById('oppList').innerHTML=sorted.map((o,i)=>{
    let col=o.status==='Submitted'?'#8A9A5B':o.status==='Drafting'?'#E9C46A':'#E76F51';
    return `<div class="card bg-white p-4 shadow-sm"><div class="flex justify-between"><b class="serif">${o.name}</b><span class="text-xs px-2 py-1 rounded-full font-bold text-white" style="background:${col}">${o.status}</span></div><p class="text-sm text-gray-600">For: ${o.forWho} • ${o.type} • Fit: ${o.fit}%</p><p class="text-sm font-bold mt-1" style="color:#E76F51">${daysLeft(o.deadline)} • ${o.deadline||''}</p><a href="${o.link}" target="_blank" class="text-xs font-bold" style="color:#2B1E3B">Open Link ↗</a><button onclick="deleteOpp(${i})" class="text-xs text-red-500 ml-3">Delete</button></div>`
  }).join('');
  <p class="text-xs">Approval: ${o.approved ? '✅ Approved by Client' : '⏳ Waiting Approval'} | Submit: ${o.submitted ? '✅ Submitted on '+o.submittedDate : 'Not Submitted'}</p>
<p class="text-sm">Rating: ${'⭐'.repeat(o.rating)} ${o.rating ? '('+o.rating+'/5)' : 'Not Rated'} ${o.ratingNote ? '- '+o.ratingNote : ''}</p>

<div class="flex gap-2 mt-2 flex-wrap">
  ${!o.approved ? `<button onclick="approveOpp(${i})" class="px-3 py-1 rounded bg-green-600 text-white text-xs">✅ Approve</button>` : ''}
  ${o.approved && !o.submitted ? `<button onclick="submitOpp(${i})" class="px-3 py-1 rounded bg-[#2B1E3B] text-white text-xs">🚀 Submit For Me</button>` : ''}
  <button onclick="rateOpp(${i})" class="px-3 py-1 rounded bg-[#E9C46A] text-xs font-bold">⭐ Rate Application</button>
</div>
}
function deleteOpp(i){ opps.splice(i,1); saveAll(); renderAll(); }
document.getElementById('draftRatingBox').classList.add('hidden');
document.getElementById('emailOutput').classList.add('hidden');
function generateDraftInside(){
  let name=document.getElementById('draftClient').value, type=document.getElementById('draftType').value, target=document.getElementById('draftTarget').value||'this opportunity';
  let c=clients.find(x=>x.name===name); if(!c) return alert('Choose a client first');
  let projects=(c.projects||[]).map(p=>p.name).join(', ')||'Not listed yet';
  let draft='';
  if(type.includes('SOP')||type.includes('Personal')||type.includes('Motivation')){
    draft=`PERSONAL STATEMENT - ${c.name}\nFor: ${target}\n\nI am ${c.name}, and I am applying for ${c.course||''} in ${c.country||''}. My academic background is ${c.grade||'as detailed in my documents'}, and my funding plan is ${c.budget||'to be confirmed'}.\n\nMy motivation comes from my experience in ${c.profile||'my field'}. I have chosen ${target} because it directly matches my goal: ${c.course||''} and my long-term plan to build impact in ${c.country||'my country'} and beyond.\n\nWhat makes me a strong candidate is not just my grades, but my focus. My projects include: ${projects}. Through these, I have learned discipline, research, and leadership.\n\nAfter completing this programme, I will return with skills to contribute, mentor others, and grow opportunities in my community.\n\nThank you for considering my application.\n\n---\nMISSING INFO TO ADD: Exact dates, university name, 1 specific achievement, reference name.`;
  } else if(type.includes('PhD')){
    draft=`PHD PROPOSAL INTRO - ${c.name}\nTopic: ${target}\nCountry: ${c.country}\nFunding: ${c.budget}\n\nResearch Focus: ${c.course}\n\nMy proposed research explores ${c.course} in the context of ${c.country}. With a background of ${c.grade} and experience in ${c.profile||'relevant work'}, I am prepared for doctoral research.\n\nMy projects: ${projects}.\n\nMethod: Literature review, data collection, analysis, and publication.\nExpected Contribution: New knowledge that can guide policy and practice.\n\n---\nNEXT: Add 3 research questions and 5 references.`;
  } else if(type.includes('Grant')){
    draft=`GRANT PROPOSAL - ${c.name}\nFor: ${target}\n\nProblem: ${c.profile||'The problem we are solving'} in ${c.country}.\n\nSolution: ${c.course} - through projects: ${projects}.\n\nBudget Need: ${c.budget}. Grade/Track Record: ${c.grade}.\n\nImpact: This grant will allow us to reach more people, create jobs, and build sustainable change.\n\nAsk: Funding and mentorship to scale.\n\n---\nADD: Exact amount, timeline, team members.`;
  } else {
    draft=`INVESTOR PITCH EMAIL - ${c.name}\nSubject: ${c.course} - Seeking ${c.budget} for ${target}\n\nHello,\n\nI am ${c.name}, founder working on ${c.course} in ${c.country}.\n\nMy projects: ${projects}.\n\nMy background: ${c.grade}. My funding need: ${c.budget}.\n\nI would love 15 minutes to share how ${target} can help us grow.\n\nThank you,\n${c.name}`;
  }
  document.getElementById('draftOutput').value=draft;
}
function copyDraft(){ let el=document.getElementById('draftOutput'); el.select(); document.execCommand('copy'); alert('Draft copied!'); }
function exportBackup(){
  let data={clients,opps,exported:new Date().toISOString()};
  let blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
  let a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='applypilot-backup.json'; a.click();
  document.getElementById('backupCode').value=JSON.stringify(data);
  alert('Backup downloaded! Keep this file safe - use it on new phone.');
}
function copyBackupCode(){ let el=document.getElementById('backupCode'); el.select(); document.execCommand('copy'); alert('Backup code copied!'); }
function importBackup(e){
  let file=e.target.files[0]; if(!file) return;
  let reader=new FileReader(); reader.onload=function(){ try{ let d=JSON.parse(reader.result); clients=d.clients||[]; opps=d.opps||[]; saveAll(); renderAll(); alert('Backup restored! Your clients are back.'); }catch(err){ alert('This file is not a valid backup'); } }; reader.readAsText(file);
}
function approveOpp(i){
  let data = JSON.parse(localStorage.getItem('applypilot') || '{"clients":[]}');
  // Find opp - depends on how you store opps, if opps are inside client projects:
  // This version works if you store opps in a separate 'opps' list
  let opps = JSON.parse(localStorage.getItem('applypilot_opps') || '[]');
  if(confirm('Has the client approved this application?')){
    opps[i].approved = true;
    localStorage.setItem('applypilot_opps', JSON.stringify(opps));
    renderOpps();
  }
}

function submitOpp(i){
  let opps = JSON.parse(localStorage.getItem('applypilot_opps') || '[]');
  let o = opps[i];
  if(!o) return;
  if(!o.approved) return alert('Tap ✅ Approve first.');
  if(!confirm('Create Submit Pack for '+o.for+' - '+o.name+'?')) return;

  o.submitted = true;
  o.submittedDate = new Date().toLocaleDateString();
  o.status = 'Submitted';
  localStorage.setItem('applypilot_opps', JSON.stringify(opps));
  renderOpps();

  // Get draft if you made one in AI Inside
  let draft = document.getElementById('draftOutput') ? document.getElementById('draftOutput').value : '';

  let pack = `=== SUBMIT PACK FOR ${o.for} - ${o.name} ===\nType: ${o.type} | Deadline: ${o.deadline || 'N/A'} | Link: ${o.link || ''}\n\n--- 1. EMAIL TO SEND ---\nSubject: Application Submission - ${o.for} - ${o.name}\n\nDear Team,\n\nI am writing on behalf of my client, ${o.for}, to submit for ${o.name}.\nAll documents are ready. Please confirm receipt.\n\nThank you,\nFounder, ApplyPilot\nOn behalf of ${o.for}\n\n--- 2. CHECKLIST (TICK AS YOU GO) ---\n[ ] Open portal link\n[ ] Paste SOP / Motivation Letter\n[ ] Attach CV / Transcript\n[ ] Paste email above\n[ ] Click Submit\n\n--- 3. SOP / DRAFT ---\n${draft ? draft : '(No draft yet - go to AI Inside and generate it first)'}`;

  document.getElementById('submitPackBox').classList.remove('hidden');
  document.getElementById('submitPackFor').innerText = o.for + ' • ' + o.name + ' • ' + o.submittedDate;
  document.getElementById('submitPackOutput').value = pack;
  let btn = document.getElementById('openPortalBtn');
  btn.href = o.link || '#';
  btn.innerText = o.link ? '🌍 Open Portal Link →' : 'No Link Saved - Add Link In Opportunity';
  document.getElementById('submitPackBox').scrollIntoView({behavior:'smooth'});
  alert('✅ Submit Pack Ready! Copy it, open portal, paste, submit. Done.');
}

function copySubmitPack(){
  let box = document.getElementById('submitPackOutput');
  box.select(); document.execCommand('copy');
  alert('Pack copied! Now open portal and paste.');
}
  // AUTOMATIC EMAIL - no extra click
  let email = `Subject: Application Submission - ${o.for} - ${o.name}\n\nDear Admissions / Grants Team,\n\nI hope you are well.\n\nI am writing on behalf of my client, ${o.for}, to submit the application for ${o.name} (${o.type}).\n\nDeadline: ${o.deadline || 'As stated on portal'}\nLink: ${o.link || ''}\n\nMy client is a strong fit for this opportunity and all required documents are ready for your review.\n\nPlease let me know if you need any other document.\n\nThank you for your consideration.\n\nKind regards,\nFounder, ApplyPilot\nOn behalf of ${o.for}`;

  document.getElementById('submitEmailBox').classList.remove('hidden');
  document.getElementById('submitEmailFor').innerText = 'For: ' + o.for + ' • ' + o.name + ' • Submitted: ' + o.submittedDate;
  document.getElementById('submitEmailOutput').value = email;
  window.scrollTo(0, document.getElementById('submitEmailBox').offsetTop);
  alert('✅ Submitted! Your ready-to-send email is below - just copy and send.');
}

function copySubmitEmail(){
  let box = document.getElementById('submitEmailOutput');
  box.select(); document.execCommand('copy');
  alert('Email copied! Paste in Gmail / portal and send.');
}

function rateOpp(i){
  let opps = JSON.parse(localStorage.getItem('applypilot_opps') || '[]');
  let r = prompt('Rate this application 1 to 5 stars (5 = very strong):', opps[i].rating || '5');
  if(!r) return;
  r = parseInt(r);
  if(r < 1) r = 1; if(r > 5) r = 5;
  let note = prompt('Why this rating? e.g. Strong SOP, weak CV, missing transcript', opps[i].ratingNote || '');
  opps[i].rating = r;
  opps[i].ratingNote = note || '';
  localStorage.setItem('applypilot_opps', JSON.stringify(opps));
  renderOpps();
}
function rateDraft(){
  let text = document.getElementById('draftOutput').value || '';
  if(text.length < 50) return alert('Generate a draft first, then rate it');
  let score = 3; // start at 3/5
  let good = []; let improve = [];
  let lower = text.toLowerCase();

  // Checks - simple but honest
  if(text.length > 800){ score++; good.push('Good length, detailed'); } else { improve.push('Too short - add 1 more paragraph'); }
  if(lower.includes('experience') || lower.includes('worked') || lower.includes('project')){ good.push('Has work / experience'); } else { score--; improve.push('Add your work experience / project'); }
  if(lower.includes('because') || lower.includes('why')){ good.push('Explains why this course / fund'); } else { improve.push('Add WHY you chose this - why this school / fund?'); }
  if(lower.includes('future') || lower.includes('goal') || lower.includes('plan')){ good.push('Has future goal'); } else { improve.push('Add your future plan after this'); }
  if(lower.includes('thank')){ good.push('Has polite ending'); } else { improve.push('Add strong ending + thank you'); }

  if(score > 5) score = 5; if(score < 1) score = 1;

  document.getElementById('draftRatingBox').classList.remove('hidden');
  document.getElementById('draftStars').innerText = '⭐'.repeat(score);
  document.getElementById('draftScore').innerText = score + '/5 - ' + (score>=4 ? 'Strong 💪' : score==3 ? 'Good, Needs Work' : 'Weak - Needs More');
  document.getElementById('draftGood').innerText = '✅ Good: ' + (good.join(', ') || 'None yet');
  document.getElementById('draftImprove').innerText = '⚠️ Needs More: ' + (improve.join(', ') || 'Looks good!');
}

function generateSubmissionEmail(){
  let clientName = document.getElementById('draftClient').selectedOptions[0]?.text || 'Client';
  let type = document.getElementById('draftType').value;
  let target = document.getElementById('draftTarget').value || 'your program';
  let email = `Subject: Application Submission - ${clientName} - ${target}\n\nDear Admissions / Grants Team,\n\nI hope you are well.\n\nI am writing to submit the application for ${clientName} for ${target}.\n\nDocument attached: ${type}.\n\n${clientName} is a strong fit for this opportunity and would be grateful for your consideration.\n\nPlease let me know if you need any other document.\n\nThank you for your time.\n\nKind regards,\nFounder, ApplyPilot\nOn behalf of ${clientName}`;
  let box = document.getElementById('emailOutput');
  box.classList.remove('hidden');
  box.value = email;
}

function copyEmail(){
  let box = document.getElementById('emailOutput');
  box.select(); document.execCommand('copy');
  alert('Email copied! Paste it into Gmail / portal.');
}
