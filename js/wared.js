// =========================================================
// 1. إعداد قاعدة البيانات السحابية Supabase والثوابت
// =========================================================
const SUPABASE_URL = "https://tyujfqgapqrqrnzxowhm.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_nU1Q_EU9KCvkf3dFR-0pKA_wDvWao9B";
const sbClient = (window.supabase && !SUPABASE_URL.includes("YOUR_PROJECT_ID"))
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

const NEW_CAT_PREFIX = "ش/32/";
const MONTHS_ENGLISH = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
];

const DEFAULT_DEPT_ACCOUNTS = [
    { id: "acc_president", deptCode: "president_office", deptName: "مكتب الرئيس", username: "dept_president", password: "pres@2026", perms: { viewOwnArchive: true, print: true, sendInternal: true, deleteOwn: false, lockOtherDepts: true } },
    { id: "acc_gm", deptCode: "gm_office", deptName: "مدير البلدية", username: "dept_gm", password: "gm@2026", perms: { viewOwnArchive: true, print: true, sendInternal: true, deleteOwn: false, lockOtherDepts: true } },
    { id: "acc_admin_mgr", deptCode: "admin_manager", deptName: "المدير الإداري", username: "dept_admin_mgr", password: "admgr@2026", perms: { viewOwnArchive: true, print: true, sendInternal: true, deleteOwn: false, lockOtherDepts: true } },
    { id: "acc_finance", deptCode: "finance", deptName: "المالية", username: "dept_finance", password: "fin@2026", perms: { viewOwnArchive: true, print: true, sendInternal: true, deleteOwn: false, lockOtherDepts: true } },
    { id: "acc_hr", deptCode: "hr", deptName: "شؤون الموظفين", username: "dept_hr", password: "hr@2026", perms: { viewOwnArchive: true, print: true, sendInternal: true, deleteOwn: false, lockOtherDepts: true } },
    { id: "acc_planning", deptCode: "planning", deptName: "قسم التنظيم", username: "dept_planning", password: "plan@2026", perms: { viewOwnArchive: true, print: true, sendInternal: true, deleteOwn: false, lockOtherDepts: true } },
    { id: "acc_legal", deptCode: "legal", deptName: "الشؤون القانونية", username: "dept_legal", password: "legal@2026", perms: { viewOwnArchive: true, print: true, sendInternal: true, deleteOwn: false, lockOtherDepts: true } },
    { id: "acc_dev", deptCode: "development", deptName: "وحدة التنمية", username: "dept_dev", password: "dev@2026", perms: { viewOwnArchive: true, print: true, sendInternal: true, deleteOwn: false, lockOtherDepts: true } },
    { id: "acc_eo", deptCode: "equal_opp", deptName: "مكتب تكافؤ الفرص", username: "dept_eo", password: "eo@2026", perms: { viewOwnArchive: true, print: true, sendInternal: true, deleteOwn: false, lockOtherDepts: true } },
    { id: "acc_rayyan", deptCode: "rayyan", deptName: "منطقة الريان", username: "dept_rayyan", password: "rayyan@2026", perms: { viewOwnArchive: true, print: true, sendInternal: true, deleteOwn: false, lockOtherDepts: true } },
    { id: "acc_kreimah", deptCode: "kreimah", deptName: "منطقة كريمة", username: "dept_kreimah", password: "kreimah@2026", perms: { viewOwnArchive: true, print: true, sendInternal: true, deleteOwn: false, lockOtherDepts: true } }
];

const DEFAULT_ACCOUNTS = [
    {
        username: "admin_abusedo",
        password: "admin123",
        name: "الآدمن — أبو سيدو (الرئيسية)",
        locationLabel: "أبو سيدو (الرئيسية)",
        areaCode: "abusedo_main",
        role: "admin",
        perms: { add: true, edit: true, delete: true, internal: true, allLocations: true }
    },
    {
        username: "user_abusedo",
        password: "pass_abusedo_1",
        name: "مستخدم أبو سيدو (الرئيسية)",
        locationLabel: "أبو سيدو (الرئيسية)",
        areaCode: "abusedo_main",
        role: "user",
        perms: { add: true, edit: false, delete: false, internal: true, allLocations: false }
    },
    {
        username: "user_rayyan",
        password: "pass_rayyan_2",
        name: "مستخدم منطقة الريان",
        locationLabel: "منطقة الريان",
        areaCode: "rayyan",
        role: "user",
        perms: { add: true, edit: false, delete: false, internal: true, allLocations: false }
    },
    {
        username: "user_kreimah",
        password: "pass_kreimah_3",
        name: "مستخدم منطقة كريمة",
        locationLabel: "منطقة كريمة",
        areaCode: "kreimah",
        role: "user",
        perms: { add: true, edit: false, delete: false, internal: true, allLocations: false }
    }
];

const DEPT_ACCOUNTS_STORAGE_KEY = "wared_dept_accounts_v1";
const DEPT_ARCHIVE_STORAGE_KEY = "wared_isolated_dept_archive_v1";
const DEPT_SESSION_STORAGE_KEY = "wared_active_dept_session_v1";

let deptAccountsList = JSON.parse(localStorage.getItem(DEPT_ACCOUNTS_STORAGE_KEY) || "null") || DEFAULT_DEPT_ACCOUNTS;
let cloudAccounts = JSON.parse(localStorage.getItem("cloud_accounts_wared_v16")) || DEFAULT_ACCOUNTS;
let activeAccount = JSON.parse(localStorage.getItem("active_account_wared_v16")) || null;
let cloudWaredList = JSON.parse(localStorage.getItem("cloud_wared_list_v16")) || [];
let cloudLogsList = JSON.parse(localStorage.getItem("cloud_wared_logs_v16")) || [];
let deptArchiveCache = JSON.parse(localStorage.getItem(DEPT_ARCHIVE_STORAGE_KEY) || "[]");
let activeDeptSession = JSON.parse(localStorage.getItem(DEPT_SESSION_STORAGE_KEY) || "null");

let pendingDispatchBook = null;
let internalScanAttachmentData = "";
let internalScanAttachmentMime = "";

let dtState = {
    view: "days",
    year: new Date().getFullYear(),
    month: new Date().getMonth(),
    day: new Date().getDate(),
    hour12: (new Date().getHours() % 12) || 12,
    minute: new Date().getMinutes(),
    period: new Date().getHours() >= 12 ? "PM" : "AM",
    yearBlockStart: 2022
};

// =========================================================
// 2. التنسيق والتاريخ والوقت (يبدأ من اليمين + AM / PM) والتصنيفات
// =========================================================
function normalizeAmPmPeriod(rawPeriod) {
    const cleaned = String(rawPeriod || "").trim().toUpperCase();
    if (cleaned === "PM" || cleaned === "م" || cleaned.includes("مساء")) return "PM";
    return "AM";
}

function formatDateTimeShortPeriod(inputVal) {
    if (!inputVal) return "";
    let raw = String(inputVal).trim()
        .replace(/صباحاً|صباحا/g, " AM ")
        .replace(/مساءً|مساءا/g, " PM ")
        .replace(/(^|\s)ص(?=\s|$)/g, "$1AM")
        .replace(/(^|\s)م(?=\s|$)/g, "$1PM")
        .replace(/\s+/g, " ")
        .trim();

    const anyMatch = raw.match(/^(\d{4}-\d{2}-\d{2})\s+(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)?$/i);
    if (anyMatch) {
        const datePart = anyMatch[1];
        const hNum = parseInt(anyMatch[2], 10);
        const minute = anyMatch[3];
        let period = anyMatch[4] ? normalizeAmPmPeriod(anyMatch[4]) : (hNum >= 12 ? "PM" : "AM");
        let h12 = hNum;
        if (!anyMatch[4] && hNum > 12) {
            h12 = hNum - 12;
            period = "PM";
        } else if (!anyMatch[4] && hNum === 0) {
            h12 = 12;
            period = "AM";
        } else if (!anyMatch[4] && hNum === 12) {
            h12 = 12;
            period = "PM";
        }
        return `${datePart} ${String(h12).padStart(2, "0")}:${minute} ${period}`;
    }

    const match24 = raw.match(/^(\d{4}-\d{2}-\d{2})[T\s](\d{1,2}):(\d{2})(?::\d{2})?$/);
    if (!match24) return raw.replace(/\bص\b/g, "AM").replace(/\bم\b/g, "PM");

    const datePart = match24[1];
    const hour24 = parseInt(match24[2], 10);
    const minute = match24[3];
    const period = hour24 >= 12 ? "PM" : "AM";
    let hour12 = hour24 % 12;
    if (hour12 === 0) hour12 = 12;
    return `${datePart} ${String(hour12).padStart(2, "0")}:${minute} ${period}`;
}

function getNowDateTimeStamp() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    const h24 = now.getHours();
    const period = h24 >= 12 ? "PM" : "AM";
    const h12 = String((h24 % 12) || 12).padStart(2, "0");
    const min = String(now.getMinutes()).padStart(2, "0");
    const sec = String(now.getSeconds()).padStart(2, "0");
    return `${y}-${m}-${d} ${h12}:${min}:${sec} ${period}`;
}

function syncDateInputFromState() {
    const y = String(dtState.year);
    const m = String(dtState.month + 1).padStart(2, "0");
    const d = String(dtState.day).padStart(2, "0");
    const hh = String(dtState.hour12).padStart(2, "0");
    const mm = String(dtState.minute).padStart(2, "0");
    const period = normalizeAmPmPeriod(dtState.period);
    const formatted = `${y}-${m}-${d} ${hh}:${mm} ${period}`;
    const el = document.getElementById("waredDate");
    if (el) el.value = formatted;
    return formatted;
}

function loadStateFromDateString(valStr) {
    const formatted = formatDateTimeShortPeriod(valStr);
    const match = formatted.match(/^(\d{4})-(\d{2})-(\d{2})\s+(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (!match) return;
    dtState.year = parseInt(match[1], 10);
    dtState.month = parseInt(match[2], 10) - 1;
    dtState.day = parseInt(match[3], 10);
    dtState.hour12 = parseInt(match[4], 10);
    dtState.minute = parseInt(match[5], 10);
    dtState.period = normalizeAmPmPeriod(match[6]);
    dtState.yearBlockStart = Math.floor((dtState.year - 2022) / 12) * 12 + 2022;
}

function openCustomDatePicker(e) {
    if (e) e.stopPropagation();
    const inputEl = document.getElementById("waredDate");
    if (inputEl && inputEl.value) {
        loadStateFromDateString(inputEl.value);
    }
    dtState.view = "days";
    renderCustomDtPopup();
    document.getElementById("customDtPopup").classList.add("open");
}

function renderCustomDtPopup() {
    const popup = document.getElementById("customDtPopup");
    if (!popup) return;
    const maxDay = new Date(dtState.year, dtState.month + 1, 0).getDate();
    if (dtState.day > maxDay) dtState.day = maxDay;

    let bodyHtml = "";
    let headerHtml = "";

    if (dtState.view === "years") {
        const startY = dtState.yearBlockStart;
        const endY = startY + 11;
        headerHtml = `
            <button type="button" class="dt-nav-btn" onclick="shiftYearBlock(-12, event)"><</button>
            <button type="button" class="dt-title-btn" onclick="switchDtView('months', event)">${startY} - ${endY}</button>
            <button type="button" class="dt-nav-btn" onclick="shiftYearBlock(12, event)">></button>
        `;
        let cells = "";
        for (let y = startY; y <= endY; y++) {
            cells += `<button type="button" class="dt-cell-btn ${y === dtState.year ? "active" : ""}" onclick="selectDtYear(${y}, event)">${y}</button>`;
        }
        bodyHtml = `<div class="dt-grid-3">${cells}</div>`;
    } else if (dtState.view === "months") {
        headerHtml = `
            <button type="button" class="dt-nav-btn" onclick="switchDtView('years', event)">السنوات</button>
            <button type="button" class="dt-title-btn" onclick="switchDtView('years', event)">${dtState.year}</button>
            <button type="button" class="dt-nav-btn" onclick="switchDtView('days', event)">الأيام</button>
        `;
        let cells = "";
        MONTHS_ENGLISH.forEach((mName, idx) => {
            cells += `<button type="button" class="dt-cell-btn ${idx === dtState.month ? "active" : ""}" onclick="selectDtMonth(${idx}, event)">${mName}</button>`;
        });
        bodyHtml = `<div class="dt-grid-3">${cells}</div>`;
    } else {
        headerHtml = `
            <button type="button" class="dt-nav-btn" onclick="stepDtMonth(-1, event)"><</button>
            <button type="button" class="dt-title-btn" onclick="switchDtView('years', event)">${MONTHS_ENGLISH[dtState.month]}, ${dtState.year}</button>
            <button type="button" class="dt-nav-btn" onclick="stepDtMonth(1, event)">></button>
        `;
        let cells = "";
        for (let d = 1; d <= maxDay; d++) {
            cells += `<button type="button" class="dt-cell-btn ${d === dtState.day ? "active" : ""}" onclick="selectDtDay(${d}, event)">${d}</button>`;
        }
        bodyHtml = `<div class="dt-grid-7">${cells}</div>`;
    }

    popup.innerHTML = `
        <div class="dt-top-bar">${headerHtml}</div>
        ${bodyHtml}
        <div class="dt-time-row">
            <div class="dt-time-inputs">
                <input type="number" min="1" max="12" value="${dtState.hour12}" onchange="updateDtTime(event)" onclick="event.stopPropagation()" id="dtHourInput">
                <span>:</span>
                <input type="number" min="0" max="59" value="${String(dtState.minute).padStart(2, "0")}" onchange="updateDtTime(event)" onclick="event.stopPropagation()" id="dtMinInput">
                <select id="dtPeriodSelect" onchange="updateDtTime(event)" onclick="event.stopPropagation()">
                    <option value="AM" ${normalizeAmPmPeriod(dtState.period) === "AM" ? "selected" : ""}>AM</option>
                    <option value="PM" ${normalizeAmPmPeriod(dtState.period) === "PM" ? "selected" : ""}>PM</option>
                </select>
            </div>
            <button type="button" class="dt-done-btn" onclick="closeCustomDtPopup(event)">تم</button>
        </div>
    `;
}

function switchDtView(viewName, e) { if (e) e.stopPropagation(); dtState.view = viewName; renderCustomDtPopup(); }
function shiftYearBlock(delta, e) { if (e) e.stopPropagation(); dtState.yearBlockStart += delta; renderCustomDtPopup(); }
function selectDtYear(y, e) {
    if (e) e.stopPropagation();
    dtState.year = y;
    dtState.yearBlockStart = Math.floor((y - 2022) / 12) * 12 + 2022;
    dtState.view = "months";
    syncDateInputFromState();
    renderCustomDtPopup();
}
function selectDtMonth(mIdx, e) {
    if (e) e.stopPropagation();
    dtState.month = mIdx;
    dtState.view = "days";
    syncDateInputFromState();
    renderCustomDtPopup();
}
function stepDtMonth(delta, e) {
    if (e) e.stopPropagation();
    const nextDate = new Date(dtState.year, dtState.month + delta, 1);
    dtState.year = nextDate.getFullYear();
    dtState.month = nextDate.getMonth();
    syncDateInputFromState();
    renderCustomDtPopup();
}
function selectDtDay(d, e) {
    if (e) e.stopPropagation();
    dtState.day = d;
    syncDateInputFromState();
    renderCustomDtPopup();
}
function updateDtTime(e) {
    if (e) e.stopPropagation();
    const hVal = parseInt(document.getElementById("dtHourInput").value, 10);
    const mVal = parseInt(document.getElementById("dtMinInput").value, 10);
    const pVal = document.getElementById("dtPeriodSelect").value;
    if (!Number.isNaN(hVal)) dtState.hour12 = Math.min(12, Math.max(1, hVal));
    if (!Number.isNaN(mVal)) dtState.minute = Math.min(59, Math.max(0, mVal));
    dtState.period = normalizeAmPmPeriod(pVal);
    syncDateInputFromState();
}
function closeCustomDtPopup(e) {
    if (e) e.stopPropagation();
    updateDtTime();
    syncDateInputFromState();
    document.getElementById("customDtPopup").classList.remove("open");
}

document.addEventListener("click", (e) => {
    const wrap = document.getElementById("waredDateWrapper");
    const popup = document.getElementById("customDtPopup");
    if (wrap && popup && !wrap.contains(e.target)) {
        popup.classList.remove("open");
    }
});

function enforceCatPrefix(val) {
    const raw = String(val || "");
    if (raw.startsWith(NEW_CAT_PREFIX)) return raw;
    return NEW_CAT_PREFIX + raw.replace(/^ش\/32\/?/i, "");
}

function initAddCategoryModalInput() {
    const input = document.getElementById("newCategoryInput");
    if (!input || input.dataset.bound) return;
    input.dataset.bound = "1";
    input.addEventListener("input", () => { input.value = enforceCatPrefix(input.value); });
    input.addEventListener("keydown", (e) => {
        const pos = input.selectionStart || 0;
        const end = input.selectionEnd || 0;
        if ((e.key === "Backspace" && pos <= NEW_CAT_PREFIX.length && end <= NEW_CAT_PREFIX.length) ||
            (e.key === "Delete" && pos < NEW_CAT_PREFIX.length)) {
            e.preventDefault();
            setTimeout(() => { input.value = enforceCatPrefix(input.value); }, 0);
        }
    });
}

function addNewCategory() {
    const input = document.getElementById("newCategoryInput");
    input.value = NEW_CAT_PREFIX;
    document.getElementById("addCategoryModal").classList.add("open");
    setTimeout(() => {
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
    }, 50);
}

function closeAddCategoryModal() {
    document.getElementById("addCategoryModal").classList.remove("open");
}

function confirmAddCategory() {
    const input = document.getElementById("newCategoryInput");
    const val = enforceCatPrefix(input.value).trim();
    if (!val.slice(NEW_CAT_PREFIX.length).trim()) {
        alert("أكملي الجزء المطلوب بعد (ش/32/) مثل: 9 أو 20");
        return;
    }
    const sel = document.getElementById("waredCategory");
    if (!Array.from(sel.options).some(o => o.value === val)) {
        const opt = document.createElement("option");
        opt.value = val;
        opt.textContent = val;
        sel.appendChild(opt);
    }
    sel.value = val;
    closeAddCategoryModal();
}

function deleteSelectedCategory() {
    const sel = document.getElementById("waredCategory");
    if (!sel.value) { alert("اختر تصنيفاً لحذفه"); return; }
    if (confirm(`هل تريد حذف التصنيف "${sel.value}"؟`)) {
        sel.remove(sel.selectedIndex);
    }
}

// =========================================================
// 3. تسجيل الدخول والصلاحيات والتهيئة
// =========================================================
function setSaveUpdateButtonMode(isEditMode) {
    const btn = document.getElementById("saveUpdateBtn");
    const icon = document.getElementById("saveUpdateIcon");
    const text = document.getElementById("saveUpdateText");
    if (!btn || !icon || !text) return;
    if (isEditMode) {
        btn.classList.remove("btn-save-mode");
        btn.classList.add("btn-update-mode");
        icon.className = "fa-solid fa-pen-to-square";
        text.textContent = "تحديث الكتاب";
    } else {
        btn.classList.remove("btn-update-mode");
        btn.classList.add("btn-save-mode");
        icon.className = "fa-solid fa-floppy-disk";
        text.textContent = "تسجيل الكتاب";
    }
}

window.addEventListener("DOMContentLoaded", () => {
    initAddCategoryModalInput();
    syncDateInputFromState();

    const previewBtn = document.getElementById("btnPrintPreview");
    if (previewBtn) {
        previewBtn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopImmediatePropagation();
            printCurrentPreview();
        }, true);
    }

    setSaveUpdateButtonMode(false);
    if (!activeAccount) {
        openLoginBox();
    } else {
        applySessionState();
    }
    if (activeDeptSession) {
        showIsolatedDepartmentWorkspace(activeDeptSession);
    }
    loadCloudRecords();
    syncDeptAccountsFromCloud();
});

function openLoginBox() {
    document.body.classList.add("auth-locked");
    document.getElementById("gateUsername").value = "";
    document.getElementById("gatePassword").value = "";
    document.getElementById("loginGateModal").classList.add("open");
}

function submitLoginBox() {
    const u = document.getElementById("gateUsername").value.trim();
    const p = document.getElementById("gatePassword").value.trim();
    const acc = cloudAccounts.find(item => item.username === u && item.password === p);
    if (!acc) {
        alert("اسم المستخدم أو كلمة المرور غير صحيحة");
        return;
    }
    activeAccount = acc;
    localStorage.setItem("active_account_wared_v16", JSON.stringify(activeAccount));
    document.getElementById("loginGateModal").classList.remove("open");
    document.body.classList.remove("auth-locked");
    logCloudAction("تسجيل دخول", `دخول ${acc.name}`);
    applySessionState();
    renderCloudTable();
}

function applySessionState() {
    if (!activeAccount) {
        openLoginBox();
        return;
    }
    document.body.classList.remove("auth-locked");
    document.getElementById("loginGateModal").classList.remove("open");
    document.getElementById("currentSessionLabel").textContent = activeAccount.name;
    document.getElementById("topSessionBar").style.display = activeAccount.role === "admin" ? "flex" : "none";
    document.getElementById("internalDepartment").disabled = !activeAccount.perms.internal;
}

// =========================================================
// 4. طباعة الكتاب الممسوح ضوئياً فقط بدون ورق فارغ وبدون أي إضافات
// =========================================================
function printRawScannedBookOnly(attachmentSrc, docTitle = "الكتاب") {
    const src = String(attachmentSrc || "").trim();
    const hasValidMedia = src && (
        src.startsWith("data:image/") ||
        src.startsWith("data:application/pdf") ||
        src.startsWith("blob:") ||
        src.startsWith("http://") ||
        src.startsWith("https://")
    );

    if (!hasValidMedia) {
        alert("لا يوجد كتاب ممسوح ضوئياً أو ملف مرفق صالح لطباعته.");
        return;
    }

    const isPdf = src.startsWith("data:application/pdf") ||
        src.includes("application/pdf") ||
        /\.pdf(\?|$)/i.test(src);

    const printWin = window.open("", "_blank", "width=1000,height=800");
    if (!printWin) {
        alert("يرجى السماح بفتح النوافذ المنبثقة (Pop-ups) في المتصفح لإتمام الطباعة.");
        return;
    }

    printWin.document.open();

    if (isPdf) {
        printWin.document.write(`
            <!DOCTYPE html>
            <html lang="ar" dir="rtl">
            <head>
                <meta charset="UTF-8">
                <title>${escapeHtml(docTitle)}</title>
                <style>
                    @page { margin: 0; size: auto; }
                    * { box-sizing: border-box; margin: 0; padding: 0; }
                    html, body {
                        width: 100vw;
                        height: 100vh;
                        overflow: hidden;
                        background: #ffffff;
                    }
                    embed, iframe {
                        width: 100vw;
                        height: 100vh;
                        border: none;
                        display: block;
                    }
                </style>
            </head>
            <body>
                <embed id="pdfPrintEmbed" src="${src}" type="application/pdf" />
                <script>
                    (function() {
                        var triggered = false;
                        function runPrint() {
                            if (triggered) return;
                            triggered = true;
                            setTimeout(function() {
                                window.focus();
                                window.print();
                            }, 900);
                        }
                        var el = document.getElementById("pdfPrintEmbed");
                        if (el) {
                            el.addEventListener("load", runPrint);
                        }
                        setTimeout(runPrint, 1800);
                    })();
                <\/script>
            </body>
            </html>
        `);
    } else {
        printWin.document.write(`
            <!DOCTYPE html>
            <html lang="ar" dir="rtl">
            <head>
                <meta charset="UTF-8">
                <title>${escapeHtml(docTitle)}</title>
                <style>
                    @page { margin: 0; size: auto; }
                    * { box-sizing: border-box; margin: 0; padding: 0; }
                    html, body {
                        width: 100vw;
                        height: 100vh;
                        background: #ffffff;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        overflow: hidden;
                    }
                    img {
                        width: 100vw;
                        height: 100vh;
                        max-width: 100vw;
                        max-height: 100vh;
                        object-fit: contain;
                        display: block;
                    }
                </style>
            </head>
            <body>
                <img id="docPrintImg" src="${src}" alt="" />
                <script>
                    (function() {
                        var img = document.getElementById("docPrintImg");
                        var printed = false;
                        function startPrint() {
                            if (printed) return;
                            printed = true;
                            setTimeout(function() {
                                window.focus();
                                window.print();
                            }, 350);
                        }
                        if (img.complete && img.naturalWidth > 0) {
                            startPrint();
                        } else {
                            img.onload = startPrint;
                            img.onerror = function() {
                                alert("تعذر تحميل صورة الكتاب للطباعة.");
                                window.close();
                            };
                        }
                    })();
                <\/script>
            </body>
            </html>
        `);
    }

    printWin.document.close();
}

// =========================================================
// 5. المسح الضوئي والمعاينة والطباعة (الأرشيف الأساسي)
// =========================================================
async function triggerScan() {
    try {
        const res = await fetch("http://127.0.0.1:4040/scan", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ format: "jpg", dpi: 200 })
        });
        if (res.ok) {
            const json = await res.json();
            if (json.imageData) {
                showPreviewMedia("data:image/jpeg;base64," + json.imageData, "image/jpeg");
                return;
            }
        }
    } catch (_) {}
    document.getElementById("scannerInput").click();
}

function previewScannedDocument(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (e) {
        showPreviewMedia(e.target.result, file.type);
    };
    reader.readAsDataURL(file);
}

function showPreviewMedia(dataUrl, mimeType) {
    window.__currentDocDataUrl = dataUrl;
    const placeholder = document.getElementById("previewPlaceholder");
    const img = document.getElementById("imageViewer");
    const pdf = document.getElementById("pdfViewer");
    const container = document.getElementById("previewContainer");

    placeholder.style.display = "none";
    if (mimeType && mimeType.includes("pdf")) {
        img.style.display = "none";
        if (container) { container.style.padding = "0"; container.style.overflow = "hidden"; }
        pdf.style.display = "block";
        pdf.style.width = "100%";
        pdf.style.height = "100%";
        pdf.style.flex = "1";
        pdf.style.minHeight = "0";
        pdf.src = dataUrl;
    } else {
        pdf.style.display = "none";
        if (container) { container.style.padding = "12px"; container.style.overflow = "auto"; }
        img.style.display = "block";
        img.src = dataUrl;
    }
}

window.printCurrentPreview = function () {
    const imgEl = document.getElementById("imageViewer");
    const pdfEl = document.getElementById("pdfViewer");
    const src = window.__currentDocDataUrl
        || (imgEl && imgEl.style.display !== "none" ? imgEl.src : "")
        || (pdfEl && pdfEl.style.display !== "none" ? pdfEl.src : "")
        || "";
    const num = (document.getElementById("waredNumber")?.value || "").trim();
    printRawScannedBookOnly(src, num ? `كتاب وارد رقم ${num}` : "الكتاب");
};

function resetForm() {
    window.__editingWaredId = null;
    document.getElementById("waredNumber").value = "";
    document.getElementById("waredCategory").value = "";
    document.getElementById("internalDepartment").value = "";
    document.getElementById("senderName").value = "";
    document.getElementById("subject").value = "";
    document.getElementById("scannerInput").value = "";
    window.__currentDocDataUrl = "";
    document.getElementById("imageViewer").style.display = "none";
    document.getElementById("pdfViewer").style.display = "none";
    document.getElementById("previewPlaceholder").style.display = "inline";
    setSaveUpdateButtonMode(false);
}

// =========================================================
// 6. إدارة الأرشيف الأساسي ومنع التكرار للسنة نفسها
// =========================================================
function extractYearFromDate(dateStr) {
    if (!dateStr) return String(new Date().getFullYear());
    const match = String(dateStr).match(/\b(20\d{2}|19\d{2})\b/);
    return match ? match[1] : String(new Date().getFullYear());
}

function parseDepartmentsList(val) {
    if (Array.isArray(val)) return val.filter(Boolean);
    if (!val) return [];
    return String(val).split("،").map(s => s.trim()).filter(Boolean);
}

async function saveBook(status, customInternalDept) {
    if (!activeAccount) { openLoginBox(); return; }
    const isEditing = Boolean(window.__editingWaredId);
    if (!isEditing && !activeAccount.perms.add) { alert("ليس لديك صلاحية تسجيل الكتب"); return; }
    if (isEditing && !activeAccount.perms.edit) { alert("ليس لديك صلاحية تحديث الكتب"); return; }

    const waredNumber = document.getElementById("waredNumber").value.trim();
    const category = document.getElementById("waredCategory").value;
    const now = new Date();
    const fallbackDate = formatDateTimeShortPeriod(
        `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`
    );
    const waredDate = formatDateTimeShortPeriod(document.getElementById("waredDate").value) || fallbackDate;
    const internalDepartment = customInternalDept !== undefined ? customInternalDept : document.getElementById("internalDepartment").value;
    const senderName = document.getElementById("senderName").value.trim();
    const subject = document.getElementById("subject").value.trim();

    if (!waredNumber || !senderName || !subject) {
        alert("يرجى تعبئة رقم الوارد، الجهة الوارد منها، وموضوع الكتاب");
        return;
    }

    const docYear = extractYearFromDate(waredDate);
    const duplicateInYear = cloudWaredList.some(r =>
        String(r.waredNumber).trim() === waredNumber &&
        extractYearFromDate(r.waredDate) === docYear &&
        r.id !== window.__editingWaredId
    );
    if (duplicateInYear) {
        alert(`رقم الوارد (${waredNumber}) مسجل مسبقاً في سنة ${docYear}. لا يُسمح بتكرار نفس الرقم في السنة نفسها.`);
        return;
    }

    const existingRecord = isEditing ? cloudWaredList.find(r => r.id === window.__editingWaredId) : null;
    const statusDeptsArr = existingRecord ? parseDepartmentsList(existingRecord.statusDepartments) : [];
    if (internalDepartment && !statusDeptsArr.includes(internalDepartment)) {
        statusDeptsArr.push(internalDepartment);
    }

    const recordId = window.__editingWaredId || Date.now().toString();
    const attachmentData = window.__currentDocDataUrl || (existingRecord ? existingRecord.attachment || "" : "");

    const entry = {
        id: recordId,
        waredNumber,
        category: category || "عام",
        waredDate,
        docYear,
        internalDepartment: internalDepartment || (existingRecord ? existingRecord.internalDepartment : ""),
        statusDepartments: statusDeptsArr,
        senderName,
        subject,
        areaCode: activeAccount.areaCode,
        locationLabel: activeAccount.locationLabel,
        createdBy: activeAccount.name,
        status: statusDeptsArr.length ? `مرسل داخلياً إلى: ${statusDeptsArr.join("، ")}` : (status || "مسجل"),
        attachment: attachmentData
    };

    if (sbClient) {
        try { await sbClient.from("wared_books").upsert(entry); } catch (_) {}
    }

    const idx = cloudWaredList.findIndex(r => r.id === recordId);
    if (idx >= 0) {
        cloudWaredList[idx] = entry;
        logCloudAction("تحديث وارد", `تحديث الكتاب رقم ${waredNumber} لسنة ${docYear}`);
    } else {
        cloudWaredList.unshift(entry);
        logCloudAction("تسجيل وارد", `تسجيل الكتاب رقم ${waredNumber} لسنة ${docYear}`);
    }

    localStorage.setItem("cloud_wared_list_v16", JSON.stringify(cloudWaredList));
    alert("تم حفظ الكتاب في السجل الأساسي بنجاح");
    resetForm();
    renderCloudTable();
}

async function loadCloudRecords() {
    if (sbClient) {
        try {
            const { data } = await sbClient.from("wared_books").select("*").order("id", { ascending: false });
            if (Array.isArray(data) && data.length > 0) {
                cloudWaredList = data;
                localStorage.setItem("cloud_wared_list_v16", JSON.stringify(cloudWaredList));
            }
        } catch (_) {}
    }
    renderCloudTable();
}

function renderCloudTable() {
    const tbody = document.getElementById("waredTableBody");
    if (!tbody) return;
    if (!activeAccount) {
        tbody.innerHTML = `<tr><td colspan="8" style="padding:14px;">يرجى تسجيل الدخول لعرض السجلات</td></tr>`;
        return;
    }

    const rows = activeAccount.perms.allLocations
        ? cloudWaredList
        : cloudWaredList.filter(item => item.areaCode === activeAccount.areaCode);

    if (rows.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" style="padding:14px;">لا توجد كتب واردة مسجلة</td></tr>`;
        return;
    }

    tbody.innerHTML = rows.map(r => `
        <tr>
            <td>${escapeHtml(r.waredNumber)}</td>
            <td>${escapeHtml(r.category)}</td>
            <td><span class="rtl-dt-input">${escapeHtml(formatDateTimeShortPeriod(r.waredDate))}</span></td>
            <td>${escapeHtml(r.senderName)}</td>
            <td>${escapeHtml(r.internalDepartment || "—")}</td>
            <td>${escapeHtml(r.subject)}</td>
            <td>${escapeHtml(r.status)}</td>
            <td>
                <div class="row-actions-group">
                    ${activeAccount.perms.edit ? `<button type="button" class="row-action-icon-btn action-edit-icon" title="تعديل" onclick="editCloudRow('${escapeAttr(r.id)}')"><i class="fa-solid fa-pen-to-square"></i></button>` : ""}
                    ${activeAccount.perms.internal ? `<button type="button" class="row-action-icon-btn action-send-icon" title="شاشة الإرسال الداخلي" onclick="openInternalDispatchById('${escapeAttr(r.id)}')"><i class="fa-solid fa-paper-plane"></i></button>` : ""}
                    <button type="button" class="row-action-icon-btn action-view-icon" title="معاينة" onclick="previewCloudRow('${escapeAttr(r.id)}')"><i class="fa-solid fa-eye"></i></button>
                    <button type="button" class="row-action-icon-btn action-print-icon" title="طباعة الكتاب الممسوح ضوئياً فقط" onclick="printCloudRow('${escapeAttr(r.id)}')"><i class="fa-solid fa-print"></i></button>
                    ${activeAccount.perms.delete ? `<button type="button" class="row-action-icon-btn action-delete-icon" title="حذف" onclick="deleteCloudRow('${escapeAttr(r.id)}')"><i class="fa-solid fa-trash"></i></button>` : ""}
                </div>
            </td>
        </tr>
    `).join("");
}

function editCloudRow(id) {
    const item = cloudWaredList.find(r => String(r.id) === String(id));
    if (!item) return;
    window.__editingWaredId = item.id;
    document.getElementById("waredNumber").value = item.waredNumber;
    const sel = document.getElementById("waredCategory");
    if (item.category && !Array.from(sel.options).some(o => o.value === item.category)) {
        const opt = document.createElement("option");
        opt.value = item.category;
        opt.textContent = item.category;
        sel.appendChild(opt);
    }
    sel.value = item.category;
    const formattedDt = formatDateTimeShortPeriod(item.waredDate);
    document.getElementById("waredDate").value = formattedDt;
    loadStateFromDateString(formattedDt);
    document.getElementById("internalDepartment").value = item.internalDepartment || "";
    document.getElementById("senderName").value = item.senderName;
    document.getElementById("subject").value = item.subject;
    if (item.attachment) {
        showPreviewMedia(item.attachment, item.attachment.includes("pdf") ? "application/pdf" : "image/jpeg");
    }
    setSaveUpdateButtonMode(true);
}

function previewCloudRow(id) {
    const item = cloudWaredList.find(r => String(r.id) === String(id));
    if (!item) return;
    if (item.attachment) {
        showPreviewMedia(item.attachment, item.attachment.includes("pdf") ? "application/pdf" : "image/jpeg");
    } else {
        alert(`رقم الوارد: ${item.waredNumber}\nالجهة: ${item.senderName}\nالموضوع: ${item.subject}`);
    }
}

function printCloudRow(id) {
    const item = cloudWaredList.find(r => String(r.id) === String(id));
    if (!item) return;
    printRawScannedBookOnly(item.attachment || "", `كتاب وارد رقم ${item.waredNumber || ""}`);
}

async function deleteCloudRow(id) {
    if (!activeAccount || !activeAccount.perms.delete) return;
    if (!confirm("هل أنتِ متأكدة من حذف هذا الكتاب؟")) return;
    if (sbClient) {
        try { await sbClient.from("wared_books").delete().eq("id", id); } catch (_) {}
    }
    cloudWaredList = cloudWaredList.filter(r => String(r.id) !== String(id));
    localStorage.setItem("cloud_wared_list_v16", JSON.stringify(cloudWaredList));
    logCloudAction("حذف وارد", `حذف السجل ${id}`);
    renderCloudTable();
}

// =========================================================
// 7. شاشة الإرسال الداخلي الكبيرة + مسح ضوئي مستقل للقسم
// =========================================================
function sendInternalFromForm() {
    if (!activeAccount) { openLoginBox(); return; }
    if (!activeAccount.perms.internal) { alert("ليس لديك صلاحية الإرسال الداخلي"); return; }
    const existing = window.__editingWaredId
        ? cloudWaredList.find(r => String(r.id) === String(window.__editingWaredId))
        : null;
    openInternalDispatchScreen(existing);
}

function openInternalDispatchById(id) {
    const item = cloudWaredList.find(r => String(r.id) === String(id));
    openInternalDispatchScreen(item || null);
}

function collectCurrentBookDraftFromForm(existingRecord = null) {
    const waredNumber = (document.getElementById("waredNumber")?.value || existingRecord?.waredNumber || "").trim();
    const category = (document.getElementById("waredCategory")?.value || existingRecord?.category || "عام").trim();
    const waredDate = formatDateTimeShortPeriod(document.getElementById("waredDate")?.value || existingRecord?.waredDate || getNowDateTimeStamp()).trim();
    const senderName = (document.getElementById("senderName")?.value || existingRecord?.senderName || "").trim();
    const subject = (document.getElementById("subject")?.value || existingRecord?.subject || "").trim();
    const attachment = internalScanAttachmentData
        || existingRecord?.attachment
        || window.__currentDocDataUrl
        || "";

    return {
        id: existingRecord?.id || ("book_" + Date.now()),
        waredNumber: waredNumber || "بدون رقم",
        category,
        waredDate,
        senderName: senderName || "—",
        subject: subject || "—",
        attachment
    };
}

function ensureInternalDispatchModalExists() {
    if (document.getElementById("internalDispatchScreenModal")) return;
    const modal = document.createElement("div");
    modal.id = "internalDispatchScreenModal";
    modal.className = "cloud-modal-backdrop";
    modal.innerHTML = `
        <div class="large-dispatch-modal-card">
            <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #e2e8f0; padding-bottom:12px; margin-bottom:16px; flex-wrap:wrap; gap:8px;">
                <h3 style="margin:0; color:#4a6b26; font-size:1.2rem;">
                    <i class="fa-solid fa-share-nodes"></i> شاشة الإرسال الداخلي للكتاب الوارد (أرشيف مستقل لكل قسم)
                </h3>
                <button type="button" onclick="closeInternalDispatchScreen()" style="padding:6px 14px; border:none; border-radius:6px; background:#64748b; color:#fff; font-family:'Cairo',sans-serif; font-weight:700; cursor:pointer;">
                    <i class="fa-solid fa-xmark"></i> إغلاق الشاشة
                </button>
            </div>

            <div class="dispatch-screen-grid">
                <div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:10px; padding:16px; font-size:0.94rem; line-height:1.9;">
                    <h4 style="margin:0 0 10px 0; color:#0f172a; border-bottom:1px solid #e2e8f0; padding-bottom:6px;">تفاصيل الكتاب المرسل</h4>
                    <div><strong>رقم الوارد:</strong> <span id="dispatchBookNumText"></span></div>
                    <div><strong>التصنيف:</strong> <span id="dispatchBookCatText"></span></div>
                    <div><strong>تاريخ ووقت الوارد:</strong> <span id="dispatchBookDateText" class="rtl-dt-input"></span></div>
                    <div><strong>الجهة الوارد منها:</strong> <span id="dispatchBookSenderText"></span></div>
                    <div><strong>الموضوع:</strong> <span id="dispatchBookSubjectText"></span></div>

                    <div style="margin-top:14px; padding-top:12px; border-top:1px dashed #cbd5e1;">
                        <label style="display:block; font-weight:700; margin-bottom:6px;">القسم المستهدف (أرشيف مستقل للقسم):</label>
                        <div style="display:flex; gap:8px; flex-wrap:wrap;">
                            <select id="dispatchTargetDeptSelect" style="flex:1; min-width:190px; height:42px; border:1px solid #cbd5e1; border-radius:6px; font-family:'Cairo',sans-serif; padding:0 10px;"></select>
                            <button type="button" onclick="confirmSendToIsolatedDepartment()" style="height:42px; padding:0 16px; border:none; border-radius:6px; background:#16a34a; color:#fff; font-family:'Cairo',sans-serif; font-weight:700; cursor:pointer;">
                                <i class="fa-solid fa-paper-plane"></i> إرسال وأرشفة للقسم
                            </button>
                        </div>
                    </div>
                </div>

                <div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:10px; padding:14px; display:flex; flex-direction:column;">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; flex-wrap:wrap; gap:8px;">
                        <strong style="font-size:0.95rem; color:#0f172a;"><i class="fa-solid fa-file-lines"></i> معاينة الكتاب الداخلي الممسوح ضوئياً</strong>
                        <div style="display:flex; gap:8px; flex-wrap:wrap;">
                            <input type="file" id="internalScannerInput" accept="image/*,application/pdf" style="display:none;" onchange="handleInternalScanFile(event)">
                            <button type="button" onclick="triggerInternalScan()" style="padding:6px 12px; border:none; border-radius:6px; background:#0d9488; color:#fff; font-family:'Cairo',sans-serif; font-size:0.84rem; font-weight:700; cursor:pointer;">
                                <i class="fa-solid fa-scanner"></i> مسح ضوئي للكتاب الداخلي
                            </button>
                            <button type="button" onclick="printDispatchScreenBook()" style="padding:6px 12px; border:none; border-radius:6px; background:#2563eb; color:#fff; font-family:'Cairo',sans-serif; font-size:0.84rem; font-weight:700; cursor:pointer;">
                                <i class="fa-solid fa-print"></i> طباعة الكتاب فقط
                            </button>
                        </div>
                    </div>
                    <div id="dispatchPreviewBox" class="dispatch-preview-frame"></div>
                </div>
            </div>

            <div style="margin-top:10px;">
                <h4 style="margin:0 0 10px 0; color:#0f172a;"><i class="fa-solid fa-clock-rotate-left"></i> سجل الإرسال والاستلام لهذا الكتاب:</h4>
                <table style="width:100%; border-collapse:collapse; font-size:0.88rem;">
                    <thead>
                        <tr style="background:#f0fdf4;">
                            <th style="border:1px solid #cbd5e1; padding:9px;">القسم المستقبل</th>
                            <th style="border:1px solid #cbd5e1; padding:9px;">مَن أرسل الكتاب</th>
                            <th style="border:1px solid #cbd5e1; padding:9px;">تاريخ وساعة الإرسال</th>
                            <th style="border:1px solid #cbd5e1; padding:9px;">حالة الاستلام في القسم</th>
                        </tr>
                    </thead>
                    <tbody id="dispatchBookAuditRows"></tbody>
                </table>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

function openInternalDispatchScreen(existingRecord = null) {
    const draft = collectCurrentBookDraftFromForm(existingRecord);
    if (!draft.waredNumber || draft.subject === "—") {
        alert("يرجى إدخال رقم الوارد وموضوع الكتاب قبل فتح شاشة الإرسال الداخلي.");
        return;
    }
    internalScanAttachmentData = existingRecord?.attachment || "";
    internalScanAttachmentMime = internalScanAttachmentData.includes("application/pdf") ? "application/pdf" : "image/jpeg";
    pendingDispatchBook = { ...draft, attachment: internalScanAttachmentData || draft.attachment };

    ensureInternalDispatchModalExists();

    const selectedFromForm = document.getElementById("internalDepartment")?.value || "";
    const selectEl = document.getElementById("dispatchTargetDeptSelect");
    selectEl.innerHTML = deptAccountsList
        .map(d => `<option value="${escapeAttr(d.deptName)}" ${d.deptName === selectedFromForm ? "selected" : ""}>${escapeHtml(d.deptName)}</option>`)
        .join("");

    document.getElementById("dispatchBookNumText").textContent = pendingDispatchBook.waredNumber;
    document.getElementById("dispatchBookCatText").textContent = pendingDispatchBook.category;
    document.getElementById("dispatchBookDateText").textContent = pendingDispatchBook.waredDate;
    document.getElementById("dispatchBookSenderText").textContent = pendingDispatchBook.senderName;
    document.getElementById("dispatchBookSubjectText").textContent = pendingDispatchBook.subject;

    renderDispatchScreenPreview(pendingDispatchBook.attachment);
    renderBookDispatchHistoryTable(pendingDispatchBook.id, pendingDispatchBook.waredNumber);
    document.getElementById("internalDispatchScreenModal").classList.add("open");
}

function closeInternalDispatchScreen() {
    document.getElementById("internalDispatchScreenModal")?.classList.remove("open");
}

async function triggerInternalScan() {
    try {
        const res = await fetch("http://127.0.0.1:4040/scan", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ format: "jpg", dpi: 200 })
        });
        if (res.ok) {
            const json = await res.json();
            if (json.imageData) {
                const dataUrl = "data:image/jpeg;base64," + json.imageData;
                applyInternalScannedData(dataUrl, "image/jpeg");
                return;
            }
        }
    } catch (_) {}
    document.getElementById("internalScannerInput")?.click();
}

function handleInternalScanFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (e) {
        applyInternalScannedData(e.target.result, file.type);
    };
    reader.readAsDataURL(file);
}

function applyInternalScannedData(dataUrl, mimeType) {
    internalScanAttachmentData = dataUrl;
    internalScanAttachmentMime = mimeType || (dataUrl.includes("application/pdf") ? "application/pdf" : "image/jpeg");
    if (pendingDispatchBook) {
        pendingDispatchBook.attachment = dataUrl;
    }
    renderDispatchScreenPreview(dataUrl);
}

function renderDispatchScreenPreview(src) {
    const box = document.getElementById("dispatchPreviewBox");
    if (!box) return;
    const valid = src && (src.startsWith("data:") || src.startsWith("blob:") || src.startsWith("http"));
    if (!valid) {
        box.innerHTML = `<span style="color:#64748b; font-size:0.9rem;">اضغط على "مسح ضوئي للكتاب الداخلي" لإرفاق صورة أو PDF لهذا الإرسال</span>`;
        return;
    }
    if (src.includes("application/pdf")) {
        box.innerHTML = `<iframe src="${src}" style="width:100%; height:420px; border:none;"></iframe>`;
    } else {
        box.innerHTML = `<img src="${src}" alt="معاينة الكتاب الداخلي" style="max-width:100%; max-height:420px; object-fit:contain;">`;
    }
}

function printDispatchScreenBook() {
    if (!pendingDispatchBook) return;
    printRawScannedBookOnly(pendingDispatchBook.attachment || "", `كتاب وارد داخلي رقم ${pendingDispatchBook.waredNumber || ""}`);
}

function renderBookDispatchHistoryTable(bookId, waredNumber) {
    const tbody = document.getElementById("dispatchBookAuditRows");
    if (!tbody) return;
    const rows = deptArchiveCache.filter(r =>
        (bookId && String(r.wared_id) === String(bookId)) ||
        (waredNumber && String(r.wared_number) === String(waredNumber))
    );
    if (rows.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" style="border:1px solid #cbd5e1; padding:10px; text-align:center; color:#64748b;">لم يُرسل هذا الكتاب لأي قسم بعد.</td></tr>`;
        return;
    }
    tbody.innerHTML = rows.map(r => {
        const receiptHtml = r.is_received
            ? `<span class="receipt-badge-done"><i class="fa-solid fa-circle-check"></i> تم الاستلام (<span class="rtl-dt-input">${escapeHtml(formatDateTimeShortPeriod(r.received_at || ""))}</span>)</span>`
            : `<span class="receipt-badge-pending"><i class="fa-solid fa-hourglass-half"></i> بانتظار الاستلام</span>`;
        return `
            <tr>
                <td style="border:1px solid #cbd5e1; padding:8px; font-weight:700;">${escapeHtml(r.dept_name)}</td>
                <td style="border:1px solid #cbd5e1; padding:8px;">${escapeHtml(r.sent_by)}</td>
                <td style="border:1px solid #cbd5e1; padding:8px;"><span class="rtl-dt-input">${escapeHtml(formatDateTimeShortPeriod(r.sent_at))}</span></td>
                <td style="border:1px solid #cbd5e1; padding:8px;">${receiptHtml}</td>
            </tr>
        `;
    }).join("");
}

async function confirmSendToIsolatedDepartment() {
    if (!pendingDispatchBook) return;
    const deptName = document.getElementById("dispatchTargetDeptSelect")?.value;
    if (!deptName) { alert("يرجى اختيار القسم."); return; }

    const deptAcc = deptAccountsList.find(d => d.deptName === deptName) || { deptCode: deptName, deptName };
    const senderName = activeAccount?.name || activeDeptSession?.deptName || "موظف الوارد";
    const senderUsername = activeAccount?.username || activeDeptSession?.username || "system";

    const archiveEntry = {
        id: "dept_arch_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
        wared_id: pendingDispatchBook.id,
        wared_number: pendingDispatchBook.waredNumber,
        category: pendingDispatchBook.category,
        wared_date: pendingDispatchBook.waredDate,
        sender_name: pendingDispatchBook.senderName,
        subject: pendingDispatchBook.subject,
        dept_code: deptAcc.deptCode,
        dept_name: deptAcc.deptName,
        sent_by: senderName,
        sent_by_username: senderUsername,
        sent_at: getNowDateTimeStamp(),
        is_received: false,
        received_by: "",
        received_at: "",
        attachment: internalScanAttachmentData || pendingDispatchBook.attachment || ""
    };

    deptArchiveCache.unshift(archiveEntry);
    localStorage.setItem(DEPT_ARCHIVE_STORAGE_KEY, JSON.stringify(deptArchiveCache));

    if (sbClient) {
        try {
            await sbClient.from("wared_dept_archive").insert([archiveEntry]);
            await sbClient.from("wared_dept_logs").insert([{
                id: "dlog_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5),
                actor_name: senderName,
                actor_username: senderUsername,
                dept_code: deptAcc.deptCode,
                action: "إرسال داخلي لأرشيف القسم",
                details: `إرسال الكتاب الوارد رقم (${archiveEntry.wared_number}) إلى قسم (${deptAcc.deptName})`,
                created_at: archiveEntry.sent_at
            }]);
        } catch (_) {}
    }

    renderBookDispatchHistoryTable(pendingDispatchBook.id, pendingDispatchBook.waredNumber);
    if (activeDeptSession) {
        await loadIsolatedDepartmentArchive(activeDeptSession);
    }
    alert(`تم إرسال الكتاب وحفظه في أرشيف قسم (${deptAcc.deptName}) المستقل (بانتظار تأكيد الاستلام من القسم).`);
}

// =========================================================
// 8. دخول القسم المستقل وأرشيفه وتأكيد الاستلام والطباعة
// =========================================================
function openDeptLoginModal() {
    document.getElementById("deptGateUsername").value = "";
    document.getElementById("deptGatePassword").value = "";
    document.getElementById("deptLoginModal").classList.add("open");
}

function closeDeptLoginModal() {
    document.getElementById("deptLoginModal").classList.remove("open");
}

async function submitDeptLoginModal() {
    const u = document.getElementById("deptGateUsername").value.trim();
    const p = document.getElementById("deptGatePassword").value;
    if (!u || !p) { alert("أدخل اسم المستخدم وكلمة المرور الخاصة بالقسم."); return; }

    let account = deptAccountsList.find(acc => acc.username === u && acc.password === p) || null;

    if (!account && sbClient) {
        try {
            const { data } = await sbClient
                .from("wared_dept_accounts")
                .select("*")
                .eq("username", u)
                .eq("password", p)
                .maybeSingle();
            if (data) {
                account = {
                    id: data.id,
                    deptCode: data.dept_code,
                    deptName: data.dept_name,
                    username: data.username,
                    password: data.password,
                    perms: {
                        viewOwnArchive: data.can_view_own_archive !== false,
                        print: data.can_print !== false,
                        sendInternal: data.can_send_internal !== false,
                        deleteOwn: Boolean(data.can_delete),
                        lockOtherDepts: data.can_modify_other_depts !== true
                    }
                };
            }
        } catch (_) {}
    }

    if (!account) {
        alert("اسم المستخدم أو كلمة المرور الخاصة بالقسم غير صحيحة.");
        return;
    }

    if (account.perms && account.perms.viewOwnArchive === false) {
        alert("تم إيقاف صلاحية عرض أرشيف هذا القسم من قِبل مدير النظام.");
        return;
    }

    activeDeptSession = account;
    localStorage.setItem(DEPT_SESSION_STORAGE_KEY, JSON.stringify(account));
    closeDeptLoginModal();
    showIsolatedDepartmentWorkspace(account);
    await loadIsolatedDepartmentArchive(account);
}

function showIsolatedDepartmentWorkspace(deptAccount) {
    const panel = document.getElementById("deptIsolatedWorkspace");
    if (panel) panel.style.display = "block";
    const searchInput = document.getElementById("deptIsolatedSearchInput");
    if (searchInput) searchInput.value = "";
    const rows = deptArchiveCache.filter(r => r.dept_code === deptAccount.deptCode);
    renderIsolatedDepartmentTable(rows, deptAccount);
}

function logoutDepartmentWorkspace() {
    activeDeptSession = null;
    localStorage.removeItem(DEPT_SESSION_STORAGE_KEY);
    const panel = document.getElementById("deptIsolatedWorkspace");
    if (panel) panel.style.display = "none";
}

async function loadIsolatedDepartmentArchive(deptAccount) {
    if (!deptAccount || !deptAccount.deptCode) return [];
    if (sbClient) {
        try {
            const { data, error } = await sbClient
                .from("wared_dept_archive")
                .select("*")
                .eq("dept_code", deptAccount.deptCode)
                .order("created_at", { ascending: false });

            if (!error && Array.isArray(data)) {
                const others = deptArchiveCache.filter(r => r.dept_code !== deptAccount.deptCode);
                deptArchiveCache = [...data, ...others];
                localStorage.setItem(DEPT_ARCHIVE_STORAGE_KEY, JSON.stringify(deptArchiveCache));
                renderIsolatedDepartmentTable(data, deptAccount);
                return data;
            }
        } catch (_) {}
    }
    const localRows = deptArchiveCache.filter(r => r.dept_code === deptAccount.deptCode);
    renderIsolatedDepartmentTable(localRows, deptAccount);
    return localRows;
}

function searchIsolatedDepartmentArchive(searchKeyword = "") {
    if (!activeDeptSession) return;
    const q = String(searchKeyword).trim().toLowerCase();
    const ownRows = deptArchiveCache.filter(r => r.dept_code === activeDeptSession.deptCode);
    const filtered = !q
        ? ownRows
        : ownRows.filter(r =>
            [r.wared_number, r.category, r.sender_name, r.subject, r.sent_by, r.sent_at, r.is_received ? "تم الاستلام" : "بانتظار الاستلام"]
                .some(v => String(v || "").toLowerCase().includes(q))
        );
    renderIsolatedDepartmentTable(filtered, activeDeptSession);
}

function renderIsolatedDepartmentTable(rows, deptAccount) {
    const tbody = document.getElementById("deptIsolatedArchiveBody");
    const titleEl = document.getElementById("deptIsolatedTitle");
    const badgeEl = document.getElementById("deptUnreceivedCounterBadge");

    if (titleEl && deptAccount) {
        titleEl.textContent = `أرشيف قسم: ${deptAccount.deptName}`;
    }

    const allOwnRows = deptArchiveCache.filter(r => r.dept_code === deptAccount?.deptCode);
    const unreceivedCount = allOwnRows.filter(r => !r.is_received).length;
    if (badgeEl) {
        if (unreceivedCount > 0) {
            badgeEl.style.display = "inline-block";
            badgeEl.textContent = `كتب جديدة بانتظار تأكيد الاستلام: ${unreceivedCount}`;
        } else {
            badgeEl.style.display = "none";
        }
    }

    if (!tbody) return;

    if (!rows || rows.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="padding:14px; text-align:center; color:#64748b;">لا توجد كتب مؤرشفة لهذا القسم حتى الآن.</td></tr>`;
        return;
    }

    const canPrint = deptAccount?.perms?.print !== false;
    const canDelete = Boolean(deptAccount?.perms?.deleteOwn);

    tbody.innerHTML = rows.map(r => {
        const isReceived = Boolean(r.is_received);
        const receiptCellHtml = isReceived
            ? `<div><span class="receipt-badge-done"><i class="fa-solid fa-circle-check"></i> تم الاستلام</span></div>
               <div style="font-size:0.75rem; color:#475569; margin-top:3px;"><span class="rtl-dt-input">${escapeHtml(formatDateTimeShortPeriod(r.received_at || ""))}</span></div>`
            : `<div><span class="receipt-badge-pending"><i class="fa-solid fa-bell"></i> لم يتم الاستلام بعد</span></div>
               <button type="button" onclick="confirmDeptBookReceipt('${escapeAttr(r.id)}')" style="margin-top:5px; padding:4px 10px; border:none; border-radius:5px; background:#16a34a; color:#fff; font-family:'Cairo',sans-serif; font-size:0.78rem; font-weight:700; cursor:pointer;">
                   <i class="fa-solid fa-check"></i> تأكيد الاستلام
               </button>`;

        return `
            <tr class="${isReceived ? "" : "row-unreceived"}">
                <td><strong>${escapeHtml(r.wared_number)}</strong></td>
                <td>${escapeHtml(r.category || "—")}</td>
                <td>${escapeHtml(r.subject)}</td>
                <td>${escapeHtml(r.sent_by)}</td>
                <td><span class="rtl-dt-input">${escapeHtml(formatDateTimeShortPeriod(r.sent_at))}</span></td>
                <td>${receiptCellHtml}</td>
                <td>
                    <div class="row-actions-group">
                        ${canPrint ? `<button type="button" onclick="printArchivedDeptRecord('${escapeAttr(r.id)}')" style="padding:5px 10px; border:none; border-radius:5px; background:#2563eb; color:#fff; font-family:'Cairo',sans-serif; cursor:pointer;"><i class="fa-solid fa-print"></i> طباعة الكتاب</button>` : `<span style="color:#94a3b8; font-size:0.8rem;">الطباعة معطلة</span>`}
                        ${canDelete ? `<button type="button" onclick="deleteArchivedDeptRecord('${escapeAttr(r.id)}')" style="padding:5px 10px; border:none; border-radius:5px; background:#dc2626; color:#fff; font-family:'Cairo',sans-serif; cursor:pointer;"><i class="fa-solid fa-trash"></i></button>` : ""}
                    </div>
                </td>
            </tr>
        `;
    }).join("");
}

async function confirmDeptBookReceipt(archiveId) {
    if (!activeDeptSession) return;
    const idx = deptArchiveCache.findIndex(r => String(r.id) === String(archiveId) && r.dept_code === activeDeptSession.deptCode);
    if (idx === -1) return;

    const nowStamp = getNowDateTimeStamp();
    const receiverTitle = `${activeDeptSession.deptName} (${activeDeptSession.username})`;

    deptArchiveCache[idx].is_received = true;
    deptArchiveCache[idx].received_by = receiverTitle;
    deptArchiveCache[idx].received_at = nowStamp;
    localStorage.setItem(DEPT_ARCHIVE_STORAGE_KEY, JSON.stringify(deptArchiveCache));

    if (sbClient) {
        try {
            await sbClient
                .from("wared_dept_archive")
                .update({
                    is_received: true,
                    received_by: receiverTitle,
                    received_at: nowStamp
                })
                .eq("id", archiveId)
                .eq("dept_code", activeDeptSession.deptCode);

            await sbClient.from("wared_dept_logs").insert([{
                id: "dlog_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5),
                actor_name: receiverTitle,
                actor_username: activeDeptSession.username,
                dept_code: activeDeptSession.deptCode,
                action: "تأكيد استلام كتاب داخلي",
                details: `تم استلام الكتاب الوارد رقم (${deptArchiveCache[idx].wared_number}) في قسم (${activeDeptSession.deptName})`,
                created_at: nowStamp
            }]);
        } catch (_) {}
    }

    const currentSearch = document.getElementById("deptIsolatedSearchInput")?.value || "";
    searchIsolatedDepartmentArchive(currentSearch);
    if (pendingDispatchBook) {
        renderBookDispatchHistoryTable(pendingDispatchBook.id, pendingDispatchBook.waredNumber);
    }
}

function printArchivedDeptRecord(archiveId) {
    if (!activeDeptSession || activeDeptSession.perms?.print === false) {
        alert("صلاحية الطباعة غير مفعلة لهذا القسم.");
        return;
    }
    const item = deptArchiveCache.find(r => String(r.id) === String(archiveId) && r.dept_code === activeDeptSession.deptCode);
    if (!item) { alert("غير مصرح بالوصول إلى سجلات قسم آخر."); return; }
    printRawScannedBookOnly(item.attachment || "", `كتاب وارد رقم ${item.wared_number || ""}`);
}

async function deleteArchivedDeptRecord(archiveId) {
    if (!activeDeptSession || !activeDeptSession.perms?.deleteOwn) {
        alert("لا يملك هذا القسم صلاحية الحذف.");
        return;
    }
    if (!confirm("هل تريد حذف هذا السجل من أرشيف القسم؟")) return;
    deptArchiveCache = deptArchiveCache.filter(r => !(String(r.id) === String(archiveId) && r.dept_code === activeDeptSession.deptCode));
    localStorage.setItem(DEPT_ARCHIVE_STORAGE_KEY, JSON.stringify(deptArchiveCache));
    if (sbClient) {
        try { await sbClient.from("wared_dept_archive").delete().eq("id", archiveId).eq("dept_code", activeDeptSession.deptCode); } catch (_) {}
    }
    await loadIsolatedDepartmentArchive(activeDeptSession);
}

// =========================================================
// 9. لوحة تحكم مدير النظام (حسابات وصلاحيات الأقسام + الوارد الأساسي + الحركات)
// =========================================================
function saveDeptAccountsState() {
    localStorage.setItem(DEPT_ACCOUNTS_STORAGE_KEY, JSON.stringify(deptAccountsList));
}

async function syncDeptAccountsFromCloud() {
    if (!sbClient) return;
    try {
        const { data, error } = await sbClient.from("wared_dept_accounts").select("*");
        if (!error && Array.isArray(data) && data.length > 0) {
            deptAccountsList = data.map(row => ({
                id: row.id,
                deptCode: row.dept_code,
                deptName: row.dept_name,
                username: row.username,
                password: row.password,
                perms: {
                    viewOwnArchive: row.can_view_own_archive !== false,
                    print: row.can_print !== false,
                    sendInternal: row.can_send_internal !== false,
                    deleteOwn: Boolean(row.can_delete),
                    lockOtherDepts: row.can_modify_other_depts !== true
                }
            }));
            saveDeptAccountsState();
        }
    } catch (_) {}
}

async function upsertDeptAccountToCloud(acc) {
    if (!sbClient || !acc) return;
    try {
        await sbClient.from("wared_dept_accounts").upsert([{
            id: acc.id,
            dept_code: acc.deptCode,
            dept_name: acc.deptName,
            username: acc.username,
            password: acc.password,
            role: "department",
            can_view_own_archive: acc.perms.viewOwnArchive !== false,
            can_print: acc.perms.print !== false,
            can_send_internal: acc.perms.sendInternal !== false,
            can_modify_other_depts: acc.perms.lockOtherDepts === false,
            can_delete: Boolean(acc.perms.deleteOwn),
            updated_at: new Date().toISOString()
        }], { onConflict: "username" });
    } catch (_) {}
}

function renderDeptAccountsAdminBox() {
    const box = document.getElementById("deptAccountsAdminBox");
    if (!box) return;

    box.innerHTML = deptAccountsList.map((d, idx) => {
        const p = d.perms || {};
        return `
            <div class="admin-dept-card">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
                    <strong style="color:#0f172a;"><i class="fa-solid fa-building"></i> ${escapeHtml(d.deptName)}</strong>
                    <button type="button" onclick="saveDeptCredentials(${idx})" style="padding:4px 10px; border:none; border-radius:5px; background:#16a34a; color:#fff; font-family:'Cairo',sans-serif; font-size:0.78rem; font-weight:700; cursor:pointer;">
                        حفظ اليوزر والباسوورد
                    </button>
                </div>
                <div class="admin-dept-creds">
                    <div>
                        <label style="font-size:0.76rem; color:#475569; display:block;">اسم المستخدم (Username)</label>
                        <input type="text" id="dept_user_${idx}" value="${escapeAttr(d.username)}">
                    </div>
                    <div>
                        <label style="font-size:0.76rem; color:#475569; display:block;">كلمة المرور (Password)</label>
                        <input type="text" id="dept_pass_${idx}" value="${escapeAttr(d.password)}">
                    </div>
                </div>
                <div style="display:flex; flex-wrap:wrap; gap:12px; font-size:0.82rem;">
                    <label style="cursor:pointer;"><input type="checkbox" ${p.viewOwnArchive !== false ? "checked" : ""} onchange="updateDeptPerm(${idx}, 'viewOwnArchive', this.checked)"> عرض أرشيف القسم</label>
                    <label style="cursor:pointer;"><input type="checkbox" ${p.print !== false ? "checked" : ""} onchange="updateDeptPerm(${idx}, 'print', this.checked)"> طباعة كتب القسم</label>
                    <label style="cursor:pointer;"><input type="checkbox" ${p.sendInternal !== false ? "checked" : ""} onchange="updateDeptPerm(${idx}, 'sendInternal', this.checked)"> إرسال داخلي</label>
                    <label style="cursor:pointer;"><input type="checkbox" ${p.deleteOwn ? "checked" : ""} onchange="updateDeptPerm(${idx}, 'deleteOwn', this.checked)"> حذف داخل القسم</label>
                    <label style="cursor:pointer;"><input type="checkbox" ${p.lockOtherDepts !== false ? "checked" : ""} onchange="updateDeptPerm(${idx}, 'lockOtherDepts', this.checked)"> منع العبث ببقية الأقسام</label>
                </div>
            </div>
        `;
    }).join("");
}

async function saveDeptCredentials(idx) {
    const d = deptAccountsList[idx];
    if (!d) return;
    const newUser = (document.getElementById(`dept_user_${idx}`)?.value || "").trim();
    const newPass = (document.getElementById(`dept_pass_${idx}`)?.value || "").trim();
    if (!newUser || !newPass) {
        alert("يرجى إدخال اسم المستخدم وكلمة المرور.");
        return;
    }
    d.username = newUser;
    d.password = newPass;
    saveDeptAccountsState();
    await upsertDeptAccountToCloud(d);
    logCloudAction("تحديث بيانات قسم", `تم تحديث يوزر وباسوورد قسم (${d.deptName})`);
    renderCloudAuditLogsBox();
    alert(`تم حفظ بيانات دخول قسم (${d.deptName}).`);
}

async function updateDeptPerm(idx, key, val) {
    const d = deptAccountsList[idx];
    if (!d) return;
    d.perms = d.perms || {};
    d.perms[key] = Boolean(val);
    saveDeptAccountsState();
    await upsertDeptAccountToCloud(d);
    if (activeDeptSession && activeDeptSession.deptCode === d.deptCode) {
        activeDeptSession = { ...d };
        localStorage.setItem(DEPT_SESSION_STORAGE_KEY, JSON.stringify(activeDeptSession));
        renderIsolatedDepartmentTable(deptArchiveCache.filter(r => r.dept_code === d.deptCode), activeDeptSession);
    }
    logCloudAction("تحديث صلاحية قسم", `تعديل (${key}) لقسم (${d.deptName}) إلى (${val ? "مفعل" : "معطل"})`);
    renderCloudAuditLogsBox();
}

function renderMainWaredAccountsAdminBox() {
    const box = document.getElementById("cloudUsersPermissionsBox");
    if (!box) return;

    box.innerHTML = cloudAccounts.map((acc, idx) => {
        const p = acc.perms || {};
        return `
            <div class="admin-dept-card">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
                    <strong style="color:#15803d;"><i class="fa-solid fa-user-gear"></i> ${escapeHtml(acc.name)}</strong>
                    <button type="button" onclick="saveMainAccountCredentials(${idx})" style="padding:4px 10px; border:none; border-radius:5px; background:#16a34a; color:#fff; font-family:'Cairo',sans-serif; font-size:0.78rem; font-weight:700; cursor:pointer;">
                        حفظ اليوزر والباسوورد
                    </button>
                </div>
                <div class="admin-dept-creds">
                    <div>
                        <label style="font-size:0.76rem; color:#475569; display:block;">اسم المستخدم (Username)</label>
                        <input type="text" id="main_user_${idx}" value="${escapeAttr(acc.username)}">
                    </div>
                    <div>
                        <label style="font-size:0.76rem; color:#475569; display:block;">كلمة المرور (Password)</label>
                        <input type="text" id="main_pass_${idx}" value="${escapeAttr(acc.password)}">
                    </div>
                </div>
                <div style="margin-top:6px; display:flex; gap:10px; flex-wrap:wrap; font-size:0.82rem;">
                    <label style="cursor:pointer;"><input type="checkbox" ${p.add ? "checked" : ""} onchange="updateAccPerm(${idx}, 'add', this.checked)"> تسجيل</label>
                    <label style="cursor:pointer;"><input type="checkbox" ${p.edit ? "checked" : ""} onchange="updateAccPerm(${idx}, 'edit', this.checked)"> تحديث</label>
                    <label style="cursor:pointer;"><input type="checkbox" ${p.internal ? "checked" : ""} onchange="updateAccPerm(${idx}, 'internal', this.checked)"> إرسال داخلي</label>
                    <label style="cursor:pointer;"><input type="checkbox" ${p.delete ? "checked" : ""} onchange="updateAccPerm(${idx}, 'delete', this.checked)"> حذف</label>
                    <label style="cursor:pointer;"><input type="checkbox" ${p.allLocations ? "checked" : ""} onchange="updateAccPerm(${idx}, 'allLocations', this.checked)"> عرض الكل</label>
                </div>
            </div>
        `;
    }).join("");
}

function saveMainAccountCredentials(idx) {
    const acc = cloudAccounts[idx];
    if (!acc) return;

    const newUser = (document.getElementById(`main_user_${idx}`)?.value || "").trim();
    const newPass = (document.getElementById(`main_pass_${idx}`)?.value || "").trim();

    if (!newUser || !newPass) {
        alert("يرجى إدخال اسم المستخدم وكلمة المرور.");
        return;
    }

    const duplicateUser = cloudAccounts.some((other, i) => i !== idx && other.username === newUser);
    if (duplicateUser) {
        alert("اسم المستخدم مستخدم مسبقاً في حساب آخر.");
        return;
    }

    const oldUsername = acc.username;
    acc.username = newUser;
    acc.password = newPass;
    localStorage.setItem("cloud_accounts_wared_v16", JSON.stringify(cloudAccounts));

    if (activeAccount && activeAccount.username === oldUsername) {
        activeAccount = { ...acc };
        localStorage.setItem("active_account_wared_v16", JSON.stringify(activeAccount));
        applySessionState();
    }

    logCloudAction("تحديث حساب وارد", `تم تحديث اسم المستخدم وكلمة المرور للحساب (${acc.name})`);
    renderMainWaredAccountsAdminBox();
    renderCloudAuditLogsBox();
    alert(`تم حفظ بيانات الدخول للحساب (${acc.name}) بنجاح.`);
}

function renderCloudAuditLogsBox() {
    const logsBox = document.getElementById("cloudAuditLogsBox");
    if (!logsBox) return;
    logsBox.innerHTML = cloudLogsList.length
        ? cloudLogsList.map(l => `<div style="padding:4px 0; border-bottom:1px solid #e2e8f0;">[${escapeHtml(l.time)}] <strong>${escapeHtml(l.user)}</strong>: ${escapeHtml(l.action)} — ${escapeHtml(l.details)}</div>`).join("")
        : "لا توجد حركات مسجلة بعد.";
}

function logCloudAction(action, details) {
    if (!activeAccount) return;
    cloudLogsList.unshift({
        time: new Date().toLocaleString("ar-JO"),
        user: activeAccount.name,
        action,
        details
    });
    localStorage.setItem("cloud_wared_logs_v16", JSON.stringify(cloudLogsList));
}

function openCloudAdminModal() {
    if (!activeAccount || activeAccount.role !== "admin") return;
    renderDeptAccountsAdminBox();
    renderMainWaredAccountsAdminBox();
    renderCloudAuditLogsBox();
    document.getElementById("cloudAdminModal").classList.add("open");
}

function updateAccPerm(idx, key, val) {
    cloudAccounts[idx].perms[key] = val;
    localStorage.setItem("cloud_accounts_wared_v16", JSON.stringify(cloudAccounts));
    if (activeAccount && activeAccount.username === cloudAccounts[idx].username) {
        activeAccount = cloudAccounts[idx];
        localStorage.setItem("active_account_wared_v16", JSON.stringify(activeAccount));
        applySessionState();
    }
    renderCloudTable();
}

function closeCloudAdminModal() {
    document.getElementById("cloudAdminModal").classList.remove("open");
}

function escapeHtml(str) {
    return String(str ?? "")
        .replace(/&/g, "&")
        .replace(/</g, "<")
        .replace(/>/g, ">")
        .replace(/"/g, "")
        .replace(/'/g, "'");
}

function escapeAttr(str) {
    return String(str ?? "").replace(/'/g, "\\'");
}

// =========================================================
// تفعيل زر إلغاء نافذة تبديل الحساب (إضافة ختامية آمنة)
// =========================================================
(function () {
    function hideLoginModal() {
        const modal = document.getElementById("loginGateModal");
        if (modal) {
            modal.classList.remove("open", "show");
            modal.style.display = "none";
        }

        const userEl = document.getElementById("gateUsername");
        const passEl = document.getElementById("gatePassword");
        if (userEl) userEl.value = "";
        if (passEl) passEl.value = "";

        const hasSavedAccount = Boolean(
            (typeof activeAccount !== "undefined" && activeAccount) ||
            localStorage.getItem("active_account_wared_v16")
        );
        if (hasSavedAccount) {
            document.body.classList.remove("auth-locked");
        }
    }

    function bindLoginCancelEvents() {
        const cancelBtn = document.querySelector("#loginGateModal .login-cancel-btn");
        if (cancelBtn && !cancelBtn.dataset.cancelBound) {
            cancelBtn.dataset.cancelBound = "1";
            cancelBtn.addEventListener("click", (e) => {
                e.preventDefault();
                hideLoginModal();
            });
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", bindLoginCancelEvents);
    } else {
        bindLoginCancelEvents();
    }

    document.addEventListener("keydown", (e) => {
        const modal = document.getElementById("loginGateModal");
        if (e.key === "Escape" && modal && (modal.classList.contains("open") || modal.classList.contains("show") || modal.style.display === "flex")) {
            hideLoginModal();
        }
    });

    document.addEventListener("click", (e) => {
        const modal = document.getElementById("loginGateModal");
        if (modal && e.target === modal) {
            hideLoginModal();
        }
    });

    window.closeLoginBox = hideLoginModal;
})();