package de.jannikundcharlotte.exhibition;

import de.jannikundcharlotte.common.BackgroundDto;
import de.jannikundcharlotte.common.BackgroundType;
import de.jannikundcharlotte.common.BadRequestException;
import de.jannikundcharlotte.common.NotFoundException;
import de.jannikundcharlotte.exhibition.ExhibitionDtos.ArtworkDto;
import de.jannikundcharlotte.exhibition.ExhibitionDtos.ArtworkInput;
import de.jannikundcharlotte.exhibition.ExhibitionDtos.RoomDetail;
import de.jannikundcharlotte.exhibition.ExhibitionDtos.RoomInput;
import de.jannikundcharlotte.exhibition.ExhibitionDtos.RoomSummary;
import de.jannikundcharlotte.images.ImageService;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class ExhibitionService {

    private final RoomRepository rooms;
    private final ArtworkRepository works;
    private final ImageService images;

    public ExhibitionService(RoomRepository rooms, ArtworkRepository works, ImageService images) {
        this.rooms = rooms;
        this.works = works;
        this.images = images;
    }

    // ---------- Räume ----------

    @Transactional(readOnly = true)
    public List<RoomSummary> listRooms() {
        return rooms.findAll(Sort.by("position", "id")).stream().map(ExhibitionService::toSummary).toList();
    }

    @Transactional(readOnly = true)
    public RoomDetail getRoom(long id) {
        return toDetail(findRoom(id));
    }

    public RoomDetail createRoom(RoomInput input) {
        Room room = new Room();
        if (input.position() == null) {
            room.setPosition((int) rooms.count());
        }
        applyRoom(room, input);
        return toDetail(rooms.save(room));
    }

    public RoomDetail updateRoom(long id, RoomInput input) {
        Room room = findRoom(id);
        applyRoom(room, input);
        return toDetail(rooms.saveAndFlush(room));
    }

    public void deleteRoom(long id) {
        rooms.delete(findRoom(id));
    }

    // ---------- Werke ----------

    @Transactional(readOnly = true)
    public ArtworkDto getWork(long id) {
        return toDto(findWork(id));
    }

    public ArtworkDto createWork(long roomId, ArtworkInput input) {
        Room room = findRoom(roomId);
        Artwork work = new Artwork();
        work.setRoom(room);
        work.setPosition(input.position() == null ? room.getWorks().size() : input.position());
        applyWork(work, input);
        room.getWorks().add(work);
        return toDto(works.save(work));
    }

    public ArtworkDto updateWork(long id, ArtworkInput input) {
        Artwork work = findWork(id);
        if (input.roomId() != null && !input.roomId().equals(work.getRoom().getId())) {
            Room target = findRoom(input.roomId());
            work.getRoom().getWorks().remove(work);
            work.setRoom(target);
            target.getWorks().add(work);
        }
        if (input.position() != null) {
            work.setPosition(input.position());
        }
        applyWork(work, input);
        return toDto(works.saveAndFlush(work));
    }

    public void deleteWork(long id) {
        Artwork work = findWork(id);
        work.getRoom().getWorks().remove(work);
        works.delete(work);
    }

    // ---------- Hilfen ----------

    private Room findRoom(long id) {
        return rooms.findById(id).orElseThrow(() -> new NotFoundException("Raum"));
    }

    private Artwork findWork(long id) {
        return works.findById(id).orElseThrow(() -> new NotFoundException("Werk"));
    }

    private void applyRoom(Room room, RoomInput input) {
        if (input.background().type() == BackgroundType.IMAGE && !images.exists(input.background().imageId())) {
            throw new BadRequestException("Hintergrundbild existiert nicht");
        }
        room.setTitle(input.title().trim());
        room.setDescription(blankToNull(input.description()));
        if (input.position() != null) {
            room.setPosition(input.position());
        }
        room.setMood(input.mood());
        room.setBackground(input.background().toEntity());
    }

    private void applyWork(Artwork work, ArtworkInput input) {
        List<UUID> imageIds = input.imageIds() == null ? List.of() : input.imageIds();
        for (UUID imageId : imageIds) {
            if (!images.exists(imageId)) {
                throw new BadRequestException("Bild " + imageId + " existiert nicht");
            }
        }
        work.setTitle(input.title().trim());
        work.setDescription(blankToNull(input.description()));
        work.setMaterial(blankToNull(input.material()));
        work.setTechnique(blankToNull(input.technique()));
        work.setDimensions(blankToNull(input.dimensions()));
        work.setYear(blankToNull(input.year()));
        work.getImageIds().clear();
        work.getImageIds().addAll(imageIds.stream().distinct().toList());
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }

    private static RoomSummary toSummary(Room r) {
        UUID preview = r.getWorks().stream()
                .flatMap(w -> w.getImageIds().stream())
                .findFirst().orElse(null);
        return new RoomSummary(r.getId(), r.getTitle(), r.getDescription(), r.getPosition(), r.getMood(),
                BackgroundDto.of(r.getBackground()), r.getWorks().size(), preview);
    }

    private static RoomDetail toDetail(Room r) {
        return new RoomDetail(r.getId(), r.getTitle(), r.getDescription(), r.getPosition(), r.getMood(),
                BackgroundDto.of(r.getBackground()), r.getWorks().stream().map(ExhibitionService::toDto).toList());
    }

    private static ArtworkDto toDto(Artwork w) {
        return new ArtworkDto(w.getId(), w.getRoom().getId(), w.getTitle(), w.getDescription(), w.getMaterial(),
                w.getTechnique(), w.getDimensions(), w.getYear(), w.getPosition(), List.copyOf(w.getImageIds()));
    }
}
