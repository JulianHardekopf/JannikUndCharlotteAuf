package de.jannikundcharlotte.common;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

import java.util.UUID;

/**
 * Hintergrund in der API. Farben sind streng als {@code #rrggbb} validiert, damit nichts
 * Ungewolltes ins CSS des Frontends gelangt.
 */
public record BackgroundDto(
        @NotNull BackgroundType type,
        @Pattern(regexp = "^#[0-9a-fA-F]{6}$", message = "Farbe muss im Format #rrggbb sein") String color1,
        @Pattern(regexp = "^#[0-9a-fA-F]{6}$", message = "Farbe muss im Format #rrggbb sein") String color2,
        @Min(0) @Max(360) Integer angle,
        UUID imageId) {

    public static BackgroundDto of(Background b) {
        if (b == null) {
            return new BackgroundDto(BackgroundType.COLOR, "#f7f3ee", null, null, null);
        }
        return new BackgroundDto(b.getType(), b.getColor1(), b.getColor2(), b.getAngle(), b.getImageId());
    }

    public Background toEntity() {
        return switch (type) {
            case COLOR -> new Background(type, require(color1, "color1"), null, null, null);
            case GRADIENT -> new Background(type, require(color1, "color1"), require(color2, "color2"),
                    angle == null ? 135 : angle, null);
            case IMAGE -> {
                if (imageId == null) {
                    throw new BadRequestException("Für einen Bild-Hintergrund wird imageId benötigt");
                }
                // color1 dient als Fallback-/Overlay-Farbe, solange das Bild lädt
                yield new Background(type, color1, null, null, imageId);
            }
        };
    }

    private static String require(String value, String field) {
        if (value == null) {
            throw new BadRequestException(field + " fehlt");
        }
        return value.toLowerCase();
    }
}
