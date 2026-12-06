package org.example.darijatranslator;

import jakarta.annotation.security.RolesAllowed;
import jakarta.enterprise.context.RequestScoped;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.SecurityContext;

@Path("/translate")
@RequestScoped
public class TranslatorResource {

    private final LLMService llmService = new LLMService();

    @RolesAllowed("USER")
    @POST
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response translate(TranslationRequest request, @Context SecurityContext securityContext) {
        if (securityContext.getUserPrincipal() == null || !securityContext.isUserInRole("USER")) {
            return Response.status(Response.Status.FORBIDDEN)
                    .entity("{\"error\": \"Access forbidden: USER role required\"}")
                    .build();
        }

        if (request == null || request.getText() == null || request.getText().trim().isEmpty()) {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity("{\"error\": \"Text is required\"}")
                    .build();
        }

        try {
            String darijaTranslation = llmService.translateToDarija(request.getText());
            String safeTranslation = darijaTranslation.replace("\"", "\\\"");

            return Response.ok("{\"translation\": \"" + safeTranslation + "\"}").build();

        } catch (Exception e) {
            e.printStackTrace();
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity("{\"error\": \"" + e.getMessage().replace("\"", "'") + "\"}")
                    .build();
        }
    }
}