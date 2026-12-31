# Giữ nguyên cấu hình WebView cơ bản khi build release
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
