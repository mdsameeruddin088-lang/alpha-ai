
const status = document.getElementById("status");

document.getElementById("send").addEventListener("click", async () => {
    status.textContent = "Reading webpage...";

    try {
        const [tab] = await chrome.tabs.query({
            active: true,
            lastFocusedWindow: true
        });

        if (!tab || !tab.id || !tab.url ||
            !/^https?:/.test(tab.url)) {
            throw new Error("Open a normal website first.");
        }

        const results = await chrome.scripting.executeScript({
            target: {tabId: tab.id},
            func: () => ({
                title: document.title,
                url: location.href,
                text: (document.body?.innerText || "").slice(0, 60000)
            })
        });

        const page = results[0].result;
        status.textContent = "Sending to ALPHA...";

        const response = await fetch(
            "http://localhost:8765/page",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-Alpha-Token": ALPHA_TOKEN
                },
                body: JSON.stringify(page)
            }
        );

        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Bridge error");

        status.textContent = "Page received by ALPHA!";
    } catch (e) {
        status.textContent = "Error: " + e.message;
    }
});
