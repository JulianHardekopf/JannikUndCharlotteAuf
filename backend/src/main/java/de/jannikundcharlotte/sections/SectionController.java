package de.jannikundcharlotte.sections;

import de.jannikundcharlotte.auth.Section;
import de.jannikundcharlotte.common.BackgroundDto;
import de.jannikundcharlotte.common.BackgroundType;
import de.jannikundcharlotte.common.BadRequestException;
import de.jannikundcharlotte.common.Mood;
import de.jannikundcharlotte.common.NotFoundException;
import de.jannikundcharlotte.images.ImageService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Bereichs-Kopf (Titel, Einleitung, Hintergrund). Schreibrechte regelt die SecurityConfig pro Pfad. */
@RestController
@RequestMapping("/api/sections")
@Transactional
public class SectionController {

    private final SiteSectionRepository repository;
    private final ImageService images;

    public SectionController(SiteSectionRepository repository, ImageService images) {
        this.repository = repository;
        this.images = images;
    }

    public record SectionDto(String key, String title, String intro, Mood mood, BackgroundDto background) {
        static SectionDto of(SiteSection s) {
            return new SectionDto(s.getKey().key(), s.getTitle(), s.getIntro(), s.getMood(),
                    BackgroundDto.of(s.getBackground()));
        }
    }

    public record SectionInput(@NotBlank @Size(max = 200) String title,
                               @Size(max = 10_000) String intro,
                               @NotNull Mood mood,
                               @NotNull @Valid BackgroundDto background) {
    }

    @GetMapping
    @Transactional(readOnly = true)
    public List<SectionDto> list() {
        return repository.findAll().stream().map(SectionDto::of).toList();
    }

    @GetMapping("/{key}")
    @Transactional(readOnly = true)
    public SectionDto get(@PathVariable String key) {
        return SectionDto.of(find(key));
    }

    @PutMapping("/{key}")
    public SectionDto update(@PathVariable String key, @Valid @RequestBody SectionInput input) {
        SiteSection section = find(key);
        if (input.background().type() == BackgroundType.IMAGE && !images.exists(input.background().imageId())) {
            throw new BadRequestException("Hintergrundbild existiert nicht");
        }
        section.setTitle(input.title().trim());
        section.setIntro(input.intro() == null || input.intro().isBlank() ? null : input.intro().trim());
        section.setMood(input.mood());
        section.setBackground(input.background().toEntity());
        return SectionDto.of(repository.saveAndFlush(section));
    }

    private SiteSection find(String key) {
        Section section;
        try {
            section = Section.fromKey(key);
        } catch (IllegalArgumentException e) {
            throw new NotFoundException("Bereich");
        }
        return repository.findById(section).orElseThrow(() -> new NotFoundException("Bereich"));
    }
}
