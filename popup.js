async function getCurrentTab() {
    const tabs = await chrome.tabs.query({
        active: true,
        currentWindow: true
    });

    return tabs[0];
}

async function loadCookies() {

    const tab = await getCurrentTab();

    const url = new URL(tab.url);

    chrome.cookies.getAll({
        domain: url.hostname
    }, cookies => {

        const list = document.getElementById("cookieList");
        list.innerHTML = "";

        cookies.forEach(cookie => {

            const div = document.createElement("div");
            div.className = "cookie";

            div.innerHTML = `
                <strong>${cookie.name}</strong><br>
                <input value="${cookie.value}" id="v-${cookie.name}">
                <button>Edit</button>
                <button>Delete</button>
            `;

            const buttons = div.querySelectorAll("button");

            // Edit
            buttons[0].onclick = () => {

                const value =
                    document.getElementById(`v-${cookie.name}`).value;

                chrome.cookies.set({
                    url: tab.url,
                    name: cookie.name,
                    value: value,
                    path: cookie.path,
                    secure: cookie.secure,
                    httpOnly: cookie.httpOnly,
                    sameSite: cookie.sameSite,
                    expirationDate: cookie.expirationDate
                }, loadCookies);

            };

            // Delete
            buttons[1].onclick = () => {

                chrome.cookies.remove({
                    url: tab.url,
                    name: cookie.name
                }, loadCookies);

            };

            list.appendChild(div);

        });

    });

}

loadCookies();