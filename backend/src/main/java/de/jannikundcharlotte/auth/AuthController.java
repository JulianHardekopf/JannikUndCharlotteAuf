package de.jannikundcharlotte.auth;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.context.SecurityContextHolderStrategy;
import org.springframework.security.web.authentication.session.SessionAuthenticationStrategy;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final SecurityContextRepository securityContextRepository;
    private final SessionAuthenticationStrategy sessionAuthenticationStrategy;
    private final AccountUserDetailsService accounts;
    private final SecurityContextHolderStrategy contextHolder = SecurityContextHolder.getContextHolderStrategy();

    public AuthController(AuthenticationManager authenticationManager,
                          SecurityContextRepository securityContextRepository,
                          SessionAuthenticationStrategy sessionAuthenticationStrategy,
                          AccountUserDetailsService accounts) {
        this.authenticationManager = authenticationManager;
        this.securityContextRepository = securityContextRepository;
        this.sessionAuthenticationStrategy = sessionAuthenticationStrategy;
        this.accounts = accounts;
    }

    public record LoginRequest(@NotBlank String username, @NotBlank String password) {
    }

    public record Me(boolean authenticated, String username, String displayName, List<String> sections, boolean admin) {
        static Me anonymous() {
            return new Me(false, null, null, List.of(), false);
        }
    }

    /** Aktueller Login-Status. Setzt nebenbei das XSRF-TOKEN-Cookie. */
    @GetMapping("/me")
    public Me me(Authentication authentication, CsrfToken csrfToken) {
        csrfToken.getToken(); // Token laden, damit das Cookie geschrieben wird
        return toMe(authentication);
    }

    @PostMapping("/login")
    public ResponseEntity<Me> login(@Valid @RequestBody LoginRequest body,
                                    HttpServletRequest request, HttpServletResponse response) {
        Authentication authentication;
        try {
            authentication = authenticationManager.authenticate(
                    UsernamePasswordAuthenticationToken.unauthenticated(body.username().trim(), body.password()));
        } catch (AuthenticationException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Me.anonymous());
        }
        // Session-ID wechseln und CSRF-Token erneuern (Schutz vor Session Fixation)
        sessionAuthenticationStrategy.onAuthentication(authentication, request, response);
        SecurityContext context = contextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        contextHolder.setContext(context);
        securityContextRepository.saveContext(context, request, response);
        return ResponseEntity.ok(toMe(authentication));
    }

    private Me toMe(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return Me.anonymous();
        }
        AccountProperties.Account account = accounts.findAccount(authentication.getName());
        if (account == null) {
            return Me.anonymous();
        }
        List<String> sections = account.effectiveSections().stream().map(Section::key).sorted().toList();
        return new Me(true, account.username(), account.displayNameOrUsername(), sections, account.admin());
    }
}
