module.exports = { appId: 'bh.yousif.souqmanama', productName: 'Souq Manama', copyright: 'يوسف الحايكي', directories: { output: 'dist', buildResources: 'res' }, files: ['main.js', 'preload.js', 'icon.png', 'game/**/*', 'package.json'], electronLanguages: ['ar', 'en-US'], compression: 'maximum',
  publish: [{ provider: 'github', owner: process.env.OWNER || 'OWNER_NOT_SET', repo: process.env.REPO || 'souq-manama', releaseType: 'draft' }],
  electronFuses: { runAsNode: false, enableNodeOptionsEnvironmentVariable: false, enableNodeCliInspectArguments: false, onlyLoadAppFromAsar: true },
  win: { target: [{ target: 'nsis', arch: ['x64'] }], icon: 'res/icon.ico', artifactName: 'Souq-Manama-Setup-${version}.${ext}' },
  nsis: { oneClick: true, perMachine: false, createDesktopShortcut: 'always', shortcutName: 'تاجر سوق المنامة', uninstallDisplayName: 'تاجر سوق المنامة', runAfterFinish: true, deleteAppDataOnUninstall: false, unicode: true } };
