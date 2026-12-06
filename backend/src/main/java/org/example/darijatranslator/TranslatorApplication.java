package org.example.darijatranslator;

import jakarta.ws.rs.ApplicationPath;
import jakarta.ws.rs.core.Application;
import jakarta.annotation.security.DeclareRoles;

@ApplicationPath("/api")
@DeclareRoles({"USER", "ADMIN"})
public class TranslatorApplication extends Application {
}