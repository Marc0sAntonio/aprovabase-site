import { expect, test } from "@playwright/test";

test("mostra as ofertas do concurso com resumo, preço e destino", async ({
  page,
}) => {
  await page.goto("/concursos/tribunal/");

  await expect(
    page.getByRole("heading", { level: 1, name: "Tribunal Regional" }),
  ).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(2);
  await expect(page.getByText("R$ 29,90")).toBeVisible();
  await expect(page.getByText("R$ 49,90")).toBeVisible();
  await expect(
    page.getByText("Material individual", { exact: true }),
  ).toHaveCount(0);
  await expect(page.getByText("Pacote", { exact: true })).toBeVisible();
  const cards = page.getByRole("article");
  await expect(cards.nth(0)).toContainText("R$ 49,90");
  await expect(cards.nth(1)).toContainText("R$ 29,90");
  await expect(
    page.getByRole("link", { name: "Ver Direito Administrativo" }),
  ).toHaveAttribute("href", "/ofertas/direito-administrativo/");
});

test("filtra as ofertas compatíveis com o cargo selecionado", async ({
  page,
}) => {
  await page.goto("/concursos/tribunal/");
  await page.getByLabel("Cargo").selectOption("tecnico");

  await expect(
    page.getByRole("heading", { name: "Direito Administrativo" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Pacote completo para Analista" }),
  ).toBeHidden();
  await expect(page).toHaveURL(/\?cargo=tecnico$/);
});

test("restaura a seleção de cargo compartilhada pela URL", async ({ page }) => {
  await page.goto("/concursos/tribunal/?cargo=analista");

  await expect(page.getByLabel("Cargo")).toHaveValue("analista");
  await expect(page.getByRole("article")).toHaveCount(2);
  await expect(page.getByRole("article").nth(0)).toBeVisible();
  await expect(page.getByRole("article").nth(1)).toBeVisible();
});

test("informa quando o cargo não tem oferta e mantém o controle acessível", async ({
  page,
}) => {
  await page.goto("/concursos/tribunal/");
  const roleSelect = page.getByLabel("Cargo");

  await roleSelect.focus();
  await expect(roleSelect).toBeFocused();
  await roleSelect.selectOption("auxiliar");
  await expect(
    page.getByText("Ainda não há ofertas disponíveis para este cargo."),
  ).toBeVisible();
});
