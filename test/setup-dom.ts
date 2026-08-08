class MockElement {
  tagName: string;
  children: MockElement[] = [];
  attributes: Record<string, string> = {};
  dataset: Record<string, string> = {};
  textContent = "";
  parentNode: MockElement | null = null;
  style: Record<string, string> = {};

  constructor(tagName: string) {
    this.tagName = tagName.toUpperCase();
  }

  setAttribute(name: string, value: string) {
    this.attributes[name] = value;
    if (name.startsWith("data-")) {
      const key = name.slice(5).replace(/-([a-z])/g, (_match, letter: string) => letter.toUpperCase());
      this.dataset[key] = value;
    }
  }

  getAttribute(name: string) {
    if (name.startsWith("data-")) {
      const key = name.slice(5).replace(/-([a-z])/g, (_match, letter: string) => letter.toUpperCase());
      return this.dataset[key] ?? null;
    }
    return this.attributes[name] ?? null;
  }

  removeAttribute(name: string) {
    delete this.attributes[name];
    if (name.startsWith("data-")) {
      const key = name.slice(5).replace(/-([a-z])/g, (_match, letter: string) => letter.toUpperCase());
      delete this.dataset[key];
    }
  }

  appendChild(child: MockElement) {
    child.parentNode = this;
    this.children.push(child);
    return child;
  }

  private matchesSelector(element: MockElement, selector: string) {
    const selectorParts = selector.split("[");
    const base = selectorParts[0]?.trim();
    const attrPart = selectorParts[1]?.replace(/\]$/, "");

    if (base && base !== "g.pref-cell") {
      return false;
    }

    const hasClass = !base || base === "g.pref-cell";
    if (!hasClass) return false;

    if (!attrPart) return true;

    const [attrName, attrValue] = attrPart.split("=");
    if (!attrName || !attrValue) return false;

    const normalizedValue = attrValue.replace(/^['"]|['"]$/g, "");
    return element.getAttribute(attrName) === normalizedValue;
  }

  querySelector(selector: string) {
    if (selector === "g.pref-cell") {
      return this.children.find((child) => child.tagName === "G") ?? null;
    }

    return this.children.find((child) => this.matchesSelector(child, selector)) ?? null;
  }

  querySelectorAll(selector: string) {
    if (selector === "g.pref-cell") {
      return this.children.filter((child) => child.tagName === "G");
    }
    if (selector === "rect") {
      return this.children.filter((child) => child.tagName === "RECT");
    }
    if (selector === "text") {
      return this.children.filter((child) => child.tagName === "TEXT");
    }
    return this.children.filter((child) => this.matchesSelector(child, selector));
  }

  addEventListener() {}
  classList = {
    toggle: () => {},
  };
  getElementsByTagName = () => [];
}

class MockDocument {
  documentElement = new MockElement("html");
  createElement(tagName: string) {
    return new MockElement(tagName);
  }
  createElementNS(_ns: string, tagName: string) {
    return new MockElement(tagName);
  }
  querySelectorAll() {
    return [];
  }
  querySelector() {
    return null;
  }
  getElementById() {
    return null;
  }
}

const document = new MockDocument();

Object.assign(globalThis, {
  window: {},
  document,
  HTMLElement: MockElement,
  SVGElement: MockElement,
  Element: MockElement,
  Node: MockElement,
  HTMLSelectElement: MockElement,
  HTMLInputElement: MockElement,
  Event: class {},
  CustomEvent: class {},
  KeyboardEvent: class {},
  URL: URL,
  URLSearchParams: URLSearchParams,
});
