package careease;

import careease.core.CareEaseSystem;
import careease.exception.DataFileException;
import careease.server.WebServer;

import java.io.IOException;

/**
 * CareEase AI - healthcare accessible to everyone.
 *
 * Usage: java -cp out careease.Main [--port 8081] [--host 127.0.0.1] [--home backend-folder] [--web frontend/dist] [--demo]
 *   --port  default 8081, or the PORT environment variable that hosting services set
 *   --host  127.0.0.1 = only this computer (default); 0.0.0.0 = reachable from outside, for a published website
 *   --home  folder that holds data/ and config.txt (default: current folder)
 *   --demo  use the fictional demo profile in demo-data/ instead of the real user's data/
 *   --web   built frontend to serve on the same port (default: ../frontend/dist)
 */
public class Main {
    public static void main(String[] args) {
        int port = 8081;
        String host = "127.0.0.1";
        String envPort = System.getenv("PORT");
        if (envPort != null && envPort.matches("\\d{2,5}")) {
            port = Integer.parseInt(envPort);
        }
        String home = System.getProperty("user.dir");
        String web = null;
        boolean demo = false;
        for (int i = 0; i < args.length; i++) {
            if (args[i].equals("--port") && i + 1 < args.length) {
                try {
                    port = Integer.parseInt(args[++i]);
                } catch (NumberFormatException e) {
                    System.out.println("Port must be a number; using 8081.");
                }
            } else if (args[i].equals("--home") && i + 1 < args.length) {
                home = args[++i];
            } else if (args[i].equals("--host") && i + 1 < args.length) {
                host = args[++i];
            } else if (args[i].equals("--demo")) {
                demo = true;
            } else if (args[i].equals("--web") && i + 1 < args.length) {
                web = args[++i];
            }
        }
        if (web == null) {
            web = home + "/../frontend/dist";
        }

        String dataFolder = home + (demo ? "/demo-data" : "/data");
        CareEaseSystem system = new CareEaseSystem(dataFolder, home + "/config.txt", demo);
        try {
            system.load();
        } catch (DataFileException e) {
            System.out.println("Could not load the data files: " + e.getMessage());
            return;
        }
        try {
            new WebServer(system, web).start(host, port);
        } catch (IOException e) {
            System.out.println("Could not start on port " + port + " (is another program using it?): " + e.getMessage());
            return;
        }
        System.out.println("==============================================");
        System.out.println(" CareEase AI backend running (Java " + System.getProperty("java.version") + ")");
        System.out.println(" API:      http://localhost:" + port + "/api/system/status");
        System.out.println(" App:      http://localhost:" + port + "  (after: npm --prefix frontend run build)");
        System.out.println(" AI mode:  " + system.getAi().providerName()
                + (system.getAi().isLive() ? "" : "  (add a key to backend/config.txt for live AI)"));
        System.out.println(" User:     " + (demo ? "DEMO profile (fictional data)" : "real user"
                + (system.needsSetup() ? " - set-up screen on first visit" : ": " + system.getProfile().getDisplayName())));
        System.out.println(" Data:     " + dataFolder + "/*.txt");
        System.out.println("==============================================");
    }
}
