// ===== UNLOCK =====
function unlockApp(){
  let pin = document.getElementById('pinInput').value.trim();
  let savedPin = localStorage.getItem('applypilot_pin') || '1234';
  if(pin === savedPin){
    document.getElementById('lockScreen').classList.add('hidden');
    document.getElementById('mainApp').classList.remove('hidden');
    renderAll();
  } else {
    alert('Wrong PIN. Try 1234');
  }
}
document.addEventListener('DOMContentLoaded', function(){
  let input = document.getElementById('pinInput');
  if(input) input.addEventListener('keydown', function(e){ if(e.key==='Enter') unlockApp(); });
});

// ===== DATA =====
let clients = JSON.parse(localStorage.getItem('ap_v3_clients')||'[]');
let opps = JSON.parse(localStorage.getItem('ap_v3_opps')||'[]');
function saveAll(){
  localStorage.setItem('ap_v3_clients', JSON.stringify(clients));
  localStorage.setItem('ap_v3_opps', JSON.stringify(opps));
}
function renderAll(){ renderClients(); renderOpps(); updateStats(); fillClientSelects(); }
function updateStats(){
  document.getElementById('statClients').innerText = clients.length;
  document.getElementById('statOpps').innerText = opps.length;
  let now = new Date();
  let due = opps.filter(o=>{ if(!o.deadline) return false; let d=(new Date(o.deadline)-now)/(1000*60*60*24); return d>=0 && d<=7; }).length;
  document.getElementById('statDue').innerText = due;
}
function fillClientSelects(){
  let opts = clients.map(c=>`<option value="${c.name}">${c.name}</option>`).join('');
  document.getElementById('oppFor').innerHTML = `<option value="">For which client?</option>`+opts;
  document.getElementById('draftClient').innerHTML = `<option value="">Choose Client...</option>`+opts;
}

// ===== CLIENTS =====
function addClient(){
  if(!document.getElementById('clientType').value) return alert('Please pick Study Abroad or Founder first');
  let isFounder = document.getElementById('clientType').value.includes('Founder');
  let c={name:document.getElementById('clientName').value, type:document.getElementById('clientType').value,
  country:isFounder?document.getElementById('fCountry').value:document.getElementById('clientCountry').value,
  course:isFounder?document.getElementById('fCourse').value:document.getElementById('clientCourse').value,
  grade:isFounder?document.getElementById('fGrade').value:document.getElementById('clientGrade').value,
  budget:isFounder?document.getElementById('fBudget').value:document.getElementById('clientBudget').value,
  profile:document.getElementById('clientProfile').value, projects:[]};
  if(!c.name) return alert('Add name');
  clients.push(c); saveAll(); renderAll(); alert('Client saved!');
}
function renderClients(){
  document.getElementById('clientList').innerHTML = clients.map((c,i)=>{
    let bg = c.type.includes('Study') ? '#F4A9B8' : '#E9C46A';
    let projHtml = (c.projects||[]).map((p,pi)=>`<div class="flex justify-between items-center bg-white border rounded-xl px-3 py-2 mt-2"><span class="text-sm">📌 <b>${p.name}</b></span><button onclick="deleteProject(${i},${pi})" class="text-xs text-red-500">x</button></div>`).join('');
    return `<div class="card bg-white p-4 shadow-sm border-l-8" style="border-color:${bg}">
      <div class="flex justify-between"><b class="serif text-lg">${c.name}</b><span class="text-xs px-2 py-1 rounded-full" style="background:${bg}">${c.type}</span></div>
      <div class="grid grid-cols-2 gap-2 mt-3">
        <div class="mini-box">🌍 <b>Country</b><br>${c.country||'-'}</div>
        <div class="mini-box">🎓 <b>Degree</b><br>${c.grade||'-'}</div>
        <div class="mini-box">📚 <b>Course</b><br>${c.course||'-'}</div>
        <div class="mini-box">💰 <b>Budget</b><br>${c.budget||'-'}</div>
      </div>
      ${c.profile?`<p class="text-xs mt-2 text-gray-600">Notes: ${c.profile}</p>`:''}
      <div class="mt-3"><p class="text-sm font-bold">Projects:</p>${projHtml||'<p class="text-xs text-gray-500">No project yet</p>'}
      <div class="flex gap-2 mt-2"><input id="proj-${i}" placeholder="Add project" class="field !mb-0 flex-1"><button onclick="addProject(${i})" class="px-4 rounded-xl font-bold text-white" style="background:#2B1E3B">+ Add</button></div></div>
      <div class="flex gap-3 mt-3"><button onclick="useInAI('${c.name}')" class="text-xs font-bold" style="color:#E76F51">✨ Use in AI →</button><button onclick="deleteClient(${i})" class="text-xs text-red-500">Delete Client</button></div></div>`
  }).join('');
}
function addProject(i){ let inp=document.getElementById('proj-'+i); if(!inp.value) return alert('Type project name'); clients[i].projects=clients[i].projects||[]; clients[i].projects.push({name:inp.value}); saveAll(); renderAll(); }
function deleteProject(i,pi){ clients[i].projects.splice(pi,1); saveAll(); renderAll(); }
function deleteClient(i){ if(!confirm('Delete this client?')) return; clients.splice(i,1); saveAll(); renderAll(); }
function useInAI(name){ document.getElementById('draftClient').value=name; showTab('drafter'); }

// ===== OPPS =====
function daysLeft(d){ if(!d) return 'No date'; let diff=Math.ceil((new Date(d)-new Date())/(1000*60*60*24)); if(diff<0) return '❌ Expired'; if(diff===0) return '🔥 Due TODAY'; if(diff<=7) return `⏳ ${diff} days left`; return `${diff} days left`; }
function addOpp(){
  let o={name:document.getElementById('oppName').value, forWho:document.getElementById('oppFor').value, type:document.getElementById('oppType').value, status:document.getElementById('oppStatus').value, deadline:document.getElementById('oppDeadline').value, link:document.getElementById('oppLink').value, fit:document.getElementById('oppFit').value, approved:false, submitted:false, submittedDate:'', rating:0, ratingNote:''};
  if(!o.name) return alert('Add name');
  opps.push(o); saveAll(); renderAll(); alert('Opportunity saved!');
}
function renderOpps(){
  document.getElementById('oppList').innerHTML = opps.map((o,i)=>{
    let col = o.status==='Submitted' ? '#8A9A5B' : o.status==='Drafting' ? '#E9C46A' : '#E76F51';
    return `<div class="card bg-white p-4 shadow-sm">
      <div class="flex justify-between"><b class="serif">${o.name}</b><span class="text-xs px-2 py-1 rounded-full font-bold text-white" style="background:${col}">${o.status}</span></div>
      <p class="text-sm text-gray-600">For: ${o.forWho} • ${o.type} • Fit: ${o.fit}%</p>
      <p class="text-sm font-bold mt-1" style="color:#E76F51">${daysLeft(o.deadline)} • ${o.deadline||''}</p>
      <p class="text-xs">Approval: ${o.approved ? '✅ Approved' : '⏳ Waiting Approval'} | Submit: ${o.submitted ? '✅ Submitted '+o.submittedDate : 'Not Submitted'}</p>
      <p class="text-sm">Rating: ${'⭐'.repeat(o.rating||0)} ${o.rating ? '('+o.rating+'/5)' : 'Not Rated'} ${o.ratingNote ? '- '+o.ratingNote : ''}</p>
      <div class="flex gap-2 mt-2 flex-wrap">
        ${!o.approved ? `<button onclick="approveOpp(${i})" class="px-3 py-1 rounded bg-green-600 text-white text-xs">✅ Approve</button>` : ''}
        ${o.approved && !o.submitted ? `<button onclick="submitOpp(${i})" class="px-3 py-1 rounded bg-[#2B1E3B] text-white text-xs">🚀 Submit For Me</button>` : ''}
        <button onclick="rateOpp(${i})" class="px-3 py-1 rounded bg-[#E9C46A] text-xs font-bold">⭐ Rate</button>
        <a href="${o.link}" target="_blank" class="text-xs font-bold" style="color:#2B1E3B">Open Link ↗</a>
        <button onclick="deleteOpp(${i})" class="text-xs text-red-500">Delete</button>
      </div>
    </div>`
  }).join('');
}
function deleteOpp(i){ if(!confirm('Delete this opportunity?')) return; opps.splice(i,1); saveAll(); renderAll(); }
function approveOpp(i){ if(!confirm('Has client approved?')) return; opps[i].approved=true; saveAll(); renderAll(); }
function rateOpp(i){
  let r = prompt('Rate this application 1 to 5:', opps[i].rating||'5'); if(!r) return;
  r = Math.max(1, Math.min(5, parseInt(r)||5));
  let note = prompt('Why this rating?', opps[i].ratingNote||'');
  opps[i].rating=r; opps[i].ratingNote=note||''; saveAll(); renderAll();
}
function submitOpp(i){
  let o = opps[i]; if(!o) return;
  if(!o.approved) return alert('Tap ✅ Approve first.');
  if(!confirm('Create Submit Pack for '+o.forWho+' - '+o.name+'?')) return;
  o.submitted=true; o.submittedDate=new Date().toLocaleDateString(); o.status='Submitted';
  saveAll(); renderAll();
  let draft = document.getElementById('draftOutput') ? document.getElementById('draftOutput').value : '';
  let email = `Subject: Application Submission - ${o.forWho} - ${o.name}\n\nDear Team,\n\nI am writing on behalf of ${o.forWho} to submit for ${o.name} (${o.type}).\nDeadline: ${o.deadline||''}\nLink: ${o.link||''}\n\nAll documents are ready. Please confirm receipt.\n\nThank you,\nApplyPilot on behalf of ${o.forWho}`;
  document.getElementById('submitPackBox').classList.remove('hidden');
  document.getElementById('submitPackFor').innerText = o.forWho+' • '+o.name+' • '+o.submittedDate;
  document.getElementById('packEmail').value = email;
  document.getElementById('packDraft').value = draft || '(No draft yet - go to AI Inside first)';
  document.getElementById('packChecklist').innerHTML = '☑️ Copy Email & Send<br>☑️ Copy Draft & Paste in Portal<br>☑️ Upload CV / Transcript<br>☑️ Click Submit in Portal';
  let linkEl = document.getElementById('packLink'); linkEl.href = o.link||'#'; linkEl.innerText = o.link ? '🔗 Open Portal - '+o.name : 'No link saved';
  document.getElementById('submitPackBox').scrollIntoView({behavior:'smooth'});
}
function copyPackEmail(){ let b=document.getElementById('packEmail'); b.select(); document.execCommand('copy'); alert('Email copied!'); }
function copyPackDraft(){ let b=document.getElementById('packDraft'); b.select(); document.execCommand('copy'); alert('Draft copied!'); }

// ===== AI INSIDE =====
function generateDraftInside(){
  let name=document.getElementById('draftClient').value, type=document.getElementById('draftType').value, target=document.getElementById('draftTarget').value||'this opportunity';
  let c=clients.find(x=>x.name===name); if(!c) return alert('Choose a client first');
  let projects=(c.projects||[]).map(p=>p.name).join(', ')||'Not listed yet';
  let draft='';
  if(type.includes('SOP')||type.includes('Personal')||type.includes('Motivation')){
    draft=`PERSONAL STATEMENT - ${c.name}\nFor: ${target}\n\nI am ${c.name}, applying for ${c.course||''} in ${c.country||''}. My background is ${c.grade||''}, funding: ${c.budget||''}.\n\nMy motivation comes from my experience in ${c.profile||'my field'}. I chose ${target} because it matches my goal: ${c.course||''}.\n\nMy projects: ${projects}. Through these I learned discipline, research and leadership.\n\nAfter this programme, I will return with skills to contribute and mentor others.\n\nThank you for considering my application.`;
  } else if(type.includes('PhD')){
    draft=`PHD PROPOSAL INTRO - ${c.name}\nTopic: ${target}\nCountry: ${c.country}\nFunding: ${c.budget}\n\nResearch Focus: ${c.course}\n\nMy research explores ${c.course} in ${c.country}. Background: ${c.grade}, experience: ${c.profile||'relevant work'}.\n\nProjects: ${projects}.\n\nMethod: Literature review, data collection, analysis.\nExpected Contribution: New knowledge for policy and practice.`;
  } else if(type.includes('Grant')){
    draft=`GRANT PROPOSAL - ${c.name}\nFor: ${target}\n\nProblem: ${c.profile||'The problem we solve'} in ${c.country}.\nSolution: ${c.course} - Projects: ${projects}.\nBudget: ${c.budget}. Track Record: ${c.grade}.\n\nImpact: Reach more people, create jobs, build sustainable change.`;
  } else {
    draft=`INVESTOR PITCH EMAIL - ${c.name}\nSubject: ${c.course} - Seeking ${c.budget} for ${target}\n\nHello,\n\nI am ${c.name}, founder of ${c.course} in ${c.country}. Projects: ${projects}. Background: ${
