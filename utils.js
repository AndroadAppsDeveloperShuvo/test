// 🛠️ UTILS & HELPER FUNCTIONS (utils.js)

function saveDue(e) { 
    e.preventDefault(); 
    const id=document.getElementById('due-id').value; 
    const d={name:document.getElementById('due-name').value, mobile:document.getElementById('due-mobile').value, amount:document.getElementById('due-amount').value, date:document.getElementById('due-date').value, note:document.getElementById('due-note').value}; 
    
    if (!navigator.onLine) showToast("এড হয়েছে, আপডেট হতে নেটওয়ার্ক প্রয়োজন ⚠️");
    
    (id?db.ref(`users/${currentUser.uid}/due_list/${id}`).update(d):db.ref(`users/${currentUser.uid}/due_list`).push(d)).then(()=>{
        if(navigator.onLine) showToast("সেভ হয়েছে ✅"); 
        goBack();
    }); 
}

function prepareDueForm() { document.forms[2].reset(); document.getElementById('due-id').value=''; document.getElementById('due-date').valueAsDate=new Date(); navigate('add-due-page'); }
function editDue(i) { db.ref(`users/${currentUser.uid}/due_list/${i}`).once('value',s=>{ const d=s.val(); document.getElementById('due-id').value=i; document.getElementById('due-name').value=d.name; document.getElementById('due-mobile').value=d.mobile; document.getElementById('due-amount').value=d.amount; document.getElementById('due-date').value=d.date; document.getElementById('due-note').value=d.note||''; navigate('add-due-page'); }); }
function deleteDue(i) { if(confirm("মুছবেন?")) db.ref(`users/${currentUser.uid}/due_list/${i}`).remove(); }
function showToast(m) { const t=document.getElementById('toast'); t.innerText=m; t.classList.remove('hidden'); setTimeout(()=>t.classList.add('hidden'),3000); }
function toggleMenu(id) { document.getElementById(id).classList.toggle('hidden'); }
document.onclick = (e) => { if(!e.target.closest('.relative')) document.querySelectorAll('#dropdownMenu, [id^="opt-"]').forEach(el=>el.classList.add('hidden')); };

// Timer Badge Functions
function toggleTimerBadge(event, id, prefix) {
    event.stopPropagation();
    const uniqueId = `${prefix}-${id}`;
    const btn = document.getElementById(`timer-btn-${uniqueId}`);
    const textWrap = document.getElementById(`timer-text-wrap-${uniqueId}`);
    if (btn.classList.contains('is-open')) {
        closeTimerBadge(id, prefix);
    } else {
        btn.classList.add('is-open', 'bg-teal-50', 'dark:bg-teal-900/30', 'px-2.5', 'py-1', 'rounded-lg');
        textWrap.classList.remove('max-w-0', 'opacity-0');
        textWrap.classList.add('max-w-[200px]', 'opacity-100', 'ml-1');
        if (activeAutoCloseTimers[uniqueId]) clearTimeout(activeAutoCloseTimers[uniqueId]);
        activeAutoCloseTimers[uniqueId] = setTimeout(() => {
            closeTimerBadge(id, prefix);
        }, 5000);
    }
}
function closeTimerBadge(id, prefix) {
    const uniqueId = `${prefix}-${id}`;
    const btn = document.getElementById(`timer-btn-${uniqueId}`);
    const textWrap = document.getElementById(`timer-text-wrap-${uniqueId}`);
    if (!btn) return;
    btn.classList.remove('is-open', 'bg-teal-50', 'dark:bg-teal-900/30', 'px-2.5', 'py-1', 'rounded-lg');
    textWrap.classList.remove('max-w-[200px]', 'opacity-100', 'ml-1');
    textWrap.classList.add('max-w-0', 'opacity-0');
    if (activeAutoCloseTimers[uniqueId]) {
        clearTimeout(activeAutoCloseTimers[uniqueId]);
        delete activeAutoCloseTimers[uniqueId];
    }
}
function createChalanHTML(k, chalan, prefix) {
    const uniqueId = `${prefix}-${k}`;
    return `<div onclick="viewShipment('${k}')" class="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm flex items-center justify-between border border-gray-100 dark:border-gray-700 hover:shadow-md transition cursor-pointer select-none">
        <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-teal-50 dark:bg-teal-900/30 rounded-full flex items-center justify-center text-2xl">🐔</div>
            <div>
                <h3 class="font-bold text-gray-800 dark:text-gray-100 text-sm sm:text-base">${chalan.name}</h3>
                <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">${chalan.startDate}</p>
            </div>
        </div>
        <div class="text-right flex items-center justify-end">
            <div id="timer-btn-${uniqueId}" onclick="toggleTimerBadge(event, '${k}', '${prefix}')" class="flex items-center justify-center overflow-hidden transition-all duration-500 ease-in-out cursor-pointer active:scale-95">
                <span class="text-xl sm:text-2xl p-1 block">⏱️</span>
                <div id="timer-text-wrap-${uniqueId}" class="max-w-0 opacity-0 overflow-hidden transition-all duration-500 ease-in-out whitespace-nowrap">
                    <span class="timer-txt-${k} text-xs font-bold text-teal-600 dark:text-teal-400">হিসাব হচ্ছে...</span>
                </div>
            </div>
        </div>
    </div>`;
}
function renderDue(data) { const el=document.getElementById('due-list-container'); el.innerHTML=''; let t=0; if(data) Object.entries(data).reverse().forEach(([k,v])=>{ t+= +v.amount; el.innerHTML+=`<div class="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm flex justify-between items-start border border-gray-50 dark:border-gray-700"><div class="flex-grow"><h3 class="font-bold text-gray-800 dark:text-gray-100">${v.name}</h3><p class="text-xs text-gray-500 dark:text-gray-400">${v.mobile||''}</p><p class="text-xs text-gray-400 mt-1">${v.date}</p></div><div class="text-right"><p class="font-bold text-red-500 text-lg">৳${v.amount}</p><div class="relative mt-2"><button onclick="event.stopPropagation(); toggleMenu('due-opt-${k}')" class="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"><span class="material-symbols-outlined text-gray-400">more_vert</span></button><div id="due-opt-${k}" class="hidden absolute right-0 mt-1 w-32 bg-white dark:bg-gray-700 shadow-xl rounded-xl z-10 border dark:border-gray-600 overflow-hidden"><button onclick="editDue('${k}')" class="w-full text-left px-4 py-3 text-sm hover:bg-gray-50 dark:hover:bg-gray-600 dark:text-white">এডিট</button><button onclick="deleteDue('${k}')" class="w-full text-left px-4 py-3 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20">ডিলিট</button></div></div></div></div>`; }); document.getElementById('total-due-amount').innerText = `৳${t.toLocaleString('bn-BD')}`; }
function openVideoModal() { 
    document.getElementById('video-modal').classList.remove('hidden'); 
    let v = "https://drive.google.com/file/d/1ErsItnwlAp3miAbUdC-KTNR3OnHQmm5l/preview"; 
    if (typeof currentBirdType !== 'undefined') {
        if (currentBirdType === 'broiler') v = "https://drive.google.com/file/d/1ErsItnwlAp3miAbUdC-KTNR3OnHQmm5l/preview"; 
        else if (currentBirdType === 'color_bird') v = "https://drive.google.com/file/d/1jmpt5J-nsFFLiHfTAglke4UpF_uhBYLe/preview"; 
    }
    document.getElementById('youtube-frame').src = v; 
}
function closeVideoModal() { document.getElementById('video-modal').classList.add('hidden'); document.getElementById('youtube-frame').src=""; }
