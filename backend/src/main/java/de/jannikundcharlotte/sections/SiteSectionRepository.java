package de.jannikundcharlotte.sections;

import de.jannikundcharlotte.auth.Section;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SiteSectionRepository extends JpaRepository<SiteSection, Section> {
}
