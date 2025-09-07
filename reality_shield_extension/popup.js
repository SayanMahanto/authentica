document.addEventListener("DOMContentLoaded", () => {
  const analyzeBtn = document.getElementById("analyzeBtn");
  const resultDiv = document.getElementById("result");

  analyzeBtn.addEventListener("click", async () => {
    // Get the current active tab
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });

    resultDiv.textContent = "Analyzing...";

    // Send a message to the content script to get the page text
    chrome.scripting.executeScript(
      {
        target: { tabId: tab.id },
        function: getPageText,
      },
      async (injectionResults) => {
        // The result from the content script is in injectionResults
        const pageText = injectionResults[0].result;

        if (pageText) {
          try {
            // Send the text to our local backend API
            const response = await fetch("http://127.0.0.1:8000/analyze-text", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ text: pageText.substring(0, 1000) }), // Send first 1000 chars
            });

            const data = await response.json();

            // Display the result
            const trustworthyScore =
              data.scores[data.labels.indexOf("trustworthy")];
            const displayScore = (trustworthyScore * 100).toFixed(0);

            resultDiv.innerHTML = `Trustworthiness Score: <strong>${displayScore}%</strong>`;
          } catch (error) {
            resultDiv.textContent = "Error: Could not connect to the backend.";
            console.error("API Error:", error);
          }
        } else {
          resultDiv.textContent = "Could not extract text from this page.";
        }
      }
    );
  });
});

// This function will be injected into the webpage to get its text
function getPageText() {
  return document.body.innerText;
}
