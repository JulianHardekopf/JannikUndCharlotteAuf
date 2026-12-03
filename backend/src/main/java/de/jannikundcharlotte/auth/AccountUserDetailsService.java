package de.jannikundcharlotte.auth;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

/** Liefert die festen Accounts aus {@link AccountProperties} an Spring Security. */
@Service
public class AccountUserDetailsService implements UserDetailsService {

    private static final Logger log = LoggerFactory.getLogger(AccountUserDetailsService.class);

    private final Map<String, AccountProperties.Account> accounts;

    public AccountUserDetailsService(AccountProperties properties) {
        this.accounts = properties.accounts().stream()
                .collect(Collectors.toMap(a -> normalize(a.username()), Function.identity()));
        if (accounts.isEmpty()) {
            log.warn("Es sind keine Accounts konfiguriert (APP_ACCOUNTS_0_USERNAME ...). Niemand kann sich anmelden.");
        } else {
            log.info("Konfigurierte Accounts: {}", accounts.keySet());
        }
    }

    @Override
    public UserDetails loadUserByUsername(String username) {
        AccountProperties.Account account = findAccount(username);
        if (account == null) {
            throw new UsernameNotFoundException("Unbekannter Benutzer");
        }
        List<GrantedAuthority> authorities = new ArrayList<>();
        for (Section section : account.effectiveSections()) {
            authorities.add(new SimpleGrantedAuthority("ROLE_" + section.role()));
        }
        if (account.admin()) {
            authorities.add(new SimpleGrantedAuthority("ROLE_ADMIN"));
        }
        return User.withUsername(account.username())
                .password(account.passwordHash())
                .authorities(authorities)
                .build();
    }

    public AccountProperties.Account findAccount(String username) {
        return username == null ? null : accounts.get(normalize(username));
    }

    private static String normalize(String username) {
        return username.trim().toLowerCase(Locale.ROOT);
    }
}
