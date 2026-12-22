   const ACCOUNTS_STORAGE_KEY = "https://tyujfqgapqrqrnzxowhm.supabase.co";
        const ACTIVE_SADER_ACCOUNT_KEY = "sb_publishable_nU1Q_EU9KCvkf3dFR-0pKA_wDvWao9B";
        const DASHBOARD_URL = "dashboard.html";

        const DEFAULT_MUNICIPAL_ACCOUNTS = [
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
                name: "مستخدم منطقة أبو سيدو",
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

        function getStoredAccounts() {
            try {
                const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
                if (!raw) {
                    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(DEFAULT_MUNICIPAL_ACCOUNTS));
                    return DEFAULT_MUNICIPAL_ACCOUNTS.slice();
                }
                const parsed = JSON.parse(raw);
                return Array.isArray(parsed) && parsed.length ? parsed : DEFAULT_MUNICIPAL_ACCOUNTS.slice();
            } catch (_) {
                return DEFAULT_MUNICIPAL_ACCOUNTS.slice();
            }
        }

        function populateAccountDropdown() {
            const sel = document.getElementById("targetAccountSelect");
            if (!sel) return;
            const accounts = getStoredAccounts();
            sel.innerHTML = accounts.map(acc =>
                `<option value="${escapeAttr(acc.username)}">${escapeHtml(acc.name)} (${escapeHtml(acc.username)})</option>`
            ).join("");
        }

        function toggleChangePasswordBox() {
            const panel = document.getElementById("changePassPanel");
            if (!panel) return;
            panel.classList.toggle("open");
            populateAccountDropdown();
        }

        function updateAccountPasswordFromLogin() {
            const username = document.getElementById("targetAccountSelect").value;
            const currentPass = document.getElementById("currentPassVerify").value.trim();
            const newPass = document.getElementById("newPassInput").value.trim();

            if (!currentPass || !newPass) {
                alert("يرجى إدخال كلمة السر الحالية وكلمة السر الجديدة.");
                return;
            }

            const accounts = getStoredAccounts();
            const idx = accounts.findIndex(a => a.username === username);
            if (idx < 0) {
                alert("الحساب غير موجود.");
                return;
            }

            if (accounts[idx].password !== currentPass) {
                alert("كلمة السر الحالية غير صحيحة.");
                return;
            }

            accounts[idx].password = newPass;
            localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));

            // إذا كان حقل اسم المستخدم في نافذة الدخول يطابق هذا الحساب نحدّث كلمة السر بسهولة
            const loginUserInput = document.getElementById("username");
            if (loginUserInput && loginUserInput.value.trim() === username) {
                document.getElementById("password").value = newPass;
            }

            document.getElementById("currentPassVerify").value = "";
            document.getElementById("newPassInput").value = "";
            alert(`تم تحديث كلمة السر لحساب (${accounts[idx].name}) بنجاح.`);
        }

        function handleLogin(event) {
            event.preventDefault();
            const u = document.getElementById("username").value.trim();
            const p = document.getElementById("password").value.trim();
            const errBox = document.getElementById("loginErrorMsg");

            const accounts = getStoredAccounts();
            const matched = accounts.find(acc => acc.username === u && acc.password === p);

            if (!matched) {
                if (errBox) {
                    errBox.textContent = "اسم المستخدم أو كلمة السر غير صحيحة.";
                    errBox.classList.add("visible");
                }
                return;
            }

            if (errBox) {
                errBox.classList.remove("visible");
            }

            // حفظ الجلسة لربطها مباشرة بالصادر وبقية صفحات النظام والانتقال للقائمة الرئيسية
            localStorage.setItem(ACTIVE_SADER_ACCOUNT_KEY, JSON.stringify(matched));
            localStorage.setItem("current_municipal_user", JSON.stringify(matched));
            window.location.href = DASHBOARD_URL;
        }

        function escapeHtml(str) {
            return String(str)
                .replace(/&/g, "&")
                .replace(/</g, "<")
                .replace(/>/g, ">")
                .replace(/"/g, "");
        }

        function escapeAttr(str) {
            return String(str).replace(/"/g, "");
        }

        window.addEventListener("DOMContentLoaded", () => {
            populateAccountDropdown();
        });