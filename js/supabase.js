/**
 * ملف الربط السحابي الموحد لنظام الصادر والوارد - بلدية شرحبيل بن حسنة
 * يجب حفظه في المسار: js/supabase.js
 */

(function () {
    // 1. ضعي هنا رابط مشروعك ومفتاح الـ Anon من لوحة تحكم Supabase (Project Settings -> API)
    const SUPABASE_URL = "https://YOUR_PROJECT_ID.supabase.co";
    const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";

    // التحقق من تحميل مكتبة Supabase CDN
    if (!window.supabase || typeof window.supabase.createClient !== "function") {
        console.error("فشل تحميل مكتبة Supabase الأساسية من الإنترنت.");
        return;
    }

    // إنشاء عميل Supabase وتوحيد اسمه في كل الصفحات
    const sbClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true
        }
    });

    window.supabaseClient = sbClient;
    window.sb = sbClient;

    // 2. دوال مساعدة موحدة للصلاحيات والمناطق (كريمة، الريان، أبو السيد، والآدمن)
    window.MunicipalityAuth = {
        // جلب بيانات المستخدم الحالي ودوره ومنطقته
        async getCurrentUserProfile() {
            const { data: sessionData, error: sessionError } = await sbClient.auth.getSession();
            if (sessionError || !sessionData || !sessionData.session) {
                return null;
            }

            const user = sessionData.session.user;
            const { data: profile, error: profileError } = await sbClient
                .from("user_profiles")
                .select("role, region")
                .eq("user_id", user.id)
                .maybeSingle();

            if (profileError) {
                console.warn("تعذر جلب ملف الصلاحيات من user_profiles:", profileError.message);
                return {
                    id: user.id,
                    email: user.email,
                    role: "region_user",
                    region: null
                };
            }

            return {
                id: user.id,
                email: user.email,
                role: profile?.role || "region_user",
                region: profile?.region || null
            };
        },

        // حماية الصفحات الداخلية وطرد غير المسجلين لصفحة الدخول
        async requireAuth(redirectTo = "index.html") {
            const userProfile = await this.getCurrentUserProfile();
            if (!userProfile) {
                window.location.replace(redirectTo);
                return null;
            }
            return userProfile;
        },

        // تحويل اسم المنطقة البرمجي إلى الاسم العربي للعرض
        getRegionArabicName(regionCode, role) {
            if (role === "admin") return "الآدمن العام — جميع المناطق";
            const map = {
                kraimeh: "منطقة كريمة",
                rayyan: "منطقة الريان",
                abusayyed: "منطقة أبو السيد"
            };
            return map[regionCode] || "مستخدم قسم / منطقة";
        },

        // تسجيل الخروج الآمن من السحابة والمتصفح
        async signOutAndRedirect(redirectTo = "index.html") {
            try {
                await sbClient.auth.signOut();
            } catch (e) {
                console.error("خطأ أثناء تسجيل الخروج:", e);
            }
            try {
                localStorage.removeItem("active_account_sader_v4");
                localStorage.removeItem("current_municipal_user");
            } catch (_) {}
            window.location.replace(redirectTo);
        }
    };
})();
