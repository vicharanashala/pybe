# Execution safety — intake decision

## Change made

The reviewer correctly identified that a Web Worker alone is not an untrusted-code sandbox. The optional full-Python browser mode, its worker and arbitrary learner-code executor have been removed from this intake candidate. An old saved browser-mode preference cannot enable the removed path. Both the loopback standalone service and the shared-runner adapter now dispatch via `request_router.evaluate_request` to the existing guided AST interpreter. Nine reference missions remain supported. User-defined functions and comprehensions are not supported in this guided subset.

The adapter initializes trusted packaged modules in the runner; learner source is passed as data and interpreted by `code_lab.run`. The adapter's module sources must not be supplied by learners. No external Python runtime CDN is needed.

## Limits and remaining maintainer decision

This change removes one unrestricted execution route; it does not certify the AST interpreter, host, or application as a hardened security sandbox. The standalone service is for local review only and binds to loopback. Its existing subprocess timeout is not a comprehensive resource isolation policy. The native host must approve its own worker isolation, origin/network permissions, cancellation, memory/CPU limits, and trusted asset handling before deployment. A real upstream checkout and native tests are still required. Do not re-enable unrestricted execution just to achieve feature parity.

## Regression evidence

`npm run test:all` covers all nine reference missions, guided alternative solutions, rejection of unsupported syntax, unapproved imports, malformed requests, and absence of the removed worker files and UI path. These tests do not establish sandbox security.
