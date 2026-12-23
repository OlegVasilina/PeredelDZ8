/*global document, window, history, location, localStorage, fetch, FormData */
(function () {
    "use strict";
    const popup = document.getElementById("popup");
    const form = document.getElementById("feedback");
    const status = document.getElementById("status");
    const send = document.getElementById("send");
    const key = "feedbackDraft";
    const fields = Array.from(form.querySelectorAll("input, textarea"));

    function save() {
        const data = {};
        fields.forEach(function (field) {
            data[field.name] = field.type === "checkbox" ? field.checked : field.value;
        });
        localStorage.setItem(key, JSON.stringify(data));
    }

    function restore() {
        const data = JSON.parse(localStorage.getItem(key) || "{}");
        fields.forEach(function (field) {
            if (field.type === "checkbox") {
                field.checked = data[field.name] === true;
            } else {
                field.value = data[field.name] || "";
            }
        });
    }

    function syncPopup() {
        if (location.hash === "#feedback") {
            if (!popup.open) {
                popup.showModal();
            }
        } else if (popup.open) {
            popup.close();
        }
    }

    function closePopup() {
        if (history.state && history.state.feedback) {
            history.back();
        } else {
            history.replaceState(null, "", location.pathname + location.search);
            syncPopup();
        }
    }

    document.getElementById("open").addEventListener("click", function () {
        history.pushState({feedback: true}, "", "#feedback");
        syncPopup();
    });
    document.getElementById("close").addEventListener("click", closePopup);
    popup.addEventListener("cancel", function (event) {
        event.preventDefault();
        closePopup();
    });
    window.addEventListener("popstate", syncPopup);
    form.addEventListener("input", save);
    form.addEventListener("submit", async function (event) {
        event.preventDefault();
        send.disabled = true;
        status.textContent = "Отправка...";
        try {
            if (form.action.includes("YOUR_FORM_ID")) {
                throw new Error("Укажите ID формы Formcarry.");
            }
            const response = await fetch(form.action, {
                method: "POST",
                headers: {Accept: "application/json"},
                body: new FormData(form)
            });
            if (!response.ok) {
                throw new Error("Ошибка сервера.");
            }
            form.reset();
            localStorage.removeItem(key);
            status.textContent = "Сообщение успешно отправлено!";
        } catch (error) {
            status.textContent = "Не удалось отправить. " + error.message;
        } finally {
            send.disabled = false;
        }
    });
    restore();
    syncPopup();
}());
