package de.jannikundcharlotte.exhibition;

import de.jannikundcharlotte.exhibition.ExhibitionDtos.ArtworkDto;
import de.jannikundcharlotte.exhibition.ExhibitionDtos.ArtworkInput;
import de.jannikundcharlotte.exhibition.ExhibitionDtos.RoomDetail;
import de.jannikundcharlotte.exhibition.ExhibitionDtos.RoomInput;
import de.jannikundcharlotte.exhibition.ExhibitionDtos.RoomSummary;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
public class ExhibitionController {

    private final ExhibitionService exhibition;

    public ExhibitionController(ExhibitionService exhibition) {
        this.exhibition = exhibition;
    }

    @GetMapping("/rooms")
    public List<RoomSummary> rooms() {
        return exhibition.listRooms();
    }

    @GetMapping("/rooms/{id}")
    public RoomDetail room(@PathVariable long id) {
        return exhibition.getRoom(id);
    }

    @PostMapping("/rooms")
    @ResponseStatus(HttpStatus.CREATED)
    public RoomDetail createRoom(@Valid @RequestBody RoomInput input) {
        return exhibition.createRoom(input);
    }

    @PutMapping("/rooms/{id}")
    public RoomDetail updateRoom(@PathVariable long id, @Valid @RequestBody RoomInput input) {
        return exhibition.updateRoom(id, input);
    }

    @DeleteMapping("/rooms/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteRoom(@PathVariable long id) {
        exhibition.deleteRoom(id);
    }

    @PostMapping("/rooms/{roomId}/works")
    @ResponseStatus(HttpStatus.CREATED)
    public ArtworkDto createWork(@PathVariable long roomId, @Valid @RequestBody ArtworkInput input) {
        return exhibition.createWork(roomId, input);
    }

    @GetMapping("/works/{id}")
    public ArtworkDto work(@PathVariable long id) {
        return exhibition.getWork(id);
    }

    @PutMapping("/works/{id}")
    public ArtworkDto updateWork(@PathVariable long id, @Valid @RequestBody ArtworkInput input) {
        return exhibition.updateWork(id, input);
    }

    @DeleteMapping("/works/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteWork(@PathVariable long id) {
        exhibition.deleteWork(id);
    }
}
