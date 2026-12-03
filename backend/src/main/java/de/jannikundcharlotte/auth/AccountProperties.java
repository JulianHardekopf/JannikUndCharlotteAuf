package de.jannikundcharlotte.auth;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

import java.util.List;
import java.util.Set;

/**
 * Feste Accounts, die aus der Konfiguration bzw. aus Umgebungsvariablen kommen.
 * <p>
 * Beispiel (Umgebungsvariablen):
 * <pre>
 * APP_ACCOUNTS_0_USERNAME=jannik
 * APP_ACCOUNTS_0_PASSWORD_HASH={bcrypt}$2a$10$...
 * APP_ACCOUNTS_0_SECTIONS=COOKBOOK
 * </pre>
 * Ein Account mit {@code admin=true} darf alle Bereiche bearbeiten.
 */
@Validated
@ConfigurationProperties(prefix = "app")
public record AccountProperties(@Valid List<Account> accounts) {

    public AccountProperties {
        accounts = accounts == null ? List.of() : List.copyOf(accounts);
    }

    public record Account(
            @NotBlank String username,
            @NotBlank String passwordHash,
            String displayName,
            Set<Section> sections,
            boolean admin) {

        public Account {
            sections = sections == null ? Set.of() : Set.copyOf(sections);
        }

        public String displayNameOrUsername() {
            return displayName == null || displayName.isBlank() ? username : displayName;
        }

        public Set<Section> effectiveSections() {
            return admin ? Set.of(Section.values()) : sections;
        }
    }
}
