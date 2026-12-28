import { browser } from 'wxt/browser';

type SidebarApi = {
  toggle: () => Promise<void>;
};

type ExtensionBrowserApi = {
  action?: {
    onClicked: {
      addListener: (listener: (tab: { id?: number }) => void) => void;
    };
  };
  browser_action?: {
    onClicked: {
      addListener: (listener: (tab: { id?: number }) => void) => void;
    };
  };
  sidePanel?: {
    open: (options: { tabId: number }) => Promise<void>;
  };
  sidebarAction?: SidebarApi;
};

export default defineBackground(() => {
  const extensionApi = browser as unknown as ExtensionBrowserApi;
  const action = extensionApi.action ?? extensionApi.browser_action;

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
