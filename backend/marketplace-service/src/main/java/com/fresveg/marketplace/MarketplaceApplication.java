package com.fresveg.marketplace;

import java.sql.DriverManager;
import java.sql.SQLException;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class MarketplaceApplication {
    private static final String MAKE_ADMIN = "--make-admin=";

    public static void main(String[] args) throws SQLException {
        if (args.length == 1 && args[0].startsWith(MAKE_ADMIN)) {
            makeAdmin(args[0].substring(MAKE_ADMIN.length()));
            return;
        }
        SpringApplication.run(MarketplaceApplication.class, args);
    }

    /**
     * Creates the first administrator; later ones are appointed in the admin page.
     * Needs shell access, because nobody can register as an administrator.
     */
    static void makeAdmin(String email) throws SQLException {
        try (var connection = DriverManager.getConnection(System.getenv("DB_URL"),
                System.getenv().getOrDefault("DB_USER", "fresveg_web"), System.getenv("DB_PASSWORD"));
                var update = connection.prepareStatement(
                        "UPDATE users SET role = 'admin', permissions = NULL WHERE LOWER(email) = LOWER(?)")) {
            update.setString(1, email.strip());
            if (update.executeUpdate() != 1) {
                System.err.println("No account uses " + email + ". Register it in the web app first.");
                System.exit(1);
            }
            System.out.println(email + " is now an administrator. Sign in again to see the admin page.");
        }
    }
}
