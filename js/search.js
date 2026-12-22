// =========================================================
// إعداد قاعدة البيانات السحابية (Supabase)
// استبدلي الرابط والمفتاح بقيم مشروعك السحابي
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

let cloudBooks = [];
let selectedBookUid = null;

// يحوّل الوقت إلى الصيغة النظيفة (ساعة:دقيقة AM/PM) بدون ص أو م
function normalizeTimeAmPm(timeStr) {
    if (!timeStr) return "";
    let raw = String(timeStr).trim();

    raw = raw
        .replace(/صباحاً|صباحا|مساءً|مساء/gi, "")
        .replace(/(?:^|\s)[صم](?=\s|$|AM|PM)/gi, " ")
        .replace(/\s+/g, " ")
        .trim();

    const matchTime = raw.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)?$/i);
    if (matchTime) {
        const hour = parseInt(matchTime[1], 10);
        const minute = matchTime[2];
        const explicitPeriod = (matchTime[3] || "").toUpperCase();

        const period = explicitPeriod || (hour >= 12 ? "PM" : "AM");
        const displayHour = hour % 12 === 0 ? 12 : hour % 12;
        return `${displayHour}:${minute} ${period}`;
    }

    return raw
        .replace(/\b(AM|PM)\b/gi, (_, p) => p.toUpperCase())
        .trim();
}

// يفصل التاريخ عن الوقت ويعيدهما دائماً: التاريخ أولاً ثم الوقت (AM / PM)
function splitDateAndTime(val) {
    if (!val) return { datePart: "-", timePart: "" };
    const raw = String(val).trim();

    const timeBeforeDate = raw.match(
        /^(\d{1,2}:\d{2}(?::\d{2})?(?:\s*(?:ص|م|AM|PM|صباحاً|صباحا|مساءً|مساء))?)\s+(\d{1,4}[-/]\d{1,2}[-/]\d{1,4})$/i
    );
    if (timeBeforeDate) {
        return {
            datePart: timeBeforeDate[2].trim(),
            timePart: normalizeTimeAmPm(timeBeforeDate[1])
        };
    }

    const dateBeforeTime = raw.match(/^(\d{1,4}[-/]\d{1,2}[-/]\d{1,4})[T\s]+(.+)$/);
    if (dateBeforeTime) {
        return {
            datePart: dateBeforeTime[1].trim(),
            timePart: normalizeTimeAmPm(dateBeforeTime[2])
        };
    }

    return { datePart: normalizeTimeAmPm(raw), timePart: "" };
}

function formatDateWithTime(val) {
    const { datePart, timePart } = splitDateAndTime(val);
    return timePart ? `${datePart} ${timePart}` : datePart;
}

function renderDateCellHtml(val) {
    const { datePart, timePart } = splitDateAndTime(val);
    const dateSpan = `<span class="dt-date-part">${escapeHtml(datePart)}</span>`;
    const timeSpan = timePart ? `<span class="dt-time-part">${escapeHtml(timePart)}</span>` : "";
    return `<td class="date-cell date-before-time-cell">${dateSpan}${timeSpan}</td>`;
}

function renderTypeBadgeHtml(typeText) {
    const cleanType = String(typeText || "").trim();
    const isWared = cleanType === "وارد" || cleanType.toLowerCase() === "wared";
    const pillClass = isWared ? "type-pill-wared" : "type-pill-sader";
    const label = isWared ? "وارد" : "صادر";
    return `<td class="type-cell"><span class="${pillClass}">${escapeHtml(label)}</span></td>`;
}

function normalizeBook(row, defaultType) {
    if (!row || typeof row !== "object") return null;
    const type = row.type || defaultType || (row.waredNumber || row.senderName ? "وارد" : "صادر");
    const number = String(row.waredNumber || row.saderNumber || row.number || "").trim();
    const rawDate = String(row.waredDate || row.saderDate || row.date || "").trim();
    const date = formatDateWithTime(rawDate);
    const party = String(row.senderName || row.receiverName || row.party || "").trim();
    const subject = String(row.subject || "").trim();
    const attachment = row.attachment || row.fileData || row.blobUrl || "";

    if (!number && !subject && !party) return null;

    return {
        uid: `${type}__${row.id || number}__${date}__${subject}`,
        type,
        number,
        date,
        party,
        subject,
        attachment
    };
}

function readFallbackLocalBooks() {
    const list = [];
    const sources = [
        { key: "cloud_wared_list_v16", type: "وارد" },
        { key: "cloud_sader_list_v4", type: "صادر" }
    ];
    sources.forEach(({ key, type }) => {
        try {
            const raw = localStorage.getItem(key);
            if (!raw) return;
            const arr = JSON.parse(raw);
            if (Array.isArray(arr)) {
                arr.forEach((item) => {
                    const norm = normalizeBook(item, type);
                    if (norm) list.push(norm);
                });
            }
        } catch (_) {}
    });
    return list;
}

async function loadCloudBooks() {
    const merged = new Map();

    const addUnique = (rec) => {
        if (!rec) return;
        const k = `${rec.type}__${rec.number}__${rec.date}__${rec.subject}`;
        if (!merged.has(k)) {
            merged.set(k, rec);
        } else if (!merged.get(k).attachment && rec.attachment) {
            merged.get(k).attachment = rec.attachment;
        }
    };

    if (sbClient) {
        try {
            const { data: waredRows, error: wErr } = await sbClient
                .from("wared_books")
                .select("*")
                .order("id", { ascending: false });
            if (!wErr && Array.isArray(waredRows)) {
                waredRows.forEach((r) => addUnique(normalizeBook(r, "وارد")));
            }
        } catch (_) {}

        try {
            const { data: saderRows, error: sErr } = await sbClient
                .from("sader_books")
                .select("*")
                .order("id", { ascending: false });
            if (!sErr && Array.isArray(saderRows)) {
                saderRows.forEach((r) => addUnique(normalizeBook(r, "صادر")));
            }
        } catch (_) {}
    }

    readFallbackLocalBooks().forEach(addUnique);

    cloudBooks = Array.from(merged.values());
    filterBooks();
}

function updateSelectedRowHighlight() {
    const rows = document.querySelectorAll("#globalTableBody tr[data-uid]");
    rows.forEach((tr) => {
        const uid = decodeURIComponent(tr.getAttribute("data-uid") || "");
        tr.classList.toggle("selected-row", Boolean(selectedBookUid && uid === selectedBookUid));
    });
}

function filterBooks() {
    const inputEl = document.getElementById("globalSearchInput");
    const tbody = document.getElementById("globalTableBody");
    if (!tbody) return;

    const query = (inputEl ? inputEl.value : "").trim().toLowerCase();

    const matches = cloudBooks.filter((item) => {
        if (!query) return true;
        return (
            item.number.toLowerCase().includes(query) ||
            item.subject.toLowerCase().includes(query) ||
            item.party.toLowerCase().includes(query) ||
            item.type.toLowerCase().includes(query) ||
            item.date.toLowerCase().includes(query)
        );
    });

    if (!matches.length) {
        tbody.innerHTML = `<tr><td colspan="5" class="empty-row-cell">لا توجد كتب مطابقة</td></tr>`;
        return;
    }

    tbody.innerHTML = matches.map((item) => {
        const safeUid = encodeURIComponent(item.uid);
        const selectedClass = selectedBookUid === item.uid ? " selected-row" : "";
        return `
            <tr data-uid="${safeUid}" onclick="viewBookDetails('${safeUid}')" class="book-row${selectedClass}">
                ${renderTypeBadgeHtml(item.type)}
                <td>${escapeHtml(item.number || "-")}</td>
                ${renderDateCellHtml(item.date)}
                <td>${escapeHtml(item.subject || "-")}</td>
                <td>${escapeHtml(item.party || "-")}</td>
            </tr>
        `;
    }).join("");

    if (query) {
        const exact = matches.find((item) => item.number.toLowerCase() === query);
        if (exact) {
            viewBookDetails(encodeURIComponent(exact.uid));
        }
    }
}

function viewBookDetails(encodedUid) {
    const uid = decodeURIComponent(encodedUid);
    const book = cloudBooks.find((item) => item.uid === uid);
    if (!book) return;

    selectedBookUid = book.uid;
    updateSelectedRowHighlight();

    const emptyDetails = document.getElementById("emptyDetails");
    const detailsBody = document.getElementById("detailsBody");
    if (emptyDetails) emptyDetails.style.display = "none";
    if (detailsBody) detailsBody.style.display = "flex";

    document.getElementById("dtType").textContent = book.type || "-";
    document.getElementById("dtNumber").textContent = book.number || "-";
    document.getElementById("dtDate").textContent = formatDateWithTime(book.date);
    document.getElementById("dtParty").textContent = book.party || "-";
    document.getElementById("dtSubject").textContent = book.subject || "-";

    const noBlob = document.getElementById("dtNoBlobText");
    const imgViewer = document.getElementById("dtImgViewer");
    const pdfViewer = document.getElementById("dtPdfViewer");

    imgViewer.style.display = "none";
    pdfViewer.style.display = "none";
    noBlob.style.display = "none";

    const att = book.attachment || "";
    if (!att) {
        noBlob.style.display = "inline";
        return;
    }

    if (att.includes("application/pdf") || att.toLowerCase().endsWith(".pdf")) {
        pdfViewer.style.display = "block";
        pdfViewer.src = att;
    } else {
        imgViewer.style.display = "block";
        imgViewer.src = att;
    }
}

function escapeHtml(text) {
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

window.addEventListener("DOMContentLoaded", () => {
    loadCloudBooks();
});