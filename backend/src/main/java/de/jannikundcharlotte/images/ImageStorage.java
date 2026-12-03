package de.jannikundcharlotte.images;

import org.springframework.core.io.Resource;

import java.io.IOException;
import java.util.Optional;

/**
 * Ablage für Bilddateien. Heute: lokales Verzeichnis (Railway Volume).
 * Für S3 o. ä. genügt eine weitere Implementierung dieses Interfaces, aktiviert über
 * {@code app.storage.type}.
 */
public interface ImageStorage {

    void put(String key, byte[] data, String contentType) throws IOException;

    Optional<Resource> get(String key);

    void delete(String key) throws IOException;
}
