document.addEventListener("mouseup", () => {
  setTimeout(() => {
    const selectedText = window.getSelection().toString().trim();
    if (selectedText.length > 0) {
      try {
        chrome.runtime.sendMessage({
          type: "TEXT_SELECTED",
          text: selectedText
        });
      } catch (e) {
        console.log("Extension reloaded, please refresh the webpage (F5).");
      }
    }
  }, 50);
});