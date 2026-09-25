const select = document.querySelector<HTMLSelectElement>("[data-role-filter]");
const cards = Array.from(
  document.querySelectorAll<HTMLElement>("[data-offer-card]"),
);
const emptyMessage = document.querySelector<HTMLElement>(
  "[data-role-empty-message]",
);

function applyRole(identifier: string, updateUrl: boolean) {
  if (!select || !emptyMessage) return;

  const option = Array.from(select.options).find(
    ({ value }) => value === identifier,
  );
  const normalizedIdentifier = option ? identifier : "";
  const roleId = option?.dataset.roleId ?? "";
  select.value = normalizedIdentifier;

  let visibleOffers = 0;
  for (const card of cards) {
    const roleIds = (card.dataset.roleIds ?? "").split(",").filter(Boolean);
    const visible = !roleId || roleIds.includes(roleId);
    card.hidden = !visible;
    if (visible) visibleOffers += 1;
  }
  emptyMessage.hidden = visibleOffers > 0 || !roleId;

  if (updateUrl) {
    const url = new URL(window.location.href);
    if (normalizedIdentifier) {
      url.searchParams.set("cargo", normalizedIdentifier);
    } else {
      url.searchParams.delete("cargo");
    }
    window.history.replaceState({}, "", url);
  }
}

if (select && emptyMessage) {
  const initialRole =
    new URL(window.location.href).searchParams.get("cargo") ?? "";
  applyRole(initialRole, false);
  select.addEventListener("change", () => applyRole(select.value, true));
}
