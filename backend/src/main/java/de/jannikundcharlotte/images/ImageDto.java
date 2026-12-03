package de.jannikundcharlotte.images;

import java.util.UUID;

public record ImageDto(UUID id, String url, String thumbUrl, int width, int height) {

    public static ImageDto of(StoredImage image) {
        return new ImageDto(image.getId(), "/api/images/" + image.getId(),
                "/api/images/" + image.getId() + "?variant=thumb", image.getWidth(), image.getHeight());
    }
}
