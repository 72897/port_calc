(() => {
  const [group, from, to, value, result] = ["unitGroup", "unitFrom", "unitTo", "unitValue", "unitResult"].map((id) =>
    document.getElementById(id)
  );

  function show() {
    try {
      const amount = value.value === "" ? NaN : Number(value.value);
      result.textContent = `= ${Units.convert(amount, group.value, from.value, to.value)} ${to.value}`;
    } catch (error) {
      result.textContent = error.message;
    }
  }

  function changeGroup() {
    const names = Object.keys(Units.GROUPS[group.value]);
    for (const list of [from, to]) list.replaceChildren(...names.map((name) => new Option(name, name)));
    to.value = names[1];
    show();
  }

  group.replaceChildren(...Object.keys(Units.GROUPS).map((name) => new Option(name, name)));
  group.addEventListener("change", changeGroup);
  for (const field of [from, to, value]) field.addEventListener("input", show);
  document.getElementById("unitSwap").addEventListener("click", () => {
    [from.value, to.value] = [to.value, from.value];
    show();
  });
  document.getElementById("unitAns").addEventListener("click", () => {
    value.value = state.ans;
    show();
  });
  changeGroup();
})();
