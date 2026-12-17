
// หน้าจอ: DOM และ event (CP5–CP6)
// main.ts ไม่มีกฎของระบบเอง ทุกปุ่มเรียกฟังก์ชันใน borrowRules.ts
// ลำดับทุกครั้ง: event → กฎ → saveItems → render

import type { Equipment } from "../types";
import { loadItems, saveItems } from "../data/store";

import {
  listAvailable,
  addItem,
  borrowItem,
  returnItem,
  removeItem
} from "../domain/borrowRules";

// ผู้ยืมของแอปนี้
const USER_ID = "ก้อง";

// ---------- หา element ----------

const list = document.querySelector("#equipment-list");
const summary = document.querySelector("#summary");
const message = document.querySelector("#message");
const form = document.querySelector("#add-form");
const input = document.querySelector("#new-name");

if (list instanceof HTMLUListElement === false) {
  throw new Error("ไม่พบ <ul id=\"equipment-list\">");
}

if (summary instanceof HTMLParagraphElement === false) {
  throw new Error("ไม่พบ <p id=\"summary\">");
}

if (message instanceof HTMLParagraphElement === false) {
  throw new Error("ไม่พบ <p id=\"message\">");
}

if (form instanceof HTMLFormElement === false) {
  throw new Error("ไม่พบ <form id=\"add-form\">");
}

if (input instanceof HTMLInputElement === false) {
  throw new Error("ไม่พบ <input id=\"new-name\">");
}

// ---------- state ----------

let items: Equipment[] = loadItems();

// ---------- แสดงข้อความ ----------

const showMessage = (
  text: string,
  kind: "error" | "info" = "error"
): void => {
  message.textContent = text;
  message.dataset.kind = kind;
  message.hidden = text === "";
};

// ---------- CP5 render ----------

const render = (current: readonly Equipment[]): void => {
  const availableCount = listAvailable(current).length;

  summary.textContent =
    `มีอุปกรณ์ ${current.length} รายการ · ว่าง ${availableCount}`;

  list.replaceChildren();

  for (const item of current) {
    const li = document.createElement("li");

    const span = document.createElement("span");

    if (item.status === "available") {
      span.textContent = `${item.name} · ว่าง`;
    } else {
      span.textContent = `${item.name} · ${item.borrowedBy} ยืม`;
    }

    // ปุ่มยืมหรือคืน
    const actionButton = document.createElement("button");

    if (item.status === "available") {
      actionButton.textContent = "ยืม";
      actionButton.dataset.action = "borrow";
    } else {
      actionButton.textContent = "คืน";
      actionButton.dataset.action = "return";
    }

    actionButton.dataset.id = String(item.id);

    // ปุ่มลบ
    const removeButton = document.createElement("button");

    removeButton.textContent = "ลบ";
    removeButton.dataset.action = "remove";
    removeButton.dataset.id = String(item.id);

    li.append(span, actionButton, removeButton);
    list.append(li);
  }
};

// ---------- CP6 event ----------

// ฟอร์มเพิ่มอุปกรณ์
form.addEventListener("submit", (event) => {
  event.preventDefault();

  try {
    items = addItem(items, input.value);

    saveItems(items);
    render(items);

    input.value = "";

    showMessage("");
  } catch (err) {
    showMessage(
      err instanceof Error ? err.message : "เกิดข้อผิดพลาด"
    );
  }
});

// ปุ่มยืม คืน และลบ (Event Delegation)
list.addEventListener("click", (event) => {
  try {
    const button = event.target;

    if (button instanceof HTMLButtonElement === false) {
      return;
    }

    const id = Number(button.dataset.id);
    const action = button.dataset.action;

    if (Number.isNaN(id)) {
      throw new Error("ไม่พบรหัสอุปกรณ์");
    }

    if (action === "borrow") {
      items = borrowItem(items, id, USER_ID);
    } else if (action === "return") {
      items = returnItem(items, id);
    } else if (action === "remove") {
      items = removeItem(items, id);
    } else {
      return;
    }

    saveItems(items);
    render(items);

    showMessage("");
  } catch (err) {
    showMessage(
      err instanceof Error ? err.message : "เกิดข้อผิดพลาด"
    );
  }
});

// ---------- เริ่มต้นแสดงผล ----------

render(items);
showMessage(`ยืมในชื่อ ${USER_ID}`, "info");
