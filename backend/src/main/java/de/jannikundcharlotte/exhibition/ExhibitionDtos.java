package de.jannikundcharlotte.exhibition;

import de.jannikundcharlotte.common.BackgroundDto;
import de.jannikundcharlotte.common.Mood;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;
import java.util.UUID;

public final class ExhibitionDtos {

    private ExhibitionDtos() {
    }

    public record RoomInput(
            @NotBlank @Size(max = 200) String title,
            @Size(max = 10_000) String description,
            @Min(0) @Max(10_000) Integer position,
            @NotNull Mood mood,
            @NotNull @Valid BackgroundDto background) {
    }

    public record RoomSummary(Long id, String title, String description, int position, Mood mood,
                              BackgroundDto background, int workCount, UUID previewImageId) {
    }

    public record RoomDetail(Long id, String title, String description, int position, Mood mood,
                             BackgroundDto background, List<ArtworkDto> works) {
    }

    public record ArtworkInput(
            @NotBlank @Size(max = 200) String title,
            @Size(max = 10_000) String description,
            @Size(max = 200) String material,
            @Size(max = 200) String technique,
            @Size(max = 100) String dimensions,
            @Size(max = 20) String year,
            @Min(0) @Max(10_000) Integer position,
            Long roomId,
            @Size(max = 30) List<@NotNull UUID> imageIds) {
    }

    public record ArtworkDto(Long id, Long roomId, String title, String description, String material,
                             String technique, String dimensions, String year, int position, List<UUID> imageIds) {
    }
}
