package com.kasirku.app;

import android.os.Bundle;
import android.os.Environment;
import android.util.Base64;
import android.webkit.DownloadListener;
import android.webkit.WebView;
import android.widget.Toast;
import com.getcapacitor.BridgeActivity;
import java.io.File;
import java.io.FileOutputStream;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        WebView webView = getBridge().getWebView();
        webView.setDownloadListener(new DownloadListener() {
            @Override
            public void onDownloadStart(String url, String userAgent, String contentDisposition, String mimeType, long contentLength) {
                try {
                    if (url.startsWith("data:")) {
                        String base64Data = url.substring(url.indexOf(",") + 1);
                        byte[] pdfBytes = Base64.decode(base64Data, Base64.DEFAULT);
                        String fileName = "Nota-KasirKu-" + System.currentTimeMillis() + ".pdf";
                        File downloadDir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                        if (!downloadDir.exists()) downloadDir.mkdirs();
                        File file = new File(downloadDir, fileName);
                        FileOutputStream fos = new FileOutputStream(file);
                        fos.write(pdfBytes);
                        fos.close();
                        Toast.makeText(getApplicationContext(), "Nota tersimpan di folder Download: " + fileName, Toast.LENGTH_LONG).show();
                    }
                } catch (Exception e) {
                    Toast.makeText(getApplicationContext(), "Gagal simpan PDF: " + e.getMessage(), Toast.LENGTH_LONG).show();
                }
            }
        });
    }
}
