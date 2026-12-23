// The complete, crawlable brand document paints before client code loads.
// User input can start that load immediately; ordinary links work natively.
function bootBrandCatalog() {
  const root = document.getElementById("root");
  if (!root) return;
  let ready = false;
  let touched = false;
  let loading: Promise<void> | undefined;
  const pending: (() => void)[] = [];
  const input = () => root.querySelector<HTMLInputElement>("#brand-query");
  const status = (message: string, error = false) => {
    document.getElementById("brand-boot-status")?.remove();
    const node = document.createElement("p");
    node.id = "brand-boot-status";
    node.className = "aca-brand-notice";
    node.setAttribute("role", error ? "alert" : "status");
    node.textContent = message;
    if (error) {
      const retry = document.createElement("button");
      retry.type = "button";
      retry.textContent = "Повторить";
      retry.onclick = () => void start(true);
      node.append(" ", retry);
    }
    root.querySelector(".aca-brand-controls")?.after(node);
  };
  function start(visible = false): Promise<void> {
    if (ready) return Promise.resolve();
    if (visible) status("Загружаем каталог…");
    return (loading ||= import("./brand-client")
      .then(async client => {
        document.getElementById("brand-boot-status")?.remove();
        await client.mountBrandCatalog(touched ? input()?.value : undefined);
        ready = true;
        for (const [name, handler] of listeners)
          root!.removeEventListener(name, handler, true);
        for (const action of pending.splice(0)) action();
      })
      .catch(() => {
        loading = undefined;
        status("Не удалось загрузить каталог.", true);
      }));
  }
  const listeners: [string, EventListener][] = [
    ["focusin", () => void start()],
    [
      "input",
      event => {
        if (event.target === input()) touched = true;
        void start();
      },
    ],
    [
      "submit",
      event => {
        if (!(event.target instanceof HTMLFormElement)) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        pending.push(() =>
          root
            .querySelector<HTMLFormElement>("#catalog-search")
            ?.requestSubmit()
        );
        void start(true);
      },
    ],
    [
      "click",
      event => {
        const anchor = (event.target as Element).closest<HTMLAnchorElement>(
          "a[href]"
        );
        const control = anchor?.closest(".aca-brand-filters,.aca-pagination");
        if (anchor && control) {
          const url = new URL(anchor.href);
          const reset = control.matches(".aca-brand-filters")
            ? ["type", "category", "page"]
            : ["page"];
          new URLSearchParams(location.search).forEach((value, key) => {
            if (!reset.includes(key) && !url.searchParams.has(key))
              url.searchParams.set(key, value);
          });
          anchor.href = url.href;
          const mouse = event as MouseEvent;
          if (mouse.ctrlKey || mouse.metaKey || mouse.shiftKey || mouse.altKey)
            return;
          event.preventDefault();
          event.stopImmediatePropagation();
          history.pushState(null, "", url);
          void start(true);
          return;
        }
        const button = (event.target as Element).closest<HTMLButtonElement>(
          "button"
        );
        if (
          !button ||
          button.type === "submit" ||
          button.closest("#brand-boot-status")
        )
          return;
        event.preventDefault();
        event.stopImmediatePropagation();
        const label = button.getAttribute("aria-label");
        const text = button.textContent;
        pending.push(() =>
          Array.from(root.querySelectorAll<HTMLButtonElement>("button"))
            .find(node =>
              label?.startsWith("Корзина:")
                ? node.getAttribute("aria-label")?.startsWith("Корзина:")
                : label
                  ? node.getAttribute("aria-label") === label
                  : node.textContent === text
            )
            ?.click()
        );
        void start(true);
      },
    ],
    [
      "change",
      event => {
        if (!(event.target instanceof HTMLSelectElement)) return;
        event.stopImmediatePropagation();
        const value = event.target.value;
        pending.push(() => {
          const select = root.querySelector<HTMLSelectElement>(
            ".aca-brand-sort select"
          );
          if (select) {
            select.value = value;
            select.dispatchEvent(new Event("change", { bubbles: true }));
          }
        });
        void start(true);
      },
    ],
  ];
  for (const [name, handler] of listeners)
    root.addEventListener(name, handler, true);
  const hero = root.querySelector<HTMLImageElement>(
    ".aca-landing-visual__photo"
  );
  const painted = () =>
    requestAnimationFrame(() => requestAnimationFrame(() => void start()));
  if (hero)
    void hero
      .decode()
      .catch(() => undefined)
      .then(painted);
  else painted();
}
bootBrandCatalog();
