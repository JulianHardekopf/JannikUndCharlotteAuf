package de.jannikundcharlotte.images;

import de.jannikundcharlotte.common.BadRequestException;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Locale;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

@RestController
@RequestMapping("/api/images")
public class ImageController {

    private final ImageService images;

    public ImageController(ImageService images) {
        this.images = images;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ImageDto> upload(@RequestParam("file") MultipartFile file, Authentication authentication)
            throws IOException {
        String type = file.getContentType() == null ? "" : file.getContentType().toLowerCase(Locale.ROOT);
        if (!type.startsWith("image/")) {
            throw new BadRequestException("Bitte eine Bilddatei hochladen.");
        }
        StoredImage image = images.store(file.getBytes(), file.getOriginalFilename(), authentication.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(ImageDto.of(image));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Resource> get(@PathVariable UUID id,
                                        @RequestParam(defaultValue = "full") String variant) {
        StoredImage image = images.get(id);
        ImageVariant v = "thumb".equalsIgnoreCase(variant) ? ImageVariant.THUMB : ImageVariant.FULL;
        Resource resource = images.load(image, v);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(image.getContentType()))
                // Inhalte unter einer ID ändern sich nie -> aggressiv cachen
                .cacheControl(CacheControl.maxAge(365, TimeUnit.DAYS).cachePublic().immutable())
                .body(resource);
    }
}
