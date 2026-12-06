<?php
$translation = "";
$error = "";
$inputText = "";

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $inputText = trim($_POST["text"] ?? "");
    $username = trim($_POST["username"] ?? "admin");
    $password = trim($_POST["password"] ?? "123456");

    if (empty($inputText)) {
        $error = "Please enter text to translate.";
    } else {
        $url = "http://localhost:8080/DarijaTranslator-1.0-SNAPSHOT/api/translate";
        $payload = json_encode(["text" => $inputText]);

        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, $payload);
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            "Content-Type: application/json",
            "Authorization: Basic " . base64_encode("$username:$password")
        ]);

        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);

        if (curl_errno($ch)) {
            $error = "Connection error: " . curl_error($ch);
        } elseif ($httpCode === 401 || $httpCode === 403) {
            $error = "Unauthorized ($httpCode): Check WildFly username/password.";
        } elseif ($httpCode !== 200) {
            $error = "API Error ($httpCode): " . $response;
        } else {
            $data = json_decode($response, true);
            $translation = $data["translation"] ?? "No translation returned.";
        }
        
    }
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>PHP Darija Translator</title>
    <style>
        body { font-family: Arial, sans-serif; max-width: 500px; margin: 40px auto; background: #f4f4f9; padding: 20px; border-radius: 8px; }
        input, textarea, button { width: 100%; padding: 10px; margin: 8px 0; box-sizing: border-box; }
        button { background: #059669; color: white; border: none; font-weight: bold; cursor: pointer; }
        .result { background: #fff; padding: 15px; border-left: 4px solid #059669; margin-top: 15px; }
        .error { color: #dc2626; font-weight: bold; }
    </style>
</head>
<body>
    <h2>🇲🇦 Darija Translator (PHP Client)</h2>
    <form method="POST">
        <input type="text" name="username" placeholder="Username" value="admin" required>
        <input type="password" name="password" placeholder="Password" value="123456" required>
        <textarea name="text" rows="4" placeholder="Enter text to translate..." required><?= htmlspecialchars($inputText) ?></textarea>
        <button type="submit">Translate to Darija</button>
    </form>

    <?php if ($error): ?>
        <p class="error"><?= htmlspecialchars($error) ?></p>
    <?php endif; ?>

    <?php if ($translation): ?>
        <div class="result">
            <strong>Darija Translation:</strong><br><br>
            <?= htmlspecialchars($translation) ?>
        </div>
    <?php endif; ?>
</body>
</html>