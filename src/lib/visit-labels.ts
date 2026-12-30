// Shared by the tracker and the admin views, including older stored rows.
export function isVisitPath(path: string) {
  return path.startsWith("/") && !path.startsWith("//") && !/[\\\s<>"'`]/.test(path);
}

export function deviceLabel(device: string | null) {
  switch (device) {
    case "MOBILE": return "Ponsel";
    case "DESKTOP": return "Komputer";
    case "TABLET": return "Tablet";
    default: return "Lainnya";
  }
}

export function browserLabel(browser: string | null) {
  switch (browser?.toUpperCase()) {
    case "EDGE": return "Edge";
    case "CHROME": return "Chrome";
    case "FIREFOX": return "Firefox";
    case "SAFARI": return "Safari";
    default: return "Lainnya";
  }
}
