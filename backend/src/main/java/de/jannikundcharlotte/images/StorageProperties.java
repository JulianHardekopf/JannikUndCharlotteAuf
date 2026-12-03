package de.jannikundcharlotte.images;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.util.unit.DataSize;

/**
 * @param type        Art der Ablage, aktuell nur {@code local}
 * @param localDir    Verzeichnis für {@code local}, z. B. {@code /data/uploads} (Railway Volume)
 * @param maxFileSize maximale Größe einer hochgeladenen Datei
 * @param fullSize    maximale Kantenlänge der großen Variante in Pixeln
 * @param thumbSize   maximale Kantenlänge des Vorschaubilds in Pixeln
 */
@ConfigurationProperties(prefix = "app.storage")
public record StorageProperties(String type, String localDir, DataSize maxFileSize, int fullSize, int thumbSize) {

    public StorageProperties {
        type = type == null ? "local" : type;
        localDir = localDir == null ? "./data/uploads" : localDir;
        maxFileSize = maxFileSize == null ? DataSize.ofMegabytes(15) : maxFileSize;
        fullSize = fullSize <= 0 ? 2000 : fullSize;
        thumbSize = thumbSize <= 0 ? 640 : thumbSize;
    }
}
