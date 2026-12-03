package de.jannikundcharlotte.images;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

/** Metadaten zu einem hochgeladenen Bild. Die Dateien selbst liegen im {@link ImageStorage}. */
@Entity
@Table(name = "stored_image")
public class StoredImage {

    @Id
    private UUID id;

    @Column(name = "content_type", nullable = false, length = 50)
    private String contentType;

    @Column(nullable = false)
    private int width;

    @Column(nullable = false)
    private int height;

    @Column(name = "size_bytes", nullable = false)
    private long sizeBytes;

    @Column(name = "original_filename")
    private String originalFilename;

    @Column(name = "uploaded_by", length = 100)
    private String uploadedBy;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected StoredImage() {
    }

    public StoredImage(UUID id, String contentType, int width, int height, long sizeBytes,
                       String originalFilename, String uploadedBy) {
        this.id = id;
        this.contentType = contentType;
        this.width = width;
        this.height = height;
        this.sizeBytes = sizeBytes;
        this.originalFilename = originalFilename;
        this.uploadedBy = uploadedBy;
        this.createdAt = Instant.now();
    }

    public UUID getId() { return id; }
    public String getContentType() { return contentType; }
    public int getWidth() { return width; }
    public int getHeight() { return height; }
    public long getSizeBytes() { return sizeBytes; }
    public String getOriginalFilename() { return originalFilename; }
    public String getUploadedBy() { return uploadedBy; }
    public Instant getCreatedAt() { return createdAt; }

    public String extension() {
        return "image/png".equals(contentType) ? "png" : "jpg";
    }

    public String storageKey(ImageVariant variant) {
        return id + "/" + variant.name().toLowerCase() + "." + extension();
    }
}
