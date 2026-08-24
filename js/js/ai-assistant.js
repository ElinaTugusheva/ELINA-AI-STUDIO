(() => {
  const root = document.querySelector("[data-assistant]");
  if (!root) return;

  const data = window.SITE_DATA || {};
  const config = data.assistant || {};
  const writeHref = data.writeHref || "#contact";
  const greeting =
    config.greeting ||
    "Привет! Помогу понять, какой digital-проект подойдет вашей задаче.";

  const panel = root.querySelector("#assistant-panel");
  const toggle = root.querySelector("[data-assistant-toggle]");
  const closeBtn = root.querySelector("[data-assistant-close]");
  const thread = root.querySelector("[data-assistant-thread]");
  const form = root.querySelector("[data-assistant-form]");
  const input = root.querySelector("[data-assistant-input]");
  const history = [];
  let busy = false;

  /* Единый контракт ответа. При подключении API сохраните ту же форму:
     { reply: string, suggestions?: [{ label, href }] } */
  const assistantClient = {
    provider: config.provider === "api" ? "api" : "local",
    endpoint: config.endpoint || "/api/assistant",

    async send({ message, intent, history: chatHistory }) {
      const payload = {
        message,
        intent: intent || null,
        history: chatHistory,
      };

      if (this.provider === "api") {
        return requestFromApi(this.endpoint, payload);
      }

      return replyLocal(payload);
    },
  };

  async function requestFromApi(endpoint, payload) {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(config.headers || {}),
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error("assistant_api_error");
    }

    const json = await response.json();
    return {
      reply: json.reply || json.text || "Не получилось ответить. Напишите Элине напрямую.",
      suggestions: json.suggestions || [],
    };
  }

  function replyLocal({ message, intent }) {
    const key = intent || detectIntent(message);
    const replies = {
      site: {
        reply:
          "Сайт подойдёт, если нужно красиво представить услуги, собрать заявки и выглядеть современно. Обычно начинаем с визитки или лендинга и добавляем ИИ там, где это ускоряет работу.",
        suggestions: [
          { label: "Смотреть квиз", href: "#quiz" },
          { label: "Обсудить сайт", href: writeHref },
        ],
      },
      bot: {
        reply:
          "Бот удобен для Telegram или VK: ответы клиентам, заявки и простые сценарии без лишней нагрузки. Можно сделать отдельно или встроить в сайт.",
        suggestions: [
          { label: "Смотреть квиз", href: "#quiz" },
          { label: "Обсудить бота", href: writeHref },
        ],
      },
      ai: {
        reply:
          "AI-функции помогают, когда нужна умная обработка запросов, генерация текстов или ассистент внутри продукта. Сначала выбираем задачу, потом подключаем модель.",
        suggestions: [
          { label: "Смотреть квиз", href: "#quiz" },
          { label: "Обсудить AI", href: writeHref },
        ],
      },
      unsure: {
        reply:
          "Это нормально — часто идея проясняется в разговоре. Пройдите короткий квиз на сайте или напишите, какая задача сейчас важнее: клиенты, заявки или автоматизация.",
        suggestions: [
          { label: "Пройти квиз", href: "#quiz" },
          { label: "Написать Элине", href: writeHref },
        ],
      },
    };

    return Promise.resolve(
      replies[key] || {
        reply:
          "Могу подсказать по сайту, боту, AI или автоматизации. Выберите кнопку ниже или коротко опишите задачу — дальше обсудим с Элиной.",
        suggestions: [
          { label: "Пройти квиз", href: "#quiz" },
          { label: "Связаться", href: writeHref },
        ],
      }
    );
  }

  function detectIntent(text) {
    const value = String(text || "").toLowerCase();
    if (/(сайт|лендинг|визитк)/.test(value)) return "site";
    if (/(бот|telegram|телеграм|vk)/.test(value)) return "bot";
    if (/(ai|ии|нейро|чат-бот|chatgpt)/.test(value)) return "ai";
    if (/(не знаю|не уверен|выбрать|автоматиз)/.test(value)) return "unsure";
    return "fallback";
  }

  function openPanel() {
    panel.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    if (!thread.childElementCount) {
      appendMessage("bot", greeting);
      history.push({ role: "assistant", content: greeting });
    }
  }

  function closePanel() {
    panel.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    toggle.focus();
  }

  function appendMessage(role, text, suggestions) {
    const bubble = document.createElement("div");
    bubble.className = `assistant__msg assistant__msg--${role === "user" ? "user" : "bot"}`;
    bubble.textContent = text;
    thread.appendChild(bubble);

    if (suggestions && suggestions.length) {
      const links = document.createElement("div");
      links.className = "assistant__quick";
      suggestions.forEach((item) => {
        const link = document.createElement("a");
        link.href = item.href || "#contact";
        link.textContent = item.label;
        if (!String(item.href || "").startsWith("#") && !String(item.href || "").startsWith("mailto:")) {
          link.target = "_blank";
          link.rel = "noopener noreferrer";
        }
        links.appendChild(link);
      });
      thread.appendChild(links);
    }

    thread.scrollTop = thread.scrollHeight;
    return bubble;
  }

  async function ask({ message, intent, userVisible }) {
    if (busy || !message) return;
    busy = true;

    history.push({ role: "user", content: message, intent: intent || null });
    appendMessage("user", userVisible || message);

    const pending = appendMessage("bot", "Думаю…");
    pending.classList.add("is-pending");

    try {
      const result = await assistantClient.send({
        message,
        intent,
        history: history.slice(-8),
      });
      pending.classList.remove("is-pending");
      pending.textContent = result.reply;
      history.push({ role: "assistant", content: result.reply });

      if (result.suggestions && result.suggestions.length) {
        const links = document.createElement("div");
        links.className = "assistant__quick";
        result.suggestions.forEach((item) => {
          const link = document.createElement("a");
          link.href = item.href || "#contact";
          link.textContent = item.label;
          if (!String(item.href || "").startsWith("#") && !String(item.href || "").startsWith("mailto:")) {
            link.target = "_blank";
            link.rel = "noopener noreferrer";
          }
          link.addEventListener("click", () => {
            if (String(item.href || "").startsWith("#")) closePanel();
          });
          links.appendChild(link);
        });
        pending.after(links);
      }
    } catch (error) {
      pending.classList.remove("is-pending");
      pending.textContent =
        "Сейчас локальный ответ недоступен. Напишите Элине напрямую — разберём задачу вместе.";
    } finally {
      busy = false;
      thread.scrollTop = thread.scrollHeight;
    }
  }

  toggle.addEventListener("click", () => {
    if (panel.hidden) openPanel();
    else closePanel();
  });

  closeBtn.addEventListener("click", closePanel);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) closePanel();
  });

  root.querySelectorAll("[data-assistant-intent]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const intent = btn.getAttribute("data-assistant-intent");
      const label = btn.textContent.trim();
      ask({ message: label, intent, userVisible: label });
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const message = (input.value || "").trim();
    if (!message) return;
    input.value = "";
    ask({ message, userVisible: message });
  });
})();
