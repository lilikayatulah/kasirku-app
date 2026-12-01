package com.kasirku.app;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.Environment;
import android.util.Base64;
import android.webkit.DownloadListener;
import android.webkit.WebView;
import android.widget.Toast;
import androidx.core.content.FileProvider;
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

                        // 1. Simpan ke folder Download agar ada arsip di HP
                        try {
                            File downloadDir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                            if (!downloadDir.exists()) downloadDir.mkdirs();
                            File dlFile = new File(downloadDir, fileName);
                            FileOutputStream fosDl = new FileOutputStream(dlFile);
                            fosDl.write(pdfBytes);
                            fosDl.close();
                        } catch (Exception ignored) {}

                        // 2. Simpan ke folder cache resmi FileProvider Capacitor agar bisa dibagikan ke WA/App lain
                        File shareDir = new File(getCacheDir(), "shared_pdf");
                        if (!shareDir.exists()) shareDir.mkdirs();
                        File shareFile = new File(shareDir, fileName);
                        FileOutputStream fos = new FileOutputStream(shareFile);
                        fos.write(pdfBytes);
                        fos.close();

                        Uri contentUri = FileProvider.getUriForFile(
                            MainActivity.this,
                            getPackageName() + ".fileprovider",
                            shareFile
                        );

                        Intent shareIntent = new Intent(Intent.ACTION_SEND);
                        shareIntent.setType("application/pdf");
                        shareIntent.putExtra(Intent.EXTRA_STREAM, contentUri);
                        shareIntent.putExtra(Intent.EXTRA_SUBJECT, fileName);
                        shareIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);

                        Intent chooser = Intent.createChooser(shareIntent, "Bagikan Nota PDF via...");
                        chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                        startActivity(chooser);
                    }
                } catch (Exception e) {
                    Toast.makeText(getApplicationContext(), "Gagal membagikan PDF: " + e.getMessage(), Toast.LENGTH_LONG).show();
                }
            }
        });
    }
}
