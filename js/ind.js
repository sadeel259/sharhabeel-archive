/**
 * تسجيل الدخول السحابي الموحد - بلدية شرحبيل بن حسنة
 * يحفظه في المسار: js/index.js
 */

const DASHBOARD_URL = "dashboard.html";
const ACTIVE_ACCOUNT_STORAGE_KEY = "active_account_sader_v4";
const CURRENT_USER_STORAGE_KEY = "current_municipal_user";

// خريطة تحويل أسماء المستخدمين المختصرة إلى بريد Supabase Auth (عدّلي النطاق إذا أنشأتِ الحسابات ببريد مختلف)
const USERNAME_TO_EMAIL_MAP = {
    admin_abusedo: "admin_abusedo@municipality.local",
    user_abusedo: "user_abusedo@municipality.local",
    user_rayyan: "user_rayyan@municipality.local",
    user_kreimah: "user_kreimah@municipality.local"
};

function getSupabaseClient() {
    return window.supabaseClient || window.sb || null;
}

function resolveLoginEmail(usernameOrEmail) {
    const clean = String(usernameOrEmail || "").trim().toLowerCase();
    if (!clean) return "";
    if (clean.includes("@")) return clean;
    return USERNAME_TO_EMAIL_MAP[clean] || `${clean}@municipality.local`;
}

function setLoginError(message) {
    const errBox = document.getElementById("loginErrorMsg");
    if (!errBox) return;
    if (!message) {
        errBox.textContent = "";
        errBox.classList.remove("visible");
        return;
    }
    errBox.textContent = message;
    errBox.classList.add("visible");
}

function setLoginLoading(isLoading) {
    const btn = document.getElementById("loginBtn") || document.querySelector(".btn-login");
    if (!btn) return;
    btn.disabled = isLoading;
    btn.textContent = isLoading ? "جاري التحقق..." : "دخول إلى النظام";
}

async function fetchUserProfileFromSupabase(client, user) {
    try {
        const { data, error } = await client
            .from("user_profiles")
            .select("role, region")
            .eq("user_id", user.id)
            .maybeSingle();

        if (error) {
            console.warn("تعذر قراءة user_profiles:", error.message);
        }

        const role = data?.role === "admin" ? "admin" : "user";
        const region = data?.region || null;

        const regionLabels = {
            abusedo_main: "أبو سيدو (الرئيسية)",
            rayyan: "منطقة الريان",
            kreimah: "منطقة كريمة",
            kraimeh: "منطقة كريمة",
            abusayyed: "منطقة أبو السيد"
        };

        return {
            id: user.id,
            email: user.email,
            username: (user.email || "").split("@")[0],
            name: role === "admin"
                ? "الآدمن — أبو سيدو (الرئيسية)"
                : (regionLabels[region] || "مستخدم منطقة"),
            locationLabel: regionLabels[region] || "أبو سيدو (الرئيسية)",
            areaCode: region || "abusedo_main",
            role,
            perms: role === "admin"
                ? { add: true, edit: true, delete: true, internal: true, allLocations: true }
                : { add: true, edit: false, delete: false, internal: true, allLocations: false }
        };
    } catch (err) {
        console.error("خطأ أثناء تجهيز ملف المستخدم:", err);
        return {
            id: user.id,
            email: user.email,
            username: (user.email || "").split("@")[0],
            name: user.email || "مستخدم النظام",
            locationLabel: "منطقة محددة",
            areaCode: null,
            role: "user",
            perms: { add
