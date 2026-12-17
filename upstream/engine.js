// Generated from OpenCLI f0a9f7d2a4d5f59d7b03d0571075e4d8eaf20fec (Apache-2.0).
var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/interceptor.ts
var interceptor_exports = {};
__export(interceptor_exports, {
  generateInterceptorJs: () => generateInterceptorJs,
  generateReadInterceptedJs: () => generateReadInterceptedJs,
  generateTapInterceptorJs: () => generateTapInterceptorJs
});
function generateInterceptorJs(patternExpr, opts = {}) {
  const arr = opts.arrayName ?? "__opencli_intercepted";
  const guard = opts.patchGuard ?? "__opencli_interceptor_patched";
  const patternVar = `${guard}_pattern`;
  return `
    () => {
      ${DEFINE_HIDDEN}
      ${DISGUISE_FN}

      // Each install owns its buffers. A late response from a previous
      // step can only append to the old buffers, even for the same pattern.
      __defHidden(window, '${arr}', []);
      __defHidden(window, '${arr}_errors', []);
      __defHidden(window, '${patternVar}', ${patternExpr});
      const __checkMatch = (url) => window.${patternVar} && url.includes(window.${patternVar});

      if (!window.${guard}) {
        // \u2500\u2500 Patch fetch \u2500\u2500
        const __origFetch = window.fetch;
        window.fetch = __disguise(async function(...args) {
          const reqUrl = typeof args[0] === 'string' ? args[0]
            : (args[0] && args[0].url) || '';
          const rows = window.${arr};
          const errors = window.${arr}_errors;
          const response = await __origFetch.apply(this, args);
          if (rows === window.${arr} && __checkMatch(reqUrl)) {
            try {
              const clone = response.clone();
              const json = await clone.json();
              rows.push(json);
            } catch(e) { errors.push({ url: reqUrl, error: String(e) }); }
          }
          return response;
        }, 'fetch');

        // \u2500\u2500 Patch XMLHttpRequest \u2500\u2500
        const __XHR = XMLHttpRequest.prototype;
        const __origOpen = __XHR.open;
        const __origSend = __XHR.send;
        __XHR.open = __disguise(function(method, url) {
          Object.defineProperty(this, '__iurl', { value: String(url), writable: true, enumerable: false, configurable: true });
          return __origOpen.apply(this, arguments);
        }, 'open');
        __XHR.send = __disguise(function() {
          if (__checkMatch(this.__iurl)) {
            const rows = window.${arr};
            const errors = window.${arr}_errors;
            this.addEventListener('load', function() {
              if (rows !== window.${arr}) return;
              try {
                rows.push(JSON.parse(this.responseText));
              } catch(e) { errors.push({ url: this.__iurl, error: String(e) }); }
            }, { once: true });
          }
          return __origSend.apply(this, arguments);
        }, 'send');

        __defHidden(window, '${guard}', true);
      }
    }
  `;
}
function generateReadInterceptedJs(arrayName = "__opencli_intercepted") {
  return `
    () => {
      // Drain in place so in-flight responses still reach this step.
      return (window.${arrayName} || []).splice(0);
    }
  `;
}
function generateTapInterceptorJs(patternExpr) {
  return {
    setupVar: `
      let captured;
      let captureResolve;
      const capturePromise = new Promise(r => { captureResolve = r; });
      function capture(value) {
        if (captured !== undefined) return;
        captured = value;
        captureResolve();
      }
      const capturePattern = ${patternExpr};
      ${DISGUISE_FN}
    `,
    capturedVar: "captured",
    promiseVar: "capturePromise",
    resolveVar: "captureResolve",
    fetchPatch: `
      const origFetch = window.fetch;
      const tapFetch = window.fetch = __disguise(async function(...fetchArgs) {
        const resp = await origFetch.apply(this, fetchArgs);
        try {
          const url = typeof fetchArgs[0] === 'string' ? fetchArgs[0]
            : fetchArgs[0] instanceof Request ? fetchArgs[0].url : String(fetchArgs[0]);
          if (capturePattern && url.includes(capturePattern) && captured === undefined) {
            capture(await resp.clone().json());
          }
        } catch {}
        return resp;
      }, 'fetch');
    `,
    xhrPatch: `
      const origXhrOpen = XMLHttpRequest.prototype.open;
      const origXhrSend = XMLHttpRequest.prototype.send;
      const tapOpen = XMLHttpRequest.prototype.open = __disguise(function(method, url) {
        Object.defineProperty(this, '__iurl', { value: String(url), writable: true, enumerable: false, configurable: true });
        return origXhrOpen.apply(this, arguments);
      }, 'open');
      const tapSend = XMLHttpRequest.prototype.send = __disguise(function(body) {
        if (capturePattern && this.__iurl?.includes(capturePattern)) {
          this.addEventListener('load', function() {
            if (captured === undefined) {
              try { capture(this.responseType === 'json' ? this.response : JSON.parse(this.responseText)); } catch {}
            }
          });
        }
        return origXhrSend.apply(this, arguments);
      }, 'send');
    `,
    restorePatch: `
      if (window.fetch === tapFetch) window.fetch = origFetch;
      if (XMLHttpRequest.prototype.open === tapOpen) XMLHttpRequest.prototype.open = origXhrOpen;
      if (XMLHttpRequest.prototype.send === tapSend) XMLHttpRequest.prototype.send = origXhrSend;
    `
  };
}
var DEFINE_HIDDEN, DISGUISE_FN;
var init_interceptor = __esm({
  "src/interceptor.ts"() {
    "use strict";
    DEFINE_HIDDEN = `
      function __defHidden(obj, key, val) {
        try {
          Object.defineProperty(obj, key, { value: val, writable: true, enumerable: false, configurable: true });
        } catch { obj[key] = val; }
      }`;
    DISGUISE_FN = `
      function __disguise(fn, name) {
        const nativeStr = 'function ' + name + '() { [native code] }';
        // Override toString on the instance AND patch Function.prototype.toString
        // to handle Function.prototype.toString.call(fn) bypasses.
        const _origToString = Function.prototype.toString;
        const _patchedFns = window.__dFns || (function() {
          const m = new Map();
          Object.defineProperty(window, '__dFns', { value: m, enumerable: false, configurable: true });
          // Patch Function.prototype.toString once to consult the map
          Object.defineProperty(Function.prototype, 'toString', {
            value: function() {
              const override = m.get(this);
              return override !== undefined ? override : _origToString.call(this);
            },
            writable: true, configurable: true
          });
          return m;
        })();
        _patchedFns.set(fn, nativeStr);
        try { Object.defineProperty(fn, 'name', { value: name, configurable: true }); } catch {}
        return fn;
      }`;
  }
});

// src/registry.ts
import { AsyncLocalStorage } from "node:async_hooks";

// src/errors.ts
var EXIT_CODES = {
  SUCCESS: 0,
  GENERIC_ERROR: 1,
  USAGE_ERROR: 2,
  // Bad arguments / command misuse
  EMPTY_RESULT: 66,
  // No data / not found           (EX_NOINPUT)
  SERVICE_UNAVAIL: 69,
  // Daemon / browser unavailable  (EX_UNAVAILABLE)
  TEMPFAIL: 75,
  // Timeout — try again later     (EX_TEMPFAIL)
  NOPERM: 77,
  // Auth required / permission    (EX_NOPERM)
  CONFIG_ERROR: 78,
  // Missing / invalid config      (EX_CONFIG)
  INTERRUPTED: 130
  // Ctrl-C / SIGINT
};
var CliError = class extends Error {
  /** Machine-readable error code (e.g. 'BROWSER_CONNECT', 'AUTH_REQUIRED') */
  code;
  /** Human-readable hint on how to fix the problem */
  hint;
  /** Unix process exit code — defaults to 1 (generic error) */
  exitCode;
  constructor(code, message, hint, exitCode = EXIT_CODES.GENERIC_ERROR) {
    super(message);
    this.name = new.target.name;
    this.code = code;
    this.hint = hint;
    this.exitCode = exitCode;
  }
};
var TRACE_RECEIPT_SYMBOL = Symbol.for("opencli.traceReceipt");
function attachTraceReceipt(err, receipt) {
  if (!err || typeof err !== "object" && typeof err !== "function") return;
  try {
    Object.defineProperty(err, TRACE_RECEIPT_SYMBOL, {
      value: receipt,
      enumerable: false,
      configurable: true
    });
  } catch {
  }
}
function getTraceReceipt(err) {
  if (!err || typeof err !== "object" && typeof err !== "function") return void 0;
  return err[TRACE_RECEIPT_SYMBOL];
}
var BrowserConnectError = class extends CliError {
  kind;
  constructor(message, hint, kind = "unknown") {
    super("BROWSER_CONNECT", message, hint, EXIT_CODES.SERVICE_UNAVAIL);
    this.kind = kind;
  }
};
var CommandExecutionError = class extends CliError {
  constructor(message, hint) {
    super("COMMAND_EXEC", message, hint, EXIT_CODES.GENERIC_ERROR);
  }
};
var ConfigError = class extends CliError {
  constructor(message, hint) {
    super("CONFIG", message, hint, EXIT_CODES.CONFIG_ERROR);
  }
};
var AuthRequiredError = class extends CliError {
  domain;
  constructor(domain, message, hint) {
    super(
      "AUTH_REQUIRED",
      message ?? `Not logged in to ${domain}`,
      hint ?? `Please open Chrome or Chromium and log in to https://${domain}`,
      EXIT_CODES.NOPERM
    );
    this.domain = domain;
  }
};
var TimeoutError = class extends CliError {
  constructor(label, seconds, hint) {
    super(
      "TIMEOUT",
      `${label} timed out after ${seconds}s`,
      hint ?? "Try again, or increase the global browser command timeout with OPENCLI_BROWSER_COMMAND_TIMEOUT (seconds)",
      EXIT_CODES.TEMPFAIL
    );
  }
};
var ArgumentError = class extends CliError {
  constructor(message, hint) {
    super("ARGUMENT", message, hint, EXIT_CODES.USAGE_ERROR);
  }
};
var SessionBusyError = class extends CliError {
  constructor(message, hint) {
    super("SESSION_BUSY", message, hint, EXIT_CODES.TEMPFAIL);
  }
};
var EmptyResultError = class extends CliError {
  constructor(command, hint) {
    super(
      "EMPTY_RESULT",
      `${command} returned no data`,
      hint ?? "The page structure may have changed, or you may need to log in",
      EXIT_CODES.EMPTY_RESULT
    );
  }
};
function adapterLoadError(message, hint) {
  return new CliError("ADAPTER_LOAD", message, hint, EXIT_CODES.SERVICE_UNAVAIL);
}
function selectorError(selector, hint) {
  return new CliError(
    "SELECTOR",
    `Could not find element: ${selector}`,
    hint ?? "The page UI may have changed. Please report this issue.",
    EXIT_CODES.GENERIC_ERROR
  );
}
var PluginError = class extends CliError {
  constructor(message, hint) {
    super("PLUGIN", message, hint, EXIT_CODES.GENERIC_ERROR);
  }
};
var LoginWallError = class extends CliError {
  status;
  url;
  bodyPreview;
  constructor(message, status, url, bodyPreview, hint) {
    super(
      "LOGIN_WALL",
      message,
      hint ?? "The server returned an HTML page instead of JSON \u2014 likely a login wall, rate limit, or WAF challenge. Try re-logging in via your browser, or wait a few minutes before retrying.",
      EXIT_CODES.NOPERM
    );
    this.status = status;
    this.url = url;
    this.bodyPreview = bodyPreview;
  }
};
function getErrorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}
function serializeCause(cause, depth = 0) {
  if (depth > 10) return "(cause chain truncated)";
  if (cause instanceof Error) {
    const parts = [cause.message];
    if (cause.cause) parts.push(`  caused by: ${serializeCause(cause.cause, depth + 1)}`);
    return parts.join("\n");
  }
  return String(cause);
}
function toEnvelope(err) {
  const cause = err instanceof Error && err.cause ? serializeCause(err.cause) : void 0;
  const traceReceipt = getTraceReceipt(err);
  const trace = traceReceipt ? {
    traceId: traceReceipt.traceId,
    dir: traceReceipt.traceDir,
    summaryPath: traceReceipt.summaryPath,
    receiptPath: traceReceipt.receiptPath,
    status: traceReceipt.status
  } : void 0;
  const isCliErrorLike = err !== null && typeof err === "object" && typeof err.code === "string" && typeof err.message === "string" && typeof err.exitCode === "number";
  if (err instanceof CliError || isCliErrorLike) {
    const e = err;
    return {
      ok: false,
      error: {
        code: e.code,
        message: e.message,
        ...typeof e.hint === "string" && e.hint ? { help: e.hint } : {},
        exitCode: e.exitCode ?? EXIT_CODES.GENERIC_ERROR,
        ...cause ? { cause } : {}
      },
      ...trace ? { trace } : {}
    };
  }
  const msg = getErrorMessage(err);
  return {
    ok: false,
    error: {
      code: "UNKNOWN",
      message: msg,
      exitCode: EXIT_CODES.GENERIC_ERROR,
      ...cause ? { cause } : {}
    },
    ...trace ? { trace } : {}
  };
}

// src/registry.ts
var Strategy = /* @__PURE__ */ ((Strategy2) => {
  Strategy2["PUBLIC"] = "public";
  Strategy2["LOCAL"] = "local";
  Strategy2["COOKIE"] = "cookie";
  Strategy2["INTERCEPT"] = "intercept";
  Strategy2["UI"] = "ui";
  return Strategy2;
})(Strategy || {});
var _registry = globalThis.__opencli_registry__ ??= /* @__PURE__ */ new Map();
function cli(opts) {
  const cmd = {
    site: opts.site,
    name: opts.name,
    aliases: opts.aliases,
    description: opts.description ?? "",
    access: opts.access,
    example: opts.example,
    domain: opts.domain,
    strategy: opts.strategy,
    browser: opts.browser,
    args: opts.args ?? [],
    columns: opts.columns,
    func: opts.func,
    pipeline: opts.pipeline,
    footerExtra: opts.footerExtra,
    validateArgs: opts.validateArgs,
    navigateBefore: opts.navigateBefore,
    siteSession: opts.siteSession,
    defaultWindowMode: opts.defaultWindowMode,
    defaultFormat: opts.defaultFormat,
    authStatus: opts.authStatus
  };
  registerCommand(cmd);
  return getRegistry().get(fullName(cmd));
}
function getRegistry() {
  return globalThis.__opencli_registration_scope__?.getStore() ?? _registry;
}
async function collectRegistrations(load) {
  const scope = globalThis.__opencli_registration_scope__ ??= new AsyncLocalStorage();
  const commands = /* @__PURE__ */ new Map();
  const result = await scope.run(commands, load);
  return { result, commands };
}
function fullName(cmd) {
  return `${cmd.site}/${cmd.name}`;
}
function snapshotCanonicalCommands(registry) {
  const snapshot = /* @__PURE__ */ new Map();
  for (const [key, cmd] of registry.entries()) {
    if (key === fullName(cmd)) snapshot.set(key, cmd);
  }
  return snapshot;
}
function stampDiscoveredOrigins(registry, beforeSnapshot, tier) {
  for (const [key, cmd] of registry.entries()) {
    if (key !== fullName(cmd)) continue;
    if (tier === "builtin") {
      cmd.origin ??= "builtin";
      continue;
    }
    if (beforeSnapshot.get(key) === cmd) continue;
    cmd.origin = tier === "plugin" ? "plugin" : beforeSnapshot.has(key) ? "override" : "user";
  }
}
function strategyLabel(cmd) {
  return cmd.strategy ?? "public" /* PUBLIC */;
}
function assertShortOptions(cmd) {
  let used;
  for (const arg of cmd.args) {
    if (arg.short === void 0) continue;
    used ??= /* @__PURE__ */ new Set(["f", "v", "h"]);
    if (arg.positional || typeof arg.short !== "string" || !/^[A-Za-z]$/.test(arg.short) || used.has(arg.short)) {
      throw new ConfigError(
        `Invalid or duplicate short option for ${fullName(cmd)} argument "${arg.name}".`,
        "Use a unique ASCII letter for a named option. The flags -f, -v and -h are reserved."
      );
    }
    used.add(arg.short);
  }
}
function normalizeCommand(cmd) {
  assertCommandAccess(cmd);
  assertSiteSession(cmd);
  assertShortOptions(cmd);
  const strategy = cmd.strategy ?? (cmd.browser === false ? "public" /* PUBLIC */ : "cookie" /* COOKIE */);
  const browser = cmd.browser ?? (strategy !== "public" /* PUBLIC */ && strategy !== "local" /* LOCAL */);
  let navigateBefore = cmd.navigateBefore;
  if (navigateBefore === void 0) {
    if (strategy === "cookie" /* COOKIE */ && cmd.domain) {
      navigateBefore = `https://${cmd.domain}`;
    } else if (strategy !== "public" /* PUBLIC */ && strategy !== "local" /* LOCAL */) {
      navigateBefore = true;
    }
  }
  return browser ? { ...cmd, strategy, browser: true, navigateBefore } : { ...cmd, strategy, browser: false, navigateBefore };
}
function assertCommandAccess(cmd) {
  if (cmd.access === "read" || cmd.access === "write") return;
  const key = `${cmd.site}/${cmd.name}`;
  throw new Error(`Command ${key} must declare access: 'read' | 'write'`);
}
function assertSiteSession(cmd) {
  if (cmd.siteSession === void 0) return;
  const key = `${cmd.site}/${cmd.name}`;
  if (cmd.siteSession !== "ephemeral" && cmd.siteSession !== "persistent") {
    throw new Error(`Command ${key} siteSession must be one of: ephemeral, persistent`);
  }
}
function registerCommand(cmd) {
  installCommand(getRegistry(), normalizeCommand(cmd));
}
function registerCommands(commands) {
  const normalized = commands.map(normalizeCommand);
  const registry = getRegistry();
  for (const cmd of normalized) installCommand(registry, cmd);
}
function installCommand(registry, command) {
  const aliases = normalizeAliases(command.aliases, command.name);
  command.aliases = aliases.length ? aliases : void 0;
  for (const name of [command.name, ...aliases]) {
    const key = `${command.site}/${name}`;
    const previous = registry.get(key);
    if (previous?.aliases) {
      if (fullName(previous) === key) {
        for (const alias of previous.aliases) {
          const oldKey = `${previous.site}/${alias}`;
          if (registry.get(oldKey) === previous) registry.delete(oldKey);
        }
      } else {
        const kept = previous.aliases.filter((alias) => alias !== name);
        previous.aliases = kept.length ? kept : void 0;
      }
    }
    registry.set(key, command);
  }
}
function normalizeAliases(aliases, commandName) {
  if (!Array.isArray(aliases) || aliases.length === 0) return [];
  const seen = /* @__PURE__ */ new Set();
  const normalized = [];
  for (const alias of aliases) {
    const value = typeof alias === "string" ? alias.trim() : "";
    if (!value || value === commandName || seen.has(value)) continue;
    seen.add(value);
    normalized.push(value);
  }
  return normalized;
}

// src/logger.ts
function isVerbose() {
  return !!process.env.OPENCLI_VERBOSE;
}
var log = {
  /** Informational message (always shown) */
  info(msg) {
    process.stderr.write(`\u2139  ${msg}
`);
  },
  /** Lightweight status line for adapter progress updates */
  status(msg) {
    process.stderr.write(`${msg}
`);
  },
  /** Positive completion/status line without the heavier info prefix */
  success(msg) {
    process.stderr.write(`${msg}
`);
  },
  /** Warning (always shown) */
  warn(msg) {
    process.stderr.write(`\u26A0  ${msg}
`);
  },
  /** Error (always shown) */
  error(msg) {
    process.stderr.write(`\u2716  ${msg}
`);
  },
  /** Verbose output (shown when -v flag or OPENCLI_VERBOSE is set) */
  verbose(msg) {
    if (isVerbose()) {
      process.stderr.write(`[verbose] ${msg}
`);
    }
  },
  /** Alias for verbose output. */
  debug(msg) {
    this.verbose(msg);
  },
  /** Step-style debug (for pipeline steps, etc.) */
  step(stepNum, total, op, preview = "") {
    process.stderr.write(`  [${stepNum}/${total}] ${op}${preview}
`);
  },
  /** Step result summary */
  stepResult(summary) {
    process.stderr.write(`       \u2192 ${summary}
`);
  }
};

// src/browser/errors.ts
var EXTENSION_TRANSIENT_PATTERNS = [
  "Extension disconnected",
  "Extension not connected",
  "attach failed",
  "Detached while handling command",
  "Debugger is not attached to the tab",
  "no longer exists",
  "No tab with id",
  "CDP connection",
  "Daemon command failed",
  "No window with id"
];
var TARGET_NAVIGATION_PATTERNS = [
  "Inspected target navigated or closed"
];
function errorMessage(err) {
  return err instanceof Error ? err.message : String(err);
}
var UNKNOWN_OUTCOME_CODES = /* @__PURE__ */ new Set(["command_result_unknown", "command_lost", "result_evicted", "detached_mid_command", "cdp_timeout", "chrome_call_timeout", "outcome_unknown"]);
function isUnknownOutcomeError(err) {
  return findBrowserErrorCode(err, UNKNOWN_OUTCOME_CODES) !== void 0;
}
var PRESERVE_PAGE_CODES = /* @__PURE__ */ new Set([
  ...UNKNOWN_OUTCOME_CODES,
  "target_navigated",
  "javascript_dialog_open",
  "tab_discarded",
  "attach_restricted",
  "bind_identity_mismatch",
  "bound_tab_mismatch",
  "bound_tab_gone",
  "bound_tab_not_debuggable",
  "stale_page"
]);
function shouldPreservePage(err) {
  return findBrowserErrorCode(err, PRESERVE_PAGE_CODES) !== void 0;
}
function recoverProbe(err) {
  if (shouldPreservePage(err) || err instanceof SessionBusyError) throw err;
  return null;
}
function pageLifetimeCode(err) {
  return findBrowserErrorCode(err, UNKNOWN_OUTCOME_CODES) ?? findBrowserErrorCode(err, PRESERVE_PAGE_CODES);
}
function findBrowserErrorCode(err, codes) {
  const seen = /* @__PURE__ */ new Set();
  let current = err;
  while (current && typeof current === "object" && !seen.has(current)) {
    seen.add(current);
    const { code, outcome } = current;
    if (typeof code === "string" && codes.has(code)) return code;
    if (outcome === "unknown" && codes.has("outcome_unknown")) return "outcome_unknown";
    current = current.cause;
  }
  return void 0;
}
var ERROR_CODE_ADVICE = {
  attach_failed: { kind: "extension-transient", retryable: true, delayMs: 1500 },
  tab_gone: { kind: "extension-transient", retryable: true, delayMs: 1500 },
  target_navigated: { kind: "target-navigation", retryable: true, delayMs: 200 }
};
function classifyBrowserError(err) {
  if (isUnknownOutcomeError(err)) return { kind: "non-retryable", retryable: false, delayMs: 0 };
  const code = err && typeof err === "object" ? err.code : void 0;
  if (typeof code === "string" && code) {
    return Object.hasOwn(ERROR_CODE_ADVICE, code) ? ERROR_CODE_ADVICE[code] : { kind: "non-retryable", retryable: false, delayMs: 0 };
  }
  const msg = errorMessage(err);
  if (EXTENSION_TRANSIENT_PATTERNS.some((p) => msg.includes(p))) {
    return { kind: "extension-transient", retryable: true, delayMs: 1500 };
  }
  if (TARGET_NAVIGATION_PATTERNS.some((p) => msg.includes(p))) {
    return { kind: "target-navigation", retryable: true, delayMs: 200 };
  }
  if (msg.includes("-32000") && /target|context/i.test(msg)) {
    return { kind: "target-navigation", retryable: true, delayMs: 200 };
  }
  return { kind: "non-retryable", retryable: false, delayMs: 0 };
}
function isTransientBrowserError(err) {
  return classifyBrowserError(err).retryable;
}

// src/browser/cookies.ts
function cookiesForUrl(cookies, url) {
  const { hostname, pathname, protocol } = new URL(url);
  if (protocol !== "https:" && protocol !== "http:") return [];
  const now = Date.now() / 1e3;
  return cookies.filter((cookie) => {
    const domain = cookie.domain?.toLowerCase();
    if (!domain || !cookie.name || cookie.secure && protocol !== "https:") return false;
    if (cookie.expirationDate !== void 0 && cookie.expirationDate <= now) return false;
    if (domain.startsWith(".") ? hostname !== domain.slice(1) && !hostname.endsWith(domain) : hostname !== domain) return false;
    const scope = cookie.path || "/";
    return pathname === scope || pathname.startsWith(scope.endsWith("/") ? scope : scope + "/");
  });
}
function formatCookieHeader(cookies) {
  return cookies.map((cookie) => `${cookie.name}=${cookie.value}`).join("; ");
}
function isCookie(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const cookie = value;
  return typeof cookie.name === "string" && typeof cookie.value === "string" && typeof cookie.domain === "string" && cookie.domain.length > 0 && (cookie.path === void 0 || typeof cookie.path === "string") && (cookie.secure === void 0 || typeof cookie.secure === "boolean") && (cookie.expirationDate === void 0 || Number.isFinite(cookie.expirationDate));
}
function matchesCookieDomain(cookieDomain, targetDomain) {
  const normalizedCookieDomain = cookieDomain.replace(/^\./, "").toLowerCase();
  const normalizedTargetDomain = targetDomain.replace(/^\./, "").toLowerCase();
  return normalizedTargetDomain === normalizedCookieDomain || normalizedCookieDomain.endsWith(`.${normalizedTargetDomain}`);
}
function cookieHeaderForUrl(cookies, url) {
  return formatCookieHeader(cookiesForUrl(cookies, url));
}

// src/browser/utils.ts
function evaluateOnce(page, js) {
  return page.evaluateOnce ? page.evaluateOnce(js) : page.evaluate(js);
}
function isUnsupportedBrowserAction(error, action = "cdp") {
  return error instanceof Error && (!("code" in error) || error.code == null) && error.message.toLowerCase() === `unknown action: ${action}`;
}
async function tryNativeInput(input, action = "cdp") {
  try {
    await input();
    return true;
  } catch (error) {
    if (!isUnsupportedBrowserAction(error, action)) throw error;
    return false;
  }
}
function describeJsonError(err) {
  return err instanceof Error ? err.message : String(err);
}
function serializeFunctionForEval(fn, args = []) {
  const source = fn.toString().trim();
  const isFunctionSource = /^(async\s+)?function[\s(]/.test(source) || /^(async\s*)?(\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>/.test(source);
  if (!isFunctionSource || source.includes("[native code]")) {
    throw new Error("page.evaluate(fn) requires a serializable arrow/function expression");
  }
  let serializedArgs;
  try {
    serializedArgs = JSON.stringify(args);
  } catch (err) {
    throw new Error(`page.evaluate arguments must be JSON-serializable: ${describeJsonError(err)}`);
  }
  if (serializedArgs === void 0) {
    throw new Error("page.evaluate arguments must be JSON-serializable");
  }
  return `(${source})(...${serializedArgs})`;
}
function wrapForEval(js) {
  if (typeof js !== "string") return "undefined";
  const code = js.trim();
  if (!code) return "undefined";
  if (/^\([\s\S]*\)\s*\(.*\)\s*$/.test(code)) return code;
  if (/^(async\s+)?(\([^)]*\)|[A-Za-z_]\w*)\s*=>/.test(code)) return `(${code})()`;
  if (/^(async\s+)?function[\s(]/.test(code)) return `(${code})()`;
  return code;
}
function buildEvaluateExpression(input, args = []) {
  if (typeof input === "function") {
    return serializeFunctionForEval(input, args);
  }
  if (args.length > 0) {
    throw new Error("page.evaluate string input does not accept args; use page.evaluate(fn, ...args) instead");
  }
  return wrapForEval(input);
}

// src/utils.ts
import * as fs from "node:fs";
import * as path from "node:path";
import TurndownService from "turndown";
function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
async function mapConcurrent(items, limit, fn) {
  if (!Number.isInteger(limit) || limit < 1) {
    throw new ArgumentError(`Concurrency limit must be a positive integer. Received: "${String(limit)}"`);
  }
  const results = new Array(items.length);
  let index = 0;
  async function worker() {
    while (index < items.length) {
      const i = index++;
      results[i] = await fn(items[i], i);
    }
  }
  const workers = Array.from({ length: Math.min(limit, items.length) }, () => worker());
  await Promise.all(workers);
  return results;
}
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
async function saveBase64ToFile(base64, filePath) {
  const dir = path.dirname(filePath);
  await fs.promises.mkdir(dir, { recursive: true });
  await fs.promises.writeFile(filePath, Buffer.from(base64, "base64"));
}
function createMarkdownConverter(configure) {
  const td = new TurndownService({
    headingStyle: "atx",
    codeBlockStyle: "fenced",
    bulletListMarker: "-"
  });
  td.addRule("linebreak", {
    filter: "br",
    replacement: () => "\n"
  });
  if (configure) configure(td);
  return td;
}
function htmlToMarkdown(value, configure) {
  return createMarkdownConverter(configure).turndown(value || "").replace(/\u00a0/g, " ").replace(/\n{4,}/g, "\n\n\n").replace(/[ \t]+$/gm, "").trim();
}
function isLoginWallSignal(v) {
  return typeof v === "object" && v !== null && v.__loginWall === true && typeof v.status === "number";
}
function throwIfLoginWall(value, opts = {}) {
  if (isLoginWallSignal(value)) {
    throw new LoginWallError(
      `Server returned HTML instead of JSON (status=${value.status}). Likely a login wall, rate limit, or WAF challenge.`,
      value.status,
      opts.url || value.url || "",
      value.bodyPreview
    );
  }
  return value;
}
async function parseJsonOrThrowLoginWall(response, opts = {}) {
  const contentType = response.headers.get("content-type") || "";
  const text = await response.text();
  const trimmed = text.trimStart();
  const looksLikeHtml = contentType.toLowerCase().includes("text/html") || /^<(?:!doctype|html|head|body|title)(?:[\s>/]|$)/i.test(trimmed);
  if (looksLikeHtml) {
    throw new LoginWallError(
      `Server returned HTML instead of JSON (status=${response.status}). Likely a login wall, rate limit, or WAF challenge.`,
      response.status,
      opts.url || response.url || "",
      trimmed.slice(0, 100)
    );
  }
  try {
    return JSON.parse(text);
  } catch (err) {
    throw new Error(
      `JSON parse failed (status=${response.status}, body[0..50]=${JSON.stringify(trimmed.slice(0, 50))}): ` + (err instanceof Error ? err.message : String(err))
    );
  }
}
var BROWSER_JSON_SNIFF_FN = `
async function fetchJsonOrLoginWall(input, init) {
  const r = await fetch(input, init);
  const contentType = r.headers.get('content-type') || '';
  const text = await r.text();
  const trimmed = text.replace(/^\\s+/, '');
  const looksLikeHtml =
    contentType.toLowerCase().includes('text/html')
    || /^<(?:!doctype|html|head|body|title)(?:[\\s>/]|$)/i.test(trimmed);
  if (looksLikeHtml) {
    return {
      __loginWall: true,
      status: r.status,
      url: r.url || (typeof input === 'string' ? input : ''),
      contentType,
      bodyPreview: trimmed.slice(0, 100),
    };
  }
  if (!r.ok) {
    return { error: r.status };
  }
  try {
    return JSON.parse(text);
  } catch (err) {
    throw new Error(
      'JSON parse failed (status=' + r.status + ', body[0..50]=' + JSON.stringify(trimmed.slice(0, 50)) + '): '
      + (err && err.message ? err.message : String(err))
    );
  }
}
`;

// src/download/index.ts
import { execFileSync, spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import * as fs2 from "node:fs";
import * as path2 from "node:path";
import * as os from "node:os";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import { URL as URL2 } from "node:url";

// src/node-network.ts
var fetchWithNodeNetwork = (...args) => fetch(...args);

// src/download/index.ts
function checkYtdlp() {
  try {
    execFileSync(os.platform() === "win32" ? "where" : "which", ["yt-dlp"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}
var VIDEO_PLATFORM_DOMAINS = [
  "youtube.com",
  "youtu.be",
  "bilibili.com",
  "twitter.com",
  "x.com",
  "tiktok.com",
  "vimeo.com",
  "twitch.tv"
];
function isVideoPlatformUrl(url) {
  let host;
  try {
    host = new URL2(url).hostname.toLowerCase();
  } catch {
    return false;
  }
  return VIDEO_PLATFORM_DOMAINS.some((d) => host === d || host.endsWith(`.${d}`));
}
function urlPathForExtension(url) {
  try {
    return new URL2(url).pathname;
  } catch {
    return url.split(/[?#]/, 1)[0];
  }
}
var IMAGE_EXTENSIONS = /* @__PURE__ */ new Set([".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg", ".ico", ".bmp", ".avif"]);
var VIDEO_EXTENSIONS = /* @__PURE__ */ new Set([".mp4", ".webm", ".avi", ".mov", ".mkv", ".flv", ".m3u8", ".ts"]);
var DOC_EXTENSIONS = /* @__PURE__ */ new Set([".html", ".htm", ".json", ".xml", ".txt", ".md", ".markdown"]);
function detectContentType(url, contentType) {
  if (contentType) {
    if (contentType.startsWith("image/")) return "image";
    if (contentType.startsWith("video/")) return "video";
    if (contentType.startsWith("text/") || contentType.includes("json") || contentType.includes("xml")) return "document";
  }
  const ext = path2.extname(urlPathForExtension(url)).toLowerCase();
  if (IMAGE_EXTENSIONS.has(ext)) return "image";
  if (VIDEO_EXTENSIONS.has(ext)) return "video";
  if (isVideoPlatformUrl(url)) return "video";
  if (DOC_EXTENSIONS.has(ext)) return "document";
  return "binary";
}
function requiresYtdlp(url) {
  return isVideoPlatformUrl(url);
}
async function httpDownload(url, destPath, options = {}, redirectCount = 0) {
  const {
    cookies,
    browserCookies,
    headers = {},
    timeout = 3e4,
    onProgress,
    maxRedirects = 10,
    includeContentType = false
  } = options;
  const tempPath = path2.join(path2.dirname(destPath), `.opencli-download-${randomUUID()}.tmp`);
  const cleanupTempFile = async () => {
    try {
      await fs2.promises.rm(tempPath, { force: true });
    } catch {
    }
  };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    if (options.allowHttpUrl && !options.allowHttpUrl(url)) {
      return { success: false, size: 0, error: "Download URL is outside the allowed media sources" };
    }
    const requestHeaders = new Headers(headers);
    if (!requestHeaders.has("user-agent")) {
      requestHeaders.set("User-Agent", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36");
    }
    if (browserCookies) requestHeaders.delete("cookie");
    const cookie = browserCookies ? cookieHeaderForUrl(browserCookies, url) : cookies;
    if (cookie) requestHeaders.set("Cookie", cookie);
    const response = await fetchWithNodeNetwork(url, {
      headers: requestHeaders,
      signal: controller.signal,
      redirect: "manual"
    });
    timer.refresh();
    if (response.status !== 200) await response.body?.cancel();
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (location) {
        if (redirectCount >= maxRedirects) {
          return { success: false, size: 0, error: `Too many redirects (> ${maxRedirects})` };
        }
        const redirectUrl = resolveRedirectUrl(url, location);
        const redirectOptions = new URL2(url).origin === new URL2(redirectUrl).origin ? options : { ...options, cookies: void 0, browserCookies: void 0, headers: publicHeaders(headers) };
        return httpDownload(redirectUrl, destPath, redirectOptions, redirectCount + 1);
      }
    }
    if (response.status !== 200) {
      return { success: false, size: 0, error: `HTTP ${response.status}` };
    }
    if (!response.body) {
      return { success: false, size: 0, error: "Empty response body" };
    }
    const totalSize = parseInt(response.headers.get("content-length") || "0", 10);
    let received = 0;
    const progressStream = new Transform({
      transform(chunk, _encoding, callback) {
        timer.refresh();
        received += chunk.length;
        if (onProgress) onProgress(received, totalSize);
        callback(null, chunk);
      }
    });
    await fs2.promises.mkdir(path2.dirname(destPath), { recursive: true });
    await pipeline(
      Readable.fromWeb(response.body),
      progressStream,
      fs2.createWriteStream(tempPath),
      { signal: controller.signal }
    );
    clearTimeout(timer);
    await fs2.promises.rename(tempPath, destPath);
    const contentType = includeContentType ? response.headers.get("content-type")?.split(";", 1)[0]?.trim().toLowerCase() : void 0;
    return {
      success: true,
      size: received,
      ...includeContentType && { finalUrl: url },
      ...contentType && { contentType }
    };
  } catch (err) {
    const error = controller.signal.aborted ? `Download idle for ${timeout} ms` : getErrorMessage(err);
    await cleanupTempFile();
    return { success: false, size: 0, error };
  } finally {
    clearTimeout(timer);
  }
}
function resolveRedirectUrl(currentUrl, location) {
  return new URL2(location, currentUrl).toString();
}
function publicHeaders(headers) {
  return Object.fromEntries(Object.entries(headers).filter(([key]) => /^(accept|accept-language|user-agent|range)$/i.test(key)));
}
function exportCookiesToNetscape(cookies, filePath) {
  const lines = [
    "# Netscape HTTP Cookie File",
    "# https://curl.se/docs/http-cookies.html",
    "# This is a generated file!  Do not edit.",
    ""
  ];
  for (const cookie of cookies) {
    const domain = cookie.domain;
    const includeSubdomains = domain.startsWith(".") ? "TRUE" : "FALSE";
    const cookiePath = cookie.path || "/";
    if (/[\t\n\r]/.test(domain) || /[\t\n\r]/.test(cookiePath)) continue;
    const secure = cookie.secure ? "TRUE" : "FALSE";
    const expiry = typeof cookie.expirationDate === "number" && cookie.expirationDate > 0 ? Math.floor(cookie.expirationDate) : Math.floor(Date.now() / 1e3) + 86400 * 365;
    const safeName = cookie.name.replace(/[\t\n\r]/g, "");
    const safeValue = cookie.value.replace(/[\t\n\r]/g, "");
    lines.push(`${domain}	${includeSubdomains}	${cookiePath}	${secure}	${expiry}	${safeName}	${safeValue}`);
  }
  fs2.mkdirSync(path2.dirname(filePath), { recursive: true });
  let fd;
  try {
    fd = fs2.openSync(filePath, fs2.constants.O_WRONLY | fs2.constants.O_CREAT | fs2.constants.O_TRUNC, 384);
    fs2.fchmodSync(fd, 384);
    fs2.writeFileSync(fd, lines.join("\n"), "utf8");
  } finally {
    if (fd !== void 0) {
      fs2.closeSync(fd);
    }
  }
}
async function ytdlpDownload(url, destPath, options = {}) {
  const { cookiesFile, format = "best", extraArgs = [], onProgress } = options;
  if (!checkYtdlp()) {
    return { success: false, size: 0, error: "yt-dlp not installed. Install with: pip install yt-dlp" };
  }
  let privateDir;
  try {
    const dir = path2.dirname(destPath);
    const args = ["--ignore-config", "-o", destPath, "-f", format, "--no-playlist", "--progress"];
    if (cookiesFile) {
      if (!fs2.existsSync(cookiesFile)) {
        return { success: false, size: 0, error: "Explicit yt-dlp cookies file not found" };
      }
      args.push("--cookies", cookiesFile);
    } else if (options.browserCookies) {
      const selected = cookiesForUrl(options.browserCookies, url);
      if (selected.length) {
        privateDir = fs2.mkdtempSync(path2.join(os.tmpdir(), "opencli-yt-"));
        const jar = path2.join(privateDir, "cookies.txt");
        exportCookiesToNetscape(selected, jar);
        args.push("--cookies", jar);
      }
    }
    fs2.mkdirSync(dir, { recursive: true });
    args.push(...extraArgs, "--", url);
    const proc = spawn("yt-dlp", args, { stdio: ["ignore", "pipe", "pipe"] });
    let lastPercent = 0;
    let errorOutput = "";
    const progress = (data) => {
      const match = data.toString().match(/(\d+\.?\d*)%/);
      if (!match || !onProgress) return;
      const percent = parseFloat(match[1]);
      if (percent > lastPercent) {
        lastPercent = percent;
        onProgress(percent);
      }
    };
    proc.stdout.on("data", progress);
    proc.stderr.on("data", (data) => {
      if (errorOutput.length < 200) errorOutput += data.toString().slice(0, 200 - errorOutput.length);
      progress(data);
    });
    const code = await new Promise((resolve, reject) => {
      proc.once("error", reject);
      proc.once("close", resolve);
    });
    if (code !== 0) return { success: false, size: 0, error: errorOutput || `Exit code ${code}` };
    let file = destPath;
    if (!fs2.existsSync(file)) {
      const stem = path2.parse(destPath).name;
      const alternate = fs2.readdirSync(dir).find((name) => path2.parse(name).name === stem && VIDEO_EXTENSIONS.has(path2.extname(name).toLowerCase()));
      if (!alternate) return { success: false, size: 0, error: "yt-dlp produced no video file" };
      file = path2.join(dir, alternate);
    }
    return { success: true, size: fs2.statSync(file).size };
  } catch (err) {
    return { success: false, size: 0, error: getErrorMessage(err) };
  } finally {
    if (privateDir) fs2.rmSync(privateDir, { recursive: true, force: true, maxRetries: 3 });
  }
}
async function saveDocument(content, destPath, format = "markdown", metadata) {
  try {
    const dir = path2.dirname(destPath);
    fs2.mkdirSync(dir, { recursive: true });
    let output;
    if (format === "json") {
      output = JSON.stringify({ ...metadata, content }, null, 2);
    } else if (format === "markdown") {
      const frontmatter = metadata ? `---
${Object.entries(metadata).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join("\n")}
---

` : "";
      output = frontmatter + content;
    } else {
      output = content;
    }
    fs2.writeFileSync(destPath, output, "utf-8");
    return { success: true, size: Buffer.byteLength(output, "utf-8") };
  } catch (err) {
    return { success: false, size: 0, error: getErrorMessage(err) };
  }
}
var WINDOWS_RESERVED_NAME = /^(con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(?:\.|$)/i;
function sanitizeFilename(name, maxLength = 200) {
  if (maxLength <= 0) return "";
  const cleaned = name.replace(/[<>:"/\\|?*\x00-\x1f\s]+/g, "_").replace(/_+/g, "_").replace(/^_|_$/g, "");
  const shorten = (value) => value.slice(0, maxLength).replace(/[\uD800-\uDBFF]$/, "").replace(/\.+$/, "");
  const safe = shorten(cleaned);
  return WINDOWS_RESERVED_NAME.test(safe) ? shorten(`_${safe}`) : safe;
}
function generateFilename(url, index, extension) {
  try {
    const parsedUrl = new URL2(url);
    const pathname = parsedUrl.pathname;
    const basename3 = path2.basename(pathname);
    if (basename3 && basename3 !== "/" && basename3.includes(".")) {
      const filename = sanitizeFilename(basename3);
      if (filename) return filename;
    }
    const ext = extension || detectExtension(url);
    const hostname = parsedUrl.hostname.replace(/^www\./, "");
    return sanitizeFilename(`${hostname}_${index + 1}${ext}`);
  } catch {
    const ext = extension || ".bin";
    return sanitizeFilename(`download_${index + 1}${ext}`);
  }
}
function detectExtension(url) {
  const type = detectContentType(url);
  switch (type) {
    case "image":
      return ".jpg";
    case "video":
      return ".mp4";
    case "document":
      return ".md";
    default:
      return ".bin";
  }
}
function getTempDir() {
  return path2.join(os.tmpdir(), "opencli-download");
}

// src/download/progress.ts
function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 1) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.min(sizes.length - 1, Math.floor(Math.log(bytes) / Math.log(k)));
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
}
function formatDuration(ms) {
  if (ms < 1e3) return `${ms}ms`;
  const seconds = Math.floor(ms / 1e3);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) {
    const remainingSeconds = seconds % 60;
    return remainingSeconds > 0 ? `${minutes}m ${remainingSeconds}s` : `${minutes}m`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
}
function createProgressBar(filename, index, total) {
  const prefix = `[${index + 1}/${total}]`;
  const truncatedName = filename.length > 40 ? filename.slice(0, 37) + "..." : filename;
  return {
    update(current, totalBytes, label) {
      const percent = clampPercent(totalBytes > 0 ? Math.round(current / totalBytes * 100) : 0);
      const bar = createBar(percent);
      const size = totalBytes > 0 ? formatBytes(totalBytes) : "";
      const extra = label ? ` ${label}` : "";
      process.stderr.write(`\r${prefix} ${truncatedName} ${bar} ${percent}% ${size}${extra}`);
    },
    complete(success, message) {
      const icon = success ? "\u2713" : "\u2717";
      const msg = message ? ` ${message}` : "";
      process.stderr.write(`\r${prefix} ${icon} ${truncatedName}${msg}
`);
    },
    fail(error) {
      process.stderr.write(`\r${prefix} \u2717 ${truncatedName} ${error}
`);
    }
  };
}
function clampPercent(percent) {
  if (!Number.isFinite(percent)) return 0;
  return Math.max(0, Math.min(100, percent));
}
function createBar(percent, width = 20) {
  const filled = Math.round(percent / 100 * width);
  const empty = width - filled;
  return "\u2588".repeat(filled) + "\u2591".repeat(empty);
}
var DownloadProgressTracker = class {
  completed = 0;
  failed = 0;
  skipped = 0;
  total;
  startTime;
  verbose;
  constructor(total, verbose = true) {
    this.total = total;
    this.startTime = Date.now();
    this.verbose = verbose;
  }
  onFileStart(filename, index) {
    if (!this.verbose) return null;
    return createProgressBar(filename, index, this.total);
  }
  onFileComplete(success, skipped = false) {
    if (skipped) {
      this.skipped++;
    } else if (success) {
      this.completed++;
    } else {
      this.failed++;
    }
  }
  getSummary() {
    const elapsed = formatDuration(Date.now() - this.startTime);
    const parts = [];
    if (this.completed > 0) {
      parts.push(`${this.completed} downloaded`);
    }
    if (this.skipped > 0) {
      parts.push(`${this.skipped} skipped`);
    }
    if (this.failed > 0) {
      parts.push(`${this.failed} failed`);
    }
    return `${parts.join(", ")} in ${elapsed}`;
  }
  finish() {
    if (this.verbose) {
      process.stderr.write(`
Download complete: ${this.getSummary()}
`);
    }
  }
};

// src/download/media-download.ts
import * as fs3 from "node:fs";
import * as path3 from "node:path";
async function downloadMedia(items, options) {
  const {
    output,
    subdir,
    cookies,
    browserCookies,
    timeout,
    filenamePrefix = "download",
    ytdlpExtraArgs = [],
    verbose = true
  } = options;
  if (!items || items.length === 0) {
    return [{ index: 0, type: "-", status: "failed", size: "No media found" }];
  }
  const outputDir = mediaDirectory(output, subdir);
  const tracker = new DownloadProgressTracker(items.length, verbose);
  const results = [];
  try {
    for (let i = 0; i < items.length; i++) {
      const media = items[i];
      const isVideo = media.type !== "image";
      const ext = isVideo ? "mp4" : "jpg";
      const filename = resolveMediaFilename(media.filename, filenamePrefix, i + 1, ext);
      const destPath = path3.join(outputDir, filename);
      const progressBar = tracker.onFileStart(filename, i);
      try {
        let result;
        const useYtdlp = media.type === "video-tweet" || media.type === "video-ytdlp";
        if (useYtdlp) {
          result = await ytdlpDownload(media.url, destPath, {
            browserCookies,
            extraArgs: ytdlpExtraArgs,
            onProgress: (percent) => {
              if (progressBar) progressBar.update(percent, 100);
            }
          });
        } else {
          const dlTimeout = timeout || (isVideo ? 6e4 : 3e4);
          result = await httpDownload(media.url, destPath, {
            cookies,
            browserCookies,
            allowHttpUrl: options.allowHttpUrl,
            timeout: dlTimeout,
            onProgress: (received, total) => {
              if (progressBar) progressBar.update(received, total);
            }
          });
        }
        if (progressBar) {
          progressBar.complete(result.success, result.success ? formatBytes(result.size) : void 0);
        }
        tracker.onFileComplete(result.success);
        results.push({
          index: i + 1,
          type: media.type === "video-tweet" || media.type === "video-ytdlp" ? "video" : media.type,
          status: result.success ? "success" : "failed",
          size: result.success ? formatBytes(result.size) : result.error || "unknown error"
        });
      } catch (err) {
        const msg = getErrorMessage(err);
        if (progressBar) progressBar.fail(msg);
        tracker.onFileComplete(false);
        results.push({
          index: i + 1,
          type: media.type,
          status: "failed",
          size: msg
        });
      }
    }
  } finally {
    tracker.finish();
  }
  return results;
}
function mediaDirectory(output, subdir = "") {
  const parts = subdir.split(/[\\/]/);
  if (path3.win32.parse(subdir).root || parts.some((part) => part === ".." || part.includes(":"))) {
    throw new ArgumentError("Media subdirectory must be relative and stay inside the output directory");
  }
  let dir = output;
  fs3.mkdirSync(dir, { recursive: true });
  for (const part of parts) {
    if (!part || part === ".") continue;
    dir = path3.join(dir, part);
    const stat = fs3.lstatSync(dir, { throwIfNoEntry: false });
    if (!stat) fs3.mkdirSync(dir);
    else if (!stat.isDirectory()) throw new ArgumentError("Expected a real media subdirectory inside the output directory");
  }
  return dir;
}
function resolveMediaFilename(filename, prefix, index, ext) {
  const safePrefix = sanitizePathSegment(path3.basename(path3.win32.basename(prefix))) || "download";
  const fallback = `${safePrefix}_${index}.${ext}`;
  if (!filename) return fallback;
  const basename3 = path3.basename(path3.win32.basename(filename));
  const safeName = sanitizePathSegment(basename3);
  return safeName || fallback;
}
function sanitizePathSegment(value) {
  const sanitized = sanitizeFilename(value);
  return sanitized && sanitized !== "." && sanitized !== ".." ? sanitized : "";
}

// src/pipeline/template.ts
import vm from "node:vm";

// src/pipeline/expression.ts
import { parse as parse2, tokenizer } from "acorn";
function* expressionSpans(template) {
  let start = template.indexOf("${{");
  while (start !== -1) {
    const body = start + 3;
    let close = template.indexOf("}}", body);
    if (close === -1) return;
    if (template.indexOf("}}", close + 1) !== -1 && /['"`{\/]/.test(template.slice(body, close))) {
      const source = template.slice(body);
      try {
        for (const token of topLevelTokens(source)) {
          if (token.type.label === "}" && source.startsWith("}}", token.start)) {
            close = body + token.start;
            break;
          }
        }
      } catch {
      }
    }
    const end = close + 2;
    yield { start, end, expr: template.slice(body, close).trim() };
    start = template.indexOf("${{", end);
  }
}
function* topLevelTokens(source) {
  let depth = 0;
  for (const token of tokenizer(source, { ecmaVersion: "latest" })) {
    if (!depth) yield token;
    const label = token.type.label;
    if (label === "(" || label === "[" || label === "{" || label === "${") depth++;
    else if (label === ")" || label === "]" || label === "}") depth--;
  }
}
function splitTopLevel(expr, delimiter) {
  const splitBare = () => {
    if (delimiter === "|") return expr.split(/(?<!\|)\|(?!\|)/).map((s) => s.trim());
    const comma = expr.indexOf(",");
    return comma < 0 ? [expr] : [expr.slice(0, comma).trim(), expr.slice(comma + 1).trim()];
  };
  if (!/['"`()\[\]{}\/]/.test(expr)) return splitBare();
  const segments = [];
  let start = 0;
  try {
    for (const token of topLevelTokens(expr)) {
      if (token.type.label === delimiter) {
        segments.push(expr.slice(start, token.start).trim());
        start = token.end;
        if (delimiter === ",") break;
      }
    }
  } catch {
    return splitBare();
  }
  segments.push(expr.slice(start).trim());
  return segments;
}
function bind(pattern, names) {
  switch (pattern.type) {
    case "Identifier":
      names.add(pattern.name);
      break;
    case "AssignmentPattern":
      bind(pattern.left, names);
      break;
    case "RestElement":
      bind(pattern.argument, names);
      break;
    case "ArrayPattern":
      for (const part of pattern.elements) if (part) bind(part, names);
      break;
    case "ObjectPattern":
      for (const part of pattern.properties) bind(part.type === "RestElement" ? part.argument : part.value, names);
  }
}
function sourceReads(expr) {
  const reads = { data: false, root: false, row: false, writes: false };
  const uses = [];
  function visit(node, scopes, vars) {
    const local = scopes[0];
    switch (node.type) {
      case "Identifier":
        uses.push({ name: node.name, scopes });
        return;
      case "ThisExpression":
        reads.data = reads.root = true;
        return;
      case "MemberExpression":
        if (node.object.type === "ThisExpression" && !scopes.some((s) => s.has("this"))) {
          const key = !node.computed && node.property.type === "Identifier" ? node.property.name : node.property.type === "Literal" ? node.property.value : void 0;
          if (key === "item" || key === "index") reads.row = true;
        }
        visit(node.object, scopes, vars);
        if (node.computed) visit(node.property, scopes, vars);
        return;
      case "Property":
      case "MethodDefinition":
      case "PropertyDefinition":
        if (node.computed) visit(node.key, scopes, vars);
        if (node.value) visit(node.value, scopes, vars);
        return;
      case "LabeledStatement":
        return visit(node.body, scopes, vars);
      case "BreakStatement":
      case "ContinueStatement":
        return;
      case "ArrowFunctionExpression":
      case "FunctionExpression":
      case "FunctionDeclaration": {
        if (node.type === "FunctionDeclaration" && node.id) bind(node.id, local);
        const params = /* @__PURE__ */ new Set();
        if (node.type !== "ArrowFunctionExpression") params.add("this");
        if (node.id) bind(node.id, params);
        for (const param of node.params) {
          bind(param, params);
          visit(param, [params, ...scopes], vars);
        }
        const body = /* @__PURE__ */ new Set();
        visit(node.body, [body, params, ...scopes], body);
        return;
      }
      case "ClassDeclaration":
      case "ClassExpression":
        if (node.type === "ClassDeclaration" && node.id) bind(node.id, local);
        scopes = [/* @__PURE__ */ new Set(["this"]), ...scopes];
        if (node.id) bind(node.id, scopes[0]);
        break;
      case "VariableDeclaration":
        for (const decl of node.declarations) bind(decl.id, node.kind === "var" ? vars : local);
        break;
      case "SwitchStatement": {
        visit(node.discriminant, scopes, vars);
        const cases = [/* @__PURE__ */ new Set(), ...scopes];
        for (const branch of node.cases) visit(branch, cases, vars);
        return;
      }
      case "StaticBlock":
        vars = /* @__PURE__ */ new Set();
        scopes = [vars, ...scopes];
        break;
      case "ForStatement":
      case "ForOfStatement":
      case "ForInStatement":
      case "BlockStatement":
      case "CatchClause":
        scopes = [/* @__PURE__ */ new Set(), ...scopes];
        if (node.type === "CatchClause" && node.param) bind(node.param, scopes[0]);
        break;
      case "UnaryExpression":
        if (node.operator === "delete") reads.writes = true;
        break;
      case "AssignmentExpression":
      case "UpdateExpression":
        reads.writes = true;
        break;
    }
    for (const value of Object.values(node)) {
      for (const child of Array.isArray(value) ? value : [value]) {
        if (child && typeof child.type === "string") visit(child, scopes, vars);
      }
    }
  }
  try {
    const global = /* @__PURE__ */ new Set();
    visit(parse2(`(${expr})`, { ecmaVersion: "latest" }), [global], global);
    for (const { name, scopes } of uses) {
      if (scopes.some((s) => s.has(name))) continue;
      if (name === "data" || name === "root") reads[name] = true;
      if (name === "item" || name === "index") reads.row = true;
    }
    return reads;
  } catch {
    return { data: true, root: true, row: false, writes: true };
  }
}
function referencesRow(expr) {
  const input = splitTopLevel(expr, "|")[0];
  return /^item(?:\.[\w$]+)*$/.test(input) || sourceReads(input).row;
}

// src/pipeline/template.ts
function prepareTemplate(template, requiredFor) {
  if (typeof template !== "string" || !template.includes("${{")) {
    return { render: () => template, referencesRow: () => false };
  }
  const parts = Array.from(expressionSpans(template));
  const single = parts.length === 1 && !template.slice(0, parts[0].start).trim() && !template.slice(parts[0].end).trim();
  function read(expr, ctx) {
    const value = evalExpr(expr, ctx);
    if (requiredFor && value == null) {
      throw new ArgumentError(`${requiredFor} contains an unresolved template value.`, "Supply the missing field or set an explicit default.");
    }
    return value;
  }
  return {
    referencesRow: () => parts.some(({ expr }) => referencesRow(expr)),
    render: (ctx) => {
      if (single) return read(parts[0].expr, ctx);
      let result = "";
      let cursor = 0;
      for (const { start, end, expr } of parts) {
        result += template.slice(cursor, start) + String(read(expr, ctx));
        cursor = end;
      }
      return result + template.slice(cursor);
    }
  };
}
function render(template, ctx) {
  return prepareTemplate(template).render(ctx);
}
function evalExpr(expr, ctx) {
  const args = ctx.args ?? {};
  const item = ctx.item ?? {};
  const data = ctx.data;
  const root = ctx.root;
  const index = ctx.index ?? 0;
  const pipeSegments = expr.includes("|") ? splitTopLevel(expr, "|") : [expr];
  if (pipeSegments.length > 1) {
    let result = evalExpr(pipeSegments[0], ctx);
    for (let i = 1; i < pipeSegments.length; i++) {
      result = applyFilter(pipeSegments[i], result);
    }
    return result;
  }
  const strLit = expr.match(/^'([^'\\]*)'$|^"([^"\\]*)"$/);
  if (strLit) return strLit[1] ?? strLit[2];
  if (/^\d+(\.\d+)?$/.test(expr)) return Number(expr);
  const resolved = resolvePath(expr, { args, item, data, root, index });
  if (resolved !== null && resolved !== void 0) return resolved;
  return evalJsExpr(expr, { args, item, data, root, index });
}
function getFilenamePath(value) {
  if (!/^[a-z][a-z\d+.-]*:\/\//i.test(value)) return value;
  let segment;
  try {
    const pathname = new URL(value).pathname.replace(/\/+$/, "");
    segment = pathname.slice(pathname.lastIndexOf("/") + 1);
  } catch {
    return value;
  }
  try {
    const decoded = decodeURIComponent(segment);
    return /[/\\\0]/.test(decoded) ? segment : decoded;
  } catch {
    return segment;
  }
}
function applyFilter(filterExpr, value) {
  const match = filterExpr.match(/^(\w+)(?:\((.+)\))?$/);
  if (!match) return value;
  const [, name, rawArgs] = match;
  const filterArg = rawArgs?.replace(/^['"]|['"]$/g, "") ?? "";
  switch (name) {
    case "default": {
      if (value === null || value === void 0 || value === "") {
        const intVal = parseInt(filterArg, 10);
        if (!Number.isNaN(intVal) && String(intVal) === filterArg.trim()) return intVal;
        return filterArg;
      }
      return value;
    }
    case "join":
      return Array.isArray(value) ? value.join(rawArgs === void 0 ? ", " : filterArg) : value;
    case "upper":
      return typeof value === "string" ? value.toUpperCase() : value;
    case "lower":
      return typeof value === "string" ? value.toLowerCase() : value;
    case "trim":
      return typeof value === "string" ? value.trim() : value;
    case "truncate": {
      const n = parseInt(filterArg, 10) || 50;
      return typeof value === "string" && value.length > n ? `${value.slice(0, n)}...` : value;
    }
    case "replace": {
      if (typeof value !== "string" || rawArgs === void 0) return value;
      const [from, to] = splitTopLevel(rawArgs, ",").map((s) => s.replace(/^['"]|['"]$/g, ""));
      return to === void 0 ? value : value.replaceAll(from, to);
    }
    case "keys":
      return value && typeof value === "object" ? Object.keys(value) : value;
    case "length":
      return Array.isArray(value) ? value.length : typeof value === "string" ? value.length : value;
    case "first":
      return Array.isArray(value) ? value[0] : value;
    case "last":
      return Array.isArray(value) ? value[value.length - 1] : value;
    case "json":
      return JSON.stringify(value ?? null);
    case "slugify":
      return typeof value === "string" ? value.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") : value;
    case "sanitize":
      return typeof value === "string" ? value.replace(/[<>:"/\\|?*\x00-\x1f]/g, "_") : value;
    case "ext": {
      if (typeof value !== "string") return value;
      const filenamePath = getFilenamePath(value);
      const lastDot = filenamePath.lastIndexOf(".");
      const lastSlash = Math.max(filenamePath.lastIndexOf("/"), filenamePath.lastIndexOf("\\"));
      return lastDot > lastSlash ? filenamePath.slice(lastDot) : "";
    }
    case "basename": {
      if (typeof value !== "string") return value;
      const filenamePath = getFilenamePath(value);
      const parts = filenamePath.split(/[/\\]/);
      return parts[parts.length - 1] || filenamePath;
    }
    case "urlencode":
      return typeof value === "string" ? encodeURIComponent(value) : value;
    case "urldecode":
      return typeof value === "string" ? decodeURIComponent(value) : value;
    default:
      return value;
  }
}
function resolvePath(pathStr, ctx) {
  const args = ctx.args ?? {};
  const item = ctx.item ?? {};
  const data = ctx.data;
  const root = ctx.root;
  const index = ctx.index ?? 0;
  const parts = pathStr.split(".");
  const rootName = parts[0];
  let obj;
  let rest;
  if (rootName === "args") {
    obj = args;
    rest = parts.slice(1);
  } else if (rootName === "item") {
    obj = item;
    rest = parts.slice(1);
  } else if (rootName === "data") {
    obj = data;
    rest = parts.slice(1);
  } else if (rootName === "root") {
    obj = root;
    rest = parts.slice(1);
  } else if (rootName === "index") return parts.length === 1 ? index : null;
  else {
    obj = item;
    rest = parts;
  }
  for (const part of rest) {
    if (isRecord(obj)) obj = Object.hasOwn(obj, part) ? obj[part] : void 0;
    else if (Array.isArray(obj) && /^\d+$/.test(part)) obj = obj[parseInt(part, 10)];
    else return null;
  }
  return obj;
}
var FORBIDDEN_EXPR_PATTERNS = /\b(constructor|__proto__|prototype|globalThis|process|require|import|eval)\b/;
function serializeInput(obj) {
  try {
    return JSON.stringify(obj, (_key, value) => typeof value === "bigint" ? value.toString() : value);
  } catch (err) {
    log.warn(`[pipeline/template] Cannot serialize input: ${err instanceof Error ? err.message : String(err)}`);
    return "{}";
  }
}
var MAX_VM_CACHE_SIZE = 256;
var _vmCache = /* @__PURE__ */ new Map();
function getOrCompileScript(expr) {
  const cached = _vmCache.get(expr);
  if (cached) return cached;
  const entry = { script: new vm.Script(`(${expr})`), reads: sourceReads(expr) };
  if (_vmCache.size >= MAX_VM_CACHE_SIZE) {
    const firstKey = _vmCache.keys().next().value;
    if (firstKey !== void 0) _vmCache.delete(firstKey);
  }
  _vmCache.set(expr, entry);
  return entry;
}
function createRealm() {
  const context = vm.createContext(/* @__PURE__ */ Object.create(null), { codeGeneration: { strings: false, wasm: false } });
  const decode = vm.runInContext("JSON.parse", context);
  return { context, decode };
}
var sharedRealm;
function evalJsExpr(expr, ctx) {
  if (expr.length > 2e3 || FORBIDDEN_EXPR_PATTERNS.test(expr)) return void 0;
  try {
    const { script, reads } = getOrCompileScript(expr);
    const { context, decode } = reads.writes ? createRealm() : sharedRealm ??= createRealm();
    const copy = (input) => {
      const json = serializeInput(input);
      return json === void 0 ? void 0 : decode(json);
    };
    context.args = copy(ctx.args ?? {});
    context.item = copy(ctx.item ?? {});
    context.data = reads.data ? copy(ctx.data) : void 0;
    context.root = reads.root ? copy(ctx.root) : void 0;
    context.index = ctx.index ?? 0;
    try {
      return script.runInContext(context, { timeout: 50 });
    } finally {
      context.args = context.item = context.data = context.root = void 0;
    }
  } catch {
    return void 0;
  }
}
function normalizeEvaluateSource(source) {
  const stripped = source.trim();
  if (!stripped) return "() => undefined";
  if (stripped.startsWith("(") && stripped.endsWith(")()")) return `() => (${stripped})`;
  if (/^(async\s+)?\([^)]*\)\s*=>/.test(stripped)) return stripped;
  if (/^(async\s+)?[A-Za-z_][A-Za-z0-9_]*\s*=>/.test(stripped)) return stripped;
  if (stripped.startsWith("function ") || stripped.startsWith("async function ")) return stripped;
  return `() => (${stripped})`;
}

// src/pipeline/steps/browser.ts
async function stepNavigate(page, params, data, args) {
  if (isRecord(params) && "url" in params) {
    const url = String(render(params.url, { args, data }));
    await page.goto(url, { waitUntil: params.waitUntil, settleMs: typeof params.settleMs === "number" ? params.settleMs : void 0 });
  } else {
    const url = render(params, { args, data });
    await page.goto(String(url));
  }
  return data;
}
async function stepClick(page, params, data, args) {
  await page.click(String(render(params, { args, data })).replace(/^@/, ""));
  return data;
}
async function stepType(page, params, data, args) {
  if (isRecord(params)) {
    const ref = String(render(params.ref ?? "", { args, data })).replace(/^@/, "");
    const text = String(render(params.text ?? "", { args, data }));
    await page.typeText(ref, text);
    if (params.submit) await page.pressKey("Enter");
  }
  return data;
}
async function stepFill(page, params, data, args) {
  if (isRecord(params)) {
    const ref = String(render(params.ref ?? "", { args, data })).replace(/^@/, "");
    const text = String(render(params.text ?? "", { args, data }));
    await page.fillText(ref, text);
    if (params.submit) await page.pressKey("Enter");
  }
  return data;
}
async function stepWait(page, params, data, args) {
  if (typeof params === "number") await page.wait(params);
  else if (isRecord(params)) {
    if ("text" in params) {
      await page.wait({
        text: String(render(params.text, { args, data })),
        timeout: typeof params.timeout === "number" ? params.timeout : void 0
      });
    } else if ("time" in params) await page.wait(Number(params.time));
  } else if (typeof params === "string") await page.wait(Number(render(params, { args, data })));
  return data;
}
async function stepPress(page, params, data, args) {
  await page.pressKey(String(render(params, { args, data })));
  return data;
}
async function stepSnapshot(page, params, _data, _args) {
  const opts = isRecord(params) ? params : {};
  return page.snapshot({
    interactive: typeof opts.interactive === "boolean" ? opts.interactive : false,
    compact: typeof opts.compact === "boolean" ? opts.compact : false,
    maxDepth: typeof opts.max_depth === "number" ? opts.max_depth : void 0,
    raw: typeof opts.raw === "boolean" ? opts.raw : false
  });
}
async function stepEvaluate(page, params, data, args) {
  const js = String(render(params, { args, data }));
  let result = await evaluateOnce(page, js);
  if (typeof result === "string") {
    const trimmed = result.trim();
    if (trimmed.startsWith("[") && trimmed.endsWith("]") || trimmed.startsWith("{") && trimmed.endsWith("}")) {
      try {
        result = JSON.parse(trimmed);
      } catch {
      }
    }
  }
  return result;
}

// src/observation/redaction.ts
function requestTarget(url) {
  return url.split(/[?#]/, 1)[0].replace(/^((?:https?:)?\/\/)[^/]*@/i, "$1");
}

// src/constants.ts
var DEFAULT_FETCH_TIMEOUT_MS = 3e4;
var DEFAULT_BROWSER_FETCH_TIMEOUT_MS = 15e3;

// src/pipeline/steps/fetch.ts
function renderBody(value, ctx, ancestors = /* @__PURE__ */ new Set()) {
  if (!Array.isArray(value) && !isRecord(value)) return render(value, ctx);
  if (ancestors.has(value)) throw new ArgumentError("Fetch body must not contain circular references.");
  ancestors.add(value);
  try {
    return Array.isArray(value) ? value.map((item) => renderBody(item, ctx, ancestors)) : Object.fromEntries(Object.entries(value).map(([key, item]) => [key, renderBody(item, ctx, ancestors)]));
  } finally {
    ancestors.delete(value);
  }
}
function prepareRequest(urlTemplate, method, params, ctx) {
  const queryParams = isRecord(params.params) ? params.params : {};
  const headers = isRecord(params.headers) ? params.headers : {};
  const renderedParams = {};
  for (const [k, v] of Object.entries(queryParams)) renderedParams[k] = String(render(v, ctx));
  const renderedHeaders = {};
  for (const [k, v] of Object.entries(headers)) renderedHeaders[k] = String(render(v, ctx));
  let url = String(urlTemplate.render(ctx));
  if (!url.trim()) throw new ArgumentError("Fetch requires a non-empty URL.");
  if (Object.keys(renderedParams).length > 0) {
    const qs = new URLSearchParams(renderedParams).toString();
    const fragmentAt = url.indexOf("#");
    const base = fragmentAt < 0 ? url : url.slice(0, fragmentAt);
    const fragment = fragmentAt < 0 ? "" : url.slice(fragmentAt);
    url = `${base}${base.includes("?") ? "&" : "?"}${qs}${fragment}`;
  }
  const request = { url, method, headers: renderedHeaders };
  if ("body" in params) {
    try {
      request.body = JSON.stringify(renderBody(params.body, ctx), (_key, value) => {
        if (value === void 0 || typeof value === "function" || typeof value === "symbol" || typeof value === "number" && !Number.isFinite(value)) {
          throw new ArgumentError("Fetch body contains a non-JSON value. Supply a value or use an explicit null.");
        }
        return value;
      });
    } catch (error) {
      if (error instanceof ArgumentError) throw error;
      throw new ArgumentError("Fetch body must be JSON-serializable.", getErrorMessage(error));
    }
    if (!Object.keys(renderedHeaders).some((key) => key.toLowerCase() === "content-type")) {
      renderedHeaders["Content-Type"] = "application/json";
    }
  }
  return request;
}
async function fetchSingle(page, request, timeoutMs) {
  const { url, method, headers, body } = request;
  if (page === null) {
    const signal = AbortSignal.timeout(timeoutMs ?? DEFAULT_FETCH_TIMEOUT_MS);
    try {
      const resp = await fetch(url, { method, headers, ...body !== void 0 ? { body } : {}, signal });
      if (!resp.ok) {
        await resp.body?.cancel().catch(() => {
        });
        throw new CliError("FETCH_ERROR", `HTTP ${resp.status} ${resp.statusText} from ${requestTarget(url)}`);
      }
      return method === "HEAD" || resp.status === 204 || resp.status === 205 ? null : await resp.json();
    } catch (error) {
      if (error instanceof CliError) throw error;
      if (!signal.aborted) throw new CliError("FETCH_ERROR", getErrorMessage(error), "Check the endpoint and the response format.");
      throw new CliError(
        "FETCH_ERROR",
        "Fetch timed out before the response completed.",
        "Check the endpoint or increase the fetch step timeout in seconds."
      );
    }
  }
  return page.fetchJson(url, { method, headers, ...timeoutMs !== void 0 ? { timeoutMs } : {}, ...body !== void 0 ? { body: JSON.parse(body) } : {} });
}
async function fetchBatchInBrowser(page, requests, concurrency, timeoutMs = DEFAULT_BROWSER_FETCH_TIMEOUT_MS) {
  const source = `
    async () => {
      const requests = JSON.parse(${JSON.stringify(JSON.stringify(requests))});
      const concurrency = ${concurrency};

      const results = new Array(requests.length);
      let idx = 0;

      async function worker() {
        while (idx < requests.length) {
          const i = idx++;
          const { url, method, headers, body } = requests[i];
          try {
            const resp = await fetch(url, {
              method, headers, credentials: "include", signal: AbortSignal.timeout(${timeoutMs}),
              ...(body !== undefined ? { body } : {}),
            });
            if (!resp.ok) {
              await resp.body?.cancel().catch(() => {});
              results[i] = { error: 'HTTP ' + resp.status + ' ' + resp.statusText, http: true };
              continue;
            }
            const value = method === 'HEAD' || resp.status === 204 || resp.status === 205 ? null : await resp.json();
            results[i] = { value };
          } catch (e) {
            results[i] = { error: e instanceof Error ? e.message : String(e) };
          }
        }
      }

      const workers = Array.from({ length: Math.min(concurrency, requests.length) }, () => worker());
      await Promise.all(workers);
      return results;
    }
  `;
  const results = ["GET", "HEAD"].includes(requests[0].method) ? await page.evaluate(source) : await evaluateOnce(page, source);
  return results.map((entry, index) => {
    if ("value" in entry) return entry.value;
    const target = requestTarget(requests[index].url);
    const error = entry.http ? `${entry.error} from ${target}` : entry.error;
    log.warn(`Batch fetch failed for ${target}: ${error}`);
    return { error };
  });
}
async function stepFetch(page, params, data, args) {
  const paramObject = isRecord(params) ? params : {};
  const urlOrObj = typeof params === "string" ? params : paramObject.url ?? "";
  const method = typeof paramObject.method === "string" ? paramObject.method.toUpperCase() : "GET";
  const urlTemplate = prepareTemplate(String(urlOrObj), "Fetch URL");
  if ("body" in paramObject && (method === "GET" || method === "HEAD")) {
    throw new ArgumentError(`Fetch body is not supported for ${method}. Set method to POST, PUT, PATCH, or DELETE.`);
  }
  if (paramObject.forEach !== void 0 && typeof paramObject.forEach !== "boolean") {
    throw new ArgumentError("Fetch forEach must be a boolean.");
  }
  if (paramObject.forEach === true && !Array.isArray(data)) {
    throw new ArgumentError("Fetch forEach requires array data from the preceding step.");
  }
  let timeoutMs;
  if (paramObject.timeout !== void 0) {
    const seconds = paramObject.timeout;
    if (typeof seconds !== "number" || !Number.isFinite(seconds) || seconds <= 0 || seconds * 1e3 > 2147483647) {
      throw new ArgumentError("Fetch timeout must be a positive number of seconds within the timer range.");
    }
    timeoutMs = Math.ceil(seconds * 1e3);
  }
  if (Array.isArray(data) && (paramObject.forEach ?? urlTemplate.referencesRow())) {
    const concurrency = paramObject.concurrency === void 0 ? 5 : paramObject.concurrency;
    if (typeof concurrency !== "number" || !Number.isInteger(concurrency) || concurrency < 1) {
      throw new ArgumentError(`Concurrency limit must be a positive integer. Received: "${String(concurrency)}"`);
    }
    const requests = data.map((item, index) => prepareRequest(urlTemplate, method, paramObject, { args, data, item, index }));
    if (requests.length === 0) return [];
    if (page !== null) return fetchBatchInBrowser(page, requests, concurrency, timeoutMs);
    return mapConcurrent(requests, concurrency, async (request) => {
      try {
        return await fetchSingle(null, request, timeoutMs);
      } catch (error) {
        const message = getErrorMessage(error);
        log.warn(`Batch fetch failed for ${requestTarget(request.url)}: ${message}`);
        return { error: message };
      }
    });
  }
  return fetchSingle(page, prepareRequest(urlTemplate, method, paramObject, { args, data }), timeoutMs);
}

// src/pipeline/steps/transform.ts
async function stepSelect(_page, params, data, args) {
  const pathStr = String(render(params, { args, data }));
  if (data && typeof data === "object") {
    let current = data;
    for (const part of pathStr.split(".")) {
      if (isRecord(current)) current = current[part];
      else if (Array.isArray(current) && /^\d+$/.test(part)) current = current[parseInt(part, 10)];
      else return null;
    }
    return current;
  }
  return data;
}
async function stepMap(_page, params, data, args) {
  if (!data || typeof data !== "object") return data;
  let source = data;
  if (isRecord(params) && "select" in params) {
    source = await stepSelect(null, params.select, data, args);
  }
  if (!source || typeof source !== "object") return source;
  let items = Array.isArray(source) ? source : [source];
  if (isRecord(source) && Array.isArray(source.data)) items = source.data;
  const fields = Object.entries(isRecord(params) ? params : {}).filter(([key]) => key !== "select").map(([key, template]) => [key, prepareTemplate(template).render]);
  return Array.from(items, (item, index) => {
    const ctx = { args, data: source, root: data, item, index };
    const row = {};
    for (const [key, evaluate] of fields) row[key] = evaluate(ctx);
    return row;
  });
}
async function stepFilter(_page, params, data, args) {
  if (!Array.isArray(data)) return data;
  return data.filter((item, i) => evalExpr(String(params), { args, item, index: i }));
}
function toFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}
async function stepSort(_page, params, data, _args) {
  if (!Array.isArray(data)) return data;
  const key = isRecord(params) ? String(params.by ?? "") : String(params);
  const reverse = isRecord(params) ? params.order === "desc" : false;
  return [...data].sort((a, b) => {
    const left = isRecord(a) ? a[key] : void 0;
    const right = isRecord(b) ? b[key] : void 0;
    const leftNum = toFiniteNumber(left);
    const rightNum = toFiniteNumber(right);
    let cmp;
    if (leftNum !== null && rightNum !== null) cmp = leftNum - rightNum;
    else if (leftNum !== null) cmp = -1;
    else if (rightNum !== null) cmp = 1;
    else cmp = String(left ?? "").localeCompare(String(right ?? ""), void 0, { numeric: true });
    return reverse ? -cmp : cmp;
  });
}
async function stepLimit(_page, params, data, args) {
  if (!Array.isArray(data)) return data;
  return data.slice(0, Number(render(params, { args, data })));
}

// src/pipeline/steps/intercept.ts
async function stepIntercept(page, params, data, args) {
  const cfg = params;
  if (!page || typeof cfg?.capture !== "string" || !cfg.capture.trim()) {
    throw new ConfigError("intercept requires a page and a non-empty capture pattern.");
  }
  const trigger = cfg.trigger ?? "";
  let action;
  if (trigger === "scroll") {
    action = () => page.scroll("down");
  } else if (trigger !== "") {
    const match = typeof trigger === "string" && /^(click|evaluate):([\s\S]+)$/.exec(trigger);
    if (!match) {
      throw new ConfigError(
        "intercept only observes requests in the current document.",
        "Navigate first, then use click, scroll or evaluate in that document. Read already rendered data directly."
      );
    }
    const [, kind, template] = match;
    const value = prepareTemplate(template, "intercept trigger").render({ args, data });
    if (kind === "click") {
      const ref = typeof value === "string" || typeof value === "number" ? String(value).trim().replace(/^@/, "").trim() : "";
      if (!ref) throw new ConfigError("intercept click requires a reference.");
      action = () => page.click(ref);
    } else {
      if (typeof value !== "string" || !value.trim()) throw new ConfigError("intercept evaluate requires a script.");
      action = () => evaluateOnce(page, normalizeEvaluateSource(value));
    }
  }
  const timeout = cfg.timeout ?? 8;
  if (!Number.isFinite(timeout) || timeout <= 0) {
    throw new ConfigError("intercept timeout must be a positive number of seconds.");
  }
  await page.installInterceptor(cfg.capture);
  await action?.();
  await page.waitForCapture(timeout);
  const responses = await page.getInterceptedRequests();
  if (!responses.length) {
    throw new EmptyResultError("intercept", "Check the capture pattern and trigger a new request in the current document.");
  }
  const result = responses.length === 1 ? responses[0] : responses;
  return cfg.select ? stepSelect(page, cfg.select, result, args) : result;
}

// src/pipeline/steps/tap.ts
init_interceptor();
async function stepTap(page, params, data, args) {
  if (!page) throw new ArgumentError("tap requires a browser page.");
  const cfg = typeof params === "object" && params !== null ? params : {};
  const storeName = String(render(cfg.store ?? "", { args, data }));
  const actionName = String(render(cfg.action ?? "", { args, data }));
  const capturePattern = String(render(cfg.capture ?? "", { args, data }));
  const timeout = cfg.timeout ?? 5;
  const selectPath = cfg.select ? String(render(cfg.select, { args, data })) : null;
  const framework = cfg.framework ?? null;
  const actionArgs = cfg.args ?? [];
  if (!Array.isArray(actionArgs)) throw new ArgumentError("tap: args must be an array.");
  if (!storeName || !actionName || !capturePattern) throw new CliError("TAP_MISSING_PARAMS", "tap: store, action and capture are required");
  if (!Number.isFinite(timeout) || timeout <= 0 || timeout * 1e3 > 2147483647) {
    throw new ArgumentError("tap: timeout must be a positive number of seconds within the timer range.");
  }
  const selectChain = selectPath ? selectPath.split(".").map((p) => `?.[${JSON.stringify(p)}]`).join("") : "";
  const values = actionArgs.map((value) => render(value, { args, data }));
  const tap = generateTapInterceptorJs(JSON.stringify(capturePattern));
  const js = `
    async () => {
      // \u2500\u2500 1. Setup capture proxy (fetch + XHR dual interception) \u2500\u2500
      ${tap.setupVar}
      ${tap.fetchPatch}
      ${tap.xhrPatch}

      try {
        // \u2500\u2500 2. Find store \u2500\u2500
        let store = null;
        const storeName = ${JSON.stringify(storeName)};
        const fw = ${JSON.stringify(framework)};

        const app = document.querySelector('#app');
        if (!fw || fw === 'pinia') {
          try {
            const pinia = app?.__vue_app__?.config?.globalProperties?.$pinia;
            if (pinia?._s) store = pinia._s.get(storeName);
          } catch {}
        }
        if (!store && (!fw || fw === 'vuex')) {
          try {
            const vuexStore = app?.__vue_app__?.config?.globalProperties?.$store
              ?? app?.__vue__?.$store;
            if (vuexStore) {
              store = { [${JSON.stringify(actionName)}]: (...a) => vuexStore.dispatch(storeName + '/' + ${JSON.stringify(actionName)}, ...a) };
            }
          } catch {}
        }

        if (!store) return { ok: false, error: 'Store not found: ' + storeName, hint: 'Page may not be fully loaded or store name may be incorrect' };
        if (typeof store[${JSON.stringify(actionName)}] !== 'function') {
          return { ok: false, error: 'Action not found: ' + ${JSON.stringify(actionName)} + ' on store ' + storeName,
            hint: 'Available: ' + Object.keys(store).filter(k => typeof store[k] === 'function' && !k.startsWith('$') && !k.startsWith('_')).join(', ') };
        }

        // One deadline covers both the action and capture. A pending action
        // cannot be cancelled, so a timeout must not suggest retrying it.
        let timer;
        let actionDone = false;
        const deadline = new Promise(r => { timer = setTimeout(r, ${Math.ceil(timeout * 1e3)}); });
        try {
          const action = store[${JSON.stringify(actionName)}](...JSON.parse(${JSON.stringify(JSON.stringify(values))}));
          const ready = Promise.resolve(action).then(() => { actionDone = true; return ${tap.promiseVar}; });
          await Promise.race([ready, deadline]);
          if (!actionDone) return { ok: false, unknownOutcome: true, error: 'Store action timed out. Its outcome is unknown.',
            hint: 'Do not retry until you verify the result on the page.' };
        } finally { clearTimeout(timer); }
      } finally {
        // \u2500\u2500 5. Always restore originals \u2500\u2500
        ${tap.restorePatch}
      }

      if (${tap.capturedVar} === undefined) return { ok: false, error: 'No matching response captured for pattern: ' + capturePattern,
        hint: 'Check the response URL pattern and the page session.' };
      const data = ${tap.capturedVar}${selectChain};
      if (data === undefined) return { ok: false, error: 'Missing response field: ' + ${JSON.stringify(selectPath)},
        hint: 'Check the tap select path against the current response.' };
      return { ok: true, data };
    }
  `;
  const result = await evaluateOnce(page, js);
  if (result?.unknownOutcome) throw new CliError("command_result_unknown", `tap: ${result.error}`, result.hint);
  if (!result?.ok) {
    throw new CommandExecutionError(`tap: ${result?.error ?? "store action returned no result"}`, result?.hint);
  }
  return result.data;
}

// src/pipeline/steps/download.ts
import * as fs4 from "node:fs";
import * as path4 from "node:path";
async function downloadCookies(page, url) {
  if (!page || !URL.canParse(url)) return void 0;
  const target = new URL(url);
  if (!["https:", "http:"].includes(target.protocol) || target.username || target.password) return void 0;
  return page.getCookies({ url });
}
async function stepDownload(page, params, data, args) {
  const p = typeof params === "object" && params !== null ? params : {};
  const urlTemplate = typeof params === "string" ? params : p.url ?? "";
  const dirTemplate = p.dir ?? "./downloads";
  const filenameTemplate = p.filename ?? "";
  const concurrency = typeof p.concurrency === "number" ? p.concurrency : 3;
  const skipExisting = p.skip_existing !== false;
  const timeout = typeof p.timeout === "number" ? p.timeout * 1e3 : 3e4;
  const useYtdlp = p.use_ytdlp ?? false;
  const ytdlpArgs = Array.isArray(p.ytdlp_args) ? p.ytdlp_args.map((v) => String(v)) : [];
  const contentType = p.type ?? "auto";
  const showProgress = p.progress !== false;
  const contentTemplate = p.content;
  const metadataTemplate = p.metadata;
  const dir = String(render(dirTemplate, { args, data }));
  fs4.mkdirSync(dir, { recursive: true });
  const items = Array.isArray(data) ? data : data ? [data] : [];
  if (items.length === 0) {
    return [];
  }
  const tracker = new DownloadProgressTracker(items.length, showProgress);
  const results = await mapConcurrent(items, concurrency, async (item, index) => {
    const startTime = Date.now();
    const url = String(render(urlTemplate, { args, data, item, index }));
    if (!url) {
      tracker.onFileComplete(false);
      return {
        ...item,
        _download: { status: "failed", error: "Empty URL" }
      };
    }
    let filename;
    if (filenameTemplate) {
      filename = String(render(filenameTemplate, { args, data, item, index }));
    } else {
      filename = generateFilename(url, index);
    }
    filename = sanitizeFilename(filename) || generateFilename(url, index);
    const destPath = path4.join(dir, filename);
    if (skipExisting && fs4.existsSync(destPath)) {
      tracker.onFileComplete(true, true);
      return {
        ...item,
        _download: {
          status: "skipped",
          path: destPath,
          size: fs4.statSync(destPath).size
        }
      };
    }
    const progressBar = tracker.onFileStart(filename, index);
    const detectedType = contentType === "auto" ? detectContentType(url) : contentType;
    const shouldUseYtdlp = useYtdlp || detectedType === "video" && requiresYtdlp(url);
    let result;
    try {
      if (detectedType === "document" && contentTemplate) {
        const content = String(render(contentTemplate, { args, data, item, index }));
        const metadata = metadataTemplate ? Object.fromEntries(
          Object.entries(metadataTemplate).map(([k, v]) => [k, render(v, { args, data, item, index })])
        ) : void 0;
        const ext = path4.extname(filename).toLowerCase();
        const format = ext === ".json" ? "json" : ext === ".html" ? "html" : "markdown";
        result = await saveDocument(content, destPath, format, metadata);
        if (progressBar) {
          progressBar.complete(result.success, result.success ? formatBytes(result.size) : void 0);
        }
      } else if (shouldUseYtdlp) {
        result = await ytdlpDownload(url, destPath, {
          browserCookies: await downloadCookies(page, url),
          extraArgs: ytdlpArgs,
          onProgress: (percent) => {
            if (progressBar) {
              progressBar.update(percent, 100);
            }
          }
        });
        if (progressBar) {
          progressBar.complete(result.success, result.success ? formatBytes(result.size) : void 0);
        }
      } else {
        result = await httpDownload(url, destPath, {
          browserCookies: await downloadCookies(page, url),
          timeout,
          onProgress: (received, total) => {
            if (progressBar) {
              progressBar.update(received, total);
            }
          }
        });
        if (progressBar) {
          progressBar.complete(result.success, result.success ? formatBytes(result.size) : void 0);
        }
      }
    } catch (err) {
      const msg = getErrorMessage(err);
      result = { success: false, size: 0, error: msg };
      if (progressBar) {
        progressBar.fail(msg);
      }
    }
    tracker.onFileComplete(result.success);
    const duration = Date.now() - startTime;
    return {
      ...item,
      _download: {
        status: result.success ? "success" : "failed",
        path: result.success ? destPath : void 0,
        size: result.size,
        error: result.error,
        duration
      }
    };
  });
  tracker.finish();
  return results;
}

// src/pipeline/registry.ts
var _stepRegistry = /* @__PURE__ */ new Map();
function getStep(name) {
  return _stepRegistry.get(name);
}
function registerStep(name, handler) {
  _stepRegistry.set(name, handler);
}
registerStep("navigate", stepNavigate);
registerStep("fetch", stepFetch);
registerStep("select", stepSelect);
registerStep("evaluate", stepEvaluate);
registerStep("snapshot", stepSnapshot);
registerStep("click", stepClick);
registerStep("type", stepType);
registerStep("fill", stepFill);
registerStep("wait", stepWait);
registerStep("press", stepPress);
registerStep("map", stepMap);
registerStep("filter", stepFilter);
registerStep("sort", stepSort);
registerStep("limit", stepLimit);
registerStep("intercept", stepIntercept);
registerStep("tap", stepTap);
registerStep("download", stepDownload);

// src/pipeline/executor.ts
async function executePipeline(page, pipeline2, ctx = {}) {
  const args = ctx.args ?? {};
  const debug = ctx.debug ?? false;
  let data = null;
  const total = pipeline2.length;
  for (let i = 0; i < pipeline2.length; i++) {
    const step = pipeline2[i];
    if (!step || typeof step !== "object") continue;
    for (const [op, params] of Object.entries(step)) {
      if (debug) debugStepStart(i + 1, total, op, params);
      const handler = getStep(op);
      if (handler) {
        data = await executeStepWithRetry(handler, page, params, data, args, op, ctx.stepRetries);
      } else {
        throw new ConfigError(
          `Unknown pipeline step "${op}" at index ${i}.`,
          "Check the YAML pipeline step name or register the custom step before execution."
        );
      }
      if (debug) debugStepResult(data);
    }
  }
  return data;
}
async function executeStepWithRetry(handler, page, params, data, args, op, configRetries) {
  const maxRetries = op === "wait" || op === "snapshot" ? configRetries ?? 2 : 0;
  for (let attempt = 0; ; attempt++) {
    try {
      return await handler(page, params, data, args);
    } catch (err) {
      if (attempt >= maxRetries || !isTransientBrowserError(err)) throw err;
      await new Promise((resolve) => setTimeout(resolve, 1e3));
    }
  }
}
function debugStepStart(stepNum, total, op, params) {
  let preview = "";
  if (typeof params === "string") {
    preview = params.length <= 80 ? ` \u2192 ${params}` : ` \u2192 ${params.slice(0, 77)}...`;
  } else if (params && typeof params === "object" && !Array.isArray(params)) {
    preview = ` (${Object.keys(params).join(", ")})`;
  }
  log.step(stepNum, total, op, preview);
}
function debugStepResult(data) {
  if (data === null || data === void 0) {
    log.stepResult("(no data)");
  } else if (Array.isArray(data)) {
    log.stepResult(`${data.length} items`);
  } else if (typeof data === "object") {
    const keys = Object.keys(data).slice(0, 5);
    log.stepResult(`dict (${keys.join(", ")}${Object.keys(data).length > 5 ? "..." : ""})`);
  } else if (typeof data === "string") {
    const p = data.slice(0, 60).replace(/\n/g, "\\n");
    log.stepResult(`"${p}${data.length > 60 ? "..." : ""}"`);
  } else {
    log.stepResult(`${typeof data}`);
  }
}

// src/browser/ref-identity.ts
var REF_LIVE_JS = `
  function liveElement(record) {
    const el = record?.element?.deref();
    return el?.isConnected && el.ownerDocument === document ? el : null;
  }
`;
var REF_FINGERPRINT_JS = `
  function bindRef(el, fingerprint = fingerprintOf(el)) {
    return { ...fingerprint, element: new WeakRef(el) };
  }
  function fingerprintOf(el) {
    return {
      tag: el.tagName.toLowerCase(),
      role: el.getAttribute('role') || '',
      text: (el.textContent || '').trim().slice(0, 30),
      ariaLabel: el.getAttribute('aria-label') || '',
      id: el.id || '',
      testId: el.getAttribute('data-testid') || el.getAttribute('data-test') || '',
    };
  }
`;
var REF_MATCH_JS = `
  ${REF_LIVE_JS}
  ${REF_FINGERPRINT_JS}
  function classifyMatch(fp, live) {
    if (fp.tag !== live.tag || (fp.id && fp.id !== live.id) || (fp.testId && fp.testId !== live.testId)) {
      return 'mismatch';
    }
    const textMatches = !fp.text || (live.text && (live.text.startsWith(fp.text) || fp.text.startsWith(live.text)));
    if (textMatches && (!fp.role || fp.role === live.role) && (!fp.ariaLabel || fp.ariaLabel === live.ariaLabel)) {
      return 'exact';
    }
    // A stable DOM or test ID survives label changes and localization.
    return fp.id || fp.testId ? 'stable' : 'mismatch';
  }
`;
var REF_INDEX_JS = `
  ${REF_MATCH_JS}
  function liveRefs(identity) {
    const refs = new Map();
    for (const [ref, fp] of Object.entries(identity)) {
      const el = liveElement(fp);
      if (el && classifyMatch(fp, fingerprintOf(el)) !== 'mismatch') refs.set(el, ref);
    }
    return refs;
  }
`;

// src/browser/rendered-text.ts
var RENDERED_TEXT_JS = `
  // innerText can return raw textContent on an unrendered target.
  function isRendered(node) {
    if (node.closest?.('script, style, noscript, template, [hidden]')) return false;
    for (; node; node = node.parentElement) {
      if (node.checkVisibility?.({ visibilityProperty: true, opacityProperty: true, contentVisibilityAuto: true })) return true;
      const style = node.ownerDocument?.defaultView?.getComputedStyle(node);
      if (!style) return false;
      // display:contents has no box of its own but its children still render.
      if (node.checkVisibility && style.display !== 'contents') return false;
      if (style.display === 'none' || style.visibility === 'hidden' || style.visibility === 'collapse'
          || style.contentVisibility === 'hidden' || style.opacity === '0') return false;
    }
    return true;
  }
  function renderedText(el) {
    if (!isRendered(el)) return '';
    const text = el.innerText;
    if (typeof text === 'string') return text.trim();

    // SVG lacks innerText. Only collect text nodes with rendered parents.
    const walker = el.ownerDocument.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let value = '';
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.parentElement && isRendered(node.parentElement)) value += node.data;
    }
    return value.trim();
  }
`;

// src/browser/target-resolver.ts
function resolveTargetJs(ref, opts = {}) {
  const safeRef = JSON.stringify(ref);
  const nthJs = opts.nth !== void 0 ? String(opts.nth | 0) : "null";
  const firstOnMulti = opts.firstOnMulti === true ? "true" : "false";
  return `
    (() => {
      const ref = ${safeRef};
      const nth = ${nthJs};
      const firstOnMulti = ${firstOnMulti};
      window.__resolved = null;
      const identity = window.__opencli_ref_identity || {};

      // \u2500\u2500 Classify input \u2500\u2500
      // Numeric = snapshot ref. Everything else is handed to querySelectorAll
      // and whatever the browser parser accepts is a valid selector. No regex
      // shortlist up front: \`find --css\` and \`get/click/type/select\` must agree
      // on the same selector surface (see contract note at the top of this file).
      const isNumeric = /^\\d+$/.test(ref);

      if (isNumeric) {
        ${REF_MATCH_JS}
        const fp = identity[ref];
        let el = liveElement(fp);
        // A detached binding cannot be reclaimed by a matching page attribute.
        if (!fp?.element) {
          let tagged = document.querySelectorAll('[data-opencli-ref="' + ref + '"]');
          if (!tagged.length) tagged = document.querySelectorAll('[data-ref="' + ref + '"]');
          if (tagged.length > 1) {
            return {
              ok: false, code: 'stale_ref', matches_n: tagged.length,
              message: 'ref=' + ref + ' appears on multiple elements.',
              hint: 'Re-run opencli browser state to refresh the page references.',
            };
          }
          el = tagged[0];
        }
        if (el) {
          // Older snapshots can carry a unique ref without a fingerprint.
          const level = fp ? classifyMatch(fp, fingerprintOf(el)) : 'exact';
          if (level !== 'mismatch') {
            window.__resolved = el;
            return { ok: true, matches_n: 1, match_level: level };
          }
        }

        // A re-mounted component can lose its ref annotation. Only inspect
        // candidates with the strongest available identifier and require
        // uniqueness even for HTML IDs. Page values never enter a selector.
        function reidentify() {
          if (!fp) return null;
          const selector = fp.id ? '[id]' : fp.testId ? '[data-testid], [data-test]' : fp.ariaLabel ? '[aria-label]' : '';
          if (!selector) return null;
          let match = null;
          for (const node of document.querySelectorAll(selector)) {
            if (fp.id && node.id !== fp.id) continue;
            if (fp.testId && (node.getAttribute('data-testid') || node.getAttribute('data-test')) !== fp.testId) continue;
            if (!fp.id && !fp.testId && node.getAttribute('aria-label') !== fp.ariaLabel) continue;
            if (classifyMatch(fp, fingerprintOf(node)) === 'mismatch') continue;
            if (match) return null;
            match = node;
          }
          return match;
        }
        const recovered = reidentify();
        if (recovered) {
          identity[ref] = bindRef(recovered);
          window.__resolved = recovered;
          return { ok: true, matches_n: 1, match_level: 'reidentified' };
        }
        return {
          ok: false,
          code: fp ? 'stale_ref' : 'not_found',
          message: fp ? 'ref=' + ref + ' no longer identifies the original <' + fp.tag + '> element.'
            : 'ref=' + ref + ' not found in DOM',
          hint: 'The page may have changed. Re-run opencli browser state to get a fresh snapshot.',
        };
      }

      // \u2500\u2500 CSS selector path (any non-numeric input) \u2500\u2500
      {
        let matches;
        try {
          matches = document.querySelectorAll(ref);
        } catch (e) {
          return {
            ok: false,
            code: 'invalid_selector',
            message: 'Invalid CSS selector: ' + ref + ' (' + ((e && e.message) || String(e)) + ')',
            hint: 'Check the selector syntax. Use ref numbers from snapshot for reliable targeting.',
          };
        }

        if (matches.length === 0) {
          return {
            ok: false,
            code: 'selector_not_found',
            message: 'CSS selector "' + ref + '" matched 0 elements',
            hint: 'The element may not exist or may be hidden. Re-run \`opencli browser state\` to check, or use \`opencli browser find --css\` to explore candidates.',
            matches_n: 0,
          };
        }

        if (nth !== null) {
          if (nth < 0 || nth >= matches.length) {
            return {
              ok: false,
              code: 'selector_nth_out_of_range',
              message: 'CSS selector "' + ref + '" matched ' + matches.length + ' elements, but --nth=' + nth + ' is out of range',
              hint: 'Use --nth between 0 and ' + (matches.length - 1) + ', or omit --nth to target the first match (read ops) or require explicit disambiguation (write ops).',
              matches_n: matches.length,
            };
          }
          window.__resolved = matches[nth];
          return { ok: true, matches_n: matches.length, match_level: 'exact' };
        }

        if (matches.length > 1 && !firstOnMulti) {
          ${RENDERED_TEXT_JS}
          const candidates = [];
          const limit = Math.min(matches.length, 5);
          for (let i = 0; i < limit; i++) {
            const m = matches[i];
            const tag = m.tagName.toLowerCase();
            const text = renderedText(m).slice(0, 40);
            const id = m.id ? '#' + m.id : '';
            candidates.push('<' + tag + id + '>' + (text ? ' "' + text + '"' : ''));
          }
          return {
            ok: false,
            code: 'selector_ambiguous',
            message: 'CSS selector "' + ref + '" matched ' + matches.length + ' elements',
            hint: 'Pass --nth <n> (0-based) to pick one, or use a more specific selector. Use \`opencli browser find --css\` to list all candidates.',
            candidates: candidates,
            matches_n: matches.length,
          };
        }

        // Single match, OR multi-match with firstOnMulti (read path)
        window.__resolved = matches[0];
        return { ok: true, matches_n: matches.length, match_level: 'exact' };
      }
    })()
  `;
}
var CHECK_CLICK_TARGET_JS = `
  if (el.isConnected === false) throw new Error('The click target left the document');
  if (el.closest?.(':disabled, [aria-disabled="true"], [inert]')) throw new Error('The click target is disabled');
`;
function boundingRectResolvedJs(opts = {}) {
  const shouldScroll = opts.skipScroll ? "false" : "true";
  const forClick = opts.forClick ? "true" : "false";
  return `
    (() => {
      const el = window.__resolved;
      if (!el) throw new Error('No resolved element');
      if (${shouldScroll}) el.scrollIntoView({ behavior: 'instant', block: 'center' });

      const FOR_CLICK = ${forClick};
      if (FOR_CLICK) { ${CHECK_CLICK_TARGET_JS} }
      // hover()/dblClick() want the plain element centre \u2014 the retarget + hit-test
      // below are click-only so those actions keep their original behaviour.
      if (!FOR_CLICK) {
        const r0 = el.getBoundingClientRect();
        return {
          x: Math.round(r0.left + r0.width / 2),
          y: Math.round(r0.top + r0.height / 2),
          w: Math.round(r0.width),
          h: Math.round(r0.height),
          visible: Math.round(r0.width) > 0 && Math.round(r0.height) > 0,
        };
      }

      // Does this node OWN a click handler? Deliberately excludes cursor:pointer,
      // which is an *inherited* CSS property \u2014 an <svg> icon inside a clickable
      // <div> inherits the pointer cursor but owns no handler, so cursor can't
      // decide whether a node is the real click target. See issue #2071.
      const ownsClickHandler = (node) => {
        if (!node || node.nodeType !== 1) return false;
        const tag = node.tagName.toLowerCase();
        if (['a','button','input','select','textarea','label','summary'].includes(tag)) return true;
        const role = node.getAttribute && node.getAttribute('role');
        if (role && ['button','link','menuitem','menuitemcheckbox','menuitemradio','tab','option','checkbox','radio','switch'].includes(role)) return true;
        if (typeof node.onclick === 'function') return true;
        if (node.hasAttribute && (node.hasAttribute('onclick') || node.hasAttribute('jsaction'))) return true;
        try {
          for (const k in node) {
            if (k.charCodeAt(0) === 95 && (k.indexOf('__reactProps$') === 0 || k.indexOf('__reactEventHandlers$') === 0)) {
              const p = node[k];
              if (p && (p.onClick || p.onMouseDown || p.onMouseUp)) return true;
            }
          }
        } catch (e) {}
        return false;
      };
      // A retarget destination just needs to look clickable; here cursor:pointer
      // IS a useful signal (the ancestor is where it was set).
      const isClickableAncestor = (node) => {
        if (ownsClickHandler(node)) return true;
        try { return window.getComputedStyle(node).cursor === 'pointer'; } catch (e) { return false; }
      };

      // #2071: if the resolved node owns no click handler but a nearby ancestor
      // is clickable, aim at that ancestor so the handler fires.
      let target = el;
      let retargeted = false;
      if (!ownsClickHandler(el)) {
        let a = el.parentElement, hops = 0;
        while (a && hops < 4) {
          if (isClickableAncestor(a)) { target = a; retargeted = true; break; }
          a = a.parentElement; hops++;
        }
      }

      const rect = target.getBoundingClientRect();
      const w = Math.round(rect.width);
      const h = Math.round(rect.height);
      // #2674: a retargeted ancestor usually spans sibling rows or padding, so
      // its centre can be empty space where a trusted click hits the container
      // background while the hit-test still answers with the container itself \u2014
      // the click reports success without activating what was resolved. Aim
      // inside the resolved element's own box instead; events there still
      // bubble to the ancestor's handler, so #2071 keeps working. A resolved
      // element with no measurable box keeps the ancestor centre.
      const selfRect = retargeted ? el.getBoundingClientRect() : rect;
      const aim = (selfRect.width > 0 && selfRect.height > 0) ? selfRect : rect;
      const hitTarget = aim === selfRect ? el : target;
      let x = aim.left + aim.width / 2;
      let y = aim.top + aim.height / 2;
      const visible = w > 0 && h > 0;

      // #2076: verify the click point actually lands on the target. A trusted
      // CDP click hit-tests at (x,y) and delivers the event to whatever is
      // topmost there \u2014 an overlay/sibling can silently swallow it. Classify:
      //   'target'   \u2014 the point is the target or a light-DOM descendant.
      //   'ancestor' \u2014 the point is an ANCESTOR of the target. This is the
      //                open-shadow-DOM case (elementFromPoint returns the shadow
      //                *host*, not the shadow content) and the "point sits over
      //                the target's own wrapper background" case. In both a CDP
      //                click at (x,y) still reaches the target \u2014 CDP hit-testing
      //                pierces shadow roots, and light-DOM clicks bubble up \u2014 so
      //                it is trustworthy, unlike an unrelated overlay.
      //   'other'    \u2014 an unrelated element covers the point (the real overlay
      //                bug); the caller then dispatches a direct DOM click.
      const hitClass = (px, py) => {
        let at = null;
        try { at = document.elementFromPoint(px, py); } catch (e) { return 'none'; }
        if (!at) return 'none';
        if (at === hitTarget || hitTarget.contains(at)) return 'target';
        if (at.contains && at.contains(hitTarget)) return 'ancestor';
        return 'other';
      };
      let hit = visible ? hitClass(x, y) : 'none';
      if (visible && hit !== 'target' && hit !== 'ancestor') {
        // Probe inside the aim box, not the retargeted ancestor's: an ancestor
        // probe can land on a sibling or empty gap and activate the wrong
        // thing. See #2674.
        const cands = [
          [aim.left + aim.width * 0.5, aim.top + aim.height * 0.25],
          [aim.left + aim.width * 0.25, aim.top + aim.height * 0.5],
          [aim.left + aim.width * 0.75, aim.top + aim.height * 0.5],
          [aim.left + aim.width * 0.5, aim.top + aim.height * 0.75],
          [aim.left + Math.min(3, aim.width / 2), aim.top + Math.min(3, aim.height / 2)],
          [aim.right - Math.min(3, aim.width / 2), aim.bottom - Math.min(3, aim.height / 2)],
        ];
        for (const c of cands) {
          const px = c[0], py = c[1];
          const hc = hitClass(px, py);
          if (hc === 'target' || hc === 'ancestor') { x = px; y = py; hit = hc; break; }
        }
      }
      return { x, y, w, h, visible, hit, retargeted };
    })()
  `;
}
function clickResolvedJs(opts = {}) {
  const shouldScroll = opts.skipScroll ? "false" : "true";
  return `
    (() => {
      const el = window.__resolved;
      if (!el) throw new Error('No resolved element');
      if (${shouldScroll}) el.scrollIntoView({ behavior: 'instant', block: 'center' });
      ${CHECK_CLICK_TARGET_JS}
      el.click();
      return { status: 'clicked' };
    })()
  `;
}
function typeResolvedJs(text) {
  const safeText = JSON.stringify(text);
  return `
    (() => {
      const el = window.__resolved;
      if (!el) throw new Error('No resolved element');
      el.focus();
      if (el.isContentEditable) {
        const sel = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(el);
        sel.removeAllRanges();
        sel.addRange(range);
        document.execCommand('delete', false);
        document.execCommand('insertText', false, ${safeText});
        el.dispatchEvent(new Event('input', { bubbles: true }));
      } else {
        const proto = el instanceof HTMLTextAreaElement
          ? HTMLTextAreaElement.prototype
          : HTMLInputElement.prototype;
        const nativeSetter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
        if (nativeSetter) {
          nativeSetter.call(el, ${safeText});
        } else {
          el.value = ${safeText};
        }
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }
      return 'typed';
    })()
  `;
}
function prepareNativeTypeResolvedJs(opts = {}) {
  const shouldScroll = opts.skipScroll ? "false" : "true";
  const shouldFocus = opts.skipFocus ? "false" : "true";
  return `
    (() => {
      const original = window.__resolved;
      if (!original) throw new Error('No resolved element');

      function nearestContentEditableHost(el) {
        let current = el;
        while (current && current.nodeType === 1) {
          if (current.hasAttribute && current.hasAttribute('contenteditable')) return current;
          current = current.parentElement;
        }
        return el.isContentEditable ? el : null;
      }

      const editableHost = original.isContentEditable ? nearestContentEditableHost(original) : null;
      const inputTypes = new Set(['', 'text', 'search', 'url', 'tel', 'email', 'password']);
      const isInput = original instanceof HTMLInputElement;
      const isTextarea = original instanceof HTMLTextAreaElement;
      const isTextControl = isTextarea || (isInput && inputTypes.has((original.getAttribute('type') || original.type || '').toLowerCase()));
      const el = editableHost || (isTextControl ? original : null);

      if (!el) {
        return {
          ok: false,
          reason: 'not_editable',
          tag: original.tagName ? original.tagName.toLowerCase() : '',
        };
      }

      window.__resolved = el;
      if (${shouldScroll}) el.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'nearest' });
      if (${shouldFocus}) {
        try {
          el.focus({ preventScroll: true });
        } catch (_) {
          el.focus();
        }
      }

      if (editableHost) {
        const sel = window.getSelection();
        if (!sel) return { ok: false, reason: 'selection_unavailable', mode: 'contenteditable' };
        const range = document.createRange();
        range.selectNodeContents(el);
        sel.removeAllRanges();
        sel.addRange(range);
        return { ok: true, mode: 'contenteditable' };
      }

      let selected = false;
      try {
        if (typeof el.setSelectionRange === 'function') {
          el.setSelectionRange(0, String(el.value || '').length);
          selected = true;
        }
      } catch (_) {}
      try {
        if (!selected && typeof el.select === 'function') {
          el.select();
          selected = true;
        }
      } catch (_) {}

      return selected
        ? { ok: true, mode: isTextarea ? 'textarea' : 'input' }
        : { ok: false, reason: 'selection_unavailable', mode: isTextarea ? 'textarea' : 'input' };
    })()
  `;
}
function verifyFilledResolvedJs(expected) {
  const safeText = JSON.stringify(expected);
  return `
    (() => {
      const el = window.__resolved;
      if (!el) return { ok: false, reason: 'no_resolved_element' };

      const tag = el.tagName ? el.tagName.toLowerCase() : '';
      const isInput = el instanceof HTMLInputElement;
      const isTextarea = el instanceof HTMLTextAreaElement;
      const mode = el.isContentEditable
        ? 'contenteditable'
        : isTextarea
          ? 'textarea'
          : isInput
            ? 'input'
            : '';

      if (!mode) {
        return {
          ok: false,
          reason: 'not_editable',
          tag,
          role: el.getAttribute ? (el.getAttribute('role') || '') : '',
        };
      }

      const actual = mode === 'contenteditable' ? (el.innerText || '') : String(el.value || '');
      return {
        ok: actual === ${safeText},
        actual,
        expected: ${safeText},
        length: actual.length,
        mode,
      };
    })()
  `;
}
function scrollResolvedJs(opts = {}) {
  const shouldScroll = opts.skipScroll ? "false" : "true";
  return `
    (() => {
      const el = window.__resolved;
      if (!el) throw new Error('No resolved element');
      if (${shouldScroll}) el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
      ${RENDERED_TEXT_JS}
      return { scrolled: true, tag: el.tagName.toLowerCase(), text: renderedText(el).slice(0, 80) };
    })()
  `;
}

// src/browser/compound.ts
var COMPOUND_SELECT_OPTIONS_CAP = 50;
var COMPOUND_LABEL_CAP = 80;
var COMPOUND_INFO_JS = `
function compoundInfoOf(el) {
  if (!el || !el.tagName) return null;
  const tag = el.tagName;
  const LABEL_CAP = ${COMPOUND_LABEL_CAP};
  const OPTS_CAP = ${COMPOUND_SELECT_OPTIONS_CAP};
  if (tag === 'INPUT') {
    const type = (el.getAttribute('type') || 'text').toLowerCase();
    const FORMATS = {
      'date': 'YYYY-MM-DD',
      'time': 'HH:MM',
      'datetime-local': 'YYYY-MM-DDTHH:MM',
      'month': 'YYYY-MM',
      'week': 'YYYY-W##',
    };
    if (FORMATS[type]) {
      const info = {
        control: type,
        format: FORMATS[type],
        current: (el.value == null ? '' : String(el.value)),
      };
      const min = el.getAttribute('min');
      if (min) info.min = min;
      const max = el.getAttribute('max');
      if (max) info.max = max;
      return info;
    }
    if (type === 'file') {
      const info = {
        control: 'file',
        multiple: !!el.multiple,
        current: [],
      };
      const accept = el.getAttribute('accept');
      if (accept) info.accept = accept;
      try {
        if (el.files && el.files.length) {
          for (let i = 0; i < el.files.length; i++) {
            const name = (el.files[i].name || '').slice(0, LABEL_CAP);
            info.current.push(name);
          }
        }
      } catch (_) {}
      return info;
    }
    return null;
  }
  if (tag === 'SELECT') {
    const multiple = !!el.multiple;
    const options = [];
    const selectedLabels = [];
    let total = 0;
    try {
      const opts = el.options || [];
      total = opts.length;
      // Walk ALL options so \`current\` reflects selections that sit beyond the
      // serialization cap. Only the first OPTS_CAP entries get pushed into
      // options[]; anything past the cap still contributes to selectedLabels
      // so agents see the true current state of big dropdowns.
      for (let i = 0; i < opts.length; i++) {
        const o = opts[i];
        const labelRaw = (o.label != null && o.label !== '') ? o.label : (o.text || '');
        const label = String(labelRaw).trim().slice(0, LABEL_CAP);
        if (i < OPTS_CAP) {
          const entry = { label: label, value: o.value, selected: !!o.selected };
          if (o.disabled) entry.disabled = true;
          options.push(entry);
        }
        if (o.selected) selectedLabels.push(label);
      }
    } catch (_) {}
    return {
      control: 'select',
      multiple: multiple,
      current: multiple ? selectedLabels : (selectedLabels[0] || ''),
      options: options,
      options_total: total,
    };
  }
  return null;
}
`;

// src/browser/dom-snapshot.ts
function getFormStateJs() {
  return `
    (() => {
      ${RENDERED_TEXT_JS}
      ${REF_INDEX_JS}
      const identity = window.__opencli_ref_identity || {};
      const refs = liveRefs(identity);
      const result = { forms: [], orphanFields: [] };

      // Collect all forms
      for (const form of document.forms) {
        const formData = {
          id: form.id || null,
          name: form.name || null,
          action: form.action || null,
          method: (form.method || 'get').toUpperCase(),
          fields: [],
        };
        for (const el of form.elements) {
          const field = extractField(el);
          if (field) formData.fields.push(field);
        }
        if (formData.fields.length > 0) result.forms.push(formData);
      }

      // Collect orphan fields (not inside a form)
      const allInputs = document.querySelectorAll('input, textarea, select, [contenteditable="true"]');
      for (const el of allInputs) {
        if (el.form) continue; // already in a form
        const field = extractField(el);
        if (field) result.orphanFields.push(field);
      }

      function extractField(el) {
        const tag = el.tagName.toLowerCase();
        const type = (el.getAttribute('type') || (tag === 'textarea' ? 'textarea' : tag === 'select' ? 'select' : 'text')).toLowerCase();
        if (type === 'hidden' || type === 'submit' || type === 'button' || type === 'reset' || !isRendered(el)) return null;
        const name = el.name || el.id || null;
        const legacy = el.getAttribute('data-opencli-ref');
        const ref = refs.get(el) ?? (legacy && !identity[legacy]?.element ? legacy : null);
        const label = findLabel(el);
        let value;
        if (tag === 'select') {
          const opt = el.options?.[el.selectedIndex];
          value = opt ? opt.textContent.trim() : '';
        } else if (type === 'checkbox' || type === 'radio') {
          value = el.checked;
        } else if (type === 'password') {
          value = el.value ? '\u2022\u2022\u2022\u2022' : '';
        } else if (el.isContentEditable) {
          value = renderedText(el).slice(0, 200);
        } else {
          value = (el.value || '').slice(0, 200);
        }
        return { tag, type, name, ref, label, value, required: el.required || false, disabled: el.disabled || false };
      }

      function findLabel(el) {
        // 1. aria-label
        if (el.getAttribute('aria-label')) return el.getAttribute('aria-label');
        const label = el.labels?.[0] || el.closest('label');
        if (label) return renderedText(label).slice(0, 80);
        return el.placeholder || null;
      }

      return result;
    })()
  `.trim();
}
function generateSnapshotJs(opts = {}) {
  const viewportExpand = opts.viewportExpand ?? 800;
  const maxDepth = Math.max(1, Math.min(opts.maxDepth ?? 50, 200));
  const interactiveOnly = opts.interactiveOnly ?? false;
  const maxTextLength = opts.maxTextLength ?? 120;
  const includeScrollInfo = opts.includeScrollInfo ?? true;
  const bboxDedup = opts.bboxDedup ?? true;
  const includeShadowDom = opts.includeShadowDom ?? true;
  const includeIframes = opts.includeIframes ?? true;
  const maxIframes = opts.maxIframes ?? 5;
  const paintOrderCheck = opts.paintOrderCheck ?? true;
  const annotateRefs = opts.annotateRefs ?? false;
  const reportHidden = opts.reportHidden ?? true;
  const filterAds = opts.filterAds ?? true;
  const markdownTables = opts.markdownTables ?? true;
  const previousHashes = opts.previousHashes ?? null;
  return `
(() => {
  'use strict';

  ${COMPOUND_INFO_JS}
  ${RENDERED_TEXT_JS}

  // \u2500\u2500 Config \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  const VIEWPORT_EXPAND = ${viewportExpand};
  const MAX_DEPTH = ${maxDepth};
  const INTERACTIVE_ONLY = ${interactiveOnly};
  const MAX_TEXT_LEN = ${maxTextLength};
  const INCLUDE_SCROLL_INFO = ${includeScrollInfo};
  const BBOX_DEDUP = ${bboxDedup};
  const INCLUDE_SHADOW_DOM = ${includeShadowDom};
  const INCLUDE_IFRAMES = ${includeIframes};
  const MAX_IFRAMES = ${maxIframes};
  const PAINT_ORDER_CHECK = ${paintOrderCheck};
  const ANNOTATE_REFS = ${annotateRefs};
  const REPORT_HIDDEN = ${reportHidden};
  const FILTER_ADS = ${filterAds};
  const MARKDOWN_TABLES = ${markdownTables};
  const PREV_HASHES = ${previousHashes ? `new Set(${previousHashes})` : "null"};

  // \u2500\u2500 Constants \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

  const SKIP_TAGS = new Set([
    'script', 'style', 'noscript', 'link', 'meta', 'head',
    'template', 'br', 'wbr', 'col', 'colgroup',
  ]);

  const SVG_CHILDREN = new Set([
    'path', 'rect', 'g', 'circle', 'ellipse', 'line', 'polyline',
    'polygon', 'use', 'defs', 'clippath', 'mask', 'pattern',
    'text', 'tspan', 'lineargradient', 'radialgradient', 'stop',
    'filter', 'fegaussianblur', 'fecolormatrix', 'feblend',
    'symbol', 'marker', 'foreignobject', 'desc', 'title',
  ]);

  const INTERACTIVE_TAGS = new Set([
    'a', 'button', 'input', 'select', 'textarea', 'details',
    'summary', 'option', 'optgroup',
  ]);

  const INTERACTIVE_ROLES = new Set([
    'button', 'link', 'menuitem', 'option', 'radio', 'checkbox',
    'tab', 'textbox', 'combobox', 'slider', 'spinbutton',
    'searchbox', 'switch', 'menuitemcheckbox', 'menuitemradio',
    'treeitem', 'gridcell', 'row',
  ]);

  const LANDMARK_ROLES = new Set([
    'main', 'navigation', 'banner', 'search', 'region',
    'complementary', 'contentinfo', 'form', 'dialog',
  ]);

  const LANDMARK_TAGS = new Set([
    'nav', 'main', 'header', 'footer', 'aside', 'form',
    'search', 'dialog', 'section', 'article',
  ]);

  const ATTR_WHITELIST = new Set([
    'id', 'name', 'type', 'value', 'placeholder', 'title', 'alt',
    'role', 'aria-label', 'aria-expanded', 'aria-checked', 'aria-selected',
    'aria-disabled', 'aria-valuemin', 'aria-valuemax', 'aria-valuenow',
    'aria-haspopup', 'aria-live', 'aria-required',
    'href', 'src', 'action', 'method', 'for', 'checked', 'selected',
    'disabled', 'required', 'multiple', 'accept', 'min', 'max',
    'pattern', 'maxlength', 'minlength', 'data-testid', 'data-test',
    'contenteditable', 'tabindex', 'autocomplete',
  ]);

  const PROPAGATING_TAGS = new Set(['a', 'button']);

  // Roles whose element wraps its own interactive descendants (icon spans
  // inside a role=button, chevron inside role=link). When we see one of these,
  // we propagate its bbox to children so we can suppress duplicate refs on
  // undistinctive descendants that are \u226599% contained.
  const PROPAGATING_ROLES = new Set(['button', 'link', 'menuitem', 'tab', 'option']);

  function isBboxPropagator(el, tag) {
    if (PROPAGATING_TAGS.has(tag)) return true;
    const role = el.getAttribute('role');
    return !!(role && PROPAGATING_ROLES.has(role));
  }

  // True when an interactive element still deserves its own [N] ref even
  // though it's visually subsumed by a propagating ancestor. Anything with
  // an aria-label, aria-labelledby, id, test id, name, or its own form
  // semantics is treated as distinctive \u2014 everything else (naked spans /
  // divs / svgs that merely inherit click from the parent button) gets
  // folded into the parent so the snapshot doesn't ship [1]<button>[2]<svg>.
  function isDistinctivelyInteractive(el) {
    if (el.hasAttribute('aria-label')) return true;
    if (el.hasAttribute('aria-labelledby')) return true;
    if (el.id) return true;
    if (el.getAttribute('data-testid') || el.getAttribute('data-test')) return true;
    if (el.hasAttribute('name')) return true;
    const tag = el.tagName.toLowerCase();
    // Real form controls always stand on their own, even when nested in a label/button
    if (tag === 'input' || tag === 'select' || tag === 'textarea') return true;
    // Anchors with their own href are distinct targets
    if (tag === 'a' && el.hasAttribute('href')) return true;
    return false;
  }

  const AD_PATTERNS = [
    'googleadservices.com', 'doubleclick.net', 'googlesyndication.com',
    'facebook.com/tr', 'analytics.google.com', 'connect.facebook.net',
    'ad.doubleclick', 'pagead', 'adsense',
  ];

  const AD_SELECTOR_RE = /\\b(ad[_-]?(?:banner|container|wrapper|slot|unit|block|frame|leaderboard|sidebar)|google[_-]?ad|sponsored|adsbygoogle|banner[_-]?ad)\\b/i;

  // Search element indicators for heuristic detection
  const SEARCH_INDICATORS = new Set([
    'search', 'magnify', 'glass', 'lookup', 'find', 'query',
    'search-icon', 'search-btn', 'search-button', 'searchbox',
    'fa-search', 'icon-search', 'btn-search',
  ]);

  // \u2500\u2500 Viewport & Layout Helpers \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

  const vw = window.innerWidth;
  const vh = window.innerHeight;

  function isInExpandedViewport(rect) {
    if (!rect || (rect.width === 0 && rect.height === 0)) return false;
    return rect.bottom > -VIEWPORT_EXPAND && rect.top < vh + VIEWPORT_EXPAND &&
           rect.right > -VIEWPORT_EXPAND && rect.left < vw + VIEWPORT_EXPAND;
  }

  function isVisibleByCSS(el) {
    const style = el.style;
    if (style.display === 'none') return false;
    if (style.visibility === 'hidden' || style.visibility === 'collapse') return false;
    if (style.opacity === '0') return false;
    try {
      const cs = window.getComputedStyle(el);
      if (cs.display === 'none') return false;
      if (cs.visibility === 'hidden') return false;
      if (parseFloat(cs.opacity) <= 0) return false;
      if (cs.clip === 'rect(0px, 0px, 0px, 0px)' && cs.position === 'absolute') return false;
      if (cs.overflow === 'hidden' && el.offsetWidth === 0 && el.offsetHeight === 0) return false;
    } catch {}
    return true;
  }

  // \u2500\u2500 Paint Order Occlusion \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

  function isOccludedByOverlay(el) {
    if (!PAINT_ORDER_CHECK) return false;
    try {
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return false;
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      if (cx < 0 || cy < 0 || cx > vw || cy > vh) return false;
      const topEl = document.elementFromPoint(cx, cy);
      if (!topEl || topEl === el || el.contains(topEl) || topEl.contains(el)) return false;
      const cs = window.getComputedStyle(topEl);
      if (parseFloat(cs.opacity) < 0.5) return false;
      const bg = cs.backgroundColor;
      if (bg === 'rgba(0, 0, 0, 0)' || bg === 'transparent') return false;
      return true;
    } catch { return false; }
  }

  // \u2500\u2500 Ad/Noise Detection \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

  function isAdElement(el) {
    if (!FILTER_ADS) return false;
    try {
      const id = el.id || '';
      const cls = el.className || '';
      const testStr = id + ' ' + (typeof cls === 'string' ? cls : '');
      if (AD_SELECTOR_RE.test(testStr)) return true;
      if (el.tagName === 'IFRAME') {
        const src = el.src || '';
        for (const p of AD_PATTERNS) { if (src.includes(p)) return true; }
      }
      if (el.hasAttribute('data-ad') || el.hasAttribute('data-ad-slot') ||
          el.hasAttribute('data-adunit') || el.hasAttribute('data-google-query-id')) return true;
    } catch {}
    return false;
  }

  // \u2500\u2500 Interactivity Detection \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

  // Check if element contains a form control within limited depth (handles label/span wrappers)
  function hasFormControlDescendant(el, maxDepth = 2) {
    if (maxDepth <= 0) return false;
    for (const child of el.children || []) {
      const tag = child.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'select' || tag === 'textarea') return true;
      if (hasFormControlDescendant(child, maxDepth - 1)) return true;
    }
    return false;
  }

  function isInteractive(el) {
    const tag = el.tagName.toLowerCase();
    if (el.matches(':disabled, [aria-disabled="true"]')) return false;
    if (INTERACTIVE_TAGS.has(tag)) {
      // Skip labels that proxy via "for" to avoid double-activating external inputs
      if (tag === 'label') {
        if (el.hasAttribute('for')) return false;
        // Detect labels that wrap form controls up to two levels deep (label > span > input)
        if (hasFormControlDescendant(el, 2)) return true;
      }
      return true;
    }
    // Span wrappers for UI components - check if they contain form controls
    if (tag === 'span') {
      if (hasFormControlDescendant(el, 2)) return true;
    }
    const role = el.getAttribute('role');
    if (role && INTERACTIVE_ROLES.has(role)) return true;
    if (el.hasAttribute('onclick') || el.hasAttribute('onmousedown') || el.hasAttribute('ontouchstart')) return true;
    if (el.hasAttribute('tabindex') && el.getAttribute('tabindex') !== '-1') return true;
    // Framework event listener detection (React/Vue/Angular onClick)
    if (hasFrameworkListener(el)) return true;
    try { if (window.getComputedStyle(el).cursor === 'pointer') return true; } catch {}
    if (el.isContentEditable && el.getAttribute('contenteditable') !== 'false') return true;
    // Search element heuristic detection
    if (isSearchElement(el)) return true;
    return false;
  }

  function hasFrameworkListener(el) {
    try {
      // React: __reactProps$xxx / __reactEvents$xxx with onClick/onMouseDown
      for (const key of Object.keys(el)) {
        if (key.startsWith('__reactProps$') || key.startsWith('__reactEvents$')) {
          const props = el[key];
          if (props && (props.onClick || props.onMouseDown || props.onPointerDown)) return true;
        }
      }
      // Vue 3: _vei (Vue Event Invoker) with onClick
      if (el._vei && (el._vei.onClick || el._vei.click || el._vei.onMousedown)) return true;
      // Vue 2: __vue__ instance with $listeners
      if (el.__vue__?.$listeners?.click) return true;
      // Angular: ng-reflect-click binding
      if (el.hasAttribute('ng-reflect-click')) return true;
    } catch { /* ignore errors from cross-origin or frozen objects */ }
    return false;
  }

  function isSearchElement(el) {
    // Check class names for search indicators
    // Note: SVG elements have className as SVGAnimatedString (not a string), use baseVal
    const className = (typeof el.className === 'string' ? el.className : el.className?.baseVal || '').toLowerCase();
    const classes = className.split(/\\s+/).filter(Boolean);
    for (const cls of classes) {
      const cleaned = cls.replace(/[^a-z0-9-]/g, '');
      if (SEARCH_INDICATORS.has(cleaned)) return true;
    }
    // Check id for search indicators
    const id = el.id?.toLowerCase() || '';
    const cleanedId = id.replace(/[^a-z0-9-]/g, '');
    if (SEARCH_INDICATORS.has(cleanedId)) return true;
    // Check data-* attributes for search functionality
    for (const attr of el.attributes || []) {
      if (attr.name.startsWith('data-')) {
        const value = attr.value.toLowerCase();
        for (const kw of SEARCH_INDICATORS) {
          if (value.includes(kw)) return true;
        }
      }
    }
    return false;
  }

  function isLandmark(el) {
    const role = el.getAttribute('role');
    if (role && LANDMARK_ROLES.has(role)) return true;
    return LANDMARK_TAGS.has(el.tagName.toLowerCase());
  }

  // \u2500\u2500 Scrollability Detection \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

  function getScrollInfo(el) {
    if (!INCLUDE_SCROLL_INFO) return null;
    const sh = el.scrollHeight, ch = el.clientHeight;
    const sw = el.scrollWidth, cw = el.clientWidth;
    const isV = sh > ch + 5, isH = sw > cw + 5;
    if (!isV && !isH) return null;
    try {
      const cs = window.getComputedStyle(el);
      const scrollable = ['auto', 'scroll', 'overlay'];
      const tag = el.tagName.toLowerCase();
      const isBody = tag === 'body' || tag === 'html';
      if (isV && !isBody && !scrollable.includes(cs.overflowY)) return null;
      const info = {};
      if (isV) {
        const above = ch > 0 ? +(el.scrollTop / ch).toFixed(1) : 0;
        const below = ch > 0 ? +((sh - ch - el.scrollTop) / ch).toFixed(1) : 0;
        if (above > 0 || below > 0) info.v = { above, below };
      }
      if (isH && scrollable.includes(cs.overflowX)) {
        info.h = { pct: cw > 0 ? Math.round(el.scrollLeft / (sw - cw) * 100) : 0 };
      }
      return Object.keys(info).length > 0 ? info : null;
    } catch { return null; }
  }

  // \u2500\u2500 BBox Containment Check \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

  function isContainedBy(childRect, parentRect, threshold) {
    if (!childRect || !parentRect) return false;
    const cArea = childRect.width * childRect.height;
    if (cArea === 0) return false;
    const xO = Math.max(0, Math.min(childRect.right, parentRect.right) - Math.max(childRect.left, parentRect.left));
    const yO = Math.max(0, Math.min(childRect.bottom, parentRect.bottom) - Math.max(childRect.top, parentRect.top));
    return (xO * yO) / cArea >= threshold;
  }

  // \u2500\u2500 Text Helpers \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

  function getDirectText(el) {
    let text = '';
    for (const child of el.childNodes) {
      if (child.nodeType === 3) {
        const t = child.textContent.trim();
        if (t) text += (text ? ' ' : '') + t;
      }
    }
    return text;
  }

  function capText(s) {
    if (!s) return '';
    const t = s.replace(/\\s+/g, ' ').trim();
    return t.length > MAX_TEXT_LEN ? t.slice(0, MAX_TEXT_LEN) + '\u2026' : t;
  }

  // \u2500\u2500 Element Hashing (for incremental diff) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

  function hashElement(el) {
    // Simple hash: tag + id + className + textContent prefix
    const tag = el.tagName || '';
    const id = el.id || '';
    const cls = (typeof el.className === 'string' ? el.className : '').slice(0, 50);
    const text = (el.textContent || '').trim().slice(0, 40);
    const s = tag + '|' + id + '|' + cls + '|' + text;
    let h = 0;
    for (let i = 0; i < s.length; i++) {
      h = ((h << 5) - h + s.charCodeAt(i)) | 0;
    }
    return '' + (h >>> 0); // unsigned
  }

  // \u2500\u2500 Attribute Serialization \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

  function serializeAttrs(el) {
    const parts = [];
    for (const attr of el.attributes) {
      if (!ATTR_WHITELIST.has(attr.name)) continue;
      let val = attr.value.trim();
      if (!val) continue;
      if (val.length > 120) val = val.slice(0, 100) + '\u2026';
      if (attr.name === 'type' && val.toLowerCase() === el.tagName.toLowerCase()) continue;
      if (attr.name === 'value' && el.type === 'password') { parts.push('value=\u2022\u2022\u2022\u2022'); continue; }
      if (attr.name === 'href') {
        if (val.startsWith('javascript:')) continue;
        try {
          const u = new URL(val, location.origin);
          if (u.origin === location.origin) val = u.pathname + u.search + u.hash;
        } catch {}
      }
      parts.push(attr.name + '=' + val);
    }
    // Synthetic attributes
    const tag = el.tagName;
    if (tag === 'INPUT') {
      const type = (el.getAttribute('type') || 'text').toLowerCase();
      const fmts = { 'date':'YYYY-MM-DD', 'time':'HH:MM', 'datetime-local':'YYYY-MM-DDTHH:MM', 'month':'YYYY-MM', 'week':'YYYY-W##' };
      if (fmts[type]) parts.push('format=' + fmts[type]);
      if (['text','email','tel','url','search','number','date','time','datetime-local','month','week'].includes(type)) {
        if (el.value && !parts.some(p => p.startsWith('value='))) parts.push('value=' + capText(el.value));
      }
      if (type === 'password' && el.value && !parts.some(p => p.startsWith('value='))) parts.push('value=\u2022\u2022\u2022\u2022');
      if ((type === 'checkbox' || type === 'radio') && el.checked && !parts.some(p => p.startsWith('checked'))) parts.push('checked');
      if (type === 'file' && el.files && el.files.length > 0) parts.push('files=' + Array.from(el.files).map(f => f.name).join(','));
    }
    if (tag === 'TEXTAREA' && el.value && !parts.some(p => p.startsWith('value='))) parts.push('value=' + capText(el.value));
    if (tag === 'SELECT') {
      const sel = el.options?.[el.selectedIndex];
      if (sel && !parts.some(p => p.startsWith('value='))) parts.push('value=' + capText(sel.textContent));
      const optEls = Array.from(el.options || []).slice(0, 6);
      if (optEls.length > 0) {
        const ot = optEls.map(o => capText(o.textContent).slice(0, 30));
        if (el.options.length > 6) ot.push('\u2026' + (el.options.length - 6) + ' more');
        parts.push('options=[' + ot.join('|') + ']');
      }
    }
    return parts.join(' ');
  }

  // \u2500\u2500 Table \u2192 Markdown Serialization \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

  function serializeTable(table, depth) {
    if (!MARKDOWN_TABLES) return false;
    try {
      // Markdown is a lossy projection. Keep widgets in the normal walk so
      // names, visibility, refs and compound metadata cannot drift apart.
      const rows = table.querySelectorAll('tr');
      if (rows.length === 0 || rows.length > 50 || table.querySelector('table') || isInteractive(table)) return false;
      for (const node of table.querySelectorAll('*')) {
        if (isInteractive(node) || node.shadowRoot) return false;
      }
      const grid = [];
      let maxCols = 0;
      for (const row of rows) {
        if (!isRendered(row)) continue;
        const cells = [];
        for (const cell of row.querySelectorAll('th, td')) {
          const text = capText(renderedText(cell));
          cells.push(text.replaceAll('|', '\\\\|'));
        }
        if (cells.length > 0) {
          grid.push(cells);
          if (cells.length > maxCols) maxCols = cells.length;
        }
      }
      if (grid.length < 2 || maxCols === 0) return false; // need at least header + 1 row
      // Pad rows to maxCols
      for (const row of grid) { while (row.length < maxCols) row.push(''); }
      // Compute column widths
      const widths = [];
      for (let c = 0; c < maxCols; c++) {
        let w = 3;
        for (const row of grid) { if (row[c].length > w) w = Math.min(row[c].length, 40); }
        widths.push(w);
      }
      const indent = '  '.repeat(depth);
      const tableLines = [];
      // Header
      tableLines.push(indent + '| ' + grid[0].map((c, i) => c.padEnd(widths[i])).join(' | ') + ' |');
      tableLines.push(indent + '| ' + widths.map(w => '-'.repeat(w)).join(' | ') + ' |');
      // Body
      for (let r = 1; r < grid.length; r++) {
        tableLines.push(indent + '| ' + grid[r].map((c, i) => c.padEnd(widths[i])).join(' | ') + ' |');
      }
      return tableLines;
    } catch { return false; }
  }

  // \u2500\u2500 Main Tree Walk \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

  let interactiveIndex = 0;
  const lines = [];
  const hiddenInteractives = [];
  const currentHashes = [];
  ${REF_FINGERPRINT_JS}
  const refIdentity = {};
  function annotate(el) {
    interactiveIndex++;
    const ref = String(interactiveIndex);
    if (ANNOTATE_REFS) el.setAttribute('data-opencli-ref', ref);
    refIdentity[ref] = bindRef(el);
  }
  const compoundInfos = {};
  let iframeCount = 0;
  let crossOriginIndex = 0;

  function clearPreviousRefs(root) {
    if (!ANNOTATE_REFS) return;
    for (const el of root.querySelectorAll('[data-opencli-ref]')) el.removeAttribute('data-opencli-ref');
  }

  function walk(el, depth, parentPropagatingRect) {
    if (depth > MAX_DEPTH) return false;
    if (el.nodeType !== 1) return false;

    const tag = el.tagName.toLowerCase();
    if (SKIP_TAGS.has(tag) || (tag === 'input' && el.type === 'hidden')) return false;
    // A display:none subtree has zero area. Check its root before special
    // serialization as well as before the generic walk.
    if (!(tag === 'input' && el.type === 'file') && (el.hidden || !isVisibleByCSS(el))) return false;
    if (isAdElement(el)) return false;

    // SVG: emit tag, collapse children
    if (tag === 'svg') {
      const attrs = serializeAttrs(el);
      const interactive = isInteractive(el);
      let prefix = '';
      if (interactive) {
        annotate(el);
        prefix = '[' + interactiveIndex + ']';
      }
      lines.push('  '.repeat(depth) + prefix + '<svg' + (attrs ? ' ' + attrs : '') + ' />');
      return interactive;
    }
    if (SVG_CHILDREN.has(tag)) return false;

    // Table: try markdown serialization before generic walk
    if (tag === 'table' && MARKDOWN_TABLES) {
      const tableLines = serializeTable(el, depth);
      if (tableLines) {
        const indent = '  '.repeat(depth);
        lines.push(indent + '|table|');
        for (const tl of tableLines) lines.push(tl);
        return false; // tables usually non-interactive
      }
      // Fall through to generic walk if markdown failed
    }

    // iframe handling
    if (tag === 'iframe' && INCLUDE_IFRAMES && iframeCount < MAX_IFRAMES) {
      return walkIframe(el, depth);
    }

    // Visibility check
    let rect;
    try { rect = el.getBoundingClientRect(); } catch { return false; }
    const hasArea = rect.width > 0 && rect.height > 0;

    // \`interactive\` gets demoted below if bbox containment folds this node
    // into a propagating ancestor \u2014 using \`let\` so the dedup pass can mutate it.
    let interactive = isInteractive(el);

    // Viewport threshold pruning
    if (hasArea && !isInExpandedViewport(rect)) {
      if (interactive && REPORT_HIDDEN) {
        const scrollDist = rect.top > vh ? rect.top - vh : -rect.bottom;
        const pagesAway = Math.abs(scrollDist / vh).toFixed(1);
        const direction = rect.top > vh ? 'below' : 'above';
        const text = capText(getDirectText(el) || el.getAttribute('aria-label') || el.getAttribute('title') || '');
        hiddenInteractives.push({ tag, text, direction, pagesAway });
      }
      return false;
    }

    // Paint order occlusion
    if (interactive && hasArea && isOccludedByOverlay(el)) return false;

    const landmark = isLandmark(el);
    const scrollInfo = getScrollInfo(el);
    const isScrollable = scrollInfo !== null;

    // BBox dedup \u2014 tier 1 (non-interactive descendants, 0.95 threshold)
    let excludedByParent = false;
    if (BBOX_DEDUP && parentPropagatingRect && !interactive) {
      if (hasArea && isContainedBy(rect, parentPropagatingRect, 0.95)) {
        const hasSemantic = el.hasAttribute('aria-label') ||
          (el.getAttribute('role') && INTERACTIVE_ROLES.has(el.getAttribute('role')));
        if (!hasSemantic && !['input','select','textarea','label'].includes(tag)) {
          excludedByParent = true;
        }
      }
    }

    // BBox dedup \u2014 tier 2 (interactive descendants, 0.99 threshold, browser-use style).
    // This kills the "[1]<button> [2]<svg> [3]<span>" noise on icon-buttons by
    // folding the icon / chevron into the button's ref. The 0.99 threshold + the
    // isDistinctivelyInteractive gate together ensure we only drop nodes that
    // add no new actionable surface \u2014 a nested <input> or <a href> stays.
    if (BBOX_DEDUP && parentPropagatingRect && interactive && hasArea) {
      if (isContainedBy(rect, parentPropagatingRect, 0.99) && !isDistinctivelyInteractive(el)) {
        interactive = false;
      }
    }

    let propagateRect = parentPropagatingRect;
    if (BBOX_DEDUP && hasArea && isBboxPropagator(el, tag)) propagateRect = rect;

    // Process children
    const origLen = lines.length;
    let hasInteractiveDescendant = false;

    for (const child of el.children) {
      const r = walk(child, depth + 1, propagateRect);
      if (r) hasInteractiveDescendant = true;
    }

    // Shadow DOM
    if (INCLUDE_SHADOW_DOM && el.shadowRoot) {
      clearPreviousRefs(el.shadowRoot);
      const shadowOrigLen = lines.length;
      for (const child of el.shadowRoot.children) {
        const r = walk(child, depth + 1, propagateRect);
        if (r) hasInteractiveDescendant = true;
      }
      if (lines.length > shadowOrigLen) {
        lines.splice(shadowOrigLen, 0, '  '.repeat(depth + 1) + '|shadow|');
      }
    }

    const childLinesCount = lines.length - origLen;
    const text = capText(getDirectText(el));

    // Decide whether to emit
    if (INTERACTIVE_ONLY && !interactive && !landmark && !hasInteractiveDescendant && !text) {
      lines.length = origLen;
      return false;
    }
    if (excludedByParent && !interactive && !isScrollable) return hasInteractiveDescendant;
    if (!interactive && !isScrollable && !text && childLinesCount === 0 && !landmark) return false;

    // \u2500\u2500 Emit node \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
    const indent = '  '.repeat(depth);
    let line = indent;

    // Incremental diff: mark new elements with *
    if (PREV_HASHES) {
      const h = hashElement(el);
      currentHashes.push(h);
      if (!PREV_HASHES.has(h)) line += '*';
    } else {
      currentHashes.push(hashElement(el));
    }

    // Scroll marker
    if (isScrollable && !interactive) line += '|scroll|';

    // Interactive index + data-ref + fingerprint
    if (interactive) {
      annotate(el);
      line += isScrollable ? '|scroll[' + interactiveIndex + ']|' : '[' + interactiveIndex + ']';
      // Compound contract for date/select/file \u2014 captured per-ref so the
      // sidecar maps one-to-one with the [N] tokens in the tree.
      const compound = compoundInfoOf(el);
      if (compound) compoundInfos['' + interactiveIndex] = compound;
    }

    // Tag + attributes
    const attrs = serializeAttrs(el);
    line += '<' + tag;
    if (attrs) line += ' ' + attrs;

    // Scroll info suffix, inline text, or self-close
    if (isScrollable && scrollInfo) {
      const parts = [];
      if (scrollInfo.v) parts.push(scrollInfo.v.above + '\u2191 ' + scrollInfo.v.below + '\u2193');
      if (scrollInfo.h) parts.push('h:' + scrollInfo.h.pct + '%');
      line += ' /> (' + parts.join(', ') + ')';
    } else if (text && childLinesCount === 0) {
      line += '>' + text + '</' + tag + '>';
    } else {
      line += ' />';
    }

    lines.splice(origLen, 0, line);
    if (text && childLinesCount > 0) lines.splice(origLen + 1, 0, indent + '  ' + text);

    return interactive || hasInteractiveDescendant;
  }

  // \u2500\u2500 iframe Processing \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

  function walkIframe(el, depth) {
    const indent = '  '.repeat(depth);
    try {
      const doc = el.contentDocument;
      if (!doc || !doc.body) {
        const attrs = serializeAttrs(el);
        const frameLabel = '[F' + crossOriginIndex + ']';
        lines.push(indent + '|iframe|' + frameLabel + '<iframe' + (attrs ? ' ' + attrs : '') + ' /> (cross-origin, use: opencli browser frames + browser eval --frame <index>)');
        crossOriginIndex++;
        return false;
      }
      iframeCount++;
      const attrs = serializeAttrs(el);
      lines.push(indent + '|iframe|<iframe' + (attrs ? ' ' + attrs : '') + ' />');
      let has = false;
      clearPreviousRefs(doc);
      for (const child of doc.body.children) {
        if (walk(child, depth + 1, null)) has = true;
      }
      return has;
    } catch {
      const attrs = serializeAttrs(el);
      const frameLabel = '[F' + crossOriginIndex + ']';
      lines.push(indent + '|iframe|' + frameLabel + '<iframe' + (attrs ? ' ' + attrs : '') + ' /> (blocked, use: opencli browser frames + browser eval --frame <index>)');
      crossOriginIndex++;
      return false;
    }
  }

  // \u2500\u2500 Entry Point \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

  lines.push('url: ' + location.href);
  lines.push('title: ' + document.title);
  lines.push('viewport: ' + vw + 'x' + vh);
  const pageScrollInfo = getScrollInfo(document.documentElement) || getScrollInfo(document.body);
  if (pageScrollInfo && pageScrollInfo.v) {
    lines.push('page_scroll: ' + pageScrollInfo.v.above + '\u2191 ' + pageScrollInfo.v.below + '\u2193');
  }
  lines.push('---');

  const root = document.body || document.documentElement;
  clearPreviousRefs(document);
  if (root) walk(root, 0, null);

  // Hidden interactive elements hint
  if (REPORT_HIDDEN && hiddenInteractives.length > 0) {
    lines.push('---');
    lines.push('hidden_interactive (' + hiddenInteractives.length + '):');
    const shown = hiddenInteractives.slice(0, 10);
    for (const h of shown) {
      const label = h.text ? ' "' + h.text + '"' : '';
      lines.push('  <' + h.tag + '>' + label + ' ~' + h.pagesAway + ' pages ' + h.direction);
    }
    if (hiddenInteractives.length > 10) lines.push('  \u2026' + (hiddenInteractives.length - 10) + ' more');
  }

  // Compound sidecar \u2014 rich JSON for date/select/file refs. Keys align with [N] tokens in the tree.
  const compoundRefs = Object.keys(compoundInfos);
  if (compoundRefs.length > 0) {
    lines.push('---');
    lines.push('compounds (' + compoundRefs.length + '):');
    compoundRefs.sort(function (a, b) { return parseInt(a, 10) - parseInt(b, 10); });
    for (const ref of compoundRefs) {
      try {
        lines.push('  [' + ref + '] ' + JSON.stringify(compoundInfos[ref]));
      } catch {}
    }
  }

  // Footer
  lines.push('---');
  lines.push('interactive: ' + interactiveIndex + ' | iframes: ' + iframeCount);

  // Store hashes on window for next diff snapshot
  try { window.__opencli_prev_hashes = JSON.stringify(currentHashes); } catch {}
  // Store ref identity map for stale-ref detection by target resolver
  window.__opencli_ref_identity = refIdentity;

  return lines.join('\\n');
})()
  `.trim();
}

// src/browser/ax-snapshot.ts
var INTERACTIVE_ROLES = /* @__PURE__ */ new Set([
  "button",
  "link",
  "textbox",
  "searchbox",
  "checkbox",
  "radio",
  "combobox",
  "listbox",
  "menuitem",
  "menuitemcheckbox",
  "menuitemradio",
  "option",
  "slider",
  "spinbutton",
  "switch",
  "tab",
  "treeitem"
]);
var CONTENT_ROLES = /* @__PURE__ */ new Set([
  "article",
  "cell",
  "columnheader",
  "gridcell",
  "heading",
  "listitem",
  "main",
  "navigation",
  "region",
  "rowheader"
]);
var STRUCTURAL_ROLES = /* @__PURE__ */ new Set([
  "generic",
  "group",
  "list",
  "none",
  "presentation",
  "RootWebArea",
  "WebArea"
]);
function buildAxSnapshotFromTrees(trees, opts = {}) {
  const lines = ["source: ax", "---"];
  const refs = /* @__PURE__ */ new Map();
  let nextRef = 1;
  for (const [index, entry] of trees.entries()) {
    if (index > 0) {
      const label = entry.frame?.url ? JSON.stringify(entry.frame.url) : JSON.stringify(entry.frame?.frameId ?? `frame:${index}`);
      lines.push(`frame ${label}:`);
    }
    nextRef = renderAxTree(entry.tree, lines, refs, nextRef, {
      ...opts,
      frame: entry.frame,
      baseDepth: index > 0 ? 1 : 0
    });
  }
  lines.push("---");
  lines.push(`interactive: ${refs.size}`);
  return { text: lines.join("\n"), refs };
}
function renderAxTree(axTree, lines, refs, nextRef, opts) {
  const rawNodes = Array.isArray(axTree?.nodes) ? axTree.nodes : [];
  const nodes = rawNodes.filter((node) => node && !node.ignored);
  const byId = /* @__PURE__ */ new Map();
  const parentIds = /* @__PURE__ */ new Set();
  for (const node of nodes) {
    if (typeof node.nodeId === "string") byId.set(node.nodeId, node);
    for (const childId of node.childIds ?? []) parentIds.add(childId);
  }
  const roots = nodes.filter((node) => {
    if (!node.nodeId) return false;
    const role = axString(node.role);
    return !parentIds.has(node.nodeId) || role === "RootWebArea" || role === "WebArea";
  });
  const root = roots[0] ?? nodes[0];
  const maxDepth = Math.max(1, Math.min(Number(opts.maxDepth) || 50, 200));
  const roleNameCounts = countRoleNames(nodes);
  const roleNameSeen = /* @__PURE__ */ new Map();
  function render2(node, depth) {
    if (!node || depth > maxDepth) return false;
    const role = axString(node.role) || "generic";
    const name = cleanText(axString(node.name));
    const value = cleanText(axString(node.value) || propertyValue(node, "value"));
    const disabled = propertyValue(node, "disabled");
    const checked = propertyValue(node, "checked");
    const expanded = propertyValue(node, "expanded");
    const selected = propertyValue(node, "selected");
    const refEligible = shouldRef(role, name, node.backendDOMNodeId);
    const shouldShowSelf = refEligible || !!name || !!value || CONTENT_ROLES.has(role) || !opts.interactiveOnly && !STRUCTURAL_ROLES.has(role);
    const childStart = lines.length;
    let hasVisibleChild = false;
    for (const childId of node.childIds ?? []) {
      if (render2(byId.get(childId), depth + 1)) hasVisibleChild = true;
    }
    if (!shouldShowSelf && !hasVisibleChild) {
      lines.length = childStart;
      return false;
    }
    if (shouldShowSelf) {
      const indent = "  ".repeat(depth);
      const parts = [];
      let prefix = "";
      if (refEligible) {
        const ref = String(nextRef++);
        prefix = `[${ref}]`;
        const key = roleNameKey(role, name);
        const seen = roleNameSeen.get(key) ?? 0;
        roleNameSeen.set(key, seen + 1);
        refs.set(ref, {
          ref,
          backendNodeId: node.backendDOMNodeId,
          role,
          name,
          ...roleNameCounts.get(key) > 1 ? { nth: seen } : {},
          ...opts.frame ? { frame: opts.frame } : {}
        });
      }
      if (name) parts.push(JSON.stringify(name));
      if (value && value !== name) parts.push(`value=${JSON.stringify(value)}`);
      if (checked) parts.push(`checked=${checked}`);
      if (expanded) parts.push(`expanded=${expanded}`);
      if (selected) parts.push(`selected=${selected}`);
      if (disabled === "true") parts.push("disabled");
      lines.splice(childStart, 0, `${indent}${prefix}${role}${parts.length ? ` ${parts.join(" ")}` : ""}`);
    }
    return true;
  }
  render2(root, opts.baseDepth);
  return nextRef;
}
function findAxRefReplacement(axTree, ref) {
  const nodes = Array.isArray(axTree?.nodes) ? axTree.nodes : [];
  const targetNth = ref.nth ?? 0;
  let seen = 0;
  for (const node of nodes) {
    if (!node || node.ignored) continue;
    const role = axString(node.role);
    const name = cleanText(axString(node.name));
    if (role !== ref.role || name !== ref.name) continue;
    if (seen === targetNth) {
      if (typeof node.backendDOMNodeId !== "number") return null;
      return { ...ref, backendNodeId: node.backendDOMNodeId };
    }
    seen++;
  }
  return null;
}
function shouldRef(role, name, backendNodeId) {
  if (typeof backendNodeId !== "number") return false;
  if (INTERACTIVE_ROLES.has(role)) return true;
  return CONTENT_ROLES.has(role) && !!name;
}
function countRoleNames(nodes) {
  const counts = /* @__PURE__ */ new Map();
  for (const node of nodes) {
    if (!node || node.ignored) continue;
    const role = axString(node.role);
    const name = cleanText(axString(node.name));
    if (!shouldRef(role, name, node.backendDOMNodeId)) continue;
    const key = roleNameKey(role, name);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}
function roleNameKey(role, name) {
  return `${role}\0${name}`;
}
function axString(value) {
  const raw = value?.value;
  if (typeof raw === "string") return raw;
  if (typeof raw === "number" || typeof raw === "boolean") return String(raw);
  return "";
}
function propertyValue(node, name) {
  const prop = node.properties?.find((candidate) => candidate.name === name);
  return axString(prop?.value);
}
function cleanText(value) {
  return value.replace(/\s+/g, " ").trim().slice(0, 160);
}

// src/browser/key-definitions.ts
var KEY_MODIFIER_FLAGS = { Alt: 1, Ctrl: 2, Meta: 4, Shift: 8 };
var LAYOUT = [
  { code: "Enter", keyCode: 13, key: "Enter", text: "\r" },
  { code: "Tab", keyCode: 9, key: "Tab" },
  { code: "Backspace", keyCode: 8, key: "Backspace" },
  { code: "Escape", keyCode: 27, key: "Escape" },
  { code: "Space", keyCode: 32, key: " " },
  { code: "Delete", keyCode: 46, key: "Delete" },
  { code: "Insert", keyCode: 45, key: "Insert" },
  { code: "Home", keyCode: 36, key: "Home" },
  { code: "End", keyCode: 35, key: "End" },
  { code: "PageUp", keyCode: 33, key: "PageUp" },
  { code: "PageDown", keyCode: 34, key: "PageDown" },
  { code: "ArrowLeft", keyCode: 37, key: "ArrowLeft" },
  { code: "ArrowUp", keyCode: 38, key: "ArrowUp" },
  { code: "ArrowRight", keyCode: 39, key: "ArrowRight" },
  { code: "ArrowDown", keyCode: 40, key: "ArrowDown" },
  { code: "CapsLock", keyCode: 20, key: "CapsLock" },
  { code: "ContextMenu", keyCode: 93, key: "ContextMenu" },
  { code: "ShiftLeft", keyCode: 16, key: "Shift", location: 1 },
  { code: "ControlLeft", keyCode: 17, key: "Control", location: 1 },
  { code: "AltLeft", keyCode: 18, key: "Alt", location: 1 },
  { code: "MetaLeft", keyCode: 91, key: "Meta", location: 1 },
  { code: "Minus", keyCode: 189, key: "-", shiftKey: "_" },
  { code: "Equal", keyCode: 187, key: "=", shiftKey: "+" },
  { code: "BracketLeft", keyCode: 219, key: "[", shiftKey: "{" },
  { code: "BracketRight", keyCode: 221, key: "]", shiftKey: "}" },
  { code: "Backslash", keyCode: 220, key: "\\", shiftKey: "|" },
  { code: "Semicolon", keyCode: 186, key: ";", shiftKey: ":" },
  { code: "Quote", keyCode: 222, key: "'", shiftKey: '"' },
  { code: "Comma", keyCode: 188, key: ",", shiftKey: "<" },
  { code: "Period", keyCode: 190, key: ".", shiftKey: ">" },
  { code: "Slash", keyCode: 191, key: "/", shiftKey: "?" },
  { code: "Backquote", keyCode: 192, key: "`", shiftKey: "~" }
];
for (let n = 1; n <= 12; n++) LAYOUT.push({ code: `F${n}`, keyCode: 111 + n, key: `F${n}` });
[...")!@#$%^&*("].forEach((shiftKey, n) => {
  LAYOUT.push({ code: `Digit${n}`, keyCode: 48 + n, key: String(n), shiftKey });
});
for (let c = 65; c <= 90; c++) {
  const upper = String.fromCharCode(c);
  LAYOUT.push({ code: `Key${upper}`, keyCode: c, key: upper.toLowerCase(), shiftKey: upper });
}
var BY_NAME = /* @__PURE__ */ new Map();
for (const entry of LAYOUT) {
  BY_NAME.set(entry.key, { entry, shifted: false });
  if (entry.shiftKey) BY_NAME.set(entry.shiftKey, { entry, shifted: true });
  if (!BY_NAME.has(entry.code)) BY_NAME.set(entry.code, { entry, shifted: false });
}
var ALIASES = {
  return: "Enter",
  esc: "Escape",
  space: " ",
  del: "Delete",
  ctrl: "Control",
  cmd: "Meta",
  command: "Meta",
  option: "Alt",
  up: "ArrowUp",
  down: "ArrowDown",
  left: "ArrowLeft",
  right: "ArrowRight"
};
var BY_LOWER_NAME = /* @__PURE__ */ new Map();
for (const name of BY_NAME.keys()) {
  if (name.length > 1 && !BY_LOWER_NAME.has(name.toLowerCase())) BY_LOWER_NAME.set(name.toLowerCase(), name);
}
function lookup(name) {
  const exact = BY_NAME.get(name);
  if (exact) return exact;
  if (name.length <= 1) return void 0;
  const lower = name.toLowerCase();
  const canonical = ALIASES[lower] ?? BY_LOWER_NAME.get(lower);
  return canonical === void 0 ? void 0 : BY_NAME.get(canonical);
}
function describeKey(name, modifiers = 0) {
  const found = lookup(name);
  let desc;
  if (found) {
    const { entry } = found;
    const shifted = found.shifted || (modifiers & KEY_MODIFIER_FLAGS.Shift) !== 0 && entry.shiftKey !== void 0;
    const key = shifted && entry.shiftKey ? entry.shiftKey : entry.key;
    desc = {
      key,
      code: entry.code,
      keyCode: entry.keyCode,
      text: entry.text ?? (key.length === 1 ? key : void 0),
      ...entry.location ? { location: entry.location } : {}
    };
  } else {
    desc = { key: name, text: [...name].length === 1 ? name : void 0 };
  }
  if (modifiers & ~KEY_MODIFIER_FLAGS.Shift) desc.text = void 0;
  if (desc.text === void 0) delete desc.text;
  return desc;
}
function keyModifierFlags(modifiers) {
  let flags = 0;
  for (const mod of modifiers) {
    if (mod === "Alt") flags |= KEY_MODIFIER_FLAGS.Alt;
    if (mod === "Ctrl" || mod === "Control") flags |= KEY_MODIFIER_FLAGS.Ctrl;
    if (mod === "Meta") flags |= KEY_MODIFIER_FLAGS.Meta;
    if (mod === "Shift") flags |= KEY_MODIFIER_FLAGS.Shift;
  }
  return flags;
}
function cdpKeyPressEvents(name, modifiers = 0) {
  const desc = describeKey(name, modifiers);
  const fields = { key: desc.key };
  if (desc.code !== void 0) {
    fields.code = desc.code;
    fields.windowsVirtualKeyCode = desc.keyCode;
    fields.nativeVirtualKeyCode = desc.keyCode;
  }
  if (desc.location !== void 0) fields.location = desc.location;
  fields.modifiers = modifiers;
  return {
    keyDown: desc.text !== void 0 ? { type: "keyDown", ...fields, text: desc.text, unmodifiedText: desc.text } : { type: "rawKeyDown", ...fields },
    keyUp: { type: "keyUp", ...fields }
  };
}

// src/browser/dom-helpers.ts
function pressKeyJs(key, modifiers = []) {
  const hasCtrl = modifiers.includes("Ctrl") || modifiers.includes("Control");
  const hasAlt = modifiers.includes("Alt");
  const hasMeta = modifiers.includes("Meta");
  const hasShift = modifiers.includes("Shift");
  const desc = describeKey(key, keyModifierFlags(modifiers));
  const keyCode = desc.keyCode ?? 0;
  const charCode = desc.text ? desc.text.codePointAt(0) ?? 0 : 0;
  return `
    (() => {
      const el = document.activeElement || document.body;
      const init = {
        key: ${JSON.stringify(desc.key)},
        code: ${JSON.stringify(desc.code ?? "")},
        location: ${desc.location ?? 0},
        bubbles: true,
        cancelable: true,
        ctrlKey: ${hasCtrl},
        altKey: ${hasAlt},
        metaKey: ${hasMeta},
        shiftKey: ${hasShift},
      };
      const fire = (type, code) => el.dispatchEvent(new KeyboardEvent(type, { ...init, keyCode: code, which: code }));
      if (fire('keydown', ${keyCode}) && ${charCode}) {
        el.dispatchEvent(new KeyboardEvent('keypress', { ...init, keyCode: ${charCode}, which: ${charCode}, charCode: ${charCode} }));
      }
      fire('keyup', ${keyCode});
      return 'pressed';
    })()
  `;
}
function waitForTextJs(text, timeoutMs) {
  return `
    new Promise((resolve, reject) => {
      const deadline = Date.now() + ${timeoutMs};
      const check = () => {
        if (document.body.innerText.includes(${JSON.stringify(text)})) return resolve('found');
        if (Date.now() > deadline) return reject(new Error('Text not found: ' + ${JSON.stringify(text)}));
        setTimeout(check, 200);
      };
      check();
    })
  `;
}
function scrollJs(direction, amount) {
  const dx = direction === "left" ? -amount : direction === "right" ? amount : 0;
  const dy = direction === "up" ? -amount : direction === "down" ? amount : 0;
  return `window.scrollBy(${dx}, ${dy})`;
}
function autoScrollJs(times, delayMs) {
  return `
    (async () => {
      if (!document.body) return;
      for (let i = 0; i < ${times}; i++) {
        const lastHeight = document.body.scrollHeight;
        window.scrollTo(0, lastHeight);
        await new Promise(resolve => {
          let timeoutId;
          const observer = new MutationObserver(() => {
            if (document.body.scrollHeight > lastHeight) {
              clearTimeout(timeoutId);
              observer.disconnect();
              setTimeout(resolve, 100);
            }
          });
          observer.observe(document.body, { childList: true, subtree: true });
          timeoutId = setTimeout(() => { observer.disconnect(); resolve(null); }, ${delayMs});
        });
      }
    })()
  `;
}
function networkRequestsJs(includeStatic) {
  return `
    (() => {
      const entries = performance.getEntriesByType('resource');
      return entries
        ${includeStatic ? "" : '.filter(e => !["img", "font", "css", "script"].some(t => e.initiatorType === t))'}
        .map(e => ({
          url: e.name,
          type: e.initiatorType,
          duration: Math.round(e.duration),
          size: e.transferSize || 0,
        }));
    })()
  `;
}
function waitForDomStableJs(maxMs, quietMs) {
  return `
    new Promise(resolve => {
      if (!document.body) {
        setTimeout(() => resolve('nobody'), ${maxMs});
        return;
      }
      let timer = null;
      let cap = null;
      const done = (reason) => {
        clearTimeout(timer);
        clearTimeout(cap);
        obs.disconnect();
        resolve(reason);
      };
      const resetQuiet = () => {
        clearTimeout(timer);
        timer = setTimeout(() => done('quiet'), ${quietMs});
      };
      const obs = new MutationObserver(resetQuiet);
      obs.observe(document.body, { childList: true, subtree: true, attributes: true });
      resetQuiet();
      cap = setTimeout(() => done('capped'), ${maxMs});
    })
  `;
}
function waitForCaptureJs(maxMs) {
  return `
    new Promise(resolve => {
      const deadline = Date.now() + ${maxMs};
      const check = () => {
        if ((window.__opencli_xhr || []).length > 0) return resolve('captured');
        const remaining = deadline - Date.now();
        if (remaining <= 0) return resolve('empty');
        setTimeout(check, Math.min(100, remaining));
      };
      check();
    })
  `;
}
function waitForSelectorJs(selector, timeoutMs) {
  return `
    new Promise((resolve, reject) => {
      const sel = ${JSON.stringify(selector)};
      if (document.querySelector(sel)) return resolve('found');
      const cap = setTimeout(() => {
        obs.disconnect();
        reject(new Error('Selector not found: ' + sel));
      }, ${timeoutMs});
      const obs = new MutationObserver(() => {
        if (document.querySelector(sel)) {
          clearTimeout(cap);
          obs.disconnect();
          resolve('found');
        }
      });
      obs.observe(document.body || document.documentElement, { childList: true, subtree: true });
    })
  `;
}

// src/browser/target-errors.ts
var TargetError = class extends Error {
  code;
  hint;
  candidates;
  matches_n;
  constructor(info) {
    super(info.message);
    this.name = "TargetError";
    this.code = info.code;
    this.hint = info.hint;
    this.candidates = info.candidates;
    this.matches_n = info.matches_n;
  }
  /** Serialize for structured output to AI agents */
  toJSON() {
    return {
      code: this.code,
      message: this.message,
      hint: this.hint,
      ...this.candidates && { candidates: this.candidates },
      ...this.matches_n !== void 0 && { matches_n: this.matches_n }
    };
  }
};

// src/snapshotFormatter.ts
var DEFAULT_MAX_TEXT_LENGTH = 200;
var NOISE_ROLES = /* @__PURE__ */ new Set([
  "none",
  "presentation",
  "separator",
  "paragraph",
  "tooltip",
  "status"
]);
var SUBTREE_NOISE_ROLES = /* @__PURE__ */ new Set([
  "contentinfo"
]);
var INTERACTIVE_ROLES2 = /* @__PURE__ */ new Set([
  "button",
  "link",
  "textbox",
  "checkbox",
  "radio",
  "combobox",
  "tab",
  "menuitem",
  "option",
  "switch",
  "slider",
  "spinbutton",
  "searchbox"
]);
var LANDMARK_ROLES = /* @__PURE__ */ new Set([
  "main",
  "navigation",
  "banner",
  "heading",
  "search",
  "region",
  "list",
  "listitem",
  "article",
  "complementary",
  "group",
  "toolbar",
  "tablist"
]);
var CONTAINER_ROLES = /* @__PURE__ */ new Set([
  "list",
  "listitem",
  "group",
  "toolbar",
  "tablist",
  "navigation",
  "region",
  "complementary",
  "search",
  "article",
  "paragraph",
  "figure"
]);
var DECORATOR_TEXT = /* @__PURE__ */ new Set(["\u2022", "\xB7", "|", "\u2014", "-", "/", "\\"]);
var AD_URL_PATTERNS = [
  "googleadservices.com/pagead/",
  "alb.reddit.com/cr?",
  "doubleclick.net/",
  "cm.bilibili.com/cm/api/fees/"
];
var BOILERPLATE_LABELS = [
  "\u56DE\u5230\u9876\u90E8",
  "back to top",
  "scroll to top",
  "go to top"
];
function parseLine(trimmed) {
  let line = trimmed;
  if (line.startsWith("'") && line.endsWith("':")) {
    line = line.slice(1, -2) + ":";
  } else if (line.startsWith("'") && line.endsWith("'")) {
    line = line.slice(1, -1);
  }
  const roleMatch = line.match(/^([a-zA-Z]+)\b/);
  const role = roleMatch ? roleMatch[1].toLowerCase() : "";
  const textMatch = line.match(/"([^"]*)"/);
  const text = textMatch ? textMatch[1] : "";
  let stripped = line;
  stripped = stripped.replace(/"[^"]*"/g, '""');
  stripped = stripped.replace(/\[[^\]]*\]/g, "");
  const colonIdx = stripped.lastIndexOf(":");
  let trailingText = "";
  if (colonIdx !== -1) {
    const afterColon = stripped.slice(colonIdx + 1).trim();
    if (afterColon.length > 0) {
      const origColonIdx = line.lastIndexOf(":");
      if (origColonIdx !== -1) {
        trailingText = line.slice(origColonIdx + 1).trim();
      }
    }
  }
  return { role, text, hasText: text.length > 0 || trailingText.length > 0, trailingText };
}
function stripAnnotations(content) {
  let line = content;
  if (line.startsWith("'") && (line.endsWith("':") || line.endsWith("'"))) {
    if (line.endsWith("':")) {
      line = line.slice(1, -2) + ":";
    } else {
      line = line.slice(1, -1);
    }
  }
  const parts = line.split('"');
  for (let i = 0; i < parts.length; i += 2) {
    parts[i] = parts[i].replace(/\s*\[[^\]]*\]/g, "");
  }
  let result = parts.join('"').replace(/\s{2,}/g, " ").trim();
  return result;
}
function isMetadataLine(trimmed) {
  return /^\/[a-zA-Z]+:/.test(trimmed);
}
function isDecoratorText(text) {
  return DECORATOR_TEXT.has(text.trim());
}
function isAdNode(text, trailingText) {
  const t = (text + " " + trailingText).toLowerCase();
  if (t.includes("sponsored") || t.includes("advertisement")) return true;
  if (t.includes("\u5E7F\u544A")) return true;
  for (const pattern of AD_URL_PATTERNS) {
    if (text.includes(pattern) || trailingText.includes(pattern)) return true;
  }
  return false;
}
function isBoilerplateNode(text) {
  const t = text.toLowerCase();
  return BOILERPLATE_LABELS.some((label) => t.includes(label));
}
function isNoiseNode(role, hasText, text, trailingText) {
  if (NOISE_ROLES.has(role)) return true;
  if (role === "generic" && !hasText) return true;
  if (role === "img" && !hasText) return true;
  if ((role === "generic" || role === "text") && hasText) {
    const content = trailingText || text;
    if (isDecoratorText(content)) return true;
  }
  return false;
}
function formatSnapshot(raw, opts = {}) {
  if (!raw || typeof raw !== "string") return "";
  const maxTextLen = opts.maxTextLength ?? DEFAULT_MAX_TEXT_LENGTH;
  const lines = raw.split("\n");
  const parsed = [];
  let refCounter = 0;
  let skipUntilDepth = -1;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    const indent = line.length - line.trimStart().length;
    const depth = Math.floor(indent / 2);
    if (skipUntilDepth >= 0) {
      if (depth > skipUntilDepth) continue;
      skipUntilDepth = -1;
    }
    let content = line.trimStart();
    if (content.startsWith("- ")) content = content.slice(2);
    if (isMetadataLine(content)) continue;
    if (opts.maxDepth !== void 0 && depth > opts.maxDepth) continue;
    const { role, text, hasText, trailingText } = parseLine(content);
    if (isNoiseNode(role, hasText, text, trailingText)) continue;
    if (SUBTREE_NOISE_ROLES.has(role)) {
      skipUntilDepth = depth;
      continue;
    }
    if (isAdNode(text, trailingText) || isBoilerplateNode(text)) {
      skipUntilDepth = depth;
      continue;
    }
    content = stripAnnotations(content);
    const isInteractive = INTERACTIVE_ROLES2.has(role);
    const isLandmark = LANDMARK_ROLES.has(role);
    if (opts.interactive && !isInteractive && !isLandmark && !hasText) continue;
    if (opts.compact) {
      content = content.replace(/\s*\[.*?\]\s*/g, " ").replace(/\s+/g, " ").trim();
    }
    if (maxTextLen > 0 && content.length > maxTextLen) {
      content = content.slice(0, maxTextLen) + "\u2026";
    }
    if (isInteractive) {
      refCounter++;
      content = `[@${refCounter}] ${content}`;
    }
    parsed.push({ depth, content, role, text, trailingText, isInteractive, isLandmark });
  }
  const deduped = [];
  for (let i = 0; i < parsed.length; i++) {
    const entry = parsed[i];
    if (entry.role === "generic" || entry.role === "text") {
      let parent;
      for (let j = deduped.length - 1; j >= 0; j--) {
        if (deduped[j].depth < entry.depth) {
          parent = deduped[j];
          break;
        }
        if (deduped[j].depth === entry.depth) break;
      }
      if (parent) {
        const childText = entry.trailingText || entry.text;
        if (childText && parent.text && childText === parent.text) continue;
      }
    }
    if (entry.role === "heading" && entry.text) {
      const next = parsed[i + 1];
      if (next && next.role === "link" && next.text === entry.text && next.depth === entry.depth + 1) {
        deduped.push(entry);
        i++;
        continue;
      }
    }
    if (entry.role === "link" && entry.text) {
      const next = parsed[i + 1];
      if (next && next.role === "link" && next.text === entry.text && next.depth === entry.depth + 1) {
        continue;
      }
    }
    deduped.push(entry);
  }
  let current = deduped;
  let changed = true;
  while (changed) {
    changed = false;
    const next = [];
    for (let i = 0; i < current.length; i++) {
      const entry = current[i];
      if (CONTAINER_ROLES.has(entry.role) && !entry.text && !entry.trailingText) {
        let hasChildren = false;
        for (let j = i + 1; j < current.length; j++) {
          if (current[j].depth <= entry.depth) break;
          if (current[j].depth > entry.depth) {
            hasChildren = true;
            break;
          }
        }
        if (!hasChildren) {
          changed = true;
          continue;
        }
      }
      next.push(entry);
    }
    current = next;
  }
  const collapsed = [];
  for (let i = 0; i < current.length; i++) {
    const entry = current[i];
    if (CONTAINER_ROLES.has(entry.role) && !entry.text && !entry.trailingText) {
      let childCount = 0;
      let childIdx = -1;
      for (let j = i + 1; j < current.length; j++) {
        if (current[j].depth <= entry.depth) break;
        if (current[j].depth === entry.depth + 1) {
          childCount++;
          if (childCount === 1) childIdx = j;
        }
      }
      if (childCount === 1 && childIdx !== -1) {
        const child = current[childIdx];
        let hasGrandchildren = false;
        for (let j = childIdx + 1; j < current.length; j++) {
          if (current[j].depth <= child.depth) break;
          if (current[j].depth > child.depth) {
            hasGrandchildren = true;
            break;
          }
        }
        if (!hasGrandchildren) {
          collapsed.push({
            ...entry,
            content: entry.content.replace(/:$/, "") + " > " + child.content,
            role: child.role,
            text: child.text,
            trailingText: child.trailingText,
            isInteractive: child.isInteractive
          });
          i++;
          continue;
        }
      }
    }
    collapsed.push(entry);
  }
  return collapsed.map((e) => "  ".repeat(e.depth) + e.content).join("\n");
}

// src/browser/visual-refs.ts
var OVERLAY_ID = "__opencli_visual_ref_overlay";
function installVisualRefOverlayJs(opts = {}) {
  const maxRefs = Math.max(1, Math.min(opts.maxRefs ?? 120, 500));
  return `
    (() => {
      const OVERLAY_ID = ${JSON.stringify(OVERLAY_ID)};
      const MAX_REFS = ${maxRefs};
      document.getElementById(OVERLAY_ID)?.remove();

      const overlay = document.createElement('div');
      overlay.id = OVERLAY_ID;
      overlay.setAttribute('aria-hidden', 'true');
      Object.assign(overlay.style, {
        position: 'fixed',
        inset: '0',
        zIndex: '2147483647',
        pointerEvents: 'none',
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
      });

      ${REF_INDEX_JS}
      const refs = Array.from(liveRefs(window.__opencli_ref_identity || {}))
        .map(([el, rawRef]) => {
          const ref = Number(rawRef);
          const rect = el.getBoundingClientRect();
          const visible = Number.isFinite(ref)
            && rect.width >= 2
            && rect.height >= 2
            && rect.bottom >= 0
            && rect.right >= 0
            && rect.top <= window.innerHeight
            && rect.left <= window.innerWidth;
          return { el, rawRef, ref, rect, visible };
        })
        .filter((entry) => entry.visible)
        .sort((a, b) => a.ref - b.ref);

      const visible = refs.slice(0, MAX_REFS);
      for (const entry of visible) {
        const left = Math.max(0, Math.min(window.innerWidth - 1, entry.rect.left));
        const top = Math.max(0, Math.min(window.innerHeight - 1, entry.rect.top));
        const right = Math.max(0, Math.min(window.innerWidth, entry.rect.right));
        const bottom = Math.max(0, Math.min(window.innerHeight, entry.rect.bottom));
        const width = Math.max(2, right - left);
        const height = Math.max(2, bottom - top);

        const box = document.createElement('div');
        Object.assign(box.style, {
          position: 'fixed',
          left: left + 'px',
          top: top + 'px',
          width: width + 'px',
          height: height + 'px',
          border: '2px solid #ff3b30',
          borderRadius: '4px',
          boxSizing: 'border-box',
          boxShadow: '0 0 0 1px rgba(255,255,255,.9), 0 4px 16px rgba(0,0,0,.25)',
          background: 'rgba(255,59,48,.08)',
        });

        const badge = document.createElement('div');
        badge.textContent = entry.rawRef;
        Object.assign(badge.style, {
          position: 'fixed',
          left: left + 'px',
          top: Math.max(0, top - 20) + 'px',
          minWidth: '18px',
          height: '18px',
          padding: '0 5px',
          borderRadius: '999px',
          border: '1px solid rgba(255,255,255,.95)',
          background: '#ff3b30',
          color: '#fff',
          fontSize: '12px',
          fontWeight: '700',
          lineHeight: '18px',
          textAlign: 'center',
          textShadow: '0 1px 1px rgba(0,0,0,.25)',
          boxShadow: '0 2px 8px rgba(0,0,0,.35)',
        });

        overlay.appendChild(box);
        overlay.appendChild(badge);
      }

      document.documentElement.appendChild(overlay);
      return {
        annotated: visible.length,
        truncated: refs.length > MAX_REFS,
      };
    })()
  `.trim();
}
function removeVisualRefOverlayJs() {
  return `
    (() => {
      document.getElementById(${JSON.stringify(OVERLAY_ID)})?.remove();
      return true;
    })()
  `.trim();
}

// src/browser/base-page.ts
var NATIVE_INPUT_VISIBILITY_JS = "document.visibilityState";
function unconfirmedInput(action) {
  return new CliError(
    "command_result_unknown",
    `The browser did not confirm the ${action}.`,
    "Inspect the page before retrying. If this persists, update Browser Bridge and restart the daemon."
  );
}
var NativeInputVisibilityError = class extends CommandExecutionError {
  constructor() {
    super(
      "Native input requires a visible browser page; input was not dispatched.",
      "Select the target tab and restore/uncover its browser window, then retry."
    );
  }
};
async function runResolve(page, ref, opts = {}) {
  const resolution = await page.evaluate(resolveTargetJs(ref, opts));
  if (!resolution.ok) {
    throw new TargetError({
      code: resolution.code,
      message: resolution.message,
      hint: resolution.hint,
      candidates: resolution.candidates,
      matches_n: resolution.matches_n
    });
  }
  return { matches_n: resolution.matches_n, match_level: resolution.match_level };
}
function previewText(text) {
  const preview = (text ?? "").replace(/\s+/g, " ").trim().slice(0, 300);
  return preview ? `Response preview: ${preview}` : void 0;
}
function parseKeyChord(rawKey) {
  const parts = rawKey.split("+").map((part) => part.trim()).filter(Boolean);
  if (parts.length <= 1) return { key: rawKey, modifiers: [] };
  const modifiers = [];
  for (const token of parts.slice(0, -1)) {
    const normalized = token.toLowerCase();
    if (normalized === "ctrl" || normalized === "control") modifiers.push("Ctrl");
    else if (normalized === "cmd" || normalized === "command" || normalized === "meta") modifiers.push("Meta");
    else if (normalized === "option" || normalized === "alt") modifiers.push("Alt");
    else if (normalized === "shift") modifiers.push("Shift");
    else return { key: rawKey, modifiers: [] };
  }
  const key = parts.at(-1);
  return key ? { key, modifiers } : { key: rawKey, modifiers: [] };
}
var BasePage = class {
  _lastUrl = null;
  /** Cached previous snapshot hashes for incremental diff marking */
  _prevSnapshotHashes = null;
  _cdpTargetMarkerSeq = 0;
  _axRefs = /* @__PURE__ */ new Map();
  /**
   * Safely evaluate JS with pre-serialized arguments.
   * Each key in `args` becomes a `const` declaration with JSON-serialized value,
   * wrapped in a lexical block to avoid polluting the global execution context.
   *
   * Why a block: Chrome's Runtime.evaluate shares a single global context per page.
   * Top-level `const` declarations persist across calls, so re-declaring the same
   * variable name (e.g. `markerAttr` in both click resolution and file upload)
   * throws "SyntaxError: Identifier has already been declared". A block keeps
   * the args scoped without forcing callers to pass expression-only code.
   *
   * Usage:
   *   page.evaluateWithArgs(`(async () => { return sym; })()`, { sym: userInput })
   */
  async evaluateWithArgs(js, args, once = false) {
    const declarations = Object.entries(args).map(([key, value]) => {
      if (!/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key)) {
        throw new Error(`evaluateWithArgs: invalid key "${key}"`);
      }
      return `const ${key} = ${JSON.stringify(value)};`;
    }).join("\n");
    const source = `{
${declarations}
${js}
}`;
    return once ? evaluateOnce(this, source) : this.evaluate(source);
  }
  async fetchJson(url, opts = {}) {
    const request = {
      url,
      method: opts.method ?? "GET",
      headers: opts.headers ?? {},
      body: opts.body,
      hasBody: opts.body !== void 0,
      timeoutMs: opts.timeoutMs ?? DEFAULT_BROWSER_FETCH_TIMEOUT_MS
    };
    const result = await this.evaluateWithArgs(`
      (async () => {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), request.timeoutMs);
        try {
          const headers = { Accept: 'application/json', ...request.headers };
          const init = {
            method: request.method,
            credentials: 'include',
            headers,
            signal: ctrl.signal,
          };
          if (request.hasBody) {
            if (!Object.keys(headers).some((key) => key.toLowerCase() === 'content-type')) {
              headers['Content-Type'] = 'application/json';
            }
            init.body = JSON.stringify(request.body);
          }
          const resp = await fetch(request.url, init);
          const text = await resp.text();
          return {
            ok: resp.ok,
            status: resp.status,
            statusText: resp.statusText,
            url: resp.url,
            contentType: resp.headers.get('content-type') || '',
            text,
          };
        } catch (error) {
          return {
            ok: false,
            status: 0,
            statusText: '',
            url: request.url,
            contentType: '',
            text: '',
            error: error instanceof Error ? error.message : String(error),
          };
        } finally {
          clearTimeout(timer);
        }
      })()
    `, { request }, !["GET", "HEAD"].includes(request.method.toUpperCase()));
    const targetUrl = requestTarget(result.url || url);
    if (result.error) {
      throw new CliError(
        "FETCH_ERROR",
        `Browser fetch failed for ${targetUrl}: ${result.error}`,
        "Check that the page is reachable and the current browser profile has access."
      );
    }
    if (!result.ok) {
      throw new CliError(
        "FETCH_ERROR",
        `HTTP ${result.status ?? 0}${result.statusText ? ` ${result.statusText}` : ""} from ${targetUrl}`,
        previewText(result.text)
      );
    }
    const text = result.text ?? "";
    if (!text.trim()) return null;
    try {
      return JSON.parse(text);
    } catch {
      const contentType = result.contentType ? ` (${result.contentType})` : "";
      throw new CliError(
        "FETCH_ERROR",
        `Expected JSON from ${targetUrl}${contentType}`,
        previewText(text)
      );
    }
  }
  async annotatedScreenshot(options = {}) {
    await this.snapshot({ source: "dom", viewportExpand: 0 });
    try {
      await this.evaluate(installVisualRefOverlayJs());
      return await this.screenshot({ ...options, annotate: false });
    } finally {
      await this.evaluate(removeVisualRefOverlayJs()).catch(() => {
      });
    }
  }
  // ── Shared DOM helper implementations ──
  async click(ref, opts = {}) {
    const axClick = await this.tryClickAxRef(ref);
    if (axClick) return axClick;
    const resolved = await runResolve(this, ref, opts);
    const nativeScrolled = await this.tryCdpOnResolvedElement("DOM.scrollIntoViewIfNeeded");
    const rect = await this.evaluate(boundingRectResolvedJs({ skipScroll: nativeScrolled, forClick: true }));
    const meta = { hit: rect?.hit, retargeted: rect?.retargeted };
    if (rect?.visible === true && (rect.hit === "target" || rect.hit === "ancestor")) {
      const success = await this.tryNativeClick(rect.x, rect.y);
      if (success) return { ...resolved, click_method: "cdp", ...meta };
    }
    await this.clickResolvedElement(nativeScrolled);
    return { ...resolved, click_method: "js", ...meta };
  }
  async clickResolvedElement(skipScroll) {
    const receipt = await evaluateOnce(this, clickResolvedJs({ skipScroll }));
    if (receipt?.status !== "clicked") throw unconfirmedInput("DOM click");
  }
  async assertNativeInputVisible() {
    let visibility;
    try {
      visibility = await this.evaluate(NATIVE_INPUT_VISIBILITY_JS);
    } catch (err) {
      recoverProbe(err);
      throw new NativeInputVisibilityError();
    }
    if (visibility !== "visible") throw new NativeInputVisibilityError();
  }
  /** Uses native CDP click support when the concrete page exposes it. */
  async tryNativeClick(x, y) {
    const nativeClick = this.nativeClick;
    if (typeof nativeClick !== "function") return false;
    return tryNativeInput(() => nativeClick.call(this, x, y));
  }
  async tryNativeMouseMove(x, y) {
    const cdp = this.cdp;
    if (typeof cdp !== "function") return false;
    await this.assertNativeInputVisible();
    return tryNativeInput(() => cdp.call(this, "Input.dispatchMouseEvent", { type: "mouseMoved", x, y }));
  }
  async tryNativeDoubleClick(x, y) {
    const cdp = this.cdp;
    if (!cdp || !await this.tryNativeMouseMove(x, y)) return false;
    for (const clickCount of [1, 2]) {
      await cdp.call(this, "Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", clickCount });
      await cdp.call(this, "Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount });
    }
    return true;
  }
  async tryNativeDrag(from, to) {
    const cdp = this.cdp;
    if (typeof cdp !== "function") return false;
    await this.assertNativeInputVisible();
    const midX = Math.round((from.x + to.x) / 2);
    const midY = Math.round((from.y + to.y) / 2);
    await cdp.call(this, "Input.dispatchMouseEvent", { type: "mouseMoved", x: from.x, y: from.y });
    await cdp.call(this, "Input.dispatchMouseEvent", { type: "mousePressed", x: from.x, y: from.y, button: "left", clickCount: 1 });
    await cdp.call(this, "Input.dispatchMouseEvent", { type: "mouseMoved", x: midX, y: midY, button: "left", buttons: 1 });
    await cdp.call(this, "Input.dispatchMouseEvent", { type: "mouseMoved", x: to.x, y: to.y, button: "left", buttons: 1 });
    await cdp.call(this, "Input.dispatchMouseEvent", { type: "mouseReleased", x: to.x, y: to.y, button: "left", clickCount: 1 });
    return true;
  }
  async tryClickAxRef(ref) {
    if (!/^\d+$/.test(ref)) return null;
    const entry = this._axRefs.get(ref);
    if (!entry) return null;
    const resolved = await this.resolveAxRefPoint(entry);
    if (!resolved || !await this.tryNativeClick(resolved.x, resolved.y)) return null;
    return { matches_n: 1, match_level: resolved.matchLevel, click_method: "ax" };
  }
  async resolveAxRefPoint(entry) {
    const cdp = this.cdp;
    if (typeof cdp !== "function") return null;
    if (entry.backendNodeId != null) {
      const point2 = await this.axBoxCenter(entry.backendNodeId, entry.frame).catch(recoverProbe);
      if (point2) return { ...point2, matchLevel: "exact" };
    }
    await cdp.call(this, "Accessibility.enable", axEnableParams(entry.frame));
    const axTree = await cdp.call(this, "Accessibility.getFullAXTree", axTreeParams(entry.frame)).catch(recoverProbe);
    const recovered = findAxRefReplacement(axTree, entry);
    if (!recovered?.backendNodeId) return null;
    this._axRefs.set(entry.ref, recovered);
    const point = await this.axBoxCenter(recovered.backendNodeId, recovered.frame).catch(recoverProbe);
    return point ? { ...point, matchLevel: "reidentified" } : null;
  }
  async axBoxCenter(backendNodeId, frame) {
    const cdp = this.cdp;
    if (typeof cdp !== "function") return null;
    const result = await cdp.call(this, "DOM.getBoxModel", {
      backendNodeId,
      ...frame?.sessionId ? { frameId: frame.frameId, sessionId: frame.sessionId, ...frame.targetUrl ? { targetUrl: frame.targetUrl } : {} } : {}
    });
    const quad = Array.isArray(result?.model?.content) && result.model.content.length >= 8 ? result.model.content : Array.isArray(result?.model?.border) && result.model.border.length >= 8 ? result.model.border : null;
    return this.quadCenter(quad);
  }
  quadCenter(quad) {
    if (!Array.isArray(quad) || quad.length < 8) return null;
    const nums = quad.slice(0, 8).map((value) => typeof value === "number" ? value : Number(value));
    if (nums.some((value) => !Number.isFinite(value))) return null;
    return {
      x: Math.round((nums[0] + nums[2] + nums[4] + nums[6]) / 4),
      y: Math.round((nums[1] + nums[3] + nums[5] + nums[7]) / 4)
    };
  }
  /** Uses native CDP text insertion when the concrete page exposes it. */
  async tryNativeType(text) {
    const { nativeType, insertText } = this;
    if (nativeType && await tryNativeInput(() => nativeType.call(this, text))) return true;
    return !!insertText && tryNativeInput(() => insertText.call(this, text), "insert-text");
  }
  async tryNativeKeyPress(key, modifiers) {
    const nativeKeyPress = this.nativeKeyPress;
    if (typeof nativeKeyPress !== "function") return false;
    return tryNativeInput(() => nativeKeyPress.call(this, key, modifiers));
  }
  async isResolvedFocused() {
    try {
      return await this.evaluate(`
        (() => {
          const el = window.__resolved;
          return !!el && (document.activeElement === el || (typeof el.matches === 'function' && el.matches(':focus')));
        })()
      `);
    } catch (err) {
      recoverProbe(err);
      return false;
    }
  }
  async tryCdpOnResolvedElement(method) {
    const cdp = this.cdp;
    const nodeId = await this.resolvedNodeId();
    if (!cdp || !nodeId) return false;
    try {
      await cdp.call(this, method, { nodeId });
      return true;
    } catch (err) {
      recoverProbe(err);
      return false;
    }
  }
  /** Focus, scroll and geometry must address the same verified element. */
  async resolvedNodeId() {
    const cdp = this.cdp;
    if (typeof cdp !== "function") return null;
    const markerAttr = "data-opencli-cdp-target";
    const markerValue = `${Date.now().toString(36)}-${++this._cdpTargetMarkerSeq}`;
    const selector = `[${markerAttr}="${markerValue}"]`;
    let marked = false;
    try {
      const marker = await this.evaluateWithArgs(`
        (() => {
          const el = window.__resolved;
          if (!el || el.nodeType !== 1 || typeof el.setAttribute !== 'function') {
            return { ok: false };
          }
          el.setAttribute(markerAttr, markerValue);
          return { ok: true };
        })()
      `, { markerAttr, markerValue }, true);
      marked = marker?.ok === true;
      if (!marked) return null;
      await cdp.call(this, "DOM.enable", {}).catch(recoverProbe);
      const doc = await cdp.call(this, "DOM.getDocument", {});
      const rootNodeId = doc?.root?.nodeId;
      if (typeof rootNodeId !== "number") return null;
      const query = await cdp.call(this, "DOM.querySelectorAll", {
        nodeId: rootNodeId,
        selector
      });
      const ids = query?.nodeIds;
      return ids?.length === 1 && Number.isInteger(ids[0]) && ids[0] > 0 ? ids[0] : null;
    } catch (err) {
      return recoverProbe(err);
    } finally {
      if (marked) {
        await this.evaluateWithArgs(`
          (() => {
            for (const el of document.querySelectorAll(selector)) {
              el.removeAttribute(markerAttr);
            }
          })()
        `, { selector, markerAttr }, true).catch(() => void 0);
      }
    }
  }
  async prepareNativeType() {
    const skipScroll = await this.tryCdpOnResolvedElement("DOM.scrollIntoViewIfNeeded");
    const skipFocus = await this.tryCdpOnResolvedElement("DOM.focus");
    const result = await evaluateOnce(this, prepareNativeTypeResolvedJs({ skipScroll, skipFocus }));
    return result?.ok === true;
  }
  async typeText(ref, text, opts = {}) {
    const resolved = await runResolve(this, ref, opts);
    const page = this;
    if ((page.nativeType || page.insertText) && await this.prepareNativeType() && await this.tryNativeType(text)) return resolved;
    await evaluateOnce(this, typeResolvedJs(text));
    return resolved;
  }
  async hover(ref, opts = {}) {
    const resolved = await runResolve(this, ref, opts);
    const nativeScrolled = await this.tryCdpOnResolvedElement("DOM.scrollIntoViewIfNeeded");
    const rect = await this.evaluate(boundingRectResolvedJs({ skipScroll: nativeScrolled }));
    if (rect?.visible === true && await this.tryNativeMouseMove(rect.x, rect.y)) return resolved;
    await evaluateOnce(this, `
      (() => {
        const el = window.__resolved;
        if (!el) throw new Error('No resolved element');
        if (${nativeScrolled ? "false" : "true"}) el.scrollIntoView({ behavior: 'instant', block: 'center' });
        const rect = el.getBoundingClientRect();
        const init = {
          bubbles: true,
          cancelable: true,
          view: window,
          clientX: Math.round(rect.left + rect.width / 2),
          clientY: Math.round(rect.top + rect.height / 2),
        };
        try { el.dispatchEvent(new PointerEvent('pointerover', init)); } catch (_) {}
        try { el.dispatchEvent(new PointerEvent('pointermove', init)); } catch (_) {}
        el.dispatchEvent(new MouseEvent('mouseover', init));
        el.dispatchEvent(new MouseEvent('mousemove', init));
      })()
    `);
    return resolved;
  }
  async focus(ref, opts = {}) {
    const resolved = await runResolve(this, ref, opts);
    let focused = await this.tryCdpOnResolvedElement("DOM.focus") && await this.isResolvedFocused();
    if (!focused) {
      focused = await evaluateOnce(this, `
        (() => {
          const el = window.__resolved;
          if (!el || typeof el.focus !== 'function') return false;
          try { el.focus({ preventScroll: true }); } catch (_) { try { el.focus(); } catch (_) {} }
          return document.activeElement === el || (typeof el.matches === 'function' && el.matches(':focus'));
        })()
      `);
    }
    return { ...resolved, focused: !!focused };
  }
  async dblClick(ref, opts = {}) {
    const resolved = await runResolve(this, ref, opts);
    const nativeScrolled = await this.tryCdpOnResolvedElement("DOM.scrollIntoViewIfNeeded");
    const rect = await this.evaluate(boundingRectResolvedJs({ skipScroll: nativeScrolled }));
    if (rect?.visible === true && await this.tryNativeDoubleClick(rect.x, rect.y)) return resolved;
    await evaluateOnce(this, `
      (() => {
        const el = window.__resolved;
        if (!el) throw new Error('No resolved element');
        if (${nativeScrolled ? "false" : "true"}) el.scrollIntoView({ behavior: 'instant', block: 'center' });
        const rect = el.getBoundingClientRect();
        const init = {
          bubbles: true,
          cancelable: true,
          view: window,
          clientX: Math.round(rect.left + rect.width / 2),
          clientY: Math.round(rect.top + rect.height / 2),
          button: 0,
          detail: 2,
        };
        el.dispatchEvent(new MouseEvent('dblclick', init));
      })()
    `);
    return resolved;
  }
  async readCheckableState() {
    return await this.evaluate(`
      (() => {
        const el = window.__resolved;
        if (!el || el.nodeType !== 1) return { ok: false, reason: 'not_checkable' };
        const tag = el.tagName.toLowerCase();
        const role = (el.getAttribute('role') || '').toLowerCase();
        const type = (el.getAttribute('type') || '').toLowerCase();
        if (tag === 'input' && (type === 'checkbox' || type === 'radio')) {
          return {
            ok: true,
            checked: !!el.checked,
            disabled: !!el.disabled,
            kind: type,
          };
        }
        if (role === 'checkbox' || role === 'switch' || role === 'menuitemcheckbox' || role === 'radio' || role === 'menuitemradio') {
          const aria = (el.getAttribute('aria-checked') || '').toLowerCase();
          return {
            ok: true,
            checked: aria === 'true' || aria === 'mixed',
            disabled: el.getAttribute('aria-disabled') === 'true' || el.hasAttribute('disabled'),
            kind: role,
          };
        }
        return { ok: false, reason: 'not_checkable', tag, role };
      })()
    `);
  }
  async setChecked(ref, checked, opts = {}) {
    const resolved = await runResolve(this, ref, opts);
    const before = await this.readCheckableState();
    if (before?.ok !== true) {
      throw new TargetError({
        code: "not_checkable",
        message: `Target "${ref}" is not a checkbox, radio, switch, or aria-checked control.`,
        hint: "Use `opencli browser state` or `browser find` to pick an input[type=checkbox], input[type=radio], or role=checkbox/switch target."
      });
    }
    if (before.disabled) {
      throw new TargetError({
        code: "not_checkable",
        message: `Target "${ref}" is disabled and cannot be ${checked ? "checked" : "unchecked"}.`,
        hint: "Pick an enabled control, or inspect the form state before retrying."
      });
    }
    if ((before.kind === "radio" || before.kind === "menuitemradio") && !checked) {
      throw new TargetError({
        code: "not_checkable",
        message: `Target "${ref}" is a radio button and cannot be unchecked directly.`,
        hint: "Select another radio option in the same group instead."
      });
    }
    if (before.checked === checked) {
      return {
        ...resolved,
        checked,
        changed: false,
        ...before.kind ? { kind: before.kind } : {}
      };
    }
    const clicked = await this.click(ref, opts);
    const after = await this.readCheckableState();
    if (after?.ok !== true || after.checked !== checked) {
      throw new TargetError({
        code: "not_checkable",
        message: `Target "${ref}" did not become ${checked ? "checked" : "unchecked"} after click.`,
        hint: "The control may be custom, disabled by app logic, or require a different target such as its visible label."
      });
    }
    return {
      matches_n: clicked.matches_n,
      match_level: clicked.match_level,
      checked,
      changed: true,
      ...after.kind ? { kind: after.kind } : {}
    };
  }
  async setFileInputBySelector(files, selector) {
    const setFileInput = this.setFileInput;
    if (typeof setFileInput === "function") {
      await setFileInput.call(this, files, selector);
      return;
    }
    const cdp = this.cdp;
    if (typeof cdp !== "function") {
      throw new Error("File upload requires setFileInput or CDP support from the active browser backend.");
    }
    await cdp.call(this, "DOM.enable", {}).catch(recoverProbe);
    const doc = await cdp.call(this, "DOM.getDocument", {});
    const rootNodeId = doc?.root?.nodeId;
    if (typeof rootNodeId !== "number") throw new Error("DOM.getDocument returned no root node.");
    const query = await cdp.call(this, "DOM.querySelector", { nodeId: rootNodeId, selector });
    const nodeId = query?.nodeId;
    if (typeof nodeId !== "number" || nodeId <= 0) throw new Error(`No element found matching selector: ${selector}`);
    await cdp.call(this, "DOM.setFileInputFiles", { files, nodeId });
  }
  async uploadFiles(ref, files, opts = {}) {
    if (!Array.isArray(files) || files.length === 0) {
      throw new TargetError({
        code: "not_file_input",
        message: "No files were provided for upload.",
        hint: "Pass one or more local file paths after the target."
      });
    }
    const resolved = await runResolve(this, ref, opts);
    const markerAttr = "data-opencli-upload-target";
    const markerValue = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
    const selector = `[${markerAttr}="${markerValue}"]`;
    let marked = false;
    let info = null;
    try {
      info = await this.evaluateWithArgs(`
        (() => {
          const el = window.__resolved;
          if (!el || el.nodeType !== 1) return { ok: false, reason: 'not_file_input' };
          const tag = el.tagName.toLowerCase();
          const type = (el.getAttribute('type') || '').toLowerCase();
          if (tag !== 'input' || type !== 'file') return { ok: false, reason: 'not_file_input', tag, type };
          el.setAttribute(markerAttr, markerValue);
          return {
            ok: true,
            multiple: !!el.multiple,
            accept: el.getAttribute('accept') || '',
          };
        })()
      `, { markerAttr, markerValue }, true);
      marked = info?.ok === true;
      if (!marked) {
        throw new TargetError({
          code: "not_file_input",
          message: `Target "${ref}" is not an input[type=file].`,
          hint: 'Use `opencli browser find --css "input[type=file]"` or inspect `compound` output from browser state/find.'
        });
      }
      if (files.length > 1 && !info?.multiple) {
        throw new TargetError({
          code: "not_file_input",
          message: `Target "${ref}" does not allow multiple files, but ${files.length} files were provided.`,
          hint: "Pass one file, or choose a file input with the multiple attribute."
        });
      }
      await this.setFileInputBySelector(files, selector);
      const verification = await this.evaluate(`
        (() => {
          const el = window.__resolved;
          const names = [];
          try {
            if (el && el.files) {
              for (let i = 0; i < el.files.length; i++) names.push(el.files[i].name || '');
            }
          } catch (_) {}
          return names;
        })()
      `);
      const fileNames = Array.isArray(verification) ? verification.map((value) => String(value)) : [];
      return {
        ...resolved,
        uploaded: true,
        files: fileNames.length || files.length,
        file_names: fileNames,
        target: ref,
        multiple: !!info?.multiple,
        ...info?.accept ? { accept: info.accept } : {}
      };
    } finally {
      if (marked) {
        await this.evaluateWithArgs(`
          (() => {
            for (const el of document.querySelectorAll(selector)) {
              el.removeAttribute(markerAttr);
            }
          })()
        `, { selector, markerAttr }, true).catch(() => void 0);
      }
    }
  }
  async drag(source, target, opts = {}) {
    const sourceResolved = await runResolve(this, source, opts.from ?? {});
    const sourceScrolled = await this.tryCdpOnResolvedElement("DOM.scrollIntoViewIfNeeded");
    const sourceRect = await this.evaluate(`
      (() => {
        const el = window.__resolved;
        if (!el) throw new Error('No resolved drag source');
        window.__opencli_drag_source = el;
        if (${sourceScrolled ? "false" : "true"}) el.scrollIntoView({ behavior: 'instant', block: 'center' });
        const rect = el.getBoundingClientRect();
        const w = Math.round(rect.width);
        const h = Math.round(rect.height);
        const x = Math.round(rect.left + rect.width / 2);
        const y = Math.round(rect.top + rect.height / 2);
        const visible = w > 0 && h > 0 && x >= 0 && y >= 0 && x <= window.innerWidth && y <= window.innerHeight;
        return { x, y, w, h, visible };
      })()
    `);
    if (sourceRect?.visible !== true) {
      throw new Error(`Drag source "${source}" has no visible bounding box.`);
    }
    try {
      const targetResolved = await runResolve(this, target, opts.to ?? {});
      const targetScrolled = await this.tryCdpOnResolvedElement("DOM.scrollIntoViewIfNeeded");
      const endpoints = await this.evaluate(`
        (() => {
          const sourceEl = window.__opencli_drag_source;
          const targetEl = window.__resolved;
          if (!sourceEl) throw new Error('No resolved drag source');
          if (!targetEl) throw new Error('No resolved drag target');
          if (${targetScrolled ? "false" : "true"}) targetEl.scrollIntoView({ behavior: 'instant', block: 'center' });
          const measure = (el) => {
            const rect = el.getBoundingClientRect();
            const w = Math.round(rect.width);
            const h = Math.round(rect.height);
            const x = Math.round(rect.left + rect.width / 2);
            const y = Math.round(rect.top + rect.height / 2);
            const visible = w > 0 && h > 0 && x >= 0 && y >= 0 && x <= window.innerWidth && y <= window.innerHeight;
            return { x, y, w, h, visible };
          };
          return { source: measure(sourceEl), target: measure(targetEl) };
        })()
      `);
      if (endpoints?.source?.visible !== true) {
        throw new Error(`Drag source "${source}" is not visible at drag time.`);
      }
      if (endpoints?.target?.visible !== true) {
        throw new Error(`Drag target "${target}" has no visible bounding box.`);
      }
      const dragged = await this.tryNativeDrag(
        { x: endpoints.source.x, y: endpoints.source.y },
        { x: endpoints.target.x, y: endpoints.target.y }
      );
      if (!dragged) throw new Error("Native drag requires CDP Input.dispatchMouseEvent support.");
      return {
        dragged: true,
        source,
        target,
        source_matches_n: sourceResolved.matches_n,
        target_matches_n: targetResolved.matches_n,
        source_match_level: sourceResolved.match_level,
        target_match_level: targetResolved.match_level
      };
    } finally {
      await this.evaluate("delete window.__opencli_drag_source").catch(() => {
      });
    }
  }
  async fillText(ref, text, opts = {}) {
    const resolved = await runResolve(this, ref, opts);
    if (!await this.prepareNativeType()) {
      throw new TargetError({
        code: "not_editable",
        message: `Target "${ref}" is not a fillable input, textarea, or contenteditable element.`,
        hint: "Use `opencli browser state` to pick an editable target, or use `browser type` for keyboard-like interactions."
      });
    }
    const usedNativeInput = await this.tryNativeType(text);
    if (!usedNativeInput) {
      await evaluateOnce(this, typeResolvedJs(text));
    }
    let verification = await this.evaluate(verifyFilledResolvedJs(text));
    if (usedNativeInput && text !== "" && verification?.ok === false && "actual" in verification && verification.actual === "") {
      await evaluateOnce(this, typeResolvedJs(text));
      verification = await this.evaluate(verifyFilledResolvedJs(text));
    }
    const actual = verification && "actual" in verification ? verification.actual : "";
    const mode = verification && "mode" in verification ? verification.mode : void 0;
    return {
      ...resolved,
      filled: true,
      verified: verification?.ok === true,
      expected: text,
      actual,
      length: actual.length,
      ...mode ? { mode } : {}
    };
  }
  async pressKey(key) {
    const parsed = parseKeyChord(key);
    if (!await this.tryNativeKeyPress(parsed.key, parsed.modifiers)) {
      const receipt = await evaluateOnce(this, pressKeyJs(parsed.key, parsed.modifiers));
      if (receipt !== "pressed") throw unconfirmedInput("DOM key press");
    }
  }
  async scrollTo(ref, opts = {}) {
    const resolved = await runResolve(this, ref, opts);
    const nativeScrolled = await this.tryCdpOnResolvedElement("DOM.scrollIntoViewIfNeeded");
    const result = await this.evaluate(scrollResolvedJs({ skipScroll: nativeScrolled }));
    if (result && typeof result === "object") {
      return { ...result, matches_n: resolved.matches_n, match_level: resolved.match_level };
    }
    return { matches_n: resolved.matches_n, match_level: resolved.match_level };
  }
  async getFormState() {
    return await this.evaluate(getFormStateJs());
  }
  async scroll(direction = "down", amount = 500) {
    await this.evaluate(scrollJs(direction, amount));
  }
  async autoScroll(options) {
    const times = options?.times ?? 3;
    const delayMs = options?.delayMs ?? 2e3;
    await this.evaluate(autoScrollJs(times, delayMs));
  }
  async networkRequests(includeStatic = false) {
    const result = await this.evaluate(networkRequestsJs(includeStatic));
    return Array.isArray(result) ? result : [];
  }
  async consoleMessages(_level = "info") {
    return [];
  }
  /**
   * Pure client-side sleep — a bare setTimeout with no page evaluation.
   *
   * Unlike `wait(n)`, this never installs a MutationObserver or touches the
   * renderer, so poll loops that already re-check state each iteration don't
   * pay for a whole-body DOM-stable probe on every tick. Use this for fixed
   * poll intervals; use `wait(n)` when DOM-stable early return is desired.
   */
  async sleep(seconds) {
    await new Promise((resolve) => setTimeout(resolve, seconds * 1e3));
  }
  async wait(options) {
    if (typeof options === "number") {
      if (options >= 1) {
        try {
          const maxMs = options * 1e3;
          await this.evaluate(waitForDomStableJs(maxMs, Math.min(500, maxMs)));
          return;
        } catch (err) {
          recoverProbe(err);
        }
      }
      await new Promise((resolve) => setTimeout(resolve, options * 1e3));
      return;
    }
    if (typeof options.time === "number") {
      await new Promise((resolve) => setTimeout(resolve, options.time * 1e3));
      return;
    }
    if (options.selector) {
      const timeout = (options.timeout ?? 10) * 1e3;
      await this.evaluate(waitForSelectorJs(options.selector, timeout));
      return;
    }
    if (options.text) {
      const timeout = (options.timeout ?? 30) * 1e3;
      await this.evaluate(waitForTextJs(options.text, timeout));
    }
  }
  async snapshot(opts = {}) {
    if (opts.source === "ax") {
      const cdp = this.cdp;
      if (typeof cdp !== "function") {
        throw new CliError(
          "BROWSER_AX_UNAVAILABLE",
          "AX snapshot requires CDP support from the active browser backend.",
          "Use the default DOM state, or update/reload the Browser Bridge extension."
        );
      }
      const axTrees = await this.collectAxSnapshotTrees(cdp);
      const built = buildAxSnapshotFromTrees(axTrees, {
        maxDepth: opts.maxDepth,
        interactiveOnly: opts.interactive
      });
      this._axRefs = built.refs;
      return built.text;
    }
    this._axRefs.clear();
    const snapshotJs = generateSnapshotJs({
      viewportExpand: opts.viewportExpand ?? 2e3,
      maxDepth: Math.max(1, Math.min(Number(opts.maxDepth) || 50, 200)),
      interactiveOnly: opts.interactive ?? false,
      maxTextLength: opts.maxTextLength ?? 120,
      includeScrollInfo: true,
      bboxDedup: true,
      previousHashes: this._prevSnapshotHashes
    });
    try {
      const result = await this.evaluate(snapshotJs);
      try {
        const hashes = await this.evaluate("window.__opencli_prev_hashes");
        this._prevSnapshotHashes = typeof hashes === "string" ? hashes : null;
      } catch (err) {
        recoverProbe(err);
      }
      return result;
    } catch (err) {
      recoverProbe(err);
      if (process.env.DEBUG_SNAPSHOT) {
        process.stderr.write(`[snapshot] DOM snapshot failed, falling back to accessibility tree: ${err?.message?.slice(0, 200)}
`);
      }
      return this._basicSnapshot(opts);
    }
  }
  async collectAxSnapshotTrees(cdp) {
    await cdp.call(this, "Accessibility.enable", {});
    const rootTree = await cdp.call(this, "Accessibility.getFullAXTree", {});
    const trees = [{ tree: rootTree }];
    const frameTreeResult = await cdp.call(this, "Page.getFrameTree", {}).catch(recoverProbe);
    const frames = collectAxFrameRefs(frameTreeResult);
    for (const frame of frames) {
      if (frame.sessionId) {
        await cdp.call(this, "Accessibility.enable", axEnableParams(frame)).catch(recoverProbe);
      }
      const tree = await cdp.call(this, "Accessibility.getFullAXTree", axTreeParams(frame)).catch(recoverProbe);
      if (tree) trees.push({ tree, frame });
    }
    return trees;
  }
  async getCurrentUrl() {
    if (this._lastUrl) return this._lastUrl;
    try {
      const current = await this.evaluate("window.location.href");
      if (typeof current === "string" && current) {
        this._lastUrl = current;
        return current;
      }
    } catch (err) {
      return recoverProbe(err);
    }
    return null;
  }
  async installInterceptor(pattern) {
    const { generateInterceptorJs: generateInterceptorJs2 } = await Promise.resolve().then(() => (init_interceptor(), interceptor_exports));
    await evaluateOnce(this, generateInterceptorJs2(JSON.stringify(pattern), {
      arrayName: "__opencli_xhr",
      patchGuard: "__opencli_interceptor_patched"
    }));
  }
  async getInterceptedRequests() {
    const { generateReadInterceptedJs: generateReadInterceptedJs2 } = await Promise.resolve().then(() => (init_interceptor(), interceptor_exports));
    const result = await evaluateOnce(this, generateReadInterceptedJs2("__opencli_xhr"));
    if (!Array.isArray(result)) {
      throw new CommandExecutionError("Invalid response buffer.", "Check the current document before retrying.");
    }
    return result;
  }
  async waitForCapture(timeout = 10) {
    const result = await evaluateOnce(this, waitForCaptureJs(timeout * 1e3));
    if (result === "empty") {
      throw new EmptyResultError("intercept", "Check the capture pattern and trigger a new request in the current document.");
    }
    if (result !== "captured") {
      throw new CommandExecutionError("Missing capture status.", "Check the current document before retrying.");
    }
  }
  /** Fallback basic snapshot */
  async _basicSnapshot(opts = {}) {
    const maxDepth = Math.max(1, Math.min(Number(opts.maxDepth) || 50, 200));
    const code = `
      (async () => {
        ${RENDERED_TEXT_JS}
        function buildTree(node, depth) {
          if (depth > ${maxDepth}) return '';
          const role = node.getAttribute?.('role') || node.tagName?.toLowerCase() || 'generic';
          const name = node.getAttribute?.('aria-label') || node.getAttribute?.('alt') || renderedText(node).slice(0, 80);
          const isInteractive = ['a', 'button', 'input', 'select', 'textarea'].includes(node.tagName?.toLowerCase()) || node.getAttribute?.('tabindex') != null;

          ${opts.interactive ? 'if (!isInteractive && !node.children?.length) return "";' : ""}

          let indent = '  '.repeat(depth);
          let line = indent + role;
          if (name) line += ' "' + name.replace(/"/g, '\\\\\\"') + '"';
          if (node.tagName?.toLowerCase() === 'a' && node.href) line += ' [' + node.href + ']';
          if (node.tagName?.toLowerCase() === 'input') line += ' [' + (node.type || 'text') + ']';

          let result = line + '\\n';
          if (node.children) {
            for (const child of node.children) {
              result += buildTree(child, depth + 1);
            }
          }
          return result;
        }
        return buildTree(document.body, 0);
      })()
    `;
    const raw = await this.evaluate(code);
    if (opts.raw) return raw;
    if (typeof raw === "string") return formatSnapshot(raw, opts);
    return raw;
  }
};
var CDPBasePage = class extends BasePage {
  async getCookies({ domain, url } = {}) {
    if (!domain && !url || domain !== void 0 && (typeof domain !== "string" || !domain.trim()) || url !== void 0 && (typeof url !== "string" || !URL.canParse(url))) {
      throw new ArgumentError("Cookie lookup requires a domain or valid URL");
    }
    let result;
    try {
      result = await this.readCookies({ domain, url });
    } catch (cause) {
      if (cause instanceof BrowserConnectError || cause instanceof SessionBusyError) throw cause;
      const error = new CommandExecutionError("Browser cookie lookup failed", "Check the browser connection and cookie permissions.");
      const code = pageLifetimeCode(cause);
      if (code) error.cause = Object.assign(new Error(code), { code });
      throw error;
    }
    if (!Array.isArray(result) || !result.every(isCookie)) {
      throw new CommandExecutionError("Browser returned an invalid cookies response");
    }
    const cookies = url ? cookiesForUrl(result, url) : result;
    return domain ? cookies.filter((cookie) => matchesCookieDomain(cookie.domain, domain)) : cookies;
  }
  async handleJavaScriptDialog(accept, promptText) {
    await this.cdp("Page.handleJavaScriptDialog", {
      accept,
      ...promptText !== void 0 && { promptText }
    });
  }
  // Once the first event is acknowledged, an extension change mid-sequence
  // cannot turn a partially delivered gesture into a safe fallback.
  async continueInput(method, params) {
    try {
      await this.cdp(method, params);
    } catch (error) {
      if (!isUnsupportedBrowserAction(error)) throw error;
      throw unconfirmedInput("native gesture");
    }
  }
  async nativeClick(x, y) {
    await this.assertNativeInputVisible();
    await this.cdp("Input.dispatchMouseEvent", {
      type: "mouseMoved",
      x,
      y
    });
    await this.continueInput("Input.dispatchMouseEvent", {
      type: "mousePressed",
      x,
      y,
      button: "left",
      clickCount: 1
    });
    await this.continueInput("Input.dispatchMouseEvent", {
      type: "mouseReleased",
      x,
      y,
      button: "left",
      clickCount: 1
    });
  }
  async nativeType(text) {
    await this.cdp("Input.insertText", { text });
  }
  async nativeKeyPress(key, modifiers = []) {
    await this.assertNativeInputVisible();
    const modifierFlags = keyModifierFlags(modifiers);
    const { keyDown, keyUp } = cdpKeyPressEvents(key, modifierFlags);
    await this.cdp("Input.dispatchKeyEvent", keyDown);
    await this.continueInput("Input.dispatchKeyEvent", keyUp);
  }
};
function axTreeParams(frame) {
  return frame?.frameId ? {
    frameId: frame.frameId,
    ...frame.sessionId ? { sessionId: frame.sessionId } : {},
    ...frame.targetUrl ? { targetUrl: frame.targetUrl } : {}
  } : {};
}
function axEnableParams(frame) {
  return frame?.frameId && frame.sessionId ? { frameId: frame.frameId, sessionId: frame.sessionId, ...frame.targetUrl ? { targetUrl: frame.targetUrl } : {} } : {};
}
function collectAxFrameRefs(frameTreeResult) {
  const root = frameTreeResult?.frameTree;
  const rootUrl = root?.frame?.url || root?.frame?.unreachableUrl || "";
  const rootOrigin = urlOrigin(rootUrl);
  if (!root || !rootOrigin) return [];
  const frames = [];
  function collect(node) {
    for (const child of node?.childFrames ?? []) {
      const frame = child.frame;
      const frameId = frame?.id;
      const frameUrl = frame?.url || frame?.unreachableUrl || "";
      const origin = urlOrigin(frameUrl);
      if (!frameId) continue;
      if (origin === rootOrigin) {
        frames.push({ frameId, url: frameUrl });
        collect(child);
      } else {
        frames.push({ frameId, url: frameUrl, targetUrl: frameUrl, sessionId: "target" });
      }
    }
  }
  collect(root);
  return frames;
}
function urlOrigin(url) {
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}

// <stdin>
function coerceAndValidateArgs(cmdArgs, kwargs) {
  const result = { ...kwargs };
  for (const argDef of cmdArgs) {
    const val = result[argDef.name];
    if (argDef.required && (val === void 0 || val === null || val === "")) {
      throw new ArgumentError(
        `Argument "${argDef.name}" is required.`,
        argDef.help ?? `Provide a value for --${argDef.name}`
      );
    }
    if (val !== void 0 && val !== null) {
      if (argDef.type === "int" || argDef.type === "number") {
        if (typeof val !== "number" && (typeof val !== "string" || !val.trim())) {
          throw new ArgumentError(`Argument "${argDef.name}" requires a numeric value.`, argDef.help ?? "Supply a number or omit the option.");
        }
        const num = Number(val);
        if (!Number.isFinite(num)) {
          throw new ArgumentError(`Argument "${argDef.name}" must be a valid number. Received: "${val}"`);
        }
        if (argDef.type === "int" && !Number.isSafeInteger(num)) {
          throw new ArgumentError(`Argument "${argDef.name}" must be a safe integer. Received: "${val}"`);
        }
        result[argDef.name] = num;
      } else if (argDef.type === "boolean" || argDef.type === "bool") {
        if (typeof val === "string") {
          const lower = val.toLowerCase();
          if (lower === "true" || lower === "1") result[argDef.name] = true;
          else if (lower === "false" || lower === "0") result[argDef.name] = false;
          else throw new ArgumentError(`Argument "${argDef.name}" must be a boolean (true/false). Received: "${val}"`);
        } else {
          result[argDef.name] = Boolean(val);
        }
      }
      const coercedVal = result[argDef.name];
      if (argDef.choices && argDef.choices.length > 0) {
        if (!argDef.choices.map(String).includes(String(coercedVal))) {
          throw new ArgumentError(`Argument "${argDef.name}" must be one of: ${argDef.choices.join(", ")}. Received: "${coercedVal}"`);
        }
      }
    } else if (argDef.default !== void 0) {
      result[argDef.name] = argDef.default;
    }
  }
  return result;
}
async function runCommand(cmd, page, kwargs, debug) {
  if (cmd.func) return runCommandFunc(cmd, page, kwargs, debug);
  if (cmd.pipeline) return executePipeline(page, cmd.pipeline, { args: kwargs, debug });
  throw new CommandExecutionError(
    `Command ${fullName(cmd)} has no func or pipeline`,
    "This is likely a bug in the adapter definition. Please report this issue."
  );
}
function runCommandFunc(cmd, page, kwargs, debug) {
  if (cmd.browser === false) return cmd.func(kwargs, debug);
  if (!page) {
    throw new CommandExecutionError(`Command ${fullName(cmd)} requires a browser session but none was provided`);
  }
  return cmd.func(page, kwargs, debug);
}
function prepareCommandArgs(cmd, rawKwargs) {
  const kwargs = coerceAndValidateArgs(cmd.args, rawKwargs);
  cmd.validateArgs?.(kwargs);
  return kwargs;
}
export {
  ArgumentError,
  AuthRequiredError,
  BROWSER_JSON_SNIFF_FN,
  BrowserConnectError,
  CDPBasePage,
  CliError,
  CommandExecutionError,
  ConfigError,
  DownloadProgressTracker,
  EXIT_CODES,
  EmptyResultError,
  LoginWallError,
  PluginError,
  SessionBusyError,
  Strategy,
  TimeoutError,
  adapterLoadError,
  attachTraceReceipt,
  buildEvaluateExpression,
  checkYtdlp,
  cli,
  coerceAndValidateArgs,
  collectRegistrations,
  cookieHeaderForUrl,
  createMarkdownConverter,
  createProgressBar,
  detectContentType,
  downloadMedia,
  evaluateOnce,
  exportCookiesToNetscape,
  formatBytes,
  formatCookieHeader,
  formatDuration,
  fullName,
  generateFilename,
  getErrorMessage,
  getRegistry,
  getTempDir,
  getTraceReceipt,
  htmlToMarkdown,
  httpDownload,
  isRecord,
  isUnsupportedBrowserAction,
  log,
  mapConcurrent,
  pageLifetimeCode,
  parseJsonOrThrowLoginWall,
  prepareCommandArgs,
  registerCommand,
  registerCommands,
  requiresYtdlp,
  resolveRedirectUrl,
  runCommand,
  sanitizeFilename,
  saveBase64ToFile,
  saveDocument,
  selectorError,
  serializeFunctionForEval,
  sleep,
  snapshotCanonicalCommands,
  stampDiscoveredOrigins,
  strategyLabel,
  throwIfLoginWall,
  toEnvelope,
  tryNativeInput,
  wrapForEval,
  ytdlpDownload
};
