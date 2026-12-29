import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifest: {
    name: 'Sherlock Tube',
    description:
      'Pesquisa, contexto e otimização editorial para criadores de conteúdo no YouTube.',
    permissions: ['tabs'],
    optional_host_permissions: ['https://ai-gateway.kilo.ai/*'],
    action: {
      default_title: 'Abrir Sherlock Tube',
    },
    browser_specific_settings: {
      gecko: {
        id: 'sherlock-tube@sm-projetos',
        strict_min_version: '140.0',
        data_collection_permissions: {
          required: ['none'],
          optional: ['authenticationInfo', 'websiteContent', 'personallyIdentifyingInfo'],
        },
      },
    },
  },
});
