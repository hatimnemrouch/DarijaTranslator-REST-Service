package org.example.darijatranslator;

import java.io.InputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Properties;

public class LLMService {

    private static final String GROQ_API_KEY;
    private static final String GROQ_URL;

    static {
        Properties props = new Properties();
        try (InputStream input = LLMService.class.getClassLoader().getResourceAsStream("config.properties")) {
            if (input != null) {
                props.load(input);
            }
        } catch (Exception e) {
            e.printStackTrace();
        }


        String key = props.getProperty("groq.api.key", System.getenv("GROQ_API_KEY"));
        String url = props.getProperty("groq.api.url", "https://api.groq.com/openai/v1/chat/completions");

        if (key == null || key.trim().isEmpty()) {
            throw new IllegalStateException("GROQ_API_KEY is missing in config.properties or environment variables!");
        }

        GROQ_API_KEY = key.trim();
        GROQ_URL = url.trim();
    }

    public String translateToDarija(String textToTranslate) throws Exception {
        String prompt = "Translate the following text to Moroccan Arabic dialect (Darija). " +
                "Return ONLY the translation, nothing else: " + textToTranslate;

        String safePrompt = prompt.replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", " ")
                .replace("\r", " ");

        String jsonBody = "{"
                + "\"model\": \"openai/gpt-oss-120b\","
                + "\"messages\": [{"
                + "  \"role\": \"user\","
                + "  \"content\": \"" + safePrompt + "\""
                + "}],"
                + "\"temperature\": 0.3,"
                + "\"reasoning_effort\": \"low\""
                + "}";

        HttpClient client = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(GROQ_URL))
                .timeout(Duration.ofSeconds(20))
                .header("Content-Type", "application/json")
                .header("Authorization", "Bearer " + GROQ_API_KEY)
                .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                .build();

        HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());

        if (response.statusCode() != 200) {
            throw new RuntimeException("Groq API Error (" + response.statusCode() + "): " + response.body());
        }

        return extractContentFromGroqJson(response.body());
    }

    private String extractContentFromGroqJson(String jsonResponse) {
        String marker = "\"content\":\"";
        int startIndex = jsonResponse.indexOf(marker);

        if (startIndex == -1) {
            marker = "\"content\": \"";
            startIndex = jsonResponse.indexOf(marker);
        }

        if (startIndex == -1) {
            return "Ma 9dertch nfhem jawab Groq";
        }
        startIndex += marker.length();

        int endIndex = startIndex;
        while (endIndex < jsonResponse.length()) {
            if (jsonResponse.charAt(endIndex) == '"' && jsonResponse.charAt(endIndex - 1) != '\\') {
                break;
            }
            endIndex++;
        }

        return jsonResponse.substring(startIndex, endIndex)
                .replace("\\n", " ")
                .replace("\\\"", "\"")
                .trim();
    }
}