/* =========================================================
   РЕДАКТИРУЙТЕ ЭТОТ ФАЙЛ
   Здесь собраны контакты, ссылки кнопок и данные проектов.
   Главное фото: положите файл в assets/images/elina.jpg
   ========================================================= */

window.SITE_DATA = {
  /* Кнопка «Написать мне» в финальном блоке */
  writeHref: "https://t.me/elina_tugusheva",

  contacts: [
    {
      id: "phone",
      name: "Телефон",
      href: "tel:+79097019233",
      label: "+7-(909)-701-92-33",
      hint: "Звонок или сообщение",
    },
    {
      id: "telegram",
      name: "Telegram",
      href: "https://t.me/elina_tugusheva",
      label: "@elina_tugusheva",
      hint: "Отвечаю в мессенджере",
    },
    {
      id: "email",
      name: "Email",
      href: "mailto:tugusheva_eo@mail.ru",
      label: "tugusheva_eo@mail.ru",
      hint: "Для брифа и документов",
    },
    {
      id: "vk",
      name: "VK",
      href: "https://vk.com/id36561747",
      label: "vk.com/id36561747",
      hint: "Соцсеть",
    },
  ],

  /* Чтобы скрыть контакт — удалите объект из массива contacts */

  /* AI-помощник: provider "local" сейчас, "api" — когда будет бэкенд */
  assistant: {
    provider: "local",
    endpoint: "/api/assistant",
    greeting:
      "Привет! Помогу понять, какой digital-проект подойдет вашей задаче.",
  },

  projects: [
    {
      title: "Сайт кондитера",
      description:
        "Современный сайт-визитка для кондитера с презентацией услуг, портфолио, преимуществами и удобной связью с клиентом.",
      url: "https://elinatugusheva.github.io/MI/",
      image: "assets/images/projects/Лого МИ.jpeg",
      imageAlt: "Превью сайта кондитера",
    },
    {
      title: "Приложение для приема лекарств",
      description:
        "Удобное веб-приложение для планирования приема лекарств, добавления препаратов и напоминаний.",
      url: "https://elinatugusheva.github.io/MedTrack/",
      image: "assets/images/projects/MedTrack.jpeg",
      imageAlt: "Превью приложения для приема лекарств",
    },
  ],
};
