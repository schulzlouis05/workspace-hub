module.exports = {
  apps: [
    {
      name: "workspace-hub",
      cwd: __dirname,
      script: "npm",
      args: "start",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
        WORKSPACE_HUB_APP_URL_NEWSLETTER_BUILDER:
          "https://newsletter.louisschulz93.com",
        WORKSPACE_HUB_ALLOW_LOCAL_APP_RUNTIME: "false",
      },
    },
  ],
};
