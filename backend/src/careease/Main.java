package careease;

import careease.account.AccountService;
import careease.exception.DataFileException;
import careease.server.WebServer;

import java.io.IOException;

/**
 * CareEase AI - healthcare accessible to everyone.
 *
 * Usage: java -cp out careease.Main [--port 8081] [--host 127.0.0.1] [--home backend-folder] [--web frontend/dist] [--demo]
 *   --port  default 8081, or the PORT environment variable that hosting services set
 *   --host  127.0.0.1 = only this computer (default); 0.0.0.0 = reachable from outside, for a published website
 *   --home  folder that holds accounts/ and config.txt (default: current folder)
 *   --demo  keep accounts in demo-accounts/ and start every new account with the fictional sample data
 * Every person signs in; each account has its own private data folder (accounts/u{id}/).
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
            } else if (args[i].equals("--vapid-keys")) {
                // prints a fresh key pair for pop-up reminders, to set as VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY on the host
                try {
                    String[] pair = careease.push.VapidKeys.newPairText();
                    System.out.println("VAPID_PUBLIC_KEY=" + pair[0]);
                    System.out.println("VAPID_PRIVATE_KEY=" + pair[1]);
                } catch (java.security.GeneralSecurityException e) {
                    System.out.println("Could not make keys: " + e.getMessage());
                }
                return;
            } else if (args[i].equals("--demo")) {
                demo = true;
            } else if (args[i].equals("--web") && i + 1 < args.length) {
                web = args[++i];
            }
        }
        if (web == null) {
            web = home + "/../frontend/dist";
        }

        String accountsFolder = home + (demo ? "/demo-accounts" : "/accounts");
        AccountService accounts = new AccountService(accountsFolder, home + "/config.txt", demo);
        try {
            accounts.load();
        } catch (DataFileException e) {
            System.out.println("Could not load the accounts file: " + e.getMessage());
            return;
        }
        careease.push.ReminderScheduler reminders = null;
        try {
            careease.store.PushBook pushBook = new careease.store.PushBook(accountsFolder);
            pushBook.load();
            reminders = new careease.push.ReminderScheduler(accounts, pushBook, careease.push.VapidKeys.load(accountsFolder), accounts);
            reminders.start();
        } catch (DataFileException e) {
            System.out.println("Pop-up reminders are off: " + e.getMessage());
        }
        try {
            new WebServer(accounts, web, reminders).start(host, port);
        } catch (IOException e) {
            System.out.println("Could not start on port " + port + " (is another program using it?): " + e.getMessage());
            return;
        }
        System.out.println("==============================================");
        System.out.println(" CareEase AI backend running (Java " + System.getProperty("java.version") + ")");
        System.out.println(" API:      http://localhost:" + port + "/api/system/status");
        System.out.println(" App:      http://localhost:" + port + "  (after: npm --prefix frontend run build)");
        System.out.println(" AI mode:  " + accounts.getPublicAi().providerName()
                + (accounts.getPublicAi().isLive() ? "" : "  (add a key to backend/config.txt for live AI)"));
        System.out.println(" Accounts: " + accounts.getAccounts().size() + " in " + accountsFolder + "/accounts.txt"
                + (demo ? "  (new accounts start with the fictional demo data)" : ""));
        System.out.println(" Data:     " + accountsFolder + "/u{id}/*.txt  (one private folder per account)");
        System.out.println("==============================================");
    }
}
