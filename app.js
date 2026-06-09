const BASE_URL =
  "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies";

const dropdowns = document.querySelectorAll(".dropdown select");
const btn = document.querySelector("form button");
const fromCurr = document.querySelector(".from select");
const toCurr = document.querySelector(".to select");
const msg = document.querySelector(".msg");

for (let select of dropdowns) {
  for (let currCode in countryList) {
    let newOption = document.createElement("option");
    newOption.innerText = currCode;
    newOption.value = currCode;
    if (select.name === "from" && currCode === "USD") {
      newOption.selected = "selected";
    } else if (select.name === "to" && currCode === "INR") {
      newOption.selected = "selected";
    }
    select.append(newOption);
  }

  select.addEventListener("change", (evt) => {
    updateFlag(evt.target);
  });

  createCustomDropdown(select);
}

function createCustomDropdown(select) {
  select.classList.add("native-select");

  const customSelect = document.createElement("div");
  customSelect.classList.add("custom-select");

  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.classList.add("custom-select-trigger");
  trigger.innerText = select.value;

  const list = document.createElement("div");
  list.classList.add("custom-select-list");

  for (let option of select.options) {
    const item = document.createElement("button");
    item.type = "button";
    item.classList.add("custom-select-option");
    item.innerText = option.value;
    item.dataset.value = option.value;

    if (option.selected) {
      item.classList.add("selected");
    }

    item.addEventListener("click", () => {
      select.value = option.value;
      trigger.innerText = option.value;
      list.querySelector(".selected")?.classList.remove("selected");
      item.classList.add("selected");
      customSelect.classList.remove("open");
      select.dispatchEvent(new Event("change"));
    });

    list.append(item);
  }

  trigger.addEventListener("click", () => {
    document.querySelectorAll(".custom-select.open").forEach((openSelect) => {
      if (openSelect !== customSelect) {
        openSelect.classList.remove("open");
      }
    });
    customSelect.classList.toggle("open");
  });

  document.addEventListener("click", (evt) => {
    if (!customSelect.contains(evt.target)) {
      customSelect.classList.remove("open");
    }
  });

  customSelect.append(trigger, list);
  select.after(customSelect);
}

const updateExchangeRate = async () => {
  let amount = document.querySelector(".amount input");
  let amtVal = amount.value;
  if (amtVal === "" || amtVal < 1) {
    amtVal = 1;
    amount.value = "1";
  }

  const fromCode = fromCurr.value.toLowerCase();
  const toCode = toCurr.value.toLowerCase();
  const URL = `${BASE_URL}/${fromCode}.json`;

  try {
    let response = await fetch(URL);
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    let data = await response.json();
    let rate = data[fromCode]?.[toCode];
    if (!rate) {
      throw new Error(`Rate not found for ${fromCurr.value} to ${toCurr.value}`);
    }

    let finalAmount = (amtVal * rate).toFixed(2);
    msg.innerText = `${amtVal} ${fromCurr.value} = ${finalAmount} ${toCurr.value}`;
  } catch (error) {
    msg.innerText = "Unable to get exchange rate. Please try again.";
    console.error("Exchange rate error:", error);
  }
};

const updateFlag = (element) => {
  let currCode = element.value;
  let countryCode = countryList[currCode];
  let newSrc = `https://flagsapi.com/${countryCode}/flat/64.png`;
  let img = element.parentElement.querySelector("img");
  img.src = newSrc;
};

btn.addEventListener("click", (evt) => {
  evt.preventDefault();
  updateExchangeRate();
});

window.addEventListener("load", () => {
  updateExchangeRate();
});
