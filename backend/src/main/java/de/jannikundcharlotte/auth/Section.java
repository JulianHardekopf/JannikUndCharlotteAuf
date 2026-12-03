package de.jannikundcharlotte.auth;

/**
 * Die beiden Bereiche der Seite. Jeder Account ist für einen oder mehrere Bereiche zuständig.
 */
public enum Section {
    COOKBOOK("cookbook"),
    EXHIBITION("exhibition");

    private final String key;

    Section(String key) {
        this.key = key;
    }

    /** Kurzname, wie er in URLs und im Frontend verwendet wird. */
    public String key() {
        return key;
    }

    /** Spring-Security-Rolle, die zum Bearbeiten dieses Bereichs berechtigt. */
    public String role() {
        return "EDIT_" + name();
    }

    public static Section fromKey(String key) {
        for (Section s : values()) {
            if (s.key.equalsIgnoreCase(key) || s.name().equalsIgnoreCase(key)) {
                return s;
            }
        }
        throw new IllegalArgumentException("Unbekannter Bereich: " + key);
    }
}
