package de.jannikundcharlotte.tools;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.io.Console;

/**
 * Erzeugt einen BCrypt-Hash für ein Passwort, z. B. für {@code APP_ACCOUNTS_0_PASSWORD_HASH}.
 * <pre>
 * ./mvnw -q compile exec:java -Dexec.mainClass=de.jannikundcharlotte.tools.HashPassword
 * </pre>
 * Ohne Argument wird das Passwort verdeckt abgefragt (empfohlen, landet nicht in der Shell-Historie).
 */
public final class HashPassword {

    private HashPassword() {
    }

    public static void main(String[] args) {
        String password;
        if (args.length > 0) {
            password = args[0];
        } else {
            Console console = System.console();
            if (console == null) {
                System.err.println("Bitte das Passwort als Argument übergeben.");
                System.exit(1);
                return;
            }
            password = new String(console.readPassword("Passwort: "));
        }
        System.out.println(new BCryptPasswordEncoder(12).encode(password));
    }
}
