## Description

<!-- Describe the goal of this PR and the changes being proposed. -->

## Security Checklist

Before assigning a reviewer, please make sure the following checklist is completed:

- [ ] I have reviewed my own code to ensure no secrets or API keys are hardcoded in the diff.
- [ ] User input parameters (req.body, req.query, req.params) are strictly validated with Zod before use.
- [ ] Any new API routes have the appropriate authentication/authorization checks.
- [ ] Meaningful internal errors are caught and normalized before returning generic error messages to the client.
- [ ] Dependencies have not been unnecessarily expanded (or I've checked them for security implications).

## Related Issues

<!-- Mention any related issues here, e.g., "Fixes #123" -->
