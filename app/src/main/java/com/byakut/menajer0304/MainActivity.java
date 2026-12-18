package com.byakut.menajer0304;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.nio.charset.StandardCharsets;

public class MainActivity extends Activity {
    private WebView web;

    /** Kariyer kaydını uygulamanın kendi klasörüne dosya olarak yazar (localStorage boyut sınırı yok). */
    public class Kayit {
        private File dosya() { return new File(getFilesDir(), "kariyer.json"); }

        @JavascriptInterface
        public void yaz(String veri) {
            try {
                File gecici = new File(getFilesDir(), "kariyer.tmp");
                try (FileOutputStream o = new FileOutputStream(gecici)) { o.write(veri.getBytes(StandardCharsets.UTF_8)); }
                if (!gecici.renameTo(dosya())) { dosya().delete(); gecici.renameTo(dosya()); }
            } catch (Exception ignored) { }
        }

        @JavascriptInterface
        public String oku() {
            File f = dosya();
            if (!f.exists()) return null;
            try (FileInputStream i = new FileInputStream(f)) {
                byte[] b = new byte[(int) f.length()];
                int n = 0;
                while (n < b.length) { int r = i.read(b, n, b.length - n); if (r < 0) break; n += r; }
                return new String(b, 0, n, StandardCharsets.UTF_8);
            } catch (Exception e) { return null; }
        }

        @JavascriptInterface
        public void sil() { dosya().delete(); }
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        web = new WebView(this);
        web.setBackgroundColor(0xFF0D2257);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setTextZoom(100);
        web.addJavascriptInterface(new Kayit(), "AndroidKayit");
        web.setWebViewClient(new WebViewClient());
        setContentView(web);
        web.loadUrl("file:///android_asset/www/index.html");
    }

    @Override
    protected void onPause() {
        super.onPause();
        web.evaluateJavascript("try{kaydet()}catch(e){}", null);
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        web.evaluateJavascript("(window.geriTus && window.geriTus()) ? '1' : '0'", value -> {
            if (value == null || !value.contains("1")) {
                MainActivity.super.onBackPressed();
            }
        });
    }
}
