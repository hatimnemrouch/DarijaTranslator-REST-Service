# 🇲🇦 Darija Translator — LLM-Powered RESTful Web Service

An end-to-end, multi-client translation system that translates source text (e.g., English) into **Moroccan Arabic Dialect (Darija)**. The backend is implemented using **Jakarta EE 10 (JAX-RS)** deployed on **WildFly 42**, secured with **HTTP Basic Authentication**, and powered by the **Groq Cloud LLM API**.

---

## 🎥 Demo Video

> **Watch the 5-minute code walkthrough and live demonstration:**  
> 🔗 **[Click here to watch the Demo Video](https://drive.google.com/file/d/1q_nbCZasR3VZh-uFwr5jprE2s0Lx0U-X/view?usp=sharing)**

---

## 🏗️ Technical Architecture (UML)

### 1. Deployment Diagram
Illustrates the physical and logical distribution across client devices, the WildFly 42 application server, and the external Groq Cloud LLM infrastructure.

![Deployment Diagram](docs/deployment.png)

### 2. Class Diagram
Details the Jakarta RESTful web service structure, request DTOs, CORS filtering, and LLM service integration.

![Class Diagram](docs/class.png)

### 3. Sequence Diagram
Shows the end-to-end execution flow from text selection in the Chrome Side Panel through WildFly Basic Authentication to Groq LLM inference.

![Sequence Diagram](docs/sequence.png)

---

## 📂 Project Structure

```text
DarijaTranslator-Project/
├── backend/                     # Jakarta EE 10 / JAX-RS Maven Project (WildFly 42)
├── chrome-extension/            # Manifest V3 Chrome Extension (SidePanel, ContextMenu, Speech-to-Text)
├── php-client/                  # PHP 8.5 Web Client using cURL & Basic Auth
├── python-client/               # Python Desktop GUI Client (Tkinter + requests)
├── react-client/
│   └── DarijaMobile/            # Cross-platform Mobile Client (React Native / Expo)
├── docs/                        # UML Architecture Diagrams (Class, Deployment, Sequence)
└── README.md

***Key Features***
-Jakarta RESTful API (POST /api/translate): Clean JSON request/response contract ({"text": "..."} -> {"translation": "..."}) powered by Groq's high-speed LLM inference.

-Enterprise Security: Protected using Jakarta Security (web.xml + @RolesAllowed) with HTTP Basic Authentication against WildFly's ApplicationRealm, paired with a custom CorsFilter for browser clients.

-Secure Credential Management: API keys are isolated in config.properties (excluded from version control via .gitignore), with a safe config.properties.example template and environment variable fallback.

-Chrome Extension (Manifest V3):

    -Integrated directly in the browser via chrome.sidePanel.

    -Automatic copy-and-paste translation upon mouse text selection (content.js).

    -Right-click context menu integration ("Translate '%s' to Darija").

    -Voice input using Web Speech API (SpeechRecognition).

-Multi-Client Ecosystem: Full interoperability demonstrated across Web (PHP), Desktop (Python Tkinter), and Mobile (React Native).

***Setup & Installation Guide****
1. Backend (Java / WildFly 42)

    Navigate to backend/src/main/resources/ and duplicate config.properties.example as config.properties:
    groq.api.key=YOUR_GROQ_API_KEY
    groq.api.url=[https://api.groq.com/openai/v1/chat/completions](https://api.groq.com/openai/v1/chat/completions)

    Configure a WildFly application user with role USER:
    ./bin/add-user.bat -a -u admin -p 123456 -g USER

    Build the .war package with Maven and deploy to WildFly 42:
    cd backend
    mvn clean package

    Copy target/DarijaTranslator-1.0-SNAPSHOT.war to wildfly-42.0.0.Final/standalone/deployments/ and start the server (standalone.bat -b 0.0.0.0).

2. Chrome Extension (Manifest V3)
    -Open Google Chrome and navigate to chrome://extensions/.

    -Enable Developer mode (top-right toggle).

    -Click Load unpacked and select the chrome-extension/ folder.

    -Highlight any text on a webpage, right-click -> Translate to Darija, or open the Side Panel directly.

3. PHP Web Client
    cd php-client
    php -S localhost:8000
    Open http://localhost:8000 in your browser.

4. Python Desktop Client
    cd python-client
    pip install requests
    python app.py

5. React Native Mobile App
    Update API_URL in react-client/DarijaMobile/App.js with your host machine's local IP address (e.g., http://192.168.1.x:8080/...) if testing on a physical device

    Start the Expo server:
    cd react-client/DarijaMobile
    npm install
    npx expo start

## 🧪 API Testing (Postman)

1. **Method & URL:** `POST` -> `http://localhost:8080/DarijaTranslator-1.0-SNAPSHOT/api/translate`
2. **Headers:** `Content-Type: application/json`
3. **Body (raw JSON):**
   ```json
   {
     "text": "Hello, how are you doing today?"
   }

***Authentication Test Scenarios:

    No Auth / Wrong Credentials: Returns 401 Unauthorized (blocked by WildFly Elytron Basic Auth).

    Basic Auth (admin / 123456): Returns 200 OK with the translated Darija JSON payload ({"translation": "..."}).
