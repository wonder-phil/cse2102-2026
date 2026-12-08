import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Random;

public class RandomizedTimeoutClient {
    
    // 1. Create two distinct clients with different connection timeouts
    private static final HttpClient client2Sec = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(2))
            .build();

    private static final HttpClient client4Sec = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(4))
            .build();

    private static final Random random = new Random();

    public static void main(String[] args) {
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create("http://localhost:5001/do/work"))
                .GET()
                .build();

        // 2. Randomly pick which client to use for this execution
        HttpClient chosenClient = random.nextBoolean() ? client2Sec : client4Sec;
        
        boolean is2Sec = (chosenClient == client2Sec);
        System.out.println("Sending request with a " + (is2Sec ? "2-second" : "4-second") + " connection timeout...");

        try {
            HttpResponse<String> response = chosenClient.send(
                    request, 
                    HttpResponse.BodyHandlers.ofString()
            );
            System.out.println("SUCCESS: Status code " + response.statusCode());
        } catch (Exception e) {
            System.out.println("TIMED OUT / FAILED: " + e.getClass().getSimpleName() + " - " + e.getMessage());
        }
    }
}