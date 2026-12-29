const TYPES=["Bird purchase / arrival","Daily flock check","Feed purchase","Feed used","Vaccination","Medication / veterinary visit","Mortality / cull","Bird weighing","Egg collection","Egg sale","Bird sale","Other poultry sale","Cleaning / disinfection","Biosecurity / visitor","Equipment purchase","Equipment repair","Other expense","Other income","Customer / supplier note","Cashbook entry"];
const KEY="goldenNestRecordsV1", BKEY="goldenNestBatchesV1", CKEY="goldenNestGoogleClientIdV1";
let driveToken=null, driveFileId=null, tokenClient=null;
let records=JSON.parse(localStorage.getItem(KEY)||"[]");
let batches=JSON.parse(localStorage.getItem(BKEY)||JSON.stringify({1:{birds:10,price:7000,date:""},2:{birds:10,price:7000,date:""}}));
const $=id=>document.getElementById(id);
const money=n=>"UGX "+Math.round(Number(n)||0).toLocaleString("en-UG");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function persist(){localStorage.setItem(KEY,JSON.stringify(records));localStorage.setItem(BKEY,JSON.stringify(batches));render();}
function init(){
$("type").innerHTML=TYPES.map(t=>`<option>${t}</option>`).join("");
$("filterType").innerHTML='<option value="">All records</option>'+TYPES.map(t=>`<option>${t}</option>`).join("");
$("date").value=new Date().toISOString().slice(0,10);
$("recordForm").addEventListener("submit",e=>{e.preventDefault();records.unshift({id:Date.now().toString(),date:$("date").value,type:$("type").value,batch:$("batch").value,qty:Number($("qty").value)||0,amount:Number($("amount").value)||0,unit:$("unit").value,description:$("description").value,notes:$("notes").value});persist();e.target.reset();$("date").value=new Date().toISOString().slice(0,10);show("history");});
$("filterType").onchange=renderHistory;$("filterBatch").onchange=renderHistory;
$("exportBtn").onclick=exportBackup;
$("saveClientBtn").onclick=saveGoogleClientId;
$("connectDriveBtn").onclick=connectDrive;
$("syncDriveBtn").onclick=syncDrive;
$("googleClientId").value=localStorage.getItem(CKEY)||"";
$("driveStatus").textContent=localStorage.getItem(CKEY)?"Client ID saved. Connect Google Drive to authorize backups.":"Google Drive: setup required.";
$("importFile").onchange=importBackup;
document.querySelectorAll("nav button").forEach(b=>b.onclick=()=>show(b.dataset.page));
loadBatchInputs();render();
}
function show(page){document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===page));document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("active",b.dataset.page===page));if(page==="history")renderHistory();window.scrollTo(0,0);}
function totalBy(types){return records.filter(r=>types.includes(r.type)).reduce((s,r)=>s+r.amount,0);}
function birdCount(batch){let total=0;records.filter(r=>r.batch===batch).forEach(r=>{if(r.type==="Bird purchase / arrival")total+=r.qty; if(r.type==="Mortality / cull"||r.type==="Bird sale")total-=r.qty;});return total;}
function render(){
const live=birdCount("Batch 1")+birdCount("Batch 2")+birdCount("Other flock");
const expenses=totalBy(["Bird purchase / arrival","Feed purchase","Vaccination","Medication / veterinary visit","Equipment purchase","Equipment repair","Other expense"]);
const sales=totalBy(["Egg sale","Bird sale","Other poultry sale","Other income"]);
$("liveBirds").textContent=live.toLocaleString("en-UG");$("expenses").textContent=money(expenses);$("sales").textContent=money(sales);$("net").textContent=money(sales-expenses);
$("batchSummary").innerHTML=[1,2].map(n=>{let b=batches[n],d=b.date?new Date(b.date+"T00:00:00"):null;let exp=d?new Date(d.getTime()+21*86400000).toLocaleDateString("en-UG"):"Not set";return `<p><b>Batch ${n}</b> — ${b.birds} planned birds · ${money(b.price)} per bird<br><span class="muted">${n===1?"Actual arrival: "+(b.date||"not entered"):"Actual arrival: "+(b.date||"not entered")+" · If Batch 1 date is known, planned 3-week stagger: "+(batches[1].date?new Date(new Date(batches[1].date+"T00:00:00").getTime()+21*86400000).toLocaleDateString("en-UG"):"enter Batch 1 date")}</span></p>`}).join("");
$("recent").innerHTML=records.slice(0,5).map(r=>`<p><b>${esc(r.type)}</b> · ${esc(r.date)}<br>${esc(r.description)} <span class="muted">(${esc(r.batch)})</span></p>`).join("")||'<div class="empty">Your saved farm activities will appear here.</div>';
renderHistory();
}
function renderHistory(){
let f=$("filterType").value,b=$("filterBatch").value;
let list=records.filter(r=>(!f||r.type===f)&&(!b||r.batch===b));
$("historyRows").innerHTML=list.map(r=>`<tr><td>${esc(r.date)}<br><span class="pill">${esc(r.type)}</span></td><td>${esc(r.batch)}</td><td><b>${esc(r.description)}</b><br><span class="muted">${esc(r.notes)}</span></td><td>${r.qty||"—"} ${esc(r.unit)}</td><td>${r.amount?money(r.amount):"—"}</td><td><button class="btn danger smallbtn" onclick="deleteRecord('${r.id}')">Delete</button></td></tr>`).join("");
$("emptyHistory").style.display=list.length?"none":"block";
}
function deleteRecord(id){if(confirm("Delete this record?")){records=records.filter(r=>r.id!==id);persist();}}
function saveBatch(n){batches[n]={birds:Number($("batch"+n+"birds").value)||0,price:Number($("batch"+n+"price").value)||0,date:$("batch"+n+"date").value};persist();alert("Batch "+n+" details saved on this phone.");}
function loadBatchInputs(){[1,2].forEach(n=>{$("batch"+n+"birds").value=batches[n].birds;$("batch"+n+"price").value=batches[n].price;$("batch"+n+"date").value=batches[n].date||"";});}
function exportBackup(){let blob=new Blob([JSON.stringify({app:"Golden Nest Poultry Home",version:1,exportedAt:new Date().toISOString(),records,batches},null,2)],{type:"application/json"});download(blob,"golden-nest-backup-"+new Date().toISOString().slice(0,10)+".json");}
function saveGoogleClientId(){
const id=$("googleClientId").value.trim();
if(!id){alert("Paste your Google OAuth Web client ID first.");return;}
localStorage.setItem(CKEY,id);
$("driveStatus").textContent="Client ID saved on this phone. Tap Connect Google Drive.";
alert("Client ID saved. Next, connect your Google account.");
}
function connectDrive(){
const id=localStorage.getItem(CKEY);
if(!id){alert("Enter and save your Google OAuth Web client ID first.");return;}
if(!window.google?.accounts?.oauth2){alert("Google sign-in is still loading. Check your internet connection and try again.");return;}
tokenClient=google.accounts.oauth2.initTokenClient({
client_id:id,
scope:"https://www.googleapis.com/auth/drive.file",
callback:resp=>{
 if(resp.error){$("driveStatus").textContent="Google authorization failed: "+resp.error;return;}
 driveToken=resp.access_token;
 $("driveStatus").textContent="Google Drive connected for this session. Tap Back up to Drive now.";
}
});
tokenClient.requestAccessToken({prompt:"consent"});
}
async function syncDrive(){
if(!driveToken){alert("Connect Google Drive first. You may need to reconnect when your access session expires.");return;}
$("driveStatus").textContent="Uploading backup to Google Drive…";
try{
 const payload=JSON.stringify({app:"Golden Nest Poultry Home",version:1,exportedAt:new Date().toISOString(),records,batches},null,2);
 const q=encodeURIComponent("name='Golden_Nest_Poultry_Backup.json' and trashed=false");
 const find=await fetch("https://www.googleapis.com/drive/v3/files?q="+q+"&fields=files(id,name)",{headers:{Authorization:"Bearer "+driveToken}});
 if(!find.ok)throw Error("Could not check Drive files ("+find.status+")");
 const found=await find.json(); const existing=found.files?.[0];
 const boundary="goldennest_"+Date.now();
 const metadata={name:"Golden_Nest_Poultry_Backup.json",mimeType:"application/json"};
 if(!existing)metadata.parents=["root"];
 const body="--"+boundary+"\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n"+JSON.stringify(metadata)+"\r\n--"+boundary+"\r\nContent-Type: application/json\r\n\r\n"+payload+"\r\n--"+boundary+"--";
 const url=existing
  ?"https://www.googleapis.com/upload/drive/v3/files/"+existing.id+"?uploadType=multipart"
  :"https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart";
 const up=await fetch(url,{method:existing?"PATCH":"POST",headers:{Authorization:"Bearer "+driveToken,"Content-Type":"multipart/related; boundary="+boundary},body});
 if(!up.ok){let detail=await up.text();throw Error("Drive upload failed ("+up.status+"): "+detail.slice(0,240));}
 const result=await up.json();driveFileId=result.id;
 $("driveStatus").textContent="Backup saved successfully to Google Drive: "+new Date().toLocaleString();
}catch(err){$("driveStatus").textContent="Backup failed: "+err.message;alert("Google Drive backup failed. Check internet, OAuth setup and permissions, then reconnect.");}
}
function importBackup(e){let file=e.target.files[0];if(!file)return;let reader=new FileReader();reader.onload=()=>{try{let data=JSON.parse(reader.result);if(!Array.isArray(data.records)||!data.batches)throw Error("Invalid backup");if(!confirm("Replace current records with this backup? Download a backup first if needed."))return;records=data.records;batches=data.batches;persist();loadBatchInputs();alert("Backup restored.");}catch(err){alert("Could not restore: "+err.message);}};reader.readAsText(file);e.target.value="";}
function download(blob,name){let a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;a.click();URL.revokeObjectURL(a.href);}
if("serviceWorker" in navigator && location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}
init();
