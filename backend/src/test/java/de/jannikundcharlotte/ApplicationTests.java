package de.jannikundcharlotte;

import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import javax.imageio.ImageIO;
import java.awt.Color;
import java.awt.Graphics2D;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.HashMap;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ApplicationTests {

    @Autowired
    MockMvc mvc;

    @DynamicPropertySource
    static void uploadDir(DynamicPropertyRegistry registry) throws Exception {
        Path dir = Files.createTempDirectory("jcauf-uploads");
        registry.add("app.storage.local-dir", dir::toString);
    }

    /** Hält die Cookies (Session und XSRF-TOKEN) wie ein Browser. */
    private final class Client {
        final Map<String, String> cookies = new HashMap<>();

        Client() throws Exception {
            send(get("/api/auth/me"));
            assertThat(cookies).containsKey("XSRF-TOKEN");
        }

        /** Hängt Cookies und CSRF-Header an eine Anfrage. */
        MockHttpServletRequestBuilder with(MockHttpServletRequestBuilder b) {
            cookies.forEach((name, value) -> b.cookie(new Cookie(name, value)));
            String csrf = cookies.get("XSRF-TOKEN");
            if (csrf != null) {
                b.header("X-XSRF-TOKEN", csrf);
            }
            return b;
        }

        /** Schickt eine Anfrage ab und übernimmt gesetzte bzw. gelöschte Cookies. */
        MvcResult send(MockHttpServletRequestBuilder b) throws Exception {
            MvcResult r = mvc.perform(with(b)).andReturn();
            for (Cookie c : r.getResponse().getCookies()) {
                if (c.getMaxAge() == 0 || c.getValue() == null || c.getValue().isEmpty()) {
                    cookies.remove(c.getName());
                } else {
                    cookies.put(c.getName(), c.getValue());
                }
            }
            return r;
        }

        int login(String user, String password) throws Exception {
            int status = send(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                    .content("{\"username\":\"" + user + "\",\"password\":\"" + password + "\"}"))
                    .getResponse().getStatus();
            if (!cookies.containsKey("XSRF-TOKEN")) {
                send(get("/api/auth/me"));
            }
            return status;
        }
    }

    private static final String RECIPE = """
            {"title":"Shakshuka","description":"Eier in Tomatensoße","servings":2,"durationMinutes":30,
             "ingredients":[{"amount":"4","name":"Eier"},{"amount":"1 Dose","name":"Tomaten"}],
             "steps":["Soße kochen","Eier hinein"],"tags":["Frühstück","Vegetarisch"]}
            """;

    @Test
    void readingIsPublic() throws Exception {
        mvc.perform(get("/api/recipes")).andExpect(status().isOk());
        mvc.perform(get("/api/rooms")).andExpect(status().isOk());
        mvc.perform(get("/api/sections/cookbook")).andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Janniks Kochbuch"));
    }

    @Test
    void writingRequiresLoginAndCsrf() throws Exception {
        // ohne CSRF-Token
        mvc.perform(post("/api/recipes").contentType(MediaType.APPLICATION_JSON).content(RECIPE))
                .andExpect(status().isForbidden());
        // mit CSRF, aber ohne Login
        Client anon = new Client();
        mvc.perform(anon.with(post("/api/recipes")).contentType(MediaType.APPLICATION_JSON).content(RECIPE))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void wrongPasswordIsRejected() throws Exception {
        assertThat(new Client().login("jannik", "falsch")).isEqualTo(401);
    }

    @Test
    void eachUserEditsOnlyOwnSection() throws Exception {
        Client jannik = new Client();
        assertThat(jannik.login("jannik", "test")).isEqualTo(200);
        mvc.perform(jannik.with(post("/api/recipes")).contentType(MediaType.APPLICATION_JSON).content(RECIPE))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.tags[0]").value("frühstück"));
        mvc.perform(get("/api/recipes").param("tag", "vegetarisch"))
                .andExpect(jsonPath("$[0].title").value("Shakshuka"));
        mvc.perform(get("/api/recipes").param("q", "tomaten"))
                .andExpect(jsonPath("$[0].title").value("Shakshuka"));

        String room = """
                {"title":"Seladon","mood":"COOL","background":{"type":"GRADIENT","color1":"#dde8e4","color2":"#b9cfc8","angle":120}}
                """;
        mvc.perform(jannik.with(post("/api/rooms")).contentType(MediaType.APPLICATION_JSON).content(room))
                .andExpect(status().isForbidden());

        Client charlotte = new Client();
        assertThat(charlotte.login("charlotte", "test")).isEqualTo(200);
        mvc.perform(charlotte.with(post("/api/rooms")).contentType(MediaType.APPLICATION_JSON).content(room))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.background.type").value("GRADIENT"));
        mvc.perform(charlotte.with(post("/api/recipes")).contentType(MediaType.APPLICATION_JSON).content(RECIPE))
                .andExpect(status().isForbidden());
        mvc.perform(charlotte.with(put("/api/sections/cookbook")).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"x\",\"mood\":\"WARM\",\"background\":{\"type\":\"COLOR\",\"color1\":\"#ffffff\"}}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void invalidBackgroundColorIsRejected() throws Exception {
        Client charlotte = new Client();
        charlotte.login("charlotte", "test");
        mvc.perform(charlotte.with(put("/api/sections/exhibition")).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"x\",\"mood\":\"WARM\",\"background\":{\"type\":\"COLOR\",\"color1\":\"red;}\"}}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void imageUploadIsResizedAndServed() throws Exception {
        Client charlotte = new Client();
        charlotte.login("charlotte", "test");

        BufferedImage img = new BufferedImage(3000, 1500, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = img.createGraphics();
        g.setColor(new Color(180, 120, 90));
        g.fillRect(0, 0, 3000, 1500);
        g.dispose();
        ByteArrayOutputStream png = new ByteArrayOutputStream();
        ImageIO.write(img, "png", png);

        MvcResult r = mvc.perform(charlotte.with(multipart("/api/images")
                        .file(new MockMultipartFile("file", "vase.png", "image/png", png.toByteArray()))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.width").value(2000))
                .andExpect(jsonPath("$.height").value(1000))
                .andReturn();
        String url = com.jayway.jsonpath.JsonPath.read(r.getResponse().getContentAsString(), "$.thumbUrl");

        MvcResult thumb = mvc.perform(get(url)).andExpect(status().isOk())
                .andExpect(header().string("Content-Type", "image/jpeg")).andReturn();
        BufferedImage t = ImageIO.read(new java.io.ByteArrayInputStream(thumb.getResponse().getContentAsByteArray()));
        assertThat(t.getWidth()).isEqualTo(640);

        // Kein Bild
        mvc.perform(charlotte.with(multipart("/api/images")
                        .file(new MockMultipartFile("file", "x.png", "image/png", "kein bild".getBytes()))))
                .andExpect(status().isBadRequest());
    }

    @Test
    void spaRoutesServeIndexOrNotFoundForApi() throws Exception {
        mvc.perform(get("/api/gibtsnicht")).andExpect(status().isNotFound());
    }
}
