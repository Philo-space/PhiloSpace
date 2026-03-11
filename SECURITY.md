# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability within the Philo Space application, please do not disclose it publicly!

Instead, please send an email to the security team outlining the vulnerability, how to reproduce it, and the potential impact. We will respond within 48 hours to acknowledge the report and work with you on a timeline for disclosure.

## Periodic Secret Rotation Policy

To ensure the highest level of security, Philo Space enforces a 90-day rotation schedule for all core API keys, including:
- OpenAI API Keys
- Anthropic API Keys
- Together AI API Keys
- Grok API Keys

### Key Rotation Runbook (Zero Downtime)

For zero-downtime key rotation, follow these steps:

1. **Generate**: Log into the provider dashboard (e.g., Anthropic Console) and generate a **new** API key. Do **not** delete the old key yet.
2. **Update Secrets**: Navigate to the production deployment environment (e.g., Vercel, Render) and update the corresponding environment variable (e.g., \`ANTHROPIC_API_KEY\`) to the new key.
3. **Deploy**: Trigger a new production deployment so the new environment variable takes effect across all newly spawned containers/serverless functions.
4. **Verify**: Ensure the new deployment is serving 100% of traffic and that API calls are succeeding using the Philo Space interface or `/api/health` integrations.
5. **Revoke Old Key**: Wait at least 15 minutes to allow all old server instances to close gracefully. Then, return to the provider dashboard and **delete/revoke** the old API key.

### Incident Response (Apparent Compromise)
If an API key is believed to be leaked, immediately revoke the old key and deploy a temporary service disruption notice while following the steps above to inject a new key.
