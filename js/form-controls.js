"use strict";

const customOption = "__otro__";

function choiceControl(label, options, { multiple = false, required = false } = {}) {
  const root = element("fieldset");
  root.className = "choice-field";
  root.append(element("legend", label));
  const choices = element(multiple ? "div" : "select");
  choices.className = multiple ? "choice-options" : "";
  if (!multiple) choices.setAttribute("aria-label", label);
  const customLabel = element("label", multiple ? "Otros valores, uno por línea" : "Valor personalizado");
  const custom = element(multiple ? "textarea" : "input");
  if (multiple) custom.rows = 2;
  customLabel.append(custom);
  root.append(choices, customLabel);

  let available = options;
  const selected = () => multiple
    ? [...choices.querySelectorAll("input:checked")].map((input) => input.value)
    : [choices.value].filter(Boolean);
  const get = () => {
    const values = selected().flatMap((value) => value === customOption
      ? (multiple ? custom.value.split(/\r?\n/) : [custom.value]).map((item) => item.trim()).filter(Boolean)
      : [value]);
    return multiple ? [...new Set(values)] : values[0] ?? "";
  };
  const sync = () => {
    const showing = selected().includes(customOption);
    customLabel.hidden = custom.disabled = !showing;
    custom.required = showing;
    if (!multiple) choices.required = required;
  };
  const set = (value) => {
    const values = Array.isArray(value) ? value : value ? [value] : [];
    const extras = values.filter((item) => !available.includes(item));
    custom.value = extras.join("\n");
    if (multiple) {
      for (const input of choices.querySelectorAll("input")) {
        input.checked = input.value === customOption ? extras.length > 0 : values.includes(input.value);
      }
    } else {
      choices.value = extras.length ? customOption : values[0] ?? "";
    }
    sync();
  };
  const update = (next, value = get()) => {
    available = [...new Set(next)].filter((item) => item && item !== customOption);
    choices.replaceChildren();
    if (!multiple) choices.append(new Option("Selecciona una opción", ""));
    for (const option of [...available, customOption]) {
      const caption = option === customOption ? "Otro" : option;
      if (multiple) {
        const optionLabel = element("label");
        const input = element("input");
        input.type = "checkbox";
        input.value = option;
        optionLabel.append(input, element("span", caption));
        choices.append(optionLabel);
      } else {
        choices.append(new Option(caption, option));
      }
    }
    set(value);
  };
  choices.addEventListener("change", sync);
  update(options, "");
  return { root, get, set, update, focus: () => (multiple ? choices.querySelector("input") : choices).focus() };
}

function monthlyCostControl() {
  const root = element("fieldset");
  root.className = "choice-field";
  root.append(element("legend", "Costo mensual estimado"));
  const amountLabel = element("label", "Monto");
  const amount = element("input");
  amount.type = "number";
  amount.min = "0";
  amount.step = "any";
  amountLabel.append(amount);
  const currency = choiceControl("Moneda", ["USD", "CLP", "EUR"], { required: true });
  const legacy = element("p");
  legacy.className = "field-hint";
  let previous = "";
  const sync = () => {
    amount.required = !previous;
    currency.root.disabled = !!previous && amount.value === "";
    legacy.hidden = !previous;
    legacy.textContent = previous ? `Costo del respaldo anterior: ${previous}. Ingresa un monto para actualizarlo.` : "";
  };
  amount.addEventListener("input", sync);
  root.append(amountLabel, currency.root, legacy);
  return {
    root,
    get: () => amount.value !== "" ? (currency.get() ? `${amount.value} ${currency.get()}` : "") : previous,
    set(value = "") {
      const match = /^(\d+(?:\.\d+)?(?:e[+-]?\d+)?) (.+)$/i.exec(value);
      previous = match ? "" : value;
      amount.value = match?.[1] ?? "";
      currency.set(match?.[2] ?? "");
      sync();
    },
  };
}
