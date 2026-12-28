import { browser } from 'wxt/browser';

type ClickEvent = {
  addListener: (listener: (tab: { id?: number }) => void | Promise<void>) => void;
};

type ExtensionBrowserApi = {
  action?: {
    onClicked: ClickEvent;
  };
  browserAction?: {
    onClicked: ClickEvent;
  };
  sidePanel?: {
    open: (options: { tabId: number }) => Promise<void>;
  };
  sidebarAction?: {
    toggle: () => Promise<void>;
  };
};

export default defineBackground(() => {
  const extensionApi = browser as unknown as ExtensionBrowserApi;

  // Firefox builds use Manifest V2 and expose browser.browserAction.
  // Chromium builds use Manifest V3 and expose browser.action.
  const action = extensionApi.action ?? extensionApi.browserAction;

  action?.onClicked.addListener(async (tab) => {
    if (import.meta.env.FIREFOX) {
      await extensionApi.sidebarAction?.toggle();
      return;
    }

    if (typeof tab.id === 'number') {
      await extensionApi.sidePanel?.open({ tabId: tab.id });
    }
  });
});
