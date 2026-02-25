export const paths = {
  home: {
    getHref: () => '/'
  },

  auth: {
    signup: (redirectTo?: string | null | undefined) =>
      `/signup${redirectTo ? `?redirectTo=${encodeURIComponent(redirectTo)}` : ''}`,

    login: (redirectTo?: string | null | undefined) =>
      `/login${redirectTo ? `?redirectTo=${encodeURIComponent(redirectTo)}` : ''}`,

    signupSuccess: () => `/signup/success`,
    forgotPassword: () => `/forgot-password`,
    verifyEmail: (token?: string) =>
      token ? `/verify-email/${token}` : `/verify-email/`
  },

  dashboard: {
    overview: {
      root: () => '/'
    },
    wallets: {
      root: () => '/wallets',
      fund: () => `${paths.dashboard.wallets.root()}/fund`,
      details: (id: string) => `${paths.dashboard.wallets.root()}/${id}`
    },
    customers: {
      root: () => '/customers',
      details: (id: string) => `${paths.dashboard.customers.root()}/${id}`,
      add: () => `${paths.dashboard.customers.root()}/add`
    },
    invoices: {
      root: () => '/invoices',
      details: (id: string) => `${paths.dashboard.invoices.root()}/${id}`,
      create: () => `${paths.dashboard.invoices.root()}/create`,
      edit: (id: string) => `${paths.dashboard.invoices.root()}/${id}/edit`,
      createCommercial: () =>
        `${paths.dashboard.invoices.root()}/create/commercial`
    },
    payments: {
      root: () => '/payments',
      details: (id: string) => `${paths.dashboard.payments.root()}/${id}`,
      sendMoney: () => `${paths.dashboard.payments.root()}/send-money`
    },
    tasks: {
      root: () => '/tasks',
      details: (id: string) => `${paths.dashboard.tasks.root()}/${id}`,
      add: () => `${paths.dashboard.tasks.root()}/add`
    },
    vendors: {
      root: () => '/vendors',
      details: (id: string) => `${paths.dashboard.vendors.root()}/${id}`,
      add: () => `${paths.dashboard.vendors.root()}/add`
    },
    dealroom: {
      root: () => '/dealroom',
      buy: {
        root: () => '/buy',
        request: () => `${paths.dashboard.dealroom.buy.root()}/request`,
        upload: () => `${paths.dashboard.dealroom.buy.root()}/request/upload`
      },
      sell: {
        root: () => '/sell'
      }
    },
    tradeFinance: {
      root: () => '/trade-finance',
      details: (id: string) => `${paths.dashboard.tradeFinance.root()}/${id}`
    },
    settings: {
      root: () => '/settings',
      business: () => `${paths.dashboard.settings.root()}/business`,
      personal: () => `${paths.dashboard.settings.root()}/personal`,
      verification: () => `${paths.dashboard.settings.root()}/verification`
    }
  },

  public: {
    privacy: () => 'www.privacy',
    terms: () => 'www.terms',
    chat: () => 'chat'
  }
} as const;
