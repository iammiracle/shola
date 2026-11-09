import type {
  SAppNavAttributes,
  SAppWindowAttributes,
  UIModalAttributes,
  UINavMenuAttributes,
  UISaveBarAttributes,
  UITitleBarAttributes,
} from "@shopify/app-bridge-types";

// @shopify/app-bridge-types only augments the global `JSX` namespace, which
// @types/react 19 no longer reads. Re-expose the App Bridge web components on
// `React.JSX` so they typecheck. (`s-page` and the other `s-*` Polaris elements
// come from @shopify/polaris-types, which already targets `React.JSX`.)
declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "s-app-nav": SAppNavAttributes;
      "s-app-window": SAppWindowAttributes;
      "ui-modal": UIModalAttributes;
      "ui-nav-menu": UINavMenuAttributes;
      "ui-save-bar": UISaveBarAttributes;
      "ui-title-bar": UITitleBarAttributes;
    }
  }
}
