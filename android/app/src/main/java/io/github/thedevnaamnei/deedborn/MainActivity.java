package io.github.thedevnaamnei.deedborn;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.widget.Toast;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getBridge().getWebView().setDownloadListener((url, userAgent, disposition, mimeType, length) -> {
            Uri source = Uri.parse(url);
            String path = source.getPath();
            if (!"https".equals(source.getScheme()) || !"localhost".equals(source.getHost())
                || !("/downloads/deedborn-wallpapers.zip".equals(path) || "/downloads/deedborn-soundtrack.zip".equals(path))) {
                return;
            }
            Uri download = Uri.parse("https://thedevnaamnei.github.io/deedborn" + path);
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, download));
            } catch (ActivityNotFoundException exception) {
                Toast.makeText(this, "Open Deedborn in a browser to download this pack.", Toast.LENGTH_LONG).show();
            }
        });
    }
}
