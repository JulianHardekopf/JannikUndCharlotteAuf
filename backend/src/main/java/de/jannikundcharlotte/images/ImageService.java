package de.jannikundcharlotte.images;

import de.jannikundcharlotte.common.BadRequestException;
import de.jannikundcharlotte.common.NotFoundException;
import jakarta.annotation.PostConstruct;
import net.coobird.thumbnailator.Thumbnails;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Iterator;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

/**
 * Nimmt Uploads entgegen, prüft sie, dreht sie gemäß EXIF, verkleinert sie in zwei Varianten
 * und legt sie im {@link ImageStorage} ab.
 */
@Service
public class ImageService {

    private static final Set<String> ALLOWED_FORMATS = Set.of("jpeg", "png", "webp", "gif");
    private static final long MAX_PIXELS = 60_000_000L; // Schutz vor "Dekompressionsbomben"

    private final ImageStorage storage;
    private final StoredImageRepository repository;
    private final StorageProperties properties;

    public ImageService(ImageStorage storage, StoredImageRepository repository, StorageProperties properties) {
        this.storage = storage;
        this.repository = repository;
        this.properties = properties;
    }

    @PostConstruct
    void registerImageIoPlugins() {
        // Stellt sicher, dass z. B. der WebP-Reader im Spring-Boot-Fat-JAR gefunden wird
        ImageIO.scanForPlugins();
    }

    @Transactional
    public StoredImage store(byte[] data, String originalFilename, String uploadedBy) {
        if (data.length == 0) {
            throw new BadRequestException("Die Datei ist leer.");
        }
        if (data.length > properties.maxFileSize().toBytes()) {
            throw new ResponseStatusException(HttpStatus.PAYLOAD_TOO_LARGE,
                    "Die Datei ist zu groß (max. " + properties.maxFileSize().toMegabytes() + " MB).");
        }
        checkFormatAndDimensions(data);

        BufferedImage original;
        try {
            original = Thumbnails.of(new ByteArrayInputStream(data))
                    .scale(1.0)
                    .useExifOrientation(true)
                    .asBufferedImage();
        } catch (IOException | RuntimeException e) {
            throw new BadRequestException("Das Bild konnte nicht gelesen werden.");
        }

        boolean alpha = original.getColorModel().hasAlpha();
        String format = alpha ? "png" : "jpg";
        String contentType = alpha ? "image/png" : "image/jpeg";

        UUID id = UUID.randomUUID();
        try {
            byte[] full = encode(original, properties.fullSize(), format);
            byte[] thumb = encode(original, properties.thumbSize(), format);
            BufferedImage fullDims = ImageIO.read(new ByteArrayInputStream(full));
            StoredImage image = new StoredImage(id, contentType, fullDims.getWidth(), fullDims.getHeight(),
                    full.length, truncate(originalFilename), uploadedBy);
            storage.put(image.storageKey(ImageVariant.FULL), full, contentType);
            storage.put(image.storageKey(ImageVariant.THUMB), thumb, contentType);
            return repository.save(image);
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Bild konnte nicht gespeichert werden", e);
        }
    }

    @Transactional(readOnly = true)
    public StoredImage get(UUID id) {
        return repository.findById(id).orElseThrow(() -> new NotFoundException("Bild"));
    }

    public Resource load(StoredImage image, ImageVariant variant) {
        return storage.get(image.storageKey(variant)).orElseThrow(() -> new NotFoundException("Bilddatei"));
    }

    @Transactional(readOnly = true)
    public boolean exists(UUID id) {
        return id != null && repository.existsById(id);
    }

    private void checkFormatAndDimensions(byte[] data) {
        try (ImageInputStream in = ImageIO.createImageInputStream(new ByteArrayInputStream(data))) {
            Iterator<ImageReader> readers = in == null ? null : ImageIO.getImageReaders(in);
            if (readers == null || !readers.hasNext()) {
                throw new BadRequestException("Unbekanntes Dateiformat. Erlaubt sind JPEG, PNG, WebP und GIF.");
            }
            ImageReader reader = readers.next();
            try {
                String format = reader.getFormatName().toLowerCase(Locale.ROOT);
                if (format.equals("jpg")) {
                    format = "jpeg";
                }
                if (!ALLOWED_FORMATS.contains(format)) {
                    throw new BadRequestException("Dateiformat " + format + " wird nicht unterstützt.");
                }
                reader.setInput(in, true, true);
                long pixels = (long) reader.getWidth(0) * reader.getHeight(0);
                if (pixels > MAX_PIXELS) {
                    throw new BadRequestException("Das Bild hat zu viele Pixel.");
                }
            } finally {
                reader.dispose();
            }
        } catch (IOException e) {
            throw new BadRequestException("Das Bild konnte nicht gelesen werden.");
        }
    }

    private static byte[] encode(BufferedImage image, int maxEdge, String format) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        Thumbnails.Builder<BufferedImage> builder = Thumbnails.of(image);
        if (Math.max(image.getWidth(), image.getHeight()) > maxEdge) {
            builder.size(maxEdge, maxEdge);
        } else {
            builder.scale(1.0);
        }
        builder.outputFormat(format);
        if (format.equals("jpg")) {
            builder.outputQuality(0.85);
        }
        builder.toOutputStream(out);
        return out.toByteArray();
    }

    private static String truncate(String filename) {
        if (filename == null) {
            return null;
        }
        return filename.length() > 255 ? filename.substring(0, 255) : filename;
    }
}
