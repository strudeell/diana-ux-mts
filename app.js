"use strict";

function bindChoices(group, onSelect) {
  const buttons = group.querySelectorAll("button");
  for (const button of buttons) {
    button.addEventListener("click", () => {
      for (const choice of buttons) {
        choice.setAttribute("aria-pressed", String(choice === button));
      }
      onSelect(button);
    });
  }
  group.hidden = false;
}

const projects = document.querySelectorAll("[data-kind]");
const filters = document.querySelector(".filters");
const initialCategory = new URLSearchParams(location.search).get("category");

bindChoices(filters, button => {
  const filter = button.dataset.filter;
  let visible = 0;
  for (const project of projects) {
    project.hidden = filter !== project.dataset.kind;
    if (!project.hidden) visible++;
  }
  document.querySelector("#count").textContent = "Показано проектов — " + visible;
  history.replaceState({ category: filter }, "");
});

const category = history.state?.category ?? initialCategory;
const choices = Array.from(filters.querySelectorAll("button"));
(choices.find(button => button.dataset.filter === category) ?? choices[0]).click();

const results = document.querySelectorAll(".result");
document.querySelector("#after").hidden = true;
bindChoices(document.querySelector(".switch"), button => {
  for (const result of results) {
    result.hidden = result.id !== button.dataset.view;
  }
});

// Без поддержки dialog ссылки открывают те же разделы через CSS :target.
for (const trigger of document.querySelectorAll("[data-dialog]")) {
  const dialog = document.querySelector(trigger.hash);
  if (!dialog.showModal) continue;

  trigger.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    trigger.focus({ preventScroll: true });
    dialog.showModal();
    dialog.scrollTop = 0;
  });

  dialog.querySelector(".close").addEventListener("click", event => {
    if (!dialog.open) return;
    event.preventDefault();
    dialog.close();
  });

  // Не закрываем окно, если человек выделяет текст и отпускает кнопку за его пределами.
  let startedOutside = false;
  dialog.addEventListener("pointerdown", event => {
    startedOutside = event.target === dialog;
  });
  dialog.addEventListener("click", event => {
    if (startedOutside && event.target === dialog) dialog.close();
  });
}
