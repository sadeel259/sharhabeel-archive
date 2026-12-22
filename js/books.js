// =========================================================
// 1. إعداد قاعدة البيانات السحابية (Supabase) والتخزين المحلي
// =========================================================
const SUPABASE_URL = "https://tyujfqgapqrqrnzxowhm.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_nU1Q_EU9KCvkf3dFR-0pKA_wDvWao9B";

let sbClient = null;
try {
    if (window.supabase && SUPABASE_URL && !SUPABASE_URL.includes("YOUR_PROJECT_ID")) {
        sbClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    }
} catch (_) {
    sbClient = null;
}

const SADER_STORAGE_KEY = "cloud_sader_list_v4";
const WARED_STORAGE_KEY = "cloud_wared_list_v16";

let masterBooks = [];
let currentFilterMode = "all"; // 'all' | 'sader' | 'wared'
let inspectedUid = null;

// يحوّل رموز الصباح والمساء إلى AM / PM
function normalizeAmPmSymbols(timeText) {
    if (!timeText) return "";
    return String(timeText)
        .trim()
        .replace(/(?:\s|^)(?:صباحاً|صباحا|ص)(?=$|\s)/gi, (_, offset) => (offset === 0 ? "AM" : " AM"))
        .replace(/(?:\s|^)(?:مساءً|مساء|م)(?=$|\s)/gi, (_, offset) => (offset === 0 ? "PM" : " PM"))
        .replace(/\s+(AM|PM)\b/gi, " $1")
        .trim();
}

// يفصل التاريخ عن الوقت ويعيدهما دائماً بترتيب: التاريخ أولاً ثم الوقت مع رموز AM / PM
function splitDateAndTime(val) {
    if (!val) return { datePart: "-", timePart: "" };
    const raw = String(val).trim();

    const timeBeforeDate = raw.match(
        /^(\d{1,2}:\d{2}(?::\d{2})?(?:\s*(?:ص|م|AM|PM|صباحاً|صباحا|مساءً|مساء))?)\s+(\d{1,4}[-/]\d{1,2}[-/]\d{1,4})$/i
    );
    if (timeBeforeDate) {
        return {
            datePart: timeBeforeDate[2].trim(),
            timePart: normalizeAmPmSymbols(timeBeforeDate[1])
        };
    }

    const dateBeforeTime = raw.match(/^(\d{1,4}[-/]\d{1,2}[-/]\d{1,4})[T\s]+(.+)$/);
    if (dateBeforeTime) {
        return {
            datePart: dateBeforeTime[1].trim(),
            timePart: normalizeAmPmSymbols(dateBeforeTime[2])
        };
    }

    return { datePart: normalizeAmPmSymbols(raw), timePart: "" };
}

function formatDateBeforeTimeText(val) {
    const { datePart, timePart } = splitDateAndTime(val);
    return timePart ? `${datePart} ${timePart}` : datePart;
}

function renderDateBeforeTimeHtml(val) {
    const { datePart, timePart } = splitDateAndTime(val);
    const dateHtml = `<span class="dt-date-part">${escapeHtml(datePart)}</span>`;
    const timeHtml = timePart ? `<span class="dt-time-part">${escapeHtml(timePart)}</span>` : "";
    return `<td class="date-before-time-cell">${dateHtml}${timeHtml}</td>`;
}

// =========================================================
// 2. توحيد وجلب البيانات من التخزين المحلي والسحابة
// =========================================================
function normalizeRecord(raw, kind, index = 0) {
    if (!raw || typeof raw !== "object") return null;
    const isWared =
        kind === "wared" ||
        raw.type === "وارد" ||
        Boolean(raw.waredNumber) ||
        Boolean(raw.senderName);

    const typeAr = isWared ? "وارد" : "صادر";
    const kindCode = isWared ? "wared" : "sader";
    const recordId = raw.id !== undefined && raw.id !== null ? String(raw.id) : "";
    const number = String(raw.waredNumber || raw.saderNumber || raw.number || "").trim();
    const rawDate = String(raw.waredDate || raw.saderDate || raw.date || "").trim();
    const date = formatDateBeforeTimeText(rawDate);
    const party = String(raw.senderName || raw.receiverName || raw.party || "").trim();
    const subject = String(raw.subject || "").trim();
    const attachment = raw.attachment || raw.fileData || raw.blobUrl || "";

    if (!number && !subject && !party) return null;

    return {
        uid: `${kindCode}__${recordId || "noid"}__${number}__${date}__${index}`,
        recordId,
        kind: kindCode,
        type: typeAr,
        number,
        date,
        party,
        subject,
        attachment,
        raw
    };
}

function loadLocalRecords() {
    const list = [];

    try {
        const saderRaw = localStorage.getItem(SADER_STORAGE_KEY);
        const saderArr = saderRaw ? JSON.parse(saderRaw) : [];
        if (Array.isArray(saderArr)) {
            saderArr.forEach((r, idx) => {
                const norm = normalizeRecord(r, "sader", idx);
                if (norm) list.push(norm);
            });
        }
    } catch (_) {}

    try {
        const waredRaw = localStorage.getItem(WARED_STORAGE_KEY);
        const waredArr = waredRaw ? JSON.parse(waredRaw) : [];
        if (Array.isArray(waredArr)) {
            waredArr.forEach((r, idx) => {
                const norm = normalizeRecord(r, "wared", idx);
                if (norm) list.push(norm);
            });
        }
    } catch (_) {}

    return list;
}

async function loadCloudRecords() {
    const cloudList = [];
    if (!sbClient) return cloudList;

    try {
        const { data: sData, error: sErr } = await sbClient
            .from("sader_books")
            .select("*")
            .order("id", { ascending: false });
        if (!sErr && Array.isArray(sData)) {
            sData.forEach((r, idx) => {
                const norm = normalizeRecord(r, "sader", idx);
                if (norm) cloudList.push(norm);
            });
        }
    } catch (_) {}

    try {
        const { data: wData, error: wErr } = await sbClient
            .from("wared_books")
            .select("*")
            .order("id", { ascending: false });
        if (!wErr && Array.isArray(wData)) {
            wData.forEach((r, idx) => {
                const norm = normalizeRecord(r, "wared", idx);
                if (norm) cloudList.push(norm);
            });
        }
    } catch (_) {}

    return cloudList;
}

async function refreshMasterDatabase() {
    const merged = new Map();

    const cloudItems = await loadCloudRecords();
    const localItems = loadLocalRecords();

    cloudItems.forEach((rec) => merged.set(rec.uid, rec));
    localItems.forEach((rec) => {
        const duplicateKey = Array.from(merged.values()).some(
            (existing) =>
                existing.kind === rec.kind &&
                existing.recordId &&
                rec.recordId &&
                existing.recordId === rec.recordId
        );
        if (!duplicateKey) {
            merged.set(rec.uid, rec);
        }
    });

    masterBooks = Array.from(merged.values());
    filterBooks();
}

// =========================================================
// 3. الفلترة والبحث والعرض في الجدول
// =========================================================
function setFilter(mode, btnEl) {
    currentFilterMode = mode;
    document.querySelectorAll(".filter-btn:not(.backup-btn)").forEach((b) => {
        b.classList.remove("active");
    });
    if (btnEl) btnEl.classList.add("active");
    filterBooks();
}

function renderTypeBadge(typeAr) {
    if (typeAr === "وارد") {
        return `<span class="type-pill-wared">وارد</span>`;
    }
    return `<span class="type-pill-sader">صادر</span>`;
}

function highlightSelectedRow() {
    const rows = document.querySelectorAll("#globalTableBody tr[data-uid]");
    rows.forEach((row) => {
        const rowUid = decodeURIComponent(row.getAttribute("data-uid") || "");
        if (inspectedUid && rowUid === inspectedUid) {
            row.classList.add("selected-row");
        } else {
            row.classList.remove("selected-row");
        }
    });
}

function filterBooks() {
    const inputEl = document.getElementById("globalSearchInput");
    const tbody = document.getElementById("globalTableBody");
    if (!tbody) return;

    const query = (inputEl ? inputEl.value : "").trim().toLowerCase();

    const filtered = masterBooks.filter((item) => {
        if (currentFilterMode !== "all" && item.kind !== currentFilterMode) {
            return false;
        }
        if (!query) return true;
        return (
            item.number.toLowerCase().includes(query) ||
            item.subject.toLowerCase().includes(query) ||
            item.party.toLowerCase().includes(query) ||
            item.type.toLowerCase().includes(query) ||
            item.date.toLowerCase().includes(query)
        );
    });

    if (!filtered.length) {
        tbody.innerHTML = `<tr><td colspan="6" class="empty-result-cell">لا توجد كتب مطابقة</td></tr>`;
        return;
    }

    tbody.innerHTML = filtered
        .map((item) => {
            const safeUid = encodeURIComponent(item.uid);
            const isSelected = inspectedUid === item.uid ? " selected-row" : "";
            return `
                <tr data-uid="${safeUid}" onclick="inspectRecord('${safeUid}')" class="table-row-clickable${isSelected}">
                    <td>${renderTypeBadge(item.type)}</td>
                    <td>${escapeHtml(item.number || "-")}</td>
                    ${renderDateBeforeTimeHtml(item.date)}
                    <td>${escapeHtml(item.subject || "-")}</td>
                    <td>${escapeHtml(item.party || "-")}</td>
                    <td class="action-cell-center" onclick="event.stopPropagation();">
                        <button type="button" class="btn-icon-delete-red" onclick="deleteRecord('${safeUid}')" title="حذف الكتاب" aria-label="حذف الكتاب">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        })
        .join("");

    if (query) {
        const exactNum = filtered.find((item) => item.number.toLowerCase() === query);
        if (exactNum) {
            inspectRecord(encodeURIComponent(exactNum.uid));
        }
    }
}

// =========================================================
// 4. معاينة وحذف السجلات
// =========================================================
function inspectRecord(encodedUid) {
    const uid = decodeURIComponent(encodedUid);
    const book = masterBooks.find((b) => b.uid === uid);
    if (!book) return;

    inspectedUid = book.uid;
    highlightSelectedRow();

    const emptyDetails = document.getElementById("emptyDetails");
    const detailsBody = document.getElementById("detailsBody");
    if (emptyDetails) emptyDetails.style.display = "none";
    if (detailsBody) detailsBody.style.display = "flex";

    const setText = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
    };

    setText("dtType", book.type || "-");
    setText("dtNumber", book.number || "-");
    setText("dtDate", formatDateBeforeTimeText(book.date));
    setText("dtParty", book.party || "-");
    setText("dtSubject", book.subject || "-");

    const noBlob = document.getElementById("dtNoBlobText");
    const imgViewer = document.getElementById("dtImgViewer");
    const pdfViewer = document.getElementById("dtPdfViewer");

    if (imgViewer) imgViewer.style.display = "none";
    if (pdfViewer) pdfViewer.style.display = "none";
    if (noBlob) noBlob.style.display = "none";

    const att = book.attachment || "";
    if (!att) {
        if (noBlob) noBlob.style.display = "inline";
        return;
    }

    if (att.includes("application/pdf") || att.toLowerCase().endsWith(".pdf")) {
        if (pdfViewer) {
            pdfViewer.style.display = "block";
            pdfViewer.src = att;
        }
    } else {
        if (imgViewer) {
            imgViewer.style.display = "block";
            imgViewer.src = att;
        }
    }
}

async function deleteRecord(encodedUid) {
    const uid = decodeURIComponent(encodedUid);
    const target = masterBooks.find((b) => b.uid === uid);
    if (!target) return;

    const confirmMsg = `هل أنتِ متأكدة من حذف الكتاب (${target.type}) رقم (${target.number || "-"}) بعنوان "${target.subject || "-"}"؟`;
    if (!confirm(confirmMsg)) return;

    if (sbClient && target.recordId) {
        const tableName = target.kind === "wared" ? "wared_books" : "sader_books";
        try {
            await sbClient.from(tableName).delete().eq("id", target.recordId);
        } catch (_) {}
    }

    const storageKey = target.kind === "wared" ? WARED_STORAGE_KEY : SADER_STORAGE_KEY;
    try {
        const currentRaw = localStorage.getItem(storageKey);
        const currentArr = currentRaw ? JSON.parse(currentRaw) : [];
        if (Array.isArray(currentArr)) {
            const updatedArr = currentArr.filter((row, idx) => {
                const norm = normalizeRecord(row, target.kind, idx);
                if (!norm) return true;
                if (target.recordId && norm.recordId) {
                    return norm.recordId !== target.recordId;
                }
                return norm.uid !== target.uid;
            });
            localStorage.setItem(storageKey, JSON.stringify(updatedArr));
        }
    } catch (_) {}

    if (inspectedUid === target.uid) {
        inspectedUid = null;
        const detailsBody = document.getElementById("detailsBody");
        const emptyDetails = document.getElementById("emptyDetails");
        if (detailsBody) detailsBody.style.display = "none";
        if (emptyDetails) emptyDetails.style.display = "flex";
    }

    await refreshMasterDatabase();
}

// =========================================================
// 5. النسخ الاحتياطي والاستعادة
// =========================================================
async function exportBackup() {
    await refreshMasterDatabase();

    const saderItems = masterBooks.filter((b) => b.kind === "sader").map((b) => b.raw);
    const waredItems = masterBooks.filter((b) => b.kind === "wared").map((b) => b.raw);

    const payload = {
        exportedAt: new Date().toISOString(),
        municipality: "بلدية شرحبيل بن حسنة",
        source: sbClient ? "supabase_and_local" : "local_storage",
        sader: saderItems,
        wared: waredItems
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const stamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `backup_sharhabeel_books_${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function triggerRestore() {
    const fileInput = document.getElementById("restoreFile");
    if (fileInput) {
        fileInput.value = "";
        fileInput.click();
    }
}

function importBackup(event) {
    const file = event && event.target && event.target.files ? event.target.files[0] : null;
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async function (e) {
        try {
            const parsed = JSON.parse(e.target.result);
            const restoredSader = Array.isArray(parsed.sader)
                ? parsed.sader
                : (Array.isArray(parsed.sader_books) ? parsed.sader_books : []);
            const restoredWared = Array.isArray(parsed.wared)
                ? parsed.wared
                : (Array.isArray(parsed.wared_books) ? parsed.wared_books : []);

            if (restoredSader.length) {
                localStorage.setItem(SADER_STORAGE_KEY, JSON.stringify(restoredSader));
            }
            if (restoredWared.length) {
                localStorage.setItem(WARED_STORAGE_KEY, JSON.stringify(restoredWared));
            }

            if (sbClient) {
                for (const row of restoredSader) {
                    if (row && row.id) {
                        try { await sbClient.from("sader_books").upsert(row); } catch (_) {}
                    }
                }
                for (const row of restoredWared) {
                    if (row && row.id) {
                        try { await sbClient.from("wared_books").upsert(row); } catch (_) {}
                    }
                }
            }

            await refreshMasterDatabase();
            alert("تمت استعادة النسخة الاحتياطية وتحديث قاعدة البيانات بنجاح.");
        } catch (_) {
            alert("ملف النسخة الاحتياطية غير صالح أو تالف.");
        }
    };
    reader.readAsText(file);
}

function escapeHtml(text) {
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

window.addEventListener("DOMContentLoaded", () => {
    refreshMasterDatabase();
});