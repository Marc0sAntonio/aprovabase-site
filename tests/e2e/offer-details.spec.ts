import { expect, test } from "@playwright/test";

test("mostra preço anterior opcional nos cards e na oferta", async ({
  page,
}) => {
  for (const route of [
    "/",
    "/concursos/",
    "/concursos/tribunal/",
    "/ofertas/pacote-completo-analista/",
  ]) {
    await page.goto(route);
    await expect(page.locator("s")).toHaveText("R$ 79,90");
    await expect(
      page.getByLabel("Preço atual: R$ 49,90", { exact: true }),
    ).toBeVisible();
  }
  await page.goto("/ofertas/direito-administrativo/");
  await expect(page.locator("s")).toHaveCount(0);
  await expect(
    page.getByLabel("Preço atual: R$ 29,90", { exact: true }),
  ).toBeVisible();
});

test("mostra conteúdo, cargos e preço da oferta individual", async ({
  page,
}) => {
  await page.goto("/ofertas/direito-administrativo/");

  await expect(
    page.getByRole("heading", { level: 1, name: "Direito Administrativo" }),
  ).toBeVisible();
  await expect(page.getByText("Analista, Técnico")).toBeVisible();
  await expect(page.getByText("R$ 29,90")).toBeVisible();
  await expect(
    page.getByText("Questões comentadas", { exact: true }),
  ).toBeVisible();
});

test("expõe amostra sem cadastro e aponta a compra ao destino Hotmart", async ({
  page,
}) => {
  await page.goto("/ofertas/direito-administrativo/");

  await expect(
    page.getByRole("link", {
      name: "Ver amostra de Direito Administrativo em PDF",
    }),
  ).toHaveAttribute(
    "href",
    "https://cdn.sanity.io/files/aprovabase/test/direito-administrativo.pdf",
  );
  await expect(
    page.getByRole("link", { name: "Comprar pela Hotmart" }),
  ).toHaveAttribute("href", "https://pay.hotmart.com/teste-direito");
});

test("registra início de checkout com a oferta antes de abrir a Hotmart", async ({
  page,
}) => {
  await page.goto("/ofertas/direito-administrativo/");
  await page.evaluate(() => {
    const state = window as typeof window & {
      trackedCheckout?: unknown[];
      ttq?: { track: (...args: unknown[]) => void };
    };
    state.ttq = {
      track: (...args) => {
        state.trackedCheckout = args;
      },
    };
    document
      .querySelector("[data-tiktok-checkout]")
      ?.addEventListener("click", (event) => event.preventDefault());
  });

  await page.getByRole("link", { name: "Comprar pela Hotmart" }).click();
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (window as typeof window & { trackedCheckout?: unknown[] })
            .trackedCheckout,
      ),
    )
    .toEqual([
      "InitiateCheckout",
      {
        content_id: "oferta-direito",
        content_name: "Direito Administrativo",
        content_type: "product",
        currency: "BRL",
        quantity: 1,
        value: 29.9,
      },
    ]);
});

test("registra a visualização da oferta com os dados comerciais", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const state = window as typeof window & {
      trackedViews?: unknown[][];
      ttq?: { track: (...args: unknown[]) => void };
    };
    state.trackedViews = [];
    state.ttq = {
      track: (...args) => state.trackedViews?.push(args),
    };
  });
  await page.goto("/ofertas/direito-administrativo/");

  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (window as typeof window & { trackedViews?: unknown[][] })
            .trackedViews,
      ),
    )
    .toContainEqual([
      "ViewContent",
      {
        content_id: "oferta-direito",
        content_name: "Direito Administrativo",
        content_type: "product",
        currency: "BRL",
        value: 29.9,
      },
    ]);
});

test("lista materiais e amostras do pacote mesmo com venda avulsa arquivada", async ({
  page,
}) => {
  await page.goto("/ofertas/pacote-completo-analista/");

  await expect(
    page.getByRole("heading", { name: "Materiais incluídos" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Direito Administrativo" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Língua Portuguesa" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Ver amostra de Língua Portuguesa em PDF" }),
  ).toBeVisible();
});

test("mantém a página arquivada sem botão de compra", async ({ page }) => {
  await page.goto("/ofertas/lingua-portuguesa/");

  await expect(page.getByText("Oferta indisponível")).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Comprar pela Hotmart" }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: "Consultar ofertas disponíveis" }),
  ).toHaveAttribute("href", "/concursos/tribunal/");
});

test("mostra material sem amostra sem criar um link vazio", async ({
  page,
}) => {
  await page.goto("/ofertas/legislacao-municipal/");

  await expect(
    page.getByRole("heading", { level: 1, name: "Legislação Municipal" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: /Ver amostra/ })).toHaveCount(0);
});

test("mantém leitura, amostras e atendimento nas larguras planejadas", async ({
  page,
}) => {
  for (const width of [360, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/ofertas/pacote-completo-analista/");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      ),
    ).toBe(false);
  }

  await expect(
    page
      .getByRole("main")
      .getByText("Respondemos em até cinco dias úteis.", { exact: true }),
  ).toBeVisible();
});
