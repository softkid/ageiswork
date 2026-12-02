// <define:__PUBLIC_CONFIG__>
var define_PUBLIC_CONFIG_default = { url: location.origin, key: "ageiswork-public", fixture: false };

// public/shared.mjs
var task = "\uD0DC\uC2A4\uD06C";
var priorityKind = "\uB2E4\uC74C \uC8FC \uC6B0\uC120\uC21C\uC704";
var sourceKinds = ["\uD68C\uC758\uB85D", "\uC624\uC804 \uC2A4\uD06C\uB7FC", "\uC800\uB141 \uC2A4\uD06C\uB7FC", "\uD0DC\uC2A4\uD06C \uAE30\uB85D"];
var kinds = [task, "\uC8FC\uC694 \uACB0\uC815", "\uBBF8\uD574\uACB0 \uC774\uC288", "\uD611\uC5C5 \uD655\uC778", priorityKind, ...sourceKinds, "\uC8FC\uAC04 \uC694\uC57D"];
var statuses = ["\uBBF8\uD655\uC815", "\uD655\uC815", "\uC9C4\uD589 \uC911", "\uC644\uB8CC", "\uC9C0\uC5F0", "\uBCF4\uB958"];
var priorities = ["\uBBF8\uC9C0\uC815", "\uAE34\uAE09", "\uB192\uC74C", "\uBCF4\uD1B5", "\uB0AE\uC74C"];
var categories = ["\uAC1C\uBC1C", "\uD68C\uC758 \uC900\uBE44", "\uBB38\uC11C\uD654", "\uAC80\uC218", "\uC5D0\uC14B\xB7\uC790\uB8CC \uC815\uB9AC", "\uAE30\uD0C0 \uC6B4\uC601", "\uC77C\uC815\xB7\uC9C4\uD589 \uAD00\uB9AC", "\uC608\uC0B0\xB7\uAD6C\uB9E4", "Git\xB7\uBE0C\uB79C\uCE58", "QA\xB7\uD611\uC5C5 \uD655\uC778", "\uAE30\uC220 \uAC80\uC218"];
var defaultParts = ["\uAE30\uD68D", "\uB808\uBCA8", "\uD504\uB85C\uADF8\uB798\uBC0D", "\uC0AC\uC6B4\uB4DC", "UI", "\uC560\uB2C8", "\uC544\uD2B8", "\uC6B4\uC601"].map((name, i2) => ({ id: `p${i2}`, name, version: 0 }));
var labels = { title: "\uC81C\uBAA9", kind: "\uAE30\uB85D \uC720\uD615", status: "\uC0C1\uD0DC", priority: "\uC6B0\uC120\uC21C\uC704", part: "\uD30C\uD2B8", person: "\uB2F4\uB2F9", category: "\uC5C5\uBB34 \uBD84\uB958", due: "\uAE30\uD55C", date: "\uAE30\uB85D\uC77C", note: "\uB0B4\uC6A9", evidence: "\uADFC\uAC70 \uBA54\uBAA8", link: "\uADFC\uAC70 \uB9C1\uD06C", source: "\uC5F0\uACB0 \uAE30\uB85D", week: "\uAE30\uC900 \uC8FC", name: "\uC774\uB984", role: "\uC5ED\uD560" };
var shift = (date, days) => new Date(Date.parse(`${date}T12:00:00Z`) + days * 864e5).toISOString().slice(0, 10);
var monday = (date) => shift(date, -(((/* @__PURE__ */ new Date(`${date}T12:00:00Z`)).getUTCDay() + 6) % 7));
var isDate = (value) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) && shift(value, 0) === value;
var needsEvidence = (item) => ["\uD655\uC815", "\uC644\uB8CC"].includes(item.status) && !sourceKinds.includes(item.kind);
var seoulCalendar = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" });
var seoulDate = (value = /* @__PURE__ */ new Date()) => seoulCalendar.format(new Date(value));

// node_modules/@supabase/supabase-js/dist/tracingRegistry.mjs
var EXTRACTOR_KEY = /* @__PURE__ */ Symbol.for("@supabase/supabase-js.traceContextExtractor");
function getTraceContextExtractor() {
  return globalThis[EXTRACTOR_KEY];
}

// node_modules/tslib/tslib.es6.mjs
function __rest(s, e) {
  var t = {};
  for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
    t[p] = s[p];
  if (s != null && typeof Object.getOwnPropertySymbols === "function")
    for (var i2 = 0, p = Object.getOwnPropertySymbols(s); i2 < p.length; i2++) {
      if (e.indexOf(p[i2]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i2]))
        t[p[i2]] = s[p[i2]];
    }
  return t;
}
function __awaiter(thisArg, _arguments, P, generator) {
  function adopt(value) {
    return value instanceof P ? value : new P(function(resolve) {
      resolve(value);
    });
  }
  return new (P || (P = Promise))(function(resolve, reject) {
    function fulfilled(value) {
      try {
        step(generator.next(value));
      } catch (e) {
        reject(e);
      }
    }
    function rejected(value) {
      try {
        step(generator["throw"](value));
      } catch (e) {
        reject(e);
      }
    }
    function step(result) {
      result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected);
    }
    step((generator = generator.apply(thisArg, _arguments || [])).next());
  });
}

// node_modules/@supabase/functions-js/dist/module/helper.js
var resolveFetch = (customFetch) => {
  if (customFetch) {
    return (...args) => customFetch(...args);
  }
  return (...args) => fetch(...args);
};

// node_modules/@supabase/functions-js/dist/module/types.js
var FunctionsError = class extends Error {
  constructor(message, name = "FunctionsError", context) {
    super(message);
    this.name = name;
    this.context = context;
  }
  toJSON() {
    return {
      name: this.name,
      message: this.message,
      context: this.context
    };
  }
};
var FunctionsFetchError = class extends FunctionsError {
  constructor(context) {
    super("Failed to send a request to the Edge Function", "FunctionsFetchError", context);
  }
};
var FunctionsRelayError = class extends FunctionsError {
  constructor(context) {
    super("Relay Error invoking the Edge Function", "FunctionsRelayError", context);
  }
};
var FunctionsHttpError = class extends FunctionsError {
  constructor(context) {
    super("Edge Function returned a non-2xx status code", "FunctionsHttpError", context);
  }
};
var FunctionRegion;
(function(FunctionRegion2) {
  FunctionRegion2["Any"] = "any";
  FunctionRegion2["ApNortheast1"] = "ap-northeast-1";
  FunctionRegion2["ApNortheast2"] = "ap-northeast-2";
  FunctionRegion2["ApSouth1"] = "ap-south-1";
  FunctionRegion2["ApSoutheast1"] = "ap-southeast-1";
  FunctionRegion2["ApSoutheast2"] = "ap-southeast-2";
  FunctionRegion2["CaCentral1"] = "ca-central-1";
  FunctionRegion2["EuCentral1"] = "eu-central-1";
  FunctionRegion2["EuWest1"] = "eu-west-1";
  FunctionRegion2["EuWest2"] = "eu-west-2";
  FunctionRegion2["EuWest3"] = "eu-west-3";
  FunctionRegion2["SaEast1"] = "sa-east-1";
  FunctionRegion2["UsEast1"] = "us-east-1";
  FunctionRegion2["UsWest1"] = "us-west-1";
  FunctionRegion2["UsWest2"] = "us-west-2";
})(FunctionRegion || (FunctionRegion = {}));

// node_modules/@supabase/functions-js/dist/module/FunctionsClient.js
var FunctionsClient = class {
  /**
   * Creates a new Functions client bound to an Edge Functions URL.
   *
   * @example Using supabase-js (recommended)
   * ```ts
   * import { createClient } from '@supabase/supabase-js'
   *
   * const supabase = createClient('https://xyzcompany.supabase.co', 'your-publishable-key')
   * const { data, error } = await supabase.functions.invoke('hello-world')
   * ```
   *
   * @category Edge Functions
   *
   * @example Standalone import for bundle-sensitive environments
   * ```ts
   * import { FunctionsClient, FunctionRegion } from '@supabase/functions-js'
   *
   * const functions = new FunctionsClient('https://xyzcompany.supabase.co/functions/v1', {
   *   headers: { apikey: 'your-publishable-key' },
   *   region: FunctionRegion.UsEast1,
   * })
   * ```
   */
  constructor(url, { headers = {}, customFetch, region = FunctionRegion.Any } = {}) {
    this.url = url;
    this.headers = headers;
    this.region = region;
    this.fetch = resolveFetch(customFetch);
  }
  /**
   * Updates the authorization header
   * @param token - the new jwt token sent in the authorisation header
   *
   * @category Edge Functions
   *
   * @example Setting the authorization header
   * ```ts
   * functions.setAuth(session.access_token)
   * ```
   */
  setAuth(token) {
    this.headers.Authorization = `Bearer ${token}`;
  }
  /**
   * Invokes a function
   * @param functionName - The name of the Function to invoke.
   * @param options - Options for invoking the Function.
   * @example
   * ```ts
   * const { data, error } = await functions.invoke('hello-world', {
   *   body: { name: 'Ada' },
   * })
   * ```
   *
   * @category Edge Functions
   *
   * @remarks
   * - The API key is sent in the `apikey` header. The `Authorization` header is reserved
   *   for the signed-in user's JWT (or a custom auth token) — when there is no session, a
   *   new-format API key (`sb_publishable_…` / `sb_secret_…`) is not sent as a Bearer token.
   * - Invoke params generally match the [Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API) spec.
   * - When you pass in a body to your function, we automatically attach the Content-Type header for `Blob`, `ArrayBuffer`, `File`, `FormData` and `String`. If it doesn't match any of these types we assume the payload is `json`, serialize it and attach the `Content-Type` header as `application/json`. You can override this behavior by passing in a `Content-Type` header of your own.
   * - Responses are automatically parsed as `json`, `blob` and `form-data` depending on the `Content-Type` header sent by your function. Responses are parsed as `text` by default.
   *
   * @example Basic invocation
   * ```js
   * const { data, error } = await supabase.functions.invoke('hello', {
   *   body: { foo: 'bar' }
   * })
   * ```
   *
   * @exampleDescription Error handling
   * A `FunctionsHttpError` error is returned if your function throws an error, `FunctionsRelayError` if the Supabase Relay has an error processing your function and `FunctionsFetchError` if there is a network error in calling your function. Log the full error object so fields like `name`, `context`, and any structured body aren't hidden.
   *
   * @example Error handling
   * ```js
   * import { FunctionsHttpError, FunctionsRelayError, FunctionsFetchError } from "@supabase/supabase-js";
   *
   * const { data, error } = await supabase.functions.invoke('hello', {
   *   headers: {
   *     "my-custom-header": 'my-custom-header-value'
   *   },
   *   body: { foo: 'bar' }
   * })
   *
   * if (error instanceof FunctionsHttpError) {
   *   const errorMessage = await error.context.json()
   *   console.error('Function returned an error', errorMessage)
   * } else if (error instanceof FunctionsRelayError) {
   *   console.error('Relay error:', error)
   * } else if (error instanceof FunctionsFetchError) {
   *   console.error('Fetch error:', error)
   * }
   * ```
   *
   * @exampleDescription Passing custom headers
   * You can pass custom headers to your function. Note: supabase-js automatically passes the `Authorization` header with the signed in user's JWT.
   *
   * @example Passing custom headers
   * ```js
   * const { data, error } = await supabase.functions.invoke('hello', {
   *   headers: {
   *     "my-custom-header": 'my-custom-header-value'
   *   },
   *   body: { foo: 'bar' }
   * })
   * ```
   *
   * @exampleDescription Calling with DELETE HTTP verb
   * You can also set the HTTP verb to `DELETE` when calling your Edge Function.
   *
   * @example Calling with DELETE HTTP verb
   * ```js
   * const { data, error } = await supabase.functions.invoke('hello', {
   *   headers: {
   *     "my-custom-header": 'my-custom-header-value'
   *   },
   *   body: { foo: 'bar' },
   *   method: 'DELETE'
   * })
   * ```
   *
   * @exampleDescription Invoking a Function in the UsEast1 region
   * Here are the available regions:
   * - `FunctionRegion.Any`
   * - `FunctionRegion.ApNortheast1`
   * - `FunctionRegion.ApNortheast2`
   * - `FunctionRegion.ApSouth1`
   * - `FunctionRegion.ApSoutheast1`
   * - `FunctionRegion.ApSoutheast2`
   * - `FunctionRegion.CaCentral1`
   * - `FunctionRegion.EuCentral1`
   * - `FunctionRegion.EuWest1`
   * - `FunctionRegion.EuWest2`
   * - `FunctionRegion.EuWest3`
   * - `FunctionRegion.SaEast1`
   * - `FunctionRegion.UsEast1`
   * - `FunctionRegion.UsWest1`
   * - `FunctionRegion.UsWest2`
   *
   * @example Invoking a Function in the UsEast1 region
   * ```js
   * import { createClient, FunctionRegion } from '@supabase/supabase-js'
   *
   * const { data, error } = await supabase.functions.invoke('hello', {
   *   body: { foo: 'bar' },
   *   region: FunctionRegion.UsEast1
   * })
   * ```
   *
   * @exampleDescription Calling with GET HTTP verb
   * You can also set the HTTP verb to `GET` when calling your Edge Function.
   *
   * @example Calling with GET HTTP verb
   * ```js
   * const { data, error } = await supabase.functions.invoke('hello', {
   *   headers: {
   *     "my-custom-header": 'my-custom-header-value'
   *   },
   *   method: 'GET'
   * })
   * ```
   *
   * @example Standalone client invoke
   * ```ts
   * const { data, error } = await functions.invoke('hello-world', {
   *   body: { name: 'Ada' },
   * })
   * ```
   */
  invoke(functionName_1) {
    return __awaiter(this, arguments, void 0, function* (functionName, options2 = {}) {
      var _a2, _b2;
      let timeoutId;
      let timeoutController;
      let onAbort;
      try {
        const { headers, method, body: functionArgs, signal, timeout } = options2;
        let _headers = {};
        let { region } = options2;
        if (!region) {
          region = this.region;
        }
        const url = new URL(`${this.url}/${functionName}`);
        if (region && region !== "any") {
          _headers["x-region"] = region;
          url.searchParams.set("forceFunctionRegion", region);
        }
        let body;
        const hasContentTypeHeader = !!headers && Object.keys(headers).some((key) => key.toLowerCase() === "content-type");
        if (functionArgs && !hasContentTypeHeader) {
          if (typeof Blob !== "undefined" && functionArgs instanceof Blob || functionArgs instanceof ArrayBuffer) {
            _headers["Content-Type"] = functionArgs.type || "application/octet-stream";
            body = functionArgs;
          } else if (typeof functionArgs === "string") {
            _headers["Content-Type"] = "text/plain";
            body = functionArgs;
          } else if (typeof FormData !== "undefined" && functionArgs instanceof FormData) {
            body = functionArgs;
          } else {
            _headers["Content-Type"] = "application/json";
            body = JSON.stringify(functionArgs);
          }
        } else {
          if (functionArgs && typeof functionArgs !== "string" && !(typeof Blob !== "undefined" && functionArgs instanceof Blob) && !(functionArgs instanceof ArrayBuffer) && !(typeof FormData !== "undefined" && functionArgs instanceof FormData)) {
            body = JSON.stringify(functionArgs);
          } else {
            body = functionArgs;
          }
        }
        let effectiveSignal = signal;
        if (timeout) {
          timeoutController = new AbortController();
          timeoutId = setTimeout(() => timeoutController.abort(), timeout);
          if (signal) {
            effectiveSignal = timeoutController.signal;
            onAbort = () => timeoutController.abort();
            signal.addEventListener("abort", onAbort);
          } else {
            effectiveSignal = timeoutController.signal;
          }
        }
        const response = yield this.fetch(url.toString(), {
          method: method || "POST",
          // headers priority is (high to low):
          // 1. invoke-level headers
          // 2. client-level headers
          // 3. default Content-Type header
          headers: Object.assign(Object.assign(Object.assign({}, _headers), this.headers), headers),
          body,
          signal: effectiveSignal
        }).catch((fetchError) => {
          throw new FunctionsFetchError(fetchError);
        });
        const isRelayError = response.headers.get("x-relay-error");
        if (isRelayError && isRelayError === "true") {
          throw new FunctionsRelayError(response);
        }
        if (!response.ok) {
          throw new FunctionsHttpError(response);
        }
        let responseType = ((_a2 = response.headers.get("Content-Type")) !== null && _a2 !== void 0 ? _a2 : "text/plain").split(";")[0].trim().toLowerCase();
        let data;
        if (responseType === "application/json") {
          data = yield response.json();
        } else if (responseType === "application/octet-stream" || responseType === "application/pdf") {
          data = yield response.blob();
        } else if (responseType === "text/event-stream") {
          data = response;
        } else if (responseType === "multipart/form-data") {
          data = yield response.formData();
        } else {
          data = yield response.text();
        }
        return { data, error: null, response };
      } catch (error) {
        return {
          data: null,
          error,
          response: error instanceof FunctionsHttpError || error instanceof FunctionsRelayError ? error.context : void 0
        };
      } finally {
        if (timeoutId) {
          clearTimeout(timeoutId);
        }
        if (onAbort) {
          (_b2 = options2.signal) === null || _b2 === void 0 ? void 0 : _b2.removeEventListener("abort", onAbort);
        }
      }
    });
  }
};

// node_modules/@supabase/postgrest-js/dist/index.mjs
var PostgrestError = class extends Error {
  /**
  * @example
  * ```ts
  * import PostgrestError from '@supabase/postgrest-js'
  *
  * throw new PostgrestError({
  *   message: 'Row level security prevented the request',
  *   details: 'RLS denied the insert',
  *   hint: 'Check your policies',
  *   code: 'PGRST301',
  * })
  * ```
  */
  constructor(context) {
    super(context.message);
    this.name = "PostgrestError";
    this.details = context.details;
    this.hint = context.hint;
    this.code = context.code;
  }
  toJSON() {
    return {
      name: this.name,
      message: this.message,
      details: this.details,
      hint: this.hint,
      code: this.code
    };
  }
};
var DEFAULT_MAX_RETRIES = 3;
var getRetryDelay = (attemptIndex) => Math.min(1e3 * 2 ** attemptIndex, 3e4);
var RETRYABLE_STATUS_CODES = [520, 503];
var RETRYABLE_METHODS = [
  "GET",
  "HEAD",
  "OPTIONS"
];
function _typeof(o) {
  "@babel/helpers - typeof";
  return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(o$1) {
    return typeof o$1;
  } : function(o$1) {
    return o$1 && "function" == typeof Symbol && o$1.constructor === Symbol && o$1 !== Symbol.prototype ? "symbol" : typeof o$1;
  }, _typeof(o);
}
function toPrimitive(t, r) {
  if ("object" != _typeof(t) || !t) return t;
  var e = t[Symbol.toPrimitive];
  if (void 0 !== e) {
    var i2 = e.call(t, r || "default");
    if ("object" != _typeof(i2)) return i2;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return ("string" === r ? String : Number)(t);
}
function toPropertyKey(t) {
  var i2 = toPrimitive(t, "string");
  return "symbol" == _typeof(i2) ? i2 : i2 + "";
}
function _defineProperty(e, r, t) {
  return (r = toPropertyKey(r)) in e ? Object.defineProperty(e, r, {
    value: t,
    enumerable: true,
    configurable: true,
    writable: true
  }) : e[r] = t, e;
}
function ownKeys(e, r) {
  var t = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var o = Object.getOwnPropertySymbols(e);
    r && (o = o.filter(function(r$1) {
      return Object.getOwnPropertyDescriptor(e, r$1).enumerable;
    })), t.push.apply(t, o);
  }
  return t;
}
function _objectSpread2(e) {
  for (var r = 1; r < arguments.length; r++) {
    var t = null != arguments[r] ? arguments[r] : {};
    r % 2 ? ownKeys(Object(t), true).forEach(function(r$1) {
      _defineProperty(e, r$1, t[r$1]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function(r$1) {
      Object.defineProperty(e, r$1, Object.getOwnPropertyDescriptor(t, r$1));
    });
  }
  return e;
}
function sleep(ms, signal) {
  return new Promise((resolve) => {
    if (signal === null || signal === void 0 ? void 0 : signal.aborted) {
      resolve();
      return;
    }
    const id = setTimeout(() => {
      signal === null || signal === void 0 || signal.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    function onAbort() {
      clearTimeout(id);
      resolve();
    }
    signal === null || signal === void 0 || signal.addEventListener("abort", onAbort);
  });
}
function shouldRetry(method, status, attemptCount, retryEnabled) {
  if (!retryEnabled || attemptCount >= DEFAULT_MAX_RETRIES) return false;
  if (!RETRYABLE_METHODS.includes(method)) return false;
  if (!RETRYABLE_STATUS_CODES.includes(status)) return false;
  return true;
}
async function fetchWithRetry(fetchImpl, url, request, retryEnabled) {
  let attemptCount = 0;
  while (true) {
    const headers = _objectSpread2({}, request.headers);
    if (attemptCount > 0) headers["X-Retry-Count"] = String(attemptCount);
    let res;
    try {
      res = await fetchImpl(url, {
        method: request.method,
        headers,
        body: request.body,
        signal: request.signal
      });
    } catch (fetchError) {
      var _request$signal;
      if ((fetchError === null || fetchError === void 0 ? void 0 : fetchError.name) === "AbortError" || (fetchError === null || fetchError === void 0 ? void 0 : fetchError.code) === "ABORT_ERR" || (fetchError === null || fetchError === void 0 ? void 0 : fetchError.name) === "TimeoutError" && ((_request$signal = request.signal) === null || _request$signal === void 0 ? void 0 : _request$signal.aborted)) throw fetchError;
      if (!RETRYABLE_METHODS.includes(request.method)) throw fetchError;
      if (retryEnabled && attemptCount < DEFAULT_MAX_RETRIES) {
        const delay = getRetryDelay(attemptCount);
        attemptCount++;
        await sleep(delay, request.signal);
        continue;
      }
      throw fetchError;
    }
    if (shouldRetry(request.method, res.status, attemptCount, retryEnabled)) {
      var _res$headers$get, _res$headers;
      const retryAfterHeader = (_res$headers$get = (_res$headers = res.headers) === null || _res$headers === void 0 ? void 0 : _res$headers.get("Retry-After")) !== null && _res$headers$get !== void 0 ? _res$headers$get : null;
      const delay = retryAfterHeader !== null ? Math.max(0, parseInt(retryAfterHeader, 10) || 0) * 1e3 : getRetryDelay(attemptCount);
      await res.text();
      attemptCount++;
      await sleep(delay, request.signal);
      continue;
    }
    return res;
  }
}
var PostgrestBuilder = class {
  /**
  * Creates a builder configured for a specific PostgREST request.
  *
  * @example Using supabase-js (recommended)
  * ```ts
  * import { createClient } from '@supabase/supabase-js'
  *
  * const supabase = createClient('https://xyzcompany.supabase.co', 'your-publishable-key')
  * const { data, error } = await supabase.from('users').select('*')
  * ```
  *
  * @category Database
  *
  * @example Standalone import for bundle-sensitive environments
  * ```ts
  * import { PostgrestQueryBuilder } from '@supabase/postgrest-js'
  *
  * const builder = new PostgrestQueryBuilder(
  *   new URL('https://xyzcompany.supabase.co/rest/v1/users'),
  *   { headers: new Headers({ apikey: 'your-publishable-key' }) }
  * )
  * ```
  */
  constructor(builder) {
    var _builder$shouldThrowO, _builder$isMaybeSingl, _builder$shouldStripN, _builder$urlLengthLim, _builder$retry;
    this.shouldThrowOnError = false;
    this.retryEnabled = true;
    this.method = builder.method;
    this.url = builder.url;
    this.headers = new Headers(builder.headers);
    this.schema = builder.schema;
    this.body = builder.body;
    this.shouldThrowOnError = (_builder$shouldThrowO = builder.shouldThrowOnError) !== null && _builder$shouldThrowO !== void 0 ? _builder$shouldThrowO : false;
    this.signal = builder.signal;
    this.isMaybeSingle = (_builder$isMaybeSingl = builder.isMaybeSingle) !== null && _builder$isMaybeSingl !== void 0 ? _builder$isMaybeSingl : false;
    this.shouldStripNulls = (_builder$shouldStripN = builder.shouldStripNulls) !== null && _builder$shouldStripN !== void 0 ? _builder$shouldStripN : false;
    this.urlLengthLimit = (_builder$urlLengthLim = builder.urlLengthLimit) !== null && _builder$urlLengthLim !== void 0 ? _builder$urlLengthLim : 8e3;
    this.retryEnabled = (_builder$retry = builder.retry) !== null && _builder$retry !== void 0 ? _builder$retry : true;
    if (builder.fetch) this.fetch = builder.fetch;
    else this.fetch = fetch;
  }
  /**
  * If there's an error with the query, throwOnError will reject the promise by
  * throwing the error instead of returning it as part of a successful response.
  *
  * {@link https://github.com/supabase/supabase-js/issues/92}
  *
  * @category Database
  * @subcategory Using modifiers
  */
  throwOnError() {
    this.shouldThrowOnError = true;
    return this;
  }
  /**
  * Strip null values from the response data. Properties with `null` values
  * will be omitted from the returned JSON objects.
  *
  * Requires PostgREST 11.2.0+.
  *
  * {@link https://docs.postgrest.org/en/stable/references/api/resource_representation.html#stripped-nulls}
  *
  * @category Database
  * @subcategory Using modifiers
  *
  * @example With `select()`
  * ```ts
  * const { data, error } = await supabase
  *   .from('characters')
  *   .select()
  *   .stripNulls()
  * ```
  *
  * @exampleSql With `select()`
  * ```sql
  * create table
  *   characters (id int8 primary key, name text, bio text);
  *
  * insert into
  *   characters (id, name, bio)
  * values
  *   (1, 'Luke', null),
  *   (2, 'Leia', 'Princess of Alderaan');
  * ```
  *
  * @exampleResponse With `select()`
  * ```json
  * {
  *   "data": [
  *     {
  *       "id": 1,
  *       "name": "Luke"
  *     },
  *     {
  *       "id": 2,
  *       "name": "Leia",
  *       "bio": "Princess of Alderaan"
  *     }
  *   ],
  *   "status": 200,
  *   "statusText": "OK"
  * }
  * ```
  */
  stripNulls() {
    if (this.headers.get("Accept") === "text/csv") throw new Error("stripNulls() cannot be used with csv()");
    this.shouldStripNulls = true;
    return this;
  }
  /**
  * Set an HTTP header on this single PostgREST request, overriding any header
  * with the same name set on the client.
  *
  * This is an advanced escape hatch for one-off needs (passing a custom
  * `Authorization` for a single query, attaching a tracing header, etc.).
  * Most callers do not need it: configure client-wide headers via the
  * `headers` option when constructing the client, and authentication via
  * Supabase Auth.
  *
  * @param name - HTTP header name
  * @param value - HTTP header value
  *
  * @category Database
  * @subcategory Using modifiers
  */
  setHeader(name, value) {
    this.headers = new Headers(this.headers);
    this.headers.set(name, value);
    return this;
  }
  /**
  * @category Database
  * @subcategory Using modifiers
  *
  * Configure retry behavior for this request.
  *
  * By default, retries are enabled for idempotent requests (GET, HEAD, OPTIONS)
  * that fail with network errors or specific HTTP status codes (503, 520).
  * Retries use exponential backoff (1s, 2s, 4s) with a maximum of 3 attempts.
  *
  * @param enabled - Whether to enable retries for this request
  *
  * @example
  * ```ts
  * // Disable retries for a specific query
  * const { data, error } = await supabase
  *   .from('users')
  *   .select()
  *   .retry(false)
  * ```
  */
  retry(enabled) {
    this.retryEnabled = enabled;
    return this;
  }
  then(onfulfilled, onrejected) {
    var _this = this;
    if (this.schema === void 0) {
    } else if (["GET", "HEAD"].includes(this.method)) this.headers.set("Accept-Profile", this.schema);
    else this.headers.set("Content-Profile", this.schema);
    if (this.method !== "GET" && this.method !== "HEAD") this.headers.set("Content-Type", "application/json");
    if (this.shouldStripNulls) {
      const currentAccept = this.headers.get("Accept");
      if (currentAccept === "application/vnd.pgrst.object+json") this.headers.set("Accept", "application/vnd.pgrst.object+json;nulls=stripped");
      else if (!currentAccept || currentAccept === "application/json") this.headers.set("Accept", "application/vnd.pgrst.array+json;nulls=stripped");
    }
    const _fetch = this.fetch;
    const executeWithRetry = async () => {
      const headers = {};
      _this.headers.forEach((value, key) => {
        headers[key] = value;
      });
      const res$1 = await fetchWithRetry(_fetch, _this.url.toString(), {
        method: _this.method,
        headers,
        body: JSON.stringify(_this.body, (_, value) => typeof value === "bigint" ? value.toString() : value),
        signal: _this.signal
      }, _this.retryEnabled);
      return await _this.processResponse(res$1);
    };
    let res = executeWithRetry();
    if (!this.shouldThrowOnError) res = res.catch((fetchError) => {
      var _fetchError$name2;
      let errorDetails = "";
      let hint = "";
      let code = "";
      const cause = fetchError === null || fetchError === void 0 ? void 0 : fetchError.cause;
      if (cause) {
        var _cause$message, _cause$code, _fetchError$name, _cause$name;
        const causeMessage = (_cause$message = cause === null || cause === void 0 ? void 0 : cause.message) !== null && _cause$message !== void 0 ? _cause$message : "";
        const causeCode = (_cause$code = cause === null || cause === void 0 ? void 0 : cause.code) !== null && _cause$code !== void 0 ? _cause$code : "";
        errorDetails = `${(_fetchError$name = fetchError === null || fetchError === void 0 ? void 0 : fetchError.name) !== null && _fetchError$name !== void 0 ? _fetchError$name : "FetchError"}: ${fetchError === null || fetchError === void 0 ? void 0 : fetchError.message}`;
        errorDetails += `

Caused by: ${(_cause$name = cause === null || cause === void 0 ? void 0 : cause.name) !== null && _cause$name !== void 0 ? _cause$name : "Error"}: ${causeMessage}`;
        if (causeCode) errorDetails += ` (${causeCode})`;
        if (cause === null || cause === void 0 ? void 0 : cause.stack) errorDetails += `
${cause.stack}`;
      } else {
        var _fetchError$stack;
        errorDetails = (_fetchError$stack = fetchError === null || fetchError === void 0 ? void 0 : fetchError.stack) !== null && _fetchError$stack !== void 0 ? _fetchError$stack : "";
      }
      const urlLength = this.url.toString().length;
      if ((fetchError === null || fetchError === void 0 ? void 0 : fetchError.name) === "AbortError" || (fetchError === null || fetchError === void 0 ? void 0 : fetchError.code) === "ABORT_ERR") {
        code = "";
        hint = "Request was aborted (timeout or manual cancellation)";
        if (urlLength > this.urlLengthLimit) hint += `. Note: Your request URL is ${urlLength} characters, which may exceed server limits. If selecting many fields, consider using views. If filtering with large arrays (e.g., .in('id', [many IDs])), consider using an RPC function to pass values server-side.`;
      } else if ((cause === null || cause === void 0 ? void 0 : cause.name) === "HeadersOverflowError" || (cause === null || cause === void 0 ? void 0 : cause.code) === "UND_ERR_HEADERS_OVERFLOW") {
        code = "";
        hint = "HTTP headers exceeded server limits (typically 16KB)";
        if (urlLength > this.urlLengthLimit) hint += `. Your request URL is ${urlLength} characters. If selecting many fields, consider using views. If filtering with large arrays (e.g., .in('id', [200+ IDs])), consider using an RPC function instead.`;
      }
      return {
        success: false,
        error: {
          message: `${(_fetchError$name2 = fetchError === null || fetchError === void 0 ? void 0 : fetchError.name) !== null && _fetchError$name2 !== void 0 ? _fetchError$name2 : "FetchError"}: ${fetchError === null || fetchError === void 0 ? void 0 : fetchError.message}`,
          details: errorDetails,
          hint,
          code
        },
        data: null,
        count: null,
        status: 0,
        statusText: ""
      };
    });
    return res.then(onfulfilled, onrejected);
  }
  /**
  * Process a fetch response and return the standardized postgrest response.
  */
  async processResponse(res) {
    var _this2 = this;
    let error = null;
    let data = null;
    let count = null;
    let status = res.status;
    let statusText = res.statusText;
    if (res.ok) {
      var _this$headers$get2, _res$headers$get;
      if (_this2.method !== "HEAD") {
        var _this$headers$get;
        const body = await res.text();
        if (body === "") {
        } else if (_this2.headers.get("Accept") === "text/csv") data = body;
        else if (_this2.headers.get("Accept") && ((_this$headers$get = _this2.headers.get("Accept")) === null || _this$headers$get === void 0 ? void 0 : _this$headers$get.includes("application/vnd.pgrst.plan+text"))) data = body;
        else try {
          data = JSON.parse(body);
        } catch (_unused) {
          error = { message: body };
          data = null;
          if (_this2.shouldThrowOnError) throw new PostgrestError({
            message: body,
            details: "",
            hint: "",
            code: ""
          });
        }
      }
      const countHeader = (_this$headers$get2 = _this2.headers.get("Prefer")) === null || _this$headers$get2 === void 0 ? void 0 : _this$headers$get2.match(/count=(exact|planned|estimated)/);
      const contentRange = (_res$headers$get = res.headers.get("content-range")) === null || _res$headers$get === void 0 ? void 0 : _res$headers$get.split("/");
      if (countHeader && contentRange && contentRange.length > 1) count = parseInt(contentRange[1]);
      if (_this2.isMaybeSingle && Array.isArray(data)) if (data.length > 1) {
        error = {
          code: "PGRST116",
          details: `Results contain ${data.length} rows, application/vnd.pgrst.object+json requires 1 row`,
          hint: null,
          message: "JSON object requested, multiple (or no) rows returned"
        };
        data = null;
        count = null;
        status = 406;
        statusText = "Not Acceptable";
        if (_this2.shouldThrowOnError) {
          var _error$hint;
          throw new PostgrestError(_objectSpread2(_objectSpread2({}, error), {}, { hint: (_error$hint = error.hint) !== null && _error$hint !== void 0 ? _error$hint : "" }));
        }
      } else if (data.length === 1) data = data[0];
      else data = null;
    } else {
      const body = await res.text();
      try {
        error = JSON.parse(body);
        if (Array.isArray(error) && res.status === 404) {
          data = [];
          error = null;
          status = 200;
          statusText = "OK";
        }
      } catch (_unused2) {
        if (res.status === 404 && body === "") {
          status = 204;
          statusText = "No Content";
        } else error = { message: body };
      }
      if (error && _this2.shouldThrowOnError) throw new PostgrestError(error);
    }
    return {
      success: error === null,
      error,
      data,
      count,
      status,
      statusText
    };
  }
  /**
  * Override the type of the returned `data`.
  *
  * @typeParam NewResult - The new result type to override with
  * @deprecated Use overrideTypes<yourType, { merge: false }>() method at the end of your call chain instead
  *
  * @category Database
  * @subcategory Using modifiers
  */
  returns() {
    return this;
  }
  /**
  * Override the type of the returned `data` field in the response.
  *
  * @typeParam NewResult - The new type to cast the response data to
  * @typeParam Options - Optional type configuration (defaults to { merge: true })
  * @typeParam Options.merge - When true, merges the new type with existing return type. When false, replaces the existing types entirely (defaults to true)
  * @example
  * ```typescript
  * // Merge with existing types (default behavior)
  * const query = supabase
  *   .from('users')
  *   .select()
  *   .overrideTypes<{ custom_field: string }>()
  *
  * // Replace existing types completely
  * const replaceQuery = supabase
  *   .from('users')
  *   .select()
  *   .overrideTypes<{ id: number; name: string }, { merge: false }>()
  * ```
  * @returns A PostgrestBuilder instance with the new type
  *
  * @category Database
  * @subcategory Using modifiers
  *
  * @example Complete Override type of successful response
  * ```ts
  * const { data } = await supabase
  *   .from('countries')
  *   .select()
  *   .overrideTypes<Array<MyType>, { merge: false }>()
  * ```
  *
  * @exampleResponse Complete Override type of successful response
  * ```ts
  * let x: typeof data // MyType[]
  * ```
  *
  * @example Complete Override type of object response
  * ```ts
  * const { data } = await supabase
  *   .from('countries')
  *   .select()
  *   .maybeSingle()
  *   .overrideTypes<MyType, { merge: false }>()
  * ```
  *
  * @exampleResponse Complete Override type of object response
  * ```ts
  * let x: typeof data // MyType | null
  * ```
  *
  * @example Partial Override type of successful response
  * ```ts
  * const { data } = await supabase
  *   .from('countries')
  *   .select()
  *   .overrideTypes<Array<{ status: "A" | "B" }>>()
  * ```
  *
  * @exampleResponse Partial Override type of successful response
  * ```ts
  * let x: typeof data // Array<CountryRowProperties & { status: "A" | "B" }>
  * ```
  *
  * @example Partial Override type of object response
  * ```ts
  * const { data } = await supabase
  *   .from('countries')
  *   .select()
  *   .maybeSingle()
  *   .overrideTypes<{ status: "A" | "B" }>()
  * ```
  *
  * @exampleResponse Partial Override type of object response
  * ```ts
  * let x: typeof data // CountryRowProperties & { status: "A" | "B" } | null
  * ```
  *
  * @example Merge vs replace existing types
  * ```typescript
  * // Merge with existing types (default behavior)
  * const query = supabase
  *   .from('users')
  *   .select()
  *   .overrideTypes<{ custom_field: string }>()
  *
  * // Replace existing types completely
  * const replaceQuery = supabase
  *   .from('users')
  *   .select()
  *   .overrideTypes<{ id: number; name: string }, { merge: false }>()
  * ```
  */
  overrideTypes() {
    return this;
  }
};
var PostgrestTransformBuilder = class extends PostgrestBuilder {
  throwOnError() {
    return super.throwOnError();
  }
  /**
  * Perform a SELECT on the query result.
  *
  * By default, `.insert()`, `.update()`, `.upsert()`, and `.delete()` do not
  * return modified rows. By calling this method, modified rows are returned in
  * `data`.
  *
  * @param columns - The columns to retrieve, separated by commas
  *
  * @category Database
  * @subcategory Using modifiers
  *
  * @example With `upsert()`
  * ```ts
  * const { data, error } = await supabase
  *   .from('characters')
  *   .upsert({ id: 1, name: 'Han Solo' })
  *   .select()
  * ```
  *
  * @exampleSql With `upsert()`
  * ```sql
  * create table
  *   characters (id int8 primary key, name text);
  *
  * insert into
  *   characters (id, name)
  * values
  *   (1, 'Han');
  * ```
  *
  * @exampleResponse With `upsert()`
  * ```json
  * {
  *   "data": [
  *     {
  *       "id": 1,
  *       "name": "Han Solo"
  *     }
  *   ],
  *   "status": 201,
  *   "statusText": ""
  * }
  * ```
  */
  select(columns) {
    let quoted = false;
    const cleanedColumns = (columns !== null && columns !== void 0 ? columns : "*").split("").map((c) => {
      if (/\s/.test(c) && !quoted) return "";
      if (c === '"') quoted = !quoted;
      return c;
    }).join("");
    this.url.searchParams.set("select", cleanedColumns);
    this.headers.append("Prefer", "return=representation");
    return this;
  }
  /**
  * Order the query result by `column`.
  *
  * You can call this method multiple times to order by multiple columns.
  *
  * You can order referenced tables, but it only affects the ordering of the
  * parent table if you use `!inner` in the query.
  *
  * @param column - The column to order by
  * @param options - Named parameters
  * @param options.ascending - If `true`, the result will be in ascending order
  * @param options.nullsFirst - If `true`, `null`s appear first. If `false`,
  * `null`s appear last.
  * @param options.referencedTable - Set this to order a referenced table by
  * its columns
  * @param options.foreignTable - Deprecated, use `options.referencedTable`
  * instead
  *
  * @category Database
  * @subcategory Using modifiers
  *
  * @example With `select()`
  * ```ts
  * const { data, error } = await supabase
  *   .from('characters')
  *   .select('id, name')
  *   .order('id', { ascending: false })
  * ```
  *
  * @exampleSql With `select()`
  * ```sql
  * create table
  *   characters (id int8 primary key, name text);
  *
  * insert into
  *   characters (id, name)
  * values
  *   (1, 'Luke'),
  *   (2, 'Leia'),
  *   (3, 'Han');
  * ```
  *
  * @exampleResponse With `select()`
  * ```json
  * {
  *   "data": [
  *     {
  *       "id": 3,
  *       "name": "Han"
  *     },
  *     {
  *       "id": 2,
  *       "name": "Leia"
  *     },
  *     {
  *       "id": 1,
  *       "name": "Luke"
  *     }
  *   ],
  *   "status": 200,
  *   "statusText": "OK"
  * }
  * ```
  *
  * @exampleDescription On a referenced table
  * Ordering with `referencedTable` doesn't affect the ordering of the
  * parent table.
  *
  * @example On a referenced table
  * ```ts
  *   const { data, error } = await supabase
  *     .from('orchestral_sections')
  *     .select(`
  *       name,
  *       instruments (
  *         name
  *       )
  *     `)
  *     .order('name', { referencedTable: 'instruments', ascending: false })
  *
  * ```
  *
  * @exampleSql On a referenced table
  * ```sql
  * create table
  *   orchestral_sections (id int8 primary key, name text);
  * create table
  *   instruments (
  *     id int8 primary key,
  *     section_id int8 not null references orchestral_sections,
  *     name text
  *   );
  *
  * insert into
  *   orchestral_sections (id, name)
  * values
  *   (1, 'strings'),
  *   (2, 'woodwinds');
  * insert into
  *   instruments (id, section_id, name)
  * values
  *   (1, 1, 'harp'),
  *   (2, 1, 'violin');
  * ```
  *
  * @exampleResponse On a referenced table
  * ```json
  * {
  *   "data": [
  *     {
  *       "name": "strings",
  *       "instruments": [
  *         {
  *           "name": "violin"
  *         },
  *         {
  *           "name": "harp"
  *         }
  *       ]
  *     },
  *     {
  *       "name": "woodwinds",
  *       "instruments": []
  *     }
  *   ],
  *   "status": 200,
  *   "statusText": "OK"
  * }
  * ```
  *
  * @exampleDescription Order parent table by a referenced table
  * Ordering with `referenced_table(col)` affects the ordering of the
  * parent table.
  *
  * @example Order parent table by a referenced table
  * ```ts
  *   const { data, error } = await supabase
  *     .from('instruments')
  *     .select(`
  *       name,
  *       section:orchestral_sections (
  *         name
  *       )
  *     `)
  *     .order('section(name)', { ascending: true })
  *
  * ```
  *
  * @exampleSql Order parent table by a referenced table
  * ```sql
  * create table
  *   orchestral_sections (id int8 primary key, name text);
  * create table
  *   instruments (
  *     id int8 primary key,
  *     section_id int8 not null references orchestral_sections,
  *     name text
  *   );
  *
  * insert into
  *   orchestral_sections (id, name)
  * values
  *   (1, 'strings'),
  *   (2, 'woodwinds');
  * insert into
  *   instruments (id, section_id, name)
  * values
  *   (1, 2, 'flute'),
  *   (2, 1, 'violin');
  * ```
  *
  * @exampleResponse Order parent table by a referenced table
  * ```json
  * {
  *   "data": [
  *     {
  *       "name": "violin",
  *       "orchestral_sections": {"name": "strings"}
  *     },
  *     {
  *       "name": "flute",
  *       "orchestral_sections": {"name": "woodwinds"}
  *     }
  *   ],
  *   "status": 200,
  *   "statusText": "OK"
  * }
  * ```
  */
  order(column, { ascending = true, nullsFirst, foreignTable, referencedTable = foreignTable } = {}) {
    const key = referencedTable ? `${referencedTable}.order` : "order";
    const existingOrder = this.url.searchParams.get(key);
    this.url.searchParams.set(key, `${existingOrder ? `${existingOrder},` : ""}${column}.${ascending ? "asc" : "desc"}${nullsFirst === void 0 ? "" : nullsFirst ? ".nullsfirst" : ".nullslast"}`);
    return this;
  }
  /**
  * Limit the query result by `rows`.
  *
  * @param rows - The maximum number of rows to return
  * @param options - Named parameters
  * @param options.referencedTable - Set this to limit rows of referenced
  * tables instead of the parent table
  * @param options.foreignTable - Deprecated, use `options.referencedTable`
  * instead
  *
  * @category Database
  * @subcategory Using modifiers
  *
  * @example With `select()`
  * ```ts
  * const { data, error } = await supabase
  *   .from('characters')
  *   .select('name')
  *   .limit(1)
  * ```
  *
  * @exampleSql With `select()`
  * ```sql
  * create table
  *   characters (id int8 primary key, name text);
  *
  * insert into
  *   characters (id, name)
  * values
  *   (1, 'Luke'),
  *   (2, 'Leia'),
  *   (3, 'Han');
  * ```
  *
  * @exampleResponse With `select()`
  * ```json
  * {
  *   "data": [
  *     {
  *       "name": "Luke"
  *     }
  *   ],
  *   "status": 200,
  *   "statusText": "OK"
  * }
  * ```
  *
  * @example On a referenced table
  * ```ts
  * const { data, error } = await supabase
  *   .from('orchestral_sections')
  *   .select(`
  *     name,
  *     instruments (
  *       name
  *     )
  *   `)
  *   .limit(1, { referencedTable: 'instruments' })
  * ```
  *
  * @exampleSql On a referenced table
  * ```sql
  * create table
  *   orchestral_sections (id int8 primary key, name text);
  * create table
  *   instruments (
  *     id int8 primary key,
  *     section_id int8 not null references orchestral_sections,
  *     name text
  *   );
  *
  * insert into
  *   orchestral_sections (id, name)
  * values
  *   (1, 'strings');
  * insert into
  *   instruments (id, section_id, name)
  * values
  *   (1, 1, 'harp'),
  *   (2, 1, 'violin');
  * ```
  *
  * @exampleResponse On a referenced table
  * ```json
  * {
  *   "data": [
  *     {
  *       "name": "strings",
  *       "instruments": [
  *         {
  *           "name": "violin"
  *         }
  *       ]
  *     }
  *   ],
  *   "status": 200,
  *   "statusText": "OK"
  * }
  * ```
  */
  limit(rows, { foreignTable, referencedTable = foreignTable } = {}) {
    const key = typeof referencedTable === "undefined" ? "limit" : `${referencedTable}.limit`;
    this.url.searchParams.set(key, `${rows}`);
    return this;
  }
  /**
  * Limit the query result by starting at an offset `from` and ending at the offset `to`.
  * Only records within this range are returned.
  * This respects the query order and if there is no order clause the range could behave unexpectedly.
  * The `from` and `to` values are 0-based and inclusive: `range(1, 3)` will include the second, third
  * and fourth rows of the query.
  *
  * @param from - The starting index from which to limit the result
  * @param to - The last index to which to limit the result
  * @param options - Named parameters
  * @param options.referencedTable - Set this to limit rows of referenced
  * tables instead of the parent table
  * @param options.foreignTable - Deprecated, use `options.referencedTable`
  * instead
  *
  * @category Database
  * @subcategory Using modifiers
  *
  * @example With `select()`
  * ```ts
  * const { data, error } = await supabase
  *   .from('characters')
  *   .select('name')
  *   .range(0, 1)
  * ```
  *
  * @exampleSql With `select()`
  * ```sql
  * create table
  *   characters (id int8 primary key, name text);
  *
  * insert into
  *   characters (id, name)
  * values
  *   (1, 'Luke'),
  *   (2, 'Leia'),
  *   (3, 'Han');
  * ```
  *
  * @exampleResponse With `select()`
  * ```json
  * {
  *   "data": [
  *     {
  *       "name": "Luke"
  *     },
  *     {
  *       "name": "Leia"
  *     }
  *   ],
  *   "status": 200,
  *   "statusText": "OK"
  * }
  * ```
  */
  range(from, to, { foreignTable, referencedTable = foreignTable } = {}) {
    const keyOffset = typeof referencedTable === "undefined" ? "offset" : `${referencedTable}.offset`;
    const keyLimit = typeof referencedTable === "undefined" ? "limit" : `${referencedTable}.limit`;
    this.url.searchParams.set(keyOffset, `${from}`);
    this.url.searchParams.set(keyLimit, `${to - from + 1}`);
    return this;
  }
  /**
  * Set the AbortSignal for the fetch request.
  *
  * @param signal - The AbortSignal to use for the fetch request
  *
  * @category Database
  * @subcategory Using modifiers
  *
  * @remarks
  * You can use this to set a timeout for the request.
  *
  * @exampleDescription Aborting requests in-flight
  * You can use an [`AbortController`](https://developer.mozilla.org/en-US/docs/Web/API/AbortController) to abort requests.
  * Note that `status` and `statusText` don't mean anything for aborted requests as the request wasn't fulfilled.
  *
  * @example Aborting requests in-flight
  * ```ts
  * const ac = new AbortController()
  *
  * const { data, error } = await supabase
  *   .from('very_big_table')
  *   .select()
  *   .abortSignal(ac.signal)
  *
  * // Abort the request after 100 ms
  * setTimeout(() => ac.abort(), 100)
  * ```
  *
  * @exampleResponse Aborting requests in-flight
  * ```json
  *   {
  *     "error": {
  *       "message": "AbortError: The user aborted a request.",
  *       "details": "",
  *       "hint": "The request was aborted locally via the provided AbortSignal.",
  *       "code": ""
  *     },
  *     "status": 0,
  *     "statusText": ""
  *   }
  *
  * ```
  *
  * @example Set a timeout
  * ```ts
  * const { data, error } = await supabase
  *   .from('very_big_table')
  *   .select()
  *   .abortSignal(AbortSignal.timeout(1000 /* ms *\/))
  * ```
  *
  * @exampleResponse Set a timeout
  * ```json
  *   {
  *     "error": {
  *       "message": "FetchError: The user aborted a request.",
  *       "details": "",
  *       "hint": "",
  *       "code": ""
  *     },
  *     "status": 0,
  *     "statusText": ""
  *   }
  *
  * ```
  */
  abortSignal(signal) {
    this.signal = signal;
    return this;
  }
  /**
  * Return `data` as a single object instead of an array of objects.
  *
  * Query result must be one row (e.g. using `.limit(1)`), otherwise this
  * returns an error.
  *
  * @category Database
  * @subcategory Using modifiers
  *
  * @example With `select()`
  * ```ts
  * const { data, error } = await supabase
  *   .from('characters')
  *   .select('name')
  *   .limit(1)
  *   .single()
  * ```
  *
  * @exampleSql With `select()`
  * ```sql
  * create table
  *   characters (id int8 primary key, name text);
  *
  * insert into
  *   characters (id, name)
  * values
  *   (1, 'Luke'),
  *   (2, 'Leia'),
  *   (3, 'Han');
  * ```
  *
  * @exampleResponse With `select()`
  * ```json
  * {
  *   "data": {
  *     "name": "Luke"
  *   },
  *   "status": 200,
  *   "statusText": "OK"
  * }
  * ```
  */
  single() {
    this.headers.set("Accept", "application/vnd.pgrst.object+json");
    return this;
  }
  /**
  * Return `data` as a single object instead of an array of objects.
  *
  * Query result must be zero or one row (e.g. using `.limit(1)`), otherwise
  * this returns an error.
  *
  * @category Database
  * @subcategory Using modifiers
  *
  * @example With `select()`
  * ```ts
  * const { data, error } = await supabase
  *   .from('characters')
  *   .select()
  *   .eq('name', 'Katniss')
  *   .maybeSingle()
  * ```
  *
  * @exampleSql With `select()`
  * ```sql
  * create table
  *   characters (id int8 primary key, name text);
  *
  * insert into
  *   characters (id, name)
  * values
  *   (1, 'Luke'),
  *   (2, 'Leia'),
  *   (3, 'Han');
  * ```
  *
  * @exampleResponse With `select()`
  * ```json
  * {
  *   "status": 200,
  *   "statusText": "OK"
  * }
  * ```
  */
  maybeSingle() {
    this.isMaybeSingle = true;
    return this;
  }
  /**
  * Return `data` as a string in CSV format.
  *
  * @category Database
  * @subcategory Using modifiers
  *
  * @exampleDescription Return data as CSV
  * By default, the data is returned in JSON format, but can also be returned as Comma Separated Values.
  *
  * @example Return data as CSV
  * ```ts
  * const { data, error } = await supabase
  *   .from('characters')
  *   .select()
  *   .csv()
  * ```
  *
  * @exampleSql Return data as CSV
  * ```sql
  * create table
  *   characters (id int8 primary key, name text);
  *
  * insert into
  *   characters (id, name)
  * values
  *   (1, 'Luke'),
  *   (2, 'Leia'),
  *   (3, 'Han');
  * ```
  *
  * @exampleResponse Return data as CSV
  * ```json
  * {
  *   "data": "id,name\n1,Luke\n2,Leia\n3,Han",
  *   "status": 200,
  *   "statusText": "OK"
  * }
  * ```
  */
  csv() {
    this.headers.set("Accept", "text/csv");
    return this;
  }
  /**
  * Return `data` as an object in [GeoJSON](https://geojson.org) format.
  *
  * @category Database
  * @subcategory Using modifiers
  */
  geojson() {
    this.headers.set("Accept", "application/geo+json");
    return this;
  }
  /**
  * Return `data` as the EXPLAIN plan for the query.
  *
  * You need to enable the
  * [db_plan_enabled](https://supabase.com/docs/guides/database/debugging-performance#enabling-explain)
  * setting before using this method.
  *
  * @param options - Named parameters
  *
  * @param options.analyze - If `true`, the query will be executed and the
  * actual run time will be returned
  *
  * @param options.verbose - If `true`, the query identifier will be returned
  * and `data` will include the output columns of the query
  *
  * @param options.settings - If `true`, include information on configuration
  * parameters that affect query planning
  *
  * @param options.buffers - If `true`, include information on buffer usage
  *
  * @param options.wal - If `true`, include information on WAL record generation
  *
  * @param options.format - The format of the output, can be `"text"` (default)
  * or `"json"`
  *
  * @category Database
  * @subcategory Using modifiers
  *
  * @exampleDescription Get the execution plan
  * By default, the data is returned in TEXT format, but can also be returned as JSON by using the `format` parameter.
  *
  * @example Get the execution plan
  * ```ts
  * const { data, error } = await supabase
  *   .from('characters')
  *   .select()
  *   .explain()
  * ```
  *
  * @exampleSql Get the execution plan
  * ```sql
  * create table
  *   characters (id int8 primary key, name text);
  *
  * insert into
  *   characters (id, name)
  * values
  *   (1, 'Luke'),
  *   (2, 'Leia'),
  *   (3, 'Han');
  * ```
  *
  * @exampleResponse Get the execution plan
  * ```js
  * Aggregate  (cost=33.34..33.36 rows=1 width=112)
  *   ->  Limit  (cost=0.00..18.33 rows=1000 width=40)
  *         ->  Seq Scan on characters  (cost=0.00..22.00 rows=1200 width=40)
  * ```
  *
  * @exampleDescription Get the execution plan with analyze and verbose
  * By default, the data is returned in TEXT format, but can also be returned as JSON by using the `format` parameter.
  *
  * @example Get the execution plan with analyze and verbose
  * ```ts
  * const { data, error } = await supabase
  *   .from('characters')
  *   .select()
  *   .explain({analyze:true,verbose:true})
  * ```
  *
  * @exampleSql Get the execution plan with analyze and verbose
  * ```sql
  * create table
  *   characters (id int8 primary key, name text);
  *
  * insert into
  *   characters (id, name)
  * values
  *   (1, 'Luke'),
  *   (2, 'Leia'),
  *   (3, 'Han');
  * ```
  *
  * @exampleResponse Get the execution plan with analyze and verbose
  * ```js
  * Aggregate  (cost=33.34..33.36 rows=1 width=112) (actual time=0.041..0.041 rows=1 loops=1)
  *   Output: NULL::bigint, count(ROW(characters.id, characters.name)), COALESCE(json_agg(ROW(characters.id, characters.name)), '[]'::json), NULLIF(current_setting('response.headers'::text, true), ''::text), NULLIF(current_setting('response.status'::text, true), ''::text)
  *   ->  Limit  (cost=0.00..18.33 rows=1000 width=40) (actual time=0.005..0.006 rows=3 loops=1)
  *         Output: characters.id, characters.name
  *         ->  Seq Scan on public.characters  (cost=0.00..22.00 rows=1200 width=40) (actual time=0.004..0.005 rows=3 loops=1)
  *               Output: characters.id, characters.name
  * Query Identifier: -4730654291623321173
  * Planning Time: 0.407 ms
  * Execution Time: 0.119 ms
  * ```
  */
  explain({ analyze = false, verbose = false, settings = false, buffers = false, wal = false, format = "text" } = {}) {
    var _this$headers$get;
    const options2 = [
      analyze ? "analyze" : null,
      verbose ? "verbose" : null,
      settings ? "settings" : null,
      buffers ? "buffers" : null,
      wal ? "wal" : null
    ].filter(Boolean).join("|");
    const forMediatype = (_this$headers$get = this.headers.get("Accept")) !== null && _this$headers$get !== void 0 ? _this$headers$get : "application/json";
    this.headers.set("Accept", `application/vnd.pgrst.plan+${format}; for="${forMediatype}"; options=${options2};`);
    if (format === "json") return this;
    else return this;
  }
  /**
  * Dry-run this request: execute the query but discard the changes.
  *
  * Server-side, PostgREST runs the query inside a transaction and rolls it back
  * instead of committing. The response still contains the data that *would* have
  * been returned — `RETURNING` clauses execute and RLS, triggers, and constraints
  * are all evaluated — but no row is actually inserted, updated, or deleted.
  *
  * This affects only the single request it is chained to. The JS caller has no
  * handle on the transaction: supabase-js does not group multiple queries into
  * one transaction. For multi-statement transactional logic, use a database
  * function (`supabase.rpc(...)`).
  *
  * Sets the `Prefer: tx=rollback` header. See PostgREST's docs on transaction
  * preferences for the underlying mechanism.
  *
  * @category Database
  * @subcategory Using modifiers
  *
  * @example Validate an insert without persisting
  * ```ts
  * const { data, error } = await supabase
  *   .from('countries')
  *   .insert({ name: 'France' })
  *   .select()
  *   .rollback()
  * // `data` shows what would have been inserted; nothing is saved.
  * ```
  */
  rollback() {
    this.headers.append("Prefer", "tx=rollback");
    return this;
  }
  /**
  * Override the type of the returned `data`.
  *
  * @typeParam NewResult - The new result type to override with
  * @deprecated Use overrideTypes<yourType, { merge: false }>() method at the end of your call chain instead
  *
  * @category Database
  * @subcategory Using modifiers
  *
  * @remarks
  * - Deprecated: use overrideTypes method instead
  *
  * @example Override type of successful response
  * ```ts
  * const { data } = await supabase
  *   .from('countries')
  *   .select()
  *   .returns<Array<MyType>>()
  * ```
  *
  * @exampleResponse Override type of successful response
  * ```js
  * let x: typeof data // MyType[]
  * ```
  *
  * @example Override type of object response
  * ```ts
  * const { data } = await supabase
  *   .from('countries')
  *   .select()
  *   .maybeSingle()
  *   .returns<MyType>()
  * ```
  *
  * @exampleResponse Override type of object response
  * ```js
  * let x: typeof data // MyType | null
  * ```
  */
  returns() {
    return this;
  }
  /**
  * Set the maximum number of rows that can be affected by the query.
  * Only available in PostgREST v13+ and only works with PATCH and DELETE methods.
  *
  * @param rows - The maximum number of rows that can be affected
  *
  * @category Database
  * @subcategory Using modifiers
  */
  maxAffected(rows) {
    this.headers.append("Prefer", "handling=strict");
    this.headers.append("Prefer", `max-affected=${rows}`);
    return this;
  }
};
var PostgrestReservedCharsRegexp = /* @__PURE__ */ new RegExp("[,()]");
var PostgrestFilterBuilder = class extends PostgrestTransformBuilder {
  throwOnError() {
    return super.throwOnError();
  }
  /**
  * Match only rows where `column` is equal to `value`.
  *
  * To check if the value of `column` is NULL, you should use `.is()` instead.
  *
  * @param column - The column to filter on
  * @param value - The value to filter with
  *
  * @category Database
  * @subcategory Using filters
  *
  * @example With `select()`
  * ```ts
  * const { data, error } = await supabase
  *   .from('characters')
  *   .select()
  *   .eq('name', 'Leia')
  * ```
  *
  * @exampleSql With `select()`
  * ```sql
  * create table
  *   characters (id int8 primary key, name text);
  *
  * insert into
  *   characters (id, name)
  * values
  *   (1, 'Luke'),
  *   (2, 'Leia'),
  *   (3, 'Han');
  * ```
  *
  * @exampleResponse With `select()`
  * ```json
  * {
  *   "data": [
  *     {
  *       "id": 2,
  *       "name": "Leia"
  *     }
  *   ],
  *   "status": 200,
  *   "statusText": "OK"
  * }
  * ```
  */
  eq(column, value) {
    this.url.searchParams.append(column, `eq.${value}`);
    return this;
  }
  /**
  * Match only rows where `column` is not equal to `value`.
  *
  * This filter does not include rows where `column` is `NULL`. To match null
  * values, use `.is(column, null)` instead.
  *
  * @param column - The column to filter on
  * @param value - The value to filter with
  *
  * @category Database
  * @subcategory Using filters
  *
  * @example With `select()`
  * ```ts
  * const { data, error } = await supabase
  *   .from('characters')
  *   .select()
  *   .neq('name', 'Leia')
  * ```
  *
  * @exampleSql With `select()`
  * ```sql
  * create table
  *   characters (id int8 primary key, name text);
  *
  * insert into
  *   characters (id, name)
  * values
  *   (1, 'Luke'),
  *   (2, 'Leia'),
  *   (3, 'Han');
  * ```
  *
  * @exampleResponse With `select()`
  * ```json
  * {
  *   "data": [
  *     {
  *       "id": 1,
  *       "name": "Luke"
  *     },
  *     {
  *       "id": 3,
  *       "name": "Han"
  *     }
  *   ],
  *   "status": 200,
  *   "statusText": "OK"
  * }
  * ```
  */
  neq(column, value) {
    this.url.searchParams.append(column, `neq.${value}`);
    return this;
  }
  gt(column, value) {
    this.url.searchParams.append(column, `gt.${value}`);
    return this;
  }
  gte(column, value) {
    this.url.searchParams.append(column, `gte.${value}`);
    return this;
  }
  lt(column, value) {
    this.url.searchParams.append(column, `lt.${value}`);
    return this;
  }
  lte(column, value) {
    this.url.searchParams.append(column, `lte.${value}`);
    return this;
  }
  like(column, pattern) {
    this.url.searchParams.append(column, `like.${pattern}`);
    return this;
  }
  likeAllOf(column, patterns) {
    this.url.searchParams.append(column, `like(all).{${patterns.join(",")}}`);
    return this;
  }
  likeAnyOf(column, patterns) {
    this.url.searchParams.append(column, `like(any).{${patterns.join(",")}}`);
    return this;
  }
  ilike(column, pattern) {
    this.url.searchParams.append(column, `ilike.${pattern}`);
    return this;
  }
  ilikeAllOf(column, patterns) {
    this.url.searchParams.append(column, `ilike(all).{${patterns.join(",")}}`);
    return this;
  }
  ilikeAnyOf(column, patterns) {
    this.url.searchParams.append(column, `ilike(any).{${patterns.join(",")}}`);
    return this;
  }
  regexMatch(column, pattern) {
    this.url.searchParams.append(column, `match.${pattern}`);
    return this;
  }
  regexIMatch(column, pattern) {
    this.url.searchParams.append(column, `imatch.${pattern}`);
    return this;
  }
  is(column, value) {
    this.url.searchParams.append(column, `is.${value}`);
    return this;
  }
  /**
  * Match only rows where `column` IS DISTINCT FROM `value`.
  *
  * Unlike `.neq()`, this treats `NULL` as a comparable value. Two `NULL` values
  * are considered equal (not distinct), and comparing `NULL` with any non-NULL
  * value returns true (distinct).
  *
  * @param column - The column to filter on
  * @param value - The value to filter with
  */
  isDistinct(column, value) {
    this.url.searchParams.append(column, `isdistinct.${value}`);
    return this;
  }
  /**
  * Match only rows where `column` is included in the `values` array.
  *
  * @param column - The column to filter on
  * @param values - The values array to filter with
  *
  * @category Database
  * @subcategory Using filters
  *
  * @example With `select()`
  * ```ts
  * const { data, error } = await supabase
  *   .from('characters')
  *   .select()
  *   .in('name', ['Leia', 'Han'])
  * ```
  *
  * @exampleSql With `select()`
  * ```sql
  * create table
  *   characters (id int8 primary key, name text);
  *
  * insert into
  *   characters (id, name)
  * values
  *   (1, 'Luke'),
  *   (2, 'Leia'),
  *   (3, 'Han');
  * ```
  *
  * @exampleResponse With `select()`
  * ```json
  * {
  *   "data": [
  *     {
  *       "id": 2,
  *       "name": "Leia"
  *     },
  *     {
  *       "id": 3,
  *       "name": "Han"
  *     }
  *   ],
  *   "status": 200,
  *   "statusText": "OK"
  * }
  * ```
  */
  in(column, values) {
    const cleanedValues = Array.from(new Set(values)).map((s) => {
      if (typeof s === "string" && PostgrestReservedCharsRegexp.test(s)) return `"${s}"`;
      else return `${s}`;
    }).join(",");
    this.url.searchParams.append(column, `in.(${cleanedValues})`);
    return this;
  }
  /**
  * Match only rows where `column` is NOT included in the `values` array.
  *
  * @param column - The column to filter on
  * @param values - The values array to filter with
  */
  notIn(column, values) {
    const cleanedValues = Array.from(new Set(values)).map((s) => {
      if (typeof s === "string" && PostgrestReservedCharsRegexp.test(s)) return `"${s}"`;
      else return `${s}`;
    }).join(",");
    this.url.searchParams.append(column, `not.in.(${cleanedValues})`);
    return this;
  }
  contains(column, value) {
    if (typeof value === "string") this.url.searchParams.append(column, `cs.${value}`);
    else if (Array.isArray(value)) this.url.searchParams.append(column, `cs.{${value.join(",")}}`);
    else this.url.searchParams.append(column, `cs.${JSON.stringify(value)}`);
    return this;
  }
  containedBy(column, value) {
    if (typeof value === "string") this.url.searchParams.append(column, `cd.${value}`);
    else if (Array.isArray(value)) this.url.searchParams.append(column, `cd.{${value.join(",")}}`);
    else this.url.searchParams.append(column, `cd.${JSON.stringify(value)}`);
    return this;
  }
  rangeGt(column, range2) {
    this.url.searchParams.append(column, `sr.${range2}`);
    return this;
  }
  rangeGte(column, range2) {
    this.url.searchParams.append(column, `nxl.${range2}`);
    return this;
  }
  rangeLt(column, range2) {
    this.url.searchParams.append(column, `sl.${range2}`);
    return this;
  }
  rangeLte(column, range2) {
    this.url.searchParams.append(column, `nxr.${range2}`);
    return this;
  }
  rangeAdjacent(column, range2) {
    this.url.searchParams.append(column, `adj.${range2}`);
    return this;
  }
  overlaps(column, value) {
    if (typeof value === "string") this.url.searchParams.append(column, `ov.${value}`);
    else this.url.searchParams.append(column, `ov.{${value.join(",")}}`);
    return this;
  }
  textSearch(column, query, { config: config2, type } = {}) {
    let typePart = "";
    if (type === "plain") typePart = "pl";
    else if (type === "phrase") typePart = "ph";
    else if (type === "websearch") typePart = "w";
    const configPart = config2 === void 0 ? "" : `(${config2})`;
    this.url.searchParams.append(column, `${typePart}fts${configPart}.${query}`);
    return this;
  }
  match(query) {
    Object.entries(query).filter(([_, value]) => value !== void 0).forEach(([column, value]) => {
      this.url.searchParams.append(column, `eq.${value}`);
    });
    return this;
  }
  /**
  * Match only rows which doesn't satisfy the filter.
  *
  * Unlike most filters, `opearator` and `value` are used as-is and need to
  * follow [PostgREST
  * syntax](https://postgrest.org/en/stable/api.html#operators). You also need
  * to make sure they are properly sanitized.
  *
  * @param column - The column to filter on
  * @param operator - The operator to be negated to filter with, following
  * PostgREST syntax
  * @param value - The value to filter with, following PostgREST syntax
  *
  * @category Database
  * @subcategory Using filters
  *
  * @remarks
  * not() expects you to use the raw PostgREST syntax for the filter values.
  *
  * ```ts
  * .not('id', 'in', '(5,6,7)')  // Use `()` for `in` filter
  * .not('arraycol', 'cs', '{"a","b"}')  // Use `cs` for `contains()`, `{}` for array values
  * ```
  *
  * @example With `select()`
  * ```ts
  * const { data, error } = await supabase
  *   .from('countries')
  *   .select()
  *   .not('name', 'is', null)
  * ```
  *
  * @exampleSql With `select()`
  * ```sql
  * create table
  *   countries (id int8 primary key, name text);
  *
  * insert into
  *   countries (id, name)
  * values
  *   (1, 'null'),
  *   (2, null);
  * ```
  *
  * @exampleResponse With `select()`
  * ```json
  *   {
  *     "data": [
  *       {
  *         "id": 1,
  *         "name": "null"
  *       }
  *     ],
  *     "status": 200,
  *     "statusText": "OK"
  *   }
  *
  * ```
  */
  not(column, operator, value) {
    this.url.searchParams.append(column, `not.${operator}.${value}`);
    return this;
  }
  /**
  * Match only rows which satisfy at least one of the filters.
  *
  * Unlike most filters, `filters` is used as-is and needs to follow [PostgREST
  * syntax](https://postgrest.org/en/stable/api.html#operators). You also need
  * to make sure it's properly sanitized.
  *
  * It's currently not possible to do an `.or()` filter across multiple tables.
  *
  * @param filters - The filters to use, following PostgREST syntax
  * @param options - Named parameters
  * @param options.referencedTable - Set this to filter on referenced tables
  * instead of the parent table
  * @param options.foreignTable - Deprecated, use `referencedTable` instead
  *
  * @category Database
  * @subcategory Using filters
  *
  * @remarks
  * or() expects you to use the raw PostgREST syntax for the filter names and values.
  *
  * ```ts
  * .or('id.in.(5,6,7), arraycol.cs.{"a","b"}')  // Use `()` for `in` filter, `{}` for array values and `cs` for `contains()`.
  * .or('id.in.(5,6,7), arraycol.cd.{"a","b"}')  // Use `cd` for `containedBy()`
  * ```
  *
  * @example With `select()`
  * ```ts
  * const { data, error } = await supabase
  *   .from('characters')
  *   .select('name')
  *   .or('id.eq.2,name.eq.Han')
  * ```
  *
  * @exampleSql With `select()`
  * ```sql
  * create table
  *   characters (id int8 primary key, name text);
  *
  * insert into
  *   characters (id, name)
  * values
  *   (1, 'Luke'),
  *   (2, 'Leia'),
  *   (3, 'Han');
  * ```
  *
  * @exampleResponse With `select()`
  * ```json
  * {
  *   "data": [
  *     {
  *       "name": "Leia"
  *     },
  *     {
  *       "name": "Han"
  *     }
  *   ],
  *   "status": 200,
  *   "statusText": "OK"
  * }
  * ```
  *
  * @example Use `or` with `and`
  * ```ts
  * const { data, error } = await supabase
  *   .from('characters')
  *   .select('name')
  *   .or('id.gt.3,and(id.eq.1,name.eq.Luke)')
  * ```
  *
  * @exampleSql Use `or` with `and`
  * ```sql
  * create table
  *   characters (id int8 primary key, name text);
  *
  * insert into
  *   characters (id, name)
  * values
  *   (1, 'Luke'),
  *   (2, 'Leia'),
  *   (3, 'Han');
  * ```
  *
  * @exampleResponse Use `or` with `and`
  * ```json
  * {
  *   "data": [
  *     {
  *       "name": "Luke"
  *     }
  *   ],
  *   "status": 200,
  *   "statusText": "OK"
  * }
  * ```
  *
  * @example Use `or` on referenced tables
  * ```ts
  * const { data, error } = await supabase
  *   .from('orchestral_sections')
  *   .select(`
  *     name,
  *     instruments!inner (
  *       name
  *     )
  *   `)
  *   .or('section_id.eq.1,name.eq.guzheng', { referencedTable: 'instruments' })
  * ```
  *
  * @exampleSql Use `or` on referenced tables
  * ```sql
  * create table
  *   orchestral_sections (id int8 primary key, name text);
  * create table
  *   instruments (
  *     id int8 primary key,
  *     section_id int8 not null references orchestral_sections,
  *     name text
  *   );
  *
  * insert into
  *   orchestral_sections (id, name)
  * values
  *   (1, 'strings'),
  *   (2, 'woodwinds');
  * insert into
  *   instruments (id, section_id, name)
  * values
  *   (1, 2, 'flute'),
  *   (2, 1, 'violin');
  * ```
  *
  * @exampleResponse Use `or` on referenced tables
  * ```json
  * {
  *   "data": [
  *     {
  *       "name": "strings",
  *       "instruments": [
  *         {
  *           "name": "violin"
  *         }
  *       ]
  *     }
  *   ],
  *   "status": 200,
  *   "statusText": "OK"
  * }
  * ```
  */
  or(filters, { foreignTable, referencedTable = foreignTable } = {}) {
    const key = referencedTable ? `${referencedTable}.or` : "or";
    this.url.searchParams.append(key, `(${filters})`);
    return this;
  }
  filter(column, operator, value) {
    this.url.searchParams.append(column, `${operator}.${value}`);
    return this;
  }
};
var PostgrestQueryBuilder = class {
  /**
  * Creates a query builder scoped to a Postgres table or view.
  *
  * @category Database
  *
  * @param url - The URL for the query
  * @param options - Named parameters
  * @param options.headers - Custom headers
  * @param options.schema - Postgres schema to use
  * @param options.fetch - Custom fetch implementation
  * @param options.urlLengthLimit - Maximum URL length before warning
  * @param options.retry - Enable automatic retries for transient errors (default: true)
  *
  * @example Using supabase-js (recommended)
  * ```ts
  * import { createClient } from '@supabase/supabase-js'
  *
  * const supabase = createClient('https://xyzcompany.supabase.co', 'your-publishable-key')
  * const { data, error } = await supabase.from('users').select('*')
  * ```
  *
  * @example Standalone import for bundle-sensitive environments
  * ```ts
  * import { PostgrestQueryBuilder } from '@supabase/postgrest-js'
  *
  * const query = new PostgrestQueryBuilder(
  *   new URL('https://xyzcompany.supabase.co/rest/v1/users'),
  *   { headers: { apikey: 'your-publishable-key' }, retry: true }
  * )
  * ```
  */
  constructor(url, { headers = {}, schema, fetch: fetch$1, urlLengthLimit = 8e3, retry }) {
    this.url = url;
    this.headers = new Headers(headers);
    this.schema = schema;
    this.fetch = fetch$1;
    this.urlLengthLimit = urlLengthLimit;
    this.retry = retry;
  }
  /**
  * Clone URL and headers to prevent shared state between operations.
  */
  cloneRequestState() {
    return {
      url: new URL(this.url.toString()),
      headers: new Headers(this.headers)
    };
  }
  /**
  * Perform a SELECT query on the table or view.
  *
  * @param columns - The columns to retrieve, separated by commas. Columns can be renamed when returned with `customName:columnName`
  *
  * @param options - Named parameters
  *
  * @param options.head - When set to `true`, `data` will not be returned.
  * Useful if you only need the count.
  *
  * @param options.count - Count algorithm to use to count rows in the table or view.
  *
  * `"exact"`: Exact but slow count algorithm. Performs a `COUNT(*)` under the
  * hood.
  *
  * `"planned"`: Approximated but fast count algorithm. Uses the Postgres
  * statistics under the hood.
  *
  * `"estimated"`: Uses exact count for low numbers and planned count for high
  * numbers.
  *
  * @remarks
  * When using `count` with `.range()` or `.limit()`, the returned `count` is the total number of rows
  * that match your filters, not the number of rows in the current page. Use this to build pagination UI.
  
  * - By default, Supabase projects return a maximum of 1,000 rows. This setting can be changed in your project's [API settings](/dashboard/project/_/settings/api). It's recommended that you keep it low to limit the payload size of accidental or malicious requests. You can use `range()` queries to paginate through your data.
  * - `select()` can be combined with [Filters](/docs/reference/javascript/using-filters)
  * - `select()` can be combined with [Modifiers](/docs/reference/javascript/using-modifiers)
  * - `apikey` is a reserved keyword if you're using the [Supabase Platform](/docs/guides/platform) and [should be avoided as a column name](https://github.com/supabase/supabase/issues/5465). *
  * @category Database
  *
  * @example Getting your data
  * ```js
  * const { data, error } = await supabase
  *   .from('characters')
  *   .select()
  * ```
  *
  * @exampleSql Getting your data
  * ```sql
  * create table
  *   characters (id int8 primary key, name text);
  *
  * insert into
  *   characters (id, name)
  * values
  *   (1, 'Harry'),
  *   (2, 'Frodo'),
  *   (3, 'Katniss');
  * ```
  *
  * @exampleResponse Getting your data
  * ```json
  * {
  *   "data": [
  *     {
  *       "id": 1,
  *       "name": "Harry"
  *     },
  *     {
  *       "id": 2,
  *       "name": "Frodo"
  *     },
  *     {
  *       "id": 3,
  *       "name": "Katniss"
  *     }
  *   ],
  *   "status": 200,
  *   "statusText": "OK"
  * }
  * ```
  *
  * @exampleDescription Handling errors
  * The most useful field on a Postgres error is usually `hint` — when the database knows the fix, it puts the literal SQL there. For example, a permission-denied error (`code: '42501'`) arrives with a `hint` like `"Grant the required privileges to the current role with: GRANT SELECT ON public.characters TO anon;"`. Log the full `error` object so the hint isn't hidden behind `error.message`.
  *
  * @example Handling errors
  * ```js
  * const { data, error } = await supabase.from('characters').select()
  * if (error) {
  *   // Logs the full error: message, code, details, and hint.
  *   console.error(error)
  *   return
  * }
  * ```
  *
  * @exampleResponse Handling errors
  * ```json
  * {
  *   "error": {
  *     "code": "42501",
  *     "details": null,
  *     "hint": "Grant the required privileges to the current role with: GRANT SELECT ON public.characters TO anon;",
  *     "message": "permission denied for table characters"
  *   },
  *   "status": 401,
  *   "statusText": ""
  * }
  * ```
  *
  * @example Selecting specific columns
  * ```js
  * const { data, error } = await supabase
  *   .from('characters')
  *   .select('name')
  * ```
  *
  * @exampleSql Selecting specific columns
  * ```sql
  * create table
  *   characters (id int8 primary key, name text);
  *
  * insert into
  *   characters (id, name)
  * values
  *   (1, 'Frodo'),
  *   (2, 'Harry'),
  *   (3, 'Katniss');
  * ```
  *
  * @exampleResponse Selecting specific columns
  * ```json
  * {
  *   "data": [
  *     {
  *       "name": "Frodo"
  *     },
  *     {
  *       "name": "Harry"
  *     },
  *     {
  *       "name": "Katniss"
  *     }
  *   ],
  *   "status": 200,
  *   "statusText": "OK"
  * }
  * ```
  *
  * @exampleDescription Query referenced tables
  * If your database has foreign key relationships, you can query related tables too.
  *
  * @example Query referenced tables
  * ```js
  * const { data, error } = await supabase
  *   .from('orchestral_sections')
  *   .select(`
  *     name,
  *     instruments (
  *       name
  *     )
  *   `)
  * ```
  *
  * @exampleSql Query referenced tables
  * ```sql
  * create table
  *   orchestral_sections (id int8 primary key, name text);
  * create table
  *   instruments (
  *     id int8 primary key,
  *     section_id int8 not null references orchestral_sections,
  *     name text
  *   );
  *
  * insert into
  *   orchestral_sections (id, name)
  * values
  *   (1, 'strings'),
  *   (2, 'woodwinds');
  * insert into
  *   instruments (id, section_id, name)
  * values
  *   (1, 2, 'flute'),
  *   (2, 1, 'violin');
  * ```
  *
  * @exampleResponse Query referenced tables
  * ```json
  * {
  *   "data": [
  *     {
  *       "name": "strings",
  *       "instruments": [
  *         {
  *           "name": "violin"
  *         }
  *       ]
  *     },
  *     {
  *       "name": "woodwinds",
  *       "instruments": [
  *         {
  *           "name": "flute"
  *         }
  *       ]
  *     }
  *   ],
  *   "status": 200,
  *   "statusText": "OK"
  * }
  * ```
  *
  * @exampleDescription Query referenced tables with spaces in their names
  * If your table name contains spaces, you must use double quotes in the `select` statement to reference the table.
  *
  * @example Query referenced tables with spaces in their names
  * ```js
  * const { data, error } = await supabase
  *   .from('orchestral sections')
  *   .select(`
  *     name,
  *     "musical instruments" (
  *       name
  *     )
  *   `)
  * ```
  *
  * @exampleSql Query referenced tables with spaces in their names
  * ```sql
  * create table
  *   "orchestral sections" (id int8 primary key, name text);
  * create table
  *   "musical instruments" (
  *     id int8 primary key,
  *     section_id int8 not null references "orchestral sections",
  *     name text
  *   );
  *
  * insert into
  *   "orchestral sections" (id, name)
  * values
  *   (1, 'strings'),
  *   (2, 'woodwinds');
  * insert into
  *   "musical instruments" (id, section_id, name)
  * values
  *   (1, 2, 'flute'),
  *   (2, 1, 'violin');
  * ```
  *
  * @exampleResponse Query referenced tables with spaces in their names
  * ```json
  * {
  *   "data": [
  *     {
  *       "name": "strings",
  *       "musical instruments": [
  *         {
  *           "name": "violin"
  *         }
  *       ]
  *     },
  *     {
  *       "name": "woodwinds",
  *       "musical instruments": [
  *         {
  *           "name": "flute"
  *         }
  *       ]
  *     }
  *   ],
  *   "status": 200,
  *   "statusText": "OK"
  * }
  * ```
  *
  * @exampleDescription Query referenced tables through a join table
  * If you're in a situation where your tables are **NOT** directly
  * related, but instead are joined by a _join table_, you can still use
  * the `select()` method to query the related data. The join table needs
  * to have the foreign keys as part of its composite primary key.
  *
  * @example Query referenced tables through a join table
  * ```ts
  * const { data, error } = await supabase
  *   .from('users')
  *   .select(`
  *     name,
  *     teams (
  *       name
  *     )
  *   `)
  *   
  * ```
  *
  * @exampleSql Query referenced tables through a join table
  * ```sql
  * create table
  *   users (
  *     id int8 primary key,
  *     name text
  *   );
  * create table
  *   teams (
  *     id int8 primary key,
  *     name text
  *   );
  * -- join table
  * create table
  *   users_teams (
  *     user_id int8 not null references users,
  *     team_id int8 not null references teams,
  *     -- both foreign keys must be part of a composite primary key
  *     primary key (user_id, team_id)
  *   );
  *
  * insert into
  *   users (id, name)
  * values
  *   (1, 'Kiran'),
  *   (2, 'Evan');
  * insert into
  *   teams (id, name)
  * values
  *   (1, 'Green'),
  *   (2, 'Blue');
  * insert into
  *   users_teams (user_id, team_id)
  * values
  *   (1, 1),
  *   (1, 2),
  *   (2, 2);
  * ```
  *
  * @exampleResponse Query referenced tables through a join table
  * ```json
  *   {
  *     "data": [
  *       {
  *         "name": "Kiran",
  *         "teams": [
  *           {
  *             "name": "Green"
  *           },
  *           {
  *             "name": "Blue"
  *           }
  *         ]
  *       },
  *       {
  *         "name": "Evan",
  *         "teams": [
  *           {
  *             "name": "Blue"
  *           }
  *         ]
  *       }
  *     ],
  *     "status": 200,
  *     "statusText": "OK"
  *   }
  *   
  * ```
  *
  * @exampleDescription Query the same referenced table multiple times
  * If you need to query the same referenced table twice, use the name of the
  * joined column to identify which join to use. You can also give each
  * column an alias.
  *
  * @example Query the same referenced table multiple times
  * ```ts
  * const { data, error } = await supabase
  *   .from('messages')
  *   .select(`
  *     content,
  *     from:sender_id(name),
  *     to:receiver_id(name)
  *   `)
  *
  * // To infer types, use the name of the table (in this case `users`) and
  * // the name of the foreign key constraint.
  * const { data, error } = await supabase
  *   .from('messages')
  *   .select(`
  *     content,
  *     from:users!messages_sender_id_fkey(name),
  *     to:users!messages_receiver_id_fkey(name)
  *   `)
  * ```
  *
  * @exampleSql Query the same referenced table multiple times
  * ```sql
  *  create table
  *  users (id int8 primary key, name text);
  *
  *  create table
  *    messages (
  *      sender_id int8 not null references users,
  *      receiver_id int8 not null references users,
  *      content text
  *    );
  *
  *  insert into
  *    users (id, name)
  *  values
  *    (1, 'Kiran'),
  *    (2, 'Evan');
  *
  *  insert into
  *    messages (sender_id, receiver_id, content)
  *  values
  *    (1, 2, '👋');
  *  ```
  * ```
  *
  * @exampleResponse Query the same referenced table multiple times
  * ```json
  * {
  *   "data": [
  *     {
  *       "content": "👋",
  *       "from": {
  *         "name": "Kiran"
  *       },
  *       "to": {
  *         "name": "Evan"
  *       }
  *     }
  *   ],
  *   "status": 200,
  *   "statusText": "OK"
  * }
  * ```
  *
  * @exampleDescription Query nested foreign tables through a join table
  * You can use the result of a joined table to gather data in
  * another foreign table. With multiple references to the same foreign
  * table you must specify the column on which to conduct the join.
  *
  * @example Query nested foreign tables through a join table
  * ```ts
  *   const { data, error } = await supabase
  *     .from('games')
  *     .select(`
  *       game_id:id,
  *       away_team:teams!games_away_team_fkey (
  *         users (
  *           id,
  *           name
  *         )
  *       )
  *     `)
  *   
  * ```
  *
  * @exampleSql Query nested foreign tables through a join table
  * ```sql
  * ```sql
  * create table
  *   users (
  *     id int8 primary key,
  *     name text
  *   );
  * create table
  *   teams (
  *     id int8 primary key,
  *     name text
  *   );
  * -- join table
  * create table
  *   users_teams (
  *     user_id int8 not null references users,
  *     team_id int8 not null references teams,
  *
  *     primary key (user_id, team_id)
  *   );
  * create table
  *   games (
  *     id int8 primary key,
  *     home_team int8 not null references teams,
  *     away_team int8 not null references teams,
  *     name text
  *   );
  *
  * insert into users (id, name)
  * values
  *   (1, 'Kiran'),
  *   (2, 'Evan');
  * insert into
  *   teams (id, name)
  * values
  *   (1, 'Green'),
  *   (2, 'Blue');
  * insert into
  *   users_teams (user_id, team_id)
  * values
  *   (1, 1),
  *   (1, 2),
  *   (2, 2);
  * insert into
  *   games (id, home_team, away_team, name)
  * values
  *   (1, 1, 2, 'Green vs Blue'),
  *   (2, 2, 1, 'Blue vs Green');
  * ```
  *
  * @exampleResponse Query nested foreign tables through a join table
  * ```json
  *   {
  *     "data": [
  *       {
  *         "game_id": 1,
  *         "away_team": {
  *           "users": [
  *             {
  *               "id": 1,
  *               "name": "Kiran"
  *             },
  *             {
  *               "id": 2,
  *               "name": "Evan"
  *             }
  *           ]
  *         }
  *       },
  *       {
  *         "game_id": 2,
  *         "away_team": {
  *           "users": [
  *             {
  *               "id": 1,
  *               "name": "Kiran"
  *             }
  *           ]
  *         }
  *       }
  *     ],
  *     "status": 200,
  *     "statusText": "OK"
  *   }
  *   
  * ```
  *
  * @exampleDescription Filtering through referenced tables
  * If the filter on a referenced table's column is not satisfied, the referenced
  * table returns `[]` or `null` but the parent table is not filtered out.
  * If you want to filter out the parent table rows, use the `!inner` hint
  *
  * @example Filtering through referenced tables
  * ```ts
  * const { data, error } = await supabase
  *   .from('instruments')
  *   .select('name, orchestral_sections(*)')
  *   .eq('orchestral_sections.name', 'percussion')
  * ```
  *
  * @exampleSql Filtering through referenced tables
  * ```sql
  * create table
  *   orchestral_sections (id int8 primary key, name text);
  * create table
  *   instruments (
  *     id int8 primary key,
  *     section_id int8 not null references orchestral_sections,
  *     name text
  *   );
  *
  * insert into
  *   orchestral_sections (id, name)
  * values
  *   (1, 'strings'),
  *   (2, 'woodwinds');
  * insert into
  *   instruments (id, section_id, name)
  * values
  *   (1, 2, 'flute'),
  *   (2, 1, 'violin');
  * ```
  *
  * @exampleResponse Filtering through referenced tables
  * ```json
  * {
  *   "data": [
  *     {
  *       "name": "flute",
  *       "orchestral_sections": null
  *     },
  *     {
  *       "name": "violin",
  *       "orchestral_sections": null
  *     }
  *   ],
  *   "status": 200,
  *   "statusText": "OK"
  * }
  * ```
  *
  * @exampleDescription Querying referenced table with count
  * You can get the number of rows in a related table by using the
  * **count** property.
  *
  * @example Querying referenced table with count
  * ```ts
  * const { data, error } = await supabase
  *   .from('orchestral_sections')
  *   .select(`*, instruments(count)`)
  * ```
  *
  * @exampleSql Querying referenced table with count
  * ```sql
  * create table orchestral_sections (
  *   "id" "uuid" primary key default "extensions"."uuid_generate_v4"() not null,
  *   "name" text
  * );
  *
  * create table characters (
  *   "id" "uuid" primary key default "extensions"."uuid_generate_v4"() not null,
  *   "name" text,
  *   "section_id" "uuid" references public.orchestral_sections on delete cascade
  * );
  *
  * with section as (
  *   insert into orchestral_sections (name)
  *   values ('strings') returning id
  * )
  * insert into instruments (name, section_id) values
  * ('violin', (select id from section)),
  * ('viola', (select id from section)),
  * ('cello', (select id from section)),
  * ('double bass', (select id from section));
  * ```
  *
  * @exampleResponse Querying referenced table with count
  * ```json
  * [
  *   {
  *     "id": "693694e7-d993-4360-a6d7-6294e325d9b6",
  *     "name": "strings",
  *     "instruments": [
  *       {
  *         "count": 4
  *       }
  *     ]
  *   }
  * ]
  * ```
  *
  * @exampleDescription Querying with count option
  * You can get the number of rows by using the
  * [count](/docs/reference/javascript/select#parameters) option.
  *
  * @example Querying with count option
  * ```ts
  * const { count, error } = await supabase
  *   .from('characters')
  *   .select('*', { count: 'exact', head: true })
  * ```
  *
  * @exampleSql Querying with count option
  * ```sql
  * create table
  *   characters (id int8 primary key, name text);
  *
  * insert into
  *   characters (id, name)
  * values
  *   (1, 'Luke'),
  *   (2, 'Leia'),
  *   (3, 'Han');
  * ```
  *
  * @exampleResponse Querying with count option
  * ```json
  * {
  *   "count": 3,
  *   "status": 200,
  *   "statusText": "OK"
  * }
  * ```
  *
  * @exampleDescription Querying JSON data
  * You can select and filter data inside of
  * [JSON](/docs/guides/database/json) columns. Postgres offers some
  * [operators](/docs/guides/database/json#query-the-jsonb-data) for
  * querying JSON data.
  *
  * @example Querying JSON data
  * ```ts
  * const { data, error } = await supabase
  *   .from('users')
  *   .select(`
  *     id, name,
  *     address->city
  *   `)
  * ```
  *
  * @exampleSql Querying JSON data
  * ```sql
  * create table
  *   users (
  *     id int8 primary key,
  *     name text,
  *     address jsonb
  *   );
  *
  * insert into
  *   users (id, name, address)
  * values
  *   (1, 'Frodo', '{"city":"Hobbiton"}');
  * ```
  *
  * @exampleResponse Querying JSON data
  * ```json
  * {
  *   "data": [
  *     {
  *       "id": 1,
  *       "name": "Frodo",
  *       "city": "Hobbiton"
  *     }
  *   ],
  *   "status": 200,
  *   "statusText": "OK"
  * }
  * ```
  *
  * @exampleDescription Querying referenced table with inner join
  * If you don't want to return the referenced table contents, you can leave the parenthesis empty.
  * Like `.select('name, orchestral_sections!inner()')`.
  *
  * @example Querying referenced table with inner join
  * ```ts
  * const { data, error } = await supabase
  *   .from('instruments')
  *   .select('name, orchestral_sections!inner(name)')
  *   .eq('orchestral_sections.name', 'woodwinds')
  *   .limit(1)
  * ```
  *
  * @exampleSql Querying referenced table with inner join
  * ```sql
  * create table orchestral_sections (
  *   "id" "uuid" primary key default "extensions"."uuid_generate_v4"() not null,
  *   "name" text
  * );
  *
  * create table instruments (
  *   "id" "uuid" primary key default "extensions"."uuid_generate_v4"() not null,
  *   "name" text,
  *   "section_id" "uuid" references public.orchestral_sections on delete cascade
  * );
  *
  * with section as (
  *   insert into orchestral_sections (name)
  *   values ('woodwinds') returning id
  * )
  * insert into instruments (name, section_id) values
  * ('flute', (select id from section)),
  * ('clarinet', (select id from section)),
  * ('bassoon', (select id from section)),
  * ('piccolo', (select id from section));
  * ```
  *
  * @exampleResponse Querying referenced table with inner join
  * ```json
  * {
  *   "data": [
  *     {
  *       "name": "flute",
  *       "orchestral_sections": {"name": "woodwinds"}
  *     }
  *   ],
  *   "status": 200,
  *   "statusText": "OK"
  * }
  * ```
  *
  * @exampleDescription Switching schemas per query
  * In addition to setting the schema during initialization, you can also switch schemas on a per-query basis.
  * Make sure you've set up your [database privileges and API settings](/docs/guides/api/using-custom-schemas).
  *
  * @example Switching schemas per query
  * ```ts
  * const { data, error } = await supabase
  *   .schema('myschema')
  *   .from('mytable')
  *   .select()
  * ```
  *
  * @exampleSql Switching schemas per query
  * ```sql
  * create schema myschema;
  *
  * create table myschema.mytable (
  *   id uuid primary key default gen_random_uuid(),
  *   data text
  * );
  *
  * insert into myschema.mytable (data) values ('mydata');
  * ```
  *
  * @exampleResponse Switching schemas per query
  * ```json
  * {
  *   "data": [
  *     {
  *       "id": "4162e008-27b0-4c0f-82dc-ccaeee9a624d",
  *       "data": "mydata"
  *     }
  *   ],
  *   "status": 200,
  *   "statusText": "OK"
  * }
  * ```
  */
  select(columns, options2) {
    const { head: head2 = false, count } = options2 !== null && options2 !== void 0 ? options2 : {};
    const method = head2 ? "HEAD" : "GET";
    let quoted = false;
    const cleanedColumns = (columns !== null && columns !== void 0 ? columns : "*").split("").map((c) => {
      if (/\s/.test(c) && !quoted) return "";
      if (c === '"') quoted = !quoted;
      return c;
    }).join("");
    const { url, headers } = this.cloneRequestState();
    url.searchParams.set("select", cleanedColumns);
    if (count) headers.append("Prefer", `count=${count}`);
    return new PostgrestFilterBuilder({
      method,
      url,
      headers,
      schema: this.schema,
      fetch: this.fetch,
      urlLengthLimit: this.urlLengthLimit,
      retry: this.retry
    });
  }
  /**
  * Perform an INSERT into the table or view.
  *
  * By default, inserted rows are not returned. To return it, chain the call
  * with `.select()`.
  *
  * @param values - The values to insert. Pass an object to insert a single row
  * or an array to insert multiple rows.
  *
  * @param options - Named parameters
  *
  * @param options.count - Count algorithm to use to count inserted rows.
  *
  * `"exact"`: Exact but slow count algorithm. Performs a `COUNT(*)` under the
  * hood.
  *
  * `"planned"`: Approximated but fast count algorithm. Uses the Postgres
  * statistics under the hood.
  *
  * `"estimated"`: Uses exact count for low numbers and planned count for high
  * numbers.
  *
  * @param options.defaultToNull - Make missing fields default to `null`.
  * Otherwise, use the default value for the column. Only applies for bulk
  * inserts.
  *
  * @category Database
  *
  * @example Create a record
  * ```ts
  * const { error } = await supabase
  *   .from('countries')
  *   .insert({ id: 1, name: 'Mordor' })
  * ```
  *
  * @exampleSql Create a record
  * ```sql
  * create table
  *   countries (id int8 primary key, name text);
  * ```
  *
  * @exampleResponse Create a record
  * ```json
  * {
  *   "status": 201,
  *   "statusText": ""
  * }
  * ```
  *
  * @exampleDescription Handling errors
  * `error.hint` from Postgres often contains the actionable fix (e.g. `"Grant the required privileges to the current role with: GRANT INSERT ON public.countries TO anon;"` for a `42501` permission-denied error). Log the full `error` object so it isn't hidden behind `error.message`.
  *
  * @example Handling errors
  * ```js
  * const { error } = await supabase.from('countries').insert({ id: 1, name: 'Mordor' })
  * if (error) console.error(error)
  * ```
  *
  * @example Create a record and return it
  * ```ts
  * const { data, error } = await supabase
  *   .from('countries')
  *   .insert({ id: 1, name: 'Mordor' })
  *   .select()
  * ```
  *
  * @exampleSql Create a record and return it
  * ```sql
  * create table
  *   countries (id int8 primary key, name text);
  * ```
  *
  * @exampleResponse Create a record and return it
  * ```json
  * {
  *   "data": [
  *     {
  *       "id": 1,
  *       "name": "Mordor"
  *     }
  *   ],
  *   "status": 201,
  *   "statusText": ""
  * }
  * ```
  *
  * @exampleDescription Bulk create
  * A bulk create operation is handled in a single transaction.
  * If any of the inserts fail, none of the rows are inserted.
  *
  * @example Bulk create
  * ```ts
  * const { error } = await supabase
  *   .from('countries')
  *   .insert([
  *     { id: 1, name: 'Mordor' },
  *     { id: 1, name: 'The Shire' },
  *   ])
  * ```
  *
  * @exampleSql Bulk create
  * ```sql
  * create table
  *   countries (id int8 primary key, name text);
  * ```
  *
  * @exampleResponse Bulk create
  * ```json
  * {
  *   "error": {
  *     "code": "23505",
  *     "details": "Key (id)=(1) already exists.",
  *     "hint": null,
  *     "message": "duplicate key value violates unique constraint \"countries_pkey\""
  *   },
  *   "status": 409,
  *   "statusText": ""
  * }
  * ```
  */
  insert(values, { count, defaultToNull = true } = {}) {
    var _this$fetch;
    const method = "POST";
    const { url, headers } = this.cloneRequestState();
    if (count) headers.append("Prefer", `count=${count}`);
    if (!defaultToNull) headers.append("Prefer", `missing=default`);
    if (Array.isArray(values)) {
      const columns = values.reduce((acc, x2) => acc.concat(Object.keys(x2)), []);
      if (columns.length > 0) {
        const uniqueColumns = [...new Set(columns)].map((column) => `"${column}"`);
        url.searchParams.set("columns", uniqueColumns.join(","));
      }
    }
    return new PostgrestFilterBuilder({
      method,
      url,
      headers,
      schema: this.schema,
      body: values,
      fetch: (_this$fetch = this.fetch) !== null && _this$fetch !== void 0 ? _this$fetch : fetch,
      urlLengthLimit: this.urlLengthLimit,
      retry: this.retry
    });
  }
  /**
  * Perform an UPSERT on the table or view. Depending on the column(s) passed
  * to `onConflict`, `.upsert()` allows you to perform the equivalent of
  * `.insert()` if a row with the corresponding `onConflict` columns doesn't
  * exist, or if it does exist, perform an alternative action depending on
  * `ignoreDuplicates`.
  *
  * By default, upserted rows are not returned. To return it, chain the call
  * with `.select()`.
  *
  * @param values - The values to upsert with. Pass an object to upsert a
  * single row or an array to upsert multiple rows.
  *
  * @param options - Named parameters
  *
  * @param options.onConflict - Comma-separated UNIQUE column(s) to specify how
  * duplicate rows are determined. Two rows are duplicates if all the
  * `onConflict` columns are equal.
  *
  * @param options.ignoreDuplicates - If `true`, duplicate rows are ignored. If
  * `false`, duplicate rows are merged with existing rows.
  *
  * @param options.count - Count algorithm to use to count upserted rows.
  *
  * `"exact"`: Exact but slow count algorithm. Performs a `COUNT(*)` under the
  * hood.
  *
  * `"planned"`: Approximated but fast count algorithm. Uses the Postgres
  * statistics under the hood.
  *
  * `"estimated"`: Uses exact count for low numbers and planned count for high
  * numbers.
  *
  * @param options.defaultToNull - Make missing fields default to `null`.
  * Otherwise, use the default value for the column. This only applies when
  * inserting new rows, not when merging with existing rows under
  * `ignoreDuplicates: false`. This also only applies when doing bulk upserts.
  *
  * @example Upsert a single row using a unique key
  * ```ts
  * // Upserting a single row, overwriting based on the 'username' unique column
  * const { data, error } = await supabase
  *   .from('users')
  *   .upsert({ username: 'supabot' }, { onConflict: 'username' })
  *
  * // Example response:
  * // {
  * //   data: [
  * //     { id: 4, message: 'bar', username: 'supabot' }
  * //   ],
  * //   error: null
  * // }
  * ```
  *
  * @example Upsert with conflict resolution and exact row counting
  * ```ts
  * // Upserting and returning exact count
  * const { data, error, count } = await supabase
  *   .from('users')
  *   .upsert(
  *     {
  *       id: 3,
  *       message: 'foo',
  *       username: 'supabot'
  *     },
  *     {
  *       onConflict: 'username',
  *       count: 'exact'
  *     }
  *   )
  *
  * // Example response:
  * // {
  * //   data: [
  * //     {
  * //       id: 42,
  * //       handle: "saoirse",
  * //       display_name: "Saoirse"
  * //     }
  * //   ],
  * //   count: 1,
  * //   error: null
  * // }
  * ```
  *
  * @category Database
  *
  * @remarks
  * - Primary keys must be included in `values` to use upsert.
  *
  * @example Upsert your data
  * ```ts
  * const { data, error } = await supabase
  *   .from('instruments')
  *   .upsert({ id: 1, name: 'piano' })
  *   .select()
  * ```
  *
  * @exampleSql Upsert your data
  * ```sql
  * create table
  *   instruments (id int8 primary key, name text);
  *
  * insert into
  *   instruments (id, name)
  * values
  *   (1, 'harpsichord');
  * ```
  *
  * @exampleResponse Upsert your data
  * ```json
  * {
  *   "data": [
  *     {
  *       "id": 1,
  *       "name": "piano"
  *     }
  *   ],
  *   "status": 201,
  *   "statusText": ""
  * }
  * ```
  *
  * @exampleDescription Handling errors
  * `error.hint` from Postgres often contains the actionable fix (e.g. `"Grant the required privileges to the current role with: GRANT INSERT, UPDATE ON public.instruments TO anon;"` for a `42501` permission-denied error). Log the full `error` object so it isn't hidden behind `error.message`.
  *
  * @example Handling errors
  * ```js
  * const { data, error } = await supabase.from('instruments').upsert({ id: 1, name: 'piano' }).select()
  * if (error) console.error(error)
  * ```
  *
  * @example Bulk Upsert your data
  * ```ts
  * const { data, error } = await supabase
  *   .from('instruments')
  *   .upsert([
  *     { id: 1, name: 'piano' },
  *     { id: 2, name: 'harp' },
  *   ])
  *   .select()
  * ```
  *
  * @exampleSql Bulk Upsert your data
  * ```sql
  * create table
  *   instruments (id int8 primary key, name text);
  *
  * insert into
  *   instruments (id, name)
  * values
  *   (1, 'harpsichord');
  * ```
  *
  * @exampleResponse Bulk Upsert your data
  * ```json
  * {
  *   "data": [
  *     {
  *       "id": 1,
  *       "name": "piano"
  *     },
  *     {
  *       "id": 2,
  *       "name": "harp"
  *     }
  *   ],
  *   "status": 201,
  *   "statusText": ""
  * }
  * ```
  *
  * @exampleDescription Upserting into tables with constraints
  * In the following query, `upsert()` implicitly uses the `id`
  * (primary key) column to determine conflicts. If there is no existing
  * row with the same `id`, `upsert()` inserts a new row, which
  * will fail in this case as there is already a row with `handle` `"saoirse"`.
  * Using the `onConflict` option, you can instruct `upsert()` to use
  * another column with a unique constraint to determine conflicts.
  *
  * @example Upserting into tables with constraints
  * ```ts
  * const { data, error } = await supabase
  *   .from('users')
  *   .upsert({ id: 42, handle: 'saoirse', display_name: 'Saoirse' })
  *   .select()
  * ```
  *
  * @exampleSql Upserting into tables with constraints
  * ```sql
  * create table
  *   users (
  *     id int8 generated by default as identity primary key,
  *     handle text not null unique,
  *     display_name text
  *   );
  *
  * insert into
  *   users (id, handle, display_name)
  * values
  *   (1, 'saoirse', null);
  * ```
  *
  * @exampleResponse Upserting into tables with constraints
  * ```json
  * {
  *   "error": {
  *     "code": "23505",
  *     "details": "Key (handle)=(saoirse) already exists.",
  *     "hint": null,
  *     "message": "duplicate key value violates unique constraint \"users_handle_key\""
  *   },
  *   "status": 409,
  *   "statusText": ""
  * }
  * ```
  */
  upsert(values, { onConflict, ignoreDuplicates = false, count, defaultToNull = true } = {}) {
    var _this$fetch2;
    const method = "POST";
    const { url, headers } = this.cloneRequestState();
    headers.append("Prefer", `resolution=${ignoreDuplicates ? "ignore" : "merge"}-duplicates`);
    if (onConflict !== void 0) url.searchParams.set("on_conflict", onConflict);
    if (count) headers.append("Prefer", `count=${count}`);
    if (!defaultToNull) headers.append("Prefer", "missing=default");
    if (Array.isArray(values)) {
      const columns = values.reduce((acc, x2) => acc.concat(Object.keys(x2)), []);
      if (columns.length > 0) {
        const uniqueColumns = [...new Set(columns)].map((column) => `"${column}"`);
        url.searchParams.set("columns", uniqueColumns.join(","));
      }
    }
    return new PostgrestFilterBuilder({
      method,
      url,
      headers,
      schema: this.schema,
      body: values,
      fetch: (_this$fetch2 = this.fetch) !== null && _this$fetch2 !== void 0 ? _this$fetch2 : fetch,
      urlLengthLimit: this.urlLengthLimit,
      retry: this.retry
    });
  }
  /**
  * Perform an UPDATE on the table or view.
  *
  * By default, updated rows are not returned. To return it, chain the call
  * with `.select()` after filters.
  *
  * @param values - The values to update with
  *
  * @param options - Named parameters
  *
  * @param options.count - Count algorithm to use to count updated rows.
  *
  * `"exact"`: Exact but slow count algorithm. Performs a `COUNT(*)` under the
  * hood.
  *
  * `"planned"`: Approximated but fast count algorithm. Uses the Postgres
  * statistics under the hood.
  *
  * `"estimated"`: Uses exact count for low numbers and planned count for high
  * numbers.
  *
  * @category Database
  *
  * @remarks
  * - `update()` should always be combined with [Filters](/docs/reference/javascript/using-filters) to target the item(s) you wish to update.
  *
  * @example Updating your data
  * ```ts
  * const { error } = await supabase
  *   .from('instruments')
  *   .update({ name: 'piano' })
  *   .eq('id', 1)
  * ```
  *
  * @exampleSql Updating your data
  * ```sql
  * create table
  *   instruments (id int8 primary key, name text);
  *
  * insert into
  *   instruments (id, name)
  * values
  *   (1, 'harpsichord');
  * ```
  *
  * @exampleResponse Updating your data
  * ```json
  * {
  *   "status": 204,
  *   "statusText": ""
  * }
  * ```
  *
  * @exampleDescription Handling errors
  * `error.hint` from Postgres often contains the actionable fix (e.g. `"Grant the required privileges to the current role with: GRANT UPDATE ON public.instruments TO anon;"` for a `42501` permission-denied error). Log the full `error` object so it isn't hidden behind `error.message`.
  *
  * @example Handling errors
  * ```js
  * const { error } = await supabase.from('instruments').update({ name: 'piano' }).eq('id', 1)
  * if (error) console.error(error)
  * ```
  *
  * @example Update a record and return it
  * ```ts
  * const { data, error } = await supabase
  *   .from('instruments')
  *   .update({ name: 'piano' })
  *   .eq('id', 1)
  *   .select()
  * ```
  *
  * @exampleSql Update a record and return it
  * ```sql
  * create table
  *   instruments (id int8 primary key, name text);
  *
  * insert into
  *   instruments (id, name)
  * values
  *   (1, 'harpsichord');
  * ```
  *
  * @exampleResponse Update a record and return it
  * ```json
  * {
  *   "data": [
  *     {
  *       "id": 1,
  *       "name": "piano"
  *     }
  *   ],
  *   "status": 200,
  *   "statusText": "OK"
  * }
  * ```
  *
  * @exampleDescription Updating JSON data
  * Postgres offers some
  * [operators](/docs/guides/database/json#query-the-jsonb-data) for
  * working with JSON data. Currently, it is only possible to update the entire JSON document.
  *
  * @example Updating JSON data
  * ```ts
  * const { data, error } = await supabase
  *   .from('users')
  *   .update({
  *     address: {
  *       street: 'Melrose Place',
  *       postcode: 90210
  *     }
  *   })
  *   .eq('address->postcode', 90210)
  *   .select()
  * ```
  *
  * @exampleSql Updating JSON data
  * ```sql
  * create table
  *   users (
  *     id int8 primary key,
  *     name text,
  *     address jsonb
  *   );
  *
  * insert into
  *   users (id, name, address)
  * values
  *   (1, 'Michael', '{ "postcode": 90210 }');
  * ```
  *
  * @exampleResponse Updating JSON data
  * ```json
  * {
  *   "data": [
  *     {
  *       "id": 1,
  *       "name": "Michael",
  *       "address": {
  *         "street": "Melrose Place",
  *         "postcode": 90210
  *       }
  *     }
  *   ],
  *   "status": 200,
  *   "statusText": "OK"
  * }
  * ```
  */
  update(values, { count } = {}) {
    var _this$fetch3;
    const method = "PATCH";
    const { url, headers } = this.cloneRequestState();
    if (count) headers.append("Prefer", `count=${count}`);
    return new PostgrestFilterBuilder({
      method,
      url,
      headers,
      schema: this.schema,
      body: values,
      fetch: (_this$fetch3 = this.fetch) !== null && _this$fetch3 !== void 0 ? _this$fetch3 : fetch,
      urlLengthLimit: this.urlLengthLimit,
      retry: this.retry
    });
  }
  /**
  * Perform a DELETE on the table or view.
  *
  * By default, deleted rows are not returned. To return it, chain the call
  * with `.select()` after filters.
  *
  * @param options - Named parameters
  *
  * @param options.count - Count algorithm to use to count deleted rows.
  *
  * `"exact"`: Exact but slow count algorithm. Performs a `COUNT(*)` under the
  * hood.
  *
  * `"planned"`: Approximated but fast count algorithm. Uses the Postgres
  * statistics under the hood.
  *
  * `"estimated"`: Uses exact count for low numbers and planned count for high
  * numbers.
  *
  * @category Database
  *
  * @remarks
  * - `delete()` should always be combined with [filters](/docs/reference/javascript/using-filters) to target the item(s) you wish to delete.
  * - If you use `delete()` with filters and you have
  *   [RLS](/docs/learn/auth-deep-dive/auth-row-level-security) enabled, only
  *   rows visible through `SELECT` policies are deleted. Note that by default
  *   no rows are visible, so you need at least one `SELECT`/`ALL` policy that
  *   makes the rows visible.
  * - When using `delete().in()`, specify an array of values to target multiple rows with a single query. This is particularly useful for batch deleting entries that share common criteria, such as deleting users by their IDs. Ensure that the array you provide accurately represents all records you intend to delete to avoid unintended data removal.
  *
  * @example Delete a single record
  * ```ts
  * const response = await supabase
  *   .from('countries')
  *   .delete()
  *   .eq('id', 1)
  * ```
  *
  * @exampleSql Delete a single record
  * ```sql
  * create table
  *   countries (id int8 primary key, name text);
  *
  * insert into
  *   countries (id, name)
  * values
  *   (1, 'Mordor');
  * ```
  *
  * @exampleResponse Delete a single record
  * ```json
  * {
  *   "status": 204,
  *   "statusText": ""
  * }
  * ```
  *
  * @exampleDescription Handling errors
  * `error.hint` from Postgres often contains the actionable fix (e.g. `"Grant the required privileges to the current role with: GRANT DELETE ON public.countries TO anon;"` for a `42501` permission-denied error). Log the full `error` object so it isn't hidden behind `error.message`.
  *
  * @example Handling errors
  * ```js
  * const { error } = await supabase.from('countries').delete().eq('id', 1)
  * if (error) console.error(error)
  * ```
  *
  * @example Delete a record and return it
  * ```ts
  * const { data, error } = await supabase
  *   .from('countries')
  *   .delete()
  *   .eq('id', 1)
  *   .select()
  * ```
  *
  * @exampleSql Delete a record and return it
  * ```sql
  * create table
  *   countries (id int8 primary key, name text);
  *
  * insert into
  *   countries (id, name)
  * values
  *   (1, 'Mordor');
  * ```
  *
  * @exampleResponse Delete a record and return it
  * ```json
  * {
  *   "data": [
  *     {
  *       "id": 1,
  *       "name": "Mordor"
  *     }
  *   ],
  *   "status": 200,
  *   "statusText": "OK"
  * }
  * ```
  *
  * @example Delete multiple records
  * ```ts
  * const response = await supabase
  *   .from('countries')
  *   .delete()
  *   .in('id', [1, 2, 3])
  * ```
  *
  * @exampleSql Delete multiple records
  * ```sql
  * create table
  *   countries (id int8 primary key, name text);
  *
  * insert into
  *   countries (id, name)
  * values
  *   (1, 'Rohan'), (2, 'The Shire'), (3, 'Mordor');
  * ```
  *
  * @exampleResponse Delete multiple records
  * ```json
  * {
  *   "status": 204,
  *   "statusText": ""
  * }
  * ```
  */
  delete({ count } = {}) {
    var _this$fetch4;
    const method = "DELETE";
    const { url, headers } = this.cloneRequestState();
    if (count) headers.append("Prefer", `count=${count}`);
    return new PostgrestFilterBuilder({
      method,
      url,
      headers,
      schema: this.schema,
      fetch: (_this$fetch4 = this.fetch) !== null && _this$fetch4 !== void 0 ? _this$fetch4 : fetch,
      urlLengthLimit: this.urlLengthLimit,
      retry: this.retry
    });
  }
};
function toOpenApiError(body, statusText) {
  try {
    const parsed = JSON.parse(body);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      var _parsed$message, _parsed$details, _parsed$hint, _parsed$code;
      return new PostgrestError({
        message: String((_parsed$message = parsed.message) !== null && _parsed$message !== void 0 ? _parsed$message : body),
        details: (_parsed$details = parsed.details) !== null && _parsed$details !== void 0 ? _parsed$details : "",
        hint: (_parsed$hint = parsed.hint) !== null && _parsed$hint !== void 0 ? _parsed$hint : "",
        code: (_parsed$code = parsed.code) !== null && _parsed$code !== void 0 ? _parsed$code : ""
      });
    }
  } catch (_unused) {
  }
  return new PostgrestError({
    message: body || statusText,
    details: "",
    hint: "",
    code: ""
  });
}
function toTransportFailure(cause, status, statusText) {
  var _err$name;
  const err2 = cause;
  return {
    success: false,
    error: new PostgrestError({
      message: `${(_err$name = err2 === null || err2 === void 0 ? void 0 : err2.name) !== null && _err$name !== void 0 ? _err$name : "FetchError"}: ${err2 === null || err2 === void 0 ? void 0 : err2.message}`,
      details: "",
      hint: "",
      code: ""
    }),
    data: null,
    count: null,
    status,
    statusText
  };
}
function withTimeout(fetch$1, timeout) {
  if (timeout === void 0 || timeout <= 0) return fetch$1;
  return (input2, init) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);
    const existingSignal = init === null || init === void 0 ? void 0 : init.signal;
    if (existingSignal) {
      if (existingSignal.aborted) {
        clearTimeout(timeoutId);
        return fetch$1(input2, init);
      }
      const abortHandler = () => {
        clearTimeout(timeoutId);
        controller.abort();
      };
      existingSignal.addEventListener("abort", abortHandler, { once: true });
      return fetch$1(input2, _objectSpread2(_objectSpread2({}, init), {}, { signal: controller.signal })).finally(() => {
        clearTimeout(timeoutId);
        existingSignal.removeEventListener("abort", abortHandler);
      });
    }
    return fetch$1(input2, _objectSpread2(_objectSpread2({}, init), {}, { signal: controller.signal })).finally(() => clearTimeout(timeoutId));
  };
}
var PostgrestClient = class PostgrestClient2 {
  /**
  * Creates a PostgREST client.
  *
  * @param url - URL of the PostgREST endpoint
  * @param options - Named parameters
  * @param options.headers - Custom headers
  * @param options.schema - Postgres schema to switch to
  * @param options.fetch - Custom fetch
  * @param options.timeout - Optional timeout in milliseconds for all requests. When set, requests will automatically abort after this duration to prevent indefinite hangs.
  * @param options.urlLengthLimit - Maximum URL length in characters before warnings/errors are triggered. Defaults to 8000.
  * @param options.retry - Enable or disable automatic retries for transient errors.
  *   When enabled, idempotent requests (GET, HEAD, OPTIONS) that fail with network
  *   errors or HTTP 503/520 responses will be automatically retried up to 3 times
  *   with exponential backoff (1s, 2s, 4s). Defaults to `true`.
  * @param options.wrapFetch - Wraps every fetch this client uses, including a per-request
  *   `fetch` passed to `from()`, and is carried over to clients returned by `schema()`.
  *   Use it for headers or instrumentation that must reach every request regardless of
  *   which fetch performs it.
  * @example Using supabase-js (recommended)
  * ```ts
  * import { createClient } from '@supabase/supabase-js'
  *
  * const supabase = createClient('https://xyzcompany.supabase.co', 'your-publishable-key')
  * const { data, error } = await supabase.from('profiles').select('*')
  * ```
  *
  * @category Database
  *
  * @remarks
  * - A `timeout` option (in milliseconds) can be set to automatically abort requests that take too long.
  * - A `urlLengthLimit` option (default: 8000) can be set to control when URL length warnings are included in error messages for aborted requests.
  *
  * @example Standalone import for bundle-sensitive environments
  * ```ts
  * import { PostgrestClient } from '@supabase/postgrest-js'
  *
  * const postgrest = new PostgrestClient('https://xyzcompany.supabase.co/rest/v1', {
  *   headers: { apikey: 'your-publishable-key' },
  *   schema: 'public',
  *   timeout: 30000, // 30 second timeout
  * })
  * ```
  */
  constructor(url, { headers = {}, schema, fetch: fetch$1, timeout, urlLengthLimit = 8e3, retry, wrapFetch } = {}) {
    this.url = url;
    this.headers = new Headers(headers);
    this.schemaName = schema;
    this.urlLengthLimit = urlLengthLimit;
    this.timeout = timeout;
    this.wrapFetch = wrapFetch;
    this.baseFetch = fetch$1 !== null && fetch$1 !== void 0 ? fetch$1 : globalThis.fetch;
    this.fetch = this.baseFetch ? this.decorateFetch(this.baseFetch) : void 0;
    this.retry = retry;
  }
  /**
  * Applies the client's decorations to a fetch implementation: `wrapFetch`
  * first, then the timeout guard, so the timeout bounds the whole wrapped call.
  * The client-level fetch and every per-request `fetch` passed to `from()` go
  * through this.
  */
  decorateFetch(fetch$1) {
    return withTimeout(this.wrapFetch ? this.wrapFetch(fetch$1) : fetch$1, this.timeout);
  }
  from(relation, options2) {
    var _options$urlLengthLim, _options$retry;
    if (!relation || typeof relation !== "string" || relation.trim() === "") throw new Error("Invalid relation name: relation must be a non-empty string.");
    return new PostgrestQueryBuilder(new URL(`${this.url}/${relation}`), {
      headers: new Headers(this.headers),
      schema: this.schemaName,
      fetch: (options2 === null || options2 === void 0 ? void 0 : options2.fetch) ? this.decorateFetch(options2.fetch) : this.fetch,
      urlLengthLimit: (_options$urlLengthLim = options2 === null || options2 === void 0 ? void 0 : options2.urlLengthLimit) !== null && _options$urlLengthLim !== void 0 ? _options$urlLengthLim : this.urlLengthLimit,
      retry: (_options$retry = options2 === null || options2 === void 0 ? void 0 : options2.retry) !== null && _options$retry !== void 0 ? _options$retry : this.retry
    });
  }
  /**
  * Select a schema to query or perform an function (rpc) call.
  *
  * The schema needs to be on the list of exposed schemas inside Supabase.
  *
  * @param schema - The schema to query
  *
  * @category Database
  */
  schema(schema) {
    return new PostgrestClient2(this.url, {
      headers: this.headers,
      schema,
      fetch: this.baseFetch,
      timeout: this.timeout,
      wrapFetch: this.wrapFetch,
      urlLengthLimit: this.urlLengthLimit,
      retry: this.retry
    });
  }
  /**
  * Fetch the OpenAPI description PostgREST publishes for this client's schema.
  *
  * The document lists only the tables, views and functions the caller's role
  * holds privileges on; PostgREST applies that filtering server-side. The
  * schema is the one this client was created with, so call `.schema()` first
  * to describe a different one. Transient failures are retried according to
  * the client's `retry` option, like any other idempotent request.
  *
  * @example
  * ```ts
  * const { data, error } = await supabase.getOpenApiSpec()
  * ```
  *
  * @example Describe a schema other than the client default
  * ```ts
  * const { data, error } = await supabase.schema('billing').getOpenApiSpec()
  * ```
  *
  * @category Database
  */
  async getOpenApiSpec() {
    var _this = this;
    var _this$fetch;
    const headers = new Headers(_this.headers);
    headers.set("Accept", "application/openapi+json");
    if (_this.schemaName) headers.set("Accept-Profile", _this.schemaName);
    const requestHeaders = {};
    headers.forEach((value, key) => {
      requestHeaders[key] = value;
    });
    const fetchImpl = (_this$fetch = _this.fetch) !== null && _this$fetch !== void 0 ? _this$fetch : globalThis.fetch;
    let res;
    try {
      var _this$retry;
      res = await fetchWithRetry(fetchImpl, `${_this.url}/`, {
        method: "GET",
        headers: requestHeaders
      }, (_this$retry = _this.retry) !== null && _this$retry !== void 0 ? _this$retry : true);
    } catch (fetchError) {
      return toTransportFailure(fetchError, 0, "");
    }
    let body;
    try {
      body = await res.text();
    } catch (readError) {
      return toTransportFailure(readError, res.status, res.statusText);
    }
    if (res.ok) try {
      return {
        success: true,
        error: null,
        data: JSON.parse(body),
        count: null,
        status: res.status,
        statusText: res.statusText
      };
    } catch (_unused2) {
    }
    return {
      success: false,
      error: toOpenApiError(body, res.statusText),
      data: null,
      count: null,
      status: res.status,
      statusText: res.statusText
    };
  }
  /**
  * Perform a function call.
  *
  * @param fn - The function name to call
  * @param args - The arguments to pass to the function call
  * @param options - Named parameters
  * @param options.head - When set to `true`, `data` will not be returned.
  * Useful if you only need the count.
  * @param options.get - When set to `true`, the function will be called with
  * read-only access mode.
  * @param options.count - Count algorithm to use to count rows returned by the
  * function. Only applicable for [set-returning
  * functions](https://www.postgresql.org/docs/current/functions-srf.html).
  *
  * `"exact"`: Exact but slow count algorithm. Performs a `COUNT(*)` under the
  * hood.
  *
  * `"planned"`: Approximated but fast count algorithm. Uses the Postgres
  * statistics under the hood.
  *
  * `"estimated"`: Uses exact count for low numbers and planned count for high
  * numbers.
  *
  * @example
  * ```ts
  * // For cross-schema functions where type inference fails, use overrideTypes:
  * const { data } = await supabase
  *   .schema('schema_b')
  *   .rpc('function_a', {})
  *   .overrideTypes<{ id: string; user_id: string }[]>()
  * ```
  *
  * @category Database
  *
  * @example Call a Postgres function without arguments
  * ```ts
  * const { data, error } = await supabase.rpc('hello_world')
  * ```
  *
  * @exampleSql Call a Postgres function without arguments
  * ```sql
  * create function hello_world() returns text as $$
  *   select 'Hello world';
  * $$ language sql;
  * ```
  *
  * @exampleResponse Call a Postgres function without arguments
  * ```json
  * {
  *   "data": "Hello world",
  *   "status": 200,
  *   "statusText": "OK"
  * }
  * ```
  *
  * @example Call a Postgres function with arguments
  * ```ts
  * const { data, error } = await supabase.rpc('echo', { say: '👋' })
  * ```
  *
  * @exampleSql Call a Postgres function with arguments
  * ```sql
  * create function echo(say text) returns text as $$
  *   select say;
  * $$ language sql;
  * ```
  *
  * @exampleResponse Call a Postgres function with arguments
  * ```json
  *   {
  *     "data": "👋",
  *     "status": 200,
  *     "statusText": "OK"
  *   }
  *
  * ```
  *
  * @exampleDescription Bulk processing
  * You can process large payloads by passing in an array as an argument.
  *
  * @example Bulk processing
  * ```ts
  * const { data, error } = await supabase.rpc('add_one_each', { arr: [1, 2, 3] })
  * ```
  *
  * @exampleSql Bulk processing
  * ```sql
  * create function add_one_each(arr int[]) returns int[] as $$
  *   select array_agg(n + 1) from unnest(arr) as n;
  * $$ language sql;
  * ```
  *
  * @exampleResponse Bulk processing
  * ```json
  * {
  *   "data": [
  *     2,
  *     3,
  *     4
  *   ],
  *   "status": 200,
  *   "statusText": "OK"
  * }
  * ```
  *
  * @exampleDescription Call a Postgres function with filters
  * Postgres functions that return tables can also be combined with [Filters](/docs/reference/javascript/using-filters) and [Modifiers](/docs/reference/javascript/using-modifiers).
  *
  * @example Call a Postgres function with filters
  * ```ts
  * const { data, error } = await supabase
  *   .rpc('list_stored_countries')
  *   .eq('id', 1)
  *   .single()
  * ```
  *
  * @exampleSql Call a Postgres function with filters
  * ```sql
  * create table
  *   countries (id int8 primary key, name text);
  *
  * insert into
  *   countries (id, name)
  * values
  *   (1, 'Rohan'),
  *   (2, 'The Shire');
  *
  * create function list_stored_countries() returns setof countries as $$
  *   select * from countries;
  * $$ language sql;
  * ```
  *
  * @exampleResponse Call a Postgres function with filters
  * ```json
  * {
  *   "data": {
  *     "id": 1,
  *     "name": "Rohan"
  *   },
  *   "status": 200,
  *   "statusText": "OK"
  * }
  * ```
  *
  * @example Call a read-only Postgres function
  * ```ts
  * const { data, error } = await supabase.rpc('hello_world', undefined, { get: true })
  * ```
  *
  * @exampleSql Call a read-only Postgres function
  * ```sql
  * create function hello_world() returns text as $$
  *   select 'Hello world';
  * $$ language sql;
  * ```
  *
  * @exampleResponse Call a read-only Postgres function
  * ```json
  * {
  *   "data": "Hello world",
  *   "status": 200,
  *   "statusText": "OK"
  * }
  * ```
  */
  rpc(fn, args = {}, { head: head2 = false, get: get2 = false, count } = {}) {
    var _this$fetch2;
    let method;
    const url = new URL(`${this.url}/rpc/${fn}`);
    let body;
    const _isObject = (v) => v !== null && typeof v === "object" && (!Array.isArray(v) || v.some(_isObject));
    const _hasObjectArg = head2 && Object.values(args).some(_isObject);
    if (_hasObjectArg) {
      method = "POST";
      body = args;
    } else if (head2 || get2) {
      method = head2 ? "HEAD" : "GET";
      Object.entries(args).filter(([_, value]) => value !== void 0).map(([name, value]) => [name, Array.isArray(value) ? `{${value.join(",")}}` : `${value}`]).forEach(([name, value]) => {
        url.searchParams.append(name, value);
      });
    } else {
      method = "POST";
      body = args;
    }
    const headers = new Headers(this.headers);
    if (_hasObjectArg) headers.set("Prefer", count ? `count=${count},return=minimal` : "return=minimal");
    else if (count) headers.set("Prefer", `count=${count}`);
    return new PostgrestFilterBuilder({
      method,
      url,
      headers,
      schema: this.schemaName,
      body,
      fetch: (_this$fetch2 = this.fetch) !== null && _this$fetch2 !== void 0 ? _this$fetch2 : fetch,
      urlLengthLimit: this.urlLengthLimit,
      retry: this.retry
    });
  }
};

// node_modules/@supabase/realtime-js/dist/module/lib/websocket-factory.js
var WebSocketFactory = class {
  /**
   * Static-only utility – prevent instantiation.
   */
  constructor() {
  }
  static detectEnvironment() {
    var _a2;
    if (typeof WebSocket !== "undefined") {
      return { type: "native", wsConstructor: WebSocket };
    }
    const gt = globalThis;
    if (typeof globalThis !== "undefined" && typeof gt.WebSocket !== "undefined") {
      return { type: "native", wsConstructor: gt.WebSocket };
    }
    const gl = typeof global !== "undefined" ? global : void 0;
    if (gl && typeof gl.WebSocket !== "undefined") {
      return { type: "native", wsConstructor: gl.WebSocket };
    }
    if (typeof globalThis !== "undefined" && typeof gt.WebSocketPair !== "undefined" && typeof globalThis.WebSocket === "undefined") {
      return {
        type: "cloudflare",
        error: "Cloudflare Workers detected. WebSocket clients are not supported in Cloudflare Workers.",
        workaround: "Use Cloudflare Workers WebSocket API for server-side WebSocket handling, or deploy to a different runtime."
      };
    }
    if (typeof globalThis !== "undefined" && gt.EdgeRuntime || typeof navigator !== "undefined" && ((_a2 = navigator.userAgent) === null || _a2 === void 0 ? void 0 : _a2.includes("Vercel-Edge"))) {
      return {
        type: "unsupported",
        error: "Edge runtime detected (Vercel Edge/Netlify Edge). WebSockets are not supported in edge functions.",
        workaround: "Use serverless functions or a different deployment target for WebSocket functionality."
      };
    }
    const _process = globalThis["process"];
    if (_process) {
      const processVersions = _process["versions"];
      if (processVersions && processVersions["node"]) {
        return {
          type: "unsupported",
          error: "Node.js detected but native WebSocket not found.",
          workaround: "Ensure you are running Node.js 22+ or provide a WebSocket implementation via the transport option."
        };
      }
    }
    return {
      type: "unsupported",
      error: "Unknown JavaScript runtime without WebSocket support.",
      workaround: "Ensure you're running in a supported environment (browser, Node.js, Deno) or provide a custom WebSocket implementation."
    };
  }
  /**
   * Returns the best available WebSocket constructor for the current runtime.
   *
   * @category Realtime
   *
   * @example Example with error handling
   * ```ts
   * try {
   *   const WS = WebSocketFactory.getWebSocketConstructor()
   *   const socket = new WS('wss://example.com/socket')
   * } catch (error) {
   *   console.error('WebSocket not available in this environment.', error)
   * }
   * ```
   */
  static getWebSocketConstructor() {
    const env = this.detectEnvironment();
    if (env.wsConstructor) {
      return env.wsConstructor;
    }
    let errorMessage = env.error || "WebSocket not supported in this environment.";
    if (env.workaround) {
      errorMessage += `

Suggested solution: ${env.workaround}`;
    }
    throw new Error(errorMessage);
  }
  /**
   * Detects whether the runtime can establish WebSocket connections.
   *
   * @category Realtime
   *
   * @example Example in a Node.js script
   * ```ts
   * if (!WebSocketFactory.isWebSocketSupported()) {
   *   console.error('WebSockets are required for this script.')
   *   process.exitCode = 1
   * }
   * ```
   */
  static isWebSocketSupported() {
    try {
      const env = this.detectEnvironment();
      return env.type === "native";
    } catch (_a2) {
      return false;
    }
  }
};
var websocket_factory_default = WebSocketFactory;

// node_modules/@supabase/realtime-js/dist/module/lib/version.js
var version = "2.119.2";

// node_modules/@supabase/realtime-js/dist/module/lib/constants.js
var DEFAULT_VERSION = `realtime-js/${version}`;
var VSN_1_0_0 = "1.0.0";
var VSN_2_0_0 = "2.0.0";
var DEFAULT_VSN = VSN_2_0_0;
var DEFAULT_TIMEOUT = 1e4;
var DEFAULT_POSTGRES_CHANGES_WAIT_TIMEOUT = 15e3;
var POSTGRES_CHANGES_WAIT_ERROR_GRACE = 1e4;
var MAX_PUSH_BUFFER_SIZE = 100;
var CHANNEL_STATES = {
  closed: "closed",
  errored: "errored",
  joined: "joined",
  joining: "joining",
  leaving: "leaving"
};
var CHANNEL_EVENTS = {
  close: "phx_close",
  error: "phx_error",
  join: "phx_join",
  reply: "phx_reply",
  leave: "phx_leave",
  access_token: "access_token"
};
var CONNECTION_STATE = {
  connecting: "connecting",
  open: "open",
  closing: "closing",
  closed: "closed"
};

// node_modules/@supabase/realtime-js/dist/module/lib/serializer.js
var Serializer = class _Serializer {
  constructor(allowedMetadataKeys) {
    this.HEADER_LENGTH = 1;
    this.USER_BROADCAST_PUSH_META_LENGTH = 6;
    this.KINDS = { userBroadcastPush: 3, userBroadcast: 4 };
    this.BINARY_ENCODING = 0;
    this.JSON_ENCODING = 1;
    this.BROADCAST_EVENT = "broadcast";
    this.allowedMetadataKeys = _Serializer.DEFAULT_METADATA_KEYS;
    this.allowedMetadataKeys = allowedMetadataKeys !== null && allowedMetadataKeys !== void 0 ? allowedMetadataKeys : _Serializer.DEFAULT_METADATA_KEYS;
  }
  encode(msg, callback) {
    if (msg.event === this.BROADCAST_EVENT && !(msg.payload instanceof ArrayBuffer) && typeof msg.payload.event === "string") {
      return callback(this._binaryEncodeUserBroadcastPush(msg));
    }
    let payload = [msg.join_ref, msg.ref, msg.topic, msg.event, msg.payload];
    return callback(JSON.stringify(payload));
  }
  _binaryEncodeUserBroadcastPush(message) {
    var _a2;
    if (this._isArrayBuffer((_a2 = message.payload) === null || _a2 === void 0 ? void 0 : _a2.payload)) {
      return this._encodeBinaryUserBroadcastPush(message);
    } else {
      return this._encodeJsonUserBroadcastPush(message);
    }
  }
  _encodeBinaryUserBroadcastPush(message) {
    var _a2, _b2;
    const userPayload = (_b2 = (_a2 = message.payload) === null || _a2 === void 0 ? void 0 : _a2.payload) !== null && _b2 !== void 0 ? _b2 : new ArrayBuffer(0);
    return this._encodeUserBroadcastPush(message, this.BINARY_ENCODING, userPayload);
  }
  _encodeJsonUserBroadcastPush(message) {
    var _a2, _b2;
    const userPayload = (_b2 = (_a2 = message.payload) === null || _a2 === void 0 ? void 0 : _a2.payload) !== null && _b2 !== void 0 ? _b2 : {};
    const encoder = new TextEncoder();
    const encodedUserPayload = encoder.encode(JSON.stringify(userPayload)).buffer;
    return this._encodeUserBroadcastPush(message, this.JSON_ENCODING, encodedUserPayload);
  }
  _encodeUserBroadcastPush(message, encodingType, encodedPayload) {
    var _a2, _b2;
    const encoder = new TextEncoder();
    const topic = encoder.encode(message.topic);
    const ref = encoder.encode((_a2 = message.ref) !== null && _a2 !== void 0 ? _a2 : "");
    const joinRef = encoder.encode((_b2 = message.join_ref) !== null && _b2 !== void 0 ? _b2 : "");
    const userEvent = encoder.encode(message.payload.event);
    const rest = this.allowedMetadataKeys ? this._pick(message.payload, this.allowedMetadataKeys) : {};
    const metadata = encoder.encode(Object.keys(rest).length === 0 ? "" : JSON.stringify(rest));
    if (joinRef.length > 255) {
      throw new Error(`joinRef length ${joinRef.length} exceeds maximum of 255`);
    }
    if (ref.length > 255) {
      throw new Error(`ref length ${ref.length} exceeds maximum of 255`);
    }
    if (topic.length > 255) {
      throw new Error(`topic length ${topic.length} exceeds maximum of 255`);
    }
    if (userEvent.length > 255) {
      throw new Error(`userEvent length ${userEvent.length} exceeds maximum of 255`);
    }
    if (metadata.length > 255) {
      throw new Error(`metadata length ${metadata.length} exceeds maximum of 255`);
    }
    const metaLength = this.USER_BROADCAST_PUSH_META_LENGTH + joinRef.length + ref.length + topic.length + userEvent.length + metadata.length;
    const header = new ArrayBuffer(this.HEADER_LENGTH + metaLength);
    const view = new DataView(header);
    const bytes = new Uint8Array(header);
    let offset = 0;
    view.setUint8(offset++, this.KINDS.userBroadcastPush);
    view.setUint8(offset++, joinRef.length);
    view.setUint8(offset++, ref.length);
    view.setUint8(offset++, topic.length);
    view.setUint8(offset++, userEvent.length);
    view.setUint8(offset++, metadata.length);
    view.setUint8(offset++, encodingType);
    bytes.set(joinRef, offset);
    offset += joinRef.length;
    bytes.set(ref, offset);
    offset += ref.length;
    bytes.set(topic, offset);
    offset += topic.length;
    bytes.set(userEvent, offset);
    offset += userEvent.length;
    bytes.set(metadata, offset);
    offset += metadata.length;
    var combined = new Uint8Array(header.byteLength + encodedPayload.byteLength);
    combined.set(new Uint8Array(header), 0);
    combined.set(new Uint8Array(encodedPayload), header.byteLength);
    return combined.buffer;
  }
  decode(rawPayload, callback) {
    if (this._isArrayBuffer(rawPayload)) {
      let result = this._binaryDecode(rawPayload);
      return callback(result);
    }
    if (typeof rawPayload === "string") {
      const jsonPayload = JSON.parse(rawPayload);
      const [join_ref, ref, topic, event, payload] = jsonPayload;
      return callback({ join_ref, ref, topic, event, payload });
    }
    return callback({});
  }
  _binaryDecode(buffer) {
    const view = new DataView(buffer);
    const kind = view.getUint8(0);
    const decoder = new TextDecoder();
    switch (kind) {
      case this.KINDS.userBroadcast:
        return this._decodeUserBroadcast(buffer, view, decoder);
    }
  }
  _decodeUserBroadcast(buffer, view, decoder) {
    const topicSize = view.getUint8(1);
    const userEventSize = view.getUint8(2);
    const metadataSize = view.getUint8(3);
    const payloadEncoding = view.getUint8(4);
    let offset = this.HEADER_LENGTH + 4;
    const topic = decoder.decode(buffer.slice(offset, offset + topicSize));
    offset = offset + topicSize;
    const userEvent = decoder.decode(buffer.slice(offset, offset + userEventSize));
    offset = offset + userEventSize;
    const metadata = decoder.decode(buffer.slice(offset, offset + metadataSize));
    offset = offset + metadataSize;
    const payload = buffer.slice(offset, buffer.byteLength);
    const parsedPayload = payloadEncoding === this.JSON_ENCODING ? JSON.parse(decoder.decode(payload)) : payload;
    const data = {
      type: this.BROADCAST_EVENT,
      event: userEvent,
      payload: parsedPayload
    };
    if (metadataSize > 0) {
      data["meta"] = JSON.parse(metadata);
    }
    return { join_ref: null, ref: null, topic, event: this.BROADCAST_EVENT, payload: data };
  }
  _isArrayBuffer(buffer) {
    var _a2;
    return buffer instanceof ArrayBuffer || ((_a2 = buffer === null || buffer === void 0 ? void 0 : buffer.constructor) === null || _a2 === void 0 ? void 0 : _a2.name) === "ArrayBuffer";
  }
  _pick(obj, keys) {
    if (!obj || typeof obj !== "object") {
      return {};
    }
    return Object.fromEntries(Object.entries(obj).filter(([key]) => keys.includes(key)));
  }
};
Serializer.DEFAULT_METADATA_KEYS = ["persist"];
var serializer_default = Serializer;

// node_modules/@supabase/realtime-js/dist/module/lib/transformers.js
var PostgresTypes;
(function(PostgresTypes2) {
  PostgresTypes2["abstime"] = "abstime";
  PostgresTypes2["bool"] = "bool";
  PostgresTypes2["date"] = "date";
  PostgresTypes2["daterange"] = "daterange";
  PostgresTypes2["float4"] = "float4";
  PostgresTypes2["float8"] = "float8";
  PostgresTypes2["int2"] = "int2";
  PostgresTypes2["int4"] = "int4";
  PostgresTypes2["int4range"] = "int4range";
  PostgresTypes2["int8"] = "int8";
  PostgresTypes2["int8range"] = "int8range";
  PostgresTypes2["json"] = "json";
  PostgresTypes2["jsonb"] = "jsonb";
  PostgresTypes2["money"] = "money";
  PostgresTypes2["numeric"] = "numeric";
  PostgresTypes2["oid"] = "oid";
  PostgresTypes2["reltime"] = "reltime";
  PostgresTypes2["text"] = "text";
  PostgresTypes2["time"] = "time";
  PostgresTypes2["timestamp"] = "timestamp";
  PostgresTypes2["timestamptz"] = "timestamptz";
  PostgresTypes2["timetz"] = "timetz";
  PostgresTypes2["tsrange"] = "tsrange";
  PostgresTypes2["tstzrange"] = "tstzrange";
})(PostgresTypes || (PostgresTypes = {}));
var convertChangeData = (columns, record, options2 = {}) => {
  var _a2;
  const skipTypes = (_a2 = options2.skipTypes) !== null && _a2 !== void 0 ? _a2 : [];
  if (!record) {
    return {};
  }
  return Object.keys(record).reduce((acc, rec_key) => {
    acc[rec_key] = convertColumn(rec_key, columns, record, skipTypes);
    return acc;
  }, {});
};
var convertColumn = (columnName, columns, record, skipTypes) => {
  const column = columns.find((x2) => x2.name === columnName);
  const colType = column === null || column === void 0 ? void 0 : column.type;
  const value = record[columnName];
  if (colType && !skipTypes.includes(colType)) {
    return convertCell(colType, value);
  }
  return noop(value);
};
var convertCell = (type, value) => {
  if (type.charAt(0) === "_") {
    const dataType = type.slice(1, type.length);
    return toArray(value, dataType);
  }
  switch (type) {
    case PostgresTypes.bool:
      return toBoolean(value);
    case PostgresTypes.float4:
    case PostgresTypes.float8:
    case PostgresTypes.int2:
    case PostgresTypes.int4:
    case PostgresTypes.int8:
    case PostgresTypes.numeric:
    case PostgresTypes.oid:
      return toNumber(value);
    case PostgresTypes.json:
    case PostgresTypes.jsonb:
      return toJson(value);
    case PostgresTypes.timestamp:
      return toTimestampString(value);
    // Format to be consistent with PostgREST
    case PostgresTypes.abstime:
    // To allow users to cast it based on Timezone
    case PostgresTypes.date:
    // To allow users to cast it based on Timezone
    case PostgresTypes.daterange:
    case PostgresTypes.int4range:
    case PostgresTypes.int8range:
    case PostgresTypes.money:
    case PostgresTypes.reltime:
    // To allow users to cast it based on Timezone
    case PostgresTypes.text:
    case PostgresTypes.time:
    // To allow users to cast it based on Timezone
    case PostgresTypes.timestamptz:
    // To allow users to cast it based on Timezone
    case PostgresTypes.timetz:
    // To allow users to cast it based on Timezone
    case PostgresTypes.tsrange:
    case PostgresTypes.tstzrange:
      return noop(value);
    default:
      return noop(value);
  }
};
var noop = (value) => {
  return value;
};
var toBoolean = (value) => {
  switch (value) {
    case "t":
      return true;
    case "f":
      return false;
    default:
      return value;
  }
};
var toNumber = (value) => {
  if (typeof value === "string") {
    const parsedValue = parseFloat(value);
    if (!Number.isNaN(parsedValue)) {
      return parsedValue;
    }
  }
  return value;
};
var toJson = (value) => {
  if (typeof value === "string") {
    try {
      return JSON.parse(value);
    } catch (_a2) {
      return value;
    }
  }
  return value;
};
var toArray = (value, type) => {
  if (typeof value !== "string") {
    return value;
  }
  const lastIdx = value.length - 1;
  const closeBrace = value[lastIdx];
  const openBrace = value[0];
  if (openBrace === "{" && closeBrace === "}") {
    let arr;
    const valTrim = value.slice(1, lastIdx);
    try {
      arr = JSON.parse("[" + valTrim + "]");
    } catch (_) {
      arr = valTrim ? valTrim.split(",") : [];
    }
    return arr.map((val) => convertCell(type, val));
  }
  return value;
};
var toTimestampString = (value) => {
  if (typeof value === "string") {
    return value.replace(" ", "T");
  }
  return value;
};
var httpEndpointURL = (socketUrl) => {
  const wsUrl = new URL(socketUrl);
  wsUrl.protocol = wsUrl.protocol.replace(/^ws/i, "http");
  wsUrl.pathname = wsUrl.pathname.replace(/\/+$/, "").replace(/\/socket\/websocket$/i, "").replace(/\/socket$/i, "").replace(/\/websocket$/i, "");
  if (wsUrl.pathname === "" || wsUrl.pathname === "/") {
    wsUrl.pathname = "/api/broadcast";
  } else {
    wsUrl.pathname = wsUrl.pathname + "/api/broadcast";
  }
  return wsUrl.href;
};

// node_modules/@supabase/phoenix/priv/static/phoenix.mjs
var closure = (value) => {
  if (typeof value === "function") {
    return (
      /** @type {() => T} */
      value
    );
  } else {
    let closure2 = function() {
      return value;
    };
    return closure2;
  }
};
var globalSelf = typeof self !== "undefined" ? self : null;
var phxWindow = typeof window !== "undefined" ? window : null;
var global2 = globalSelf || phxWindow || globalThis;
var DEFAULT_VSN2 = "2.0.0";
var DEFAULT_TIMEOUT2 = 1e4;
var WS_CLOSE_NORMAL = 1e3;
var MAX_LONGPOLL_BATCH_SIZE = 100;
var SOCKET_STATES = (
  /** @type {const} */
  { connecting: 0, open: 1, closing: 2, closed: 3 }
);
var CHANNEL_STATES2 = (
  /** @type {const} */
  {
    closed: "closed",
    errored: "errored",
    joined: "joined",
    joining: "joining",
    leaving: "leaving"
  }
);
var CHANNEL_EVENTS2 = (
  /** @type {const} */
  {
    close: "phx_close",
    error: "phx_error",
    join: "phx_join",
    reply: "phx_reply",
    leave: "phx_leave"
  }
);
var TRANSPORTS = (
  /** @type {const} */
  {
    longpoll: "longpoll",
    websocket: "websocket"
  }
);
var XHR_STATES = (
  /** @type {const} */
  {
    complete: 4
  }
);
var AUTH_TOKEN_PREFIX = "base64url.bearer.phx.";
var Push = class {
  /**
   * Initializes the Push
   * @param {Channel} channel - The Channel
   * @param {ChannelEvent} event - The event, for example `"phx_join"`
   * @param {() => Record<string, unknown>} payload - The payload, for example `{user_id: 123}`
   * @param {number} timeout - The push timeout in milliseconds
   */
  constructor(channel, event, payload, timeout) {
    this.channel = channel;
    this.event = event;
    this.payload = payload || function() {
      return {};
    };
    this.receivedResp = null;
    this.timeout = timeout;
    this.timeoutTimer = null;
    this.recHooks = [];
    this.sent = false;
    this.ref = void 0;
  }
  /**
   *
   * @param {number} timeout
   */
  resend(timeout) {
    this.timeout = timeout;
    this.reset();
    this.send();
  }
  /**
   *
   */
  send() {
    if (this.hasReceived("timeout")) {
      return;
    }
    this.startTimeout();
    this.sent = true;
    this.channel.socket.push({
      topic: this.channel.topic,
      event: this.event,
      payload: this.payload(),
      ref: this.ref,
      join_ref: this.channel.joinRef()
    });
  }
  /**
   *
   * @param {string} status
   * @param {(response: any) => void} callback
   */
  receive(status, callback) {
    if (this.hasReceived(status)) {
      callback(this.receivedResp.response);
    }
    this.recHooks.push({ status, callback });
    return this;
  }
  reset() {
    this.cancelRefEvent();
    this.ref = null;
    this.refEvent = null;
    this.receivedResp = null;
    this.sent = false;
  }
  destroy() {
    this.cancelRefEvent();
    this.cancelTimeout();
  }
  /**
   * @private
   */
  matchReceive({ status, response, _ref }) {
    this.recHooks.filter((h) => h.status === status).forEach((h) => h.callback(response));
  }
  /**
   * @private
   */
  cancelRefEvent() {
    if (!this.refEvent) {
      return;
    }
    this.channel.off(this.refEvent);
  }
  cancelTimeout() {
    clearTimeout(this.timeoutTimer);
    this.timeoutTimer = null;
  }
  startTimeout() {
    if (this.timeoutTimer) {
      this.cancelTimeout();
    }
    this.ref = this.channel.socket.makeRef();
    this.refEvent = this.channel.replyEventName(this.ref);
    this.channel.on(this.refEvent, (payload) => {
      this.cancelRefEvent();
      this.cancelTimeout();
      this.receivedResp = payload;
      this.matchReceive(payload);
    });
    this.timeoutTimer = setTimeout(() => {
      this.trigger("timeout", {});
    }, this.timeout);
  }
  /**
   * @private
   */
  hasReceived(status) {
    return this.receivedResp && this.receivedResp.status === status;
  }
  trigger(status, response) {
    this.channel.trigger(this.refEvent, { status, response });
  }
};
var Timer = class {
  /**
  * @param {() => void} callback
  * @param {(tries: number) => number} timerCalc
  */
  constructor(callback, timerCalc) {
    this.callback = callback;
    this.timerCalc = timerCalc;
    this.timer = void 0;
    this.tries = 0;
  }
  reset() {
    this.tries = 0;
    clearTimeout(this.timer);
  }
  /**
   * Cancels any previous scheduleTimeout and schedules callback
   */
  scheduleTimeout() {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.tries = this.tries + 1;
      this.callback();
    }, this.timerCalc(this.tries + 1));
  }
};
var Channel = class {
  /**
   * @param {string} topic
   * @param {Params | (() => Params)} params
   * @param {Socket} socket
   */
  constructor(topic, params, socket) {
    this.state = CHANNEL_STATES2.closed;
    this.topic = topic;
    this.params = closure(params || {});
    this.socket = socket;
    this.bindings = [];
    this.bindingRef = 0;
    this.timeout = this.socket.timeout;
    this.joinedOnce = false;
    this.joinPush = new Push(this, CHANNEL_EVENTS2.join, this.params, this.timeout);
    this.pushBuffer = [];
    this.stateChangeRefs = [];
    this.rejoinTimer = new Timer(() => {
      if (this.socket.isConnected()) {
        this.rejoin();
      }
    }, this.socket.rejoinAfterMs);
    this.stateChangeRefs.push(this.socket.onError(() => this.rejoinTimer.reset()));
    this.stateChangeRefs.push(
      this.socket.onOpen(() => {
        this.rejoinTimer.reset();
        if (this.isErrored()) {
          this.rejoin();
        }
      })
    );
    this.joinPush.receive("ok", () => {
      this.state = CHANNEL_STATES2.joined;
      this.rejoinTimer.reset();
      this.pushBuffer.forEach((pushEvent) => pushEvent.send());
      this.pushBuffer = [];
    });
    this.joinPush.receive("error", (reason) => {
      this.state = CHANNEL_STATES2.errored;
      if (this.socket.hasLogger()) this.socket.log("channel", `error ${this.topic}`, reason);
      if (this.socket.isConnected()) {
        this.rejoinTimer.scheduleTimeout();
      }
    });
    this.onClose(() => {
      this.rejoinTimer.reset();
      if (this.socket.hasLogger()) this.socket.log("channel", `close ${this.topic}`);
      this.state = CHANNEL_STATES2.closed;
      this.socket.remove(this);
    });
    this.onError((reason) => {
      if (this.socket.hasLogger()) this.socket.log("channel", `error ${this.topic}`, reason);
      if (this.isJoining()) {
        this.joinPush.reset();
      }
      this.state = CHANNEL_STATES2.errored;
      if (this.socket.isConnected()) {
        this.rejoinTimer.scheduleTimeout();
      }
    });
    this.joinPush.receive("timeout", () => {
      if (this.socket.hasLogger()) this.socket.log("channel", `timeout ${this.topic}`, this.joinPush.timeout);
      let leavePush = new Push(this, CHANNEL_EVENTS2.leave, closure({}), this.timeout);
      leavePush.send();
      this.state = CHANNEL_STATES2.errored;
      this.joinPush.reset();
      if (this.socket.isConnected()) {
        this.rejoinTimer.scheduleTimeout();
      }
    });
    this.on(CHANNEL_EVENTS2.reply, (payload, ref) => {
      this.trigger(this.replyEventName(ref), payload);
    });
  }
  /**
   * Join the channel
   * @param {number} timeout
   * @returns {Push}
   */
  join(timeout = this.timeout) {
    if (this.joinedOnce) {
      throw new Error("tried to join multiple times. 'join' can only be called a single time per channel instance");
    } else {
      this.timeout = timeout;
      this.joinedOnce = true;
      this.rejoin();
      return this.joinPush;
    }
  }
  /**
   * Teardown the channel.
   *
   * Destroys and stops related timers.
   */
  teardown() {
    this.pushBuffer.forEach((push) => push.destroy());
    this.pushBuffer = [];
    this.rejoinTimer.reset();
    this.joinPush.destroy();
    this.state = CHANNEL_STATES2.closed;
    this.bindings = [];
  }
  /**
   * Hook into channel close
   * @param {ChannelBindingCallback} callback
   */
  onClose(callback) {
    this.on(CHANNEL_EVENTS2.close, callback);
  }
  /**
   * Hook into channel errors
   * @param {ChannelOnErrorCallback} callback
   * @return {number}
   */
  onError(callback) {
    return this.on(CHANNEL_EVENTS2.error, (reason) => callback(reason));
  }
  /**
   * Subscribes on channel events
   *
   * Subscription returns a ref counter, which can be used later to
   * unsubscribe the exact event listener
   *
   * @example
   * const ref1 = channel.on("event", do_stuff)
   * const ref2 = channel.on("event", do_other_stuff)
   * channel.off("event", ref1)
   * // Since unsubscription, do_stuff won't fire,
   * // while do_other_stuff will keep firing on the "event"
   *
   * @param {string} event
   * @param {ChannelBindingCallback} callback
   * @returns {number} ref
   */
  on(event, callback) {
    let ref = this.bindingRef++;
    this.bindings.push({ event, ref, callback });
    return ref;
  }
  /**
   * Unsubscribes off of channel events
   *
   * Use the ref returned from a channel.on() to unsubscribe one
   * handler, or pass nothing for the ref to unsubscribe all
   * handlers for the given event.
   *
   * @example
   * // Unsubscribe the do_stuff handler
   * const ref1 = channel.on("event", do_stuff)
   * channel.off("event", ref1)
   *
   * // Unsubscribe all handlers from event
   * channel.off("event")
   *
   * @param {string} event
   * @param {number} [ref]
   */
  off(event, ref) {
    this.bindings = this.bindings.filter((bind) => {
      return !(bind.event === event && (typeof ref === "undefined" || ref === bind.ref));
    });
  }
  /**
   * @private
   */
  canPush() {
    return this.socket.isConnected() && this.isJoined();
  }
  /**
   * Sends a message `event` to phoenix with the payload `payload`.
   * Phoenix receives this in the `handle_in(event, payload, socket)`
   * function. if phoenix replies or it times out (default 10000ms),
   * then optionally the reply can be received.
   *
   * @example
   * channel.push("event")
   *   .receive("ok", payload => console.log("phoenix replied:", payload))
   *   .receive("error", err => console.log("phoenix errored", err))
   *   .receive("timeout", () => console.log("timed out pushing"))
   * @param {string} event
   * @param {Object} payload
   * @param {number} [timeout]
   * @returns {Push}
   */
  push(event, payload, timeout = this.timeout) {
    payload = payload || {};
    if (!this.joinedOnce) {
      throw new Error(`tried to push '${event}' to '${this.topic}' before joining. Use channel.join() before pushing events`);
    }
    let pushEvent = new Push(this, event, function() {
      return payload;
    }, timeout);
    if (this.canPush()) {
      pushEvent.send();
    } else {
      pushEvent.startTimeout();
      this.pushBuffer.push(pushEvent);
    }
    return pushEvent;
  }
  /** Leaves the channel
   *
   * Unsubscribes from server events, and
   * instructs channel to terminate on server
   *
   * Triggers onClose() hooks
   *
   * To receive leave acknowledgements, use the `receive`
   * hook to bind to the server ack, ie:
   *
   * @example
   * channel.leave().receive("ok", () => alert("left!") )
   *
   * @param {number} timeout
   * @returns {Push}
   */
  leave(timeout = this.timeout) {
    this.rejoinTimer.reset();
    this.joinPush.cancelTimeout();
    this.state = CHANNEL_STATES2.leaving;
    let onClose = () => {
      if (this.socket.hasLogger()) this.socket.log("channel", `leave ${this.topic}`);
      this.trigger(CHANNEL_EVENTS2.close, "leave");
    };
    let leavePush = new Push(this, CHANNEL_EVENTS2.leave, closure({}), timeout);
    leavePush.receive("ok", () => onClose()).receive("timeout", () => onClose());
    leavePush.send();
    if (!this.canPush()) {
      leavePush.trigger("ok", {});
    }
    return leavePush;
  }
  /**
   * Overridable message hook
   *
   * Receives all events for specialized message handling
   * before dispatching to the channel callbacks.
   *
   * Must return the payload, modified or unmodified
   * @type{ChannelOnMessage}
   */
  onMessage(_event, payload, _ref) {
    return payload;
  }
  /**
   * Overridable filter hook
   *
   * If this function returns `true`, `binding`'s callback will be called.
   *
   * @type{ChannelFilterBindings}
   */
  filterBindings(_binding, _payload, _ref) {
    return true;
  }
  isMember(topic, event, payload, joinRef) {
    if (this.topic !== topic) {
      return false;
    }
    if (joinRef && joinRef !== this.joinRef()) {
      if (this.socket.hasLogger()) this.socket.log("channel", "dropping outdated message", { topic, event, payload, joinRef });
      return false;
    } else {
      return true;
    }
  }
  joinRef() {
    return this.joinPush.ref;
  }
  /**
   * @private
   */
  rejoin(timeout = this.timeout) {
    if (this.isLeaving()) {
      return;
    }
    this.socket.leaveOpenTopic(this.topic);
    this.state = CHANNEL_STATES2.joining;
    this.joinPush.resend(timeout);
  }
  /**
   * @param {string} event
   * @param {unknown} [payload]
   * @param {?string} [ref]
   * @param {?string} [joinRef]
   */
  trigger(event, payload, ref, joinRef) {
    let handledPayload = this.onMessage(event, payload, ref, joinRef);
    if (payload && !handledPayload) {
      throw new Error("channel onMessage callbacks must return the payload, modified or unmodified");
    }
    let eventBindings = this.bindings.filter((bind) => bind.event === event && this.filterBindings(bind, payload, ref));
    for (let i2 = 0; i2 < eventBindings.length; i2++) {
      let bind = eventBindings[i2];
      bind.callback(handledPayload, ref, joinRef || this.joinRef());
    }
  }
  /**
  * @param {string} ref
  */
  replyEventName(ref) {
    return `chan_reply_${ref}`;
  }
  isClosed() {
    return this.state === CHANNEL_STATES2.closed;
  }
  isErrored() {
    return this.state === CHANNEL_STATES2.errored;
  }
  isJoined() {
    return this.state === CHANNEL_STATES2.joined;
  }
  isJoining() {
    return this.state === CHANNEL_STATES2.joining;
  }
  isLeaving() {
    return this.state === CHANNEL_STATES2.leaving;
  }
};
var Ajax = class {
  static request(method, endPoint, headers, body, timeout, ontimeout, callback) {
    if (global2.XDomainRequest) {
      let req = new global2.XDomainRequest();
      return this.xdomainRequest(req, method, endPoint, body, timeout, ontimeout, callback);
    } else if (global2.XMLHttpRequest) {
      let req = new global2.XMLHttpRequest();
      return this.xhrRequest(req, method, endPoint, headers, body, timeout, ontimeout, callback);
    } else if (global2.fetch && global2.AbortController) {
      return this.fetchRequest(method, endPoint, headers, body, timeout, ontimeout, callback);
    } else {
      throw new Error("No suitable XMLHttpRequest implementation found");
    }
  }
  static fetchRequest(method, endPoint, headers, body, timeout, ontimeout, callback) {
    let options2 = {
      method,
      headers,
      body
    };
    let controller = null;
    if (timeout) {
      controller = new AbortController();
      const _timeoutId = setTimeout(() => controller.abort(), timeout);
      options2.signal = controller.signal;
    }
    global2.fetch(endPoint, options2).then((response) => response.text()).then((data) => this.parseJSON(data)).then((data) => callback && callback(data)).catch((err2) => {
      if (err2.name === "AbortError" && ontimeout) {
        ontimeout();
      } else {
        callback && callback(null);
      }
    });
    return controller;
  }
  static xdomainRequest(req, method, endPoint, body, timeout, ontimeout, callback) {
    req.timeout = timeout;
    req.open(method, endPoint);
    req.onload = () => {
      let response = this.parseJSON(req.responseText);
      callback && callback(response);
    };
    if (ontimeout) {
      req.ontimeout = ontimeout;
    }
    req.onprogress = () => {
    };
    req.send(body);
    return req;
  }
  static xhrRequest(req, method, endPoint, headers, body, timeout, ontimeout, callback) {
    req.open(method, endPoint, true);
    req.timeout = timeout;
    for (let [key, value] of Object.entries(headers)) {
      req.setRequestHeader(key, value);
    }
    req.onerror = () => callback && callback(null);
    req.onreadystatechange = () => {
      if (req.readyState === XHR_STATES.complete && callback) {
        let response = this.parseJSON(req.responseText);
        callback(response);
      }
    };
    if (ontimeout) {
      req.ontimeout = ontimeout;
    }
    req.send(body);
    return req;
  }
  static parseJSON(resp) {
    if (!resp || resp === "") {
      return null;
    }
    try {
      return JSON.parse(resp);
    } catch {
      console && console.log("failed to parse JSON response", resp);
      return null;
    }
  }
  static serialize(obj, parentKey) {
    let queryStr = [];
    for (var key in obj) {
      if (!Object.prototype.hasOwnProperty.call(obj, key)) {
        continue;
      }
      let paramKey = parentKey ? `${parentKey}[${key}]` : key;
      let paramVal = obj[key];
      if (typeof paramVal === "object") {
        queryStr.push(this.serialize(paramVal, paramKey));
      } else {
        queryStr.push(encodeURIComponent(paramKey) + "=" + encodeURIComponent(paramVal));
      }
    }
    return queryStr.join("&");
  }
  static appendParams(url, params) {
    if (Object.keys(params).length === 0) {
      return url;
    }
    let prefix = url.match(/\?/) ? "&" : "?";
    return `${url}${prefix}${this.serialize(params)}`;
  }
};
var arrayBufferToBase64 = (buffer) => {
  let binary = "";
  let bytes = new Uint8Array(buffer);
  let len = bytes.byteLength;
  for (let i2 = 0; i2 < len; i2++) {
    binary += String.fromCharCode(bytes[i2]);
  }
  return btoa(binary);
};
var LongPoll = class {
  constructor(endPoint, protocols) {
    if (protocols && protocols.length === 2 && protocols[1].startsWith(AUTH_TOKEN_PREFIX)) {
      this.authToken = atob(protocols[1].slice(AUTH_TOKEN_PREFIX.length));
    }
    this.endPoint = null;
    this.token = null;
    this.skipHeartbeat = true;
    this.reqs = /* @__PURE__ */ new Set();
    this.awaitingBatchAck = false;
    this.currentBatch = null;
    this.currentBatchTimer = null;
    this.batchBuffer = [];
    this.onopen = function() {
    };
    this.onerror = function() {
    };
    this.onmessage = function() {
    };
    this.onclose = function() {
    };
    this.pollEndpoint = this.normalizeEndpoint(endPoint);
    this.readyState = SOCKET_STATES.connecting;
    setTimeout(() => this.poll(), 0);
  }
  normalizeEndpoint(endPoint) {
    return endPoint.replace("ws://", "http://").replace("wss://", "https://").replace(new RegExp("(.*)/" + TRANSPORTS.websocket), "$1/" + TRANSPORTS.longpoll);
  }
  endpointURL() {
    return Ajax.appendParams(this.pollEndpoint, { token: this.token });
  }
  closeAndRetry(code, reason, wasClean) {
    this.close(code, reason, wasClean);
    this.readyState = SOCKET_STATES.connecting;
  }
  ontimeout() {
    this.onerror("timeout");
    this.closeAndRetry(1005, "timeout", false);
  }
  isActive() {
    return this.readyState === SOCKET_STATES.open || this.readyState === SOCKET_STATES.connecting;
  }
  poll() {
    const headers = { "Accept": "application/json" };
    if (this.authToken) {
      headers["X-Phoenix-AuthToken"] = this.authToken;
    }
    this.ajax("GET", headers, null, () => this.ontimeout(), (resp) => {
      if (resp) {
        var { status, token, messages } = resp;
        if (status === 410 && this.token !== null) {
          this.onerror(410);
          this.closeAndRetry(3410, "session_gone", false);
          return;
        }
        this.token = token;
      } else {
        status = 0;
      }
      switch (status) {
        case 200:
          messages.forEach((msg) => {
            setTimeout(() => this.onmessage({ data: msg }), 0);
          });
          this.poll();
          break;
        case 204:
          this.poll();
          break;
        case 410:
          this.readyState = SOCKET_STATES.open;
          this.onopen({});
          this.poll();
          break;
        case 403:
          this.onerror(403);
          this.close(1008, "forbidden", false);
          break;
        case 0:
        case 500:
          this.onerror(500);
          this.closeAndRetry(1011, "internal server error", 500);
          break;
        default:
          throw new Error(`unhandled poll status ${status}`);
      }
    });
  }
  // we collect all pushes within the current event loop by
  // setTimeout 0, which optimizes back-to-back procedural
  // pushes against an empty buffer
  send(body) {
    if (typeof body !== "string") {
      body = arrayBufferToBase64(body);
    }
    if (this.currentBatch) {
      this.currentBatch.push(body);
    } else if (this.awaitingBatchAck) {
      this.batchBuffer.push(body);
    } else {
      this.currentBatch = [body];
      this.currentBatchTimer = setTimeout(() => {
        this.batchSend(this.currentBatch);
        this.currentBatch = null;
      }, 0);
    }
  }
  batchSend(messages, offset = 0) {
    this.awaitingBatchAck = true;
    const next = offset + MAX_LONGPOLL_BATCH_SIZE;
    const batch = messages.slice(offset, next);
    this.ajax("POST", { "Content-Type": "application/x-ndjson" }, batch.join("\n"), () => this.onerror("timeout"), (resp) => {
      if (!resp || resp.status !== 200) {
        this.awaitingBatchAck = false;
        this.onerror(resp && resp.status);
        this.closeAndRetry(1011, "internal server error", false);
      } else if (next < messages.length) {
        this.batchSend(messages, next);
      } else if (this.batchBuffer.length > 0) {
        this.batchSend(this.batchBuffer);
        this.batchBuffer = [];
      } else {
        this.awaitingBatchAck = false;
      }
    });
  }
  close(code, reason, wasClean) {
    for (let req of this.reqs) {
      req.abort();
    }
    this.readyState = SOCKET_STATES.closed;
    let opts = Object.assign({ code: 1e3, reason: void 0, wasClean: true }, { code, reason, wasClean });
    this.batchBuffer = [];
    clearTimeout(this.currentBatchTimer);
    this.currentBatchTimer = null;
    if (typeof CloseEvent !== "undefined") {
      this.onclose(new CloseEvent("close", opts));
    } else {
      this.onclose(opts);
    }
  }
  ajax(method, headers, body, onCallerTimeout, callback) {
    let req;
    let ontimeout = () => {
      this.reqs.delete(req);
      onCallerTimeout();
    };
    req = Ajax.request(method, this.endpointURL(), headers, body, this.timeout, ontimeout, (resp) => {
      this.reqs.delete(req);
      if (this.isActive()) {
        callback(resp);
      }
    });
    this.reqs.add(req);
  }
};
var Presence = class _Presence {
  /**
   * Initializes the Presence
   * @param {Channel} channel - The Channel
   * @param {PresenceOptions} [opts] - The options, for example `{events: {state: "state", diff: "diff"}}`
   */
  constructor(channel, opts = {}) {
    let events = opts.events || /** @type {PresenceEvents} */
    { state: "presence_state", diff: "presence_diff" };
    this.state = /* @__PURE__ */ Object.create(null);
    this.pendingDiffs = [];
    this.channel = channel;
    this.joinRef = null;
    this.caller = {
      onJoin: function() {
      },
      onLeave: function() {
      },
      onSync: function() {
      }
    };
    this.channel.on(events.state, (newState) => {
      let { onJoin, onLeave, onSync } = this.caller;
      this.joinRef = this.channel.joinRef();
      this.state = _Presence.syncState(this.state, newState, onJoin, onLeave);
      this.pendingDiffs.forEach((diff) => {
        this.state = _Presence.syncDiff(this.state, diff, onJoin, onLeave);
      });
      this.pendingDiffs = [];
      onSync();
    });
    this.channel.on(events.diff, (diff) => {
      let { onJoin, onLeave, onSync } = this.caller;
      if (this.inPendingSyncState()) {
        this.pendingDiffs.push(diff);
      } else {
        this.state = _Presence.syncDiff(this.state, diff, onJoin, onLeave);
        onSync();
      }
    });
  }
  /**
   * @param {PresenceOnJoin} callback
   */
  onJoin(callback) {
    this.caller.onJoin = callback;
  }
  /**
   * @param {PresenceOnLeave} callback
   */
  onLeave(callback) {
    this.caller.onLeave = callback;
  }
  /**
   * @param {PresenceOnSync} callback
   */
  onSync(callback) {
    this.caller.onSync = callback;
  }
  /**
   * Returns the array of presences, with selected metadata.
   *
   * @template [T=PresenceState]
   * @param {((key: string, obj: PresenceState) => T)} [by]
   *
   * @returns {T[]}
   */
  list(by) {
    return _Presence.list(this.state, by);
  }
  inPendingSyncState() {
    return !this.joinRef || this.joinRef !== this.channel.joinRef();
  }
  // lower-level public static API
  /**
   * Used to sync the list of presences on the server
   * with the client's state. An optional `onJoin` and `onLeave` callback can
   * be provided to react to changes in the client's local presences across
   * disconnects and reconnects with the server.
   *
   * @param {Record<string, PresenceState>} currentState
   * @param {Record<string, PresenceState>} newState
   * @param {PresenceOnJoin} onJoin
   * @param {PresenceOnLeave} onLeave
   *
   * @returns {Record<string, PresenceState>}
   */
  static syncState(currentState, newState, onJoin, onLeave) {
    let state2 = this.toNullProtoObj(this.clone(currentState));
    newState = this.toNullProtoObj(newState);
    let joins = /* @__PURE__ */ Object.create(null);
    let leaves = /* @__PURE__ */ Object.create(null);
    this.map(state2, (key, presence) => {
      if (!newState[key]) {
        leaves[key] = presence;
      }
    });
    this.map(newState, (key, newPresence) => {
      let currentPresence = state2[key];
      if (currentPresence) {
        let newRefs = newPresence.metas.map((m) => m.phx_ref);
        let curRefs = currentPresence.metas.map((m) => m.phx_ref);
        let joinedMetas = newPresence.metas.filter((m) => curRefs.indexOf(m.phx_ref) < 0);
        let leftMetas = currentPresence.metas.filter((m) => newRefs.indexOf(m.phx_ref) < 0);
        if (joinedMetas.length > 0) {
          joins[key] = newPresence;
          joins[key].metas = joinedMetas;
        }
        if (leftMetas.length > 0) {
          leaves[key] = this.clone(currentPresence);
          leaves[key].metas = leftMetas;
        }
      } else {
        joins[key] = newPresence;
      }
    });
    return this.syncDiff(state2, { joins, leaves }, onJoin, onLeave);
  }
  /**
   *
   * Used to sync a diff of presence join and leave
   * events from the server, as they happen. Like `syncState`, `syncDiff`
   * accepts optional `onJoin` and `onLeave` callbacks to react to a user
   * joining or leaving from a device.
   *
   * @param {Record<string, PresenceState>} state
   * @param {PresenceDiff} diff
   * @param {PresenceOnJoin} onJoin
   * @param {PresenceOnLeave} onLeave
   *
   * @returns {Record<string, PresenceState>}
   */
  static syncDiff(state2, diff, onJoin, onLeave) {
    state2 = this.toNullProtoObj(state2);
    let { joins, leaves } = this.clone(diff);
    if (!onJoin) {
      onJoin = function() {
      };
    }
    if (!onLeave) {
      onLeave = function() {
      };
    }
    this.map(joins, (key, newPresence) => {
      let currentPresence = state2[key];
      state2[key] = this.clone(newPresence);
      if (currentPresence) {
        let joinedRefs = state2[key].metas.map((m) => m.phx_ref);
        let curMetas = currentPresence.metas.filter((m) => joinedRefs.indexOf(m.phx_ref) < 0);
        state2[key].metas.unshift(...curMetas);
      }
      onJoin(key, currentPresence, newPresence);
    });
    this.map(leaves, (key, leftPresence) => {
      let currentPresence = state2[key];
      if (!currentPresence) {
        return;
      }
      let refsToRemove = leftPresence.metas.map((m) => m.phx_ref);
      currentPresence.metas = currentPresence.metas.filter((p) => {
        return refsToRemove.indexOf(p.phx_ref) < 0;
      });
      onLeave(key, currentPresence, leftPresence);
      if (currentPresence.metas.length === 0) {
        delete state2[key];
      }
    });
    return state2;
  }
  /**
   * Returns the array of presences, with selected metadata.
   *
   * @template [T=PresenceState]
   * @param {Record<string, PresenceState>} presences
   * @param {((key: string, obj: PresenceState) => T)} [chooser]
   *
   * @returns {T[]}
   */
  static list(presences, chooser) {
    if (!chooser) {
      chooser = function(key, pres) {
        return pres;
      };
    }
    return this.map(presences, (key, presence) => {
      return chooser(key, presence);
    });
  }
  // private
  /**
  * @template T
  * @param {Record<string, PresenceState>} obj
  * @param {(key: string, obj: PresenceState) => T} func
  */
  static map(obj, func) {
    return Object.getOwnPropertyNames(obj).map((key) => func(key, obj[key]));
  }
  // Presence keys are chosen on the server and may collide with
  // Object.prototype properties ("__proto__", "constructor", ...), so any
  // object indexed by presence key must not have a prototype chain
  //
  // TODO: replace the null-prototype objects with Maps in Phoenix 2.0
  // (breaking change for the lower-level static API)
  static toNullProtoObj(obj) {
    if (Object.getPrototypeOf(obj) === null) {
      return obj;
    }
    let cleaned = /* @__PURE__ */ Object.create(null);
    Object.getOwnPropertyNames(obj).forEach((key) => {
      cleaned[key] = obj[key];
    });
    return cleaned;
  }
  /**
  * @template T
  * @param {T} obj
  * @returns {T}
  */
  static clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }
};
var serializer_default2 = {
  HEADER_LENGTH: 1,
  META_LENGTH: 4,
  KINDS: { push: 0, reply: 1, broadcast: 2 },
  /**
  * @template T
  * @param {Message<Record<string, any>>} msg
  * @param {(msg: ArrayBuffer | string) => T} callback
  * @returns {T}
  */
  encode(msg, callback) {
    if (msg.payload.constructor === ArrayBuffer) {
      return callback(this.binaryEncode(msg));
    } else {
      let payload = [msg.join_ref, msg.ref, msg.topic, msg.event, msg.payload];
      return callback(JSON.stringify(payload));
    }
  },
  /**
  * @template T
  * @param {ArrayBuffer | string} rawPayload
  * @param {(msg: Message<unknown>) => T} callback
  * @returns {T}
  */
  decode(rawPayload, callback) {
    if (rawPayload.constructor === ArrayBuffer) {
      return callback(this.binaryDecode(rawPayload));
    } else {
      let [join_ref, ref, topic, event, payload] = JSON.parse(rawPayload);
      return callback({ join_ref, ref, topic, event, payload });
    }
  },
  /** @private */
  binaryEncode(message) {
    let { join_ref, ref, event, topic, payload } = message;
    let encoder = new TextEncoder();
    let joinRefBytes = encoder.encode(join_ref);
    let refBytes = encoder.encode(ref);
    let topicBytes = encoder.encode(topic);
    let eventBytes = encoder.encode(event);
    this.assertFieldSize(joinRefBytes.byteLength, "join_ref");
    this.assertFieldSize(refBytes.byteLength, "ref");
    this.assertFieldSize(topicBytes.byteLength, "topic");
    this.assertFieldSize(eventBytes.byteLength, "event");
    let metaLength = this.META_LENGTH + joinRefBytes.byteLength + refBytes.byteLength + topicBytes.byteLength + eventBytes.byteLength;
    let header = new ArrayBuffer(this.HEADER_LENGTH + metaLength);
    let headerBytes = new Uint8Array(header);
    let view = new DataView(header);
    let offset = 0;
    view.setUint8(offset++, this.KINDS.push);
    view.setUint8(offset++, joinRefBytes.byteLength);
    view.setUint8(offset++, refBytes.byteLength);
    view.setUint8(offset++, topicBytes.byteLength);
    view.setUint8(offset++, eventBytes.byteLength);
    headerBytes.set(joinRefBytes, offset);
    offset += joinRefBytes.byteLength;
    headerBytes.set(refBytes, offset);
    offset += refBytes.byteLength;
    headerBytes.set(topicBytes, offset);
    offset += topicBytes.byteLength;
    headerBytes.set(eventBytes, offset);
    offset += eventBytes.byteLength;
    var combined = new Uint8Array(header.byteLength + payload.byteLength);
    combined.set(headerBytes, 0);
    combined.set(new Uint8Array(payload), header.byteLength);
    return combined.buffer;
  },
  assertFieldSize(size, name) {
    if (size > 255) {
      throw new Error(`unable to convert ${name} to binary: must be less than or equal to 255 bytes, but is ${size} bytes`);
    }
  },
  /**
  * @private
  */
  binaryDecode(buffer) {
    let view = new DataView(buffer);
    let kind = view.getUint8(0);
    let decoder = new TextDecoder();
    switch (kind) {
      case this.KINDS.push:
        return this.decodePush(buffer, view, decoder);
      case this.KINDS.reply:
        return this.decodeReply(buffer, view, decoder);
      case this.KINDS.broadcast:
        return this.decodeBroadcast(buffer, view, decoder);
    }
  },
  /** @private */
  decodePush(buffer, view, decoder) {
    let joinRefSize = view.getUint8(1);
    let topicSize = view.getUint8(2);
    let eventSize = view.getUint8(3);
    let offset = this.HEADER_LENGTH + this.META_LENGTH - 1;
    let joinRef = decoder.decode(buffer.slice(offset, offset + joinRefSize));
    offset = offset + joinRefSize;
    let topic = decoder.decode(buffer.slice(offset, offset + topicSize));
    offset = offset + topicSize;
    let event = decoder.decode(buffer.slice(offset, offset + eventSize));
    offset = offset + eventSize;
    let data = buffer.slice(offset, buffer.byteLength);
    return { join_ref: joinRef, ref: null, topic, event, payload: data };
  },
  /** @private */
  decodeReply(buffer, view, decoder) {
    let joinRefSize = view.getUint8(1);
    let refSize = view.getUint8(2);
    let topicSize = view.getUint8(3);
    let eventSize = view.getUint8(4);
    let offset = this.HEADER_LENGTH + this.META_LENGTH;
    let joinRef = decoder.decode(buffer.slice(offset, offset + joinRefSize));
    offset = offset + joinRefSize;
    let ref = decoder.decode(buffer.slice(offset, offset + refSize));
    offset = offset + refSize;
    let topic = decoder.decode(buffer.slice(offset, offset + topicSize));
    offset = offset + topicSize;
    let event = decoder.decode(buffer.slice(offset, offset + eventSize));
    offset = offset + eventSize;
    let data = buffer.slice(offset, buffer.byteLength);
    let payload = { status: event, response: data };
    return { join_ref: joinRef, ref, topic, event: CHANNEL_EVENTS2.reply, payload };
  },
  /** @private */
  decodeBroadcast(buffer, view, decoder) {
    let topicSize = view.getUint8(1);
    let eventSize = view.getUint8(2);
    let offset = this.HEADER_LENGTH + 2;
    let topic = decoder.decode(buffer.slice(offset, offset + topicSize));
    offset = offset + topicSize;
    let event = decoder.decode(buffer.slice(offset, offset + eventSize));
    offset = offset + eventSize;
    let data = buffer.slice(offset, buffer.byteLength);
    return { join_ref: null, ref: null, topic, event, payload: data };
  }
};
var Socket = class {
  /** Initializes the Socket *
   *
   * For IE8 support use an ES5-shim (https://github.com/es-shims/es5-shim)
   *
   * @constructor
   * @param {string} endPoint - The string WebSocket endpoint, ie, `"ws://example.com/socket"`,
   *                                               `"wss://example.com"`
   *                                               `"/socket"` (inherited host & protocol)
   * @param {SocketOptions} [opts] - Optional configuration
   */
  constructor(endPoint, opts = {}) {
    this.stateChangeCallbacks = { open: [], close: [], error: [], message: [] };
    this.channels = [];
    this.sendBuffer = [];
    this.ref = 0;
    this.fallbackRef = null;
    this.timeout = opts.timeout || DEFAULT_TIMEOUT2;
    this.transport = opts.transport || global2.WebSocket || LongPoll;
    this.conn = void 0;
    this.primaryPassedHealthCheck = false;
    this.longPollFallbackMs = opts.longPollFallbackMs;
    this.fallbackTimer = null;
    let envSessionStorage = null;
    try {
      envSessionStorage = global2 && global2.sessionStorage;
    } catch {
    }
    this.sessionStore = opts.sessionStorage || envSessionStorage;
    this.establishedConnections = 0;
    this.defaultEncoder = serializer_default2.encode.bind(serializer_default2);
    this.defaultDecoder = serializer_default2.decode.bind(serializer_default2);
    this.closeWasClean = true;
    this.disconnecting = false;
    this.binaryType = opts.binaryType || "arraybuffer";
    this.connectClock = 1;
    this.pageHidden = false;
    this.encode = void 0;
    this.decode = void 0;
    if (this.transport !== LongPoll) {
      this.encode = opts.encode || this.defaultEncoder;
      this.decode = opts.decode || this.defaultDecoder;
    } else {
      this.encode = this.defaultEncoder;
      this.decode = this.defaultDecoder;
    }
    let awaitingConnectionOnPageShow = null;
    if (phxWindow && phxWindow.addEventListener) {
      phxWindow.addEventListener("pagehide", (_e) => {
        if (this.conn) {
          this.disconnect();
          awaitingConnectionOnPageShow = this.connectClock;
        }
      });
      phxWindow.addEventListener("pageshow", (_e) => {
        if (awaitingConnectionOnPageShow === this.connectClock) {
          awaitingConnectionOnPageShow = null;
          this.connect();
        }
      });
      phxWindow.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "hidden") {
          this.pageHidden = true;
        } else {
          this.pageHidden = false;
          if (!this.isConnected() && !this.closeWasClean) {
            this.teardown(() => this.connect());
          }
        }
      });
    }
    this.heartbeatIntervalMs = opts.heartbeatIntervalMs || 3e4;
    this.autoSendHeartbeat = opts.autoSendHeartbeat ?? true;
    this.heartbeatCallback = opts.heartbeatCallback ?? (() => {
    });
    this.rejoinAfterMs = (tries) => {
      if (opts.rejoinAfterMs) {
        return opts.rejoinAfterMs(tries);
      } else {
        return [1e3, 2e3, 5e3][tries - 1] || 1e4;
      }
    };
    this.reconnectAfterMs = (tries) => {
      if (opts.reconnectAfterMs) {
        return opts.reconnectAfterMs(tries);
      } else {
        return [10, 50, 100, 150, 200, 250, 500, 1e3, 2e3][tries - 1] || 5e3;
      }
    };
    this.logger = opts.logger || null;
    if (!this.logger && opts.debug) {
      this.logger = (kind, msg, data) => {
        console.log(`${kind}: ${msg}`, data);
      };
    }
    this.longpollerTimeout = opts.longpollerTimeout || 2e4;
    this.params = closure(opts.params || {});
    this.endPoint = `${endPoint}/${TRANSPORTS.websocket}`;
    this.vsn = opts.vsn || DEFAULT_VSN2;
    this.heartbeatTimeoutTimer = null;
    this.heartbeatTimer = null;
    this.heartbeatSentAt = null;
    this.pendingHeartbeatRef = null;
    this.reconnectTimer = new Timer(() => {
      if (this.pageHidden) {
        this.log("Not reconnecting as page is hidden!");
        this.teardown();
        return;
      }
      this.teardown(async () => {
        if (opts.beforeReconnect) await opts.beforeReconnect();
        this.connect();
      });
    }, this.reconnectAfterMs);
    this.authToken = opts.authToken && closure(opts.authToken);
  }
  /**
   * Returns the LongPoll transport reference
   */
  getLongPollTransport() {
    return LongPoll;
  }
  /**
   * Disconnects and replaces the active transport
   *
   * @param {SocketTransport} newTransport - The new transport class to instantiate
   *
   */
  replaceTransport(newTransport) {
    this.connectClock++;
    this.closeWasClean = true;
    clearTimeout(this.fallbackTimer);
    this.reconnectTimer.reset();
    if (this.conn) {
      this.conn.close();
      this.conn = null;
    }
    this.transport = newTransport;
  }
  /**
   * Returns the socket protocol
   *
   * @returns {"wss" | "ws"}
   */
  protocol() {
    return location.protocol.match(/^https/) ? "wss" : "ws";
  }
  /**
   * The fully qualified socket url
   *
   * @returns {string}
   */
  endPointURL() {
    let uri = Ajax.appendParams(
      Ajax.appendParams(this.endPoint, this.params()),
      { vsn: this.vsn }
    );
    if (uri.charAt(0) !== "/") {
      return uri;
    }
    if (uri.charAt(1) === "/") {
      return `${this.protocol()}:${uri}`;
    }
    return `${this.protocol()}://${location.host}${uri}`;
  }
  /**
   * Disconnects the socket
   *
   * See https://developer.mozilla.org/en-US/docs/Web/API/CloseEvent#Status_codes for valid status codes.
   *
   * @param {() => void} [callback] - Optional callback which is called after socket is disconnected.
   * @param {number} [code] - A status code for disconnection (Optional).
   * @param {string} [reason] - A textual description of the reason to disconnect. (Optional)
   */
  disconnect(callback, code, reason) {
    this.connectClock++;
    this.disconnecting = true;
    this.closeWasClean = true;
    clearTimeout(this.fallbackTimer);
    this.reconnectTimer.reset();
    this.teardown(() => {
      this.disconnecting = false;
      callback && callback();
    }, code, reason);
  }
  /**
   * @param {Params} [params] - [DEPRECATED] The params to send when connecting, for example `{user_id: userToken}`
   *
   * Passing params to connect is deprecated; pass them in the Socket constructor instead:
   * `new Socket("/socket", {params: {user_id: userToken}})`.
   */
  connect(params) {
    if (params) {
      console && console.log("passing params to connect is deprecated. Instead pass :params to the Socket constructor");
      this.params = closure(params);
    }
    if (this.conn && !this.disconnecting) {
      return;
    }
    if (this.longPollFallbackMs && this.transport !== LongPoll) {
      this.connectWithFallback(LongPoll, this.longPollFallbackMs);
    } else {
      this.transportConnect();
    }
  }
  /**
   * Logs the message. Override `this.logger` for specialized logging. noops by default
   * @param {string} kind
   * @param {string} msg
   * @param {Object} data
   */
  log(kind, msg, data) {
    this.logger && this.logger(kind, msg, data);
  }
  /**
   * Returns true if a logger has been set on this socket.
   */
  hasLogger() {
    return this.logger !== null;
  }
  /**
   * Registers callbacks for connection open events
   *
   * @example socket.onOpen(function(){ console.info("the socket was opened") })
   *
   * @param {SocketOnOpen} callback
   */
  onOpen(callback) {
    let ref = this.makeRef();
    this.stateChangeCallbacks.open.push([ref, callback]);
    return ref;
  }
  /**
   * Registers callbacks for connection close events
   * @param {SocketOnClose} callback
   * @returns {string}
   */
  onClose(callback) {
    let ref = this.makeRef();
    this.stateChangeCallbacks.close.push([ref, callback]);
    return ref;
  }
  /**
   * Registers callbacks for connection error events
   *
   * @example socket.onError(function(error){ alert("An error occurred") })
   *
   * @param {SocketOnError} callback
   * @returns {string}
   */
  onError(callback) {
    let ref = this.makeRef();
    this.stateChangeCallbacks.error.push([ref, callback]);
    return ref;
  }
  /**
   * Registers callbacks for connection message events
   * @param {SocketOnMessage} callback
   * @returns {string}
   */
  onMessage(callback) {
    let ref = this.makeRef();
    this.stateChangeCallbacks.message.push([ref, callback]);
    return ref;
  }
  /**
   * Sets a callback that receives lifecycle events for internal heartbeat messages.
   * Useful for instrumenting connection health (e.g. sent/ok/timeout/disconnected).
   * @param {HeartbeatCallback} callback
   */
  onHeartbeat(callback) {
    this.heartbeatCallback = callback;
  }
  /**
   * Pings the server and invokes the callback with the RTT in milliseconds
   * @param {(timeDelta: number) => void} callback
   *
   * Returns true if the ping was pushed or false if unable to be pushed.
   */
  ping(callback) {
    if (!this.isConnected()) {
      return false;
    }
    let ref = this.makeRef();
    let startTime = Date.now();
    this.push({ topic: "phoenix", event: "heartbeat", payload: {}, ref });
    let onMsgRef = this.onMessage((msg) => {
      if (msg.ref === ref) {
        this.off([onMsgRef]);
        callback(Date.now() - startTime);
      }
    });
    return true;
  }
  /**
   * @private
   *
   * @param {Function}
   */
  transportName(transport) {
    switch (transport) {
      case LongPoll:
        return "LongPoll";
      default:
        return transport.name;
    }
  }
  /**
   * @private
   */
  transportConnect() {
    this.connectClock++;
    this.closeWasClean = false;
    let protocols = void 0;
    if (this.authToken) {
      protocols = ["phoenix", `${AUTH_TOKEN_PREFIX}${btoa(this.authToken()).replace(/=/g, "")}`];
    }
    this.conn = new this.transport(this.endPointURL(), protocols);
    this.conn.binaryType = this.binaryType;
    this.conn.timeout = this.longpollerTimeout;
    this.conn.onopen = () => this.onConnOpen();
    this.conn.onerror = (error) => this.onConnError(error);
    this.conn.onmessage = (event) => this.onConnMessage(event);
    this.conn.onclose = (event) => this.onConnClose(event);
  }
  getSession(key) {
    return this.sessionStore && this.sessionStore.getItem(key);
  }
  storeSession(key, val) {
    this.sessionStore && this.sessionStore.setItem(key, val);
  }
  connectWithFallback(fallbackTransport, fallbackThreshold = 2500) {
    clearTimeout(this.fallbackTimer);
    let established = false;
    let primaryTransport = true;
    let openRef, errorRef;
    let fallbackTransportName = this.transportName(fallbackTransport);
    let fallback = (reason) => {
      this.log("transport", `falling back to ${fallbackTransportName}...`, reason);
      this.off([openRef, errorRef]);
      primaryTransport = false;
      this.replaceTransport(fallbackTransport);
      this.transportConnect();
    };
    if (this.getSession(`phx:fallback:${fallbackTransportName}`)) {
      return fallback("memorized");
    }
    this.fallbackTimer = setTimeout(fallback, fallbackThreshold);
    errorRef = this.onError((reason) => {
      this.log("transport", "error", reason);
      if (primaryTransport && !established) {
        clearTimeout(this.fallbackTimer);
        fallback(reason);
      }
    });
    if (this.fallbackRef) {
      this.off([this.fallbackRef]);
    }
    this.fallbackRef = this.onOpen(() => {
      established = true;
      if (!primaryTransport) {
        let fallbackTransportName2 = this.transportName(fallbackTransport);
        if (!this.primaryPassedHealthCheck) {
          this.storeSession(`phx:fallback:${fallbackTransportName2}`, "true");
        }
        return this.log("transport", `established ${fallbackTransportName2} fallback`);
      }
      clearTimeout(this.fallbackTimer);
      this.fallbackTimer = setTimeout(fallback, fallbackThreshold);
      this.ping((rtt) => {
        this.log("transport", "connected to primary after", rtt);
        this.primaryPassedHealthCheck = true;
        clearTimeout(this.fallbackTimer);
      });
    });
    this.transportConnect();
  }
  clearHeartbeats() {
    clearTimeout(this.heartbeatTimer);
    clearTimeout(this.heartbeatTimeoutTimer);
  }
  onConnOpen() {
    if (this.hasLogger()) this.log("transport", `connected to ${this.endPointURL()}`);
    this.closeWasClean = false;
    this.disconnecting = false;
    this.establishedConnections++;
    this.flushSendBuffer();
    this.reconnectTimer.reset();
    if (this.autoSendHeartbeat) {
      this.resetHeartbeat();
    }
    this.triggerStateCallbacks("open");
  }
  /**
   * @private
   */
  heartbeatTimeout() {
    if (this.pendingHeartbeatRef) {
      this.pendingHeartbeatRef = null;
      this.heartbeatSentAt = null;
      if (this.hasLogger()) {
        this.log("transport", "heartbeat timeout. Attempting to re-establish connection");
      }
      try {
        this.heartbeatCallback("timeout");
      } catch (e) {
        this.log("error", "error in heartbeat callback", e);
      }
      this.triggerChanError(new Error("heartbeat timeout"));
      this.closeWasClean = false;
      this.teardown(() => this.reconnectTimer.scheduleTimeout(), WS_CLOSE_NORMAL, "heartbeat timeout");
    }
  }
  resetHeartbeat() {
    if (this.conn && this.conn.skipHeartbeat) {
      return;
    }
    this.pendingHeartbeatRef = null;
    this.clearHeartbeats();
    this.heartbeatTimer = setTimeout(() => this.sendHeartbeat(), this.heartbeatIntervalMs);
  }
  teardown(callback, code, reason) {
    if (!this.conn) {
      return callback && callback();
    }
    const connToClose = this.conn;
    this.waitForBufferDone(connToClose, () => {
      if (code) {
        connToClose.close(code, reason || "");
      } else {
        connToClose.close();
      }
      this.waitForSocketClosed(connToClose, () => {
        if (this.conn === connToClose) {
          this.conn.onopen = function() {
          };
          this.conn.onerror = function() {
          };
          this.conn.onmessage = function() {
          };
          this.conn.onclose = function() {
          };
          this.conn = null;
        }
        callback && callback();
      });
    });
  }
  waitForBufferDone(conn, callback, tries = 1) {
    if (tries === 5 || !conn.bufferedAmount) {
      callback();
      return;
    }
    setTimeout(() => {
      this.waitForBufferDone(conn, callback, tries + 1);
    }, 150 * tries);
  }
  waitForSocketClosed(conn, callback, tries = 1) {
    if (tries === 5 || conn.readyState === SOCKET_STATES.closed) {
      callback();
      return;
    }
    setTimeout(() => {
      this.waitForSocketClosed(conn, callback, tries + 1);
    }, 150 * tries);
  }
  /**
  * @param {CloseEvent} event
  */
  onConnClose(event) {
    if (this.conn) this.conn.onclose = () => {
    };
    if (this.hasLogger()) this.log("transport", "close", event);
    this.triggerChanError(event);
    this.clearHeartbeats();
    if (!this.closeWasClean) {
      this.reconnectTimer.scheduleTimeout();
    }
    this.triggerStateCallbacks("close", event);
  }
  /**
   * @private
   * @param {Event} error
   */
  onConnError(error) {
    if (this.hasLogger()) this.log("transport", "error", error);
    let transportBefore = this.transport;
    let establishedBefore = this.establishedConnections;
    this.triggerStateCallbacks("error", error, transportBefore, establishedBefore);
    if (transportBefore === this.transport || establishedBefore > 0) {
      this.triggerChanError(error);
    }
  }
  /**
   * @private
   * @param {unknown} [reason] underlying close/error event forwarded to channel error listeners
   */
  triggerChanError(reason) {
    this.channels.forEach((channel) => {
      if (!(channel.isErrored() || channel.isLeaving() || channel.isClosed())) {
        channel.trigger(CHANNEL_EVENTS2.error, reason);
      }
    });
  }
  /**
   * @returns {string}
   */
  connectionState() {
    switch (this.conn && this.conn.readyState) {
      case SOCKET_STATES.connecting:
        return "connecting";
      case SOCKET_STATES.open:
        return "open";
      case SOCKET_STATES.closing:
        return "closing";
      default:
        return "closed";
    }
  }
  /**
   * @returns {boolean}
   */
  isConnected() {
    return this.connectionState() === "open";
  }
  /**
   *
   * @param {Channel} channel
   */
  remove(channel) {
    this.off(channel.stateChangeRefs);
    this.channels = this.channels.filter((c) => c !== channel);
  }
  /**
   * Removes `onOpen`, `onClose`, `onError,` and `onMessage` registrations.
   *
   * @param {string[]} refs - list of refs returned by calls to
   *                 `onOpen`, `onClose`, `onError,` and `onMessage`
   */
  off(refs) {
    for (let key in this.stateChangeCallbacks) {
      this.stateChangeCallbacks[key] = this.stateChangeCallbacks[key].filter(([ref]) => {
        return refs.indexOf(ref) === -1;
      });
    }
  }
  /**
   * Initiates a new channel for the given topic
   *
   * @param {string} topic
   * @param {Params | (() => Params)} [chanParams]- Parameters for the channel
   * @returns {Channel}
   */
  channel(topic, chanParams = {}) {
    let chan = new Channel(topic, chanParams, this);
    this.channels.push(chan);
    return chan;
  }
  /**
   * @param {Message<Record<string, any>>} data
   */
  push(data) {
    if (this.hasLogger()) {
      let { topic, event, payload, ref, join_ref } = data;
      this.log("push", `${topic} ${event} (${join_ref}, ${ref})`, payload);
    }
    if (this.isConnected()) {
      this.encode(data, (result) => this.conn.send(result));
    } else {
      this.sendBuffer.push(() => this.encode(data, (result) => this.conn.send(result)));
    }
  }
  /**
   * Return the next message ref, accounting for overflows
   * @returns {string}
   */
  makeRef() {
    let newRef = this.ref + 1;
    if (newRef === this.ref) {
      this.ref = 0;
    } else {
      this.ref = newRef;
    }
    return this.ref.toString();
  }
  sendHeartbeat() {
    if (!this.isConnected()) {
      try {
        this.heartbeatCallback("disconnected");
      } catch (e) {
        this.log("error", "error in heartbeat callback", e);
      }
      return;
    }
    if (this.pendingHeartbeatRef) {
      this.heartbeatTimeout();
      return;
    }
    this.pendingHeartbeatRef = this.makeRef();
    this.heartbeatSentAt = Date.now();
    this.push({ topic: "phoenix", event: "heartbeat", payload: {}, ref: this.pendingHeartbeatRef });
    try {
      this.heartbeatCallback("sent");
    } catch (e) {
      this.log("error", "error in heartbeat callback", e);
    }
    this.heartbeatTimeoutTimer = setTimeout(() => this.heartbeatTimeout(), this.heartbeatIntervalMs);
  }
  flushSendBuffer() {
    if (this.isConnected() && this.sendBuffer.length > 0) {
      this.sendBuffer.forEach((callback) => callback());
      this.sendBuffer = [];
    }
  }
  /**
  * @param {MessageEvent<any>} rawMessage
  */
  onConnMessage(rawMessage) {
    this.decode(rawMessage.data, (msg) => {
      let { topic, event, payload, ref, join_ref } = msg;
      if (ref && ref === this.pendingHeartbeatRef) {
        const latency = this.heartbeatSentAt ? Date.now() - this.heartbeatSentAt : void 0;
        this.clearHeartbeats();
        try {
          this.heartbeatCallback(payload.status === "ok" ? "ok" : "error", latency);
        } catch (e) {
          this.log("error", "error in heartbeat callback", e);
        }
        this.pendingHeartbeatRef = null;
        this.heartbeatSentAt = null;
        if (this.autoSendHeartbeat) {
          this.heartbeatTimer = setTimeout(() => this.sendHeartbeat(), this.heartbeatIntervalMs);
        }
      }
      if (this.hasLogger()) this.log("receive", `${payload.status || ""} ${topic} ${event} ${ref && "(" + ref + ")" || ""}`.trim(), payload);
      for (let i2 = 0; i2 < this.channels.length; i2++) {
        const channel = this.channels[i2];
        if (!channel.isMember(topic, event, payload, join_ref)) {
          continue;
        }
        channel.trigger(event, payload, ref, join_ref);
      }
      this.triggerStateCallbacks("message", msg);
    });
  }
  /**
   * @private
   * @template {keyof SocketStateChangeCallbacks} K
   * @param {K} event
   * @param {...Parameters<SocketStateChangeCallbacks[K][number][1]>} args
   * @returns {void}
   */
  triggerStateCallbacks(event, ...args) {
    try {
      this.stateChangeCallbacks[event].forEach(([_, callback]) => {
        try {
          callback(...args);
        } catch (e) {
          this.log("error", `error in ${event} callback`, e);
        }
      });
    } catch (e) {
      this.log("error", `error triggering ${event} callbacks`, e);
    }
  }
  leaveOpenTopic(topic) {
    let dupChannel = this.channels.find((c) => c.topic === topic && (c.isJoined() || c.isJoining()));
    if (dupChannel) {
      if (this.hasLogger()) this.log("transport", `leaving duplicate topic "${topic}"`);
      dupChannel.leave();
    }
  }
};

// node_modules/@supabase/realtime-js/dist/module/phoenix/presenceAdapter.js
var PresenceAdapter = class _PresenceAdapter {
  constructor(channel, opts) {
    const phoenixOptions = phoenixPresenceOptions(opts);
    this.presence = new Presence(channel.getChannel(), phoenixOptions);
    this.presence.onJoin((key, currentPresence, newPresence) => {
      const onJoinPayload = _PresenceAdapter.onJoinPayload(key, currentPresence, newPresence);
      channel.getChannel().trigger("presence", onJoinPayload);
    });
    this.presence.onLeave((key, currentPresence, leftPresence) => {
      const onLeavePayload = _PresenceAdapter.onLeavePayload(key, currentPresence, leftPresence);
      channel.getChannel().trigger("presence", onLeavePayload);
    });
    this.presence.onSync(() => {
      channel.getChannel().trigger("presence", { event: "sync" });
    });
  }
  get state() {
    return _PresenceAdapter.transformState(this.presence.state);
  }
  /**
   * @private
   * Remove 'metas' key
   * Change 'phx_ref' to 'presence_ref'
   * Remove 'phx_ref' and 'phx_ref_prev'
   *
   * @example Transform state
   * // returns {
   *  abc123: [
   *    { presence_ref: '2', user_id: 1 },
   *    { presence_ref: '3', user_id: 2 }
   *  ]
   * }
   * RealtimePresence.transformState({
   *  abc123: {
   *    metas: [
   *      { phx_ref: '2', phx_ref_prev: '1' user_id: 1 },
   *      { phx_ref: '3', user_id: 2 }
   *    ]
   *  }
   * })
   *
   */
  static transformState(state2) {
    state2 = cloneState(state2);
    return Object.getOwnPropertyNames(state2).reduce((newState, key) => {
      const presences = state2[key];
      newState[key] = transformState(presences);
      return newState;
    }, {});
  }
  static onJoinPayload(key, currentPresence, newPresence) {
    const currentPresences = parseCurrentPresences(currentPresence);
    const newPresences = transformState(newPresence);
    return {
      event: "join",
      key,
      currentPresences,
      newPresences
    };
  }
  static onLeavePayload(key, currentPresence, leftPresence) {
    const currentPresences = parseCurrentPresences(currentPresence);
    const leftPresences = transformState(leftPresence);
    return {
      event: "leave",
      key,
      currentPresences,
      leftPresences
    };
  }
};
function transformState(presences) {
  return presences.metas.map((presence) => {
    const descriptors = Object.getOwnPropertyDescriptors(presence);
    const transformedPresence = Object.defineProperties({}, descriptors);
    transformedPresence["presence_ref"] = transformedPresence["phx_ref"];
    delete transformedPresence["phx_ref"];
    delete transformedPresence["phx_ref_prev"];
    return transformedPresence;
  });
}
function cloneState(state2) {
  return JSON.parse(JSON.stringify(state2));
}
function phoenixPresenceOptions(opts) {
  return (opts === null || opts === void 0 ? void 0 : opts.events) && { events: opts.events };
}
function parseCurrentPresences(currentPresences) {
  return (currentPresences === null || currentPresences === void 0 ? void 0 : currentPresences.metas) ? transformState(currentPresences) : [];
}

// node_modules/@supabase/realtime-js/dist/module/RealtimePresence.js
var REALTIME_PRESENCE_LISTEN_EVENTS;
(function(REALTIME_PRESENCE_LISTEN_EVENTS2) {
  REALTIME_PRESENCE_LISTEN_EVENTS2["SYNC"] = "sync";
  REALTIME_PRESENCE_LISTEN_EVENTS2["JOIN"] = "join";
  REALTIME_PRESENCE_LISTEN_EVENTS2["LEAVE"] = "leave";
})(REALTIME_PRESENCE_LISTEN_EVENTS || (REALTIME_PRESENCE_LISTEN_EVENTS = {}));
var RealtimePresence = class {
  get state() {
    return this.presenceAdapter.state;
  }
  /**
   * Creates a Presence helper that keeps the local presence state in sync with the server.
   *
   * @param channel - The realtime channel to bind to.
   * @param opts - Optional custom event names, e.g. `{ events: { state: 'state', diff: 'diff' } }`.
   *
   * @category Realtime
   *
   * @example Example for a presence channel
   * ```ts
   * const presence = new RealtimePresence(channel)
   *
   * channel.on('presence', ({ event, key }) => {
   *   console.log(`Presence ${event} on ${key}`)
   * })
   * ```
   */
  constructor(channel, opts) {
    this.channel = channel;
    this.presenceAdapter = new PresenceAdapter(this.channel.channelAdapter, opts);
  }
};

// node_modules/@supabase/realtime-js/dist/module/lib/normalizeChannelError.js
function normalizeChannelError(reason) {
  if (reason instanceof Error) {
    return reason;
  }
  if (typeof reason === "string") {
    return new Error(reason);
  }
  if (reason && typeof reason === "object") {
    const obj = reason;
    if (typeof obj.code === "number") {
      const detail = typeof obj.reason === "string" && obj.reason ? ` (${obj.reason})` : "";
      return new Error(`socket closed: ${obj.code}${detail}`, { cause: reason });
    }
    return new Error("channel error: transport failure", { cause: reason });
  }
  return new Error("channel error: connection lost");
}

// node_modules/@supabase/realtime-js/dist/module/phoenix/channelAdapter.js
var ChannelAdapter = class {
  constructor(socket, topic, params) {
    const phoenixParams = phoenixChannelParams(params);
    this.channel = socket.getSocket().channel(topic, phoenixParams);
    this.socket = socket;
  }
  get state() {
    return this.channel.state;
  }
  set state(state2) {
    this.channel.state = state2;
  }
  get joinedOnce() {
    return this.channel.joinedOnce;
  }
  get joinPush() {
    return this.channel.joinPush;
  }
  get rejoinTimer() {
    return this.channel.rejoinTimer;
  }
  on(event, callback) {
    return this.channel.on(event, callback);
  }
  off(event, refNumber) {
    this.channel.off(event, refNumber);
  }
  subscribe(timeout) {
    return this.channel.join(timeout);
  }
  unsubscribe(timeout) {
    return this.channel.leave(timeout);
  }
  teardown() {
    this.channel.teardown();
  }
  onClose(callback) {
    this.channel.onClose(callback);
  }
  onError(callback) {
    return this.channel.onError(callback);
  }
  push(event, payload, timeout) {
    let push;
    try {
      push = this.channel.push(event, payload, timeout);
    } catch (error) {
      throw new Error(`tried to push '${event}' to '${this.channel.topic}' before joining. Use channel.subscribe() before pushing events`);
    }
    if (this.channel.pushBuffer.length > MAX_PUSH_BUFFER_SIZE) {
      const removedPush = this.channel.pushBuffer.shift();
      removedPush.cancelTimeout();
      this.socket.log("channel", `discarded push due to buffer overflow: ${removedPush.event}`, removedPush.payload());
    }
    return push;
  }
  updateJoinPayload(payload) {
    const oldPayload = this.channel.joinPush.payload();
    this.channel.joinPush.payload = () => Object.assign(Object.assign({}, oldPayload), payload);
  }
  canPush() {
    return this.socket.isConnected() && this.state === CHANNEL_STATES.joined;
  }
  isJoined() {
    return this.state === CHANNEL_STATES.joined;
  }
  isJoining() {
    return this.state === CHANNEL_STATES.joining;
  }
  isClosed() {
    return this.state === CHANNEL_STATES.closed;
  }
  isLeaving() {
    return this.state === CHANNEL_STATES.leaving;
  }
  updateFilterBindings(filterBindings) {
    this.channel.filterBindings = filterBindings;
  }
  updatePayloadTransform(callback) {
    this.channel.onMessage = callback;
  }
  /**
   * @internal
   */
  getChannel() {
    return this.channel;
  }
};
function phoenixChannelParams(options2) {
  return {
    config: Object.assign({
      broadcast: { ack: false, self: false },
      presence: { key: "", enabled: false },
      private: false
    }, options2.config)
  };
}

// node_modules/@supabase/realtime-js/dist/module/RealtimePostgresFilterBuilder.js
var PostgrestReservedCharsRegexp2 = /[,()"\\]/;
var needsQuoting = (value) => PostgrestReservedCharsRegexp2.test(value) || value !== value.trim();
var quote = (value) => `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
var serializeScalar = (value) => {
  const serialized = value === null ? "null" : String(value);
  return needsQuoting(serialized) ? quote(serialized) : serialized;
};
var serializeIsValue = (value) => value === null ? "null" : String(value);
var serialize = (operator, value) => {
  if (operator === "in") {
    const values = Array.isArray(value) ? value : [value];
    if (values.length === 0) {
      throw new Error("Realtime `in` filter requires at least one value.");
    }
    const items = Array.from(new Set(values)).map((v) => serializeScalar(v)).join(",");
    return `in.(${items})`;
  }
  if (operator === "is") {
    return `is.${serializeIsValue(value)}`;
  }
  return `${operator}.${serializeScalar(value)}`;
};
var RealtimePostgresFilterBuilder = class {
  constructor() {
    this.filters = [];
  }
  add(column, operator, value, negate = false) {
    const prefix = negate ? "not." : "";
    this.filters.push(`${column}=${prefix}${serialize(operator, value)}`);
    return this;
  }
  /** Match rows where `column` equals `value` (`column=eq.value`). */
  eq(column, value) {
    return this.add(column, "eq", value);
  }
  /** Match rows where `column` does not equal `value` (`column=neq.value`). */
  neq(column, value) {
    return this.add(column, "neq", value);
  }
  /** Match rows where `column` is greater than `value` (`column=gt.value`). */
  gt(column, value) {
    return this.add(column, "gt", value);
  }
  /** Match rows where `column` is greater than or equal to `value` (`column=gte.value`). */
  gte(column, value) {
    return this.add(column, "gte", value);
  }
  /** Match rows where `column` is less than `value` (`column=lt.value`). */
  lt(column, value) {
    return this.add(column, "lt", value);
  }
  /** Match rows where `column` is less than or equal to `value` (`column=lte.value`). */
  lte(column, value) {
    return this.add(column, "lte", value);
  }
  /**
   * Match rows where `column` is one of `values` (`column=in.(a,b,c)`).
   * Requires at least one value; duplicates are removed. An element containing a
   * reserved character is double-quoted (`in.("a,b",c)`), so commas inside an
   * element are preserved. `null` is intentionally not accepted (`IN (null)`
   * never matches in SQL) — use `is`/`not('col','is',null)` for null checks.
   */
  in(column, values) {
    return this.add(column, "in", values);
  }
  /** Match rows where `column` matches the case-sensitive `pattern` (`column=like.pattern`). */
  like(column, pattern) {
    return this.add(column, "like", pattern);
  }
  /** Match rows where `column` matches the case-insensitive `pattern` (`column=ilike.pattern`). */
  ilike(column, pattern) {
    return this.add(column, "ilike", pattern);
  }
  /** Match rows where `column` matches the POSIX regex `pattern` (`column=match.pattern`). */
  match(column, pattern) {
    return this.add(column, "match", pattern);
  }
  /** Match rows where `column` matches the case-insensitive POSIX regex `pattern` (`column=imatch.pattern`). */
  imatch(column, pattern) {
    return this.add(column, "imatch", pattern);
  }
  /**
   * Match rows where `column` `IS` the given value (`column=is.null`).
   * Accepts `null`, a boolean, or the keywords `'null' | 'true' | 'false' | 'unknown'`.
   */
  is(column, value) {
    return this.add(column, "is", value);
  }
  /** Match rows where `column` is distinct from `value` (`column=isdistinct.value`). NULL-safe inequality. */
  isDistinct(column, value) {
    return this.add(column, "isdistinct", value);
  }
  not(column, operator, value) {
    return this.add(column, operator, value, true);
  }
  /**
   * Serialize all conditions into the comma-separated (AND) filter string.
   *
   * Conditions are joined by commas, which the server applies as `AND`. A scalar
   * value (or single `in` element) that contains a reserved character — `,`,
   * `(`, `)`, `"`, `\` — or surrounding whitespace is double-quoted and escaped
   * the way PostgREST does, so commas inside a value are preserved rather than
   * read as a condition boundary.
   */
  build() {
    return this.filters.join(",");
  }
  /** Alias for {@link build}; lets the builder be used wherever a string is expected. */
  toString() {
    return this.build();
  }
};

// node_modules/@supabase/realtime-js/dist/module/RealtimeChannel.js
var REALTIME_POSTGRES_CHANGES_LISTEN_EVENT;
(function(REALTIME_POSTGRES_CHANGES_LISTEN_EVENT2) {
  REALTIME_POSTGRES_CHANGES_LISTEN_EVENT2["ALL"] = "*";
  REALTIME_POSTGRES_CHANGES_LISTEN_EVENT2["INSERT"] = "INSERT";
  REALTIME_POSTGRES_CHANGES_LISTEN_EVENT2["UPDATE"] = "UPDATE";
  REALTIME_POSTGRES_CHANGES_LISTEN_EVENT2["DELETE"] = "DELETE";
})(REALTIME_POSTGRES_CHANGES_LISTEN_EVENT || (REALTIME_POSTGRES_CHANGES_LISTEN_EVENT = {}));
var REALTIME_LISTEN_TYPES;
(function(REALTIME_LISTEN_TYPES2) {
  REALTIME_LISTEN_TYPES2["BROADCAST"] = "broadcast";
  REALTIME_LISTEN_TYPES2["PRESENCE"] = "presence";
  REALTIME_LISTEN_TYPES2["POSTGRES_CHANGES"] = "postgres_changes";
  REALTIME_LISTEN_TYPES2["SYSTEM"] = "system";
})(REALTIME_LISTEN_TYPES || (REALTIME_LISTEN_TYPES = {}));
var REALTIME_SUBSCRIBE_STATES;
(function(REALTIME_SUBSCRIBE_STATES2) {
  REALTIME_SUBSCRIBE_STATES2["SUBSCRIBED"] = "SUBSCRIBED";
  REALTIME_SUBSCRIBE_STATES2["TIMED_OUT"] = "TIMED_OUT";
  REALTIME_SUBSCRIBE_STATES2["CLOSED"] = "CLOSED";
  REALTIME_SUBSCRIBE_STATES2["CHANNEL_ERROR"] = "CHANNEL_ERROR";
})(REALTIME_SUBSCRIBE_STATES || (REALTIME_SUBSCRIBE_STATES = {}));
var RealtimeChannel = class _RealtimeChannel {
  get state() {
    return this.channelAdapter.state;
  }
  set state(state2) {
    this.channelAdapter.state = state2;
  }
  get joinedOnce() {
    return this.channelAdapter.joinedOnce;
  }
  get timeout() {
    return this.socket.timeout;
  }
  get joinPush() {
    return this.channelAdapter.joinPush;
  }
  get rejoinTimer() {
    return this.channelAdapter.rejoinTimer;
  }
  /**
   * Creates a channel that can broadcast messages, sync presence, and listen to Postgres changes.
   *
   * The topic determines which realtime stream you are subscribing to. Config options let you
   * enable acknowledgement for broadcasts, presence tracking, or private channels.
   *
   * @category Realtime
   *
   * @example Using supabase-js (recommended)
   * ```ts
   * import { createClient } from '@supabase/supabase-js'
   *
   * const supabase = createClient('https://xyzcompany.supabase.co', 'your-publishable-key')
   * const channel = supabase.channel('room1')
   * channel
   *   .on('broadcast', { event: 'cursor-pos' }, (payload) => console.log(payload))
   *   .subscribe()
   * ```
   *
   * @example Standalone import for bundle-sensitive environments
   * ```ts
   * import RealtimeClient from '@supabase/realtime-js'
   *
   * const client = new RealtimeClient('https://xyzcompany.supabase.co/realtime/v1', {
   *   params: { apikey: 'your-publishable-key' },
   * })
   * const channel = new RealtimeChannel('realtime:public:messages', { config: {} }, client)
   * ```
   */
  constructor(topic, params = { config: {} }, socket) {
    var _a2, _b2;
    this.topic = topic;
    this.params = params;
    this.socket = socket;
    this.bindings = {};
    this.subTopic = topic.replace(/^realtime:/i, "");
    this.params.config = Object.assign({
      broadcast: { ack: false, self: false },
      presence: { key: "", enabled: false },
      private: false
    }, params.config);
    this.channelAdapter = new ChannelAdapter(this.socket.socketAdapter, topic, this.params);
    this.presence = new RealtimePresence(this);
    this._onClose(() => {
      this.socket._remove(this);
    });
    this._updateFilterTransform();
    this.broadcastEndpointURL = httpEndpointURL(this.socket.socketAdapter.endPointURL());
    this.private = this.params.config.private || false;
    if (!this.private && ((_b2 = (_a2 = this.params.config) === null || _a2 === void 0 ? void 0 : _a2.broadcast) === null || _b2 === void 0 ? void 0 : _b2.replay)) {
      throw new Error(`tried to use replay on public channel '${this.topic}'. It must be a private channel.`);
    }
  }
  /**
   * Subscribe registers your client with the server.
   *
   * The optional `callback` receives a `status` and, on failure, an `err` argument.
   * Log the full `err` so its `cause`, `name`, and any structured fields aren't hidden
   * behind `err.message`.
   *
   * @category Realtime
   *
   * @example Handling errors
   * ```js
   * supabase.channel('room1').subscribe((status, err) => {
   *   if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
   *     // Log the full error: its `cause` often holds the underlying reason.
   *     console.error(status, err)
   *   }
   * })
   * ```
   */
  subscribe(callback, timeout = this.timeout) {
    var _a2, _b2, _c, _d;
    if (!this.socket.isConnected()) {
      this.socket.connect();
    }
    if (this.channelAdapter.isClosed()) {
      const { config: { broadcast, presence, private: isPrivate, postgres_changes_options } } = this.params;
      const postgres_changes = (_b2 = (_a2 = this.bindings.postgres_changes) === null || _a2 === void 0 ? void 0 : _a2.map((r) => r.filter)) !== null && _b2 !== void 0 ? _b2 : [];
      const presence_enabled = !!this.bindings[REALTIME_LISTEN_TYPES.PRESENCE] && this.bindings[REALTIME_LISTEN_TYPES.PRESENCE].length > 0 || ((_c = this.params.config.presence) === null || _c === void 0 ? void 0 : _c.enabled) === true;
      const accessTokenPayload = {};
      const config2 = Object.assign({ broadcast, presence: Object.assign(Object.assign({}, presence), { enabled: presence_enabled }), postgres_changes, private: isPrivate }, postgres_changes_options ? { postgres_changes_options } : {});
      if (this.socket.accessTokenValue) {
        accessTokenPayload.access_token = this.socket.accessTokenValue;
      }
      this._onError((reason) => {
        callback === null || callback === void 0 ? void 0 : callback(REALTIME_SUBSCRIBE_STATES.CHANNEL_ERROR, normalizeChannelError(reason));
      });
      this._onClose(() => callback === null || callback === void 0 ? void 0 : callback(REALTIME_SUBSCRIBE_STATES.CLOSED));
      this.updateJoinPayload(Object.assign({ config: config2 }, accessTokenPayload));
      this._updateFilterMessage();
      const joinTimeout = (postgres_changes_options === null || postgres_changes_options === void 0 ? void 0 : postgres_changes_options.wait) && postgres_changes.length > 0 ? Math.max(timeout, ((_d = postgres_changes_options.timeout) !== null && _d !== void 0 ? _d : DEFAULT_POSTGRES_CHANGES_WAIT_TIMEOUT) + POSTGRES_CHANGES_WAIT_ERROR_GRACE) : timeout;
      this.channelAdapter.subscribe(joinTimeout).receive("ok", async ({ postgres_changes: postgres_changes2 }) => {
        if (!this.socket._isManualToken()) {
          this.socket.setAuth();
        }
        if (postgres_changes2 === void 0) {
          callback === null || callback === void 0 ? void 0 : callback(REALTIME_SUBSCRIBE_STATES.SUBSCRIBED);
          return;
        }
        this._updatePostgresBindings(postgres_changes2, callback);
      }).receive("error", (error) => {
        this.state = CHANNEL_STATES.errored;
        const message = Object.values(error).join(", ") || "error";
        callback === null || callback === void 0 ? void 0 : callback(REALTIME_SUBSCRIBE_STATES.CHANNEL_ERROR, new Error(message, { cause: error }));
      }).receive("timeout", () => {
        callback === null || callback === void 0 ? void 0 : callback(REALTIME_SUBSCRIBE_STATES.TIMED_OUT);
      });
    }
    return this;
  }
  _updatePostgresBindings(postgres_changes, callback) {
    var _a2;
    const clientPostgresBindings = this.bindings.postgres_changes;
    const bindingsLen = (_a2 = clientPostgresBindings === null || clientPostgresBindings === void 0 ? void 0 : clientPostgresBindings.length) !== null && _a2 !== void 0 ? _a2 : 0;
    const newPostgresBindings = [];
    for (let i2 = 0; i2 < bindingsLen; i2++) {
      const clientPostgresBinding = clientPostgresBindings[i2];
      const { filter: { event, schema, table, filter: filter2 } } = clientPostgresBinding;
      const serverPostgresFilter = postgres_changes && postgres_changes[i2];
      if (serverPostgresFilter && serverPostgresFilter.event === event && _RealtimeChannel.isFilterValueEqual(serverPostgresFilter.schema, schema) && _RealtimeChannel.isFilterValueEqual(serverPostgresFilter.table, table) && _RealtimeChannel.isFilterValueEqual(serverPostgresFilter.filter, filter2)) {
        newPostgresBindings.push(Object.assign(Object.assign({}, clientPostgresBinding), { id: serverPostgresFilter.id }));
      } else {
        this.unsubscribe();
        this.state = CHANNEL_STATES.errored;
        callback === null || callback === void 0 ? void 0 : callback(REALTIME_SUBSCRIBE_STATES.CHANNEL_ERROR, new Error("mismatch between server and client bindings for postgres changes"));
        return;
      }
    }
    this.bindings.postgres_changes = newPostgresBindings;
    if (this.state != CHANNEL_STATES.errored && callback) {
      callback(REALTIME_SUBSCRIBE_STATES.SUBSCRIBED);
    }
  }
  /**
   * Returns the current presence state for this channel.
   *
   * The shape is a map keyed by presence key (for example a user id) where each entry contains the
   * tracked metadata for that user.
   *
   * @category Realtime
   */
  presenceState() {
    return this.presence.state;
  }
  /**
   * Sends the supplied payload to the presence tracker so other subscribers can see that this
   * client is online. Use `untrack` to stop broadcasting presence for the same key.
   *
   * Tracking makes this client visible to other subscribers immediately, regardless of this
   * channel's `config.presence.enabled` setting or whether it has a `presence` listener — that
   * flag only affects whether *this* client receives presence updates from others (and, on
   * RLS-protected channels, whether it's authorized to do so).
   *
   * @category Realtime
   */
  async track(payload, opts = {}) {
    return await this.send({
      type: "presence",
      event: "track",
      payload
    }, opts);
  }
  /**
   * Removes the current presence state for this client.
   *
   * @category Realtime
   */
  async untrack(opts = {}) {
    return await this.send({
      type: "presence",
      event: "untrack"
    }, opts);
  }
  /**
   * Listen to realtime events on this channel.
   * @category Realtime
   *
   * @remarks
   * - By default, Broadcast and Presence are enabled for all projects.
   * - By default, listening to database changes is disabled for new projects due to database performance and security concerns. You can turn it on by managing Realtime's [replication](/docs/guides/api#realtime-api-overview).
   * - You can receive the "previous" data for updates and deletes by setting the table's `REPLICA IDENTITY` to `FULL` (e.g., `ALTER TABLE your_table REPLICA IDENTITY FULL;`).
   * - Row level security is not applied to delete statements. When RLS is enabled and replica identity is set to full, only the primary key is sent to clients.
   *
   * @example Listen to broadcast messages
   * ```js
   * const channel = supabase.channel("room1")
   *
   * channel.on("broadcast", { event: "cursor-pos" }, (payload) => {
   *   console.log("Cursor position received!", payload);
   * }).subscribe((status) => {
   *   if (status === "SUBSCRIBED") {
   *     channel.send({
   *       type: "broadcast",
   *       event: "cursor-pos",
   *       payload: { x: Math.random(), y: Math.random() },
   *     });
   *   }
   * });
   * ```
   *
   * @example Listen to presence sync
   * ```js
   * const channel = supabase.channel('room1')
   * channel
   *   .on('presence', { event: 'sync' }, () => {
   *     console.log('Synced presence state: ', channel.presenceState())
   *   })
   *   .subscribe(async (status) => {
   *     if (status === 'SUBSCRIBED') {
   *       await channel.track({ online_at: new Date().toISOString() })
   *     }
   *   })
   * ```
   *
   * @example Listen to presence join
   * ```js
   * const channel = supabase.channel('room1')
   * channel
   *   .on('presence', { event: 'join' }, ({ newPresences }) => {
   *     console.log('Newly joined presences: ', newPresences)
   *   })
   *   .subscribe(async (status) => {
   *     if (status === 'SUBSCRIBED') {
   *       await channel.track({ online_at: new Date().toISOString() })
   *     }
   *   })
   * ```
   *
   * @example Listen to presence leave
   * ```js
   * const channel = supabase.channel('room1')
   * channel
   *   .on('presence', { event: 'leave' }, ({ leftPresences }) => {
   *     console.log('Newly left presences: ', leftPresences)
   *   })
   *   .subscribe(async (status) => {
   *     if (status === 'SUBSCRIBED') {
   *       await channel.track({ online_at: new Date().toISOString() })
   *       await channel.untrack()
   *     }
   *   })
   * ```
   *
   * Registering the same `postgres_changes` filter more than once on a channel is a no-op: the
   * duplicate is ignored and an error is logged, since the server only ever creates one
   * subscription per distinct filter.
   *
   * @example Listen to all database changes
   * ```js
   * supabase
   *   .channel('room1')
   *   .on('postgres_changes', { event: '*', schema: '*' }, payload => {
   *     console.log('Change received!', payload)
   *   })
   *   .subscribe()
   * ```
   *
   * @example Listen to a specific table
   * ```js
   * supabase
   *   .channel('room1')
   *   .on('postgres_changes', { event: '*', schema: 'public', table: 'countries' }, payload => {
   *     console.log('Change received!', payload)
   *   })
   *   .subscribe()
   * ```
   *
   * @example Listen to inserts
   * ```js
   * supabase
   *   .channel('room1')
   *   .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'countries' }, payload => {
   *     console.log('Change received!', payload)
   *   })
   *   .subscribe()
   * ```
   *
   * @exampleDescription Listen to updates
   * By default, Supabase will send only the updated record. If you want to receive the previous values as well you can
   * enable full replication for the table you are listening to:
   *
   * ```sql
   * alter table "your_table" replica identity full;
   * ```
   *
   * @example Listen to updates
   * ```js
   * supabase
   *   .channel('room1')
   *   .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'countries' }, payload => {
   *     console.log('Change received!', payload)
   *   })
   *   .subscribe()
   * ```
   *
   * @exampleDescription Listen to deletes
   * By default, Supabase does not send deleted records. If you want to receive the deleted record you can
   * enable full replication for the table you are listening to:
   *
   * ```sql
   * alter table "your_table" replica identity full;
   * ```
   *
   * @example Listen to deletes
   * ```js
   * supabase
   *   .channel('room1')
   *   .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'countries' }, payload => {
   *     console.log('Change received!', payload)
   *   })
   *   .subscribe()
   * ```
   *
   * @exampleDescription Listen to multiple events
   * You can chain listeners if you want to listen to multiple events for each table.
   *
   * @example Listen to multiple events
   * ```js
   * supabase
   *   .channel('room1')
   *   .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'countries' }, handleRecordInserted)
   *   .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'countries' }, handleRecordDeleted)
   *   .subscribe()
   * ```
   *
   * @exampleDescription Listen to row level changes
   * You can listen to individual rows using the format `{table}:{col}=eq.{val}` - where `{col}` is the column name, and `{val}` is the value which you want to match.
   *
   * @example Listen to row level changes
   * ```js
   * supabase
   *   .channel('room1')
   *   .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'countries', filter: 'id=eq.200' }, handleRecordUpdated)
   *   .subscribe()
   * ```
   */
  on(type, filter2, callback) {
    const stateCheck = this.channelAdapter.isJoined() || this.channelAdapter.isJoining();
    const typeCheck = type === REALTIME_LISTEN_TYPES.PRESENCE || type === REALTIME_LISTEN_TYPES.POSTGRES_CHANGES;
    if (stateCheck && typeCheck) {
      this.socket.log("channel", `cannot add \`${type}\` callbacks for ${this.topic} after \`subscribe()\`.`);
      throw new Error(`cannot add \`${type}\` callbacks for ${this.topic} after \`subscribe()\`.`);
    }
    return this._on(type, filter2, callback);
  }
  /**
   * Sends a broadcast message explicitly via REST API.
   *
   * This method always uses the REST API endpoint regardless of WebSocket connection state.
   * Useful when you want to guarantee REST delivery or when gradually migrating from implicit REST fallback.
   *
   * Payloads that are `ArrayBuffer` or `ArrayBufferView` (e.g. `Uint8Array`) are sent as
   * `application/octet-stream`; all other payloads are JSON-encoded.
   *
   * @param event The name of the broadcast event
   * @param payload Payload to be sent (required)
   * @param opts Options including timeout and persist
   * @returns Promise resolving to object with success status, and error details if failed
   *
   * @category Realtime
   */
  async httpSend(event, payload, opts = {}) {
    var _a2;
    if (payload === void 0 || payload === null) {
      return Promise.reject(new Error("Payload is required for httpSend()"));
    }
    const isBinary = payload instanceof ArrayBuffer || ArrayBuffer.isView(payload);
    const headers = {
      apikey: this.socket.apiKey ? this.socket.apiKey : "",
      "Content-Type": isBinary ? "application/octet-stream" : "application/json"
    };
    if (this.socket.accessTokenValue) {
      headers["Authorization"] = `Bearer ${this.socket.accessTokenValue}`;
    }
    const url = new URL(this.broadcastEndpointURL);
    url.pathname += `/${encodeURIComponent(this.subTopic)}/events/${encodeURIComponent(event)}`;
    if (this.private) {
      url.searchParams.set("private", "true");
    }
    if (opts.persist) {
      if (!this.private) {
        return Promise.reject(new Error("Realtime httpSend() cannot store a message on a public channel."));
      }
      const ttl = typeof opts.persist === "object" ? opts.persist.ttl : void 0;
      if (ttl === void 0) {
        url.searchParams.set("persist", "true");
      } else {
        url.searchParams.set("persist[ttl]", String(ttl));
      }
    }
    const options2 = {
      method: "POST",
      headers,
      body: isBinary ? payload : JSON.stringify(payload)
    };
    const response = await this._fetchWithTimeout(url.toString(), options2, (_a2 = opts.timeout) !== null && _a2 !== void 0 ? _a2 : this.timeout);
    if (response.status === 202) {
      return { success: true };
    }
    if (response.status === 404) {
      return Promise.reject(new Error("httpSend() requires Realtime server v2.97.0 or newer; the endpoint returned 404. Update your Supabase CLI to a recent version, or upgrade the Realtime server in your self-hosted setup. See https://github.com/supabase/supabase-js/blob/master/packages/core/realtime-js/migrations/httpsend-server-version.md"));
    }
    let errorMessage = response.statusText;
    try {
      const errorBody = await response.json();
      errorMessage = errorBody.error || errorBody.message || errorMessage;
    } catch (_b2) {
    }
    return Promise.reject(new Error(errorMessage));
  }
  /**
   * Sends a message into the channel.
   *
   * @param args Arguments to send to channel
   * @param args.type The type of event to send
   * @param args.event The name of the event being sent
   * @param args.payload Payload to be sent
   * @param args.persist Stores the broadcast for replay on a private channel
   * @param opts Options to be used during the send process
   *
   * @category Realtime
   *
   * @remarks
   * - When using REST you don't need to subscribe to the channel
   * - REST calls are only available from 2.37.0 onwards
   * - If you create a channel only to send a REST broadcast, remove it from
   *   the client when the send completes
   *
   * @example Send a message via websocket
   * ```js
   * const channel = supabase.channel('room1')
   *
   * channel.subscribe((status) => {
   *   if (status === 'SUBSCRIBED') {
   *     channel.send({
   *       type: 'broadcast',
   *       event: 'cursor-pos',
   *       payload: { x: Math.random(), y: Math.random() },
   *     })
   *   }
   * })
   * ```
   *
   * @exampleResponse Send a message via websocket
   * ```js
   * ok | timed out | error
   * ```
   *
   * @example Send a message via REST
   * ```js
   * const channel = supabase.channel('room1')
   *
   * try {
   *   await channel.httpSend('cursor-pos', { x: Math.random(), y: Math.random() })
   * } finally {
   *   await supabase.removeChannel(channel)
   * }
   * ```
   */
  async send(args, opts = {}) {
    var _a2, _b2;
    if (args.type === "broadcast" && args.persist && (!this.private || this.socket.vsn === VSN_1_0_0)) {
      const persistError = this.private ? "Realtime send() cannot store a message with protocol 1.0.0. Use httpSend() or connect with vsn 2.0.0." : "Realtime send() cannot store a message on a public channel.";
      if (this.socket.hasLogger()) {
        this.socket.log("channel", persistError);
      } else {
        console.error(persistError);
      }
      return "error";
    }
    if (!this.channelAdapter.canPush() && args.type === "broadcast") {
      const fallbackWarning = "Realtime send() is automatically falling back to REST API. This behavior will be deprecated in the future. Please use httpSend() explicitly for REST delivery.";
      if (this.socket.hasLogger()) {
        this.socket.log("channel", fallbackWarning);
      } else {
        console.warn(fallbackWarning);
      }
      const { event, payload: endpoint_payload } = args;
      if (args.persist) {
        const persistError = "Realtime send() fell back to REST and cannot store this message. The batch endpoint does not support persistence. Use httpSend() or send after the channel is connected and subscribed.";
        if (this.socket.hasLogger()) {
          this.socket.log("channel", persistError);
        } else {
          console.error(persistError);
        }
        return "error";
      }
      const headers = {
        apikey: this.socket.apiKey ? this.socket.apiKey : "",
        "Content-Type": "application/json"
      };
      if (this.socket.accessTokenValue) {
        headers["Authorization"] = `Bearer ${this.socket.accessTokenValue}`;
      }
      const options2 = {
        method: "POST",
        headers,
        body: JSON.stringify({
          messages: [
            {
              topic: this.subTopic,
              event,
              payload: endpoint_payload,
              private: this.private
            }
          ]
        })
      };
      try {
        const response = await this._fetchWithTimeout(this.broadcastEndpointURL, options2, (_a2 = opts.timeout) !== null && _a2 !== void 0 ? _a2 : this.timeout);
        await ((_b2 = response.body) === null || _b2 === void 0 ? void 0 : _b2.cancel());
        return response.ok ? "ok" : "error";
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return "timed out";
        } else {
          return "error";
        }
      }
    } else {
      return new Promise((resolve) => {
        var _a3, _b3, _c;
        const push = this.channelAdapter.push(args.type, args, opts.timeout || this.timeout);
        if (args.type === "broadcast" && !((_c = (_b3 = (_a3 = this.params) === null || _a3 === void 0 ? void 0 : _a3.config) === null || _b3 === void 0 ? void 0 : _b3.broadcast) === null || _c === void 0 ? void 0 : _c.ack)) {
          resolve("ok");
        }
        push.receive("ok", () => resolve("ok"));
        push.receive("error", (response) => resolve(args.persist && typeof (response === null || response === void 0 ? void 0 : response.error) === "string" ? response.error : "error"));
        push.receive("timeout", () => resolve("timed out"));
      });
    }
  }
  /**
   * Updates the payload that will be sent the next time the channel joins (reconnects).
   * Useful for rotating access tokens or updating config without re-creating the channel.
   *
   * @category Realtime
   */
  updateJoinPayload(payload) {
    this.channelAdapter.updateJoinPayload(payload);
  }
  /**
   * Leaves the channel.
   *
   * Unsubscribes from server events, and instructs channel to terminate on server.
   * Triggers onClose() hooks.
   *
   * To receive leave acknowledgements, use the a `receive` hook to bind to the server ack, ie:
   * channel.unsubscribe().receive("ok", () => alert("left!") )
   *
   * @category Realtime
   */
  async unsubscribe(timeout = this.timeout) {
    return new Promise((resolve) => {
      this.channelAdapter.unsubscribe(timeout).receive("ok", () => resolve("ok")).receive("timeout", () => resolve("timed out")).receive("error", () => resolve("error"));
    });
  }
  /**
   * Destroys and stops related timers.
   *
   * @category Realtime
   */
  teardown() {
    this.channelAdapter.teardown();
  }
  /** @internal */
  async _fetchWithTimeout(url, options2, timeout) {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);
    const response = await this.socket.fetch(url, Object.assign(Object.assign({}, options2), { signal: controller.signal }));
    clearTimeout(id);
    return response;
  }
  /** @internal */
  _on(type, filter2, callback) {
    var _a2;
    const typeLower = type.toLocaleLowerCase();
    const filterValue = filter2 === null || filter2 === void 0 ? void 0 : filter2.filter;
    if (filterValue instanceof RealtimePostgresFilterBuilder || typeof filterValue === "object" && filterValue !== null && typeof filterValue.build === "function") {
      filter2 = Object.assign(Object.assign({}, filter2), { filter: filterValue.build() });
    }
    if (typeLower === REALTIME_LISTEN_TYPES.POSTGRES_CHANGES) {
      const duplicate = (_a2 = this.bindings[typeLower]) === null || _a2 === void 0 ? void 0 : _a2.find((bind) => _RealtimeChannel.isSamePostgresFilter(bind.filter, filter2));
      if (duplicate) {
        this.socket.log("error", `duplicate \`postgres_changes\` binding for ${this.topic} ignored`, filter2);
        return this;
      }
    }
    const ref = this.channelAdapter.on(type, callback);
    const binding = {
      type: typeLower,
      filter: filter2,
      callback,
      ref
    };
    if (this.bindings[typeLower]) {
      this.bindings[typeLower].push(binding);
    } else {
      this.bindings[typeLower] = [binding];
    }
    this._updateFilterMessage();
    return this;
  }
  /**
   * Registers a callback that will be executed when the channel closes.
   *
   * @internal
   */
  _onClose(callback) {
    this.channelAdapter.onClose(callback);
  }
  /**
   * Registers a callback that will be executed when the channel encounteres an error.
   *
   * @internal
   */
  _onError(callback) {
    this.channelAdapter.onError(callback);
  }
  /** @internal */
  _updateFilterMessage() {
    this.channelAdapter.updateFilterBindings((binding, payload, ref) => {
      var _a2, _b2, _c, _d, _e, _f, _g;
      const typeLower = binding.event.toLocaleLowerCase();
      if (this._notThisChannelEvent(typeLower, ref)) {
        return false;
      }
      const bind = (_a2 = this.bindings[typeLower]) === null || _a2 === void 0 ? void 0 : _a2.find((bind2) => bind2.ref === binding.ref);
      if (!bind) {
        return true;
      }
      if (["broadcast", "presence", "postgres_changes"].includes(typeLower)) {
        if ("id" in bind) {
          const bindId = bind.id;
          const bindEvent = (_b2 = bind.filter) === null || _b2 === void 0 ? void 0 : _b2.event;
          return bindId && ((_c = payload.ids) === null || _c === void 0 ? void 0 : _c.includes(bindId)) && (bindEvent === "*" || (bindEvent === null || bindEvent === void 0 ? void 0 : bindEvent.toLocaleLowerCase()) === ((_d = payload.data) === null || _d === void 0 ? void 0 : _d.type.toLocaleLowerCase()));
        } else {
          const bindEvent = (_f = (_e = bind === null || bind === void 0 ? void 0 : bind.filter) === null || _e === void 0 ? void 0 : _e.event) === null || _f === void 0 ? void 0 : _f.toLocaleLowerCase();
          return bindEvent === "*" || bindEvent === ((_g = payload === null || payload === void 0 ? void 0 : payload.event) === null || _g === void 0 ? void 0 : _g.toLocaleLowerCase());
        }
      } else {
        return bind.type.toLocaleLowerCase() === typeLower;
      }
    });
  }
  /** @internal */
  _notThisChannelEvent(event, ref) {
    const { close: close2, error, leave, join } = CHANNEL_EVENTS;
    const events = [close2, error, leave, join];
    return ref && events.includes(event) && ref !== this.joinPush.ref;
  }
  /** @internal */
  _updateFilterTransform() {
    this.channelAdapter.updatePayloadTransform((event, payload, ref) => {
      if (typeof payload === "object" && "ids" in payload) {
        const postgresChanges = payload.data;
        const { schema, table, commit_timestamp, type, errors } = postgresChanges;
        const enrichedPayload = {
          schema,
          table,
          commit_timestamp,
          eventType: type,
          new: {},
          old: {},
          errors
        };
        return Object.assign(Object.assign({}, enrichedPayload), this._getPayloadRecords(postgresChanges));
      }
      return payload;
    });
  }
  copyBindings(other) {
    if (this.joinedOnce) {
      throw new Error("cannot copy bindings into joined channel");
    }
    for (const kind in other.bindings) {
      for (const binding of other.bindings[kind]) {
        this._on(binding.type, binding.filter, binding.callback);
      }
    }
  }
  /**
   * Compares two optional filter values for equality.
   * Treats undefined, null, and empty string as equivalent empty values.
   * @internal
   */
  static isFilterValueEqual(serverValue, clientValue) {
    const normalizedServer = serverValue !== null && serverValue !== void 0 ? serverValue : void 0;
    const normalizedClient = clientValue !== null && clientValue !== void 0 ? clientValue : void 0;
    return normalizedServer === normalizedClient;
  }
  /**
   * Two `postgres_changes` filters are the same when the server would collapse them into a single
   * subscription.
   * @internal
   */
  static isSamePostgresFilter(a, b) {
    var _a2, _b2, _c, _d;
    const selectA = (_b2 = (_a2 = a === null || a === void 0 ? void 0 : a.select) === null || _a2 === void 0 ? void 0 : _a2.join()) !== null && _b2 !== void 0 ? _b2 : void 0;
    const selectB = (_d = (_c = b === null || b === void 0 ? void 0 : b.select) === null || _c === void 0 ? void 0 : _c.join()) !== null && _d !== void 0 ? _d : void 0;
    return (a === null || a === void 0 ? void 0 : a.event) === (b === null || b === void 0 ? void 0 : b.event) && _RealtimeChannel.isFilterValueEqual(a === null || a === void 0 ? void 0 : a.schema, b === null || b === void 0 ? void 0 : b.schema) && _RealtimeChannel.isFilterValueEqual(a === null || a === void 0 ? void 0 : a.table, b === null || b === void 0 ? void 0 : b.table) && _RealtimeChannel.isFilterValueEqual(a === null || a === void 0 ? void 0 : a.filter, b === null || b === void 0 ? void 0 : b.filter) && selectA === selectB;
  }
  /** @internal */
  _getPayloadRecords(payload) {
    const records = {
      new: {},
      old: {}
    };
    if (payload.type === "INSERT" || payload.type === "UPDATE") {
      records.new = convertChangeData(payload.columns, payload.record);
    }
    if (payload.type === "UPDATE" || payload.type === "DELETE") {
      records.old = convertChangeData(payload.columns, payload.old_record);
    }
    return records;
  }
};

// node_modules/@supabase/realtime-js/dist/module/phoenix/socketAdapter.js
var SocketAdapter = class {
  constructor(endPoint, options2) {
    this.socket = new Socket(endPoint, options2);
  }
  get timeout() {
    return this.socket.timeout;
  }
  get endPoint() {
    return this.socket.endPoint;
  }
  get transport() {
    return this.socket.transport;
  }
  get heartbeatIntervalMs() {
    return this.socket.heartbeatIntervalMs;
  }
  get heartbeatCallback() {
    return this.socket.heartbeatCallback;
  }
  set heartbeatCallback(callback) {
    this.socket.heartbeatCallback = callback;
  }
  get heartbeatTimer() {
    return this.socket.heartbeatTimer;
  }
  get pendingHeartbeatRef() {
    return this.socket.pendingHeartbeatRef;
  }
  get reconnectTimer() {
    return this.socket.reconnectTimer;
  }
  get vsn() {
    return this.socket.vsn;
  }
  get encode() {
    return this.socket.encode;
  }
  get decode() {
    return this.socket.decode;
  }
  get reconnectAfterMs() {
    return this.socket.reconnectAfterMs;
  }
  get sendBuffer() {
    return this.socket.sendBuffer;
  }
  get stateChangeCallbacks() {
    return this.socket.stateChangeCallbacks;
  }
  connect() {
    this.socket.connect();
  }
  disconnect(callback, code, reason, timeout = 1e4) {
    return new Promise((resolve) => {
      setTimeout(() => resolve("timeout"), timeout);
      this.socket.disconnect(() => {
        callback();
        resolve("ok");
      }, code, reason);
    });
  }
  push(data) {
    this.socket.push(data);
  }
  log(kind, msg, data) {
    this.socket.log(kind, msg, data);
  }
  hasLogger() {
    return this.socket.hasLogger();
  }
  makeRef() {
    return this.socket.makeRef();
  }
  onOpen(callback) {
    this.socket.onOpen(callback);
  }
  onClose(callback) {
    this.socket.onClose(callback);
  }
  onError(callback) {
    this.socket.onError(callback);
  }
  onMessage(callback) {
    this.socket.onMessage(callback);
  }
  isConnected() {
    return this.socket.isConnected();
  }
  isConnecting() {
    return this.socket.connectionState() == CONNECTION_STATE.connecting;
  }
  isDisconnecting() {
    return this.socket.connectionState() == CONNECTION_STATE.closing;
  }
  connectionState() {
    return this.socket.connectionState();
  }
  endPointURL() {
    return this.socket.endPointURL();
  }
  sendHeartbeat() {
    this.socket.sendHeartbeat();
  }
  /**
   * @internal
   */
  getSocket() {
    return this.socket;
  }
};

// node_modules/@supabase/realtime-js/dist/module/RealtimeClient.js
var CONNECTION_TIMEOUTS = {
  HEARTBEAT_INTERVAL: 25e3,
  RECONNECT_DELAY: 10,
  HEARTBEAT_TIMEOUT_FALLBACK: 100
};
var RECONNECT_INTERVALS = [1e3, 2e3, 5e3, 1e4];
var DEFAULT_RECONNECT_FALLBACK = 1e4;
function createMemorySessionStorage() {
  const store = /* @__PURE__ */ new Map();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    key(index) {
      var _a2;
      return (_a2 = Array.from(store.keys())[index]) !== null && _a2 !== void 0 ? _a2 : null;
    },
    removeItem(key) {
      store.delete(key);
    },
    setItem(key, value) {
      store.set(key, String(value));
    }
  };
}
function resolveSessionStorage() {
  try {
    if (typeof globalThis !== "undefined" && globalThis.sessionStorage) {
      return globalThis.sessionStorage;
    }
  } catch (_a2) {
  }
  return createMemorySessionStorage();
}
var WORKER_SCRIPT = `
  addEventListener("message", (e) => {
    if (e.data.event === "start") {
      setInterval(() => postMessage({ event: "keepAlive" }), e.data.interval);
    }
  });`;
var RealtimeClient = class {
  get endPoint() {
    return this.socketAdapter.endPoint;
  }
  get timeout() {
    return this.socketAdapter.timeout;
  }
  get transport() {
    return this.socketAdapter.transport;
  }
  get heartbeatCallback() {
    return this.socketAdapter.heartbeatCallback;
  }
  get heartbeatIntervalMs() {
    return this.socketAdapter.heartbeatIntervalMs;
  }
  get heartbeatTimer() {
    if (this.worker) {
      return this._workerHeartbeatTimer;
    }
    return this.socketAdapter.heartbeatTimer;
  }
  get pendingHeartbeatRef() {
    if (this.worker) {
      return this._pendingWorkerHeartbeatRef;
    }
    return this.socketAdapter.pendingHeartbeatRef;
  }
  get reconnectTimer() {
    return this.socketAdapter.reconnectTimer;
  }
  get vsn() {
    return this.socketAdapter.vsn;
  }
  get encode() {
    return this.socketAdapter.encode;
  }
  get decode() {
    return this.socketAdapter.decode;
  }
  get reconnectAfterMs() {
    return this.socketAdapter.reconnectAfterMs;
  }
  get sendBuffer() {
    return this.socketAdapter.sendBuffer;
  }
  get stateChangeCallbacks() {
    return this.socketAdapter.stateChangeCallbacks;
  }
  /**
   * Initializes the Socket.
   *
   * @param endPoint The string WebSocket endpoint, ie, "ws://example.com/socket", "wss://example.com", "/socket" (inherited host & protocol)
   * @param options.transport The Websocket Transport, for example WebSocket. This can be a custom implementation
   * @param options.timeout The default timeout in milliseconds to trigger push timeouts.
   * @param options.params The optional params to pass when connecting.
   * @param options.headers Deprecated: headers cannot be set on websocket connections and this option will be removed in the future.
   * @param options.heartbeatIntervalMs The millisec interval to send a heartbeat message.
   * @param options.heartbeatCallback The optional function to handle heartbeat status and latency.
   * @param options.logger The optional function for specialized logging, ie: logger: (kind, msg, data) => { console.log(`${kind}: ${msg}`, data) }
   * @param options.logLevel Sets the log level for Realtime
   * @param options.encode The function to encode outgoing messages. Defaults to JSON: (payload, callback) => callback(JSON.stringify(payload))
   * @param options.decode The function to decode incoming messages. Defaults to Serializer's decode.
   * @param options.reconnectAfterMs he optional function that returns the millsec reconnect interval. Defaults to stepped backoff off.
   * @param options.worker Use Web Worker to set a side flow. Defaults to false.
   * @param options.workerUrl The URL of the worker script. Defaults to https://realtime.supabase.com/worker.js that includes a heartbeat event call to keep the connection alive.
   * @param options.vsn The protocol version to use when connecting. Supported versions are "1.0.0" and "2.0.0". Defaults to "2.0.0".
   *
   * @category Realtime
   *
   * @example Using supabase-js (recommended)
   * ```ts
   * import { createClient } from '@supabase/supabase-js'
   *
   * const supabase = createClient('https://xyzcompany.supabase.co', 'your-publishable-key')
   * const channel = supabase.channel('room1')
   * channel
   *   .on('broadcast', { event: 'cursor-pos' }, (payload) => console.log(payload))
   *   .subscribe()
   * ```
   *
   * @example Standalone import for bundle-sensitive environments
   * ```ts
   * import RealtimeClient from '@supabase/realtime-js'
   *
   * const client = new RealtimeClient('https://xyzcompany.supabase.co/realtime/v1', {
   *   params: { apikey: 'your-publishable-key' },
   * })
   * client.connect()
   * ```
   */
  constructor(endPoint, options2) {
    var _a2;
    this.channels = new Array();
    this.accessTokenValue = null;
    this.accessToken = null;
    this.apiKey = null;
    this.httpEndpoint = "";
    this.headers = {};
    this.params = {};
    this.ref = 0;
    this.serializer = new serializer_default();
    this._manuallySetToken = false;
    this._authPromise = null;
    this._authGeneration = 0;
    this._workerHeartbeatTimer = void 0;
    this._pendingWorkerHeartbeatRef = null;
    this._pendingDisconnectTimer = null;
    this._disconnectOnEmptyChannelsAfterMs = 0;
    this._resolveFetch = (customFetch) => {
      if (customFetch) {
        return (...args) => customFetch(...args);
      }
      return (...args) => fetch(...args);
    };
    if (!((_a2 = options2 === null || options2 === void 0 ? void 0 : options2.params) === null || _a2 === void 0 ? void 0 : _a2.apikey)) {
      throw new Error("API key is required to connect to Realtime");
    }
    this.apiKey = options2.params.apikey;
    const socketAdapterOptions = this._initializeOptions(options2);
    this.socketAdapter = new SocketAdapter(endPoint, socketAdapterOptions);
    this.httpEndpoint = httpEndpointURL(endPoint);
    this.fetch = this._resolveFetch(options2 === null || options2 === void 0 ? void 0 : options2.fetch);
  }
  /**
   * Connects the socket, unless already connected.
   *
   * @category Realtime
   */
  connect() {
    if (this.isConnecting() || this.isDisconnecting() || this.isConnected()) {
      return;
    }
    if (this.accessToken && !this._authPromise) {
      this._setAuthSafely("connect");
    }
    this._setupConnectionHandlers();
    try {
      this.socketAdapter.connect();
    } catch (error) {
      const errorMessage = error.message;
      throw new Error(`WebSocket not available: ${errorMessage}`);
    }
    this._handleNodeJsRaceCondition();
  }
  /**
   * Returns the URL of the websocket.
   * @returns string The URL of the websocket.
   *
   * @category Realtime
   */
  endpointURL() {
    return this.socketAdapter.endPointURL();
  }
  /**
   * Disconnects the socket.
   *
   * @param code A numeric status code to send on disconnect.
   * @param reason A custom reason for the disconnect.
   *
   * @category Realtime
   */
  async disconnect(code, reason) {
    this._cancelPendingDisconnect();
    if (this.isDisconnecting()) {
      return "ok";
    }
    return await this.socketAdapter.disconnect(() => {
      clearInterval(this._workerHeartbeatTimer);
      this._terminateWorker();
    }, code, reason);
  }
  /**
   * Returns all created channels
   *
   * @category Realtime
   */
  getChannels() {
    return this.channels;
  }
  /**
   * Unsubscribes, removes and tears down a single channel
   * @param channel A RealtimeChannel instance
   *
   * @category Realtime
   */
  async removeChannel(channel) {
    const status = await channel.unsubscribe();
    if (status === "ok") {
      channel.teardown();
    }
    return status;
  }
  /**
   * Unsubscribes, removes and tears down all channels
   *
   * @category Realtime
   */
  async removeAllChannels() {
    const promises = this.channels.map(async (channel) => {
      const result2 = await channel.unsubscribe();
      channel.teardown();
      return result2;
    });
    const result = await Promise.all(promises);
    await this.disconnect();
    return result;
  }
  /**
   * Logs the message.
   *
   * For customized logging, `this.logger` can be overridden in Client constructor.
   *
   * @category Realtime
   */
  log(kind, msg, data) {
    this.socketAdapter.log(kind, msg, data);
  }
  /**
   * Returns true if a custom `logger` has been configured on this client.
   *
   * @category Realtime
   */
  hasLogger() {
    return this.socketAdapter.hasLogger();
  }
  /**
   * Returns the current state of the socket.
   *
   * @category Realtime
   */
  connectionState() {
    return this.socketAdapter.connectionState() || CONNECTION_STATE.closed;
  }
  /**
   * Returns `true` is the connection is open.
   *
   * @category Realtime
   */
  isConnected() {
    return this.socketAdapter.isConnected();
  }
  /**
   * Returns `true` if the connection is currently connecting.
   *
   * @category Realtime
   */
  isConnecting() {
    return this.socketAdapter.isConnecting();
  }
  /**
   * Returns `true` if the connection is currently disconnecting.
   *
   * @category Realtime
   */
  isDisconnecting() {
    return this.socketAdapter.isDisconnecting();
  }
  /**
   * Creates (or reuses) a {@link RealtimeChannel} for the provided topic.
   *
   * Topics are automatically prefixed with `realtime:` to match the Realtime service.
   * If a channel with the same topic already exists it will be returned instead of creating
   * a duplicate connection.
   *
   * @category Realtime
   */
  channel(topic, params = { config: {} }) {
    const realtimeTopic = `realtime:${topic}`;
    const exists = this.getChannels().find((c) => c.topic === realtimeTopic);
    if (!exists) {
      const chan = new RealtimeChannel(`realtime:${topic}`, params, this);
      this._cancelPendingDisconnect();
      this.channels.push(chan);
      return chan;
    } else {
      return exists;
    }
  }
  /**
   * Push out a message if the socket is connected.
   *
   * If the socket is not connected, the message gets enqueued within a local buffer, and sent out when a connection is next established.
   *
   * @category Realtime
   */
  push(data) {
    this.socketAdapter.push(data);
  }
  /**
   * Sets the JWT access token used for channel subscription authorization and Realtime RLS.
   *
   * If param is null it will use the `accessToken` callback function or the token set on the client.
   *
   * On callback used, it will set the value of the token internal to the client.
   *
   * When a token is explicitly provided AND no `accessToken` callback is configured,
   * it will be preserved across channel operations (including removeChannel and
   * resubscribe) and the client stays in manual-token mode.
   *
   * When an `accessToken` callback IS configured, the callback is the source of truth:
   * the client remains in callback mode and continues to refresh from it on heartbeat,
   * even after a bootstrap/override `setAuth(token)` call.
   *
   * The callback is called on connect and on every heartbeat (`heartbeatIntervalMs`,
   * default 25000ms). Its token must stay valid past the next call, or the server closes
   * the channel at expiry with no automatic resubscribe.
   *
   * @param token A JWT string to override the token set on the client.
   *
   * @example Setting the authorization header
   * // Use a manual token (preserved across resubscribes when no accessToken callback is set)
   * client.realtime.setAuth('my-custom-jwt')
   *
   * // Switch back to using the accessToken callback
   * client.realtime.setAuth()
   *
   * @category Realtime
   */
  async setAuth(token = null) {
    const authGeneration = ++this._authGeneration;
    const authPromise = this._performAuth(token, authGeneration);
    if (authGeneration === this._authGeneration) {
      this._authPromise = authPromise;
    }
    try {
      await authPromise;
    } finally {
      if (this._authPromise === authPromise) {
        this._authPromise = null;
      }
    }
  }
  /**
   * Returns true if the current access token was explicitly set via setAuth(token),
   * false if it was obtained via the accessToken callback.
   * @internal
   */
  _isManualToken() {
    return this._manuallySetToken;
  }
  /**
   * Sends a heartbeat message if the socket is connected.
   *
   * @category Realtime
   */
  async sendHeartbeat() {
    this.socketAdapter.sendHeartbeat();
  }
  /**
   * Sets a callback that receives lifecycle events for internal heartbeat messages.
   * Useful for instrumenting connection health (e.g. sent/ok/timeout).
   *
   * @category Realtime
   */
  onHeartbeat(callback) {
    this.socketAdapter.heartbeatCallback = this._wrapHeartbeatCallback(callback);
  }
  /**
   * Return the next message ref, accounting for overflows
   *
   * @internal
   */
  _makeRef() {
    return this.socketAdapter.makeRef();
  }
  /**
   * Removes a channel from RealtimeClient
   *
   * @param channel An open subscription.
   *
   * @internal
   */
  _remove(channel) {
    this.channels = this.channels.filter((c) => c.topic !== channel.topic);
    if (this.channels.length === 0) {
      this.log("transport", "no channels remaining, scheduling disconnect");
      this._schedulePendingDisconnect();
    }
  }
  /** @internal */
  _schedulePendingDisconnect() {
    this._cancelPendingDisconnect();
    if (this._disconnectOnEmptyChannelsAfterMs === 0) {
      this.log("transport", "disconnecting immediately - no channels");
      this.disconnect();
      return;
    }
    this._pendingDisconnectTimer = setTimeout(() => {
      this._pendingDisconnectTimer = null;
      if (this.channels.length === 0) {
        this.log("transport", "deferred disconnect fired - no channels, disconnecting");
        this.disconnect();
      }
    }, this._disconnectOnEmptyChannelsAfterMs);
    this.log("transport", `deferred disconnect scheduled in ${this._disconnectOnEmptyChannelsAfterMs}ms`);
  }
  /** @internal */
  _cancelPendingDisconnect() {
    if (this._pendingDisconnectTimer !== null) {
      this.log("transport", "pending disconnect cancelled - channel activity detected");
      clearTimeout(this._pendingDisconnectTimer);
      this._pendingDisconnectTimer = null;
    }
  }
  /**
   * Perform the actual auth operation
   * @internal
   */
  async _performAuth(token, authGeneration) {
    let tokenToSend;
    let isManualToken = false;
    if (token) {
      tokenToSend = token;
      isManualToken = true;
    } else if (this.accessToken) {
      try {
        tokenToSend = await this.accessToken();
      } catch (e) {
        this.log("error", "Error fetching access token from callback", e);
        tokenToSend = this.accessTokenValue;
      }
    } else {
      tokenToSend = this.accessTokenValue;
    }
    if (authGeneration !== this._authGeneration) {
      return;
    }
    if (this.accessToken) {
      this._manuallySetToken = false;
    } else if (isManualToken) {
      this._manuallySetToken = true;
    }
    if (this.accessTokenValue != tokenToSend) {
      this.accessTokenValue = tokenToSend;
      this.channels.forEach((channel) => {
        const payload = {
          access_token: tokenToSend,
          version: DEFAULT_VERSION
        };
        channel.updateJoinPayload(payload);
        if (channel.joinedOnce && channel.channelAdapter.isJoined()) {
          channel.channelAdapter.push(CHANNEL_EVENTS.access_token, {
            access_token: tokenToSend
          });
        }
      });
    }
  }
  /**
   * Wait for any in-flight auth operations to complete
   * @internal
   */
  async _waitForAuthIfNeeded() {
    if (this._authPromise) {
      await this._authPromise;
    }
  }
  /**
   * Safely call setAuth with standardized error handling
   * @internal
   */
  _setAuthSafely(context = "general") {
    if (!this._isManualToken()) {
      this.setAuth().catch((e) => {
        this.log("error", `Error setting auth in ${context}`, e);
      });
    }
  }
  /** @internal */
  _setupConnectionHandlers() {
    this.socketAdapter.onOpen(() => {
      const authPromise = this._authPromise || (this.accessToken && !this.accessTokenValue ? this.setAuth() : Promise.resolve());
      authPromise.catch((e) => {
        this.log("error", "error waiting for auth on connect", e);
      });
      if (this.worker && !this.workerRef) {
        this._startWorkerHeartbeat();
      }
    });
    this.socketAdapter.onClose(() => {
      if (this.worker && this.workerRef) {
        this._terminateWorker();
      }
    });
    this.socketAdapter.onMessage((message) => {
      if (message.ref && message.ref === this._pendingWorkerHeartbeatRef) {
        this._pendingWorkerHeartbeatRef = null;
      }
    });
  }
  /** @internal */
  _handleNodeJsRaceCondition() {
    if (this.socketAdapter.isConnected()) {
      this.socketAdapter.getSocket().onConnOpen();
    }
  }
  /** @internal */
  _wrapHeartbeatCallback(heartbeatCallback) {
    return (status, latency) => {
      if (status === "disconnected")
        return;
      if (status == "sent")
        this._setAuthSafely();
      if (heartbeatCallback)
        heartbeatCallback(status, latency);
    };
  }
  /** @internal */
  _startWorkerHeartbeat() {
    if (this.workerUrl) {
      this.log("worker", `starting worker for from ${this.workerUrl}`);
    } else {
      this.log("worker", `starting default worker`);
    }
    const objectUrl = this._workerObjectUrl(this.workerUrl);
    this.workerRef = new Worker(objectUrl);
    this.workerRef.onerror = (error) => {
      this.log("worker", "worker error", error.message);
      this._terminateWorker();
      this.disconnect();
    };
    this.workerRef.onmessage = (event) => {
      if (event.data.event === "keepAlive") {
        this.sendHeartbeat();
      }
    };
    this.workerRef.postMessage({
      event: "start",
      interval: this.heartbeatIntervalMs
    });
  }
  /**
   * Terminate the Web Worker and clear the reference
   * @internal
   */
  _terminateWorker() {
    if (this.workerRef) {
      this.log("worker", "terminating worker");
      this.workerRef.terminate();
      this.workerRef = void 0;
    }
  }
  /** @internal */
  _workerObjectUrl(url) {
    let result_url;
    if (url) {
      result_url = url;
    } else {
      const blob = new Blob([WORKER_SCRIPT], { type: "application/javascript" });
      result_url = URL.createObjectURL(blob);
    }
    return result_url;
  }
  /**
   * Initialize socket options with defaults
   * @internal
   */
  _initializeOptions(options2) {
    var _a2, _b2, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m;
    this.worker = (_a2 = options2 === null || options2 === void 0 ? void 0 : options2.worker) !== null && _a2 !== void 0 ? _a2 : false;
    this.accessToken = (_b2 = options2 === null || options2 === void 0 ? void 0 : options2.accessToken) !== null && _b2 !== void 0 ? _b2 : null;
    const result = {};
    result.timeout = (_c = options2 === null || options2 === void 0 ? void 0 : options2.timeout) !== null && _c !== void 0 ? _c : DEFAULT_TIMEOUT;
    result.heartbeatIntervalMs = (_d = options2 === null || options2 === void 0 ? void 0 : options2.heartbeatIntervalMs) !== null && _d !== void 0 ? _d : CONNECTION_TIMEOUTS.HEARTBEAT_INTERVAL;
    this._disconnectOnEmptyChannelsAfterMs = (_e = options2 === null || options2 === void 0 ? void 0 : options2.disconnectOnEmptyChannelsAfterMs) !== null && _e !== void 0 ? _e : 2 * ((_f = options2 === null || options2 === void 0 ? void 0 : options2.heartbeatIntervalMs) !== null && _f !== void 0 ? _f : CONNECTION_TIMEOUTS.HEARTBEAT_INTERVAL);
    result.transport = (_g = options2 === null || options2 === void 0 ? void 0 : options2.transport) !== null && _g !== void 0 ? _g : websocket_factory_default.getWebSocketConstructor();
    result.params = options2 === null || options2 === void 0 ? void 0 : options2.params;
    result.logger = options2 === null || options2 === void 0 ? void 0 : options2.logger;
    result.heartbeatCallback = this._wrapHeartbeatCallback(options2 === null || options2 === void 0 ? void 0 : options2.heartbeatCallback);
    result.sessionStorage = (_h = options2 === null || options2 === void 0 ? void 0 : options2.sessionStorage) !== null && _h !== void 0 ? _h : resolveSessionStorage();
    result.reconnectAfterMs = (_j = options2 === null || options2 === void 0 ? void 0 : options2.reconnectAfterMs) !== null && _j !== void 0 ? _j : ((tries) => {
      return RECONNECT_INTERVALS[tries - 1] || DEFAULT_RECONNECT_FALLBACK;
    });
    let defaultEncode;
    let defaultDecode;
    const vsn = (_k = options2 === null || options2 === void 0 ? void 0 : options2.vsn) !== null && _k !== void 0 ? _k : DEFAULT_VSN;
    switch (vsn) {
      case VSN_1_0_0:
        defaultEncode = (payload, callback) => {
          return callback(JSON.stringify(payload));
        };
        defaultDecode = (payload, callback) => {
          return callback(JSON.parse(payload));
        };
        break;
      case VSN_2_0_0:
        defaultEncode = this.serializer.encode.bind(this.serializer);
        defaultDecode = this.serializer.decode.bind(this.serializer);
        break;
      default:
        throw new Error(`Unsupported serializer version: ${vsn}`);
    }
    result.vsn = vsn;
    result.encode = (_l = options2 === null || options2 === void 0 ? void 0 : options2.encode) !== null && _l !== void 0 ? _l : defaultEncode;
    result.decode = (_m = options2 === null || options2 === void 0 ? void 0 : options2.decode) !== null && _m !== void 0 ? _m : defaultDecode;
    result.beforeReconnect = this._reconnectAuth.bind(this);
    if ((options2 === null || options2 === void 0 ? void 0 : options2.logLevel) || (options2 === null || options2 === void 0 ? void 0 : options2.log_level)) {
      this.logLevel = options2.logLevel || options2.log_level;
      result.params = Object.assign(Object.assign({}, result.params), { log_level: this.logLevel });
    }
    if (this.worker) {
      if (typeof window !== "undefined" && !window.Worker) {
        throw new Error("Web Worker is not supported");
      }
      this.workerUrl = options2 === null || options2 === void 0 ? void 0 : options2.workerUrl;
      result.autoSendHeartbeat = !this.worker;
    }
    return result;
  }
  /** @internal */
  async _reconnectAuth() {
    await this._waitForAuthIfNeeded();
    if (!this.isConnected()) {
      this.connect();
    }
  }
};

// node_modules/iceberg-js/dist/index.mjs
var IcebergError = class extends Error {
  constructor(message, opts) {
    super(message);
    this.name = "IcebergError";
    this.status = opts.status;
    this.icebergType = opts.icebergType;
    this.icebergCode = opts.icebergCode;
    this.details = opts.details;
    this.isCommitStateUnknown = opts.icebergType === "CommitStateUnknownException" || [500, 502, 504].includes(opts.status) && opts.icebergType?.includes("CommitState") === true;
  }
  /**
   * Returns true if the error is a 404 Not Found error.
   */
  isNotFound() {
    return this.status === 404;
  }
  /**
   * Returns true if the error is a 409 Conflict error.
   */
  isConflict() {
    return this.status === 409;
  }
  /**
   * Returns true if the error is a 419 Authentication Timeout error.
   */
  isAuthenticationTimeout() {
    return this.status === 419;
  }
};
function buildUrl(baseUrl, path, query) {
  const url = new URL(path, baseUrl);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== void 0) {
        url.searchParams.set(key, value);
      }
    }
  }
  return url.toString();
}
async function buildAuthHeaders(auth2) {
  if (!auth2 || auth2.type === "none") {
    return {};
  }
  if (auth2.type === "bearer") {
    return { Authorization: `Bearer ${auth2.token}` };
  }
  if (auth2.type === "header") {
    return { [auth2.name]: auth2.value };
  }
  if (auth2.type === "custom") {
    return await auth2.getHeaders();
  }
  return {};
}
function createFetchClient(options2) {
  const fetchFn = options2.fetchImpl ?? globalThis.fetch;
  return {
    async request({
      method,
      path,
      query,
      body,
      headers
    }) {
      const url = buildUrl(options2.baseUrl, path, query);
      const authHeaders = await buildAuthHeaders(options2.auth);
      const res = await fetchFn(url, {
        method,
        headers: {
          ...body ? { "Content-Type": "application/json" } : {},
          ...authHeaders,
          ...headers
        },
        body: body ? JSON.stringify(body) : void 0
      });
      const text = await res.text();
      const isJson = (res.headers.get("content-type") || "").includes("application/json");
      const data = isJson && text ? JSON.parse(text) : text;
      if (!res.ok) {
        const errBody = isJson ? data : void 0;
        const errorDetail = errBody?.error;
        throw new IcebergError(
          errorDetail?.message ?? `Request failed with status ${res.status}`,
          {
            status: res.status,
            icebergType: errorDetail?.type,
            icebergCode: errorDetail?.code,
            details: errBody
          }
        );
      }
      return { status: res.status, headers: res.headers, data };
    }
  };
}
function namespaceToPath(namespace) {
  return namespace.join("");
}
var NamespaceOperations = class {
  constructor(client2, prefix = "") {
    this.client = client2;
    this.prefix = prefix;
  }
  async listNamespaces(parent) {
    const query = parent ? { parent: namespaceToPath(parent.namespace) } : void 0;
    const response = await this.client.request({
      method: "GET",
      path: `${this.prefix}/namespaces`,
      query
    });
    return response.data.namespaces.map((ns) => ({ namespace: ns }));
  }
  async createNamespace(id, metadata) {
    const request = {
      namespace: id.namespace,
      properties: metadata?.properties
    };
    const response = await this.client.request({
      method: "POST",
      path: `${this.prefix}/namespaces`,
      body: request
    });
    return response.data;
  }
  async dropNamespace(id) {
    await this.client.request({
      method: "DELETE",
      path: `${this.prefix}/namespaces/${namespaceToPath(id.namespace)}`
    });
  }
  async loadNamespaceMetadata(id) {
    const response = await this.client.request({
      method: "GET",
      path: `${this.prefix}/namespaces/${namespaceToPath(id.namespace)}`
    });
    return {
      properties: response.data.properties
    };
  }
  async namespaceExists(id) {
    try {
      await this.client.request({
        method: "HEAD",
        path: `${this.prefix}/namespaces/${namespaceToPath(id.namespace)}`
      });
      return true;
    } catch (error) {
      if (error instanceof IcebergError && error.status === 404) {
        return false;
      }
      throw error;
    }
  }
  async createNamespaceIfNotExists(id, metadata) {
    try {
      return await this.createNamespace(id, metadata);
    } catch (error) {
      if (error instanceof IcebergError && error.status === 409) {
        return;
      }
      throw error;
    }
  }
};
function namespaceToPath2(namespace) {
  return namespace.join("");
}
var TableOperations = class {
  constructor(client2, prefix = "", accessDelegation) {
    this.client = client2;
    this.prefix = prefix;
    this.accessDelegation = accessDelegation;
  }
  async listTables(namespace) {
    const response = await this.client.request({
      method: "GET",
      path: `${this.prefix}/namespaces/${namespaceToPath2(namespace.namespace)}/tables`
    });
    return response.data.identifiers;
  }
  async createTable(namespace, request) {
    const headers = {};
    if (this.accessDelegation) {
      headers["X-Iceberg-Access-Delegation"] = this.accessDelegation;
    }
    const response = await this.client.request({
      method: "POST",
      path: `${this.prefix}/namespaces/${namespaceToPath2(namespace.namespace)}/tables`,
      body: request,
      headers
    });
    return response.data.metadata;
  }
  async updateTable(id, request) {
    const response = await this.client.request({
      method: "POST",
      path: `${this.prefix}/namespaces/${namespaceToPath2(id.namespace)}/tables/${id.name}`,
      body: request
    });
    return {
      "metadata-location": response.data["metadata-location"],
      metadata: response.data.metadata
    };
  }
  async dropTable(id, options2) {
    await this.client.request({
      method: "DELETE",
      path: `${this.prefix}/namespaces/${namespaceToPath2(id.namespace)}/tables/${id.name}`,
      query: { purgeRequested: String(options2?.purge ?? false) }
    });
  }
  async loadTable(id) {
    const headers = {};
    if (this.accessDelegation) {
      headers["X-Iceberg-Access-Delegation"] = this.accessDelegation;
    }
    const response = await this.client.request({
      method: "GET",
      path: `${this.prefix}/namespaces/${namespaceToPath2(id.namespace)}/tables/${id.name}`,
      headers
    });
    return response.data.metadata;
  }
  async tableExists(id) {
    const headers = {};
    if (this.accessDelegation) {
      headers["X-Iceberg-Access-Delegation"] = this.accessDelegation;
    }
    try {
      await this.client.request({
        method: "HEAD",
        path: `${this.prefix}/namespaces/${namespaceToPath2(id.namespace)}/tables/${id.name}`,
        headers
      });
      return true;
    } catch (error) {
      if (error instanceof IcebergError && error.status === 404) {
        return false;
      }
      throw error;
    }
  }
  async createTableIfNotExists(namespace, request) {
    try {
      return await this.createTable(namespace, request);
    } catch (error) {
      if (error instanceof IcebergError && error.status === 409) {
        return await this.loadTable({ namespace: namespace.namespace, name: request.name });
      }
      throw error;
    }
  }
};
var IcebergRestCatalog = class {
  /**
   * Creates a new Iceberg REST Catalog client.
   *
   * @param options - Configuration options for the catalog client
   */
  constructor(options2) {
    let prefix = "v1";
    if (options2.catalogName) {
      prefix += `/${options2.catalogName}`;
    }
    const baseUrl = options2.baseUrl.endsWith("/") ? options2.baseUrl : `${options2.baseUrl}/`;
    this.client = createFetchClient({
      baseUrl,
      auth: options2.auth,
      fetchImpl: options2.fetch
    });
    this.accessDelegation = options2.accessDelegation?.join(",");
    this.namespaceOps = new NamespaceOperations(this.client, prefix);
    this.tableOps = new TableOperations(this.client, prefix, this.accessDelegation);
  }
  /**
   * Lists all namespaces in the catalog.
   *
   * @param parent - Optional parent namespace to list children under
   * @returns Array of namespace identifiers
   *
   * @example
   * ```typescript
   * // List all top-level namespaces
   * const namespaces = await catalog.listNamespaces();
   *
   * // List namespaces under a parent
   * const children = await catalog.listNamespaces({ namespace: ['analytics'] });
   * ```
   */
  async listNamespaces(parent) {
    return this.namespaceOps.listNamespaces(parent);
  }
  /**
   * Creates a new namespace in the catalog.
   *
   * @param id - Namespace identifier to create
   * @param metadata - Optional metadata properties for the namespace
   * @returns Response containing the created namespace and its properties
   *
   * @example
   * ```typescript
   * const response = await catalog.createNamespace(
   *   { namespace: ['analytics'] },
   *   { properties: { owner: 'data-team' } }
   * );
   * console.log(response.namespace); // ['analytics']
   * console.log(response.properties); // { owner: 'data-team', ... }
   * ```
   */
  async createNamespace(id, metadata) {
    return this.namespaceOps.createNamespace(id, metadata);
  }
  /**
   * Drops a namespace from the catalog.
   *
   * The namespace must be empty (contain no tables) before it can be dropped.
   *
   * @param id - Namespace identifier to drop
   *
   * @example
   * ```typescript
   * await catalog.dropNamespace({ namespace: ['analytics'] });
   * ```
   */
  async dropNamespace(id) {
    await this.namespaceOps.dropNamespace(id);
  }
  /**
   * Loads metadata for a namespace.
   *
   * @param id - Namespace identifier to load
   * @returns Namespace metadata including properties
   *
   * @example
   * ```typescript
   * const metadata = await catalog.loadNamespaceMetadata({ namespace: ['analytics'] });
   * console.log(metadata.properties);
   * ```
   */
  async loadNamespaceMetadata(id) {
    return this.namespaceOps.loadNamespaceMetadata(id);
  }
  /**
   * Lists all tables in a namespace.
   *
   * @param namespace - Namespace identifier to list tables from
   * @returns Array of table identifiers
   *
   * @example
   * ```typescript
   * const tables = await catalog.listTables({ namespace: ['analytics'] });
   * console.log(tables); // [{ namespace: ['analytics'], name: 'events' }, ...]
   * ```
   */
  async listTables(namespace) {
    return this.tableOps.listTables(namespace);
  }
  /**
   * Creates a new table in the catalog.
   *
   * @param namespace - Namespace to create the table in
   * @param request - Table creation request including name, schema, partition spec, etc.
   * @returns Table metadata for the created table
   *
   * @example
   * ```typescript
   * const metadata = await catalog.createTable(
   *   { namespace: ['analytics'] },
   *   {
   *     name: 'events',
   *     schema: {
   *       type: 'struct',
   *       fields: [
   *         { id: 1, name: 'id', type: 'long', required: true },
   *         { id: 2, name: 'timestamp', type: 'timestamp', required: true }
   *       ],
   *       'schema-id': 0
   *     },
   *     'partition-spec': {
   *       'spec-id': 0,
   *       fields: [
   *         { source_id: 2, field_id: 1000, name: 'ts_day', transform: 'day' }
   *       ]
   *     }
   *   }
   * );
   * ```
   */
  async createTable(namespace, request) {
    return this.tableOps.createTable(namespace, request);
  }
  /**
   * Updates an existing table's metadata.
   *
   * Can update the schema, partition spec, or properties of a table.
   *
   * @param id - Table identifier to update
   * @param request - Update request with fields to modify
   * @returns Response containing the metadata location and updated table metadata
   *
   * @example
   * ```typescript
   * const response = await catalog.updateTable(
   *   { namespace: ['analytics'], name: 'events' },
   *   {
   *     properties: { 'read.split.target-size': '134217728' }
   *   }
   * );
   * console.log(response['metadata-location']); // s3://...
   * console.log(response.metadata); // TableMetadata object
   * ```
   */
  async updateTable(id, request) {
    return this.tableOps.updateTable(id, request);
  }
  /**
   * Drops a table from the catalog.
   *
   * @param id - Table identifier to drop
   *
   * @example
   * ```typescript
   * await catalog.dropTable({ namespace: ['analytics'], name: 'events' });
   * ```
   */
  async dropTable(id, options2) {
    await this.tableOps.dropTable(id, options2);
  }
  /**
   * Loads metadata for a table.
   *
   * @param id - Table identifier to load
   * @returns Table metadata including schema, partition spec, location, etc.
   *
   * @example
   * ```typescript
   * const metadata = await catalog.loadTable({ namespace: ['analytics'], name: 'events' });
   * console.log(metadata.schema);
   * console.log(metadata.location);
   * ```
   */
  async loadTable(id) {
    return this.tableOps.loadTable(id);
  }
  /**
   * Checks if a namespace exists in the catalog.
   *
   * @param id - Namespace identifier to check
   * @returns True if the namespace exists, false otherwise
   *
   * @example
   * ```typescript
   * const exists = await catalog.namespaceExists({ namespace: ['analytics'] });
   * console.log(exists); // true or false
   * ```
   */
  async namespaceExists(id) {
    return this.namespaceOps.namespaceExists(id);
  }
  /**
   * Checks if a table exists in the catalog.
   *
   * @param id - Table identifier to check
   * @returns True if the table exists, false otherwise
   *
   * @example
   * ```typescript
   * const exists = await catalog.tableExists({ namespace: ['analytics'], name: 'events' });
   * console.log(exists); // true or false
   * ```
   */
  async tableExists(id) {
    return this.tableOps.tableExists(id);
  }
  /**
   * Creates a namespace if it does not exist.
   *
   * If the namespace already exists, returns void. If created, returns the response.
   *
   * @param id - Namespace identifier to create
   * @param metadata - Optional metadata properties for the namespace
   * @returns Response containing the created namespace and its properties, or void if it already exists
   *
   * @example
   * ```typescript
   * const response = await catalog.createNamespaceIfNotExists(
   *   { namespace: ['analytics'] },
   *   { properties: { owner: 'data-team' } }
   * );
   * if (response) {
   *   console.log('Created:', response.namespace);
   * } else {
   *   console.log('Already exists');
   * }
   * ```
   */
  async createNamespaceIfNotExists(id, metadata) {
    return this.namespaceOps.createNamespaceIfNotExists(id, metadata);
  }
  /**
   * Creates a table if it does not exist.
   *
   * If the table already exists, returns its metadata instead.
   *
   * @param namespace - Namespace to create the table in
   * @param request - Table creation request including name, schema, partition spec, etc.
   * @returns Table metadata for the created or existing table
   *
   * @example
   * ```typescript
   * const metadata = await catalog.createTableIfNotExists(
   *   { namespace: ['analytics'] },
   *   {
   *     name: 'events',
   *     schema: {
   *       type: 'struct',
   *       fields: [
   *         { id: 1, name: 'id', type: 'long', required: true },
   *         { id: 2, name: 'timestamp', type: 'timestamp', required: true }
   *       ],
   *       'schema-id': 0
   *     }
   *   }
   * );
   * ```
   */
  async createTableIfNotExists(namespace, request) {
    return this.tableOps.createTableIfNotExists(namespace, request);
  }
};

// node_modules/@supabase/storage-js/dist/index.mjs
function _typeof2(o) {
  "@babel/helpers - typeof";
  return _typeof2 = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(o$1) {
    return typeof o$1;
  } : function(o$1) {
    return o$1 && "function" == typeof Symbol && o$1.constructor === Symbol && o$1 !== Symbol.prototype ? "symbol" : typeof o$1;
  }, _typeof2(o);
}
function toPrimitive2(t, r) {
  if ("object" != _typeof2(t) || !t) return t;
  var e = t[Symbol.toPrimitive];
  if (void 0 !== e) {
    var i2 = e.call(t, r || "default");
    if ("object" != _typeof2(i2)) return i2;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return ("string" === r ? String : Number)(t);
}
function toPropertyKey2(t) {
  var i2 = toPrimitive2(t, "string");
  return "symbol" == _typeof2(i2) ? i2 : i2 + "";
}
function _defineProperty2(e, r, t) {
  return (r = toPropertyKey2(r)) in e ? Object.defineProperty(e, r, {
    value: t,
    enumerable: true,
    configurable: true,
    writable: true
  }) : e[r] = t, e;
}
function ownKeys2(e, r) {
  var t = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var o = Object.getOwnPropertySymbols(e);
    r && (o = o.filter(function(r$1) {
      return Object.getOwnPropertyDescriptor(e, r$1).enumerable;
    })), t.push.apply(t, o);
  }
  return t;
}
function _objectSpread22(e) {
  for (var r = 1; r < arguments.length; r++) {
    var t = null != arguments[r] ? arguments[r] : {};
    r % 2 ? ownKeys2(Object(t), true).forEach(function(r$1) {
      _defineProperty2(e, r$1, t[r$1]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys2(Object(t)).forEach(function(r$1) {
      Object.defineProperty(e, r$1, Object.getOwnPropertyDescriptor(t, r$1));
    });
  }
  return e;
}
var StorageError = class extends Error {
  constructor(message, namespace = "storage", status, statusCode) {
    super(message);
    this.__isStorageError = true;
    this.namespace = namespace;
    this.name = namespace === "vectors" ? "StorageVectorsError" : "StorageError";
    this.status = status;
    this.statusCode = statusCode;
  }
  toJSON() {
    return {
      name: this.name,
      message: this.message,
      status: this.status,
      statusCode: this.statusCode
    };
  }
};
function isStorageError(error) {
  return typeof error === "object" && error !== null && "__isStorageError" in error;
}
var StorageApiError = class extends StorageError {
  constructor(message, status, statusCode, namespace = "storage", code) {
    super(message, namespace, status, statusCode);
    this.name = namespace === "vectors" ? "StorageVectorsApiError" : "StorageApiError";
    this.status = status;
    this.statusCode = statusCode;
    this.code = code;
  }
  toJSON() {
    return _objectSpread22(_objectSpread22({}, super.toJSON()), {}, { code: this.code });
  }
};
var StorageUnknownError = class extends StorageError {
  constructor(message, originalError, namespace = "storage") {
    super(message, namespace);
    this.name = namespace === "vectors" ? "StorageVectorsUnknownError" : "StorageUnknownError";
    this.originalError = originalError;
  }
};
function setHeader(headers, name, value) {
  const result = _objectSpread22({}, headers);
  const nameLower = name.toLowerCase();
  for (const key of Object.keys(result)) if (key.toLowerCase() === nameLower) delete result[key];
  result[nameLower] = value;
  return result;
}
function normalizeHeaders(headers) {
  const result = {};
  for (const [key, value] of Object.entries(headers)) result[key.toLowerCase()] = value;
  return result;
}
var resolveFetch2 = (customFetch) => {
  if (customFetch) return (...args) => customFetch(...args);
  return (...args) => fetch(...args);
};
var isPlainObject = (value) => {
  if (typeof value !== "object" || value === null) return false;
  const prototype = Object.getPrototypeOf(value);
  return (prototype === null || prototype === Object.prototype || Object.getPrototypeOf(prototype) === null) && !(Symbol.toStringTag in value) && !(Symbol.iterator in value);
};
var recursiveToCamel = (item) => {
  if (Array.isArray(item)) return item.map((el) => recursiveToCamel(el));
  else if (typeof item === "function" || item !== Object(item)) return item;
  const result = {};
  Object.entries(item).forEach(([key, value]) => {
    const newKey = key.replace(/([-_][a-z])/gi, (c) => c.toUpperCase().replace(/[-_]/g, ""));
    result[newKey] = recursiveToCamel(value);
  });
  return result;
};
var isValidBucketName = (bucketName) => {
  if (!bucketName || typeof bucketName !== "string") return false;
  if (bucketName.length === 0 || bucketName.length > 100) return false;
  if (bucketName.trim() !== bucketName) return false;
  if (bucketName.includes("/") || bucketName.includes("\\")) return false;
  return /^[\w!.\*'() &$@=;:+,?-]+$/.test(bucketName);
};
var encodeStoragePath = (path) => path.split("/").map(encodeURIComponent).join("/");
var _getErrorMessage = (err2) => {
  if (typeof err2 === "object" && err2 !== null) {
    const e = err2;
    if (typeof e.msg === "string") return e.msg;
    if (typeof e.message === "string") return e.message;
    if (typeof e.error_description === "string") return e.error_description;
    if (typeof e.error === "string") return e.error;
    if (typeof e.error === "object" && e.error !== null) {
      const nested = e.error;
      if (typeof nested.message === "string") return nested.message;
    }
  }
  return JSON.stringify(err2);
};
var handleError = async (error, reject, options2, namespace) => {
  if (error !== null && typeof error === "object" && "json" in error && typeof error.json === "function") {
    const responseError = error;
    let status = parseInt(String(responseError.status), 10);
    if (!Number.isFinite(status)) status = 500;
    responseError.json().then((err2) => {
      const statusCode = (err2 === null || err2 === void 0 ? void 0 : err2.statusCode) || (err2 === null || err2 === void 0 ? void 0 : err2.code) || status + "";
      reject(new StorageApiError(_getErrorMessage(err2), status, statusCode, namespace, err2 === null || err2 === void 0 ? void 0 : err2.code));
    }).catch(() => {
      const statusCode = status + "";
      reject(new StorageApiError(responseError.statusText || `HTTP ${status} error`, status, statusCode, namespace));
    });
  } else reject(new StorageUnknownError(_getErrorMessage(error), error, namespace));
};
var _getRequestParams = (method, options2, parameters, body) => {
  const params = {
    method,
    headers: (options2 === null || options2 === void 0 ? void 0 : options2.headers) || {}
  };
  if (method === "GET" || method === "HEAD" || !body) return _objectSpread22(_objectSpread22({}, params), parameters);
  if (isPlainObject(body)) {
    var _contentType;
    const headers = (options2 === null || options2 === void 0 ? void 0 : options2.headers) || {};
    let contentType;
    for (const [key, value] of Object.entries(headers)) if (key.toLowerCase() === "content-type") contentType = value;
    params.headers = setHeader(headers, "Content-Type", (_contentType = contentType) !== null && _contentType !== void 0 ? _contentType : "application/json");
    params.body = JSON.stringify(body);
  } else params.body = body;
  if (options2 === null || options2 === void 0 ? void 0 : options2.duplex) params.duplex = options2.duplex;
  return _objectSpread22(_objectSpread22({}, params), parameters);
};
async function _handleRequest(fetcher, method, url, options2, parameters, body, namespace) {
  return new Promise((resolve, reject) => {
    fetcher(url, _getRequestParams(method, options2, parameters, body)).then((result) => {
      if (!result.ok) throw result;
      if (options2 === null || options2 === void 0 ? void 0 : options2.noResolveJson) return result;
      if (namespace === "vectors") {
        const contentType = result.headers.get("content-type");
        if (result.headers.get("content-length") === "0" || result.status === 204) return {};
        if (!contentType || !contentType.includes("application/json")) return {};
      }
      return result.json();
    }).then((data) => resolve(data)).catch((error) => handleError(error, reject, options2, namespace));
  });
}
function createFetchApi(namespace = "storage") {
  return {
    get: async (fetcher, url, options2, parameters) => {
      return _handleRequest(fetcher, "GET", url, options2, parameters, void 0, namespace);
    },
    post: async (fetcher, url, body, options2, parameters) => {
      return _handleRequest(fetcher, "POST", url, options2, parameters, body, namespace);
    },
    put: async (fetcher, url, body, options2, parameters) => {
      return _handleRequest(fetcher, "PUT", url, options2, parameters, body, namespace);
    },
    head: async (fetcher, url, options2, parameters) => {
      return _handleRequest(fetcher, "HEAD", url, _objectSpread22(_objectSpread22({}, options2), {}, { noResolveJson: true }), parameters, void 0, namespace);
    },
    remove: async (fetcher, url, body, options2, parameters) => {
      return _handleRequest(fetcher, "DELETE", url, options2, parameters, body, namespace);
    }
  };
}
var defaultApi = createFetchApi("storage");
var { get, post, put, head, remove } = defaultApi;
var vectorsApi = createFetchApi("vectors");
var BaseApiClient = class {
  /**
  * Creates a new BaseApiClient instance
  * @param url - Base URL for API requests
  * @param headers - Default headers for API requests
  * @param fetch - Optional custom fetch implementation
  * @param namespace - Error namespace ('storage' or 'vectors')
  */
  constructor(url, headers = {}, fetch$1, namespace = "storage") {
    this.shouldThrowOnError = false;
    this.url = url;
    this.headers = normalizeHeaders(headers);
    this.fetch = resolveFetch2(fetch$1);
    this.namespace = namespace;
  }
  /**
  * Enable throwing errors instead of returning them.
  * When enabled, errors are thrown instead of returned in { data, error } format.
  *
  * @returns this - For method chaining
  */
  throwOnError() {
    this.shouldThrowOnError = true;
    return this;
  }
  /**
  * Set an HTTP header for the request.
  * Creates a shallow copy of headers to avoid mutating shared state.
  *
  * @param name - Header name
  * @param value - Header value
  * @returns this - For method chaining
  */
  setHeader(name, value) {
    this.headers = setHeader(this.headers, name, value);
    return this;
  }
  /**
  * Handles API operation with standardized error handling
  * Eliminates repetitive try-catch blocks across all API methods
  *
  * This wrapper:
  * 1. Executes the operation
  * 2. Returns { data, error: null } on success
  * 3. Returns { data: null, error } on failure (if shouldThrowOnError is false)
  * 4. Throws error on failure (if shouldThrowOnError is true)
  *
  * @typeParam T - The expected data type from the operation
  * @param operation - Async function that performs the API call
  * @returns Promise with { data, error } tuple
  *
  * @example Handling an operation
  * ```typescript
  * async listBuckets() {
  *   return this.handleOperation(async () => {
  *     return await get(this.fetch, `${this.url}/bucket`, {
  *       headers: this.headers,
  *     })
  *   })
  * }
  * ```
  */
  async handleOperation(operation) {
    var _this = this;
    try {
      return {
        data: await operation(),
        error: null
      };
    } catch (error) {
      if (_this.shouldThrowOnError) throw error;
      if (isStorageError(error)) return {
        data: null,
        error
      };
      throw error;
    }
  }
};
var _Symbol$toStringTag$1;
_Symbol$toStringTag$1 = Symbol.toStringTag;
var StreamDownloadBuilder = class {
  constructor(downloadFn, shouldThrowOnError) {
    this.downloadFn = downloadFn;
    this.shouldThrowOnError = shouldThrowOnError;
    this[_Symbol$toStringTag$1] = "StreamDownloadBuilder";
    this.promise = null;
  }
  then(onfulfilled, onrejected) {
    return this.getPromise().then(onfulfilled, onrejected);
  }
  catch(onrejected) {
    return this.getPromise().catch(onrejected);
  }
  finally(onfinally) {
    return this.getPromise().finally(onfinally);
  }
  getPromise() {
    if (!this.promise) this.promise = this.execute();
    return this.promise;
  }
  async execute() {
    var _this = this;
    try {
      return {
        data: (await _this.downloadFn()).body,
        error: null
      };
    } catch (error) {
      if (_this.shouldThrowOnError) throw error;
      if (isStorageError(error)) return {
        data: null,
        error
      };
      throw error;
    }
  }
};
var _Symbol$toStringTag;
_Symbol$toStringTag = Symbol.toStringTag;
var BlobDownloadBuilder = class {
  constructor(downloadFn, shouldThrowOnError) {
    this.downloadFn = downloadFn;
    this.shouldThrowOnError = shouldThrowOnError;
    this[_Symbol$toStringTag] = "BlobDownloadBuilder";
    this.promise = null;
  }
  asStream() {
    return new StreamDownloadBuilder(this.downloadFn, this.shouldThrowOnError);
  }
  then(onfulfilled, onrejected) {
    return this.getPromise().then(onfulfilled, onrejected);
  }
  catch(onrejected) {
    return this.getPromise().catch(onrejected);
  }
  finally(onfinally) {
    return this.getPromise().finally(onfinally);
  }
  getPromise() {
    if (!this.promise) this.promise = this.execute();
    return this.promise;
  }
  async execute() {
    var _this = this;
    try {
      return {
        data: await (await _this.downloadFn()).blob(),
        error: null
      };
    } catch (error) {
      if (_this.shouldThrowOnError) throw error;
      if (isStorageError(error)) return {
        data: null,
        error
      };
      throw error;
    }
  }
};
function validateStorageUrl(input2, expected) {
  const url = new URL(input2);
  const prefix = expected.pathname.endsWith("/") ? expected.pathname : `${expected.pathname}/`;
  if (url.origin !== expected.origin || !url.pathname.startsWith(prefix)) throw new StorageError("Object path escapes the intended bucket endpoint");
  return url.href;
}
var DEFAULT_SEARCH_OPTIONS = {
  limit: 100,
  offset: 0,
  sortBy: {
    column: "name",
    order: "asc"
  }
};
var DEFAULT_FILE_OPTIONS = {
  cacheControl: "3600",
  contentType: "text/plain;charset=UTF-8",
  upsert: false
};
function mergeFileOptions(fileOptions) {
  const definedOptions = Object.fromEntries(Object.entries(fileOptions !== null && fileOptions !== void 0 ? fileOptions : {}).filter(([, value]) => value !== void 0));
  return _objectSpread22(_objectSpread22({}, DEFAULT_FILE_OPTIONS), definedOptions);
}
var StorageFileApi = class extends BaseApiClient {
  constructor(url, headers = {}, bucketId, fetch$1) {
    super(url, headers, fetch$1, "storage");
    this.bucketId = bucketId;
  }
  /**
  * Uploads a file to an existing bucket or replaces an existing file at the specified path with a new one.
  *
  * @param method HTTP method.
  * @param path The relative file path. Should be of the format `folder/subfolder/filename.png`. The bucket must already exist before attempting to upload.
  * @param fileBody The body of the file to be stored in the bucket.
  */
  async uploadOrUpdate(method, path, fileBody, fileOptions) {
    var _this = this;
    return _this.handleOperation(async () => {
      let body;
      const options2 = mergeFileOptions(fileOptions);
      let headers = _objectSpread22(_objectSpread22({}, _this.headers), method === "POST" && { "x-upsert": String(options2.upsert) });
      const metadata = options2.metadata;
      if (typeof Blob !== "undefined" && fileBody instanceof Blob || typeof FormData !== "undefined" && fileBody instanceof FormData) body = _this.prepareUploadFormData(fileBody, options2);
      else {
        body = fileBody;
        headers["cache-control"] = `max-age=${options2.cacheControl}`;
        headers["content-type"] = options2.contentType;
        if (options2.contentEncoding) headers["content-encoding"] = options2.contentEncoding;
        if (metadata) headers["x-metadata"] = _this.toBase64(_this.encodeMetadata(metadata));
        if ((typeof ReadableStream !== "undefined" && body instanceof ReadableStream || body && typeof body === "object" && "pipe" in body && typeof body.pipe === "function") && !options2.duplex) options2.duplex = "half";
      }
      if (fileOptions === null || fileOptions === void 0 ? void 0 : fileOptions.headers) for (const [key, value] of Object.entries(fileOptions.headers)) headers = setHeader(headers, key, value);
      const cleanPath = _this._removeEmptyFolders(path);
      const data = await (method == "PUT" ? put : post)(_this.fetch, _this._getRequestUrl("object", cleanPath), body, _objectSpread22({ headers }, (options2 === null || options2 === void 0 ? void 0 : options2.duplex) ? { duplex: options2.duplex } : {}));
      return {
        path: cleanPath,
        id: data.Id,
        fullPath: data.Key
      };
    });
  }
  /**
  * Uploads a file to an existing bucket.
  *
  * @category Storage
  * @subcategory File Buckets
  * @param path The file path, including the file name. Should be of the format `folder/subfolder/filename.png`. The bucket must already exist before attempting to upload.
  * @param fileBody The body of the file to be stored in the bucket.
  * @param fileOptions Optional file upload options including cacheControl, contentType, contentEncoding, upsert, and metadata.
  * @returns Promise with response containing file path, id, and fullPath or error
  *
  * @example Upload file
  * ```js
  * const avatarFile = event.target.files[0]
  * const { data, error } = await supabase
  *   .storage
  *   .from('avatars')
  *   .upload('public/avatar1.png', avatarFile, {
  *     cacheControl: '3600',
  *     upsert: false
  *   })
  * ```
  *
  * Response:
  * ```json
  * {
  *   "data": {
  *     "path": "public/avatar1.png",
  *     "fullPath": "avatars/public/avatar1.png"
  *   },
  *   "error": null
  * }
  * ```
  *
  * @example Upload file using `ArrayBuffer` from base64 file data
  * ```js
  * import { decode } from 'base64-arraybuffer'
  *
  * const { data, error } = await supabase
  *   .storage
  *   .from('avatars')
  *   .upload('public/avatar1.png', decode('base64FileData'), {
  *     contentType: 'image/png'
  *   })
  * ```
  *
  * @example Handling errors
  * ```js
  * const { data, error } = await supabase
  *   .storage
  *   .from('avatars')
  *   .upload('public/avatar1.png', avatarFile)
  *
  * if (error) {
  *   // Log the full error so fields like `statusCode` and `error` (the
  *   // Storage error name, e.g. "Duplicate") aren't hidden behind `error.message`.
  *   console.error(error)
  *   return
  * }
  * ```
  *
  * @remarks
  * - RLS policy permissions required:
  *   - `buckets` table permissions: none
  *   - `objects` table permissions: only `insert` when you are uploading new files and `select`, `insert` and `update` when you are upserting files
  * - Refer to the [Storage guide](/docs/guides/storage/security/access-control) on how access control works
  * - For React Native, using either `Blob`, `File` or `FormData` does not work as intended. Upload file using `ArrayBuffer` from base64 file data instead, see example below.
  */
  async upload(path, fileBody, fileOptions) {
    return this.uploadOrUpdate("POST", path, fileBody, fileOptions);
  }
  /**
  * Upload a file with a token generated from `createSignedUploadUrl`.
  *
  * @category Storage
  * @subcategory File Buckets
  * @param path The file path, including the file name. Should be of the format `folder/subfolder/filename.png`. The bucket must already exist before attempting to upload.
  * @param token The token generated from `createSignedUploadUrl`
  * @param fileBody The body of the file to be stored in the bucket.
  * @param fileOptions HTTP headers (cacheControl, contentType, contentEncoding, etc.).
  * **Note:** The `upsert` option has no effect here. To enable upsert behavior,
  * pass `{ upsert: true }` when calling `createSignedUploadUrl()` instead.
  * @returns Promise with response containing file path and fullPath or error
  *
  * @example Upload to a signed URL
  * ```js
  * const { data, error } = await supabase
  *   .storage
  *   .from('avatars')
  *   .uploadToSignedUrl('folder/cat.jpg', 'token-from-createSignedUploadUrl', file)
  * ```
  *
  * Response:
  * ```json
  * {
  *   "data": {
  *     "path": "folder/cat.jpg",
  *     "fullPath": "avatars/folder/cat.jpg"
  *   },
  *   "error": null
  * }
  * ```
  *
  * @remarks
  * - RLS policy permissions required:
  *   - `buckets` table permissions: none
  *   - `objects` table permissions: none
  * - Refer to the [Storage guide](/docs/guides/storage/security/access-control) on how access control works
  */
  async uploadToSignedUrl(path, token, fileBody, fileOptions) {
    var _this3 = this;
    const cleanPath = _this3._removeEmptyFolders(path);
    return _this3.handleOperation(async () => {
      const url = new URL(_this3._getRequestUrl("object/upload/sign", cleanPath));
      url.searchParams.set("token", token);
      let body;
      const options2 = mergeFileOptions(fileOptions);
      let headers = _objectSpread22(_objectSpread22({}, _this3.headers), { "x-upsert": String(options2.upsert) });
      const metadata = options2.metadata;
      if (typeof Blob !== "undefined" && fileBody instanceof Blob || typeof FormData !== "undefined" && fileBody instanceof FormData) body = _this3.prepareUploadFormData(fileBody, options2);
      else {
        body = fileBody;
        headers["cache-control"] = `max-age=${options2.cacheControl}`;
        headers["content-type"] = options2.contentType;
        if (options2.contentEncoding) headers["content-encoding"] = options2.contentEncoding;
        if (metadata) headers["x-metadata"] = _this3.toBase64(_this3.encodeMetadata(metadata));
        if ((typeof ReadableStream !== "undefined" && body instanceof ReadableStream || body && typeof body === "object" && "pipe" in body && typeof body.pipe === "function") && !options2.duplex) options2.duplex = "half";
      }
      if (fileOptions === null || fileOptions === void 0 ? void 0 : fileOptions.headers) for (const [key, value] of Object.entries(fileOptions.headers)) headers = setHeader(headers, key, value);
      return {
        path: cleanPath,
        fullPath: (await put(_this3.fetch, url.toString(), body, _objectSpread22({ headers }, (options2 === null || options2 === void 0 ? void 0 : options2.duplex) ? { duplex: options2.duplex } : {}))).Key
      };
    });
  }
  /**
  * Creates a signed upload URL.
  * Signed upload URLs can be used to upload files to the bucket without further authentication.
  * They are valid for 2 hours.
  *
  * @category Storage
  * @subcategory File Buckets
  * @param path The file path, including the current file name. For example `folder/image.png`.
  * @param options.upsert If set to true, allows the file to be overwritten if it already exists.
  * @returns Promise with response containing signed upload URL, token, and path or error
  *
  * @example Create Signed Upload URL
  * ```js
  * const { data, error } = await supabase
  *   .storage
  *   .from('avatars')
  *   .createSignedUploadUrl('folder/cat.jpg')
  * ```
  *
  * Response:
  * ```json
  * {
  *   "data": {
  *     "signedUrl": "https://example.supabase.co/storage/v1/object/upload/sign/avatars/folder/cat.jpg?token=<TOKEN>",
  *     "path": "folder/cat.jpg",
  *     "token": "<TOKEN>"
  *   },
  *   "error": null
  * }
  * ```
  *
  * @remarks
  * - RLS policy permissions required:
  *   - `buckets` table permissions: none
  *   - `objects` table permissions: `insert`
  * - Refer to the [Storage guide](/docs/guides/storage/security/access-control) on how access control works
  */
  async createSignedUploadUrl(path, options2) {
    var _this4 = this;
    return _this4.handleOperation(async () => {
      const headers = _objectSpread22({}, _this4.headers);
      if (options2 === null || options2 === void 0 ? void 0 : options2.upsert) headers["x-upsert"] = "true";
      const data = await post(_this4.fetch, _this4._getRequestUrl("object/upload/sign", path), {}, { headers });
      const url = new URL(_this4.url + data.url);
      const token = url.searchParams.get("token");
      if (!token) throw new StorageError("No token returned by API");
      return {
        signedUrl: url.toString(),
        path,
        token
      };
    });
  }
  /**
  * Replaces an existing file at the specified path with a new one.
  *
  * @category Storage
  * @subcategory File Buckets
  * @param path The relative file path. Should be of the format `folder/subfolder/filename.png`. The bucket must already exist before attempting to update.
  * @param fileBody The body of the file to be stored in the bucket.
  * @param fileOptions Optional file upload options including cacheControl, contentType, contentEncoding, and metadata.
  * **Note:** The `upsert` option has no effect here. `update()` always replaces the
  * file at the given path, so the `x-upsert` header is not sent. To control upsert
  * behavior, use `upload()` instead.
  * @returns Promise with response containing file path, id, and fullPath or error
  *
  * @example Update file
  * ```js
  * const avatarFile = event.target.files[0]
  * const { data, error } = await supabase
  *   .storage
  *   .from('avatars')
  *   .update('public/avatar1.png', avatarFile, {
  *     cacheControl: '3600'
  *   })
  * ```
  *
  * Response:
  * ```json
  * {
  *   "data": {
  *     "path": "public/avatar1.png",
  *     "fullPath": "avatars/public/avatar1.png"
  *   },
  *   "error": null
  * }
  * ```
  *
  * @example Update file using `ArrayBuffer` from base64 file data
  * ```js
  * import {decode} from 'base64-arraybuffer'
  *
  * const { data, error } = await supabase
  *   .storage
  *   .from('avatars')
  *   .update('public/avatar1.png', decode('base64FileData'), {
  *     contentType: 'image/png'
  *   })
  * ```
  *
  * @remarks
  * - RLS policy permissions required:
  *   - `buckets` table permissions: none
  *   - `objects` table permissions: `update` and `select`
  * - `update()` always replaces the file at the given path regardless of the `upsert` option.
  * - Refer to the [Storage guide](/docs/guides/storage/security/access-control) on how access control works
  * - For React Native, using either `Blob`, `File` or `FormData` does not work as intended. Update file using `ArrayBuffer` from base64 file data instead, see example below.
  */
  async update(path, fileBody, fileOptions) {
    return this.uploadOrUpdate("PUT", path, fileBody, fileOptions);
  }
  /**
  * Moves an existing file to a new path in the same bucket.
  *
  * @category Storage
  * @subcategory File Buckets
  * @param fromPath The original file path, including the current file name. For example `folder/image.png`.
  * @param toPath The new file path, including the new file name. For example `folder/image-new.png`.
  * @param options The destination options.
  * @param options.sourceVersionId The version id of the source object to move.
  * @returns Promise with response containing success message or error
  *
  * @example Move file
  * ```js
  * const { data, error } = await supabase
  *   .storage
  *   .from('avatars')
  *   .move('public/avatar1.png', 'private/avatar2.png')
  * ```
  *
  * Response:
  * ```json
  * {
  *   "data": {
  *     "message": "Successfully moved"
  *   },
  *   "error": null
  * }
  * ```
  *
  * @remarks
  * - RLS policy permissions required:
  *   - `buckets` table permissions: none
  *   - `objects` table permissions: `update` and `select`
  * - Refer to the [Storage guide](/docs/guides/storage/security/access-control) on how access control works
  */
  async move(fromPath, toPath, options2) {
    var _this6 = this;
    return _this6.handleOperation(async () => {
      return await post(_this6.fetch, `${_this6.url}/object/move`, {
        bucketId: _this6.bucketId,
        sourceKey: fromPath,
        destinationKey: toPath,
        destinationBucket: options2 === null || options2 === void 0 ? void 0 : options2.destinationBucket,
        sourceVersionId: options2 === null || options2 === void 0 ? void 0 : options2.sourceVersionId
      }, { headers: _this6.headers });
    });
  }
  /**
  * Copies an existing file to a new path in the same bucket.
  *
  * @category Storage
  * @subcategory File Buckets
  * @param fromPath The original file path, including the current file name. For example `folder/image.png`.
  * @param toPath The new file path, including the new file name. For example `folder/image-copy.png`.
  * @param options The destination and metadata options.
  * @param options.sourceVersionId The version id of the source object to copy.
  * @param options.copyMetadata Whether to copy the source metadata. Defaults to true. Set to false to apply metadata overrides; custom user metadata is not copied when false.
  * @param options.metadata File metadata overrides, applied only when copyMetadata is false. Unspecified fields retain their source values.
  * @returns Promise with response containing copied file path or error
  *
  * @example Copy file
  * ```js
  * const { data, error } = await supabase
  *   .storage
  *   .from('avatars')
  *   .copy('public/avatar1.png', 'private/avatar2.png')
  * ```
  *
  * Response:
  * ```json
  * {
  *   "data": {
  *     "path": "avatars/private/avatar2.png"
  *   },
  *   "error": null
  * }
  * ```
  *
  * @example Copy file with content encoding
  * ```js
  * const { data, error } = await supabase
  *   .storage
  *   .from('documents')
  *   .copy('source.txt.gz', 'copy.txt.gz', {
  *     copyMetadata: false,
  *     metadata: { contentEncoding: 'gzip' },
  *   })
  * ```
  * The source must already contain gzip-encoded bytes. Copying changes metadata only.
  *
  * @remarks
  * - RLS policy permissions required:
  *   - `buckets` table permissions: none
  *   - `objects` table permissions: `insert` and `select`
  * - Refer to the [Storage guide](/docs/guides/storage/security/access-control) on how access control works
  */
  async copy(fromPath, toPath, options2) {
    var _this7 = this;
    return _this7.handleOperation(async () => {
      const copyOptions = options2;
      return { path: (await post(_this7.fetch, `${_this7.url}/object/copy`, {
        bucketId: _this7.bucketId,
        sourceKey: fromPath,
        destinationKey: toPath,
        destinationBucket: options2 === null || options2 === void 0 ? void 0 : options2.destinationBucket,
        sourceVersionId: options2 === null || options2 === void 0 ? void 0 : options2.sourceVersionId,
        copyMetadata: typeof (copyOptions === null || copyOptions === void 0 ? void 0 : copyOptions.copyMetadata) === "boolean" ? copyOptions.copyMetadata : void 0,
        metadata: (copyOptions === null || copyOptions === void 0 ? void 0 : copyOptions.copyMetadata) === false ? copyOptions.metadata : void 0
      }, { headers: _this7.headers })).Key };
    });
  }
  /**
  * Creates a signed URL. Use a signed URL to share a file for a fixed amount of time.
  *
  * @category Storage
  * @subcategory File Buckets
  * @param path The file path, including the current file name. For example `folder/image.png`.
  * @param expiresIn The number of seconds until the signed URL expires. For example, `60` for a URL which is valid for one minute.
  * @param options.download triggers the file as a download if set to true. Set this parameter as the name of the file if you want to trigger the download with a different filename.
  * @param options.transform Transform the asset before serving it to the client.
  * @param options.cacheNonce Append a cache nonce parameter to the URL to invalidate the cache.
  * @param options.versionId Create a signed URL for a specific object version rather than the current one.
  * @returns Promise with response containing signed URL or error
  *
  * @example Create Signed URL
  * ```js
  * const { data, error } = await supabase
  *   .storage
  *   .from('avatars')
  *   .createSignedUrl('folder/avatar1.png', 60)
  * ```
  *
  * Response:
  * ```json
  * {
  *   "data": {
  *     "signedUrl": "https://example.supabase.co/storage/v1/object/sign/avatars/folder/avatar1.png?token=<TOKEN>"
  *   },
  *   "error": null
  * }
  * ```
  *
  * @example Create a signed URL for an asset with transformations
  * ```js
  * const { data } = await supabase
  *   .storage
  *   .from('avatars')
  *   .createSignedUrl('folder/avatar1.png', 60, {
  *     transform: {
  *       width: 100,
  *       height: 100,
  *     }
  *   })
  * ```
  *
  * @example Create a signed URL which triggers the download of the asset
  * ```js
  * const { data } = await supabase
  *   .storage
  *   .from('avatars')
  *   .createSignedUrl('folder/avatar1.png', 60, {
  *     download: true,
  *   })
  * ```
  *
  * @remarks
  * - RLS policy permissions required:
  *   - `buckets` table permissions: none
  *   - `objects` table permissions: `select`
  * - Refer to the [Storage guide](/docs/guides/storage/security/access-control) on how access control works
  */
  async createSignedUrl(path, expiresIn, options2) {
    var _this8 = this;
    return _this8.handleOperation(async () => {
      const hasTransform = typeof (options2 === null || options2 === void 0 ? void 0 : options2.transform) === "object" && options2.transform !== null && Object.keys(options2.transform).length > 0;
      let data = await post(_this8.fetch, _this8._getRequestUrl("object/sign", path), _objectSpread22(_objectSpread22({ expiresIn }, hasTransform ? { transform: options2.transform } : {}), (options2 === null || options2 === void 0 ? void 0 : options2.versionId) != null ? { versionId: options2.versionId } : {}), { headers: _this8.headers });
      const query = new URLSearchParams();
      if (options2 === null || options2 === void 0 ? void 0 : options2.download) query.set("download", options2.download === true ? "" : options2.download);
      if ((options2 === null || options2 === void 0 ? void 0 : options2.cacheNonce) != null) query.set("cacheNonce", String(options2.cacheNonce));
      const queryString = query.toString();
      return { signedUrl: encodeURI(`${_this8.url}${data.signedURL}${queryString ? `&${queryString}` : ""}`) };
    });
  }
  /**
  * Creates multiple signed URLs. Use a signed URL to share a file for a fixed amount of time.
  *
  * @category Storage
  * @subcategory File Buckets
  * @param paths The file paths to be downloaded, including the current file names. For example `['folder/image.png', 'folder2/image2.png']`.
  * @param expiresIn The number of seconds until the signed URLs expire. For example, `60` for URLs which are valid for one minute.
  * @param options.download triggers the file as a download if set to true. Set this parameter as the name of the file if you want to trigger the download with a different filename.
  * @param options.cacheNonce Append a cache nonce parameter to the URL to invalidate the cache.
  * @returns Promise with response containing array of objects with signedUrl, path, and error or error
  *
  * @example Create Signed URLs
  * ```js
  * const { data, error } = await supabase
  *   .storage
  *   .from('avatars')
  *   .createSignedUrls(['folder/avatar1.png', 'folder/avatar2.png'], 60)
  * ```
  *
  * Response:
  * ```json
  * {
  *   "data": [
  *     {
  *       "error": null,
  *       "path": "folder/avatar1.png",
  *       "signedURL": "/object/sign/avatars/folder/avatar1.png?token=<TOKEN>",
  *       "signedUrl": "https://example.supabase.co/storage/v1/object/sign/avatars/folder/avatar1.png?token=<TOKEN>"
  *     },
  *     {
  *       "error": null,
  *       "path": "folder/avatar2.png",
  *       "signedURL": "/object/sign/avatars/folder/avatar2.png?token=<TOKEN>",
  *       "signedUrl": "https://example.supabase.co/storage/v1/object/sign/avatars/folder/avatar2.png?token=<TOKEN>"
  *     }
  *   ],
  *   "error": null
  * }
  * ```
  *
  * @remarks
  * - RLS policy permissions required:
  *   - `buckets` table permissions: none
  *   - `objects` table permissions: `select`
  * - Refer to the [Storage guide](/docs/guides/storage/security/access-control) on how access control works
  */
  async createSignedUrls(paths, expiresIn, options2) {
    var _this9 = this;
    return _this9.handleOperation(async () => {
      const data = await post(_this9.fetch, `${_this9.url}/object/sign/${_this9.bucketId}`, {
        expiresIn,
        paths
      }, { headers: _this9.headers });
      const query = new URLSearchParams();
      if (options2 === null || options2 === void 0 ? void 0 : options2.download) query.set("download", options2.download === true ? "" : options2.download);
      if ((options2 === null || options2 === void 0 ? void 0 : options2.cacheNonce) != null) query.set("cacheNonce", String(options2.cacheNonce));
      const queryString = query.toString();
      return data.map((datum) => _objectSpread22(_objectSpread22({}, datum), {}, { signedUrl: datum.signedURL ? encodeURI(`${_this9.url}${datum.signedURL}${queryString ? `&${queryString}` : ""}`) : null }));
    });
  }
  /**
  * Downloads a file from a private bucket. For public buckets, make a request to the URL returned from `getPublicUrl` instead.
  *
  * @category Storage
  * @subcategory File Buckets
  * @param path The full path and file name of the file to be downloaded. For example `folder/image.png`.
  * @param options Optional settings: `transform` to transform the asset before serving it to the client, `cacheNonce` to append a cache nonce parameter to the URL to invalidate the cache, and `versionId` to download a specific object version.
  * @param parameters Additional fetch parameters like signal for cancellation. Supports standard fetch options including cache control.
  * @returns BlobDownloadBuilder instance for downloading the file
  *
  * @example Download file
  * ```js
  * const { data, error } = await supabase
  *   .storage
  *   .from('avatars')
  *   .download('folder/avatar1.png')
  * ```
  *
  * Response:
  * ```json
  * {
  *   "data": <BLOB>,
  *   "error": null
  * }
  * ```
  *
  * @example Download file with transformations
  * ```js
  * const { data, error } = await supabase
  *   .storage
  *   .from('avatars')
  *   .download('folder/avatar1.png', {
  *     transform: {
  *       width: 100,
  *       height: 100,
  *       quality: 80
  *     }
  *   })
  * ```
  *
  * @example Download with cache control (useful in Edge Functions)
  * ```js
  * const { data, error } = await supabase
  *   .storage
  *   .from('avatars')
  *   .download('folder/avatar1.png', {}, { cache: 'no-store' })
  * ```
  *
  * @example Download with abort signal
  * ```js
  * const controller = new AbortController()
  * setTimeout(() => controller.abort(), 5000)
  *
  * const { data, error } = await supabase
  *   .storage
  *   .from('avatars')
  *   .download('folder/avatar1.png', {}, { signal: controller.signal })
  * ```
  *
  * @remarks
  * - RLS policy permissions required:
  *   - `buckets` table permissions: none
  *   - `objects` table permissions: `select`
  * - Refer to the [Storage guide](/docs/guides/storage/security/access-control) on how access control works
  */
  download(path, options2, parameters) {
    const renderPath = typeof (options2 === null || options2 === void 0 ? void 0 : options2.transform) === "object" && options2.transform !== null && Object.keys(options2.transform).length > 0 ? "render/image/authenticated" : "object";
    const query = new URLSearchParams();
    if (options2 === null || options2 === void 0 ? void 0 : options2.transform) this.applyTransformOptsToQuery(query, options2.transform);
    if ((options2 === null || options2 === void 0 ? void 0 : options2.cacheNonce) != null) query.set("cacheNonce", String(options2.cacheNonce));
    if ((options2 === null || options2 === void 0 ? void 0 : options2.versionId) != null) query.set("versionId", String(options2.versionId));
    const queryString = query.toString();
    const downloadFn = () => get(this.fetch, this._getRequestUrl(renderPath, path, { queryString }), {
      headers: this.headers,
      noResolveJson: true
    }, parameters);
    return new BlobDownloadBuilder(downloadFn, this.shouldThrowOnError);
  }
  /**
  * Retrieves the details of an existing file.
  *
  * Returns detailed file metadata including size, content type, and timestamps.
  * Note: The API returns `last_modified` field, not `updated_at`.
  *
  * @category Storage
  * @subcategory File Buckets
  * @param path The file path, including the file name. For example `folder/image.png`.
  * @param options Optional settings, including `versionId` to retrieve a specific object version.
  * @returns Promise with response containing file metadata or error
  *
  * @example Get file info
  * ```js
  * const { data, error } = await supabase
  *   .storage
  *   .from('avatars')
  *   .info('folder/avatar1.png')
  *
  * if (data) {
  *   console.log('Last modified:', data.lastModified)
  *   console.log('Size:', data.size)
  * }
  * ```
  */
  async info(path, options2) {
    var _this10 = this;
    const query = new URLSearchParams();
    if ((options2 === null || options2 === void 0 ? void 0 : options2.versionId) != null) query.set("versionId", String(options2.versionId));
    const queryString = query.toString();
    return _this10.handleOperation(async () => {
      return recursiveToCamel(await get(_this10.fetch, _this10._getRequestUrl("object/info", path, { queryString }), { headers: _this10.headers }));
    });
  }
  /**
  * Checks the existence of a file.
  *
  * This reads the object's metadata, so the result is `false` only when Storage reports that the
  * key does not exist: an error with code `NoSuchKey`, or an HTTP 404 with no error code. In that
  * case `data` is `false` and `error` holds the original error.
  *
  * Every other failure throws instead of returning `false`, including an invalid or expired JWT
  * (`InvalidJWT`), a missing bucket (`NoSuchBucket`) and network errors. With `throwOnError()`,
  * a missing key throws as well.
  *
  * @category Storage
  * @subcategory File Buckets
  * @param path The file path, including the file name. For example `folder/image.png`.
  * @returns Promise with response containing boolean indicating file existence or error
  *
  * @example Check file existence
  * ```js
  * const { data, error } = await supabase
  *   .storage
  *   .from('avatars')
  *   .exists('folder/avatar1.png')
  * ```
  */
  async exists(path) {
    const { error } = await this.info(path);
    if (!error) return {
      data: true,
      error: null
    };
    if (error instanceof StorageApiError && (error.code === "NoSuchKey" || error.status === 404 && error.code === void 0)) return {
      data: false,
      error
    };
    throw error;
  }
  /**
  * A simple convenience function to get the URL for an asset in a public bucket. If you do not want to use this function, you can construct the public URL by concatenating the bucket URL with the path to the asset.
  * This function does not verify if the bucket is public. If a public URL is created for a bucket which is not public, you will not be able to download the asset.
  *
  * @category Storage
  * @subcategory File Buckets
  * @param path The path and name of the file to generate the public URL for. For example `folder/image.png`.
  * @param options.download Triggers the file as a download if set to true. Set this parameter as the name of the file if you want to trigger the download with a different filename.
  * @param options.transform Transform the asset before serving it to the client.
  * @param options.cacheNonce Append a cache nonce parameter to the URL to invalidate the cache.
  * @param options.versionId Return the URL for a specific object version rather than the current one.
  * @returns Object with public URL
  *
  * @example Returns the URL for an asset in a public bucket
  * ```js
  * const { data } = supabase
  *   .storage
  *   .from('public-bucket')
  *   .getPublicUrl('folder/avatar1.png')
  * ```
  *
  * Response:
  * ```json
  * {
  *   "data": {
  *     "publicUrl": "https://example.supabase.co/storage/v1/object/public/public-bucket/folder/avatar1.png"
  *   }
  * }
  * ```
  *
  * @example Returns the URL for an asset in a public bucket with transformations
  * ```js
  * const { data } = supabase
  *   .storage
  *   .from('public-bucket')
  *   .getPublicUrl('folder/avatar1.png', {
  *     transform: {
  *       width: 100,
  *       height: 100,
  *     }
  *   })
  * ```
  *
  * @example Returns the URL which triggers the download of an asset in a public bucket
  * ```js
  * const { data } = supabase
  *   .storage
  *   .from('public-bucket')
  *   .getPublicUrl('folder/avatar1.png', {
  *     download: true,
  *   })
  * ```
  *
  * @remarks
  * - The bucket needs to be set to public, either via [updateBucket()](/docs/reference/javascript/storage-updatebucket) or by going to Storage on [supabase.com/dashboard](https://supabase.com/dashboard), clicking the overflow menu on a bucket and choosing "Make public"
  * - RLS policy permissions required:
  *   - `buckets` table permissions: none
  *   - `objects` table permissions: none
  * - Refer to the [Storage guide](/docs/guides/storage/security/access-control) on how access control works
  */
  getPublicUrl(path, options2) {
    const _path = this._getFinalPath(path);
    const query = new URLSearchParams();
    if (options2 === null || options2 === void 0 ? void 0 : options2.download) query.set("download", options2.download === true ? "" : options2.download);
    if (options2 === null || options2 === void 0 ? void 0 : options2.transform) this.applyTransformOptsToQuery(query, options2.transform);
    if ((options2 === null || options2 === void 0 ? void 0 : options2.cacheNonce) != null) query.set("cacheNonce", String(options2.cacheNonce));
    if ((options2 === null || options2 === void 0 ? void 0 : options2.versionId) != null) query.set("versionId", String(options2.versionId));
    const queryString = query.toString();
    const renderPath = typeof (options2 === null || options2 === void 0 ? void 0 : options2.transform) === "object" && options2.transform !== null && Object.keys(options2.transform).length > 0 ? "render/image" : "object";
    return { data: { publicUrl: encodeURI(`${this.url}/${renderPath}/public/${_path}`) + (queryString ? `?${queryString}` : "") } };
  }
  /**
  * Deletes files within the same bucket
  *
  * Returns an array of FileObject entries for the deleted files. Note that deprecated
  * fields like `bucket_id` may or may not be present in the response - do not rely on them.
  *
  * @category Storage
  * @subcategory File Buckets
  * @param paths An array of files to delete. Each entry is either a path (deletes whichever
  * version is currently at that path, e.g. `'folder/image.png'`), or `{ path, versionId }` to
  * delete an exact version current or archived (e.g. `{ path: 'folder/image.png', versionId: '...' }`).
  * @returns Promise with response containing array of deleted file objects or error
  *
  * @example Delete file
  * ```js
  * const { data, error } = await supabase
  *   .storage
  *   .from('avatars')
  *   .remove(['folder/avatar1.png'])
  * ```
  *
  * Response:
  * ```json
  * {
  *   "data": [],
  *   "error": null
  * }
  * ```
  *
  * @example Delete a specific object version
  * ```js
  * const { data, error } = await supabase
  *   .storage
  *   .from('avatars')
  *   .remove([{ path: 'folder/avatar1.png', versionId: 'noncurrent-version-id' }])
  * ```
  *
  * @remarks
  * - RLS policy permissions required:
  *   - `buckets` table permissions: none
  *   - `objects` table permissions: `delete` and `select`
  * - Refer to the [Storage guide](/docs/guides/storage/security/access-control) on how access control works
  */
  async remove(paths) {
    var _this12 = this;
    return _this12.handleOperation(async () => {
      return await remove(_this12.fetch, `${_this12.url}/object/${_this12.bucketId}`, { prefixes: paths }, { headers: _this12.headers });
    });
  }
  /**
  * Purges the CDN cache for a single object in this bucket.
  *
  * Maps to `DELETE /cdn/{bucket}/{path}` on the Storage API. The server
  * issues a CDN invalidation for the object and returns `{ message: 'success' }`.
  *
  * **Requires the `service_role` key.** The underlying endpoint enforces
  * `service_role` JWT — calls made with the anon key or a user JWT will be
  * rejected by the server.
  *
  * **Hosted CDN feature.** On self-hosted Supabase, the Storage service must
  * have `CDN_PURGE_ENDPOINT_URL` configured and the `purgeCache` tenant
  * feature enabled, otherwise the server returns an error.
  *
  * Operates on a single object path. There is no wildcard or recursion: pass
  * the exact path of the object you want invalidated.
  *
  * @category Storage
  * @subcategory File Buckets
  * @param path The path (relative to the bucket) of the object to purge, e.g. `folder/avatar.png`.
  * @param options Optional purge cache options.
  * @param options.transformations If true, purges only transformations (resized/formatted variants), leaving the original cached file intact.
  * @param parameters Optional fetch parameters such as an `AbortController` signal.
  * @returns Promise with `{ data: { message }, error: null }` on success or `{ data: null, error }` on failure.
  *
  * @example Purge a single cached object
  * ```js
  * const { data, error } = await supabase
  *   .storage
  *   .from('avatars')
  *   .purgeCache('folder/avatar1.png')
  * ```
  *
  * @example Purge only transformations for a single object
  * ```js
  * const { data, error } = await supabase
  *   .storage
  *   .from('avatars')
  *   .purgeCache('folder/avatar1.png', { transformations: true })
  * ```
  */
  async purgeCache(path, options2, parameters) {
    var _this13 = this;
    return _this13.handleOperation(async () => {
      const query = new URLSearchParams();
      if (options2 === null || options2 === void 0 ? void 0 : options2.transformations) query.set("transformations", "true");
      const queryString = query.toString();
      return await remove(_this13.fetch, _this13._getRequestUrl("cdn", path, {
        encodePath: true,
        queryString
      }), {}, { headers: _this13.headers }, parameters);
    });
  }
  /**
  * Get file metadata
  * @param id the file id to retrieve metadata
  */
  /**
  * Update file metadata
  * @param id the file id to update metadata
  * @param meta the new file metadata
  */
  /**
  * Lists all the files and folders within a path of the bucket.
  *
  * **Important:** For folder entries, fields like `id`, `updated_at`, `created_at`,
  * `last_accessed_at`, and `metadata` will be `null`. Only files have these fields populated.
  * Additionally, deprecated fields like `bucket_id`, `owner`, and `buckets` are NOT returned
  * by this method.
  *
  * @category Storage
  * @subcategory File Buckets
  * @param path The folder path.
  * @param options Search options including limit (defaults to 100), offset, sortBy, and search
  * @param parameters Optional fetch parameters including signal for cancellation
  * @returns Promise with response containing array of files/folders or error
  *
  * @example List files in a bucket
  * ```js
  * const { data, error } = await supabase
  *   .storage
  *   .from('avatars')
  *   .list('folder', {
  *     limit: 100,
  *     offset: 0,
  *     sortBy: { column: 'name', order: 'asc' },
  *   })
  *
  * // Handle files vs folders
  * data?.forEach(item => {
  *   if (item.id !== null) {
  *     // It's a file
  *     console.log('File:', item.name, 'Size:', item.metadata?.size)
  *   } else {
  *     // It's a folder
  *     console.log('Folder:', item.name)
  *   }
  * })
  * ```
  *
  * Response:
  * ```json
  * {
  *   "data": [
  *     {
  *       "name": "avatar1.png",
  *       "id": "e668cf7f-821b-4a2f-9dce-7dfa5dd1cfd2",
  *       "updated_at": "2024-05-22T23:06:05.580Z",
  *       "created_at": "2024-05-22T23:04:34.443Z",
  *       "last_accessed_at": "2024-05-22T23:04:34.443Z",
  *       "metadata": {
  *         "eTag": "\"c5e8c553235d9af30ef4f6e280790b92\"",
  *         "size": 32175,
  *         "mimetype": "image/png",
  *         "cacheControl": "max-age=3600",
  *         "lastModified": "2024-05-22T23:06:05.574Z",
  *         "contentLength": 32175,
  *         "httpStatusCode": 200
  *       }
  *     }
  *   ],
  *   "error": null
  * }
  * ```
  *
  * @example Search files in a bucket
  * ```js
  * const { data, error } = await supabase
  *   .storage
  *   .from('avatars')
  *   .list('folder', {
  *     limit: 100,
  *     offset: 0,
  *     sortBy: { column: 'name', order: 'asc' },
  *     search: 'jon'
  *   })
  * ```
  *
  * @remarks
  * - RLS policy permissions required:
  *   - `buckets` table permissions: none
  *   - `objects` table permissions: `select`
  * - Refer to the [Storage guide](/docs/guides/storage/security/access-control) on how access control works
  */
  async list(path, options2, parameters) {
    var _this14 = this;
    return _this14.handleOperation(async () => {
      const sortBy = (options2 === null || options2 === void 0 ? void 0 : options2.sortBy) ? _objectSpread22(_objectSpread22({}, DEFAULT_SEARCH_OPTIONS.sortBy), options2.sortBy) : DEFAULT_SEARCH_OPTIONS.sortBy;
      const body = _objectSpread22(_objectSpread22(_objectSpread22({}, DEFAULT_SEARCH_OPTIONS), options2), {}, {
        sortBy,
        prefix: path || ""
      });
      return await post(_this14.fetch, `${_this14.url}/object/list/${_this14.bucketId}`, body, { headers: _this14.headers }, parameters);
    });
  }
  /**
  * Lists all the files and folders within a bucket using the V2 API with pagination support.
  *
  * **Important:** Folder entries in the `folders` array only contain `name` and optionally `key` —
  * they have no `id`, timestamps, or `metadata` fields. Full file metadata is only available
  * on entries in the `objects` array.
  *
  * @experimental this method signature might change in the future
  *
  * @category Storage
  * @subcategory File Buckets
  * @param options Search options including prefix, cursor for pagination, limit, with_delimiter
  * @param parameters Optional fetch parameters including signal for cancellation
  * @returns Promise with response containing folders/objects arrays with pagination info or error
  *
  * @example List files with pagination
  * ```js
  * const { data, error } = await supabase
  *   .storage
  *   .from('avatars')
  *   .listV2({
  *     prefix: 'folder/',
  *     limit: 100,
  *   })
  *
  * // Handle pagination
  * if (data?.hasNext) {
  *   const nextPage = await supabase
  *     .storage
  *     .from('avatars')
  *     .listV2({
  *       prefix: 'folder/',
  *       cursor: data.nextCursor,
  *     })
  * }
  *
  * // Handle files vs folders
  * data?.objects.forEach(file => {
  *   if (file.id !== null) {
  *     console.log('File:', file.name, 'Size:', file.metadata?.size)
  *   }
  * })
  * data?.folders.forEach(folder => {
  *   console.log('Folder:', folder.name)
  * })
  * ```
  */
  async listV2(options2, parameters) {
    var _this15 = this;
    return _this15.handleOperation(async () => {
      const body = _objectSpread22({}, options2);
      return await post(_this15.fetch, `${_this15.url}/object/list-v2/${_this15.bucketId}`, body, { headers: _this15.headers }, parameters);
    });
  }
  prepareUploadFormData(fileBody, options2) {
    const body = new FormData();
    const files = [];
    if (fileBody instanceof FormData) fileBody.forEach((value, name) => {
      if (typeof value === "string") body.append(name, value);
      else files.push([name, value]);
    });
    else files.push(["", fileBody]);
    if (!body.has("cacheControl")) body.append("cacheControl", options2.cacheControl);
    if (options2.metadata && !body.has("metadata")) body.append("metadata", this.encodeMetadata(options2.metadata));
    if (options2.contentEncoding && !body.has("contentEncoding")) body.append("contentEncoding", options2.contentEncoding);
    for (const [name, file] of files) body.append(name, file);
    return body;
  }
  encodeMetadata(metadata) {
    return JSON.stringify(metadata);
  }
  toBase64(data) {
    if (typeof Buffer !== "undefined") return Buffer.from(data).toString("base64");
    return btoa(data);
  }
  /** Builds a request URL and checks that it stays within the intended Storage route and bucket. */
  _getRequestUrl(route, path, { encodePath = false, queryString = "" } = {}) {
    const finalPath = this._getFinalPath(path);
    const bucket = encodePath ? encodeStoragePath(String(this.bucketId)) : this.bucketId;
    const url = `${this.url}/${route}/${encodePath ? encodeStoragePath(finalPath) : finalPath}${queryString ? `?${queryString}` : ""}`;
    const routeUrl = new URL(`${this.url}/${route}/`);
    const requestUrl = validateStorageUrl(url, routeUrl);
    const bucketUrl = new URL(`${this.url}/${route}/${bucket}/`);
    if (bucketUrl.pathname.startsWith(routeUrl.pathname)) {
      const bucketSegment = bucketUrl.pathname.slice(routeUrl.pathname.length).split("/")[0];
      if (bucketSegment) bucketUrl.pathname = `${routeUrl.pathname}${bucketSegment}/`;
    }
    return validateStorageUrl(requestUrl, bucketUrl);
  }
  _getFinalPath(path) {
    return `${this.bucketId}/${path.replace(/^\/+/, "")}`;
  }
  _removeEmptyFolders(path) {
    return path.replace(/^\/|\/$/g, "").replace(/\/+/g, "/");
  }
  /** Modifies the `query`, appending values the from `transform` */
  applyTransformOptsToQuery(query, transform) {
    if (transform.width) query.set("width", transform.width.toString());
    if (transform.height) query.set("height", transform.height.toString());
    if (transform.resize) query.set("resize", transform.resize);
    if (transform.format) query.set("format", transform.format);
    if (transform.quality) query.set("quality", transform.quality.toString());
    return query;
  }
};
var version2 = "2.119.2";
var DEFAULT_HEADERS = { "X-Client-Info": `storage-js/${version2}` };
var StorageBucketApi = class extends BaseApiClient {
  constructor(url, headers = {}, fetch$1, opts) {
    const baseUrl = new URL(url);
    if (opts === null || opts === void 0 ? void 0 : opts.useNewHostname) {
      if (/supabase\.(co|in|red)$/.test(baseUrl.hostname) && !baseUrl.hostname.includes("storage.supabase.")) baseUrl.hostname = baseUrl.hostname.replace("supabase.", "storage.supabase.");
    }
    const finalUrl = baseUrl.href.replace(/\/$/, "");
    const finalHeaders = _objectSpread22(_objectSpread22({}, DEFAULT_HEADERS), headers);
    super(finalUrl, finalHeaders, fetch$1, "storage");
  }
  /**
  * Retrieves the details of all Storage buckets within an existing project.
  *
  * @category Storage
  * @subcategory File Buckets
  * @param options Query parameters for listing buckets
  * @param options.limit Maximum number of buckets to return
  * @param options.offset Number of buckets to skip
  * @param options.sortColumn Column to sort by ('id', 'name', 'created_at', 'updated_at')
  * @param options.sortOrder Sort order ('asc' or 'desc')
  * @param options.search Search term to filter bucket names
  * @returns Promise with response containing array of buckets or error
  *
  * @example List buckets
  * ```js
  * const { data, error } = await supabase
  *   .storage
  *   .listBuckets()
  * ```
  *
  * @example List buckets with options
  * ```js
  * const { data, error } = await supabase
  *   .storage
  *   .listBuckets({
  *     limit: 10,
  *     offset: 0,
  *     sortColumn: 'created_at',
  *     sortOrder: 'desc',
  *     search: 'prod'
  *   })
  * ```
  *
  * @remarks
  * - RLS policy permissions required:
  *   - `buckets` table permissions: `select`
  *   - `objects` table permissions: none
  * - Refer to the [Storage guide](/docs/guides/storage/security/access-control) on how access control works
  */
  async listBuckets(options2) {
    var _this = this;
    return _this.handleOperation(async () => {
      const queryString = _this.listBucketOptionsToQueryString(options2);
      return await get(_this.fetch, `${_this.url}/bucket${queryString}`, { headers: _this.headers });
    });
  }
  /**
  * Retrieves the details of an existing Storage bucket.
  *
  * @category Storage
  * @subcategory File Buckets
  * @param id The unique identifier of the bucket you would like to retrieve.
  * @returns Promise with response containing bucket details or error
  *
  * @example Get bucket
  * ```js
  * const { data, error } = await supabase
  *   .storage
  *   .getBucket('avatars')
  * ```
  *
  * Response:
  * ```json
  * {
  *   "data": {
  *     "id": "avatars",
  *     "name": "avatars",
  *     "owner": "",
  *     "public": false,
  *     "file_size_limit": 1024,
  *     "allowed_mime_types": [
  *       "image/png"
  *     ],
  *     "created_at": "2024-05-22T22:26:05.100Z",
  *     "updated_at": "2024-05-22T22:26:05.100Z"
  *   },
  *   "error": null
  * }
  * ```
  *
  * @remarks
  * - RLS policy permissions required:
  *   - `buckets` table permissions: `select`
  *   - `objects` table permissions: none
  * - Refer to the [Storage guide](/docs/guides/storage/security/access-control) on how access control works
  */
  async getBucket(id) {
    var _this2 = this;
    return _this2.handleOperation(async () => {
      return await get(_this2.fetch, `${_this2.url}/bucket/${id}`, { headers: _this2.headers });
    });
  }
  /**
  * Creates a new Storage bucket
  *
  * @category Storage
  * @subcategory File Buckets
  * @param id A unique identifier for the bucket you are creating.
  * @param options.public The visibility of the bucket. Public buckets don't require an authorization token to download objects, but still require a valid token for all other operations. By default, buckets are private.
  * @param options.fileSizeLimit specifies the max file size in bytes that can be uploaded to this bucket.
  * The global file size limit takes precedence over this value.
  * The default value is null, which doesn't set a per bucket file size limit.
  * @param options.allowedMimeTypes specifies the allowed mime types that this bucket can accept during upload.
  * The default value is null, which allows files with all mime types to be uploaded.
  * Each mime type specified can be a wildcard, e.g. image/*, or a specific mime type, e.g. image/png.
  * @param options.type (private-beta) specifies the bucket type. see `BucketType` for more details.
  *   - default bucket type is `STANDARD`
  * @param options.versioningStatus the bucket's initial object versioning status.
  * The default value is `DISABLED`
  * @returns Promise with response containing newly created bucket name or error
  *
  * @example Create bucket
  * ```js
  * const { data, error } = await supabase
  *   .storage
  *   .createBucket('avatars', {
  *     public: false,
  *     allowedMimeTypes: ['image/png'],
  *     fileSizeLimit: 1024
  *   })
  * ```
  *
  * Response:
  * ```json
  * {
  *   "data": {
  *     "name": "avatars"
  *   },
  *   "error": null
  * }
  * ```
  *
  * @remarks
  * - RLS policy permissions required:
  *   - `buckets` table permissions: `insert`
  *   - `objects` table permissions: none
  * - Refer to the [Storage guide](/docs/guides/storage/security/access-control) on how access control works
  */
  async createBucket(id, options2 = { public: false }) {
    var _this3 = this;
    return _this3.handleOperation(async () => {
      return await post(_this3.fetch, `${_this3.url}/bucket`, {
        id,
        name: id,
        type: options2.type,
        public: options2.public,
        file_size_limit: options2.fileSizeLimit,
        allowed_mime_types: options2.allowedMimeTypes,
        versioning_status: options2.versioningStatus
      }, { headers: _this3.headers });
    });
  }
  /**
  * Updates a Storage bucket
  *
  * @category Storage
  * @subcategory File Buckets
  * @param id A unique identifier for the bucket you are updating.
  * @param options.public The visibility of the bucket. Public buckets don't require an authorization token to download objects, but still require a valid token for all other operations.
  * @param options.fileSizeLimit specifies the max file size in bytes that can be uploaded to this bucket.
  * The global file size limit takes precedence over this value.
  * The default value is null, which doesn't set a per bucket file size limit.
  * @param options.allowedMimeTypes specifies the allowed mime types that this bucket can accept during upload.
  * The default value is null, which allows files with all mime types to be uploaded.
  * Each mime type specified can be a wildcard, e.g. image/*, or a specific mime type, e.g. image/png.
  * @param options.versioningStatus the bucket's new object versioning status. `DISABLED` is not
  * valid here, there's no transition back to it once versioning has been touched.
  * @returns Promise with response containing success message or error
  *
  * @example Update bucket
  * ```js
  * const { data, error } = await supabase
  *   .storage
  *   .updateBucket('avatars', {
  *     public: false,
  *     allowedMimeTypes: ['image/png'],
  *     fileSizeLimit: 1024
  *   })
  * ```
  *
  * Response:
  * ```json
  * {
  *   "data": {
  *     "message": "Successfully updated"
  *   },
  *   "error": null
  * }
  * ```
  *
  * @remarks
  * - RLS policy permissions required:
  *   - `buckets` table permissions: `select` and `update`
  *   - `objects` table permissions: none
  * - Refer to the [Storage guide](/docs/guides/storage/security/access-control) on how access control works
  */
  async updateBucket(id, options2) {
    var _this4 = this;
    return _this4.handleOperation(async () => {
      return await put(_this4.fetch, `${_this4.url}/bucket/${id}`, {
        id,
        name: id,
        public: options2.public,
        file_size_limit: options2.fileSizeLimit,
        allowed_mime_types: options2.allowedMimeTypes,
        versioning_status: options2.versioningStatus
      }, { headers: _this4.headers });
    });
  }
  /**
  * Removes all objects inside a single bucket.
  *
  * @category Storage
  * @subcategory File Buckets
  * @param id The unique identifier of the bucket you would like to empty.
  * @returns Promise with success message or error
  *
  * @example Empty bucket
  * ```js
  * const { data, error } = await supabase
  *   .storage
  *   .emptyBucket('avatars')
  * ```
  *
  * Response:
  * ```json
  * {
  *   "data": {
  *     "message": "Successfully emptied"
  *   },
  *   "error": null
  * }
  * ```
  *
  * @remarks
  * - RLS policy permissions required:
  *   - `buckets` table permissions: `select`
  *   - `objects` table permissions: `select` and `delete`
  * - Refer to the [Storage guide](/docs/guides/storage/security/access-control) on how access control works
  */
  async emptyBucket(id) {
    var _this5 = this;
    return _this5.handleOperation(async () => {
      return await post(_this5.fetch, `${_this5.url}/bucket/${id}/empty`, {}, { headers: _this5.headers });
    });
  }
  /**
  * Deletes an existing bucket. A bucket can't be deleted with existing objects inside it.
  * You must first `empty()` the bucket.
  *
  * @category Storage
  * @subcategory File Buckets
  * @param id The unique identifier of the bucket you would like to delete.
  * @returns Promise with success message or error
  *
  * @example Delete bucket
  * ```js
  * const { data, error } = await supabase
  *   .storage
  *   .deleteBucket('avatars')
  * ```
  *
  * Response:
  * ```json
  * {
  *   "data": {
  *     "message": "Successfully deleted"
  *   },
  *   "error": null
  * }
  * ```
  *
  * @remarks
  * - RLS policy permissions required:
  *   - `buckets` table permissions: `select` and `delete`
  *   - `objects` table permissions: none
  * - Refer to the [Storage guide](/docs/guides/storage/security/access-control) on how access control works
  */
  async deleteBucket(id) {
    var _this6 = this;
    return _this6.handleOperation(async () => {
      return await remove(_this6.fetch, `${_this6.url}/bucket/${id}`, {}, { headers: _this6.headers });
    });
  }
  /**
  * Returns the lifecycle policy stored on a bucket.
  *
  * Fails with `NoSuchLifecycleConfiguration` when the bucket has no policy.
  *
  * These rules expire previous versions of objects, not the current one.
  * Turn versioning on or there is nothing for the policy to act on.
  * Standard buckets only. Returns `FeatureNotEnabled` if lifecycle is off
  * for the project.
  *
  * @category Storage
  * @subcategory File Buckets
  * @param id The unique identifier of the bucket.
  * @returns Promise with the lifecycle configuration or error
  *
  * @example Get lifecycle configuration
  * ```js
  * const { data, error } = await supabase
  *   .storage
  *   .getBucketLifecycle('avatars')
  * ```
  *
  * Response:
  * ```json
  * {
  *   "data": {
  *     "rules": [
  *       {
  *         "id": "expire-history",
  *         "status": "Enabled",
  *         "filter": {},
  *         "noncurrentVersionExpiration": {
  *           "noncurrentDays": 30,
  *           "newerNoncurrentVersions": 2
  *         }
  *       }
  *     ]
  *   },
  *   "error": null
  * }
  * ```
  *
  * @remarks
  * - RLS policy permissions required:
  *   - `buckets` table permissions: `select`
  *   - `objects` table permissions: none
  * - Refer to the [Storage guide](/docs/guides/storage/security/access-control) on how access control works
  */
  async getBucketLifecycle(id) {
    var _this7 = this;
    return _this7.handleOperation(async () => {
      return await get(_this7.fetch, _this7.bucketLifecycleUrl(id), { headers: _this7.headers });
    });
  }
  /**
  * Replaces the lifecycle policy on a bucket.
  *
  * The `rules` array you send is the whole policy. Anything previously stored
  * is overwritten. Send at least one rule. Call {@link deleteBucketLifecycle}
  * to remove the policy.
  *
  * Each rule currently supports only `noncurrentVersionExpiration`. `filter`
  * is required and must be `{}`. Prefix filters, tag filters, and current-object
  * expiration are rejected. Rule IDs must be unique. Omit `id` and the
  * server generates one.
  *
  * Standard buckets only. Returns `FeatureNotEnabled` if lifecycle is off
  * for the project.
  *
  * @category Storage
  * @subcategory File Buckets
  * @param id The unique identifier of the bucket.
  * @param configuration The full lifecycle configuration to store.
  * @returns Promise with the stored configuration or error
  *
  * @example Replace lifecycle configuration
  * ```js
  * const { data, error } = await supabase
  *   .storage
  *   .updateBucketLifecycle('avatars', {
  *     rules: [
  *       {
  *         id: 'expire-history',
  *         status: 'Enabled',
  *         filter: {},
  *         noncurrentVersionExpiration: {
  *           noncurrentDays: 30,
  *           newerNoncurrentVersions: 2,
  *         },
  *       },
  *     ],
  *   })
  * ```
  *
  * @remarks
  * - RLS policy permissions required:
  *   - `buckets` table permissions: `select` and `update`
  *   - `objects` table permissions: none
  * - Refer to the [Storage guide](/docs/guides/storage/security/access-control) on how access control works
  */
  async updateBucketLifecycle(id, configuration) {
    var _this8 = this;
    return _this8.handleOperation(async () => {
      return await put(_this8.fetch, _this8.bucketLifecycleUrl(id), configuration, { headers: _this8.headers });
    });
  }
  /**
  * Removes the lifecycle policy from a bucket.
  *
  * Safe to call when no policy is stored. The response is still success.
  * Standard buckets only. Returns `FeatureNotEnabled` if lifecycle is off
  * for the project.
  *
  * @category Storage
  * @subcategory File Buckets
  * @param id The unique identifier of the bucket.
  * @returns Promise with success message or error
  *
  * @example Delete lifecycle configuration
  * ```js
  * const { data, error } = await supabase
  *   .storage
  *   .deleteBucketLifecycle('avatars')
  * ```
  *
  * Response:
  * ```json
  * {
  *   "data": {
  *     "message": "Successfully deleted"
  *   },
  *   "error": null
  * }
  * ```
  *
  * @remarks
  * - RLS policy permissions required:
  *   - `buckets` table permissions: `select` and `update`
  *   - `objects` table permissions: none
  * - Refer to the [Storage guide](/docs/guides/storage/security/access-control) on how access control works
  */
  async deleteBucketLifecycle(id) {
    var _this9 = this;
    return _this9.handleOperation(async () => {
      return await remove(_this9.fetch, _this9.bucketLifecycleUrl(id), {}, { headers: _this9.headers });
    });
  }
  /**
  * Purges the CDN cache for an entire bucket.
  *
  * Maps to `DELETE /cdn/{bucket}` on the Storage API. The server
  * issues a CDN invalidation for the bucket and returns `{ message: 'success' }`.
  *
  * **Requires the `service_role` key.** The underlying endpoint enforces
  * `service_role` JWT — calls made with the anon key or a user JWT will be
  * rejected by the server.
  *
  * **Hosted CDN feature.** On self-hosted Supabase, the Storage service must
  * have `CDN_PURGE_ENDPOINT_URL` configured and the `purgeCache` tenant
  * feature enabled, otherwise the server returns an error.
  *
  * @category Storage
  * @subcategory File Buckets
  * @param id The unique identifier of the bucket you would like to purge from cache.
  * @param options Optional purge cache options.
  * @param options.transformations If true, purges only transformations (resized/formatted variants), leaving original cached files intact.
  * @param parameters Optional fetch parameters such as an `AbortController` signal.
  * @returns Promise with `{ data: { message }, error: null }` on success or `{ data: null, error }` on failure.
  *
  * @example Purge cache for an entire bucket
  * ```js
  * const { data, error } = await supabase
  *   .storage
  *   .purgeBucketCache('avatars')
  * ```
  *
  * @example Purge only transformations for an entire bucket
  * ```js
  * const { data, error } = await supabase
  *   .storage
  *   .purgeBucketCache('avatars', { transformations: true })
  * ```
  */
  async purgeBucketCache(id, options2, parameters) {
    var _this10 = this;
    return _this10.handleOperation(async () => {
      const query = new URLSearchParams();
      if (options2 === null || options2 === void 0 ? void 0 : options2.transformations) query.set("transformations", "true");
      const queryString = query.toString();
      return await remove(_this10.fetch, `${_this10.url}/cdn/${encodeStoragePath(id)}${queryString ? `?${queryString}` : ""}`, {}, { headers: _this10.headers }, parameters);
    });
  }
  bucketLifecycleUrl(id) {
    return `${this.url}/bucket/${encodeStoragePath(id)}/lifecycle`;
  }
  listBucketOptionsToQueryString(options2) {
    const params = {};
    if (options2) {
      if ("limit" in options2) params.limit = String(options2.limit);
      if ("offset" in options2) params.offset = String(options2.offset);
      if (options2.search) params.search = options2.search;
      if (options2.sortColumn) params.sortColumn = options2.sortColumn;
      if (options2.sortOrder) params.sortOrder = options2.sortOrder;
    }
    return Object.keys(params).length > 0 ? "?" + new URLSearchParams(params).toString() : "";
  }
};
var StorageAnalyticsClient = class extends BaseApiClient {
  /**
  * @alpha
  *
  * Creates a new StorageAnalyticsClient instance
  *
  * **Public alpha:** This API is part of a public alpha release and may not be available to your account type.
  *
  * @category Storage
  * @subcategory Analytics Buckets
  * @param url - The base URL for the storage API
  * @param headers - HTTP headers to include in requests
  * @param fetch - Optional custom fetch implementation
  *
  * @example Using supabase-js (recommended)
  * ```typescript
  * import { createClient } from '@supabase/supabase-js'
  *
  * const supabase = createClient('https://xyzcompany.supabase.co', 'your-publishable-key')
  * const { data, error } = await supabase.storage.analytics.listBuckets()
  * ```
  *
  * @example Standalone import for bundle-sensitive environments
  * ```typescript
  * import { StorageAnalyticsClient } from '@supabase/storage-js'
  *
  * const client = new StorageAnalyticsClient(url, headers)
  * ```
  */
  constructor(url, headers = {}, fetch$1) {
    const finalUrl = url.replace(/\/$/, "");
    const finalHeaders = _objectSpread22(_objectSpread22({}, DEFAULT_HEADERS), headers);
    super(finalUrl, finalHeaders, fetch$1, "storage");
  }
  /**
  * @alpha
  *
  * Creates a new analytics bucket using Iceberg tables
  * Analytics buckets are optimized for analytical queries and data processing
  *
  * **Public alpha:** This API is part of a public alpha release and may not be available to your account type.
  *
  * @category Storage
  * @subcategory Analytics Buckets
  * @param name A unique name for the bucket you are creating
  * @returns Promise with response containing newly created analytics bucket or error
  *
  * @example Create analytics bucket
  * ```js
  * const { data, error } = await supabase
  *   .storage
  *   .analytics
  *   .createBucket('analytics-data')
  * ```
  *
  * Response:
  * ```json
  * {
  *   "data": {
  *     "name": "analytics-data",
  *     "type": "ANALYTICS",
  *     "format": "iceberg",
  *     "created_at": "2024-05-22T22:26:05.100Z",
  *     "updated_at": "2024-05-22T22:26:05.100Z"
  *   },
  *   "error": null
  * }
  * ```
  *
  * @remarks
  * - Creates a new analytics bucket using Iceberg tables
  * - Analytics buckets are optimized for analytical queries and data processing
  */
  async createBucket(name) {
    var _this = this;
    return _this.handleOperation(async () => {
      return await post(_this.fetch, `${_this.url}/bucket`, { name }, { headers: _this.headers });
    });
  }
  /**
  * @alpha
  *
  * Retrieves the details of all Analytics Storage buckets within an existing project
  * Only returns buckets of type 'ANALYTICS'
  *
  * **Public alpha:** This API is part of a public alpha release and may not be available to your account type.
  *
  * @category Storage
  * @subcategory Analytics Buckets
  * @param options Query parameters for listing buckets
  * @param options.limit Maximum number of buckets to return
  * @param options.offset Number of buckets to skip
  * @param options.sortColumn Column to sort by ('name', 'created_at', 'updated_at')
  * @param options.sortOrder Sort order ('asc' or 'desc')
  * @param options.search Search term to filter bucket names
  * @returns Promise with response containing array of analytics buckets or error
  *
  * @example List analytics buckets
  * ```js
  * const { data, error } = await supabase
  *   .storage
  *   .analytics
  *   .listBuckets({
  *     limit: 10,
  *     offset: 0,
  *     sortColumn: 'created_at',
  *     sortOrder: 'desc'
  *   })
  * ```
  *
  * Response:
  * ```json
  * {
  *   "data": [
  *     {
  *       "name": "analytics-data",
  *       "type": "ANALYTICS",
  *       "format": "iceberg",
  *       "created_at": "2024-05-22T22:26:05.100Z",
  *       "updated_at": "2024-05-22T22:26:05.100Z"
  *     }
  *   ],
  *   "error": null
  * }
  * ```
  *
  * @remarks
  * - Retrieves the details of all Analytics Storage buckets within an existing project
  * - Only returns buckets of type 'ANALYTICS'
  */
  async listBuckets(options2) {
    var _this2 = this;
    return _this2.handleOperation(async () => {
      const queryParams = new URLSearchParams();
      if ((options2 === null || options2 === void 0 ? void 0 : options2.limit) !== void 0) queryParams.set("limit", options2.limit.toString());
      if ((options2 === null || options2 === void 0 ? void 0 : options2.offset) !== void 0) queryParams.set("offset", options2.offset.toString());
      if (options2 === null || options2 === void 0 ? void 0 : options2.sortColumn) queryParams.set("sortColumn", options2.sortColumn);
      if (options2 === null || options2 === void 0 ? void 0 : options2.sortOrder) queryParams.set("sortOrder", options2.sortOrder);
      if (options2 === null || options2 === void 0 ? void 0 : options2.search) queryParams.set("search", options2.search);
      const queryString = queryParams.toString();
      const url = queryString ? `${_this2.url}/bucket?${queryString}` : `${_this2.url}/bucket`;
      return await get(_this2.fetch, url, { headers: _this2.headers });
    });
  }
  /**
  * @alpha
  *
  * Deletes an existing analytics bucket
  * A bucket can't be deleted with existing objects inside it
  * You must first empty the bucket before deletion
  *
  * **Public alpha:** This API is part of a public alpha release and may not be available to your account type.
  *
  * @category Storage
  * @subcategory Analytics Buckets
  * @param bucketName The unique identifier of the bucket you would like to delete
  * @returns Promise with response containing success message or error
  *
  * @example Delete analytics bucket
  * ```js
  * const { data, error } = await supabase
  *   .storage
  *   .analytics
  *   .deleteBucket('analytics-data')
  * ```
  *
  * Response:
  * ```json
  * {
  *   "data": {
  *     "message": "Successfully deleted"
  *   },
  *   "error": null
  * }
  * ```
  *
  * @remarks
  * - Deletes an analytics bucket
  */
  async deleteBucket(bucketName) {
    var _this3 = this;
    return _this3.handleOperation(async () => {
      return await remove(_this3.fetch, `${_this3.url}/bucket/${bucketName}`, {}, { headers: _this3.headers });
    });
  }
  /**
  * @alpha
  *
  * Get an Iceberg REST Catalog client configured for a specific analytics bucket
  * Use this to perform advanced table and namespace operations within the bucket
  * The returned client provides full access to the Apache Iceberg REST Catalog API
  * with the Supabase `{ data, error }` pattern for consistent error handling on all operations.
  *
  * **Public alpha:** This API is part of a public alpha release and may not be available to your account type.
  *
  * @category Storage
  * @subcategory Analytics Buckets
  * @param bucketName - The name of the analytics bucket (warehouse) to connect to
  * @returns The wrapped Iceberg catalog client
  * @throws {StorageError} If the bucket name is invalid
  *
  * @example Get catalog and create table
  * ```js
  * // First, create an analytics bucket
  * const { data: bucket, error: bucketError } = await supabase
  *   .storage
  *   .analytics
  *   .createBucket('analytics-data')
  *
  * // Get the Iceberg catalog for that bucket
  * const catalog = supabase.storage.analytics.from('analytics-data')
  *
  * // Create a namespace
  * const { error: nsError } = await catalog.createNamespace({ namespace: ['default'] })
  *
  * // Create a table with schema
  * const { data: tableMetadata, error: tableError } = await catalog.createTable(
  *   { namespace: ['default'] },
  *   {
  *     name: 'events',
  *     schema: {
  *       type: 'struct',
  *       fields: [
  *         { id: 1, name: 'id', type: 'long', required: true },
  *         { id: 2, name: 'timestamp', type: 'timestamp', required: true },
  *         { id: 3, name: 'user_id', type: 'string', required: false }
  *       ],
  *       'schema-id': 0,
  *       'identifier-field-ids': [1]
  *     },
  *     'partition-spec': {
  *       'spec-id': 0,
  *       fields: []
  *     },
  *     'write-order': {
  *       'order-id': 0,
  *       fields: []
  *     },
  *     properties: {
  *       'write.format.default': 'parquet'
  *     }
  *   }
  * )
  * ```
  *
  * @example List tables in namespace
  * ```js
  * const catalog = supabase.storage.analytics.from('analytics-data')
  *
  * // List all tables in the default namespace
  * const { data: tables, error: listError } = await catalog.listTables({ namespace: ['default'] })
  * if (listError) {
  *   if (listError.isNotFound()) {
  *     console.log('Namespace not found')
  *   }
  *   return
  * }
  * console.log(tables) // [{ namespace: ['default'], name: 'events' }]
  * ```
  *
  * @example Working with namespaces
  * ```js
  * const catalog = supabase.storage.analytics.from('analytics-data')
  *
  * // List all namespaces
  * const { data: namespaces } = await catalog.listNamespaces()
  *
  * // Create namespace with properties
  * await catalog.createNamespace(
  *   { namespace: ['production'] },
  *   { properties: { owner: 'data-team', env: 'prod' } }
  * )
  * ```
  *
  * @example Cleanup operations
  * ```js
  * const catalog = supabase.storage.analytics.from('analytics-data')
  *
  * // Drop table with purge option (removes all data)
  * const { error: dropError } = await catalog.dropTable(
  *   { namespace: ['default'], name: 'events' },
  *   { purge: true }
  * )
  *
  * if (dropError?.isNotFound()) {
  *   console.log('Table does not exist')
  * }
  *
  * // Drop namespace (must be empty)
  * await catalog.dropNamespace({ namespace: ['default'] })
  * ```
  *
  * @remarks
  * This method provides a bridge between Supabase's bucket management and the standard
  * Apache Iceberg REST Catalog API. The bucket name maps to the Iceberg warehouse parameter.
  * All authentication and configuration is handled automatically using your Supabase credentials.
  *
  * **Error Handling**: Invalid bucket names throw immediately. All catalog
  * operations return `{ data, error }` where errors are `IcebergError` instances from iceberg-js.
  * Use helper methods like `error.isNotFound()` or check `error.status` for specific error handling.
  * Use `.throwOnError()` on the analytics client if you prefer exceptions for catalog operations.
  *
  * **Cleanup Operations**: When using `dropTable`, the `purge: true` option permanently
  * deletes all table data. Without it, the table is marked as deleted but data remains.
  *
  * **Library Dependency**: The returned catalog wraps `IcebergRestCatalog` from iceberg-js.
  * For complete API documentation and advanced usage, refer to the
  * [iceberg-js documentation](https://supabase.github.io/iceberg-js/).
  */
  from(bucketName) {
    var _this4 = this;
    if (!isValidBucketName(bucketName)) throw new StorageError("Invalid bucket name: File, folder, and bucket names must follow AWS object key naming guidelines and should avoid the use of any other characters.");
    const catalog = new IcebergRestCatalog({
      baseUrl: this.url,
      catalogName: bucketName,
      auth: {
        type: "custom",
        getHeaders: async () => _this4.headers
      },
      fetch: this.fetch
    });
    const shouldThrowOnError = this.shouldThrowOnError;
    return new Proxy(catalog, { get(target, prop) {
      const value = target[prop];
      if (typeof value !== "function") return value;
      return async (...args) => {
        try {
          return {
            data: await value.apply(target, args),
            error: null
          };
        } catch (error) {
          if (shouldThrowOnError) throw error;
          return {
            data: null,
            error
          };
        }
      };
    } });
  }
};
var VectorIndexApi = class extends BaseApiClient {
  /** Creates a new VectorIndexApi instance */
  constructor(url, headers = {}, fetch$1) {
    const finalUrl = url.replace(/\/$/, "");
    const finalHeaders = _objectSpread22(_objectSpread22({}, DEFAULT_HEADERS), {}, { "Content-Type": "application/json" }, headers);
    super(finalUrl, finalHeaders, fetch$1, "vectors");
  }
  /** Creates a new vector index within a bucket */
  async createIndex(options2) {
    var _this = this;
    return _this.handleOperation(async () => {
      return await vectorsApi.post(_this.fetch, `${_this.url}/CreateIndex`, options2, { headers: _this.headers }) || {};
    });
  }
  /** Retrieves metadata for a specific vector index */
  async getIndex(vectorBucketName, indexName) {
    var _this2 = this;
    return _this2.handleOperation(async () => {
      return await vectorsApi.post(_this2.fetch, `${_this2.url}/GetIndex`, {
        vectorBucketName,
        indexName
      }, { headers: _this2.headers });
    });
  }
  /** Lists vector indexes within a bucket with optional filtering and pagination */
  async listIndexes(options2) {
    var _this3 = this;
    return _this3.handleOperation(async () => {
      return await vectorsApi.post(_this3.fetch, `${_this3.url}/ListIndexes`, options2, { headers: _this3.headers });
    });
  }
  /** Deletes a vector index and all its data */
  async deleteIndex(vectorBucketName, indexName) {
    var _this4 = this;
    return _this4.handleOperation(async () => {
      return await vectorsApi.post(_this4.fetch, `${_this4.url}/DeleteIndex`, {
        vectorBucketName,
        indexName
      }, { headers: _this4.headers }) || {};
    });
  }
};
var VectorDataApi = class extends BaseApiClient {
  /** Creates a new VectorDataApi instance */
  constructor(url, headers = {}, fetch$1) {
    const finalUrl = url.replace(/\/$/, "");
    const finalHeaders = _objectSpread22(_objectSpread22({}, DEFAULT_HEADERS), {}, { "Content-Type": "application/json" }, headers);
    super(finalUrl, finalHeaders, fetch$1, "vectors");
  }
  /** Inserts or updates vectors in batch (1-500 per request) */
  async putVectors(options2) {
    var _this = this;
    if (options2.vectors.length < 1 || options2.vectors.length > 500) throw new Error("Vector batch size must be between 1 and 500 items");
    return _this.handleOperation(async () => {
      return await vectorsApi.post(_this.fetch, `${_this.url}/PutVectors`, options2, { headers: _this.headers }) || {};
    });
  }
  /** Retrieves vectors by their keys in batch */
  async getVectors(options2) {
    var _this2 = this;
    return _this2.handleOperation(async () => {
      return await vectorsApi.post(_this2.fetch, `${_this2.url}/GetVectors`, options2, { headers: _this2.headers });
    });
  }
  /** Lists vectors in an index with pagination */
  async listVectors(options2) {
    var _this3 = this;
    if (options2.segmentCount !== void 0) {
      if (options2.segmentCount < 1 || options2.segmentCount > 16) throw new Error("segmentCount must be between 1 and 16");
      if (options2.segmentIndex !== void 0) {
        if (options2.segmentIndex < 0 || options2.segmentIndex >= options2.segmentCount) throw new Error(`segmentIndex must be between 0 and ${options2.segmentCount - 1}`);
      }
    }
    return _this3.handleOperation(async () => {
      return await vectorsApi.post(_this3.fetch, `${_this3.url}/ListVectors`, options2, { headers: _this3.headers });
    });
  }
  /** Queries for similar vectors using approximate nearest neighbor search */
  async queryVectors(options2) {
    var _this4 = this;
    return _this4.handleOperation(async () => {
      return await vectorsApi.post(_this4.fetch, `${_this4.url}/QueryVectors`, options2, { headers: _this4.headers });
    });
  }
  /** Deletes vectors by their keys in batch (1-500 per request) */
  async deleteVectors(options2) {
    var _this5 = this;
    if (options2.keys.length < 1 || options2.keys.length > 500) throw new Error("Keys batch size must be between 1 and 500 items");
    return _this5.handleOperation(async () => {
      return await vectorsApi.post(_this5.fetch, `${_this5.url}/DeleteVectors`, options2, { headers: _this5.headers }) || {};
    });
  }
};
var VectorBucketApi = class extends BaseApiClient {
  /** Creates a new VectorBucketApi instance */
  constructor(url, headers = {}, fetch$1) {
    const finalUrl = url.replace(/\/$/, "");
    const finalHeaders = _objectSpread22(_objectSpread22({}, DEFAULT_HEADERS), {}, { "Content-Type": "application/json" }, headers);
    super(finalUrl, finalHeaders, fetch$1, "vectors");
  }
  /** Creates a new vector bucket */
  async createBucket(vectorBucketName) {
    var _this = this;
    return _this.handleOperation(async () => {
      return await vectorsApi.post(_this.fetch, `${_this.url}/CreateVectorBucket`, { vectorBucketName }, { headers: _this.headers }) || {};
    });
  }
  /** Retrieves metadata for a specific vector bucket */
  async getBucket(vectorBucketName) {
    var _this2 = this;
    return _this2.handleOperation(async () => {
      return await vectorsApi.post(_this2.fetch, `${_this2.url}/GetVectorBucket`, { vectorBucketName }, { headers: _this2.headers });
    });
  }
  /** Lists vector buckets with optional filtering and pagination */
  async listBuckets(options2 = {}) {
    var _this3 = this;
    return _this3.handleOperation(async () => {
      return await vectorsApi.post(_this3.fetch, `${_this3.url}/ListVectorBuckets`, options2, { headers: _this3.headers });
    });
  }
  /** Deletes a vector bucket (must be empty first) */
  async deleteBucket(vectorBucketName) {
    var _this4 = this;
    return _this4.handleOperation(async () => {
      return await vectorsApi.post(_this4.fetch, `${_this4.url}/DeleteVectorBucket`, { vectorBucketName }, { headers: _this4.headers }) || {};
    });
  }
};
var StorageVectorsClient = class extends VectorBucketApi {
  /**
  * @alpha
  *
  * Creates a StorageVectorsClient that can manage buckets, indexes, and vectors.
  *
  * **Public alpha:** This API is part of a public alpha release and may not be available to your account type.
  *
  * @category Storage
  * @subcategory Vector Buckets
  * @param url - Base URL of the Storage Vectors REST API.
  * @param options.headers - Optional headers (for example `Authorization`) applied to every request.
  * @param options.fetch - Optional custom `fetch` implementation for non-browser runtimes.
  *
  * @example Using supabase-js (recommended)
  * ```typescript
  * import { createClient } from '@supabase/supabase-js'
  *
  * const supabase = createClient('https://xyzcompany.supabase.co', 'your-publishable-key')
  * const bucket = supabase.storage.vectors.from('embeddings-prod')
  * ```
  *
  * @example Standalone import for bundle-sensitive environments
  * ```typescript
  * import { StorageVectorsClient } from '@supabase/storage-js'
  *
  * const client = new StorageVectorsClient(url, options)
  * ```
  */
  constructor(url, options2 = {}) {
    super(url, options2.headers || {}, options2.fetch);
  }
  /**
  *
  * @alpha
  *
  * Access operations for a specific vector bucket
  * Returns a scoped client for index and vector operations within the bucket
  *
  * **Public alpha:** This API is part of a public alpha release and may not be available to your account type.
  *
  * @category Storage
  * @subcategory Vector Buckets
  * @param vectorBucketName - Name of the vector bucket
  * @returns Bucket-scoped client with index and vector operations
  *
  * @example Accessing a vector bucket
  * ```typescript
  * const bucket = supabase.storage.vectors.from('embeddings-prod')
  * ```
  */
  from(vectorBucketName) {
    return new VectorBucketScope(this.url, this.headers, vectorBucketName, this.fetch);
  }
  /**
  *
  * @alpha
  *
  * Creates a new vector bucket
  * Vector buckets are containers for vector indexes and their data
  *
  * **Public alpha:** This API is part of a public alpha release and may not be available to your account type.
  *
  * @category Storage
  * @subcategory Vector Buckets
  * @param vectorBucketName - Unique name for the vector bucket
  * @returns Promise with empty response on success or error
  *
  * @example Creating a vector bucket
  * ```typescript
  * const { data, error } = await supabase
  *   .storage
  *   .vectors
  *   .createBucket('embeddings-prod')
  * ```
  */
  async createBucket(vectorBucketName) {
    var _superprop_getCreateBucket = () => super.createBucket, _this = this;
    return _superprop_getCreateBucket().call(_this, vectorBucketName);
  }
  /**
  *
  * @alpha
  *
  * Retrieves metadata for a specific vector bucket
  *
  * **Public alpha:** This API is part of a public alpha release and may not be available to your account type.
  *
  * @category Storage
  * @subcategory Vector Buckets
  * @param vectorBucketName - Name of the vector bucket
  * @returns Promise with bucket metadata or error
  *
  * @example Get bucket metadata
  * ```typescript
  * const { data, error } = await supabase
  *   .storage
  *   .vectors
  *   .getBucket('embeddings-prod')
  *
  * console.log('Bucket created:', data?.vectorBucket.creationTime)
  * ```
  */
  async getBucket(vectorBucketName) {
    var _superprop_getGetBucket = () => super.getBucket, _this2 = this;
    return _superprop_getGetBucket().call(_this2, vectorBucketName);
  }
  /**
  *
  * @alpha
  *
  * Lists all vector buckets with optional filtering and pagination
  *
  * **Public alpha:** This API is part of a public alpha release and may not be available to your account type.
  *
  * @category Storage
  * @subcategory Vector Buckets
  * @param options - Optional filters (prefix, maxResults, nextToken)
  * @returns Promise with list of buckets or error
  *
  * @example List vector buckets
  * ```typescript
  * const { data, error } = await supabase
  *   .storage
  *   .vectors
  *   .listBuckets({ prefix: 'embeddings-' })
  *
  * data?.vectorBuckets.forEach(bucket => {
  *   console.log(bucket.vectorBucketName)
  * })
  * ```
  */
  async listBuckets(options2 = {}) {
    var _superprop_getListBuckets = () => super.listBuckets, _this3 = this;
    return _superprop_getListBuckets().call(_this3, options2);
  }
  /**
  *
  * @alpha
  *
  * Deletes a vector bucket (bucket must be empty)
  * All indexes must be deleted before deleting the bucket
  *
  * **Public alpha:** This API is part of a public alpha release and may not be available to your account type.
  *
  * @category Storage
  * @subcategory Vector Buckets
  * @param vectorBucketName - Name of the vector bucket to delete
  * @returns Promise with empty response on success or error
  *
  * @example Delete a vector bucket
  * ```typescript
  * const { data, error } = await supabase
  *   .storage
  *   .vectors
  *   .deleteBucket('embeddings-old')
  * ```
  */
  async deleteBucket(vectorBucketName) {
    var _superprop_getDeleteBucket = () => super.deleteBucket, _this4 = this;
    return _superprop_getDeleteBucket().call(_this4, vectorBucketName);
  }
};
var VectorBucketScope = class extends VectorIndexApi {
  /**
  * @alpha
  *
  * Creates a helper that automatically scopes all index operations to the provided bucket.
  *
  * **Public alpha:** This API is part of a public alpha release and may not be available to your account type.
  *
  * @category Storage
  * @subcategory Vector Buckets
  * @example Creating a vector bucket scope
  * ```typescript
  * const bucket = supabase.storage.vectors.from('embeddings-prod')
  * ```
  */
  constructor(url, headers, vectorBucketName, fetch$1) {
    super(url, headers, fetch$1);
    this.vectorBucketName = vectorBucketName;
  }
  /**
  *
  * @alpha
  *
  * Creates a new vector index in this bucket
  * Convenience method that automatically includes the bucket name
  *
  * **Public alpha:** This API is part of a public alpha release and may not be available to your account type.
  *
  * @category Storage
  * @subcategory Vector Buckets
  * @param options - Index configuration (vectorBucketName is automatically set)
  * @returns Promise with empty response on success or error
  *
  * @example Creating a vector index
  * ```typescript
  * const bucket = supabase.storage.vectors.from('embeddings-prod')
  * await bucket.createIndex({
  *   indexName: 'documents-openai',
  *   dataType: 'float32',
  *   dimension: 1536,
  *   distanceMetric: 'cosine',
  *   metadataConfiguration: {
  *     nonFilterableMetadataKeys: ['raw_text']
  *   }
  * })
  * ```
  */
  async createIndex(options2) {
    var _superprop_getCreateIndex = () => super.createIndex, _this5 = this;
    return _superprop_getCreateIndex().call(_this5, _objectSpread22(_objectSpread22({}, options2), {}, { vectorBucketName: _this5.vectorBucketName }));
  }
  /**
  *
  * @alpha
  *
  * Lists indexes in this bucket
  * Convenience method that automatically includes the bucket name
  *
  * **Public alpha:** This API is part of a public alpha release and may not be available to your account type.
  *
  * @category Storage
  * @subcategory Vector Buckets
  * @param options - Listing options (vectorBucketName is automatically set)
  * @returns Promise with response containing indexes array and pagination token or error
  *
  * @example List indexes
  * ```typescript
  * const bucket = supabase.storage.vectors.from('embeddings-prod')
  * const { data } = await bucket.listIndexes({ prefix: 'documents-' })
  * ```
  */
  async listIndexes(options2 = {}) {
    var _superprop_getListIndexes = () => super.listIndexes, _this6 = this;
    return _superprop_getListIndexes().call(_this6, _objectSpread22(_objectSpread22({}, options2), {}, { vectorBucketName: _this6.vectorBucketName }));
  }
  /**
  *
  * @alpha
  *
  * Retrieves metadata for a specific index in this bucket
  * Convenience method that automatically includes the bucket name
  *
  * **Public alpha:** This API is part of a public alpha release and may not be available to your account type.
  *
  * @category Storage
  * @subcategory Vector Buckets
  * @param indexName - Name of the index to retrieve
  * @returns Promise with index metadata or error
  *
  * @example Get index metadata
  * ```typescript
  * const bucket = supabase.storage.vectors.from('embeddings-prod')
  * const { data } = await bucket.getIndex('documents-openai')
  * console.log('Dimension:', data?.index.dimension)
  * ```
  */
  async getIndex(indexName) {
    var _superprop_getGetIndex = () => super.getIndex, _this7 = this;
    return _superprop_getGetIndex().call(_this7, _this7.vectorBucketName, indexName);
  }
  /**
  *
  * @alpha
  *
  * Deletes an index from this bucket
  * Convenience method that automatically includes the bucket name
  *
  * **Public alpha:** This API is part of a public alpha release and may not be available to your account type.
  *
  * @category Storage
  * @subcategory Vector Buckets
  * @param indexName - Name of the index to delete
  * @returns Promise with empty response on success or error
  *
  * @example Delete an index
  * ```typescript
  * const bucket = supabase.storage.vectors.from('embeddings-prod')
  * await bucket.deleteIndex('old-index')
  * ```
  */
  async deleteIndex(indexName) {
    var _superprop_getDeleteIndex = () => super.deleteIndex, _this8 = this;
    return _superprop_getDeleteIndex().call(_this8, _this8.vectorBucketName, indexName);
  }
  /**
  *
  * @alpha
  *
  * Access operations for a specific index within this bucket
  * Returns a scoped client for vector data operations
  *
  * **Public alpha:** This API is part of a public alpha release and may not be available to your account type.
  *
  * @category Storage
  * @subcategory Vector Buckets
  * @param indexName - Name of the index
  * @returns Index-scoped client with vector data operations
  *
  * @example Accessing an index
  * ```typescript
  * const index = supabase.storage.vectors.from('embeddings-prod').index('documents-openai')
  *
  * // Insert vectors
  * await index.putVectors({
  *   vectors: [
  *     { key: 'doc-1', data: { float32: [...] }, metadata: { title: 'Intro' } }
  *   ]
  * })
  *
  * // Query similar vectors
  * const { data } = await index.queryVectors({
  *   queryVector: { float32: [...] },
  *   topK: 5
  * })
  * ```
  */
  index(indexName) {
    return new VectorIndexScope(this.url, this.headers, this.vectorBucketName, indexName, this.fetch);
  }
};
var VectorIndexScope = class extends VectorDataApi {
  /**
  *
  * @alpha
  *
  * Creates a helper that automatically scopes all vector operations to the provided bucket/index names.
  *
  * **Public alpha:** This API is part of a public alpha release and may not be available to your account type.
  *
  * @category Storage
  * @subcategory Vector Buckets
  * @example Creating a vector index scope
  * ```typescript
  * const index = supabase.storage.vectors.from('embeddings-prod').index('documents-openai')
  * ```
  */
  constructor(url, headers, vectorBucketName, indexName, fetch$1) {
    super(url, headers, fetch$1);
    this.vectorBucketName = vectorBucketName;
    this.indexName = indexName;
  }
  /**
  *
  * @alpha
  *
  * Inserts or updates vectors in this index
  * Convenience method that automatically includes bucket and index names
  *
  * **Public alpha:** This API is part of a public alpha release and may not be available to your account type.
  *
  * @category Storage
  * @subcategory Vector Buckets
  * @param options - Vector insertion options (bucket and index names automatically set)
  * @returns Promise with empty response on success or error
  *
  * @example Insert vectors into an index
  * ```typescript
  * const index = supabase.storage.vectors.from('embeddings-prod').index('documents-openai')
  * await index.putVectors({
  *   vectors: [
  *     {
  *       key: 'doc-1',
  *       data: { float32: [0.1, 0.2, ...] },
  *       metadata: { title: 'Introduction', page: 1 }
  *     }
  *   ]
  * })
  * ```
  */
  async putVectors(options2) {
    var _superprop_getPutVectors = () => super.putVectors, _this9 = this;
    return _superprop_getPutVectors().call(_this9, _objectSpread22(_objectSpread22({}, options2), {}, {
      vectorBucketName: _this9.vectorBucketName,
      indexName: _this9.indexName
    }));
  }
  /**
  *
  * @alpha
  *
  * Retrieves vectors by keys from this index
  * Convenience method that automatically includes bucket and index names
  *
  * **Public alpha:** This API is part of a public alpha release and may not be available to your account type.
  *
  * @category Storage
  * @subcategory Vector Buckets
  * @param options - Vector retrieval options (bucket and index names automatically set)
  * @returns Promise with response containing vectors array or error
  *
  * @example Get vectors by keys
  * ```typescript
  * const index = supabase.storage.vectors.from('embeddings-prod').index('documents-openai')
  * const { data } = await index.getVectors({
  *   keys: ['doc-1', 'doc-2'],
  *   returnMetadata: true
  * })
  * ```
  */
  async getVectors(options2) {
    var _superprop_getGetVectors = () => super.getVectors, _this10 = this;
    return _superprop_getGetVectors().call(_this10, _objectSpread22(_objectSpread22({}, options2), {}, {
      vectorBucketName: _this10.vectorBucketName,
      indexName: _this10.indexName
    }));
  }
  /**
  *
  * @alpha
  *
  * Lists vectors in this index with pagination
  * Convenience method that automatically includes bucket and index names
  *
  * **Public alpha:** This API is part of a public alpha release and may not be available to your account type.
  *
  * @category Storage
  * @subcategory Vector Buckets
  * @param options - Listing options (bucket and index names automatically set)
  * @returns Promise with response containing vectors array and pagination token or error
  *
  * @example List vectors with pagination
  * ```typescript
  * const index = supabase.storage.vectors.from('embeddings-prod').index('documents-openai')
  * const { data } = await index.listVectors({
  *   maxResults: 500,
  *   returnMetadata: true
  * })
  * ```
  */
  async listVectors(options2 = {}) {
    var _superprop_getListVectors = () => super.listVectors, _this11 = this;
    return _superprop_getListVectors().call(_this11, _objectSpread22(_objectSpread22({}, options2), {}, {
      vectorBucketName: _this11.vectorBucketName,
      indexName: _this11.indexName
    }));
  }
  /**
  *
  * @alpha
  *
  * Queries for similar vectors in this index
  * Convenience method that automatically includes bucket and index names
  *
  * **Public alpha:** This API is part of a public alpha release and may not be available to your account type.
  *
  * @category Storage
  * @subcategory Vector Buckets
  * @param options - Query options (bucket and index names automatically set)
  * @returns Promise with response containing vectors ordered by distance, an optional pagination token, or an error
  *
  * @example Query similar vectors
  * ```typescript
  * const index = supabase.storage.vectors.from('embeddings-prod').index('documents-openai')
  * const { data } = await index.queryVectors({
  *   queryVector: { float32: [0.1, 0.2, ...] },
  *   topK: 5,
  *   filter: { category: 'technical' },
  *   returnDistance: true,
  *   returnMetadata: true
  * })
  * ```
  */
  async queryVectors(options2) {
    var _superprop_getQueryVectors = () => super.queryVectors, _this12 = this;
    return _superprop_getQueryVectors().call(_this12, _objectSpread22(_objectSpread22({}, options2), {}, {
      vectorBucketName: _this12.vectorBucketName,
      indexName: _this12.indexName
    }));
  }
  /**
  *
  * @alpha
  *
  * Deletes vectors by keys from this index
  * Convenience method that automatically includes bucket and index names
  *
  * **Public alpha:** This API is part of a public alpha release and may not be available to your account type.
  *
  * @category Storage
  * @subcategory Vector Buckets
  * @param options - Deletion options (bucket and index names automatically set)
  * @returns Promise with empty response on success or error
  *
  * @example Delete vectors by keys
  * ```typescript
  * const index = supabase.storage.vectors.from('embeddings-prod').index('documents-openai')
  * await index.deleteVectors({
  *   keys: ['doc-1', 'doc-2', 'doc-3']
  * })
  * ```
  */
  async deleteVectors(options2) {
    var _superprop_getDeleteVectors = () => super.deleteVectors, _this13 = this;
    return _superprop_getDeleteVectors().call(_this13, _objectSpread22(_objectSpread22({}, options2), {}, {
      vectorBucketName: _this13.vectorBucketName,
      indexName: _this13.indexName
    }));
  }
};
var StorageClient = class extends StorageBucketApi {
  /**
  * Creates a client for Storage buckets, files, analytics, and vectors.
  *
  * @category Storage
  * @subcategory File Buckets
  *
  * @example Using supabase-js (recommended)
  * ```ts
  * import { createClient } from '@supabase/supabase-js'
  *
  * const supabase = createClient('https://xyzcompany.supabase.co', 'your-publishable-key')
  * const avatars = supabase.storage.from('avatars')
  * ```
  *
  * @example Standalone import for bundle-sensitive environments
  * ```ts
  * import { StorageClient } from '@supabase/storage-js'
  *
  * const storage = new StorageClient('https://xyzcompany.supabase.co/storage/v1', {
  *   apikey: 'your-publishable-key',
  * })
  * const avatars = storage.from('avatars')
  * ```
  */
  constructor(url, headers = {}, fetch$1, opts) {
    super(url, headers, fetch$1, opts);
  }
  /**
  * Perform file operation in a bucket.
  *
  * @category Storage
  * @subcategory File Buckets
  *
  * @param id The bucket id to operate on.
  *
  * @example Accessing a bucket
  * ```typescript
  * const avatars = supabase.storage.from('avatars')
  * ```
  */
  from(id) {
    return new StorageFileApi(this.url, this.headers, id, this.fetch);
  }
  /**
  *
  * @alpha
  *
  * Access vector storage operations.
  *
  * **Public alpha:** This API is part of a public alpha release and may not be available to your account type.
  *
  * @category Storage
  * @subcategory Vector Buckets
  *
  * @returns A StorageVectorsClient instance configured with the current storage settings.
  */
  get vectors() {
    return new StorageVectorsClient(this.url + "/vector", {
      headers: this.headers,
      fetch: this.fetch
    });
  }
  /**
  *
  * @alpha
  *
  * Access analytics storage operations using Iceberg tables.
  *
  * **Public alpha:** This API is part of a public alpha release and may not be available to your account type.
  *
  * @category Storage
  * @subcategory Analytics Buckets
  *
  * @returns A StorageAnalyticsClient instance configured with the current storage settings.
  */
  get analytics() {
    return new StorageAnalyticsClient(this.url + "/iceberg", this.headers, this.fetch);
  }
};

// node_modules/@supabase/auth-js/dist/module/lib/version.js
var version3 = "2.119.2";

// node_modules/@supabase/auth-js/dist/module/lib/constants.js
var AUTO_REFRESH_TICK_DURATION_MS = 30 * 1e3;
var AUTO_REFRESH_TICK_THRESHOLD = 3;
var EXPIRY_MARGIN_MS = AUTO_REFRESH_TICK_THRESHOLD * AUTO_REFRESH_TICK_DURATION_MS;
var REFRESH_FAILURE_COOLDOWN_MS = 2 * AUTO_REFRESH_TICK_DURATION_MS;
var GOTRUE_URL = "http://localhost:9999";
var STORAGE_KEY = "supabase.auth.token";
var DEFAULT_HEADERS2 = { "X-Client-Info": `gotrue-js/${version3}` };
var API_VERSION_HEADER_NAME = "X-Supabase-Api-Version";
var API_VERSIONS = {
  "2024-01-01": {
    timestamp: Date.parse("2024-01-01T00:00:00.0Z"),
    name: "2024-01-01"
  }
};
var BASE64URL_REGEX = /^([a-z0-9_-]{4})*($|[a-z0-9_-]{3}$|[a-z0-9_-]{2}$)$/i;
var PKCE_FLOW_ID_PARAM = "sb_flow_id";
var PKCE_MAX_CONCURRENT_FLOWS = 5;
var JWKS_TTL = 10 * 60 * 1e3;

// node_modules/@supabase/auth-js/dist/module/lib/errors.js
var AuthError = class extends Error {
  constructor(message, status, code) {
    super(message);
    this.__isAuthError = true;
    this.name = "AuthError";
    this.status = status;
    this.code = code;
  }
  toJSON() {
    return {
      name: this.name,
      message: this.message,
      status: this.status,
      code: this.code
    };
  }
};
function isAuthError(error) {
  return typeof error === "object" && error !== null && "__isAuthError" in error;
}
var AuthApiError = class extends AuthError {
  constructor(message, status, code) {
    super(message, status, code);
    this.name = "AuthApiError";
    this.status = status;
    this.code = code;
  }
};
function isAuthApiError(error) {
  return isAuthError(error) && error.name === "AuthApiError";
}
var AuthUnknownError = class extends AuthError {
  constructor(message, originalError) {
    super(message);
    this.name = "AuthUnknownError";
    this.originalError = originalError;
  }
};
var CustomAuthError = class extends AuthError {
  constructor(message, name, status, code) {
    super(message, status, code);
    this.name = name;
    this.status = status;
  }
};
var AuthSessionMissingError = class extends CustomAuthError {
  constructor() {
    super("Auth session missing!", "AuthSessionMissingError", 400, void 0);
  }
};
function isAuthSessionMissingError(error) {
  return isAuthError(error) && error.name === "AuthSessionMissingError";
}
var AuthInvalidTokenResponseError = class extends CustomAuthError {
  constructor() {
    super("Auth session or user missing", "AuthInvalidTokenResponseError", 500, void 0);
  }
};
var AuthInvalidCredentialsError = class extends CustomAuthError {
  constructor(message) {
    super(message, "AuthInvalidCredentialsError", 400, void 0);
  }
};
var AuthImplicitGrantRedirectError = class extends CustomAuthError {
  constructor(message, details = null) {
    super(message, "AuthImplicitGrantRedirectError", 500, void 0);
    this.details = null;
    this.details = details;
  }
  toJSON() {
    return Object.assign(Object.assign({}, super.toJSON()), { details: this.details });
  }
};
function isAuthImplicitGrantRedirectError(error) {
  return isAuthError(error) && error.name === "AuthImplicitGrantRedirectError";
}
var AuthPKCEGrantCodeExchangeError = class extends CustomAuthError {
  constructor(message, details = null) {
    super(message, "AuthPKCEGrantCodeExchangeError", 500, void 0);
    this.details = null;
    this.details = details;
  }
  toJSON() {
    return Object.assign(Object.assign({}, super.toJSON()), { details: this.details });
  }
};
var AuthPKCECodeVerifierMissingError = class extends CustomAuthError {
  constructor() {
    super("PKCE code verifier not found in storage. This can happen if the auth flow was initiated in a different browser or device, or if the storage was cleared. For SSR frameworks (Next.js, SvelteKit, etc.), use @supabase/ssr on both the server and client to store the code verifier in cookies.", "AuthPKCECodeVerifierMissingError", 400, "pkce_code_verifier_not_found");
  }
};
var AuthRetryableFetchError = class extends CustomAuthError {
  constructor(message, status) {
    super(message, "AuthRetryableFetchError", status, void 0);
  }
};
function isAuthRetryableFetchError(error) {
  return isAuthError(error) && error.name === "AuthRetryableFetchError";
}
var AuthRefreshDiscardedError = class extends CustomAuthError {
  constructor(message = "Refresh result discarded: session state changed mid-flight (e.g., concurrent signOut)") {
    super(message, "AuthRefreshDiscardedError", 409, void 0);
  }
};
function isAuthRefreshDiscardedError(error) {
  return isAuthError(error) && error.name === "AuthRefreshDiscardedError";
}
var AuthWeakPasswordError = class extends CustomAuthError {
  constructor(message, status, reasons) {
    super(message, "AuthWeakPasswordError", status, "weak_password");
    this.reasons = reasons;
  }
  toJSON() {
    return Object.assign(Object.assign({}, super.toJSON()), { reasons: this.reasons });
  }
};
var AuthInvalidJwtError = class extends CustomAuthError {
  constructor(message) {
    super(message, "AuthInvalidJwtError", 400, "invalid_jwt");
  }
};

// node_modules/@supabase/auth-js/dist/module/lib/base64url.js
var TO_BASE64URL = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_".split("");
var IGNORE_BASE64URL = " 	\n\r=".split("");
var FROM_BASE64URL = (() => {
  const charMap = new Array(128);
  for (let i2 = 0; i2 < charMap.length; i2 += 1) {
    charMap[i2] = -1;
  }
  for (let i2 = 0; i2 < IGNORE_BASE64URL.length; i2 += 1) {
    charMap[IGNORE_BASE64URL[i2].charCodeAt(0)] = -2;
  }
  for (let i2 = 0; i2 < TO_BASE64URL.length; i2 += 1) {
    charMap[TO_BASE64URL[i2].charCodeAt(0)] = i2;
  }
  return charMap;
})();
function byteToBase64URL(byte, state2, emit) {
  if (byte !== null) {
    state2.queue = state2.queue << 8 | byte;
    state2.queuedBits += 8;
    while (state2.queuedBits >= 6) {
      const pos = state2.queue >> state2.queuedBits - 6 & 63;
      emit(TO_BASE64URL[pos]);
      state2.queuedBits -= 6;
    }
  } else if (state2.queuedBits > 0) {
    state2.queue = state2.queue << 6 - state2.queuedBits;
    state2.queuedBits = 6;
    while (state2.queuedBits >= 6) {
      const pos = state2.queue >> state2.queuedBits - 6 & 63;
      emit(TO_BASE64URL[pos]);
      state2.queuedBits -= 6;
    }
  }
}
function byteFromBase64URL(charCode, state2, emit) {
  const bits = FROM_BASE64URL[charCode];
  if (bits > -1) {
    state2.queue = state2.queue << 6 | bits;
    state2.queuedBits += 6;
    while (state2.queuedBits >= 8) {
      emit(state2.queue >> state2.queuedBits - 8 & 255);
      state2.queuedBits -= 8;
    }
  } else if (bits === -2) {
    return;
  } else {
    throw new Error(`Invalid Base64-URL character "${String.fromCharCode(charCode)}"`);
  }
}
function stringFromBase64URL(str) {
  const conv = [];
  const utf8Emit = (codepoint) => {
    conv.push(String.fromCodePoint(codepoint));
  };
  const utf8State = {
    utf8seq: 0,
    codepoint: 0
  };
  const b64State = { queue: 0, queuedBits: 0 };
  const byteEmit = (byte) => {
    stringFromUTF8(byte, utf8State, utf8Emit);
  };
  for (let i2 = 0; i2 < str.length; i2 += 1) {
    byteFromBase64URL(str.charCodeAt(i2), b64State, byteEmit);
  }
  return conv.join("");
}
function codepointToUTF8(codepoint, emit) {
  if (codepoint <= 127) {
    emit(codepoint);
    return;
  } else if (codepoint <= 2047) {
    emit(192 | codepoint >> 6);
    emit(128 | codepoint & 63);
    return;
  } else if (codepoint <= 65535) {
    emit(224 | codepoint >> 12);
    emit(128 | codepoint >> 6 & 63);
    emit(128 | codepoint & 63);
    return;
  } else if (codepoint <= 1114111) {
    emit(240 | codepoint >> 18);
    emit(128 | codepoint >> 12 & 63);
    emit(128 | codepoint >> 6 & 63);
    emit(128 | codepoint & 63);
    return;
  }
  throw new Error(`Unrecognized Unicode codepoint: ${codepoint.toString(16)}`);
}
function stringToUTF8(str, emit) {
  for (let i2 = 0; i2 < str.length; i2 += 1) {
    let codepoint = str.charCodeAt(i2);
    if (codepoint > 55295 && codepoint <= 56319) {
      const highSurrogate = (codepoint - 55296) * 1024 & 65535;
      const lowSurrogate = str.charCodeAt(i2 + 1) - 56320 & 65535;
      codepoint = (lowSurrogate | highSurrogate) + 65536;
      i2 += 1;
    }
    codepointToUTF8(codepoint, emit);
  }
}
function stringFromUTF8(byte, state2, emit) {
  if (state2.utf8seq === 0) {
    if (byte <= 127) {
      emit(byte);
      return;
    }
    for (let leadingBit = 1; leadingBit < 6; leadingBit += 1) {
      if ((byte >> 7 - leadingBit & 1) === 0) {
        state2.utf8seq = leadingBit;
        break;
      }
    }
    if (state2.utf8seq === 2) {
      state2.codepoint = byte & 31;
    } else if (state2.utf8seq === 3) {
      state2.codepoint = byte & 15;
    } else if (state2.utf8seq === 4) {
      state2.codepoint = byte & 7;
    } else {
      throw new Error("Invalid UTF-8 sequence");
    }
    state2.utf8seq -= 1;
  } else if (state2.utf8seq > 0) {
    if (byte <= 127) {
      throw new Error("Invalid UTF-8 sequence");
    }
    state2.codepoint = state2.codepoint << 6 | byte & 63;
    state2.utf8seq -= 1;
    if (state2.utf8seq === 0) {
      emit(state2.codepoint);
    }
  }
}
function base64UrlToUint8Array(str) {
  const result = [];
  const state2 = { queue: 0, queuedBits: 0 };
  const onByte = (byte) => {
    result.push(byte);
  };
  for (let i2 = 0; i2 < str.length; i2 += 1) {
    byteFromBase64URL(str.charCodeAt(i2), state2, onByte);
  }
  return new Uint8Array(result);
}
function stringToUint8Array(str) {
  const result = [];
  stringToUTF8(str, (byte) => result.push(byte));
  return new Uint8Array(result);
}
function bytesToBase64URL(bytes) {
  const result = [];
  const state2 = { queue: 0, queuedBits: 0 };
  const onChar = (char) => {
    result.push(char);
  };
  bytes.forEach((byte) => byteToBase64URL(byte, state2, onChar));
  byteToBase64URL(null, state2, onChar);
  return result.join("");
}

// node_modules/@supabase/auth-js/dist/module/lib/helpers.js
function expiresAt(expiresIn) {
  const timeNow = Math.round(Date.now() / 1e3);
  return timeNow + expiresIn;
}
function generateCallbackId() {
  return /* @__PURE__ */ Symbol("auth-callback");
}
var isBrowser = () => typeof window !== "undefined" && typeof document !== "undefined";
var localStorageWriteTests = {
  tested: false,
  writable: false
};
var supportsLocalStorage = () => {
  if (!isBrowser()) {
    return false;
  }
  try {
    if (typeof globalThis.localStorage !== "object") {
      return false;
    }
  } catch (e) {
    return false;
  }
  if (localStorageWriteTests.tested) {
    return localStorageWriteTests.writable;
  }
  const randomKey = `lswt-${Math.random()}${Math.random()}`;
  try {
    globalThis.localStorage.setItem(randomKey, randomKey);
    globalThis.localStorage.removeItem(randomKey);
    localStorageWriteTests.tested = true;
    localStorageWriteTests.writable = true;
  } catch (e) {
    localStorageWriteTests.tested = true;
    localStorageWriteTests.writable = false;
  }
  return localStorageWriteTests.writable;
};
function parseParametersFromURL(href) {
  const result = {};
  const url = new URL(href);
  if (url.hash && url.hash[0] === "#") {
    try {
      const hashSearchParams = new URLSearchParams(url.hash.substring(1));
      hashSearchParams.forEach((value, key) => {
        result[key] = value;
      });
    } catch (_e) {
    }
  }
  url.searchParams.forEach((value, key) => {
    result[key] = value;
  });
  return result;
}
var resolveFetch3 = (customFetch) => {
  if (customFetch) {
    return (...args) => customFetch(...args);
  }
  return (...args) => fetch(...args);
};
var looksLikeFetchResponse = (maybeResponse) => {
  return typeof maybeResponse === "object" && maybeResponse !== null && "status" in maybeResponse && "ok" in maybeResponse && "json" in maybeResponse && typeof maybeResponse.json === "function";
};
var setItemAsync = async (storage, key, data) => {
  await storage.setItem(key, JSON.stringify(data));
};
var getItemAsync = async (storage, key) => {
  const value = await storage.getItem(key);
  if (!value) {
    return null;
  }
  try {
    return JSON.parse(value);
  } catch (_a2) {
    return null;
  }
};
var removeItemAsync = async (storage, key) => {
  await storage.removeItem(key);
};
var Deferred = class _Deferred {
  constructor() {
    ;
    this.promise = new _Deferred.promiseConstructor((res, rej) => {
      ;
      this.resolve = res;
      this.reject = rej;
    });
  }
};
Deferred.promiseConstructor = Promise;
function decodeJWT(token) {
  const parts = token.split(".");
  if (parts.length !== 3) {
    throw new AuthInvalidJwtError("Invalid JWT structure");
  }
  for (let i2 = 0; i2 < parts.length; i2++) {
    if (!BASE64URL_REGEX.test(parts[i2])) {
      throw new AuthInvalidJwtError("JWT not in base64url format");
    }
  }
  const data = {
    // using base64url lib
    header: JSON.parse(stringFromBase64URL(parts[0])),
    payload: JSON.parse(stringFromBase64URL(parts[1])),
    signature: base64UrlToUint8Array(parts[2]),
    raw: {
      header: parts[0],
      payload: parts[1]
    }
  };
  return data;
}
async function sleep2(time) {
  return await new Promise((accept) => {
    setTimeout(() => accept(null), time);
  });
}
function retryable(fn, isRetryable) {
  const promise = new Promise((accept, reject) => {
    ;
    (async () => {
      for (let attempt = 0; attempt < Infinity; attempt++) {
        try {
          const result = await fn(attempt);
          if (!isRetryable(attempt, null, result)) {
            accept(result);
            return;
          }
        } catch (e) {
          if (!isRetryable(attempt, e)) {
            reject(e);
            return;
          }
        }
      }
    })();
  });
  return promise;
}
function dec2hex(dec) {
  return ("0" + dec.toString(16)).substr(-2);
}
function generatePKCEVerifier() {
  const verifierLength = 56;
  const array = new Uint32Array(verifierLength);
  if (typeof crypto === "undefined") {
    const charSet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~";
    const charSetLen = charSet.length;
    let verifier = "";
    for (let i2 = 0; i2 < verifierLength; i2++) {
      verifier += charSet.charAt(Math.floor(Math.random() * charSetLen));
    }
    return verifier;
  }
  crypto.getRandomValues(array);
  return Array.from(array, dec2hex).join("");
}
async function sha256(randomString) {
  const encoder = new TextEncoder();
  const encodedData = encoder.encode(randomString);
  const hash = await crypto.subtle.digest("SHA-256", encodedData);
  const bytes = new Uint8Array(hash);
  return Array.from(bytes).map((c) => String.fromCharCode(c)).join("");
}
async function generatePKCEChallenge(verifier) {
  const hasCryptoSupport = typeof crypto !== "undefined" && typeof crypto.subtle !== "undefined" && typeof TextEncoder !== "undefined";
  if (!hasCryptoSupport) {
    console.warn("WebCrypto API is not supported. Code challenge method will default to use plain instead of sha256.");
    return verifier;
  }
  const hashed = await sha256(verifier);
  return btoa(hashed).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
var PKCE_FLOW_ID_PATTERN = /^[a-zA-Z0-9_-]{8,64}$/;
function validatePKCEFlowId(flowId) {
  return typeof flowId === "string" && PKCE_FLOW_ID_PATTERN.test(flowId) ? flowId : null;
}
function generatePKCEFlowId() {
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, dec2hex).join("");
  }
  let flowId = "";
  for (let i2 = 0; i2 < 32; i2++) {
    flowId += Math.floor(Math.random() * 16).toString(16);
  }
  return flowId;
}
var pkceVerifierSlotKey = (storageKey, flowId) => `${storageKey}-flow-${flowId}-code-verifier`;
var pkceFlowIndexKey = (storageKey) => `${storageKey}-flows-code-verifier`;
async function getPKCEFlowIndex(storage, storageKey) {
  const index = await getItemAsync(storage, pkceFlowIndexKey(storageKey));
  return Array.isArray(index) ? index.filter((id) => validatePKCEFlowId(id) !== null) : [];
}
async function storePKCEVerifier(storage, storageKey, flowId, verifier, onEvictFlow) {
  await setItemAsync(storage, pkceVerifierSlotKey(storageKey, flowId), verifier);
  const index = (await getPKCEFlowIndex(storage, storageKey)).filter((id) => id !== flowId);
  index.push(flowId);
  while (index.length > PKCE_MAX_CONCURRENT_FLOWS) {
    const evicted = index.shift();
    await removeItemAsync(storage, pkceVerifierSlotKey(storageKey, evicted));
    onEvictFlow === null || onEvictFlow === void 0 ? void 0 : onEvictFlow(evicted);
  }
  await setItemAsync(storage, pkceFlowIndexKey(storageKey), index);
  await setItemAsync(storage, `${storageKey}-code-verifier`, verifier);
}
async function retrievePKCEVerifier(storage, storageKey, flowId) {
  if (flowId) {
    const verifier2 = await getItemAsync(storage, pkceVerifierSlotKey(storageKey, flowId));
    return { verifier: typeof verifier2 === "string" ? verifier2 : null, flowId };
  }
  const verifier = await getItemAsync(storage, `${storageKey}-code-verifier`);
  return { verifier: typeof verifier === "string" ? verifier : null, flowId: null };
}
async function removePKCEVerifier(storage, storageKey, flowId) {
  const legacyKey = `${storageKey}-code-verifier`;
  if (!flowId) {
    await removeItemAsync(storage, legacyKey);
    return;
  }
  const slotKey = pkceVerifierSlotKey(storageKey, flowId);
  const slotValue = await getItemAsync(storage, slotKey);
  await removeItemAsync(storage, slotKey);
  const index = await getPKCEFlowIndex(storage, storageKey);
  const remaining = index.filter((id) => id !== flowId);
  if (remaining.length !== index.length) {
    if (remaining.length > 0) {
      await setItemAsync(storage, pkceFlowIndexKey(storageKey), remaining);
    } else {
      await removeItemAsync(storage, pkceFlowIndexKey(storageKey));
    }
  }
  if (slotValue != null && slotValue === await getItemAsync(storage, legacyKey)) {
    await removeItemAsync(storage, legacyKey);
  }
}
async function removeAllPKCEVerifiers(storage, storageKey) {
  const index = await getPKCEFlowIndex(storage, storageKey);
  for (const flowId of index) {
    await removeItemAsync(storage, pkceVerifierSlotKey(storageKey, flowId));
  }
  await removeItemAsync(storage, pkceFlowIndexKey(storageKey));
  await removeItemAsync(storage, `${storageKey}-code-verifier`);
}
function appendFlowIdToRedirectTo(redirectTo, flowId) {
  const hashIndex = redirectTo.indexOf("#");
  let base = hashIndex === -1 ? redirectTo : redirectTo.slice(0, hashIndex);
  const fragment = hashIndex === -1 ? "" : redirectTo.slice(hashIndex);
  const queryIndex = base.indexOf("?");
  if (queryIndex !== -1) {
    const path = base.slice(0, queryIndex);
    const remaining = base.slice(queryIndex + 1).split("&").filter((pair) => pair !== "" && pair !== PKCE_FLOW_ID_PARAM && !pair.startsWith(`${PKCE_FLOW_ID_PARAM}=`));
    base = remaining.length > 0 ? `${path}?${remaining.join("&")}` : path;
  }
  const separator = base.includes("?") ? "&" : "?";
  return `${base}${separator}${PKCE_FLOW_ID_PARAM}=${encodeURIComponent(flowId)}${fragment}`;
}
async function getCodeChallengeAndMethod(storage, storageKey, isPasswordRecovery = false, onEvictFlow) {
  const codeVerifier = generatePKCEVerifier();
  let storedCodeVerifier = codeVerifier;
  if (isPasswordRecovery) {
    storedCodeVerifier += "/recovery";
  }
  const flowId = generatePKCEFlowId();
  await storePKCEVerifier(storage, storageKey, flowId, storedCodeVerifier, onEvictFlow);
  const codeChallenge = await generatePKCEChallenge(codeVerifier);
  const codeChallengeMethod = codeVerifier === codeChallenge ? "plain" : "s256";
  return [codeChallenge, codeChallengeMethod, flowId];
}
var API_VERSION_REGEX = /^2[0-9]{3}-(0[1-9]|1[0-2])-(0[1-9]|1[0-9]|2[0-9]|3[0-1])$/i;
function parseResponseAPIVersion(response) {
  const apiVersion = response.headers.get(API_VERSION_HEADER_NAME);
  if (!apiVersion) {
    return null;
  }
  if (!apiVersion.match(API_VERSION_REGEX)) {
    return null;
  }
  try {
    const date = /* @__PURE__ */ new Date(`${apiVersion}T00:00:00.0Z`);
    return date;
  } catch (_e) {
    return null;
  }
}
function validateExp(exp) {
  if (!exp) {
    throw new Error("Missing exp claim");
  }
  const timeNow = Math.floor(Date.now() / 1e3);
  if (exp <= timeNow) {
    throw new Error("JWT has expired");
  }
}
function getAlgorithm(alg) {
  switch (alg) {
    case "RS256":
      return {
        name: "RSASSA-PKCS1-v1_5",
        hash: { name: "SHA-256" }
      };
    case "ES256":
      return {
        name: "ECDSA",
        namedCurve: "P-256",
        hash: { name: "SHA-256" }
      };
    default:
      throw new Error("Invalid alg claim");
  }
}
var UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function validateUUID(str) {
  if (!UUID_REGEX.test(str)) {
    throw new Error("@supabase/auth-js: Expected parameter to be UUID but is not");
  }
}
function assertRecoveryCodesExperimentalEnabled(experimental) {
  if (!experimental.recoveryCodes) {
    throw new Error("@supabase/auth-js: the MFA recovery codes API is experimental and disabled by default. Enable it by passing `auth: { experimental: { recoveryCodes: true } }` to createClient (or to the GoTrueClient constructor).");
  }
}
function userNotAvailableProxy() {
  const proxyTarget = {};
  return new Proxy(proxyTarget, {
    get: (target, prop) => {
      if (prop === "__isUserNotAvailableProxy") {
        return true;
      }
      if (typeof prop === "symbol") {
        const sProp = prop.toString();
        if (sProp === "Symbol(Symbol.toPrimitive)" || sProp === "Symbol(Symbol.toStringTag)" || sProp === "Symbol(util.inspect.custom)") {
          return void 0;
        }
      }
      throw new Error(`@supabase/auth-js: client was created with userStorage option and there was no user stored in the user storage. Accessing the "${prop}" property of the session object is not supported. Please use getUser() instead.`);
    },
    set: (_target, prop) => {
      throw new Error(`@supabase/auth-js: client was created with userStorage option and there was no user stored in the user storage. Setting the "${prop}" property of the session object is not supported. Please use getUser() to fetch a user object you can manipulate.`);
    },
    deleteProperty: (_target, prop) => {
      throw new Error(`@supabase/auth-js: client was created with userStorage option and there was no user stored in the user storage. Deleting the "${prop}" property of the session object is not supported. Please use getUser() to fetch a user object you can manipulate.`);
    }
  });
}
function insecureUserWarningProxy(user, suppressWarningRef) {
  return new Proxy(user, {
    get: (target, prop, receiver) => {
      if (prop === "__isInsecureUserWarningProxy") {
        return true;
      }
      if (typeof prop === "symbol") {
        const sProp = prop.toString();
        if (sProp === "Symbol(Symbol.toPrimitive)" || sProp === "Symbol(Symbol.toStringTag)" || sProp === "Symbol(util.inspect.custom)" || sProp === "Symbol(nodejs.util.inspect.custom)") {
          return Reflect.get(target, prop, receiver);
        }
      }
      if (!suppressWarningRef.value && typeof prop === "string") {
        console.warn("Using the user object as returned from supabase.auth.getSession() or from some supabase.auth.onAuthStateChange() events could be insecure! This value comes directly from the storage medium (usually cookies on the server) and may not be authentic. Use supabase.auth.getUser() instead which authenticates the data by contacting the Supabase Auth server.");
        suppressWarningRef.value = true;
      }
      return Reflect.get(target, prop, receiver);
    }
  });
}
function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

// node_modules/@supabase/auth-js/dist/module/lib/fetch.js
var _getErrorMessage2 = (err2) => {
  if (typeof err2 === "object" && err2 !== null) {
    const e = err2;
    if (typeof e.msg === "string")
      return e.msg;
    if (typeof e.message === "string")
      return e.message;
    if (typeof e.error_description === "string")
      return e.error_description;
    if (typeof e.error === "string")
      return e.error;
  }
  return JSON.stringify(err2);
};
var NETWORK_ERROR_CODES = [
  500,
  501,
  502,
  503,
  504,
  520,
  521,
  522,
  523,
  524,
  525,
  526,
  527,
  528,
  529,
  530
];
async function handleError2(error) {
  var _a2;
  if (!looksLikeFetchResponse(error)) {
    throw new AuthRetryableFetchError(_getErrorMessage2(error), 0);
  }
  let data;
  try {
    data = await error.json();
  } catch (e) {
    if (NETWORK_ERROR_CODES.includes(error.status)) {
      throw new AuthRetryableFetchError(error.statusText || `HTTP ${error.status}`, error.status);
    }
    throw new AuthUnknownError(_getErrorMessage2(e), e);
  }
  if (NETWORK_ERROR_CODES.includes(error.status)) {
    throw new AuthRetryableFetchError(_getErrorMessage2(data), error.status);
  }
  let errorCode = void 0;
  const responseAPIVersion = parseResponseAPIVersion(error);
  if (responseAPIVersion && responseAPIVersion.getTime() >= API_VERSIONS["2024-01-01"].timestamp && typeof data === "object" && data && typeof data.code === "string") {
    errorCode = data.code;
  } else if (typeof data === "object" && data && typeof data.error_code === "string") {
    errorCode = data.error_code;
  }
  if (!errorCode) {
    if (typeof data === "object" && data && typeof data.weak_password === "object" && data.weak_password && Array.isArray(data.weak_password.reasons) && data.weak_password.reasons.length && data.weak_password.reasons.reduce((a, i2) => a && typeof i2 === "string", true)) {
      throw new AuthWeakPasswordError(_getErrorMessage2(data), error.status, data.weak_password.reasons);
    }
  } else if (errorCode === "weak_password") {
    throw new AuthWeakPasswordError(_getErrorMessage2(data), error.status, ((_a2 = data.weak_password) === null || _a2 === void 0 ? void 0 : _a2.reasons) || []);
  } else if (errorCode === "session_not_found") {
    throw new AuthSessionMissingError();
  }
  throw new AuthApiError(_getErrorMessage2(data), error.status || 500, errorCode);
}
var _getRequestParams2 = (method, options2, parameters, body) => {
  const params = { method, headers: (options2 === null || options2 === void 0 ? void 0 : options2.headers) || {} };
  if (method === "GET") {
    return params;
  }
  params.headers = Object.assign({ "Content-Type": "application/json;charset=UTF-8" }, options2 === null || options2 === void 0 ? void 0 : options2.headers);
  params.body = JSON.stringify(body);
  return Object.assign(Object.assign({}, params), parameters);
};
async function _request(fetcher, method, url, options2) {
  var _a2;
  const headers = Object.assign({}, options2 === null || options2 === void 0 ? void 0 : options2.headers);
  if (!headers[API_VERSION_HEADER_NAME]) {
    headers[API_VERSION_HEADER_NAME] = API_VERSIONS["2024-01-01"].name;
  }
  if (options2 === null || options2 === void 0 ? void 0 : options2.jwt) {
    headers["Authorization"] = `Bearer ${options2.jwt}`;
  }
  const qs = (_a2 = options2 === null || options2 === void 0 ? void 0 : options2.query) !== null && _a2 !== void 0 ? _a2 : {};
  if (options2 === null || options2 === void 0 ? void 0 : options2.redirectTo) {
    qs["redirect_to"] = options2.redirectTo;
  }
  const queryString = Object.keys(qs).length ? "?" + new URLSearchParams(qs).toString() : "";
  const data = await _handleRequest2(fetcher, method, url + queryString, {
    headers,
    noResolveJson: options2 === null || options2 === void 0 ? void 0 : options2.noResolveJson
  }, {}, options2 === null || options2 === void 0 ? void 0 : options2.body);
  return (options2 === null || options2 === void 0 ? void 0 : options2.xform) ? options2 === null || options2 === void 0 ? void 0 : options2.xform(data) : { data: Object.assign({}, data), error: null };
}
async function _handleRequest2(fetcher, method, url, options2, parameters, body) {
  const requestParams = _getRequestParams2(method, options2, parameters, body);
  let result;
  try {
    result = await fetcher(url, Object.assign({}, requestParams));
  } catch (e) {
    throw new AuthRetryableFetchError(_getErrorMessage2(e), 0);
  }
  if (!result.ok) {
    await handleError2(result);
  }
  if (options2 === null || options2 === void 0 ? void 0 : options2.noResolveJson) {
    return result;
  }
  try {
    return await result.json();
  } catch (e) {
    await handleError2(e);
  }
}
function _sessionResponse(data) {
  var _a2;
  let session = null;
  if (hasSession(data)) {
    session = Object.assign({}, data);
    if (!data.expires_at) {
      session.expires_at = expiresAt(data.expires_in);
    }
  }
  const user = (_a2 = data.user) !== null && _a2 !== void 0 ? _a2 : typeof (data === null || data === void 0 ? void 0 : data.id) === "string" ? data : null;
  return { data: { session, user }, error: null };
}
function _sessionResponsePassword(data) {
  const response = _sessionResponse(data);
  if (!response.error && data.weak_password && typeof data.weak_password === "object" && Array.isArray(data.weak_password.reasons) && data.weak_password.reasons.length && data.weak_password.message && typeof data.weak_password.message === "string" && data.weak_password.reasons.reduce((a, i2) => a && typeof i2 === "string", true)) {
    response.data.weak_password = data.weak_password;
  }
  return response;
}
function _userResponse(data) {
  var _a2;
  const user = (_a2 = data.user) !== null && _a2 !== void 0 ? _a2 : data;
  return { data: { user }, error: null };
}
function _ssoResponse(data) {
  return { data, error: null };
}
function _generateLinkResponse(data) {
  const { action_link, email_otp, hashed_token, redirect_to, verification_type } = data, rest = __rest(data, ["action_link", "email_otp", "hashed_token", "redirect_to", "verification_type"]);
  const properties = {
    action_link,
    email_otp,
    hashed_token,
    redirect_to,
    verification_type
  };
  const user = Object.assign({}, rest);
  return {
    data: {
      properties,
      user
    },
    error: null
  };
}
function _noResolveJsonResponse(data) {
  return data;
}
function hasSession(data) {
  return !!data.access_token && !!data.refresh_token && !!data.expires_in;
}

// node_modules/@supabase/auth-js/dist/module/lib/types.js
var SIGN_OUT_SCOPES = ["global", "local", "others"];

// node_modules/@supabase/auth-js/dist/module/GoTrueAdminApi.js
var GoTrueAdminApi = class {
  /**
   * Creates an admin API client that can be used to manage users and OAuth clients.
   *
   * @example Using supabase-js (recommended)
   * ```ts
   * import { createClient } from '@supabase/supabase-js'
   *
   * const supabase = createClient('https://xyzcompany.supabase.co', 'your-secret-key')
   * const { data, error } = await supabase.auth.admin.listUsers()
   * ```
   *
   * @example Standalone import for bundle-sensitive environments
   * ```ts
   * import { GoTrueAdminApi } from '@supabase/auth-js'
   *
   * const admin = new GoTrueAdminApi({
   *   url: 'https://xyzcompany.supabase.co/auth/v1',
   *   headers: { Authorization: `Bearer ${process.env.SUPABASE_SECRET_KEY}` },
   * })
   * ```
   */
  constructor({ url = "", headers = {}, fetch: fetch2, experimental }) {
    this.url = url;
    this.headers = headers;
    this.fetch = resolveFetch3(fetch2);
    this.experimental = experimental !== null && experimental !== void 0 ? experimental : {};
    this.mfa = {
      listFactors: this._listFactors.bind(this),
      deleteFactor: this._deleteFactor.bind(this)
    };
    this.oauth = {
      listClients: this._listOAuthClients.bind(this),
      createClient: this._createOAuthClient.bind(this),
      getClient: this._getOAuthClient.bind(this),
      updateClient: this._updateOAuthClient.bind(this),
      deleteClient: this._deleteOAuthClient.bind(this),
      regenerateClientSecret: this._regenerateOAuthClientSecret.bind(this)
    };
    this.customProviders = {
      listProviders: this._listCustomProviders.bind(this),
      createProvider: this._createCustomProvider.bind(this),
      getProvider: this._getCustomProvider.bind(this),
      updateProvider: this._updateCustomProvider.bind(this),
      deleteProvider: this._deleteCustomProvider.bind(this)
    };
    this.passkey = {
      listPasskeys: this._adminListPasskeys.bind(this),
      deletePasskey: this._adminDeletePasskey.bind(this)
    };
  }
  /**
   * Removes a logged-in session.
   * @param jwt A valid, logged-in JWT.
   * @param scope The logout sope.
   *
   * @category Auth
   * @subcategory Auth Admin
   */
  async signOut(jwt, scope = SIGN_OUT_SCOPES[0]) {
    if (SIGN_OUT_SCOPES.indexOf(scope) < 0) {
      throw new Error(`@supabase/auth-js: Parameter scope must be one of ${SIGN_OUT_SCOPES.join(", ")}`);
    }
    try {
      await _request(this.fetch, "POST", `${this.url}/logout?scope=${scope}`, {
        headers: this.headers,
        jwt,
        noResolveJson: true
      });
      return { data: null, error: null };
    } catch (error) {
      if (isAuthError(error)) {
        return { data: null, error };
      }
      throw error;
    }
  }
  /**
   * Sends an invite link to an email address.
   * @param email The email address of the user.
   * @param options Additional options to be included when inviting.
   *
   * @category Auth
   * @subcategory Auth Admin
   *
   * @remarks
   * - Sends an invite link to the user's email address.
   * - The `inviteUserByEmail()` method is typically used by administrators to invite users to join the application.
   * - Note that PKCE is not supported when using `inviteUserByEmail`. This is because the browser initiating the invite is often different from the browser accepting the invite which makes it difficult to provide the security guarantees required of the PKCE flow.
   *
   * @example Invite a user
   * ```js
   * const { data, error } = await supabase.auth.admin.inviteUserByEmail('email@example.com')
   * ```
   *
   * @exampleResponse Invite a user
   * ```json
   * {
   *   "data": {
   *     "user": {
   *       "id": "11111111-1111-1111-1111-111111111111",
   *       "aud": "authenticated",
   *       "role": "authenticated",
   *       "email": "example@email.com",
   *       "invited_at": "2024-01-01T00:00:00Z",
   *       "phone": "",
   *       "confirmation_sent_at": "2024-01-01T00:00:00Z",
   *       "app_metadata": {
   *         "provider": "email",
   *         "providers": [
   *           "email"
   *         ]
   *       },
   *       "user_metadata": {},
   *       "identities": [
   *         {
   *           "identity_id": "22222222-2222-2222-2222-222222222222",
   *           "id": "11111111-1111-1111-1111-111111111111",
   *           "user_id": "11111111-1111-1111-1111-111111111111",
   *           "identity_data": {
   *             "email": "example@email.com",
   *             "email_verified": false,
   *             "phone_verified": false,
   *             "sub": "11111111-1111-1111-1111-111111111111"
   *           },
   *           "provider": "email",
   *           "last_sign_in_at": "2024-01-01T00:00:00Z",
   *           "created_at": "2024-01-01T00:00:00Z",
   *           "updated_at": "2024-01-01T00:00:00Z",
   *           "email": "example@email.com"
   *         }
   *       ],
   *       "created_at": "2024-01-01T00:00:00Z",
   *       "updated_at": "2024-01-01T00:00:00Z",
   *       "is_anonymous": false
   *     }
   *   },
   *   "error": null
   * }
   * ```
   */
  async inviteUserByEmail(email, options2 = {}) {
    try {
      return await _request(this.fetch, "POST", `${this.url}/invite`, {
        body: { email, data: options2.data },
        headers: this.headers,
        redirectTo: options2.redirectTo,
        xform: _userResponse
      });
    } catch (error) {
      if (isAuthError(error)) {
        return { data: { user: null }, error };
      }
      throw error;
    }
  }
  /**
   * Generates email links and OTPs to be sent via a custom email provider.
   * @param params The parameters for generating the link, including the link `type`, the user's `email`, and type-specific options such as `password`, `data`, and `redirectTo`.
   *
   * @category Auth
   * @subcategory Auth Admin
   *
   * @remarks
   * - The following types can be passed into `generateLink()`: `signup`, `magiclink`, `invite`, `recovery`, `email_change_current`, `email_change_new`, `phone_change`.
   * - `generateLink()` only generates the email link for `email_change_email` if the **Secure email change** is enabled in your project's [email auth provider settings](/dashboard/project/_/auth/providers).
   * - `generateLink()` handles the creation of the user for `signup`, `invite` and `magiclink`.
   *
   * @example Generate a signup link
   * ```js
   * const { data, error } = await supabase.auth.admin.generateLink({
   *   type: 'signup',
   *   email: 'email@example.com',
   *   password: 'secret'
   * })
   * ```
   *
   * @exampleResponse Generate a signup link
   * ```json
   * {
   *   "data": {
   *     "properties": {
   *       "action_link": "<LINK_TO_SEND_TO_USER>",
   *       "email_otp": "999999",
   *       "hashed_token": "<HASHED_TOKEN",
   *       "redirect_to": "<REDIRECT_URL>",
   *       "verification_type": "signup"
   *     },
   *     "user": {
   *       "id": "11111111-1111-1111-1111-111111111111",
   *       "aud": "authenticated",
   *       "role": "authenticated",
   *       "email": "email@example.com",
   *       "phone": "",
   *       "confirmation_sent_at": "2024-01-01T00:00:00Z",
   *       "app_metadata": {
   *         "provider": "email",
   *         "providers": [
   *           "email"
   *         ]
   *       },
   *       "user_metadata": {},
   *       "identities": [
   *         {
   *           "identity_id": "22222222-2222-2222-2222-222222222222",
   *           "id": "11111111-1111-1111-1111-111111111111",
   *           "user_id": "11111111-1111-1111-1111-111111111111",
   *           "identity_data": {
   *             "email": "email@example.com",
   *             "email_verified": false,
   *             "phone_verified": false,
   *             "sub": "11111111-1111-1111-1111-111111111111"
   *           },
   *           "provider": "email",
   *           "last_sign_in_at": "2024-01-01T00:00:00Z",
   *           "created_at": "2024-01-01T00:00:00Z",
   *           "updated_at": "2024-01-01T00:00:00Z",
   *           "email": "email@example.com"
   *         }
   *       ],
   *       "created_at": "2024-01-01T00:00:00Z",
   *       "updated_at": "2024-01-01T00:00:00Z",
   *       "is_anonymous": false
   *     }
   *   },
   *   "error": null
   * }
   * ```
   *
   * @example Generate an invite link
   * ```js
   * const { data, error } = await supabase.auth.admin.generateLink({
   *   type: 'invite',
   *   email: 'email@example.com'
   * })
   * ```
   *
   * @example Generate a magic link
   * ```js
   * const { data, error } = await supabase.auth.admin.generateLink({
   *   type: 'magiclink',
   *   email: 'email@example.com'
   * })
   * ```
   *
   * @example Generate a recovery link
   * ```js
   * const { data, error } = await supabase.auth.admin.generateLink({
   *   type: 'recovery',
   *   email: 'email@example.com'
   * })
   * ```
   *
   * @example Generate links to change current email address
   * ```js
   * // generate an email change link to be sent to the current email address
   * const { data, error } = await supabase.auth.admin.generateLink({
   *   type: 'email_change_current',
   *   email: 'current.email@example.com',
   *   newEmail: 'new.email@example.com'
   * })
   *
   * // generate an email change link to be sent to the new email address
   * const { data, error } = await supabase.auth.admin.generateLink({
   *   type: 'email_change_new',
   *   email: 'current.email@example.com',
   *   newEmail: 'new.email@example.com'
   * })
   * ```
   */
  async generateLink(params) {
    try {
      const { options: options2 } = params, rest = __rest(params, ["options"]);
      const body = Object.assign(Object.assign({}, rest), options2);
      if ("newEmail" in rest) {
        body.new_email = rest === null || rest === void 0 ? void 0 : rest.newEmail;
        delete body["newEmail"];
      }
      return await _request(this.fetch, "POST", `${this.url}/admin/generate_link`, {
        body,
        headers: this.headers,
        xform: _generateLinkResponse,
        redirectTo: options2 === null || options2 === void 0 ? void 0 : options2.redirectTo
      });
    } catch (error) {
      if (isAuthError(error)) {
        return {
          data: {
            properties: null,
            user: null
          },
          error
        };
      }
      throw error;
    }
  }
  // User Admin API
  /**
   * Creates a new user.
   * This function should only be called on a server. Never expose your `service_role` key in the browser.
   *
   * @category Auth
   * @subcategory Auth Admin
   *
   * @remarks
   * - To confirm the user's email address or phone number, set `email_confirm` or `phone_confirm` to true. Both arguments default to false.
   * - `createUser()` will not send a confirmation email to the user. You can use [`inviteUserByEmail()`](/docs/reference/javascript/auth-admin-inviteuserbyemail) if you want to send them an email invite instead.
   * - If you are sure that the created user's email or phone number is legitimate and verified, you can set the `email_confirm` or `phone_confirm` param to `true`.
   *
   * @example With custom user metadata
   * ```js
   * const { data, error } = await supabase.auth.admin.createUser({
   *   email: 'user@email.com',
   *   password: 'password',
   *   user_metadata: { name: 'Yoda' }
   * })
   * ```
   *
   * @exampleResponse With custom user metadata
   * ```json
   * {
   *   data: {
   *     user: {
   *       id: '1',
   *       aud: 'authenticated',
   *       role: 'authenticated',
   *       email: 'example@email.com',
   *       email_confirmed_at: '2024-01-01T00:00:00Z',
   *       phone: '',
   *       confirmation_sent_at: '2024-01-01T00:00:00Z',
   *       confirmed_at: '2024-01-01T00:00:00Z',
   *       last_sign_in_at: '2024-01-01T00:00:00Z',
   *       app_metadata: {},
   *       user_metadata: {},
   *       identities: [
   *         {
   *           "identity_id": "22222222-2222-2222-2222-222222222222",
   *           "id": "1",
   *           "user_id": "1",
   *           "identity_data": {
   *             "email": "example@email.com",
   *             "email_verified": true,
   *             "phone_verified": false,
   *             "sub": "1"
   *           },
   *           "provider": "email",
   *           "last_sign_in_at": "2024-01-01T00:00:00Z",
   *           "created_at": "2024-01-01T00:00:00Z",
   *           "updated_at": "2024-01-01T00:00:00Z",
   *           "email": "email@example.com"
   *         },
   *       ],
   *       created_at: '2024-01-01T00:00:00Z',
   *       updated_at: '2024-01-01T00:00:00Z',
   *       is_anonymous: false,
   *     }
   *   }
   *   error: null
   * }
   * ```
   *
   * @example Auto-confirm the user's email
   * ```js
   * const { data, error } = await supabase.auth.admin.createUser({
   *   email: 'user@email.com',
   *   email_confirm: true
   * })
   * ```
   *
   * @example Auto-confirm the user's phone number
   * ```js
   * const { data, error } = await supabase.auth.admin.createUser({
   *   phone: '1234567890',
   *   phone_confirm: true
   * })
   * ```
   */
  async createUser(attributes) {
    try {
      return await _request(this.fetch, "POST", `${this.url}/admin/users`, {
        body: attributes,
        headers: this.headers,
        xform: _userResponse
      });
    } catch (error) {
      if (isAuthError(error)) {
        return { data: { user: null }, error };
      }
      throw error;
    }
  }
  /**
   * Get a list of users.
   *
   * This function should only be called on a server. Never expose your `service_role` key in the browser.
   * @param params An object which supports `page` and `perPage` as numbers, to alter the paginated results.
   *
   * @category Auth
   * @subcategory Auth Admin
   *
   * @remarks
   * - Defaults to return 50 users per page.
   *
   * @example Get a page of users
   * ```js
   * const { data: { users }, error } = await supabase.auth.admin.listUsers()
   * ```
   *
   * @example Paginated list of users
   * ```js
   * const { data: { users }, error } = await supabase.auth.admin.listUsers({
   *   page: 1,
   *   perPage: 1000
   * })
   * ```
   */
  async listUsers(params) {
    var _a2, _b2, _c, _d, _e, _f, _g;
    try {
      const pagination = { nextPage: null, lastPage: 0, total: 0 };
      const response = await _request(this.fetch, "GET", `${this.url}/admin/users`, {
        headers: this.headers,
        noResolveJson: true,
        query: {
          page: (_b2 = (_a2 = params === null || params === void 0 ? void 0 : params.page) === null || _a2 === void 0 ? void 0 : _a2.toString()) !== null && _b2 !== void 0 ? _b2 : "",
          per_page: (_d = (_c = params === null || params === void 0 ? void 0 : params.perPage) === null || _c === void 0 ? void 0 : _c.toString()) !== null && _d !== void 0 ? _d : ""
        },
        xform: _noResolveJsonResponse
      });
      if (response.error)
        throw response.error;
      const users = await response.json();
      const total = (_e = response.headers.get("x-total-count")) !== null && _e !== void 0 ? _e : 0;
      const links = (_g = (_f = response.headers.get("link")) === null || _f === void 0 ? void 0 : _f.split(",")) !== null && _g !== void 0 ? _g : [];
      if (links.length > 0) {
        links.forEach((link) => {
          const page = parseInt(link.split(";")[0].split("=")[1].substring(0, 1));
          const rel = JSON.parse(link.split(";")[1].split("=")[1]);
          pagination[`${rel}Page`] = page;
        });
        pagination.total = parseInt(total);
      }
      return { data: Object.assign(Object.assign({}, users), pagination), error: null };
    } catch (error) {
      if (isAuthError(error)) {
        return { data: { users: [] }, error };
      }
      throw error;
    }
  }
  /**
   * Get user by id.
   *
   * @param uid The user's unique identifier
   *
   * This function should only be called on a server. Never expose your `service_role` key in the browser.
   *
   * @category Auth
   * @subcategory Auth Admin
   *
   * @remarks
   * - Fetches the user object from the database based on the user's id.
   * - The `getUserById()` method requires the user's id which maps to the `auth.users.id` column.
   *
   * @example Fetch the user object using the access_token jwt
   * ```js
   * const { data, error } = await supabase.auth.admin.getUserById(1)
   * ```
   *
   * @exampleResponse Fetch the user object using the access_token jwt
   * ```json
   * {
   *   data: {
   *     user: {
   *       id: '1',
   *       aud: 'authenticated',
   *       role: 'authenticated',
   *       email: 'example@email.com',
   *       email_confirmed_at: '2024-01-01T00:00:00Z',
   *       phone: '',
   *       confirmation_sent_at: '2024-01-01T00:00:00Z',
   *       confirmed_at: '2024-01-01T00:00:00Z',
   *       last_sign_in_at: '2024-01-01T00:00:00Z',
   *       app_metadata: {},
   *       user_metadata: {},
   *       identities: [
   *         {
   *           "identity_id": "22222222-2222-2222-2222-222222222222",
   *           "id": "1",
   *           "user_id": "1",
   *           "identity_data": {
   *             "email": "example@email.com",
   *             "email_verified": true,
   *             "phone_verified": false,
   *             "sub": "1"
   *           },
   *           "provider": "email",
   *           "last_sign_in_at": "2024-01-01T00:00:00Z",
   *           "created_at": "2024-01-01T00:00:00Z",
   *           "updated_at": "2024-01-01T00:00:00Z",
   *           "email": "email@example.com"
   *         },
   *       ],
   *       created_at: '2024-01-01T00:00:00Z',
   *       updated_at: '2024-01-01T00:00:00Z',
   *       is_anonymous: false,
   *     }
   *   }
   *   error: null
   * }
   * ```
   */
  async getUserById(uid) {
    validateUUID(uid);
    try {
      return await _request(this.fetch, "GET", `${this.url}/admin/users/${uid}`, {
        headers: this.headers,
        xform: _userResponse
      });
    } catch (error) {
      if (isAuthError(error)) {
        return { data: { user: null }, error };
      }
      throw error;
    }
  }
  /**
   * Updates the user data. Changes are applied directly without confirmation flows.
   *
   * @param uid The user's unique identifier
   * @param attributes The data you want to update.
   *
   * This function should only be called on a server. Never expose your `service_role` key in the browser.
   *
   * @remarks
   * **Important:** This is a server-side operation and does **not** trigger client-side
   * `onAuthStateChange` listeners. The admin API has no connection to client state.
   *
   * To sync changes to the client after calling this method:
   * 1. On the client, call `supabase.auth.refreshSession()` to fetch the updated user data
   * 2. This will trigger the `TOKEN_REFRESHED` event and notify all listeners
   *
   * @example
   * ```typescript
   * // Server-side (Edge Function)
   * const { data, error } = await supabase.auth.admin.updateUserById(
   *   userId,
   *   { user_metadata: { preferences: { theme: 'dark' } } }
   * )
   *
   * // Client-side (to sync the changes)
   * const { data, error } = await supabase.auth.refreshSession()
   * // onAuthStateChange listeners will now be notified with updated user
   * ```
   *
   * @see {@link GoTrueClient.refreshSession} for syncing admin changes to the client
   * @see {@link GoTrueClient.updateUser} for client-side user updates (triggers listeners automatically)
   *
   * @category Auth
   * @subcategory Auth Admin
   *
   * @example Updates a user's email
   * ```js
   * const { data: user, error } = await supabase.auth.admin.updateUserById(
   *   '11111111-1111-1111-1111-111111111111',
   *   { email: 'new@email.com' }
   * )
   * ```
   *
   * @exampleResponse Updates a user's email
   * ```json
   * {
   *   "data": {
   *     "user": {
   *       "id": "11111111-1111-1111-1111-111111111111",
   *       "aud": "authenticated",
   *       "role": "authenticated",
   *       "email": "new@email.com",
   *       "email_confirmed_at": "2024-01-01T00:00:00Z",
   *       "phone": "",
   *       "confirmed_at": "2024-01-01T00:00:00Z",
   *       "recovery_sent_at": "2024-01-01T00:00:00Z",
   *       "last_sign_in_at": "2024-01-01T00:00:00Z",
   *       "app_metadata": {
   *         "provider": "email",
   *         "providers": [
   *           "email"
   *         ]
   *       },
   *       "user_metadata": {
   *         "email": "example@email.com",
   *         "email_verified": false,
   *         "phone_verified": false,
   *         "sub": "11111111-1111-1111-1111-111111111111"
   *       },
   *       "identities": [
   *         {
   *           "identity_id": "22222222-2222-2222-2222-222222222222",
   *           "id": "11111111-1111-1111-1111-111111111111",
   *           "user_id": "11111111-1111-1111-1111-111111111111",
   *           "identity_data": {
   *             "email": "example@email.com",
   *             "email_verified": false,
   *             "phone_verified": false,
   *             "sub": "11111111-1111-1111-1111-111111111111"
   *           },
   *           "provider": "email",
   *           "last_sign_in_at": "2024-01-01T00:00:00Z",
   *           "created_at": "2024-01-01T00:00:00Z",
   *           "updated_at": "2024-01-01T00:00:00Z",
   *           "email": "example@email.com"
   *         }
   *       ],
   *       "created_at": "2024-01-01T00:00:00Z",
   *       "updated_at": "2024-01-01T00:00:00Z",
   *       "is_anonymous": false
   *     }
   *   },
   *   "error": null
   * }
   * ```
   *
   * @example Updates a user's password
   * ```js
   * const { data: user, error } = await supabase.auth.admin.updateUserById(
   *   '6aa5d0d4-2a9f-4483-b6c8-0cf4c6c98ac4',
   *   { password: 'new_password' }
   * )
   * ```
   *
   * @example Updates a user's metadata
   * ```js
   * const { data: user, error } = await supabase.auth.admin.updateUserById(
   *   '6aa5d0d4-2a9f-4483-b6c8-0cf4c6c98ac4',
   *   { user_metadata: { hello: 'world' } }
   * )
   * ```
   *
   * @example Updates a user's app_metadata
   * ```js
   * const { data: user, error } = await supabase.auth.admin.updateUserById(
   *   '6aa5d0d4-2a9f-4483-b6c8-0cf4c6c98ac4',
   *   { app_metadata: { plan: 'trial' } }
   * )
   * ```
   *
   * @example Confirms a user's email address
   * ```js
   * const { data: user, error } = await supabase.auth.admin.updateUserById(
   *   '6aa5d0d4-2a9f-4483-b6c8-0cf4c6c98ac4',
   *   { email_confirm: true }
   * )
   * ```
   *
   * @example Confirms a user's phone number
   * ```js
   * const { data: user, error } = await supabase.auth.admin.updateUserById(
   *   '6aa5d0d4-2a9f-4483-b6c8-0cf4c6c98ac4',
   *   { phone_confirm: true }
   * )
   * ```
   *
   * @example Ban a user for 100 years
   * ```js
   * const { data: user, error } = await supabase.auth.admin.updateUserById(
   *   '6aa5d0d4-2a9f-4483-b6c8-0cf4c6c98ac4',
   *   { ban_duration: '876000h' }
   * )
   * ```
   */
  async updateUserById(uid, attributes) {
    validateUUID(uid);
    try {
      return await _request(this.fetch, "PUT", `${this.url}/admin/users/${uid}`, {
        body: attributes,
        headers: this.headers,
        xform: _userResponse
      });
    } catch (error) {
      if (isAuthError(error)) {
        return { data: { user: null }, error };
      }
      throw error;
    }
  }
  /**
   * Delete a user. Requires a `service_role` key.
   * Returns the user that was deleted. In cases of concurrent updates, the user object returned
   * might not accurately reflect the user information at the time of deletion.
   *
   * @param id The user id you want to remove.
   * @param shouldSoftDelete If true, then the user will be soft-deleted from the auth schema. Soft deletion allows user identification from the hashed user ID but is not reversible.
   * Defaults to false for backward compatibility.
   *
   * This function should only be called on a server. Never expose your `service_role` key in the browser.
   *
   * @category Auth
   * @subcategory Auth Admin
   *
   * @remarks
   * - The `deleteUser()` method requires the user's ID, which maps to the `auth.users.id` column.
   *
   * @example Removes a user
   * ```js
   * const { data, error } = await supabase.auth.admin.deleteUser(
   *   '715ed5db-f090-4b8c-a067-640ecee36aa0'
   * )
   * ```
   *
   * @exampleResponse Removes a user
   * ```json
   * {
   *   "data": {
   *     "user": {
   *       "id": "715ed5db-f090-4b8c-a067-640ecee36aa0",
   *       "aud": "authenticated",
   *       "role": "authenticated",
   *       "email": "example@email.com",
   *       "created_at": "2024-01-01T00:00:00Z",
   *       "updated_at": "2024-01-01T00:00:00Z"
   *     }
   *   },
   *   "error": null
   * }
   * ```
   */
  async deleteUser(id, shouldSoftDelete = false) {
    validateUUID(id);
    try {
      const { data, error } = await this.getUserById(id);
      if (error) {
        return { data: { user: null }, error };
      }
      await _request(this.fetch, "DELETE", `${this.url}/admin/users/${id}`, {
        headers: this.headers,
        body: {
          should_soft_delete: shouldSoftDelete
        },
        noResolveJson: true
      });
      return { data, error: null };
    } catch (error) {
      if (isAuthError(error)) {
        return { data: { user: null }, error };
      }
      throw error;
    }
  }
  async _listFactors(params) {
    validateUUID(params.userId);
    try {
      const { data, error } = await _request(this.fetch, "GET", `${this.url}/admin/users/${params.userId}/factors`, {
        headers: this.headers,
        xform: (factors) => {
          return { data: { factors }, error: null };
        }
      });
      return { data, error };
    } catch (error) {
      if (isAuthError(error)) {
        return { data: null, error };
      }
      throw error;
    }
  }
  async _deleteFactor(params) {
    validateUUID(params.userId);
    validateUUID(params.id);
    try {
      const data = await _request(this.fetch, "DELETE", `${this.url}/admin/users/${params.userId}/factors/${params.id}`, {
        headers: this.headers
      });
      return { data, error: null };
    } catch (error) {
      if (isAuthError(error)) {
        return { data: null, error };
      }
      throw error;
    }
  }
  /**
   * Lists all OAuth clients with optional pagination.
   * Only relevant when the OAuth 2.1 server is enabled in Supabase Auth.
   *
   * This function should only be called on a server. Never expose your `service_role` key in the browser.
   */
  async _listOAuthClients(params) {
    var _a2, _b2, _c, _d, _e, _f, _g;
    try {
      const pagination = { nextPage: null, lastPage: 0, total: 0 };
      const response = await _request(this.fetch, "GET", `${this.url}/admin/oauth/clients`, {
        headers: this.headers,
        noResolveJson: true,
        query: {
          page: (_b2 = (_a2 = params === null || params === void 0 ? void 0 : params.page) === null || _a2 === void 0 ? void 0 : _a2.toString()) !== null && _b2 !== void 0 ? _b2 : "",
          per_page: (_d = (_c = params === null || params === void 0 ? void 0 : params.perPage) === null || _c === void 0 ? void 0 : _c.toString()) !== null && _d !== void 0 ? _d : ""
        },
        xform: _noResolveJsonResponse
      });
      if (response.error)
        throw response.error;
      const clients = await response.json();
      const total = (_e = response.headers.get("x-total-count")) !== null && _e !== void 0 ? _e : 0;
      const links = (_g = (_f = response.headers.get("link")) === null || _f === void 0 ? void 0 : _f.split(",")) !== null && _g !== void 0 ? _g : [];
      if (links.length > 0) {
        links.forEach((link) => {
          const page = parseInt(link.split(";")[0].split("=")[1].substring(0, 1));
          const rel = JSON.parse(link.split(";")[1].split("=")[1]);
          pagination[`${rel}Page`] = page;
        });
        pagination.total = parseInt(total);
      }
      return { data: Object.assign(Object.assign({}, clients), pagination), error: null };
    } catch (error) {
      if (isAuthError(error)) {
        return { data: { clients: [] }, error };
      }
      throw error;
    }
  }
  /**
   * Creates a new OAuth client.
   * Only relevant when the OAuth 2.1 server is enabled in Supabase Auth.
   *
   * This function should only be called on a server. Never expose your `service_role` key in the browser.
   */
  async _createOAuthClient(params) {
    try {
      return await _request(this.fetch, "POST", `${this.url}/admin/oauth/clients`, {
        body: params,
        headers: this.headers,
        xform: (client2) => {
          return { data: client2, error: null };
        }
      });
    } catch (error) {
      if (isAuthError(error)) {
        return { data: null, error };
      }
      throw error;
    }
  }
  /**
   * Gets details of a specific OAuth client.
   * Only relevant when the OAuth 2.1 server is enabled in Supabase Auth.
   *
   * This function should only be called on a server. Never expose your `service_role` key in the browser.
   */
  async _getOAuthClient(clientId) {
    try {
      return await _request(this.fetch, "GET", `${this.url}/admin/oauth/clients/${clientId}`, {
        headers: this.headers,
        xform: (client2) => {
          return { data: client2, error: null };
        }
      });
    } catch (error) {
      if (isAuthError(error)) {
        return { data: null, error };
      }
      throw error;
    }
  }
  /**
   * Updates an existing OAuth client.
   * Only relevant when the OAuth 2.1 server is enabled in Supabase Auth.
   *
   * This function should only be called on a server. Never expose your `service_role` key in the browser.
   */
  async _updateOAuthClient(clientId, params) {
    try {
      return await _request(this.fetch, "PUT", `${this.url}/admin/oauth/clients/${clientId}`, {
        body: params,
        headers: this.headers,
        xform: (client2) => {
          return { data: client2, error: null };
        }
      });
    } catch (error) {
      if (isAuthError(error)) {
        return { data: null, error };
      }
      throw error;
    }
  }
  /**
   * Deletes an OAuth client.
   * Only relevant when the OAuth 2.1 server is enabled in Supabase Auth.
   *
   * This function should only be called on a server. Never expose your `service_role` key in the browser.
   */
  async _deleteOAuthClient(clientId) {
    try {
      await _request(this.fetch, "DELETE", `${this.url}/admin/oauth/clients/${clientId}`, {
        headers: this.headers,
        noResolveJson: true
      });
      return { data: null, error: null };
    } catch (error) {
      if (isAuthError(error)) {
        return { data: null, error };
      }
      throw error;
    }
  }
  /**
   * Regenerates the secret for an OAuth client.
   * Only relevant when the OAuth 2.1 server is enabled in Supabase Auth.
   *
   * This function should only be called on a server. Never expose your `service_role` key in the browser.
   */
  async _regenerateOAuthClientSecret(clientId) {
    try {
      return await _request(this.fetch, "POST", `${this.url}/admin/oauth/clients/${clientId}/regenerate_secret`, {
        headers: this.headers,
        xform: (client2) => {
          return { data: client2, error: null };
        }
      });
    } catch (error) {
      if (isAuthError(error)) {
        return { data: null, error };
      }
      throw error;
    }
  }
  /**
   * Lists all custom providers with optional type filter.
   *
   * This function should only be called on a server. Never expose your `service_role` key in the browser.
   */
  async _listCustomProviders(params) {
    try {
      const query = {};
      if (params === null || params === void 0 ? void 0 : params.type) {
        query.type = params.type;
      }
      return await _request(this.fetch, "GET", `${this.url}/admin/custom-providers`, {
        headers: this.headers,
        query,
        xform: (data) => {
          var _a2;
          return { data: { providers: (_a2 = data === null || data === void 0 ? void 0 : data.providers) !== null && _a2 !== void 0 ? _a2 : [] }, error: null };
        }
      });
    } catch (error) {
      if (isAuthError(error)) {
        return { data: { providers: [] }, error };
      }
      throw error;
    }
  }
  /**
   * Creates a new custom OIDC/OAuth provider.
   *
   * For OIDC providers, the server fetches and validates the OpenID Connect discovery document
   * from the issuer's well-known endpoint (or the provided `discovery_url`) at creation time.
   * This may return a validation error (`error_code: "validation_failed"`) if the discovery
   * document is unreachable, not valid JSON, missing required fields, or if the issuer
   * in the document does not match the expected issuer.
   *
   * This function should only be called on a server. Never expose your `service_role` key in the browser.
   */
  async _createCustomProvider(params) {
    try {
      return await _request(this.fetch, "POST", `${this.url}/admin/custom-providers`, {
        body: params,
        headers: this.headers,
        xform: (provider) => {
          return { data: provider, error: null };
        }
      });
    } catch (error) {
      if (isAuthError(error)) {
        return { data: null, error };
      }
      throw error;
    }
  }
  /**
   * Gets details of a specific custom provider by identifier.
   *
   * This function should only be called on a server. Never expose your `service_role` key in the browser.
   */
  async _getCustomProvider(identifier) {
    try {
      return await _request(this.fetch, "GET", `${this.url}/admin/custom-providers/${identifier}`, {
        headers: this.headers,
        xform: (provider) => {
          return { data: provider, error: null };
        }
      });
    } catch (error) {
      if (isAuthError(error)) {
        return { data: null, error };
      }
      throw error;
    }
  }
  /**
   * Updates an existing custom provider.
   *
   * When `issuer` or `discovery_url` is changed on an OIDC provider, the server re-fetches and
   * validates the discovery document before persisting. This may return a validation error
   * (`error_code: "validation_failed"`) if the discovery document is unreachable, invalid, or
   * the issuer does not match.
   *
   * This function should only be called on a server. Never expose your `service_role` key in the browser.
   */
  async _updateCustomProvider(identifier, params) {
    try {
      return await _request(this.fetch, "PUT", `${this.url}/admin/custom-providers/${identifier}`, {
        body: params,
        headers: this.headers,
        xform: (provider) => {
          return { data: provider, error: null };
        }
      });
    } catch (error) {
      if (isAuthError(error)) {
        return { data: null, error };
      }
      throw error;
    }
  }
  /**
   * Deletes a custom provider.
   *
   * This function should only be called on a server. Never expose your `service_role` key in the browser.
   */
  async _deleteCustomProvider(identifier) {
    try {
      await _request(this.fetch, "DELETE", `${this.url}/admin/custom-providers/${identifier}`, {
        headers: this.headers,
        noResolveJson: true
      });
      return { data: null, error: null };
    } catch (error) {
      if (isAuthError(error)) {
        return { data: null, error };
      }
      throw error;
    }
  }
  /**
   * Lists all passkeys for a user.
   *
   * This function should only be called on a server. Never expose your secret key in the browser.
   */
  async _adminListPasskeys(params) {
    validateUUID(params.userId);
    try {
      return await _request(this.fetch, "GET", `${this.url}/admin/users/${params.userId}/passkeys`, { headers: this.headers, xform: (data) => ({ data, error: null }) });
    } catch (error) {
      if (isAuthError(error)) {
        return { data: null, error };
      }
      throw error;
    }
  }
  /**
   * Deletes a user's passkey.
   *
   * This function should only be called on a server. Never expose your secret key in the browser.
   */
  async _adminDeletePasskey(params) {
    validateUUID(params.userId);
    validateUUID(params.passkeyId);
    try {
      await _request(this.fetch, "DELETE", `${this.url}/admin/users/${params.userId}/passkeys/${params.passkeyId}`, { headers: this.headers, noResolveJson: true });
      return { data: null, error: null };
    } catch (error) {
      if (isAuthError(error)) {
        return { data: null, error };
      }
      throw error;
    }
  }
};

// node_modules/@supabase/auth-js/dist/module/lib/local-storage.js
function memoryLocalStorageAdapter(store = {}) {
  return {
    getItem: (key) => {
      return store[key] || null;
    },
    setItem: (key, value) => {
      store[key] = value;
    },
    removeItem: (key) => {
      delete store[key];
    }
  };
}

// node_modules/@supabase/auth-js/dist/module/lib/locks.js
var internals = {
  /**
   * @experimental
   */
  debug: !!(globalThis && supportsLocalStorage() && globalThis.localStorage && globalThis.localStorage.getItem("supabase.gotrue-js.locks.debug") === "true")
};
var LockAcquireTimeoutError = class extends Error {
  constructor(message) {
    super(message);
    this.isAcquireTimeout = true;
  }
};

// node_modules/@supabase/auth-js/dist/module/lib/polyfills.js
function polyfillGlobalThis() {
  if (typeof globalThis === "object")
    return;
  try {
    Object.defineProperty(Object.prototype, "__magic__", {
      get: function() {
        return this;
      },
      configurable: true
    });
    __magic__.globalThis = __magic__;
    delete Object.prototype.__magic__;
  } catch (e) {
    if (typeof self !== "undefined") {
      self.globalThis = self;
    }
  }
}

// node_modules/@supabase/auth-js/dist/module/lib/web3/ethereum.js
function getAddress(address) {
  if (!/^0x[a-fA-F0-9]{40}$/.test(address)) {
    throw new Error(`@supabase/auth-js: Address "${address}" is invalid.`);
  }
  return address.toLowerCase();
}
function fromHex(hex) {
  return parseInt(hex, 16);
}
function toHex(value) {
  const bytes = new TextEncoder().encode(value);
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return "0x" + hex;
}
function createSiweMessage(parameters) {
  var _a2;
  const { chainId, domain, expirationTime, issuedAt = /* @__PURE__ */ new Date(), nonce, notBefore, requestId, resources, scheme, uri, version: version5 } = parameters;
  {
    if (!Number.isInteger(chainId))
      throw new Error(`@supabase/auth-js: Invalid SIWE message field "chainId". Chain ID must be a EIP-155 chain ID. Provided value: ${chainId}`);
    if (!domain)
      throw new Error(`@supabase/auth-js: Invalid SIWE message field "domain". Domain must be provided.`);
    if (nonce && nonce.length < 8)
      throw new Error(`@supabase/auth-js: Invalid SIWE message field "nonce". Nonce must be at least 8 characters. Provided value: ${nonce}`);
    if (!uri)
      throw new Error(`@supabase/auth-js: Invalid SIWE message field "uri". URI must be provided.`);
    if (version5 !== "1")
      throw new Error(`@supabase/auth-js: Invalid SIWE message field "version". Version must be '1'. Provided value: ${version5}`);
    if ((_a2 = parameters.statement) === null || _a2 === void 0 ? void 0 : _a2.includes("\n"))
      throw new Error(`@supabase/auth-js: Invalid SIWE message field "statement". Statement must not include '\\n'. Provided value: ${parameters.statement}`);
  }
  const address = getAddress(parameters.address);
  const origin = scheme ? `${scheme}://${domain}` : domain;
  const statement = parameters.statement ? `${parameters.statement}
` : "";
  const prefix = `${origin} wants you to sign in with your Ethereum account:
${address}

${statement}`;
  let suffix = `URI: ${uri}
Version: ${version5}
Chain ID: ${chainId}${nonce ? `
Nonce: ${nonce}` : ""}
Issued At: ${issuedAt.toISOString()}`;
  if (expirationTime)
    suffix += `
Expiration Time: ${expirationTime.toISOString()}`;
  if (notBefore)
    suffix += `
Not Before: ${notBefore.toISOString()}`;
  if (requestId)
    suffix += `
Request ID: ${requestId}`;
  if (resources) {
    let content = "\nResources:";
    for (const resource of resources) {
      if (!resource || typeof resource !== "string")
        throw new Error(`@supabase/auth-js: Invalid SIWE message field "resources". Every resource must be a valid string. Provided value: ${resource}`);
      content += `
- ${resource}`;
    }
    suffix += content;
  }
  return `${prefix}
${suffix}`;
}

// node_modules/@supabase/auth-js/dist/module/lib/webauthn.errors.js
var WebAuthnError = class extends Error {
  constructor({ message, code, cause, name }) {
    var _a2;
    super(message, { cause });
    this.__isWebAuthnError = true;
    this.name = (_a2 = name !== null && name !== void 0 ? name : cause instanceof Error ? cause.name : void 0) !== null && _a2 !== void 0 ? _a2 : "Unknown Error";
    this.code = code;
  }
  toJSON() {
    return {
      name: this.name,
      message: this.message,
      code: this.code
    };
  }
};
var WebAuthnUnknownError = class extends WebAuthnError {
  constructor(message, originalError) {
    super({
      code: "ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY",
      cause: originalError,
      message
    });
    this.name = "WebAuthnUnknownError";
    this.originalError = originalError;
  }
};
function identifyRegistrationError({ error, options: options2 }) {
  var _a2, _b2, _c;
  const { publicKey } = options2;
  if (!publicKey) {
    throw Error("options was missing required publicKey property");
  }
  if (error.name === "AbortError") {
    if (options2.signal instanceof AbortSignal) {
      return new WebAuthnError({
        message: "Registration ceremony was sent an abort signal",
        code: "ERROR_CEREMONY_ABORTED",
        cause: error
      });
    }
  } else if (error.name === "ConstraintError") {
    if (((_a2 = publicKey.authenticatorSelection) === null || _a2 === void 0 ? void 0 : _a2.requireResidentKey) === true) {
      return new WebAuthnError({
        message: "Discoverable credentials were required but no available authenticator supported it",
        code: "ERROR_AUTHENTICATOR_MISSING_DISCOVERABLE_CREDENTIAL_SUPPORT",
        cause: error
      });
    } else if (
      // @ts-ignore: `mediation` doesn't yet exist on CredentialCreationOptions but it's possible as of Sept 2024
      options2.mediation === "conditional" && ((_b2 = publicKey.authenticatorSelection) === null || _b2 === void 0 ? void 0 : _b2.userVerification) === "required"
    ) {
      return new WebAuthnError({
        message: "User verification was required during automatic registration but it could not be performed",
        code: "ERROR_AUTO_REGISTER_USER_VERIFICATION_FAILURE",
        cause: error
      });
    } else if (((_c = publicKey.authenticatorSelection) === null || _c === void 0 ? void 0 : _c.userVerification) === "required") {
      return new WebAuthnError({
        message: "User verification was required but no available authenticator supported it",
        code: "ERROR_AUTHENTICATOR_MISSING_USER_VERIFICATION_SUPPORT",
        cause: error
      });
    }
  } else if (error.name === "InvalidStateError") {
    return new WebAuthnError({
      message: "The authenticator was previously registered",
      code: "ERROR_AUTHENTICATOR_PREVIOUSLY_REGISTERED",
      cause: error
    });
  } else if (error.name === "NotAllowedError") {
    return new WebAuthnError({
      message: error.message,
      code: "ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY",
      cause: error
    });
  } else if (error.name === "NotSupportedError") {
    const validPubKeyCredParams = publicKey.pubKeyCredParams.filter((param) => param.type === "public-key");
    if (validPubKeyCredParams.length === 0) {
      return new WebAuthnError({
        message: 'No entry in pubKeyCredParams was of type "public-key"',
        code: "ERROR_MALFORMED_PUBKEYCREDPARAMS",
        cause: error
      });
    }
    return new WebAuthnError({
      message: "No available authenticator supported any of the specified pubKeyCredParams algorithms",
      code: "ERROR_AUTHENTICATOR_NO_SUPPORTED_PUBKEYCREDPARAMS_ALG",
      cause: error
    });
  } else if (error.name === "SecurityError") {
    const effectiveDomain = window.location.hostname;
    if (!isValidDomain(effectiveDomain)) {
      return new WebAuthnError({
        message: `${window.location.hostname} is an invalid domain`,
        code: "ERROR_INVALID_DOMAIN",
        cause: error
      });
    } else if (publicKey.rp.id !== effectiveDomain) {
      return new WebAuthnError({
        message: `The RP ID "${publicKey.rp.id}" is invalid for this domain`,
        code: "ERROR_INVALID_RP_ID",
        cause: error
      });
    }
  } else if (error.name === "TypeError") {
    if (publicKey.user.id.byteLength < 1 || publicKey.user.id.byteLength > 64) {
      return new WebAuthnError({
        message: "User ID was not between 1 and 64 characters",
        code: "ERROR_INVALID_USER_ID_LENGTH",
        cause: error
      });
    }
  } else if (error.name === "UnknownError") {
    return new WebAuthnError({
      message: "The authenticator was unable to process the specified options, or could not create a new credential",
      code: "ERROR_AUTHENTICATOR_GENERAL_ERROR",
      cause: error
    });
  }
  return new WebAuthnError({
    message: "a Non-Webauthn related error has occurred",
    code: "ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY",
    cause: error
  });
}
function identifyAuthenticationError({ error, options: options2 }) {
  const { publicKey } = options2;
  if (!publicKey) {
    throw Error("options was missing required publicKey property");
  }
  if (error.name === "AbortError") {
    if (options2.signal instanceof AbortSignal) {
      return new WebAuthnError({
        message: "Authentication ceremony was sent an abort signal",
        code: "ERROR_CEREMONY_ABORTED",
        cause: error
      });
    }
  } else if (error.name === "NotAllowedError") {
    return new WebAuthnError({
      message: error.message,
      code: "ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY",
      cause: error
    });
  } else if (error.name === "SecurityError") {
    const effectiveDomain = window.location.hostname;
    if (!isValidDomain(effectiveDomain)) {
      return new WebAuthnError({
        message: `${window.location.hostname} is an invalid domain`,
        code: "ERROR_INVALID_DOMAIN",
        cause: error
      });
    } else if (publicKey.rpId !== effectiveDomain) {
      return new WebAuthnError({
        message: `The RP ID "${publicKey.rpId}" is invalid for this domain`,
        code: "ERROR_INVALID_RP_ID",
        cause: error
      });
    }
  } else if (error.name === "UnknownError") {
    return new WebAuthnError({
      message: "The authenticator was unable to process the specified options, or could not create a new assertion signature",
      code: "ERROR_AUTHENTICATOR_GENERAL_ERROR",
      cause: error
    });
  }
  return new WebAuthnError({
    message: "a Non-Webauthn related error has occurred",
    code: "ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY",
    cause: error
  });
}

// node_modules/@supabase/auth-js/dist/module/lib/webauthn.js
var WebAuthnAbortService = class {
  /**
   * Create an abort signal for a new WebAuthn operation.
   * Automatically cancels any existing operation.
   *
   * @returns {AbortSignal} Signal to pass to navigator.credentials.create() or .get()
   * @see {@link https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal MDN - AbortSignal}
   */
  createNewAbortSignal() {
    if (this.controller) {
      const abortError = new Error("Cancelling existing WebAuthn API call for new one");
      abortError.name = "AbortError";
      this.controller.abort(abortError);
    }
    const newController = new AbortController();
    this.controller = newController;
    return newController.signal;
  }
  /**
   * Manually cancel the current WebAuthn operation.
   * Useful for cleaning up when user cancels or navigates away.
   *
   * @see {@link https://developer.mozilla.org/en-US/docs/Web/API/AbortController/abort MDN - AbortController.abort}
   */
  cancelCeremony() {
    if (this.controller) {
      const abortError = new Error("Manually cancelling existing WebAuthn API call");
      abortError.name = "AbortError";
      this.controller.abort(abortError);
      this.controller = void 0;
    }
  }
};
var webAuthnAbortService = new WebAuthnAbortService();
function deserializeCredentialCreationOptions(options2) {
  if (!options2) {
    throw new Error("Credential creation options are required");
  }
  if (typeof PublicKeyCredential !== "undefined" && "parseCreationOptionsFromJSON" in PublicKeyCredential && typeof PublicKeyCredential.parseCreationOptionsFromJSON === "function") {
    return PublicKeyCredential.parseCreationOptionsFromJSON(
      /** we assert the options here as typescript still doesn't know about future webauthn types */
      options2
    );
  }
  const { challenge: challengeStr, user: userOpts, excludeCredentials } = options2, restOptions = __rest(
    options2,
    ["challenge", "user", "excludeCredentials"]
  );
  const challenge = base64UrlToUint8Array(challengeStr).buffer;
  const user = Object.assign(Object.assign({}, userOpts), { id: base64UrlToUint8Array(userOpts.id).buffer });
  const result = Object.assign(Object.assign({}, restOptions), {
    challenge,
    user
  });
  if (excludeCredentials && excludeCredentials.length > 0) {
    result.excludeCredentials = new Array(excludeCredentials.length);
    for (let i2 = 0; i2 < excludeCredentials.length; i2++) {
      const cred = excludeCredentials[i2];
      result.excludeCredentials[i2] = Object.assign(Object.assign({}, cred), {
        id: base64UrlToUint8Array(cred.id).buffer,
        type: cred.type || "public-key",
        // Cast transports to handle future transport types like "cable"
        transports: cred.transports
      });
    }
  }
  return result;
}
function deserializeCredentialRequestOptions(options2) {
  if (!options2) {
    throw new Error("Credential request options are required");
  }
  if (typeof PublicKeyCredential !== "undefined" && "parseRequestOptionsFromJSON" in PublicKeyCredential && typeof PublicKeyCredential.parseRequestOptionsFromJSON === "function") {
    return PublicKeyCredential.parseRequestOptionsFromJSON(options2);
  }
  const { challenge: challengeStr, allowCredentials } = options2, restOptions = __rest(
    options2,
    ["challenge", "allowCredentials"]
  );
  const challenge = base64UrlToUint8Array(challengeStr).buffer;
  const result = Object.assign(Object.assign({}, restOptions), { challenge });
  if (allowCredentials && allowCredentials.length > 0) {
    result.allowCredentials = new Array(allowCredentials.length);
    for (let i2 = 0; i2 < allowCredentials.length; i2++) {
      const cred = allowCredentials[i2];
      result.allowCredentials[i2] = Object.assign(Object.assign({}, cred), {
        id: base64UrlToUint8Array(cred.id).buffer,
        type: cred.type || "public-key",
        // Cast transports to handle future transport types like "cable"
        transports: cred.transports
      });
    }
  }
  return result;
}
function serializeCredentialCreationResponse(credential) {
  var _a2;
  if ("toJSON" in credential && typeof credential.toJSON === "function") {
    return credential.toJSON();
  }
  const credentialWithAttachment = credential;
  return {
    id: credential.id,
    rawId: credential.id,
    response: {
      attestationObject: bytesToBase64URL(new Uint8Array(credential.response.attestationObject)),
      clientDataJSON: bytesToBase64URL(new Uint8Array(credential.response.clientDataJSON))
    },
    type: "public-key",
    clientExtensionResults: credential.getClientExtensionResults(),
    // Convert null to undefined and cast to AuthenticatorAttachment type
    authenticatorAttachment: (_a2 = credentialWithAttachment.authenticatorAttachment) !== null && _a2 !== void 0 ? _a2 : void 0
  };
}
function serializeCredentialRequestResponse(credential) {
  var _a2;
  if ("toJSON" in credential && typeof credential.toJSON === "function") {
    return credential.toJSON();
  }
  const credentialWithAttachment = credential;
  const clientExtensionResults = credential.getClientExtensionResults();
  const assertionResponse = credential.response;
  return {
    id: credential.id,
    rawId: credential.id,
    // W3C spec expects rawId to match id for JSON format
    response: {
      authenticatorData: bytesToBase64URL(new Uint8Array(assertionResponse.authenticatorData)),
      clientDataJSON: bytesToBase64URL(new Uint8Array(assertionResponse.clientDataJSON)),
      signature: bytesToBase64URL(new Uint8Array(assertionResponse.signature)),
      userHandle: assertionResponse.userHandle ? bytesToBase64URL(new Uint8Array(assertionResponse.userHandle)) : void 0
    },
    type: "public-key",
    clientExtensionResults,
    // Convert null to undefined and cast to AuthenticatorAttachment type
    authenticatorAttachment: (_a2 = credentialWithAttachment.authenticatorAttachment) !== null && _a2 !== void 0 ? _a2 : void 0
  };
}
function isValidDomain(hostname) {
  return (
    // Consider localhost valid as well since it's okay wrt Secure Contexts
    hostname === "localhost" || /^([a-z0-9]+(-[a-z0-9]+)*\.)+[a-z]{2,}$/i.test(hostname)
  );
}
function browserSupportsWebAuthn() {
  var _a2, _b2;
  return !!(isBrowser() && "PublicKeyCredential" in window && window.PublicKeyCredential && "credentials" in navigator && typeof ((_a2 = navigator === null || navigator === void 0 ? void 0 : navigator.credentials) === null || _a2 === void 0 ? void 0 : _a2.create) === "function" && typeof ((_b2 = navigator === null || navigator === void 0 ? void 0 : navigator.credentials) === null || _b2 === void 0 ? void 0 : _b2.get) === "function");
}
async function createCredential(options2) {
  try {
    const response = await navigator.credentials.create(
      /** we assert the type here until typescript types are updated */
      options2
    );
    if (!response) {
      return {
        data: null,
        error: new WebAuthnUnknownError("Empty credential response", response)
      };
    }
    if (!(response instanceof PublicKeyCredential)) {
      return {
        data: null,
        error: new WebAuthnUnknownError("Browser returned unexpected credential type", response)
      };
    }
    return { data: response, error: null };
  } catch (err2) {
    return {
      data: null,
      error: identifyRegistrationError({
        error: err2,
        options: options2
      })
    };
  }
}
async function getCredential(options2) {
  try {
    const response = await navigator.credentials.get(
      /** we assert the type here until typescript types are updated */
      options2
    );
    if (!response) {
      return {
        data: null,
        error: new WebAuthnUnknownError("Empty credential response", response)
      };
    }
    if (!(response instanceof PublicKeyCredential)) {
      return {
        data: null,
        error: new WebAuthnUnknownError("Browser returned unexpected credential type", response)
      };
    }
    return { data: response, error: null };
  } catch (err2) {
    return {
      data: null,
      error: identifyAuthenticationError({
        error: err2,
        options: options2
      })
    };
  }
}
var DEFAULT_CREATION_OPTIONS = {
  hints: ["security-key"],
  authenticatorSelection: {
    authenticatorAttachment: "cross-platform",
    requireResidentKey: false,
    /** set to preferred because older yubikeys don't have PIN/Biometric */
    userVerification: "preferred",
    residentKey: "discouraged"
  },
  attestation: "direct"
};
var DEFAULT_REQUEST_OPTIONS = {
  /** set to preferred because older yubikeys don't have PIN/Biometric */
  userVerification: "preferred",
  hints: ["security-key"],
  attestation: "direct"
};
function deepMerge(...sources) {
  const isObject = (val) => val !== null && typeof val === "object" && !Array.isArray(val);
  const isArrayBufferLike = (val) => val instanceof ArrayBuffer || ArrayBuffer.isView(val);
  const result = {};
  for (const source of sources) {
    if (!source)
      continue;
    for (const key in source) {
      const value = source[key];
      if (value === void 0)
        continue;
      if (Array.isArray(value)) {
        result[key] = value;
      } else if (isArrayBufferLike(value)) {
        result[key] = value;
      } else if (isObject(value)) {
        const existing = result[key];
        if (isObject(existing)) {
          result[key] = deepMerge(existing, value);
        } else {
          result[key] = deepMerge(value);
        }
      } else {
        result[key] = value;
      }
    }
  }
  return result;
}
function mergeCredentialCreationOptions(baseOptions, overrides) {
  return deepMerge(DEFAULT_CREATION_OPTIONS, baseOptions, overrides || {});
}
function mergeCredentialRequestOptions(baseOptions, overrides) {
  return deepMerge(DEFAULT_REQUEST_OPTIONS, baseOptions, overrides || {});
}
var WebAuthnApi = class {
  constructor(client2) {
    this.client = client2;
    this.enroll = this._enroll.bind(this);
    this.challenge = this._challenge.bind(this);
    this.verify = this._verify.bind(this);
    this.authenticate = this._authenticate.bind(this);
    this.register = this._register.bind(this);
  }
  /**
   * Enroll a new WebAuthn factor.
   * Creates an unverified WebAuthn factor that must be verified with a credential.
   *
   * @experimental This method is experimental and may change in future releases
   * @param {Omit<MFAEnrollWebauthnParams, 'factorType'>} params - Enrollment parameters (friendlyName required)
   * @returns {Promise<AuthMFAEnrollWebauthnResponse>} Enrolled factor details or error
   * @see {@link https://w3c.github.io/webauthn/#sctn-registering-a-new-credential W3C WebAuthn Spec - Registering a New Credential}
   */
  async _enroll(params) {
    return this.client.mfa.enroll(Object.assign(Object.assign({}, params), { factorType: "webauthn" }));
  }
  /**
   * Challenge for WebAuthn credential creation or authentication.
   * Combines server challenge with browser credential operations.
   * Handles both registration (create) and authentication (request) flows.
   *
   * @experimental This method is experimental and may change in future releases
   * @param {MFAChallengeWebauthnParams & { friendlyName?: string; signal?: AbortSignal }} params - Challenge parameters including factorId
   * @param {Object} overrides - Allows you to override the parameters passed to navigator.credentials
   * @param {PublicKeyCredentialCreationOptionsFuture} overrides.create - Override options for credential creation
   * @param {PublicKeyCredentialRequestOptionsFuture} overrides.request - Override options for credential request
   * @returns {Promise<RequestResult>} Challenge response with credential or error
   * @see {@link https://w3c.github.io/webauthn/#sctn-credential-creation W3C WebAuthn Spec - Credential Creation}
   * @see {@link https://w3c.github.io/webauthn/#sctn-verifying-assertion W3C WebAuthn Spec - Verifying Assertion}
   */
  async _challenge({ factorId, webauthn, friendlyName, signal }, overrides) {
    var _a2;
    try {
      const { data: challengeResponse, error: challengeError } = await this.client.mfa.challenge({
        factorId,
        webauthn
      });
      if (!challengeResponse) {
        return { data: null, error: challengeError };
      }
      const abortSignal = signal !== null && signal !== void 0 ? signal : webAuthnAbortService.createNewAbortSignal();
      if (challengeResponse.webauthn.type === "create") {
        const { user } = challengeResponse.webauthn.credential_options.publicKey;
        if (!user.name) {
          const nameToUse = friendlyName;
          if (!nameToUse) {
            const currentUser = await this.client.getUser();
            const userData = currentUser.data.user;
            const fallbackName = ((_a2 = userData === null || userData === void 0 ? void 0 : userData.user_metadata) === null || _a2 === void 0 ? void 0 : _a2.name) || (userData === null || userData === void 0 ? void 0 : userData.email) || (userData === null || userData === void 0 ? void 0 : userData.id) || "User";
            user.name = `${user.id}:${fallbackName}`;
          } else {
            user.name = `${user.id}:${nameToUse}`;
          }
        }
        if (!user.displayName) {
          user.displayName = user.name;
        }
      }
      switch (challengeResponse.webauthn.type) {
        case "create": {
          const options2 = mergeCredentialCreationOptions(challengeResponse.webauthn.credential_options.publicKey, overrides === null || overrides === void 0 ? void 0 : overrides.create);
          const { data, error } = await createCredential({
            publicKey: options2,
            signal: abortSignal
          });
          if (data) {
            return {
              data: {
                factorId,
                challengeId: challengeResponse.id,
                webauthn: {
                  type: challengeResponse.webauthn.type,
                  credential_response: data
                }
              },
              error: null
            };
          }
          return { data: null, error };
        }
        case "request": {
          const options2 = mergeCredentialRequestOptions(challengeResponse.webauthn.credential_options.publicKey, overrides === null || overrides === void 0 ? void 0 : overrides.request);
          const { data, error } = await getCredential(Object.assign(Object.assign({}, challengeResponse.webauthn.credential_options), { publicKey: options2, signal: abortSignal }));
          if (data) {
            return {
              data: {
                factorId,
                challengeId: challengeResponse.id,
                webauthn: {
                  type: challengeResponse.webauthn.type,
                  credential_response: data
                }
              },
              error: null
            };
          }
          return { data: null, error };
        }
      }
    } catch (error) {
      if (isAuthError(error)) {
        return { data: null, error };
      }
      return {
        data: null,
        error: new AuthUnknownError("Unexpected error in challenge", error)
      };
    }
  }
  /**
   * Verify a WebAuthn credential with the server.
   * Completes the WebAuthn ceremony by sending the credential to the server for verification.
   *
   * @experimental This method is experimental and may change in future releases
   * @param {Object} params - Verification parameters
   * @param {string} params.challengeId - ID of the challenge being verified
   * @param {string} params.factorId - ID of the WebAuthn factor
   * @param {MFAVerifyWebauthnParams<T>['webauthn']} params.webauthn - WebAuthn credential response
   * @returns {Promise<AuthMFAVerifyResponse>} Verification result with session or error
   * @see {@link https://w3c.github.io/webauthn/#sctn-verifying-assertion W3C WebAuthn Spec - Verifying an Authentication Assertion}
   * */
  async _verify({ challengeId, factorId, webauthn }) {
    return this.client.mfa.verify({
      factorId,
      challengeId,
      webauthn
    });
  }
  /**
   * Complete WebAuthn authentication flow.
   * Performs challenge and verification in a single operation for existing credentials.
   *
   * @experimental This method is experimental and may change in future releases
   * @param {Object} params - Authentication parameters
   * @param {string} params.factorId - ID of the WebAuthn factor to authenticate with
   * @param {Object} params.webauthn - WebAuthn configuration
   * @param {string} params.webauthn.rpId - Relying Party ID (defaults to current hostname)
   * @param {string[]} params.webauthn.rpOrigins - Allowed origins (defaults to current origin)
   * @param {AbortSignal} params.webauthn.signal - Optional abort signal
   * @param {PublicKeyCredentialRequestOptionsFuture} overrides - Override options for navigator.credentials.get
   * @returns {Promise<RequestResult<AuthMFAVerifyResponseData, WebAuthnError | AuthError>>} Authentication result
   * @see {@link https://w3c.github.io/webauthn/#sctn-authentication W3C WebAuthn Spec - Authentication Ceremony}
   * @see {@link https://developer.mozilla.org/en-US/docs/Web/API/PublicKeyCredentialRequestOptions MDN - PublicKeyCredentialRequestOptions}
   */
  async _authenticate({ factorId, webauthn: { rpId = typeof window !== "undefined" ? window.location.hostname : void 0, rpOrigins = typeof window !== "undefined" ? [window.location.origin] : void 0, signal } = {} }, overrides) {
    if (!rpId) {
      return {
        data: null,
        error: new AuthError("rpId is required for WebAuthn authentication")
      };
    }
    try {
      if (!browserSupportsWebAuthn()) {
        return {
          data: null,
          error: new AuthUnknownError("Browser does not support WebAuthn", null)
        };
      }
      const { data: challengeResponse, error: challengeError } = await this.challenge({
        factorId,
        webauthn: { rpId, rpOrigins },
        signal
      }, { request: overrides });
      if (!challengeResponse) {
        return { data: null, error: challengeError };
      }
      const { webauthn } = challengeResponse;
      return this._verify({
        factorId,
        challengeId: challengeResponse.challengeId,
        webauthn: {
          type: webauthn.type,
          rpId,
          rpOrigins,
          credential_response: webauthn.credential_response
        }
      });
    } catch (error) {
      if (isAuthError(error)) {
        return { data: null, error };
      }
      return {
        data: null,
        error: new AuthUnknownError("Unexpected error in authenticate", error)
      };
    }
  }
  /**
   * Complete WebAuthn registration flow.
   * Performs enrollment, challenge, and verification in a single operation for new credentials.
   *
   * @experimental This method is experimental and may change in future releases
   * @param {Object} params - Registration parameters
   * @param {string} params.friendlyName - User-friendly name for the credential
   * @param {string} params.rpId - Relying Party ID (defaults to current hostname)
   * @param {string[]} params.rpOrigins - Allowed origins (defaults to current origin)
   * @param {AbortSignal} params.signal - Optional abort signal
   * @param {PublicKeyCredentialCreationOptionsFuture} overrides - Override options for navigator.credentials.create
   * @returns {Promise<RequestResult<AuthMFAVerifyResponseData, WebAuthnError | AuthError>>} Registration result
   * @see {@link https://w3c.github.io/webauthn/#sctn-registering-a-new-credential W3C WebAuthn Spec - Registration Ceremony}
   * @see {@link https://developer.mozilla.org/en-US/docs/Web/API/PublicKeyCredentialCreationOptions MDN - PublicKeyCredentialCreationOptions}
   */
  async _register({ friendlyName, webauthn: { rpId = typeof window !== "undefined" ? window.location.hostname : void 0, rpOrigins = typeof window !== "undefined" ? [window.location.origin] : void 0, signal } = {} }, overrides) {
    if (!rpId) {
      return {
        data: null,
        error: new AuthError("rpId is required for WebAuthn registration")
      };
    }
    try {
      if (!browserSupportsWebAuthn()) {
        return {
          data: null,
          error: new AuthUnknownError("Browser does not support WebAuthn", null)
        };
      }
      const { data: factor, error: enrollError } = await this._enroll({
        friendlyName
      });
      if (!factor) {
        await this.client.mfa.listFactors().then((factors) => {
          var _a2;
          return (_a2 = factors.data) === null || _a2 === void 0 ? void 0 : _a2.all.find((v) => v.factor_type === "webauthn" && v.friendly_name === friendlyName && v.status === "unverified");
        }).then((factor2) => factor2 ? this.client.mfa.unenroll({ factorId: factor2 === null || factor2 === void 0 ? void 0 : factor2.id }) : void 0);
        return { data: null, error: enrollError };
      }
      const { data: challengeResponse, error: challengeError } = await this._challenge({
        factorId: factor.id,
        friendlyName: factor.friendly_name,
        webauthn: { rpId, rpOrigins },
        signal
      }, {
        create: overrides
      });
      if (!challengeResponse) {
        return { data: null, error: challengeError };
      }
      return this._verify({
        factorId: factor.id,
        challengeId: challengeResponse.challengeId,
        webauthn: {
          rpId,
          rpOrigins,
          type: challengeResponse.webauthn.type,
          credential_response: challengeResponse.webauthn.credential_response
        }
      });
    } catch (error) {
      if (isAuthError(error)) {
        return { data: null, error };
      }
      return {
        data: null,
        error: new AuthUnknownError("Unexpected error in register", error)
      };
    }
  }
};

// node_modules/@supabase/auth-js/dist/module/GoTrueClient.js
polyfillGlobalThis();
var DEFAULT_OPTIONS = {
  url: GOTRUE_URL,
  storageKey: STORAGE_KEY,
  autoRefreshToken: true,
  persistSession: true,
  detectSessionInUrl: true,
  headers: DEFAULT_HEADERS2,
  flowType: "implicit",
  debug: false,
  hasCustomAuthorizationHeader: false,
  throwOnError: false,
  lockAcquireTimeout: 5e3,
  // 5 seconds. Only used when a custom `lock` is supplied. TODO(v3): remove.
  skipAutoInitialize: false,
  experimental: {}
};
var GLOBAL_JWKS = {};
var deprecatedLockWarned = false;
var GoTrueClient = class _GoTrueClient {
  /**
   * The JWKS used for verifying asymmetric JWTs
   */
  get jwks() {
    var _a2, _b2;
    return (_b2 = (_a2 = GLOBAL_JWKS[this.storageKey]) === null || _a2 === void 0 ? void 0 : _a2.jwks) !== null && _b2 !== void 0 ? _b2 : { keys: [] };
  }
  set jwks(value) {
    GLOBAL_JWKS[this.storageKey] = Object.assign(Object.assign({}, GLOBAL_JWKS[this.storageKey]), { jwks: value });
  }
  get jwks_cached_at() {
    var _a2, _b2;
    return (_b2 = (_a2 = GLOBAL_JWKS[this.storageKey]) === null || _a2 === void 0 ? void 0 : _a2.cachedAt) !== null && _b2 !== void 0 ? _b2 : Number.MIN_SAFE_INTEGER;
  }
  set jwks_cached_at(value) {
    GLOBAL_JWKS[this.storageKey] = Object.assign(Object.assign({}, GLOBAL_JWKS[this.storageKey]), { cachedAt: value });
  }
  /**
   * Create a new client for use in the browser.
   *
   * @example Using supabase-js (recommended)
   * ```ts
   * import { createClient } from '@supabase/supabase-js'
   *
   * const supabase = createClient('https://xyzcompany.supabase.co', 'your-publishable-key')
   * const { data, error } = await supabase.auth.getUser()
   * ```
   *
   * @example Standalone import for bundle-sensitive environments
   * ```ts
   * import { GoTrueClient } from '@supabase/auth-js'
   *
   * const auth = new GoTrueClient({
   *   url: 'https://xyzcompany.supabase.co/auth/v1',
   *   headers: { apikey: 'your-publishable-key' },
   *   storageKey: 'supabase-auth',
   * })
   * ```
   */
  constructor(options2) {
    var _a2, _b2, _c;
    this.userStorage = null;
    this.memoryStorage = null;
    this.stateChangeEmitters = /* @__PURE__ */ new Map();
    this.autoRefreshTicker = null;
    this.autoRefreshTickTimeout = null;
    this.visibilityChangedCallback = null;
    this.refreshingDeferred = null;
    this.lastRefreshFailure = null;
    this._sessionRemovalEpoch = 0;
    this.initializePromise = null;
    this._pendingInitNotifications = null;
    this.detectSessionInUrl = true;
    this.hasCustomAuthorizationHeader = false;
    this.suppressGetSessionWarning = false;
    this.lock = null;
    this.lockAcquired = false;
    this.pendingInLock = [];
    this.broadcastChannel = null;
    this.logger = console.log;
    const settings = Object.assign(Object.assign({}, DEFAULT_OPTIONS), options2);
    this.storageKey = settings.storageKey;
    this.instanceID = (_a2 = _GoTrueClient.nextInstanceID[this.storageKey]) !== null && _a2 !== void 0 ? _a2 : 0;
    _GoTrueClient.nextInstanceID[this.storageKey] = this.instanceID + 1;
    this.logDebugMessages = !!settings.debug;
    if (typeof settings.debug === "function") {
      this.logger = settings.debug;
    }
    if (this.instanceID > 0 && isBrowser()) {
      const message = `${this._logPrefix()} Multiple GoTrueClient instances detected in the same browser context. It is not an error, but this should be avoided as it may produce undefined behavior when used concurrently under the same storage key.`;
      console.warn(message);
      if (this.logDebugMessages) {
        console.trace(message);
      }
    }
    this.persistSession = settings.persistSession;
    this.autoRefreshToken = settings.autoRefreshToken;
    this.experimental = (_b2 = settings.experimental) !== null && _b2 !== void 0 ? _b2 : {};
    this.admin = new GoTrueAdminApi({
      url: settings.url,
      headers: settings.headers,
      fetch: settings.fetch,
      experimental: this.experimental
    });
    this.url = settings.url;
    this.headers = settings.headers;
    this.fetch = resolveFetch3(settings.fetch);
    this.detectSessionInUrl = settings.detectSessionInUrl;
    this.flowType = settings.flowType;
    this.hasCustomAuthorizationHeader = settings.hasCustomAuthorizationHeader;
    this.throwOnError = settings.throwOnError;
    this.lockAcquireTimeout = settings.lockAcquireTimeout;
    if (settings.lock != null) {
      this.lock = settings.lock;
      if (!deprecatedLockWarned) {
        deprecatedLockWarned = true;
        console.warn(`${this._logPrefix()} The "lock" option is deprecated and will be removed in v3. The client now coordinates session refreshes without a lock, so most apps can drop the option. See https://github.com/supabase/supabase-js/blob/master/packages/core/auth-js/migrations/lockless-coordination.md`);
      }
    }
    if (!this.jwks) {
      this.jwks = { keys: [] };
      this.jwks_cached_at = Number.MIN_SAFE_INTEGER;
    }
    this.mfa = {
      verify: this._verify.bind(this),
      enroll: this._enroll.bind(this),
      unenroll: this._unenroll.bind(this),
      challenge: this._challenge.bind(this),
      listFactors: this._listFactors.bind(this),
      challengeAndVerify: this._challengeAndVerify.bind(this),
      getAuthenticatorAssuranceLevel: this._getAuthenticatorAssuranceLevel.bind(this),
      webauthn: new WebAuthnApi(this),
      recoveryCodes: {
        getStatus: this._getRecoveryCodesStatus.bind(this),
        generate: this._generateRecoveryCodes.bind(this),
        verify: this._verifyRecoveryCode.bind(this),
        regenerate: this._regenerateRecoveryCodes.bind(this),
        unenroll: this._unenrollRecoveryCodes.bind(this)
      }
    };
    this.oauth = {
      getAuthorizationDetails: this._getAuthorizationDetails.bind(this),
      approveAuthorization: this._approveAuthorization.bind(this),
      denyAuthorization: this._denyAuthorization.bind(this),
      listGrants: this._listOAuthGrants.bind(this),
      revokeGrant: this._revokeOAuthGrant.bind(this)
    };
    this.passkey = {
      startRegistration: this._startPasskeyRegistration.bind(this),
      verifyRegistration: this._verifyPasskeyRegistration.bind(this),
      startAuthentication: this._startPasskeyAuthentication.bind(this),
      verifyAuthentication: this._verifyPasskeyAuthentication.bind(this),
      list: this._listPasskeys.bind(this),
      update: this._updatePasskey.bind(this),
      delete: this._deletePasskey.bind(this)
    };
    if (this.persistSession) {
      if (settings.storage) {
        this.storage = settings.storage;
      } else {
        if (supportsLocalStorage()) {
          this.storage = globalThis.localStorage;
        } else {
          this.memoryStorage = {};
          this.storage = memoryLocalStorageAdapter(this.memoryStorage);
        }
      }
      if (settings.userStorage) {
        this.userStorage = settings.userStorage;
      }
    } else {
      this.memoryStorage = {};
      this.storage = memoryLocalStorageAdapter(this.memoryStorage);
    }
    if (isBrowser() && globalThis.BroadcastChannel && this.persistSession && this.storageKey) {
      try {
        this.broadcastChannel = new globalThis.BroadcastChannel(this.storageKey);
      } catch (e) {
        console.error("Failed to create a new BroadcastChannel, multi-tab state changes will not be available", e);
      }
      (_c = this.broadcastChannel) === null || _c === void 0 ? void 0 : _c.addEventListener("message", async (event) => {
        this._debug("received broadcast notification from other tab or client", event);
        if (event.data.event === "TOKEN_REFRESHED" || event.data.event === "SIGNED_IN") {
          this.lastRefreshFailure = null;
        }
        try {
          await this._notifyAllSubscribers(event.data.event, event.data.session, false);
        } catch (error) {
          this._debug("#broadcastChannel", "error", error);
        }
      });
    }
    if (!settings.skipAutoInitialize) {
      this.initialize().catch((error) => {
        this._debug("#initialize()", "error", error);
      });
    }
  }
  /**
   * Returns whether error throwing mode is enabled for this client.
   */
  isThrowOnErrorEnabled() {
    return this.throwOnError;
  }
  /**
   * Centralizes return handling with optional error throwing. When `throwOnError` is enabled
   * and the provided result contains a non-nullish error, the error is thrown instead of
   * being returned. This ensures consistent behavior across all public API methods.
   */
  _returnResult(result) {
    if (this.throwOnError && result && result.error) {
      throw result.error;
    }
    return result;
  }
  _logPrefix() {
    return `GoTrueClient@${this.storageKey}:${this.instanceID} (${version3}) ${(/* @__PURE__ */ new Date()).toISOString()}`;
  }
  _debug(...args) {
    if (this.logDebugMessages) {
      this.logger(this._logPrefix(), ...args);
    }
    return this;
  }
  /**
   * Initialize the auth client by loading the session from storage or
   * detecting it from the URL after an OAuth, magic-link, or password-recovery
   * redirect.
   *
   * **Most callers do not need to invoke this directly.** The client calls it
   * automatically during construction, and to react to sign-in events (including
   * post-redirect events) you should subscribe to `onAuthStateChange` rather
   * than awaiting `initialize()`.
   *
   * You only need to call it manually when you have opted out of the automatic
   * call by passing `skipAutoInitialize: true` — for example, in an SSR context
   * where you need to control initialization timing. In that case, awaiting
   * `initialize()` returns the resolved session result (or any error encountered
   * while detecting it from the URL).
   *
   * @category Auth
   */
  async initialize() {
    var _a2;
    if (this.initializePromise) {
      return await this.initializePromise;
    }
    this._pendingInitNotifications = [];
    this.initializePromise = (async () => {
      if (this.lock != null) {
        return await this._acquireLock(this.lockAcquireTimeout, async () => {
          return await this._initialize();
        });
      }
      return await this._initialize();
    })();
    const result = await this.initializePromise;
    const queue = (_a2 = this._pendingInitNotifications) !== null && _a2 !== void 0 ? _a2 : [];
    this._pendingInitNotifications = null;
    for (const n of queue) {
      await this._notifyAllSubscribers(n.event, n.session, n.broadcast);
    }
    return result;
  }
  /**
   * IMPORTANT:
   * 1. Never throw in this method, as it is called from the constructor
   * 2. Never return a session from this method as it would be cached over
   *    the whole lifetime of the client
   */
  async _initialize() {
    var _a2;
    try {
      let params = {};
      let callbackUrlType = "none";
      if (isBrowser()) {
        params = parseParametersFromURL(window.location.href);
        if (this._isImplicitGrantCallback(params)) {
          callbackUrlType = "implicit";
        } else if (await this._isPKCECallback(params)) {
          callbackUrlType = "pkce";
        }
      }
      if (isBrowser() && this.detectSessionInUrl && callbackUrlType !== "none") {
        const { data, error } = await this._getSessionFromURL(params, callbackUrlType);
        if (error) {
          this._debug("#_initialize()", "error detecting session from URL", error);
          if (isAuthImplicitGrantRedirectError(error)) {
            const errorCode = (_a2 = error.details) === null || _a2 === void 0 ? void 0 : _a2.code;
            if (errorCode === "identity_already_exists" || errorCode === "identity_not_found" || errorCode === "single_identity_not_deletable") {
              return { error };
            }
          }
          return { error };
        }
        const { session, redirectType } = data;
        this._debug("#_initialize()", "detected session in URL", session, "redirect type", redirectType);
        await this._saveSession(session);
        setTimeout(async () => {
          if (redirectType === "recovery") {
            await this._notifyAllSubscribers("PASSWORD_RECOVERY", session);
          } else {
            await this._notifyAllSubscribers("SIGNED_IN", session);
          }
        }, 0);
        return { error: null };
      }
      await this._recoverAndRefresh();
      return { error: null };
    } catch (error) {
      if (isAuthError(error)) {
        return this._returnResult({ error });
      }
      return this._returnResult({
        error: new AuthUnknownError("Unexpected error during initialization", error)
      });
    } finally {
      await this._handleVisibilityChange();
      this._debug("#_initialize()", "end");
    }
  }
  /**
   * Creates a new anonymous user.
   *
   * @returns A session where the is_anonymous claim in the access token JWT set to true
   *
   * @category Auth
   *
   * @remarks
   * - Returns an anonymous user
   * - It is recommended to set up captcha for anonymous sign-ins to prevent abuse. You can pass in the captcha token in the `options` param.
   *
   * @example Create an anonymous user
   * ```js
   * const { data, error } = await supabase.auth.signInAnonymously({
   *   options: {
   *     captchaToken
   *   }
   * });
   * ```
   *
   * @exampleResponse Create an anonymous user
   * ```json
   * {
   *   "data": {
   *     "user": {
   *       "id": "11111111-1111-1111-1111-111111111111",
   *       "aud": "authenticated",
   *       "role": "authenticated",
   *       "email": "",
   *       "phone": "",
   *       "last_sign_in_at": "2024-01-01T00:00:00Z",
   *       "app_metadata": {},
   *       "user_metadata": {},
   *       "identities": [],
   *       "created_at": "2024-01-01T00:00:00Z",
   *       "updated_at": "2024-01-01T00:00:00Z",
   *       "is_anonymous": true
   *     },
   *     "session": {
   *       "access_token": "<ACCESS_TOKEN>",
   *       "token_type": "bearer",
   *       "expires_in": 3600,
   *       "expires_at": 1700000000,
   *       "refresh_token": "<REFRESH_TOKEN>",
   *       "user": {
   *         "id": "11111111-1111-1111-1111-111111111111",
   *         "aud": "authenticated",
   *         "role": "authenticated",
   *         "email": "",
   *         "phone": "",
   *         "last_sign_in_at": "2024-01-01T00:00:00Z",
   *         "app_metadata": {},
   *         "user_metadata": {},
   *         "identities": [],
   *         "created_at": "2024-01-01T00:00:00Z",
   *         "updated_at": "2024-01-01T00:00:00Z",
   *         "is_anonymous": true
   *       }
   *     }
   *   },
   *   "error": null
   * }
   * ```
   *
   * @example Create an anonymous user with custom user metadata
   * ```js
   * const { data, error } = await supabase.auth.signInAnonymously({
   *   options: {
   *     data
   *   }
   * })
   * ```
   */
  async signInAnonymously(credentials) {
    var _a2, _b2, _c;
    try {
      const res = await _request(this.fetch, "POST", `${this.url}/signup`, {
        headers: this.headers,
        body: {
          data: (_b2 = (_a2 = credentials === null || credentials === void 0 ? void 0 : credentials.options) === null || _a2 === void 0 ? void 0 : _a2.data) !== null && _b2 !== void 0 ? _b2 : {},
          gotrue_meta_security: { captcha_token: (_c = credentials === null || credentials === void 0 ? void 0 : credentials.options) === null || _c === void 0 ? void 0 : _c.captchaToken }
        },
        xform: _sessionResponse
      });
      const { data, error } = res;
      if (error || !data) {
        return this._returnResult({ data: { user: null, session: null }, error });
      }
      const session = data.session;
      const user = data.user;
      if (data.session) {
        await this._saveSession(data.session);
        await this._notifyAllSubscribers("SIGNED_IN", session);
      }
      return this._returnResult({ data: { user, session }, error: null });
    } catch (error) {
      if (isAuthError(error)) {
        return this._returnResult({ data: { user: null, session: null }, error });
      }
      throw error;
    }
  }
  /**
   * Creates a new user.
   *
   * Be aware that if a user account exists in the system you may get back an
   * error message that attempts to hide this information from the user.
   * This method has support for PKCE via email signups. The PKCE flow cannot be used when autoconfirm is enabled.
   *
   * @returns A logged-in session if the server has "autoconfirm" ON
   * @returns A user if the server has "autoconfirm" OFF
   *
   * @category Auth
   *
   * @remarks
   * - By default, the user needs to verify their email address before logging in. To turn this off, disable **Confirm email** in [your project](/dashboard/project/_/auth/providers).
   * - **Confirm email** determines if users need to confirm their email address after signing up.
   *   - If **Confirm email** is enabled, a `user` is returned but `session` is null.
   *   - If **Confirm email** is disabled, both a `user` and a `session` are returned.
   * - When the user confirms their email address, they are redirected to the [`SITE_URL`](/docs/guides/auth/redirect-urls#use-wildcards-in-redirect-urls) by default. You can modify your `SITE_URL` or add additional redirect URLs in [your project](/dashboard/project/_/auth/url-configuration).
   * - If signUp() is called for an existing confirmed user:
   *   - When both **Confirm email** and **Confirm phone** (even when phone provider is disabled) are enabled in [your project](/dashboard/project/_/auth/providers), an obfuscated/fake user object is returned.
   *   - When either **Confirm email** or **Confirm phone** (even when phone provider is disabled) is disabled, the error message, `User already registered` is returned.
   * - To fetch the currently logged-in user, refer to [`getUser()`](/docs/reference/javascript/auth-getuser).
   *
   * @example Sign up with an email and password
   * ```js
   * const { data, error } = await supabase.auth.signUp({
   *   email: 'example@email.com',
   *   password: 'example-password',
   * })
   * ```
   *
   * @exampleResponse Sign up with an email and password
   * ```json
   * // Some fields may be null if "confirm email" is enabled.
   * {
   *   "data": {
   *     "user": {
   *       "id": "11111111-1111-1111-1111-111111111111",
   *       "aud": "authenticated",
   *       "role": "authenticated",
   *       "email": "example@email.com",
   *       "email_confirmed_at": "2024-01-01T00:00:00Z",
   *       "phone": "",
   *       "last_sign_in_at": "2024-01-01T00:00:00Z",
   *       "app_metadata": {
   *         "provider": "email",
   *         "providers": [
   *           "email"
   *         ]
   *       },
   *       "user_metadata": {},
   *       "identities": [
   *         {
   *           "identity_id": "22222222-2222-2222-2222-222222222222",
   *           "id": "11111111-1111-1111-1111-111111111111",
   *           "user_id": "11111111-1111-1111-1111-111111111111",
   *           "identity_data": {
   *             "email": "example@email.com",
   *             "email_verified": false,
   *             "phone_verified": false,
   *             "sub": "11111111-1111-1111-1111-111111111111"
   *           },
   *           "provider": "email",
   *           "last_sign_in_at": "2024-01-01T00:00:00Z",
   *           "created_at": "2024-01-01T00:00:00Z",
   *           "updated_at": "2024-01-01T00:00:00Z",
   *           "email": "example@email.com"
   *         }
   *       ],
   *       "created_at": "2024-01-01T00:00:00Z",
   *       "updated_at": "2024-01-01T00:00:00Z"
   *     },
   *     "session": {
   *       "access_token": "<ACCESS_TOKEN>",
   *       "token_type": "bearer",
   *       "expires_in": 3600,
   *       "expires_at": 1700000000,
   *       "refresh_token": "<REFRESH_TOKEN>",
   *       "user": {
   *         "id": "11111111-1111-1111-1111-111111111111",
   *         "aud": "authenticated",
   *         "role": "authenticated",
   *         "email": "example@email.com",
   *         "email_confirmed_at": "2024-01-01T00:00:00Z",
   *         "phone": "",
   *         "last_sign_in_at": "2024-01-01T00:00:00Z",
   *         "app_metadata": {
   *           "provider": "email",
   *           "providers": [
   *             "email"
   *           ]
   *         },
   *         "user_metadata": {},
   *         "identities": [
   *           {
   *             "identity_id": "22222222-2222-2222-2222-222222222222",
   *             "id": "11111111-1111-1111-1111-111111111111",
   *             "user_id": "11111111-1111-1111-1111-111111111111",
   *             "identity_data": {
   *               "email": "example@email.com",
   *               "email_verified": false,
   *               "phone_verified": false,
   *               "sub": "11111111-1111-1111-1111-111111111111"
   *             },
   *             "provider": "email",
   *             "last_sign_in_at": "2024-01-01T00:00:00Z",
   *             "created_at": "2024-01-01T00:00:00Z",
   *             "updated_at": "2024-01-01T00:00:00Z",
   *             "email": "example@email.com"
   *           }
   *         ],
   *         "created_at": "2024-01-01T00:00:00Z",
   *         "updated_at": "2024-01-01T00:00:00Z"
   *       }
   *     }
   *   },
   *   "error": null
   * }
   * ```
   *
   * @example Sign up with a phone number and password (SMS)
   * ```js
   * const { data, error } = await supabase.auth.signUp({
   *   phone: '123456789',
   *   password: 'example-password',
   *   options: {
   *     channel: 'sms'
   *   }
   * })
   * ```
   *
   * @exampleDescription Sign up with a phone number and password (whatsapp)
   * The user will be sent a WhatsApp message which contains a OTP. By default, a given user can only request a OTP once every 60 seconds. Note that a user will need to have a valid WhatsApp account that is linked to Twilio in order to use this feature.
   *
   * @example Sign up with a phone number and password (whatsapp)
   * ```js
   * const { data, error } = await supabase.auth.signUp({
   *   phone: '123456789',
   *   password: 'example-password',
   *   options: {
   *     channel: 'whatsapp'
   *   }
   * })
   * ```
   *
   * @example Sign up with additional user metadata
   * ```js
   * const { data, error } = await supabase.auth.signUp(
   *   {
   *     email: 'example@email.com',
   *     password: 'example-password',
   *     options: {
   *       data: {
   *         first_name: 'John',
   *         age: 27,
   *       }
   *     }
   *   }
   * )
   * ```
   *
   * @exampleDescription Sign up with a redirect URL
   * - See [redirect URLs and wildcards](/docs/guides/auth/redirect-urls#use-wildcards-in-redirect-urls) to add additional redirect URLs to your project.
   *
   * @example Sign up with a redirect URL
   * ```js
   * const { data, error } = await supabase.auth.signUp(
   *   {
   *     email: 'example@email.com',
   *     password: 'example-password',
   *     options: {
   *       emailRedirectTo: 'https://example.com/welcome'
   *     }
   *   }
   * )
   * ```
   */
  async signUp(credentials) {
    var _a2, _b2, _c;
    let flowId = null;
    try {
      let res;
      if ("email" in credentials) {
        const { email, password, options: options2 } = credentials;
        let codeChallenge = null;
        let codeChallengeMethod = null;
        if (this.flowType === "pkce") {
          ;
          [codeChallenge, codeChallengeMethod, flowId] = await this._getCodeChallengeAndMethod();
        }
        res = await _request(this.fetch, "POST", `${this.url}/signup`, {
          headers: this.headers,
          redirectTo: this._maybeAppendFlowIdToRedirect(options2 === null || options2 === void 0 ? void 0 : options2.emailRedirectTo, flowId),
          body: {
            email,
            password,
            data: (_a2 = options2 === null || options2 === void 0 ? void 0 : options2.data) !== null && _a2 !== void 0 ? _a2 : {},
            gotrue_meta_security: { captcha_token: options2 === null || options2 === void 0 ? void 0 : options2.captchaToken },
            code_challenge: codeChallenge,
            code_challenge_method: codeChallengeMethod
          },
          xform: _sessionResponse
        });
      } else if ("phone" in credentials) {
        const { phone, password, options: options2 } = credentials;
        res = await _request(this.fetch, "POST", `${this.url}/signup`, {
          headers: this.headers,
          body: {
            phone,
            password,
            data: (_b2 = options2 === null || options2 === void 0 ? void 0 : options2.data) !== null && _b2 !== void 0 ? _b2 : {},
            channel: (_c = options2 === null || options2 === void 0 ? void 0 : options2.channel) !== null && _c !== void 0 ? _c : "sms",
            gotrue_meta_security: { captcha_token: options2 === null || options2 === void 0 ? void 0 : options2.captchaToken }
          },
          xform: _sessionResponse
        });
      } else {
        throw new AuthInvalidCredentialsError("You must provide either an email or phone number and a password");
      }
      const { data, error } = res;
      if (error || !data) {
        await removePKCEVerifier(this.storage, this.storageKey, flowId);
        return this._returnResult({ data: { user: null, session: null }, error });
      }
      const session = data.session;
      const user = data.user;
      if (data.session) {
        await this._saveSession(data.session);
        await this._notifyAllSubscribers("SIGNED_IN", session);
      }
      return this._returnResult({ data: { user, session }, error: null });
    } catch (error) {
      await removePKCEVerifier(this.storage, this.storageKey, flowId);
      if (isAuthError(error)) {
        return this._returnResult({ data: { user: null, session: null }, error });
      }
      throw error;
    }
  }
  /**
   * Log in an existing user with an email and password or phone and password.
   *
   * Be aware that you may get back an error message that will not distinguish
   * between the cases where the account does not exist or that the
   * email/phone and password combination is wrong or that the account can only
   * be accessed via social sign-in.
   *
   * @category Auth
   *
   * @remarks
   * - Requires either an email and password or a phone number and password.
   *
   * @example Sign in with email and password
   * ```js
   * const { data, error } = await supabase.auth.signInWithPassword({
   *   email: 'example@email.com',
   *   password: 'example-password',
   * })
   * ```
   *
   * @exampleResponse Sign in with email and password
   * ```json
   * {
   *   "data": {
   *     "user": {
   *       "id": "11111111-1111-1111-1111-111111111111",
   *       "aud": "authenticated",
   *       "role": "authenticated",
   *       "email": "example@email.com",
   *       "email_confirmed_at": "2024-01-01T00:00:00Z",
   *       "phone": "",
   *       "last_sign_in_at": "2024-01-01T00:00:00Z",
   *       "app_metadata": {
   *         "provider": "email",
   *         "providers": [
   *           "email"
   *         ]
   *       },
   *       "user_metadata": {},
   *       "identities": [
   *         {
   *           "identity_id": "22222222-2222-2222-2222-222222222222",
   *           "id": "11111111-1111-1111-1111-111111111111",
   *           "user_id": "11111111-1111-1111-1111-111111111111",
   *           "identity_data": {
   *             "email": "example@email.com",
   *             "email_verified": false,
   *             "phone_verified": false,
   *             "sub": "11111111-1111-1111-1111-111111111111"
   *           },
   *           "provider": "email",
   *           "last_sign_in_at": "2024-01-01T00:00:00Z",
   *           "created_at": "2024-01-01T00:00:00Z",
   *           "updated_at": "2024-01-01T00:00:00Z",
   *           "email": "example@email.com"
   *         }
   *       ],
   *       "created_at": "2024-01-01T00:00:00Z",
   *       "updated_at": "2024-01-01T00:00:00Z"
   *     },
   *     "session": {
   *       "access_token": "<ACCESS_TOKEN>",
   *       "token_type": "bearer",
   *       "expires_in": 3600,
   *       "expires_at": 1700000000,
   *       "refresh_token": "<REFRESH_TOKEN>",
   *       "user": {
   *         "id": "11111111-1111-1111-1111-111111111111",
   *         "aud": "authenticated",
   *         "role": "authenticated",
   *         "email": "example@email.com",
   *         "email_confirmed_at": "2024-01-01T00:00:00Z",
   *         "phone": "",
   *         "last_sign_in_at": "2024-01-01T00:00:00Z",
   *         "app_metadata": {
   *           "provider": "email",
   *           "providers": [
   *             "email"
   *           ]
   *         },
   *         "user_metadata": {},
   *         "identities": [
   *           {
   *             "identity_id": "22222222-2222-2222-2222-222222222222",
   *             "id": "11111111-1111-1111-1111-111111111111",
   *             "user_id": "11111111-1111-1111-1111-111111111111",
   *             "identity_data": {
   *               "email": "example@email.com",
   *               "email_verified": false,
   *               "phone_verified": false,
   *               "sub": "11111111-1111-1111-1111-111111111111"
   *             },
   *             "provider": "email",
   *             "last_sign_in_at": "2024-01-01T00:00:00Z",
   *             "created_at": "2024-01-01T00:00:00Z",
   *             "updated_at": "2024-01-01T00:00:00Z",
   *             "email": "example@email.com"
   *           }
   *         ],
   *         "created_at": "2024-01-01T00:00:00Z",
   *         "updated_at": "2024-01-01T00:00:00Z"
   *       }
   *     }
   *   },
   *   "error": null
   * }
   * ```
   *
   * @example Sign in with phone and password
   * ```js
   * const { data, error } = await supabase.auth.signInWithPassword({
   *   phone: '+13334445555',
   *   password: 'some-password',
   * })
   * ```
   *
   * @exampleDescription Handling errors
   * Log the full `error` object so fields like `code`, `status`, and `name` aren't hidden. The `error.code` (e.g. `'invalid_credentials'`, `'email_not_confirmed'`) is often more useful for branching than `error.message`, and the full object surfaces both.
   *
   * @example Handling errors
   * ```js
   * const { data, error } = await supabase.auth.signInWithPassword({
   *   email: 'example@email.com',
   *   password: 'example-password',
   * })
   * if (error) {
   *   console.error(error)
   *   return
   * }
   * ```
   */
  async signInWithPassword(credentials) {
    try {
      let res;
      if ("email" in credentials) {
        const { email, password, options: options2 } = credentials;
        res = await _request(this.fetch, "POST", `${this.url}/token?grant_type=password`, {
          headers: this.headers,
          body: {
            email,
            password,
            gotrue_meta_security: { captcha_token: options2 === null || options2 === void 0 ? void 0 : options2.captchaToken }
          },
          xform: _sessionResponsePassword
        });
      } else if ("phone" in credentials) {
        const { phone, password, options: options2 } = credentials;
        res = await _request(this.fetch, "POST", `${this.url}/token?grant_type=password`, {
          headers: this.headers,
          body: {
            phone,
            password,
            gotrue_meta_security: { captcha_token: options2 === null || options2 === void 0 ? void 0 : options2.captchaToken }
          },
          xform: _sessionResponsePassword
        });
      } else {
        throw new AuthInvalidCredentialsError("You must provide either an email or phone number and a password");
      }
      const { data, error } = res;
      if (error) {
        return this._returnResult({ data: { user: null, session: null }, error });
      } else if (!data || !data.session || !data.user) {
        const invalidTokenError = new AuthInvalidTokenResponseError();
        return this._returnResult({ data: { user: null, session: null }, error: invalidTokenError });
      }
      if (data.session) {
        await this._saveSession(data.session);
        await this._notifyAllSubscribers("SIGNED_IN", data.session);
      }
      return this._returnResult({
        data: Object.assign({ user: data.user, session: data.session }, data.weak_password ? { weakPassword: data.weak_password } : null),
        error
      });
    } catch (error) {
      if (isAuthError(error)) {
        return this._returnResult({ data: { user: null, session: null }, error });
      }
      throw error;
    }
  }
  /**
   * Log in an existing user via a third-party provider.
   * This method supports the PKCE flow.
   *
   * @category Auth
   *
   * @remarks
   * - This method is used for signing in using [social sign-in (OAuth) providers](/docs/guides/auth/social-sign-in).
   * - It works by redirecting your application to the provider's authorization screen, before bringing back the user to your app.
   *
   * @example Sign in using a third-party provider
   * ```js
   * const { data, error } = await supabase.auth.signInWithOAuth({
   *   provider: 'github'
   * })
   * ```
   *
   * @exampleResponse Sign in using a third-party provider
   * ```json
   * {
   *   data: {
   *     provider: 'github',
   *     url: <PROVIDER_URL_TO_REDIRECT_TO>,
   *     flowId: <PKCE_FLOW_ID_OR_NULL>
   *   },
   *   error: null
   * }
   * ```
   *
   * @exampleDescription Sign in using a third-party provider with redirect
   * - When the OAuth provider successfully authenticates the user, they are redirected to the URL specified in the `redirectTo` parameter. This parameter defaults to the [`SITE_URL`](/docs/guides/auth/redirect-urls#use-wildcards-in-redirect-urls). It does not redirect the user immediately after invoking this method.
   * - See [redirect URLs and wildcards](/docs/guides/auth/redirect-urls#use-wildcards-in-redirect-urls) to add additional redirect URLs to your project.
   *
   * @example Sign in using a third-party provider with redirect
   * ```js
   * const { data, error } = await supabase.auth.signInWithOAuth({
   *   provider: 'github',
   *   options: {
   *     redirectTo: 'https://example.com/welcome'
   *   }
   * })
   * ```
   *
   * @exampleDescription Sign in with scopes and access provider tokens
   * If you need additional access from an OAuth provider, in order to access provider specific APIs in the name of the user, you can do this by passing in the scopes the user should authorize for your application. Note that the `scopes` option takes in **a space-separated list** of scopes.
   *
   * Because OAuth sign-in often includes redirects, you should register an `onAuthStateChange` callback immediately after you create the Supabase client. This callback will listen for the presence of `provider_token` and `provider_refresh_token` properties on the `session` object and store them in local storage. The client library will emit these values **only once** immediately after the user signs in. You can then access them by looking them up in local storage, or send them to your backend servers for further processing.
   *
   * Finally, make sure you remove them from local storage on the `SIGNED_OUT` event. If the OAuth provider supports token revocation, make sure you call those APIs either from the frontend or schedule them to be called on the backend.
   *
   * @example Sign in with scopes and access provider tokens
   * ```js
   * // Register this immediately after calling createClient!
   * // Because signInWithOAuth causes a redirect, you need to fetch the
   * // provider tokens from the callback.
   * supabase.auth.onAuthStateChange((event, session) => {
   *   if (session && session.provider_token) {
   *     window.localStorage.setItem('oauth_provider_token', session.provider_token)
   *   }
   *
   *   if (session && session.provider_refresh_token) {
   *     window.localStorage.setItem('oauth_provider_refresh_token', session.provider_refresh_token)
   *   }
   *
   *   if (event === 'SIGNED_OUT') {
   *     window.localStorage.removeItem('oauth_provider_token')
   *     window.localStorage.removeItem('oauth_provider_refresh_token')
   *   }
   * })
   *
   * // Call this on your Sign in with GitHub button to initiate OAuth
   * // with GitHub with the requested elevated scopes.
   * await supabase.auth.signInWithOAuth({
   *   provider: 'github',
   *   options: {
   *     scopes: 'repo gist notifications'
   *   }
   * })
   * ```
   */
  async signInWithOAuth(credentials) {
    var _a2, _b2, _c, _d;
    return await this._handleProviderSignIn(credentials.provider, {
      redirectTo: (_a2 = credentials.options) === null || _a2 === void 0 ? void 0 : _a2.redirectTo,
      scopes: (_b2 = credentials.options) === null || _b2 === void 0 ? void 0 : _b2.scopes,
      queryParams: (_c = credentials.options) === null || _c === void 0 ? void 0 : _c.queryParams,
      skipBrowserRedirect: (_d = credentials.options) === null || _d === void 0 ? void 0 : _d.skipBrowserRedirect
    });
  }
  /**
   * Log in an existing user by exchanging an Auth Code issued during the PKCE flow.
   *
   * @category Auth
   *
   * @remarks
   * - Used when `flowType` is set to `pkce` in client options.
   * - When several PKCE flows are in flight at once, pass `options.flowId` so
   *   the code is exchanged with the verifier created by that specific flow.
   *   The flow id is returned by `signInWithOAuth`, and with
   *   `experimental.appendPkceFlowIdToRedirects` enabled it also arrives on
   *   your callback URL as the reserved `sb_flow_id` query parameter (read
   *   automatically in a browser).
   * - When a flow id is present but its stored verifier is gone (evicted,
   *   already used, or from another device), the call fails with a verifier
   *   missing error instead of trying another flow's verifier — a mismatched
   *   verifier would consume the single-use code. Without any flow id the
   *   most recently stored verifier is used, as before.
   *
   * @example Exchange Auth Code
   * ```js
   * supabase.auth.exchangeCodeForSession('34e770dd-9ff9-416c-87fa-43b31d7ef225')
   * ```
   *
   * @example Exchange Auth Code for a specific flow (e.g. in a server-side callback handler)
   * ```js
   * const flowId = requestUrl.searchParams.get('sb_flow_id')
   * supabase.auth.exchangeCodeForSession(code, flowId ? { flowId } : undefined)
   * ```
   *
   * @exampleResponse Exchange Auth Code
   * ```json
   * {
   *   "data": {
   *     session: {
   *       access_token: '<ACCESS_TOKEN>',
   *       token_type: 'bearer',
   *       expires_in: 3600,
   *       expires_at: 1700000000,
   *       refresh_token: '<REFRESH_TOKEN>',
   *       user: {
   *         id: '11111111-1111-1111-1111-111111111111',
   *         aud: 'authenticated',
   *         role: 'authenticated',
   *         email: 'example@email.com'
   *         email_confirmed_at: '2024-01-01T00:00:00Z',
   *         phone: '',
   *         confirmation_sent_at: '2024-01-01T00:00:00Z',
   *         confirmed_at: '2024-01-01T00:00:00Z',
   *         last_sign_in_at: '2024-01-01T00:00:00Z',
   *         app_metadata: {
   *           "provider": "email",
   *           "providers": [
   *             "email",
   *             "<OTHER_PROVIDER>"
   *           ]
   *         },
   *         user_metadata: {
   *           email: 'email@email.com',
   *           email_verified: true,
   *           full_name: 'User Name',
   *           iss: '<ISS>',
   *           name: 'User Name',
   *           phone_verified: false,
   *           provider_id: '<PROVIDER_ID>',
   *           sub: '<SUB>'
   *         },
   *         identities: [
   *           {
   *             "identity_id": "22222222-2222-2222-2222-222222222222",
   *             "id": "11111111-1111-1111-1111-111111111111",
   *             "user_id": "11111111-1111-1111-1111-111111111111",
   *             "identity_data": {
   *               "email": "example@email.com",
   *               "email_verified": false,
   *               "phone_verified": false,
   *               "sub": "11111111-1111-1111-1111-111111111111"
   *             },
   *             "provider": "email",
   *             "last_sign_in_at": "2024-01-01T00:00:00Z",
   *             "created_at": "2024-01-01T00:00:00Z",
   *             "updated_at": "2024-01-01T00:00:00Z",
   *             "email": "email@example.com"
   *           },
   *           {
   *             "identity_id": "33333333-3333-3333-3333-333333333333",
   *             "id": "<ID>",
   *             "user_id": "<USER_ID>",
   *             "identity_data": {
   *               "email": "example@email.com",
   *               "email_verified": true,
   *               "full_name": "User Name",
   *               "iss": "<ISS>",
   *               "name": "User Name",
   *               "phone_verified": false,
   *               "provider_id": "<PROVIDER_ID>",
   *               "sub": "<SUB>"
   *             },
   *             "provider": "<PROVIDER>",
   *             "last_sign_in_at": "2024-01-01T00:00:00Z",
   *             "created_at": "2024-01-01T00:00:00Z",
   *             "updated_at": "2024-01-01T00:00:00Z",
   *             "email": "example@email.com"
   *           }
   *         ],
   *         created_at: '2024-01-01T00:00:00Z',
   *         updated_at: '2024-01-01T00:00:00Z',
   *         is_anonymous: false
   *       },
   *       provider_token: '<PROVIDER_TOKEN>',
   *       provider_refresh_token: '<PROVIDER_REFRESH_TOKEN>'
   *     },
   *     user: {
   *       id: '11111111-1111-1111-1111-111111111111',
   *       aud: 'authenticated',
   *       role: 'authenticated',
   *       email: 'example@email.com',
   *       email_confirmed_at: '2024-01-01T00:00:00Z',
   *       phone: '',
   *       confirmation_sent_at: '2024-01-01T00:00:00Z',
   *       confirmed_at: '2024-01-01T00:00:00Z',
   *       last_sign_in_at: '2024-01-01T00:00:00Z',
   *       app_metadata: {
   *         provider: 'email',
   *         providers: [
   *           "email",
   *           "<OTHER_PROVIDER>"
   *         ]
   *       },
   *       user_metadata: {
   *         email: 'email@email.com',
   *         email_verified: true,
   *         full_name: 'User Name',
   *         iss: '<ISS>',
   *         name: 'User Name',
   *         phone_verified: false,
   *         provider_id: '<PROVIDER_ID>',
   *         sub: '<SUB>'
   *       },
   *       identities: [
   *         {
   *           "identity_id": "22222222-2222-2222-2222-222222222222",
   *           "id": "11111111-1111-1111-1111-111111111111",
   *           "user_id": "11111111-1111-1111-1111-111111111111",
   *           "identity_data": {
   *             "email": "example@email.com",
   *             "email_verified": false,
   *             "phone_verified": false,
   *             "sub": "11111111-1111-1111-1111-111111111111"
   *           },
   *           "provider": "email",
   *           "last_sign_in_at": "2024-01-01T00:00:00Z",
   *           "created_at": "2024-01-01T00:00:00Z",
   *           "updated_at": "2024-01-01T00:00:00Z",
   *           "email": "email@example.com"
   *         },
   *         {
   *           "identity_id": "33333333-3333-3333-3333-333333333333",
   *           "id": "<ID>",
   *           "user_id": "<USER_ID>",
   *           "identity_data": {
   *             "email": "example@email.com",
   *             "email_verified": true,
   *             "full_name": "User Name",
   *             "iss": "<ISS>",
   *             "name": "User Name",
   *             "phone_verified": false,
   *             "provider_id": "<PROVIDER_ID>",
   *             "sub": "<SUB>"
   *           },
   *           "provider": "<PROVIDER>",
   *           "last_sign_in_at": "2024-01-01T00:00:00Z",
   *           "created_at": "2024-01-01T00:00:00Z",
   *           "updated_at": "2024-01-01T00:00:00Z",
   *           "email": "example@email.com"
   *         }
   *       ],
   *       created_at: '2024-01-01T00:00:00Z',
   *       updated_at: '2024-01-01T00:00:00Z',
   *       is_anonymous: false
   *     },
   *     redirectType: null
   *   },
   *   "error": null
   * }
   * ```
   */
  async exchangeCodeForSession(authCode, options2) {
    await this.initializePromise;
    if (this.lock != null) {
      return this._acquireLock(this.lockAcquireTimeout, async () => {
        return this._exchangeCodeForSession(authCode, options2);
      });
    }
    return this._exchangeCodeForSession(authCode, options2);
  }
  /**
   * Signs in a user by verifying a message signed by the user's private key.
   * Supports Ethereum (via Sign-In-With-Ethereum) & Solana (Sign-In-With-Solana) standards,
   * both of which derive from the EIP-4361 standard
   * With slight variation on Solana's side.
   * @reference https://eips.ethereum.org/EIPS/eip-4361
   *
   * @category Auth
   *
   * @remarks
   * - Uses a Web3 (Ethereum, Solana) wallet to sign a user in.
   * - Read up on the [potential for abuse](/docs/guides/auth/auth-web3#potential-for-abuse) before using it.
   *
   * @example Sign in with Solana or Ethereum (Window API)
   * ```js
   *   // uses window.ethereum for the wallet
   *   const { data, error } = await supabase.auth.signInWithWeb3({
   *     chain: 'ethereum',
   *     statement: 'I accept the Terms of Service at https://example.com/tos'
   *   })
   *
   *   // uses window.solana for the wallet
   *   const { data, error } = await supabase.auth.signInWithWeb3({
   *     chain: 'solana',
   *     statement: 'I accept the Terms of Service at https://example.com/tos'
   *   })
   * ```
   *
   * @example Sign in with Ethereum (Message and Signature)
   * ```js
   *   const { data, error } = await supabase.auth.signInWithWeb3({
   *     chain: 'ethereum',
   *     message: '<sign in with ethereum message>',
   *     signature: '<hex of the ethereum signature over the message>',
   *   })
   * ```
   *
   * @example Sign in with Solana (Brave)
   * ```js
   *   const { data, error } = await supabase.auth.signInWithWeb3({
   *     chain: 'solana',
   *     statement: 'I accept the Terms of Service at https://example.com/tos',
   *     wallet: window.braveSolana
   *   })
   * ```
   *
   * @example Sign in with Solana (Wallet Adapter)
   * ```jsx
   *   function SignInButton() {
   *   const wallet = useWallet()
   *
   *   return (
   *     <>
   *       {wallet.connected ? (
   *         <button
   *           onClick={() => {
   *             supabase.auth.signInWithWeb3({
   *               chain: 'solana',
   *               statement: 'I accept the Terms of Service at https://example.com/tos',
   *               wallet,
   *             })
   *           }}
   *         >
   *           Sign in with Solana
   *         </button>
   *       ) : (
   *         <WalletMultiButton />
   *       )}
   *     </>
   *   )
   * }
   *
   * function App() {
   *   const endpoint = clusterApiUrl('devnet')
   *   const wallets = useMemo(() => [], [])
   *
   *   return (
   *     <ConnectionProvider endpoint={endpoint}>
   *       <WalletProvider wallets={wallets}>
   *         <WalletModalProvider>
   *           <SignInButton />
   *         </WalletModalProvider>
   *       </WalletProvider>
   *     </ConnectionProvider>
   *   )
   * }
   * ```
   */
  async signInWithWeb3(credentials) {
    const { chain } = credentials;
    switch (chain) {
      case "ethereum":
        return await this.signInWithEthereum(credentials);
      case "solana":
        return await this.signInWithSolana(credentials);
      default:
        throw new Error(`@supabase/auth-js: Unsupported chain "${chain}"`);
    }
  }
  async signInWithEthereum(credentials) {
    var _a2, _b2, _c, _d, _f, _g, _h, _j, _k, _l, _m;
    let message;
    let signature;
    if ("message" in credentials) {
      message = credentials.message;
      signature = credentials.signature;
    } else {
      const { chain, wallet, statement, options: options2 } = credentials;
      let resolvedWallet;
      if (!isBrowser()) {
        if (typeof wallet !== "object" || !(options2 === null || options2 === void 0 ? void 0 : options2.url)) {
          throw new Error("@supabase/auth-js: Both wallet and url must be specified in non-browser environments.");
        }
        resolvedWallet = wallet;
      } else if (typeof wallet === "object") {
        resolvedWallet = wallet;
      } else {
        const windowAny = window;
        if ("ethereum" in windowAny && typeof windowAny.ethereum === "object" && "request" in windowAny.ethereum && typeof windowAny.ethereum.request === "function") {
          resolvedWallet = windowAny.ethereum;
        } else {
          throw new Error(`@supabase/auth-js: No compatible Ethereum wallet interface on the window object (window.ethereum) detected. Make sure the user already has a wallet installed and connected for this app. Prefer passing the wallet interface object directly to signInWithWeb3({ chain: 'ethereum', wallet: resolvedUserWallet }) instead.`);
        }
      }
      const url = new URL((_a2 = options2 === null || options2 === void 0 ? void 0 : options2.url) !== null && _a2 !== void 0 ? _a2 : window.location.href);
      const accounts = await resolvedWallet.request({
        method: "eth_requestAccounts"
      }).then((accs) => accs).catch(() => {
        throw new Error(`@supabase/auth-js: Wallet method eth_requestAccounts is missing or invalid`);
      });
      if (!accounts || accounts.length === 0) {
        throw new Error(`@supabase/auth-js: No accounts available. Please ensure the wallet is connected.`);
      }
      const address = getAddress(accounts[0]);
      let chainId = (_b2 = options2 === null || options2 === void 0 ? void 0 : options2.signInWithEthereum) === null || _b2 === void 0 ? void 0 : _b2.chainId;
      if (!chainId) {
        const chainIdHex = await resolvedWallet.request({
          method: "eth_chainId"
        });
        chainId = fromHex(chainIdHex);
      }
      const siweMessage = {
        domain: url.host,
        address,
        statement,
        uri: url.href,
        version: "1",
        chainId,
        nonce: (_c = options2 === null || options2 === void 0 ? void 0 : options2.signInWithEthereum) === null || _c === void 0 ? void 0 : _c.nonce,
        issuedAt: (_f = (_d = options2 === null || options2 === void 0 ? void 0 : options2.signInWithEthereum) === null || _d === void 0 ? void 0 : _d.issuedAt) !== null && _f !== void 0 ? _f : /* @__PURE__ */ new Date(),
        expirationTime: (_g = options2 === null || options2 === void 0 ? void 0 : options2.signInWithEthereum) === null || _g === void 0 ? void 0 : _g.expirationTime,
        notBefore: (_h = options2 === null || options2 === void 0 ? void 0 : options2.signInWithEthereum) === null || _h === void 0 ? void 0 : _h.notBefore,
        requestId: (_j = options2 === null || options2 === void 0 ? void 0 : options2.signInWithEthereum) === null || _j === void 0 ? void 0 : _j.requestId,
        resources: (_k = options2 === null || options2 === void 0 ? void 0 : options2.signInWithEthereum) === null || _k === void 0 ? void 0 : _k.resources
      };
      message = createSiweMessage(siweMessage);
      signature = await resolvedWallet.request({
        method: "personal_sign",
        params: [toHex(message), address]
      });
    }
    try {
      const { data, error } = await _request(this.fetch, "POST", `${this.url}/token?grant_type=web3`, {
        headers: this.headers,
        body: Object.assign({
          chain: "ethereum",
          message,
          signature
        }, ((_l = credentials.options) === null || _l === void 0 ? void 0 : _l.captchaToken) ? { gotrue_meta_security: { captcha_token: (_m = credentials.options) === null || _m === void 0 ? void 0 : _m.captchaToken } } : null),
        xform: _sessionResponse
      });
      if (error) {
        throw error;
      }
      if (!data || !data.session || !data.user) {
        const invalidTokenError = new AuthInvalidTokenResponseError();
        return this._returnResult({ data: { user: null, session: null }, error: invalidTokenError });
      }
      if (data.session) {
        await this._saveSession(data.session);
        await this._notifyAllSubscribers("SIGNED_IN", data.session);
      }
      return this._returnResult({ data: Object.assign({}, data), error });
    } catch (error) {
      if (isAuthError(error)) {
        return this._returnResult({ data: { user: null, session: null }, error });
      }
      throw error;
    }
  }
  async signInWithSolana(credentials) {
    var _a2, _b2, _c, _d, _f, _g, _h, _j, _k, _l, _m, _o;
    let message;
    let signature;
    if ("message" in credentials) {
      message = credentials.message;
      signature = credentials.signature;
    } else {
      const { chain, wallet, statement, options: options2 } = credentials;
      let resolvedWallet;
      if (!isBrowser()) {
        if (typeof wallet !== "object" || !(options2 === null || options2 === void 0 ? void 0 : options2.url)) {
          throw new Error("@supabase/auth-js: Both wallet and url must be specified in non-browser environments.");
        }
        resolvedWallet = wallet;
      } else if (typeof wallet === "object") {
        resolvedWallet = wallet;
      } else {
        const windowAny = window;
        if ("solana" in windowAny && typeof windowAny.solana === "object" && ("signIn" in windowAny.solana && typeof windowAny.solana.signIn === "function" || "signMessage" in windowAny.solana && typeof windowAny.solana.signMessage === "function")) {
          resolvedWallet = windowAny.solana;
        } else {
          throw new Error(`@supabase/auth-js: No compatible Solana wallet interface on the window object (window.solana) detected. Make sure the user already has a wallet installed and connected for this app. Prefer passing the wallet interface object directly to signInWithWeb3({ chain: 'solana', wallet: resolvedUserWallet }) instead.`);
        }
      }
      const url = new URL((_a2 = options2 === null || options2 === void 0 ? void 0 : options2.url) !== null && _a2 !== void 0 ? _a2 : window.location.href);
      if ("signIn" in resolvedWallet && resolvedWallet.signIn) {
        const output = await resolvedWallet.signIn(Object.assign(Object.assign(Object.assign({ issuedAt: (/* @__PURE__ */ new Date()).toISOString() }, options2 === null || options2 === void 0 ? void 0 : options2.signInWithSolana), {
          // non-overridable properties
          version: "1",
          domain: url.host,
          uri: url.href
        }), statement ? { statement } : null));
        let outputToProcess;
        if (Array.isArray(output) && output[0] && typeof output[0] === "object") {
          outputToProcess = output[0];
        } else if (output && typeof output === "object" && "signedMessage" in output && "signature" in output) {
          outputToProcess = output;
        } else {
          throw new Error("@supabase/auth-js: Wallet method signIn() returned unrecognized value");
        }
        if ("signedMessage" in outputToProcess && "signature" in outputToProcess && (typeof outputToProcess.signedMessage === "string" || outputToProcess.signedMessage instanceof Uint8Array) && outputToProcess.signature instanceof Uint8Array) {
          message = typeof outputToProcess.signedMessage === "string" ? outputToProcess.signedMessage : new TextDecoder().decode(outputToProcess.signedMessage);
          signature = outputToProcess.signature;
        } else {
          throw new Error("@supabase/auth-js: Wallet method signIn() API returned object without signedMessage and signature fields");
        }
      } else {
        if (!("signMessage" in resolvedWallet) || typeof resolvedWallet.signMessage !== "function" || !("publicKey" in resolvedWallet) || typeof resolvedWallet !== "object" || !resolvedWallet.publicKey || !("toBase58" in resolvedWallet.publicKey) || typeof resolvedWallet.publicKey.toBase58 !== "function") {
          throw new Error("@supabase/auth-js: Wallet does not have a compatible signMessage() and publicKey.toBase58() API");
        }
        message = [
          `${url.host} wants you to sign in with your Solana account:`,
          resolvedWallet.publicKey.toBase58(),
          ...statement ? ["", statement, ""] : [""],
          "Version: 1",
          `URI: ${url.href}`,
          `Issued At: ${(_c = (_b2 = options2 === null || options2 === void 0 ? void 0 : options2.signInWithSolana) === null || _b2 === void 0 ? void 0 : _b2.issuedAt) !== null && _c !== void 0 ? _c : (/* @__PURE__ */ new Date()).toISOString()}`,
          ...((_d = options2 === null || options2 === void 0 ? void 0 : options2.signInWithSolana) === null || _d === void 0 ? void 0 : _d.notBefore) ? [`Not Before: ${options2.signInWithSolana.notBefore}`] : [],
          ...((_f = options2 === null || options2 === void 0 ? void 0 : options2.signInWithSolana) === null || _f === void 0 ? void 0 : _f.expirationTime) ? [`Expiration Time: ${options2.signInWithSolana.expirationTime}`] : [],
          ...((_g = options2 === null || options2 === void 0 ? void 0 : options2.signInWithSolana) === null || _g === void 0 ? void 0 : _g.chainId) ? [`Chain ID: ${options2.signInWithSolana.chainId}`] : [],
          ...((_h = options2 === null || options2 === void 0 ? void 0 : options2.signInWithSolana) === null || _h === void 0 ? void 0 : _h.nonce) ? [`Nonce: ${options2.signInWithSolana.nonce}`] : [],
          ...((_j = options2 === null || options2 === void 0 ? void 0 : options2.signInWithSolana) === null || _j === void 0 ? void 0 : _j.requestId) ? [`Request ID: ${options2.signInWithSolana.requestId}`] : [],
          ...((_l = (_k = options2 === null || options2 === void 0 ? void 0 : options2.signInWithSolana) === null || _k === void 0 ? void 0 : _k.resources) === null || _l === void 0 ? void 0 : _l.length) ? [
            "Resources",
            ...options2.signInWithSolana.resources.map((resource) => `- ${resource}`)
          ] : []
        ].join("\n");
        const maybeSignature = await resolvedWallet.signMessage(new TextEncoder().encode(message), "utf8");
        if (!maybeSignature || !(maybeSignature instanceof Uint8Array)) {
          throw new Error("@supabase/auth-js: Wallet signMessage() API returned an recognized value");
        }
        signature = maybeSignature;
      }
    }
    try {
      const { data, error } = await _request(this.fetch, "POST", `${this.url}/token?grant_type=web3`, {
        headers: this.headers,
        body: Object.assign({ chain: "solana", message, signature: bytesToBase64URL(signature) }, ((_m = credentials.options) === null || _m === void 0 ? void 0 : _m.captchaToken) ? { gotrue_meta_security: { captcha_token: (_o = credentials.options) === null || _o === void 0 ? void 0 : _o.captchaToken } } : null),
        xform: _sessionResponse
      });
      if (error) {
        throw error;
      }
      if (!data || !data.session || !data.user) {
        const invalidTokenError = new AuthInvalidTokenResponseError();
        return this._returnResult({ data: { user: null, session: null }, error: invalidTokenError });
      }
      if (data.session) {
        await this._saveSession(data.session);
        await this._notifyAllSubscribers("SIGNED_IN", data.session);
      }
      return this._returnResult({ data: Object.assign({}, data), error });
    } catch (error) {
      if (isAuthError(error)) {
        return this._returnResult({ data: { user: null, session: null }, error });
      }
      throw error;
    }
  }
  async _exchangeCodeForSession(authCode, options2) {
    const hasExplicitFlowId = (options2 === null || options2 === void 0 ? void 0 : options2.flowId) != null;
    const requestedFlowId = hasExplicitFlowId ? validatePKCEFlowId(options2 === null || options2 === void 0 ? void 0 : options2.flowId) : isBrowser() ? validatePKCEFlowId(parseParametersFromURL(window.location.href)[PKCE_FLOW_ID_PARAM]) : null;
    if (hasExplicitFlowId && !requestedFlowId) {
      this._debug("#_exchangeCodeForSession()", "provided flowId is not a valid flow id", options2 === null || options2 === void 0 ? void 0 : options2.flowId);
    }
    const { verifier: storageItem, flowId } = hasExplicitFlowId && !requestedFlowId ? { verifier: null, flowId: null } : await retrievePKCEVerifier(this.storage, this.storageKey, requestedFlowId);
    const [codeVerifier, redirectType] = (storageItem !== null && storageItem !== void 0 ? storageItem : "").split("/");
    try {
      if (!codeVerifier && this.flowType === "pkce") {
        throw new AuthPKCECodeVerifierMissingError();
      }
      const { data, error } = await _request(this.fetch, "POST", `${this.url}/token?grant_type=pkce`, {
        headers: this.headers,
        body: {
          auth_code: authCode,
          code_verifier: codeVerifier
        },
        xform: _sessionResponse
      });
      await removePKCEVerifier(this.storage, this.storageKey, flowId);
      if (error) {
        throw error;
      }
      if (!data || !data.session || !data.user) {
        const invalidTokenError = new AuthInvalidTokenResponseError();
        return this._returnResult({
          data: { user: null, session: null, redirectType: null },
          error: invalidTokenError
        });
      }
      if (data.session) {
        await this._saveSession(data.session);
        await this._notifyAllSubscribers(redirectType === "recovery" ? "PASSWORD_RECOVERY" : "SIGNED_IN", data.session);
      }
      return this._returnResult({ data: Object.assign(Object.assign({}, data), { redirectType: redirectType !== null && redirectType !== void 0 ? redirectType : null }), error });
    } catch (error) {
      await removePKCEVerifier(this.storage, this.storageKey, flowId);
      if (isAuthError(error)) {
        return this._returnResult({
          data: { user: null, session: null, redirectType: null },
          error
        });
      }
      throw error;
    }
  }
  /**
   * Allows signing in with an OIDC ID token. The authentication provider used
   * should be enabled and configured.
   *
   * @category Auth
   *
   * @remarks
   * - Use an ID token to sign in.
   * - Especially useful when implementing sign in using native platform dialogs in mobile or desktop apps using Sign in with Apple or Sign in with Google on iOS and Android.
   * - You can also use Google's [One Tap](https://developers.google.com/identity/gsi/web/guides/display-google-one-tap) and [Automatic sign-in](https://developers.google.com/identity/gsi/web/guides/automatic-sign-in-sign-out) via this API.
   *
   * @example Sign In using ID Token
   * ```js
   * const { data, error } = await supabase.auth.signInWithIdToken({
   *   provider: 'google',
   *   token: 'your-id-token'
   * })
   * ```
   *
   * @exampleResponse Sign In using ID Token
   * ```json
   * {
   *   "data": {
   *     "user": {
   *       "id": "11111111-1111-1111-1111-111111111111",
   *       "aud": "authenticated",
   *       "role": "authenticated",
   *       "last_sign_in_at": "2024-01-01T00:00:00Z",
   *       "app_metadata": {
   *         ...
   *       },
   *       "user_metadata": {
   *         ...
   *       },
   *       "identities": [
   *         {
   *           "identity_id": "22222222-2222-2222-2222-222222222222",
   *           "provider": "google",
   *         }
   *       ],
   *       "created_at": "2024-01-01T00:00:00Z",
   *       "updated_at": "2024-01-01T00:00:00Z",
   *     },
   *     "session": {
   *       "access_token": "<ACCESS_TOKEN>",
   *       "token_type": "bearer",
   *       "expires_in": 3600,
   *       "expires_at": 1700000000,
   *       "refresh_token": "<REFRESH_TOKEN>",
   *       "user": {
   *         "id": "11111111-1111-1111-1111-111111111111",
   *         "aud": "authenticated",
   *         "role": "authenticated",
   *         "last_sign_in_at": "2024-01-01T00:00:00Z",
   *         "app_metadata": {
   *           ...
   *         },
   *         "user_metadata": {
   *           ...
   *         },
   *         "identities": [
   *           {
   *             "identity_id": "22222222-2222-2222-2222-222222222222",
   *             "provider": "google",
   *           }
   *         ],
   *         "created_at": "2024-01-01T00:00:00Z",
   *         "updated_at": "2024-01-01T00:00:00Z",
   *       }
   *     }
   *   },
   *   "error": null
   * }
   * ```
   */
  async signInWithIdToken(credentials) {
    try {
      const { options: options2, provider, token, access_token, nonce } = credentials;
      const res = await _request(this.fetch, "POST", `${this.url}/token?grant_type=id_token`, {
        headers: this.headers,
        body: {
          provider,
          id_token: token,
          access_token,
          nonce,
          gotrue_meta_security: { captcha_token: options2 === null || options2 === void 0 ? void 0 : options2.captchaToken }
        },
        xform: _sessionResponse
      });
      const { data, error } = res;
      if (error) {
        return this._returnResult({ data: { user: null, session: null }, error });
      } else if (!data || !data.session || !data.user) {
        const invalidTokenError = new AuthInvalidTokenResponseError();
        return this._returnResult({ data: { user: null, session: null }, error: invalidTokenError });
      }
      if (data.session) {
        await this._saveSession(data.session);
        await this._notifyAllSubscribers("SIGNED_IN", data.session);
      }
      return this._returnResult({ data, error });
    } catch (error) {
      if (isAuthError(error)) {
        return this._returnResult({ data: { user: null, session: null }, error });
      }
      throw error;
    }
  }
  /**
   * Log in a user using magiclink or a one-time password (OTP).
   *
   * If the `{{ .ConfirmationURL }}` variable is specified in the email template, a magiclink will be sent.
   * If the `{{ .Token }}` variable is specified in the email template, an OTP will be sent.
   * If you're using phone sign-ins, only an OTP will be sent. You won't be able to send a magiclink for phone sign-ins.
   *
   * Be aware that you may get back an error message that will not distinguish
   * between the cases where the account does not exist or, that the account
   * can only be accessed via social sign-in.
   *
   * Do note that you will need to configure a Whatsapp sender on Twilio
   * if you are using phone sign in with the 'whatsapp' channel. The whatsapp
   * channel is not supported on other providers
   * at this time.
   * This method supports PKCE when an email is passed.
   *
   * @category Auth
   *
   * @remarks
   * - Requires either an email or phone number.
   * - This method is used for passwordless sign-ins where a OTP is sent to the user's email or phone number.
   * - If the user doesn't exist, `signInWithOtp()` will signup the user instead. To restrict this behavior, you can set `shouldCreateUser` in `SignInWithPasswordlessCredentials.options` to `false`.
   * - If you're using an email, you can configure whether you want the user to receive a magiclink or a OTP.
   * - If you're using phone, you can configure whether you want the user to receive a OTP.
   * - The magic link's destination URL is determined by the [`SITE_URL`](/docs/guides/auth/redirect-urls#use-wildcards-in-redirect-urls).
   * - See [redirect URLs and wildcards](/docs/guides/auth/redirect-urls#use-wildcards-in-redirect-urls) to add additional redirect URLs to your project.
   * - Magic links and OTPs share the same implementation. To send users a one-time code instead of a magic link, [modify the magic link email template](/dashboard/project/_/auth/templates) to include `{{ .Token }}` instead of `{{ .ConfirmationURL }}`.
   * - See our [Twilio Phone Auth Guide](/docs/guides/auth/phone-login?showSMSProvider=Twilio) for details about configuring WhatsApp sign in.
   *
   * @exampleDescription Sign in with email
   * The user will be sent an email which contains either a magiclink or a OTP or both. By default, a given user can only request a OTP once every 60 seconds.
   *
   * @example Sign in with email
   * ```js
   * const { data, error } = await supabase.auth.signInWithOtp({
   *   email: 'example@email.com',
   *   options: {
   *     emailRedirectTo: 'https://example.com/welcome'
   *   }
   * })
   * ```
   *
   * @exampleResponse Sign in with email
   * ```json
   * {
   *   "data": {
   *     "user": null,
   *     "session": null
   *   },
   *   "error": null
   * }
   * ```
   *
   * @exampleDescription Sign in with SMS OTP
   * The user will be sent a SMS which contains a OTP. By default, a given user can only request a OTP once every 60 seconds.
   *
   * @example Sign in with SMS OTP
   * ```js
   * const { data, error } = await supabase.auth.signInWithOtp({
   *   phone: '+13334445555',
   * })
   * ```
   *
   * @exampleDescription Sign in with WhatsApp OTP
   * The user will be sent a WhatsApp message which contains a OTP. By default, a given user can only request a OTP once every 60 seconds. Note that a user will need to have a valid WhatsApp account that is linked to Twilio in order to use this feature.
   *
   * @example Sign in with WhatsApp OTP
   * ```js
   * const { data, error } = await supabase.auth.signInWithOtp({
   *   phone: '+13334445555',
   *   options: {
   *     channel:'whatsapp',
   *   }
   * })
   * ```
   */
  async signInWithOtp(credentials) {
    var _a2, _b2, _c, _d, _f;
    let flowId = null;
    try {
      if ("email" in credentials) {
        const { email, options: options2 } = credentials;
        let codeChallenge = null;
        let codeChallengeMethod = null;
        if (this.flowType === "pkce") {
          ;
          [codeChallenge, codeChallengeMethod, flowId] = await this._getCodeChallengeAndMethod();
        }
        const { error } = await _request(this.fetch, "POST", `${this.url}/otp`, {
          headers: this.headers,
          body: {
            email,
            data: (_a2 = options2 === null || options2 === void 0 ? void 0 : options2.data) !== null && _a2 !== void 0 ? _a2 : {},
            create_user: (_b2 = options2 === null || options2 === void 0 ? void 0 : options2.shouldCreateUser) !== null && _b2 !== void 0 ? _b2 : true,
            gotrue_meta_security: { captcha_token: options2 === null || options2 === void 0 ? void 0 : options2.captchaToken },
            code_challenge: codeChallenge,
            code_challenge_method: codeChallengeMethod
          },
          redirectTo: this._maybeAppendFlowIdToRedirect(options2 === null || options2 === void 0 ? void 0 : options2.emailRedirectTo, flowId)
        });
        return this._returnResult({ data: { user: null, session: null }, error });
      }
      if ("phone" in credentials) {
        const { phone, options: options2 } = credentials;
        const { data, error } = await _request(this.fetch, "POST", `${this.url}/otp`, {
          headers: this.headers,
          body: {
            phone,
            data: (_c = options2 === null || options2 === void 0 ? void 0 : options2.data) !== null && _c !== void 0 ? _c : {},
            create_user: (_d = options2 === null || options2 === void 0 ? void 0 : options2.shouldCreateUser) !== null && _d !== void 0 ? _d : true,
            gotrue_meta_security: { captcha_token: options2 === null || options2 === void 0 ? void 0 : options2.captchaToken },
            channel: (_f = options2 === null || options2 === void 0 ? void 0 : options2.channel) !== null && _f !== void 0 ? _f : "sms"
          }
        });
        return this._returnResult({
          data: { user: null, session: null, messageId: data === null || data === void 0 ? void 0 : data.message_id },
          error
        });
      }
      throw new AuthInvalidCredentialsError("You must provide either an email or phone number.");
    } catch (error) {
      await removePKCEVerifier(this.storage, this.storageKey, flowId);
      if (isAuthError(error)) {
        return this._returnResult({ data: { user: null, session: null }, error });
      }
      throw error;
    }
  }
  /**
   * Log in a user given a User supplied OTP or TokenHash received through mobile or email.
   *
   * @category Auth
   *
   * @remarks
   * - The `verifyOtp` method takes in different verification types.
   * - If a phone number is used, the type can either be:
   *   1. `sms` – Used when verifying a one-time password (OTP) sent via SMS during sign-up or sign-in.
   *   2. `phone_change` – Used when verifying an OTP sent to a new phone number during a phone number update process.
   * - If an email address is used, the type can be one of the following (note: `signup` and `magiclink` types are deprecated):
   *   1. `email` – Used when verifying an OTP sent to the user's email during sign-up or sign-in.
   *   2. `recovery` – Used when verifying an OTP sent for account recovery, typically after a password reset request.
   *   3. `invite` – Used when verifying an OTP sent as part of an invitation to join a project or organization.
   *   4. `email_change` – Used when verifying an OTP sent to a new email address during an email update process.
   * - The verification type used should be determined based on the corresponding auth method called before `verifyOtp` to sign up / sign-in a user.
   * - The `TokenHash` is contained in the [email templates](/docs/guides/auth/auth-email-templates) and can be used to sign in.  You may wish to use the hash for the PKCE flow for Server Side Auth. Read [the Password-based Auth guide](/docs/guides/auth/passwords) for more details.
   *
   * @example Verify Signup One-Time Password (OTP)
   * ```js
   * const { data, error } = await supabase.auth.verifyOtp({ email, token, type: 'email'})
   * ```
   *
   * @exampleResponse Verify Signup One-Time Password (OTP)
   * ```json
   * {
   *   "data": {
   *     "user": {
   *       "id": "11111111-1111-1111-1111-111111111111",
   *       "aud": "authenticated",
   *       "role": "authenticated",
   *       "email": "example@email.com",
   *       "email_confirmed_at": "2024-01-01T00:00:00Z",
   *       "phone": "",
   *       "confirmed_at": "2024-01-01T00:00:00Z",
   *       "recovery_sent_at": "2024-01-01T00:00:00Z",
   *       "last_sign_in_at": "2024-01-01T00:00:00Z",
   *       "app_metadata": {
   *         "provider": "email",
   *         "providers": [
   *           "email"
   *         ]
   *       },
   *       "user_metadata": {
   *         "email": "example@email.com",
   *         "email_verified": false,
   *         "phone_verified": false,
   *         "sub": "11111111-1111-1111-1111-111111111111"
   *       },
   *       "identities": [
   *         {
   *           "identity_id": "22222222-2222-2222-2222-222222222222",
   *           "id": "11111111-1111-1111-1111-111111111111",
   *           "user_id": "11111111-1111-1111-1111-111111111111",
   *           "identity_data": {
   *             "email": "example@email.com",
   *             "email_verified": false,
   *             "phone_verified": false,
   *             "sub": "11111111-1111-1111-1111-111111111111"
   *           },
   *           "provider": "email",
   *           "last_sign_in_at": "2024-01-01T00:00:00Z",
   *           "created_at": "2024-01-01T00:00:00Z",
   *           "updated_at": "2024-01-01T00:00:00Z",
   *           "email": "example@email.com"
   *         }
   *       ],
   *       "created_at": "2024-01-01T00:00:00Z",
   *       "updated_at": "2024-01-01T00:00:00Z",
   *       "is_anonymous": false
   *     },
   *     "session": {
   *       "access_token": "<ACCESS_TOKEN>",
   *       "token_type": "bearer",
   *       "expires_in": 3600,
   *       "expires_at": 1700000000,
   *       "refresh_token": "<REFRESH_TOKEN>",
   *       "user": {
   *         "id": "11111111-1111-1111-1111-111111111111",
   *         "aud": "authenticated",
   *         "role": "authenticated",
   *         "email": "example@email.com",
   *         "email_confirmed_at": "2024-01-01T00:00:00Z",
   *         "phone": "",
   *         "confirmed_at": "2024-01-01T00:00:00Z",
   *         "recovery_sent_at": "2024-01-01T00:00:00Z",
   *         "last_sign_in_at": "2024-01-01T00:00:00Z",
   *         "app_metadata": {
   *           "provider": "email",
   *           "providers": [
   *             "email"
   *           ]
   *         },
   *         "user_metadata": {
   *           "email": "example@email.com",
   *           "email_verified": false,
   *           "phone_verified": false,
   *           "sub": "11111111-1111-1111-1111-111111111111"
   *         },
   *         "identities": [
   *           {
   *             "identity_id": "22222222-2222-2222-2222-222222222222",
   *             "id": "11111111-1111-1111-1111-111111111111",
   *             "user_id": "11111111-1111-1111-1111-111111111111",
   *             "identity_data": {
   *               "email": "example@email.com",
   *               "email_verified": false,
   *               "phone_verified": false,
   *               "sub": "11111111-1111-1111-1111-111111111111"
   *             },
   *             "provider": "email",
   *             "last_sign_in_at": "2024-01-01T00:00:00Z",
   *             "created_at": "2024-01-01T00:00:00Z",
   *             "updated_at": "2024-01-01T00:00:00Z",
   *             "email": "example@email.com"
   *           }
   *         ],
   *         "created_at": "2024-01-01T00:00:00Z",
   *         "updated_at": "2024-01-01T00:00:00Z",
   *         "is_anonymous": false
   *       }
   *     }
   *   },
   *   "error": null
   * }
   * ```
   *
   * @example Verify SMS One-Time Password (OTP)
   * ```js
   * const { data, error } = await supabase.auth.verifyOtp({ phone, token, type: 'sms'})
   * ```
   *
   * @example Verify Email Auth (Token Hash)
   * ```js
   * const { data, error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: 'email'})
   * ```
   */
  async verifyOtp(params) {
    var _a2, _b2;
    try {
      let redirectTo = void 0;
      let captchaToken = void 0;
      if ("options" in params) {
        redirectTo = (_a2 = params.options) === null || _a2 === void 0 ? void 0 : _a2.redirectTo;
        captchaToken = (_b2 = params.options) === null || _b2 === void 0 ? void 0 : _b2.captchaToken;
      }
      const { data, error } = await _request(this.fetch, "POST", `${this.url}/verify`, {
        headers: this.headers,
        body: Object.assign(Object.assign({}, params), { gotrue_meta_security: { captcha_token: captchaToken } }),
        redirectTo,
        xform: _sessionResponse
      });
      if (error) {
        throw error;
      }
      if (!data) {
        const tokenVerificationError = new Error("An error occurred on token verification.");
        throw tokenVerificationError;
      }
      const session = data.session;
      const user = data.user;
      if (session === null || session === void 0 ? void 0 : session.access_token) {
        await this._saveSession(session);
        await this._notifyAllSubscribers(params.type == "recovery" ? "PASSWORD_RECOVERY" : "SIGNED_IN", session);
      }
      return this._returnResult({ data: { user, session }, error: null });
    } catch (error) {
      if (isAuthError(error)) {
        return this._returnResult({ data: { user: null, session: null }, error });
      }
      throw error;
    }
  }
  /**
   * Attempts a single-sign on using an enterprise Identity Provider. A
   * successful SSO attempt will redirect the current page to the identity
   * provider authorization page. The redirect URL is implementation and SSO
   * protocol specific.
   *
   * You can use it by providing a SSO domain. Typically you can extract this
   * domain by asking users for their email address. If this domain is
   * registered on the Auth instance the redirect will use that organization's
   * currently active SSO Identity Provider for the login.
   *
   * If you have built an organization-specific login page, you can use the
   * organization's SSO Identity Provider UUID directly instead.
   *
   * @category Auth
   *
   * @remarks
   * - Before you can call this method you need to [establish a connection](/docs/guides/auth/sso/auth-sso-saml#managing-saml-20-connections) to an identity provider. Use the [CLI commands](/docs/reference/cli/supabase-sso) to do this.
   * - If you've associated an email domain to the identity provider, you can use the `domain` property to start a sign-in flow.
   * - In case you need to use a different way to start the authentication flow with an identity provider, you can use the `providerId` property. For example:
   *     - Mapping specific user email addresses with an identity provider.
   *     - Using different hints to identity the identity provider to be used by the user, like a company-specific page, IP address or other tracking information.
   *
   * @example Sign in with email domain
   * ```js
   *   // You can extract the user's email domain and use it to trigger the
   *   // authentication flow with the correct identity provider.
   *
   *   const { data, error } = await supabase.auth.signInWithSSO({
   *     domain: 'company.com'
   *   })
   *
   *   if (data?.url) {
   *     // redirect the user to the identity provider's authentication flow
   *     window.location.href = data.url
   *   }
   * ```
   *
   * @example Sign in with provider UUID
   * ```js
   *   // Useful when you need to map a user's sign in request according
   *   // to different rules that can't use email domains.
   *
   *   const { data, error } = await supabase.auth.signInWithSSO({
   *     providerId: '21648a9d-8d5a-4555-a9d1-d6375dc14e92'
   *   })
   *
   *   if (data?.url) {
   *     // redirect the user to the identity provider's authentication flow
   *     window.location.href = data.url
   *   }
   * ```
   */
  async signInWithSSO(params) {
    var _a2, _b2, _c, _d;
    let flowId = null;
    try {
      let codeChallenge = null;
      let codeChallengeMethod = null;
      if (this.flowType === "pkce") {
        ;
        [codeChallenge, codeChallengeMethod, flowId] = await this._getCodeChallengeAndMethod();
      }
      const result = await _request(this.fetch, "POST", `${this.url}/sso`, {
        body: Object.assign(Object.assign(Object.assign(Object.assign(Object.assign({}, "providerId" in params ? { provider_id: params.providerId } : null), "domain" in params ? { domain: params.domain } : null), { redirect_to: this._maybeAppendFlowIdToRedirect((_a2 = params.options) === null || _a2 === void 0 ? void 0 : _a2.redirectTo, flowId) }), ((_b2 = params === null || params === void 0 ? void 0 : params.options) === null || _b2 === void 0 ? void 0 : _b2.captchaToken) ? { gotrue_meta_security: { captcha_token: params.options.captchaToken } } : null), { skip_http_redirect: true, code_challenge: codeChallenge, code_challenge_method: codeChallengeMethod }),
        headers: this.headers,
        xform: _ssoResponse
      });
      if (((_c = result.data) === null || _c === void 0 ? void 0 : _c.url) && isBrowser() && !((_d = params.options) === null || _d === void 0 ? void 0 : _d.skipBrowserRedirect)) {
        window.location.assign(result.data.url);
      }
      return this._returnResult(result);
    } catch (error) {
      await removePKCEVerifier(this.storage, this.storageKey, flowId);
      if (isAuthError(error)) {
        return this._returnResult({ data: null, error });
      }
      throw error;
    }
  }
  /**
   * Sends a reauthentication OTP to the user's email or phone number.
   * Requires the user to be signed-in.
   *
   * @category Auth
   *
   * @remarks
   * - This method is used together with `updateUser()` when a user's password needs to be updated.
   * - If you require your user to reauthenticate before updating their password, you need to enable the **Secure password change** option in your [project's email provider settings](/dashboard/project/_/auth/providers).
   * - A user is only require to reauthenticate before updating their password if **Secure password change** is enabled and the user **hasn't recently signed in**. A user is deemed recently signed in if the session was created in the last 24 hours.
   * - This method will send a nonce to the user's email. If the user doesn't have a confirmed email address, the method will send the nonce to the user's confirmed phone number instead.
   * - After receiving the OTP, include it as the `nonce` in your `updateUser()` call to finalize the password change.
   *
   * @exampleDescription Send reauthentication nonce
   * Sends a reauthentication nonce to the user's email or phone number.
   *
   * @example Send reauthentication nonce
   * ```js
   * const { error } = await supabase.auth.reauthenticate()
   * ```
   */
  async reauthenticate() {
    await this.initializePromise;
    if (this.lock != null) {
      return await this._acquireLock(this.lockAcquireTimeout, async () => {
        return await this._reauthenticate();
      });
    }
    return await this._reauthenticate();
  }
  async _reauthenticate() {
    try {
      return await this._useSession(async (result) => {
        const { data: { session }, error: sessionError } = result;
        if (sessionError)
          throw sessionError;
        if (!session)
          throw new AuthSessionMissingError();
        const { error } = await _request(this.fetch, "GET", `${this.url}/reauthenticate`, {
          headers: this.headers,
          jwt: session.access_token
        });
        return this._returnResult({ data: { user: null, session: null }, error });
      });
    } catch (error) {
      if (isAuthError(error)) {
        return this._returnResult({ data: { user: null, session: null }, error });
      }
      throw error;
    }
  }
  /**
   * Resends an existing signup confirmation email, email change email, SMS OTP or phone change OTP.
   *
   * @category Auth
   *
   * @remarks
   * - Resends a signup confirmation, email change or phone change email to the user.
   * - Passwordless sign-ins can be resent by calling the `signInWithOtp()` method again.
   * - Password recovery emails can be resent by calling the `resetPasswordForEmail()` method again.
   * - This method will only resend an email or phone OTP to the user if there was an initial signup, email change or phone change request being made(note: For existing users signing in with OTP, you should use `signInWithOtp()` again to resend the OTP).
   * - You can specify a redirect url when you resend an email link using the `emailRedirectTo` option.
   *
   * @exampleDescription Resend an email signup confirmation
   * Resends the email signup confirmation to the user
   *
   * @example Resend an email signup confirmation
   * ```js
   * const { error } = await supabase.auth.resend({
   *   type: 'signup',
   *   email: 'email@example.com',
   *   options: {
   *     emailRedirectTo: 'https://example.com/welcome'
   *   }
   * })
   * ```
   *
   * @exampleDescription Resend a phone signup confirmation
   * Resends the phone signup confirmation email to the user
   *
   * @example Resend a phone signup confirmation
   * ```js
   * const { error } = await supabase.auth.resend({
   *   type: 'sms',
   *   phone: '1234567890'
   * })
   * ```
   *
   * @exampleDescription Resend email change email
   * Resends the email change email to the user
   *
   * @example Resend email change email
   * ```js
   * const { error } = await supabase.auth.resend({
   *   type: 'email_change',
   *   email: 'email@example.com'
   * })
   * ```
   *
   * @exampleDescription Resend phone change OTP
   * Resends the phone change OTP to the user
   *
   * @example Resend phone change OTP
   * ```js
   * const { error } = await supabase.auth.resend({
   *   type: 'phone_change',
   *   phone: '1234567890'
   * })
   * ```
   */
  async resend(credentials) {
    let flowId = null;
    try {
      const endpoint = `${this.url}/resend`;
      if ("email" in credentials) {
        const { email, type, options: options2 } = credentials;
        let codeChallenge = null;
        let codeChallengeMethod = null;
        if (this.flowType === "pkce") {
          ;
          [codeChallenge, codeChallengeMethod, flowId] = await this._getCodeChallengeAndMethod();
        }
        const { error } = await _request(this.fetch, "POST", endpoint, {
          headers: this.headers,
          body: {
            email,
            type,
            gotrue_meta_security: { captcha_token: options2 === null || options2 === void 0 ? void 0 : options2.captchaToken },
            code_challenge: codeChallenge,
            code_challenge_method: codeChallengeMethod
          },
          redirectTo: this._maybeAppendFlowIdToRedirect(options2 === null || options2 === void 0 ? void 0 : options2.emailRedirectTo, flowId)
        });
        if (error) {
          await removePKCEVerifier(this.storage, this.storageKey, flowId);
        }
        return this._returnResult({ data: { user: null, session: null }, error });
      } else if ("phone" in credentials) {
        const { phone, type, options: options2 } = credentials;
        const { data, error } = await _request(this.fetch, "POST", endpoint, {
          headers: this.headers,
          body: {
            phone,
            type,
            gotrue_meta_security: { captcha_token: options2 === null || options2 === void 0 ? void 0 : options2.captchaToken }
          }
        });
        return this._returnResult({
          data: { user: null, session: null, messageId: data === null || data === void 0 ? void 0 : data.message_id },
          error
        });
      }
      throw new AuthInvalidCredentialsError("You must provide either an email or phone number and a type");
    } catch (error) {
      await removePKCEVerifier(this.storage, this.storageKey, flowId);
      if (isAuthError(error)) {
        return this._returnResult({ data: { user: null, session: null }, error });
      }
      throw error;
    }
  }
  /**
   * Returns the session, refreshing it if necessary.
   *
   * The session returned can be null if the session is not detected which can happen in the event a user is not signed-in or has logged out.
   *
   * **IMPORTANT:** This method loads values directly from the storage attached
   * to the client. If that storage is based on request cookies for example,
   * the values in it may not be authentic and therefore it's strongly advised
   * against using this method and its results in such circumstances. A warning
   * will be emitted if this is detected. Use {@link GoTrueClient.getUser} instead.
   *
   * @category Auth
   *
   * @remarks
   * - Since the introduction of [asymmetric JWT signing keys](/docs/guides/auth/signing-keys), this method is considered low-level and we encourage you to use `getClaims()` or `getUser()` instead.
   * - Retrieves the current [user session](/docs/guides/auth/sessions) from the storage medium (local storage, cookies).
   * - The session contains an access token (signed JWT), a refresh token and the user object.
   * - If the session's access token is expired or is about to expire, this method will use the refresh token to refresh the session.
   * - When using in a browser, or you've called `startAutoRefresh()` in your environment (React Native, etc.) this function always returns a valid access token without refreshing the session itself, as this is done in the background. This function returns very fast.
   * - **IMPORTANT SECURITY NOTICE:** If using an insecure storage medium, such as cookies or request headers, the user object returned by this function **must not be trusted**. Always verify the JWT using `getClaims()` or your own JWT verification library to securely establish the user's identity and access. You can also use `getUser()` to fetch the user object directly from the Auth server for this purpose.
   * - Cross-tab refresh races are handled by the GoTrue server (the rotated token from the first tab is returned to subsequent tabs via the parent-of-active mechanism), so no client-side serialization is needed.
   *
   * @example Get the session data
   * ```js
   * const { data, error } = await supabase.auth.getSession()
   * ```
   *
   * @exampleResponse Get the session data
   * ```json
   * {
   *   "data": {
   *     "session": {
   *       "access_token": "<ACCESS_TOKEN>",
   *       "token_type": "bearer",
   *       "expires_in": 3600,
   *       "expires_at": 1700000000,
   *       "refresh_token": "<REFRESH_TOKEN>",
   *       "user": {
   *         "id": "11111111-1111-1111-1111-111111111111",
   *         "aud": "authenticated",
   *         "role": "authenticated",
   *         "email": "example@email.com",
   *         "email_confirmed_at": "2024-01-01T00:00:00Z",
   *         "phone": "",
   *         "last_sign_in_at": "2024-01-01T00:00:00Z",
   *         "app_metadata": {
   *           "provider": "email",
   *           "providers": [
   *             "email"
   *           ]
   *         },
   *         "user_metadata": {
   *           "email": "example@email.com",
   *           "email_verified": false,
   *           "phone_verified": false,
   *           "sub": "11111111-1111-1111-1111-111111111111"
   *         },
   *         "identities": [
   *           {
   *             "identity_id": "22222222-2222-2222-2222-222222222222",
   *             "id": "11111111-1111-1111-1111-111111111111",
   *             "user_id": "11111111-1111-1111-1111-111111111111",
   *             "identity_data": {
   *               "email": "example@email.com",
   *               "email_verified": false,
   *               "phone_verified": false,
   *               "sub": "11111111-1111-1111-1111-111111111111"
   *             },
   *             "provider": "email",
   *             "last_sign_in_at": "2024-01-01T00:00:00Z",
   *             "created_at": "2024-01-01T00:00:00Z",
   *             "updated_at": "2024-01-01T00:00:00Z",
   *             "email": "example@email.com"
   *           }
   *         ],
   *         "created_at": "2024-01-01T00:00:00Z",
   *         "updated_at": "2024-01-01T00:00:00Z",
   *         "is_anonymous": false
   *       }
   *     }
   *   },
   *   "error": null
   * }
   * ```
   */
  async getSession() {
    await this.initializePromise;
    if (this.lock != null) {
      return await this._acquireLock(this.lockAcquireTimeout, async () => {
        return this._useSession(async (result) => {
          return result;
        });
      });
    }
    return await this._useSession(async (result) => {
      return result;
    });
  }
  /**
   * Acquires a global lock based on the storage key.
   *
   * TODO(v3): remove along with the legacy lock path. Only called when
   * `this.lock` is non-null (custom lock supplied via constructor). The
   * default lockless path bypasses this entirely.
   */
  async _acquireLock(acquireTimeout, fn) {
    this._debug("#_acquireLock", "begin", acquireTimeout);
    try {
      if (this.lockAcquired) {
        const last = this.pendingInLock.length ? this.pendingInLock[this.pendingInLock.length - 1] : Promise.resolve();
        const result = (async () => {
          await last;
          return await fn();
        })();
        this.pendingInLock.push((async () => {
          try {
            await result;
          } catch (_e) {
          }
        })());
        return result;
      }
      return await this.lock(`lock:${this.storageKey}`, acquireTimeout, async () => {
        this._debug("#_acquireLock", "lock acquired for storage key", this.storageKey);
        try {
          this.lockAcquired = true;
          const result = fn();
          this.pendingInLock.push((async () => {
            try {
              await result;
            } catch (e) {
            }
          })());
          await result;
          while (this.pendingInLock.length) {
            const waitOn = [...this.pendingInLock];
            await Promise.all(waitOn);
            this.pendingInLock.splice(0, waitOn.length);
          }
          return await result;
        } finally {
          this._debug("#_acquireLock", "lock released for storage key", this.storageKey);
          this.lockAcquired = false;
        }
      });
    } finally {
      this._debug("#_acquireLock", "end");
    }
  }
  /**
   * Use instead of {@link GoTrueClient.getSession} inside the library. Loads the session
   * via `__loadSession` (which may trigger a refresh if the access token is
   * within the expiry margin) and runs `fn` with the result.
   */
  async _useSession(fn) {
    this._debug("#_useSession", "begin");
    try {
      const result = await this.__loadSession();
      return await fn(result);
    } finally {
      this._debug("#_useSession", "end");
    }
  }
  /**
   * NEVER USE DIRECTLY!
   *
   * Always use `_useSession`.
   */
  async __loadSession() {
    this._debug("#__loadSession()", "begin");
    if (this.lock != null && !this.lockAcquired) {
      this._debug("#__loadSession()", "used outside of an acquired lock!", new Error().stack);
    }
    try {
      let currentSession = null;
      const maybeSession = await getItemAsync(this.storage, this.storageKey);
      this._debug("#getSession()", "session from storage", maybeSession);
      if (maybeSession !== null) {
        if (this._isValidSession(maybeSession)) {
          currentSession = maybeSession;
        } else {
          this._debug("#getSession()", "session from storage is not valid");
          await this._removeSession();
        }
      }
      if (!currentSession) {
        return { data: { session: null }, error: null };
      }
      const hasExpired = currentSession.expires_at ? currentSession.expires_at * 1e3 - Date.now() < EXPIRY_MARGIN_MS : false;
      this._debug("#__loadSession()", `session has${hasExpired ? "" : " not"} expired`, "expires_at", currentSession.expires_at);
      if (!hasExpired) {
        return { data: { session: await this._hydrateSessionUser(currentSession) }, error: null };
      }
      const { data: session, error } = await this._callRefreshToken(currentSession.refresh_token);
      if (error) {
        const stored = await getItemAsync(this.storage, this.storageKey);
        if (stored && this._isValidSession(stored) && stored.expires_at && stored.expires_at * 1e3 > Date.now()) {
          return this._returnResult({
            data: { session: await this._hydrateSessionUser(stored) },
            error: null
          });
        }
        return this._returnResult({ data: { session: null }, error });
      }
      return this._returnResult({ data: { session }, error: null });
    } finally {
      this._debug("#__loadSession()", "end");
    }
  }
  /**
   * Completes a session read back from storage so it matches what callers of
   * `getSession()` expect: fills in `session.user` from `userStorage` when the
   * client keeps the user in split storage, and wraps the user in the
   * insecure-access warning proxy on the server.
   */
  async _hydrateSessionUser(session) {
    if (this.userStorage) {
      const maybeUser = await getItemAsync(this.userStorage, this.storageKey + "-user");
      session.user = (maybeUser === null || maybeUser === void 0 ? void 0 : maybeUser.user) ? maybeUser.user : userNotAvailableProxy();
    }
    if (this.storage.isServer && session.user && !session.user.__isUserNotAvailableProxy) {
      const suppressWarningRef = { value: this.suppressGetSessionWarning };
      session.user = insecureUserWarningProxy(session.user, suppressWarningRef);
      if (suppressWarningRef.value) {
        this.suppressGetSessionWarning = true;
      }
    }
    return session;
  }
  /**
   * Gets the current user details if there is an existing session. This method
   * performs a network request to the Supabase Auth server, so the returned
   * value is authentic and can be used to base authorization rules on.
   *
   * @param jwt Takes in an optional access token JWT. If no JWT is provided, the JWT from the current session is used.
   *
   * @category Auth
   *
   * @remarks
   * - This method fetches the user object from the database instead of local session.
   * - This method is useful for checking if the user is authorized because it validates the user's access token JWT on the server.
   * - Should always be used when checking for user authorization on the server. On the client, you can instead use `getSession().session.user` for faster results. `getSession` is insecure on the server.
   *
   * @example Get the logged in user with the current existing session
   * ```js
   * const { data: { user } } = await supabase.auth.getUser()
   * ```
   *
   * @exampleResponse Get the logged in user with the current existing session
   * ```json
   * {
   *   "data": {
   *     "user": {
   *       "id": "11111111-1111-1111-1111-111111111111",
   *       "aud": "authenticated",
   *       "role": "authenticated",
   *       "email": "example@email.com",
   *       "email_confirmed_at": "2024-01-01T00:00:00Z",
   *       "phone": "",
   *       "confirmed_at": "2024-01-01T00:00:00Z",
   *       "last_sign_in_at": "2024-01-01T00:00:00Z",
   *       "app_metadata": {
   *         "provider": "email",
   *         "providers": [
   *           "email"
   *         ]
   *       },
   *       "user_metadata": {
   *         "email": "example@email.com",
   *         "email_verified": false,
   *         "phone_verified": false,
   *         "sub": "11111111-1111-1111-1111-111111111111"
   *       },
   *       "identities": [
   *         {
   *           "identity_id": "22222222-2222-2222-2222-222222222222",
   *           "id": "11111111-1111-1111-1111-111111111111",
   *           "user_id": "11111111-1111-1111-1111-111111111111",
   *           "identity_data": {
   *             "email": "example@email.com",
   *             "email_verified": false,
   *             "phone_verified": false,
   *             "sub": "11111111-1111-1111-1111-111111111111"
   *           },
   *           "provider": "email",
   *           "last_sign_in_at": "2024-01-01T00:00:00Z",
   *           "created_at": "2024-01-01T00:00:00Z",
   *           "updated_at": "2024-01-01T00:00:00Z",
   *           "email": "example@email.com"
   *         }
   *       ],
   *       "created_at": "2024-01-01T00:00:00Z",
   *       "updated_at": "2024-01-01T00:00:00Z",
   *       "is_anonymous": false
   *     }
   *   },
   *   "error": null
   * }
   * ```
   *
   * @example Get the logged in user with a custom access token jwt
   * ```js
   * const { data: { user } } = await supabase.auth.getUser(jwt)
   * ```
   */
  async getUser(jwt) {
    if (jwt) {
      return await this._getUser(jwt);
    }
    await this.initializePromise;
    let result;
    if (this.lock != null) {
      result = await this._acquireLock(this.lockAcquireTimeout, async () => {
        return await this._getUser();
      });
    } else {
      result = await this._getUser();
    }
    if (result.data.user) {
      this.suppressGetSessionWarning = true;
    }
    return result;
  }
  async _getUser(jwt) {
    try {
      if (jwt) {
        return await _request(this.fetch, "GET", `${this.url}/user`, {
          headers: this.headers,
          jwt,
          xform: _userResponse
        });
      }
      return await this._useSession(async (result) => {
        var _a2, _b2, _c;
        const { data, error } = result;
        if (error) {
          throw error;
        }
        if (!((_a2 = data.session) === null || _a2 === void 0 ? void 0 : _a2.access_token) && !this.hasCustomAuthorizationHeader) {
          return { data: { user: null }, error: new AuthSessionMissingError() };
        }
        return await _request(this.fetch, "GET", `${this.url}/user`, {
          headers: this.headers,
          jwt: (_c = (_b2 = data.session) === null || _b2 === void 0 ? void 0 : _b2.access_token) !== null && _c !== void 0 ? _c : void 0,
          xform: _userResponse
        });
      });
    } catch (error) {
      if (isAuthError(error)) {
        if (isAuthSessionMissingError(error)) {
          await this._removeSession();
        }
        return this._returnResult({ data: { user: null }, error });
      }
      throw error;
    }
  }
  /**
   * Updates user data for a logged in user.
   *
   * @category Auth
   *
   * @remarks
   * - In order to use the `updateUser()` method, the user needs to be signed in first.
   * - By default, email updates sends a confirmation link to both the user's current and new email.
   * To only send a confirmation link to the user's new email, disable **Secure email change** in your project's [email auth provider settings](/dashboard/project/_/auth/providers).
   *
   * @exampleDescription Update the email for an authenticated user
   * Sends a "Confirm Email Change" email to the new address. If **Secure Email Change** is enabled (default), confirmation is also required from the **old email** before the change is applied. To skip dual confirmation and apply the change after only the new email is verified, disable **Secure Email Change** in the [Email Auth Provider settings](/dashboard/project/_/auth/providers?provider=Email).
   *
   * @example Update the email for an authenticated user
   * ```js
   * const { data, error } = await supabase.auth.updateUser({
   *   email: 'new@email.com'
   * })
   * ```
   *
   * @exampleResponse Update the email for an authenticated user
   * ```json
   * {
   *   "data": {
   *     "user": {
   *       "id": "11111111-1111-1111-1111-111111111111",
   *       "aud": "authenticated",
   *       "role": "authenticated",
   *       "email": "example@email.com",
   *       "email_confirmed_at": "2024-01-01T00:00:00Z",
   *       "phone": "",
   *       "confirmed_at": "2024-01-01T00:00:00Z",
   *       "new_email": "new@email.com",
   *       "email_change_sent_at": "2024-01-01T00:00:00Z",
   *       "last_sign_in_at": "2024-01-01T00:00:00Z",
   *       "app_metadata": {
   *         "provider": "email",
   *         "providers": [
   *           "email"
   *         ]
   *       },
   *       "user_metadata": {
   *         "email": "example@email.com",
   *         "email_verified": false,
   *         "phone_verified": false,
   *         "sub": "11111111-1111-1111-1111-111111111111"
   *       },
   *       "identities": [
   *         {
   *           "identity_id": "22222222-2222-2222-2222-222222222222",
   *           "id": "11111111-1111-1111-1111-111111111111",
   *           "user_id": "11111111-1111-1111-1111-111111111111",
   *           "identity_data": {
   *             "email": "example@email.com",
   *             "email_verified": false,
   *             "phone_verified": false,
   *             "sub": "11111111-1111-1111-1111-111111111111"
   *           },
   *           "provider": "email",
   *           "last_sign_in_at": "2024-01-01T00:00:00Z",
   *           "created_at": "2024-01-01T00:00:00Z",
   *           "updated_at": "2024-01-01T00:00:00Z",
   *           "email": "example@email.com"
   *         }
   *       ],
   *       "created_at": "2024-01-01T00:00:00Z",
   *       "updated_at": "2024-01-01T00:00:00Z",
   *       "is_anonymous": false
   *     }
   *   },
   *   "error": null
   * }
   * ```
   *
   * @exampleDescription Update the phone number for an authenticated user
   * Sends a one-time password (OTP) to the new phone number.
   *
   * @example Update the phone number for an authenticated user
   * ```js
   * const { data, error } = await supabase.auth.updateUser({
   *   phone: '123456789'
   * })
   * ```
   *
   * @example Update the password for an authenticated user
   * ```js
   * const { data, error } = await supabase.auth.updateUser({
   *   password: 'new password'
   * })
   * ```
   *
   * @exampleDescription Update the user's metadata
   * Updates the user's custom metadata.
   *
   * **Note**: The `data` field maps to the `auth.users.raw_user_meta_data` column in your Supabase database. When calling `getUser()`, the data will be available as `user.user_metadata`.
   *
   * @example Update the user's metadata
   * ```js
   * const { data, error } = await supabase.auth.updateUser({
   *   data: { hello: 'world' }
   * })
   * ```
   *
   * @exampleDescription Update the user's password with a nonce
   * If **Secure password change** is enabled in your [project's email provider settings](/dashboard/project/_/auth/providers), updating the user's password would require a nonce if the user **hasn't recently signed in**. The nonce is sent to the user's email or phone number. A user is deemed recently signed in if the session was created in the last 24 hours.
   *
   * @example Update the user's password with a nonce
   * ```js
   * const { data, error } = await supabase.auth.updateUser({
   *   password: 'new password',
   *   nonce: '123456'
   * })
   * ```
   */
  async updateUser(attributes, options2 = {}) {
    await this.initializePromise;
    if (this.lock != null) {
      return await this._acquireLock(this.lockAcquireTimeout, async () => {
        return await this._updateUser(attributes, options2);
      });
    }
    return await this._updateUser(attributes, options2);
  }
  async _updateUser(attributes, options2 = {}) {
    let flowId = null;
    try {
      return await this._useSession(async (result) => {
        const { data: sessionData, error: sessionError } = result;
        if (sessionError) {
          throw sessionError;
        }
        if (!sessionData.session) {
          throw new AuthSessionMissingError();
        }
        const session = sessionData.session;
        let codeChallenge = null;
        let codeChallengeMethod = null;
        if (this.flowType === "pkce" && attributes.email != null) {
          ;
          [codeChallenge, codeChallengeMethod, flowId] = await this._getCodeChallengeAndMethod();
        }
        const { data, error: userError } = await _request(this.fetch, "PUT", `${this.url}/user`, {
          headers: this.headers,
          redirectTo: this._maybeAppendFlowIdToRedirect(options2 === null || options2 === void 0 ? void 0 : options2.emailRedirectTo, flowId),
          body: Object.assign(Object.assign({}, attributes), { code_challenge: codeChallenge, code_challenge_method: codeChallengeMethod }),
          jwt: session.access_token,
          xform: _userResponse
        });
        if (userError) {
          throw userError;
        }
        session.user = data.user;
        await this._saveSession(session);
        await this._notifyAllSubscribers("USER_UPDATED", session);
        return this._returnResult({ data: { user: session.user }, error: null });
      });
    } catch (error) {
      await removePKCEVerifier(this.storage, this.storageKey, flowId);
      if (isAuthError(error)) {
        return this._returnResult({ data: { user: null }, error });
      }
      throw error;
    }
  }
  /**
   * Sets the session data from the current session. If the current session is expired, setSession will take care of refreshing it to obtain a new session.
   * If the refresh token or access token in the current session is invalid, an error will be thrown.
   * @param currentSession The current session that minimally contains an access token and refresh token.
   *
   * @category Auth
   *
   * @remarks
   * - This method sets the session using an `access_token` and `refresh_token`.
   * - If successful, a `SIGNED_IN` event is emitted.
   *
   * @exampleDescription Set the session
   * Sets the session data from an access_token and refresh_token, then returns an auth response or error.
   *
   * @example Set the session
   * ```js
   *   const { data, error } = await supabase.auth.setSession({
   *     access_token,
   *     refresh_token
   *   })
   * ```
   *
   * @exampleResponse Set the session
   * ```json
   * {
   *   "data": {
   *     "user": {
   *       "id": "11111111-1111-1111-1111-111111111111",
   *       "aud": "authenticated",
   *       "role": "authenticated",
   *       "email": "example@email.com",
   *       "email_confirmed_at": "2024-01-01T00:00:00Z",
   *       "phone": "",
   *       "confirmed_at": "2024-01-01T00:00:00Z",
   *       "last_sign_in_at": "2024-01-01T00:00:00Z",
   *       "app_metadata": {
   *         "provider": "email",
   *         "providers": [
   *           "email"
   *         ]
   *       },
   *       "user_metadata": {
   *         "email": "example@email.com",
   *         "email_verified": false,
   *         "phone_verified": false,
   *         "sub": "11111111-1111-1111-1111-111111111111"
   *       },
   *       "identities": [
   *         {
   *           "identity_id": "22222222-2222-2222-2222-222222222222",
   *           "id": "11111111-1111-1111-1111-111111111111",
   *           "user_id": "11111111-1111-1111-1111-111111111111",
   *           "identity_data": {
   *             "email": "example@email.com",
   *             "email_verified": false,
   *             "phone_verified": false,
   *             "sub": "11111111-1111-1111-1111-111111111111"
   *           },
   *           "provider": "email",
   *           "last_sign_in_at": "2024-01-01T00:00:00Z",
   *           "created_at": "2024-01-01T00:00:00Z",
   *           "updated_at": "2024-01-01T00:00:00Z",
   *           "email": "example@email.com"
   *         }
   *       ],
   *       "created_at": "2024-01-01T00:00:00Z",
   *       "updated_at": "2024-01-01T00:00:00Z",
   *       "is_anonymous": false
   *     },
   *     "session": {
   *       "access_token": "<ACCESS_TOKEN>",
   *       "refresh_token": "<REFRESH_TOKEN>",
   *       "user": {
   *         "id": "11111111-1111-1111-1111-111111111111",
   *         "aud": "authenticated",
   *         "role": "authenticated",
   *         "email": "example@email.com",
   *         "email_confirmed_at": "2024-01-01T00:00:00Z",
   *         "phone": "",
   *         "confirmed_at": "2024-01-01T00:00:00Z",
   *         "last_sign_in_at": "11111111-1111-1111-1111-111111111111",
   *         "app_metadata": {
   *           "provider": "email",
   *           "providers": [
   *             "email"
   *           ]
   *         },
   *         "user_metadata": {
   *           "email": "example@email.com",
   *           "email_verified": false,
   *           "phone_verified": false,
   *           "sub": "11111111-1111-1111-1111-111111111111"
   *         },
   *         "identities": [
   *           {
   *             "identity_id": "2024-01-01T00:00:00Z",
   *             "id": "11111111-1111-1111-1111-111111111111",
   *             "user_id": "11111111-1111-1111-1111-111111111111",
   *             "identity_data": {
   *               "email": "example@email.com",
   *               "email_verified": false,
   *               "phone_verified": false,
   *               "sub": "11111111-1111-1111-1111-111111111111"
   *             },
   *             "provider": "email",
   *             "last_sign_in_at": "2024-01-01T00:00:00Z",
   *             "created_at": "2024-01-01T00:00:00Z",
   *             "updated_at": "2024-01-01T00:00:00Z",
   *             "email": "example@email.com"
   *           }
   *         ],
   *         "created_at": "2024-01-01T00:00:00Z",
   *         "updated_at": "2024-01-01T00:00:00Z",
   *         "is_anonymous": false
   *       },
   *       "token_type": "bearer",
   *       "expires_in": 3500,
   *       "expires_at": 1700000000
   *     }
   *   },
   *   "error": null
   * }
   * ```
   */
  async setSession(currentSession) {
    await this.initializePromise;
    if (this.lock != null) {
      return await this._acquireLock(this.lockAcquireTimeout, async () => {
        return await this._setSession(currentSession);
      });
    }
    return await this._setSession(currentSession);
  }
  async _setSession(currentSession) {
    try {
      if (!currentSession.access_token || !currentSession.refresh_token) {
        throw new AuthSessionMissingError();
      }
      const timeNow = Date.now() / 1e3;
      let expiresAt2 = timeNow;
      let hasExpired = true;
      let session = null;
      const { payload } = decodeJWT(currentSession.access_token);
      if (payload.exp) {
        expiresAt2 = payload.exp;
        hasExpired = expiresAt2 <= timeNow;
      }
      if (hasExpired) {
        const { data: refreshedSession, error } = await this._callRefreshToken(currentSession.refresh_token);
        if (error) {
          return this._returnResult({ data: { user: null, session: null }, error });
        }
        if (!refreshedSession) {
          return { data: { user: null, session: null }, error: null };
        }
        session = refreshedSession;
      } else {
        const { data, error } = await this._getUser(currentSession.access_token);
        if (error) {
          return this._returnResult({ data: { user: null, session: null }, error });
        }
        session = {
          access_token: currentSession.access_token,
          refresh_token: currentSession.refresh_token,
          user: data.user,
          token_type: "bearer",
          expires_in: expiresAt2 - timeNow,
          expires_at: expiresAt2
        };
        await this._saveSession(session);
        await this._notifyAllSubscribers("SIGNED_IN", session);
      }
      return this._returnResult({ data: { user: session.user, session }, error: null });
    } catch (error) {
      if (isAuthError(error)) {
        return this._returnResult({ data: { session: null, user: null }, error });
      }
      throw error;
    }
  }
  /**
   * Returns a new session, regardless of expiry status.
   * Takes in an optional current session. If not passed in, then refreshSession() will attempt to retrieve it from getSession().
   * If the current session's refresh token is invalid, an error will be thrown.
   * @param currentSession The current session. If passed in, it must contain a refresh token.
   *
   * @category Auth
   *
   * @remarks
   * - This method will refresh and return a new session whether the current one is expired or not.
   *
   * @example Refresh session using the current session
   * ```js
   * const { data, error } = await supabase.auth.refreshSession()
   * const { session, user } = data
   * ```
   *
   * @exampleResponse Refresh session using the current session
   * ```json
   * {
   *   "data": {
   *     "user": {
   *       "id": "11111111-1111-1111-1111-111111111111",
   *       "aud": "authenticated",
   *       "role": "authenticated",
   *       "email": "example@email.com",
   *       "email_confirmed_at": "2024-01-01T00:00:00Z",
   *       "phone": "",
   *       "confirmed_at": "2024-01-01T00:00:00Z",
   *       "last_sign_in_at": "2024-01-01T00:00:00Z",
   *       "app_metadata": {
   *         "provider": "email",
   *         "providers": [
   *           "email"
   *         ]
   *       },
   *       "user_metadata": {
   *         "email": "example@email.com",
   *         "email_verified": false,
   *         "phone_verified": false,
   *         "sub": "11111111-1111-1111-1111-111111111111"
   *       },
   *       "identities": [
   *         {
   *           "identity_id": "22222222-2222-2222-2222-222222222222",
   *           "id": "11111111-1111-1111-1111-111111111111",
   *           "user_id": "11111111-1111-1111-1111-111111111111",
   *           "identity_data": {
   *             "email": "example@email.com",
   *             "email_verified": false,
   *             "phone_verified": false,
   *             "sub": "11111111-1111-1111-1111-111111111111"
   *           },
   *           "provider": "email",
   *           "last_sign_in_at": "2024-01-01T00:00:00Z",
   *           "created_at": "2024-01-01T00:00:00Z",
   *           "updated_at": "2024-01-01T00:00:00Z",
   *           "email": "example@email.com"
   *         }
   *       ],
   *       "created_at": "2024-01-01T00:00:00Z",
   *       "updated_at": "2024-01-01T00:00:00Z",
   *       "is_anonymous": false
   *     },
   *     "session": {
   *       "access_token": "<ACCESS_TOKEN>",
   *       "token_type": "bearer",
   *       "expires_in": 3600,
   *       "expires_at": 1700000000,
   *       "refresh_token": "<REFRESH_TOKEN>",
   *       "user": {
   *         "id": "11111111-1111-1111-1111-111111111111",
   *         "aud": "authenticated",
   *         "role": "authenticated",
   *         "email": "example@email.com",
   *         "email_confirmed_at": "2024-01-01T00:00:00Z",
   *         "phone": "",
   *         "confirmed_at": "2024-01-01T00:00:00Z",
   *         "last_sign_in_at": "2024-01-01T00:00:00Z",
   *         "app_metadata": {
   *           "provider": "email",
   *           "providers": [
   *             "email"
   *           ]
   *         },
   *         "user_metadata": {
   *           "email": "example@email.com",
   *           "email_verified": false,
   *           "phone_verified": false,
   *           "sub": "11111111-1111-1111-1111-111111111111"
   *         },
   *         "identities": [
   *           {
   *             "identity_id": "22222222-2222-2222-2222-222222222222",
   *             "id": "11111111-1111-1111-1111-111111111111",
   *             "user_id": "11111111-1111-1111-1111-111111111111",
   *             "identity_data": {
   *               "email": "example@email.com",
   *               "email_verified": false,
   *               "phone_verified": false,
   *               "sub": "11111111-1111-1111-1111-111111111111"
   *             },
   *             "provider": "email",
   *             "last_sign_in_at": "2024-01-01T00:00:00Z",
   *             "created_at": "2024-01-01T00:00:00Z",
   *             "updated_at": "2024-01-01T00:00:00Z",
   *             "email": "example@email.com"
   *           }
   *         ],
   *         "created_at": "2024-01-01T00:00:00Z",
   *         "updated_at": "2024-01-01T00:00:00Z",
   *         "is_anonymous": false
   *       }
   *     }
   *   },
   *   "error": null
   * }
   * ```
   *
   * @example Refresh session using a refresh token
   * ```js
   * const { data, error } = await supabase.auth.refreshSession({ refresh_token })
   * const { session, user } = data
   * ```
   */
  async refreshSession(currentSession) {
    await this.initializePromise;
    if (this.lock != null) {
      return await this._acquireLock(this.lockAcquireTimeout, async () => {
        return await this._refreshSession(currentSession);
      });
    }
    return await this._refreshSession(currentSession);
  }
  async _refreshSession(currentSession) {
    try {
      return await this._useSession(async (result) => {
        var _a2;
        if (!currentSession) {
          const { data, error: error2 } = result;
          if (error2) {
            throw error2;
          }
          currentSession = (_a2 = data.session) !== null && _a2 !== void 0 ? _a2 : void 0;
        }
        if (!(currentSession === null || currentSession === void 0 ? void 0 : currentSession.refresh_token)) {
          throw new AuthSessionMissingError();
        }
        const { data: session, error } = await this._callRefreshToken(currentSession.refresh_token);
        if (error) {
          return this._returnResult({ data: { user: null, session: null }, error });
        }
        if (!session) {
          return this._returnResult({ data: { user: null, session: null }, error: null });
        }
        return this._returnResult({ data: { user: session.user, session }, error: null });
      });
    } catch (error) {
      if (isAuthError(error)) {
        return this._returnResult({ data: { user: null, session: null }, error });
      }
      throw error;
    }
  }
  /**
   * Gets the session data from a URL string
   */
  async _getSessionFromURL(params, callbackUrlType) {
    var _a2;
    try {
      if (!isBrowser())
        throw new AuthImplicitGrantRedirectError("No browser detected.");
      if (params.error || params.error_description || params.error_code) {
        throw new AuthImplicitGrantRedirectError(params.error_description || "Error in URL with unspecified error_description", {
          error: params.error || "unspecified_error",
          code: params.error_code || "unspecified_code"
        });
      }
      switch (callbackUrlType) {
        case "implicit":
          if (this.flowType === "pkce") {
            throw new AuthPKCEGrantCodeExchangeError("Not a valid PKCE flow url.");
          }
          break;
        case "pkce":
          if (this.flowType === "implicit") {
            throw new AuthImplicitGrantRedirectError("Not a valid implicit grant flow url.");
          }
          break;
        default:
      }
      if (callbackUrlType === "pkce") {
        this._debug("#_initialize()", "begin", "is PKCE flow", true);
        if (!params.code)
          throw new AuthPKCEGrantCodeExchangeError("No code detected.");
        const { data: data2, error: error2 } = await this._exchangeCodeForSession(params.code, {
          flowId: params[PKCE_FLOW_ID_PARAM]
        });
        if (error2)
          throw error2;
        const url = new URL(window.location.href);
        url.searchParams.delete("code");
        url.searchParams.delete(PKCE_FLOW_ID_PARAM);
        window.history.replaceState(window.history.state, "", url.toString());
        return {
          data: { session: data2.session, redirectType: (_a2 = data2.redirectType) !== null && _a2 !== void 0 ? _a2 : null },
          error: null
        };
      }
      const { provider_token, provider_refresh_token, access_token, refresh_token, expires_in, expires_at, token_type } = params;
      if (!access_token || !expires_in || !refresh_token || !token_type) {
        throw new AuthImplicitGrantRedirectError("No session defined in URL");
      }
      const timeNow = Math.round(Date.now() / 1e3);
      const expiresIn = parseInt(expires_in);
      let expiresAt2 = timeNow + expiresIn;
      if (expires_at) {
        expiresAt2 = parseInt(expires_at);
      }
      const actuallyExpiresIn = expiresAt2 - timeNow;
      if (actuallyExpiresIn * 1e3 <= AUTO_REFRESH_TICK_DURATION_MS) {
        console.warn(`@supabase/gotrue-js: Session as retrieved from URL expires in ${actuallyExpiresIn}s, should have been closer to ${expiresIn}s`);
      }
      const issuedAt = expiresAt2 - expiresIn;
      if (timeNow - issuedAt >= 120) {
        console.warn("@supabase/gotrue-js: Session as retrieved from URL was issued over 120s ago, URL could be stale", issuedAt, expiresAt2, timeNow);
      } else if (timeNow - issuedAt < 0) {
        console.warn("@supabase/gotrue-js: Session as retrieved from URL was issued in the future? Check the device clock for skew", issuedAt, expiresAt2, timeNow);
      }
      const { data, error } = await this._getUser(access_token);
      if (error)
        throw error;
      const session = {
        provider_token,
        provider_refresh_token,
        access_token,
        expires_in: expiresIn,
        expires_at: expiresAt2,
        refresh_token,
        token_type,
        user: data.user
      };
      window.location.hash = "";
      this._debug("#_getSessionFromURL()", "clearing window.location.hash");
      return this._returnResult({ data: { session, redirectType: params.type }, error: null });
    } catch (error) {
      if (isAuthError(error)) {
        return this._returnResult({ data: { session: null, redirectType: null }, error });
      }
      throw error;
    }
  }
  /**
   * Checks if the current URL contains parameters given by an implicit oauth grant flow (https://www.rfc-editor.org/rfc/rfc6749.html#section-4.2)
   *
   * If `detectSessionInUrl` is a function, it will be called with the URL and params to determine
   * if the URL should be processed as a Supabase auth callback. This allows users to exclude
   * URLs from other OAuth providers (e.g., Facebook Login) that also return access_token in the fragment.
   */
  _isImplicitGrantCallback(params) {
    if (typeof this.detectSessionInUrl === "function") {
      return this.detectSessionInUrl(new URL(window.location.href), params);
    }
    return Boolean(params.access_token || params.error || params.error_description || params.error_code);
  }
  /**
   * Checks if the current URL and backing storage contain parameters given by a PKCE flow
   */
  async _isPKCECallback(params) {
    if (!params.code) {
      return false;
    }
    const flowId = validatePKCEFlowId(params[PKCE_FLOW_ID_PARAM]);
    if (flowId && await getItemAsync(this.storage, pkceVerifierSlotKey(this.storageKey, flowId))) {
      return true;
    }
    const currentStorageContent = await getItemAsync(this.storage, `${this.storageKey}-code-verifier`);
    return !!currentStorageContent;
  }
  /**
   * Inside a browser context, `signOut()` will remove the logged in user from the browser session
   * and log them out - removing all items from localstorage and then trigger a `"SIGNED_OUT"`
   * event.
   *
   * For server-side management, you can revoke all refresh tokens for a user by passing a user's
   * JWT through to `auth.api.signOut(JWT: string)`.
   *
   * There is no way to revoke a user's access token jwt until it expires. It is recommended to set
   * a shorter expiry on the jwt for this reason.
   *
   * `signOut` behavior depends on the selected scope:
   *
   * - `local`: The local session is removed first and a `SIGNED_OUT` event is fired, then the client
   *   makes a best-effort request to revoke the refresh token on the server. If the request fails,
   *   the client is still signed out locally and the error is returned, but the server may retain
   *   the refresh token until it expires.
   *
   * - `global`: All of the user's sessions are first invalidated on the server. Once the server
   *   acknowledges the request, the local session is cleared. If server logout fails, the local
   *   session is retained, no `SIGNED_OUT` event is triggered, and the server or network error is
   *   returned. A 401, 403, or 404 response counts as a successful sign-out.
   *
   * - `others`: All other sessions are invalidated when the server accepts the request; the
   *   current local session remains unchanged. In case of server or network failures, the error is
   *   returned. A `SIGNED_OUT` event is never triggered, regardless of the outcome.
   *
   * **Warning:** the default `scope` is `'global'`. This signs the user out of
   * **every device they are currently signed in on**, not just the current
   * tab/session. If you only want to sign the user out of the current session
   * (the behavior most other auth libraries default to), pass
   * `{ scope: 'local' }` explicitly.
   *
   * @category Auth
   *
   * @remarks
   * - In order to use the `signOut()` method, the user needs to be signed in first.
   * - By default, `signOut()` uses the **global** scope, which signs out the user
   *   on every device they are signed in on (not just the current one). Pass
   *   `{ scope: 'local' }` to only sign out the current session. This is
   *   usually what apps want on a "Sign out" button, especially when users
   *   sign in from multiple devices and do not expect signing out of one to
   *   terminate the others.
   * - With the default `global` scope, `signOut()` while offline returns an error and keeps the user
   *   signed in. To sign out regardless, fall back to `signOut({ scope: 'local' })` when the call
   *   returns an error.
   * - Since Supabase Auth uses JWTs for authentication, the access token JWT will be valid until
   *   it's expired. When the user signs out, Supabase revokes the refresh token and deletes the
   *   JWT from the client-side. This does not revoke the JWT and it will still be valid until it
   *   expires.
   *
   * @example Sign out of every device (global – default)
   * ```js
   * const { error } = await supabase.auth.signOut()
   * ```
   *
   * @example Sign out only the current session (recommended for most apps)
   * ```js
   * const { error } = await supabase.auth.signOut({ scope: 'local' })
   * ```
   *
   * @example Sign out of all other sessions, keep the current one
   * ```js
   * const { error } = await supabase.auth.signOut({ scope: 'others' })
   * ```
   */
  async signOut(options2 = { scope: "global" }) {
    await this.initializePromise;
    if (this.lock != null) {
      return await this._acquireLock(this.lockAcquireTimeout, async () => {
        return await this._signOut(options2);
      });
    }
    return await this._signOut(options2);
  }
  async _signOut({ scope = "global" } = {}) {
    return await this._useSession(async (result) => {
      var _a2;
      const removeCurrentSession = async () => {
        await this._removeSession();
      };
      const { data, error: sessionError } = result;
      if (sessionError && !isAuthSessionMissingError(sessionError)) {
        if (scope === "local" && isAuthRetryableFetchError(sessionError)) {
          await removeCurrentSession();
        }
        return this._returnResult({ error: sessionError });
      }
      const accessToken = (_a2 = data.session) === null || _a2 === void 0 ? void 0 : _a2.access_token;
      let removeError = null;
      const finish = (value) => {
        if (removeError) {
          throw removeError.thrown;
        }
        return value;
      };
      if (scope === "local") {
        try {
          await removeCurrentSession();
        } catch (thrown) {
          removeError = { thrown };
        }
      }
      if (accessToken) {
        const { error } = await this.admin.signOut(accessToken, scope);
        if (error && !(isAuthApiError(error) && (error.status === 404 || error.status === 401 || error.status === 403) || isAuthSessionMissingError(error))) {
          return finish(this._returnResult({ error }));
        }
      }
      if (scope === "global") {
        await removeCurrentSession();
      }
      return finish(this._returnResult({ error: null }));
    });
  }
  /**  *
   * @category Auth
   *
   * @remarks
   * - Subscribes to important events occurring on the user's session.
   * - Use on the frontend/client. It is less useful on the server.
   * - Events are emitted across tabs to keep your application's UI up-to-date. Some events can fire very frequently, based on the number of tabs open. Use a quick and efficient callback function, and defer or debounce as many operations as you can to be performed outside of the callback.
   * - Callbacks can be `async` and can safely call other Supabase auth methods (`getUser`, `setSession`, etc.) from inside the callback.
   * - Keep callbacks quick. Events are awaited in order, so a slow callback delays subsequent events to subscribers in this tab.
   * - Emitted events:
   *   - `INITIAL_SESSION`
   *     - Emitted right after the Supabase client is constructed and the initial session from storage is loaded.
   *   - `SIGNED_IN`
   *     - Emitted each time a user session is confirmed or re-established, including on user sign in and when refocusing a tab.
   *     - Avoid making assumptions as to when this event is fired, this may occur even when the user is already signed in. Instead, check the user object attached to the event to see if a new user has signed in and update your application's UI.
   *     - This event can fire very frequently depending on the number of tabs open in your application.
   *   - `SIGNED_OUT`
   *     - Emitted when the user signs out. This can be after:
   *       - A call to `supabase.auth.signOut()`.
   *       - After the user's session has expired for any reason:
   *         - User has signed out on another device.
   *         - The session has reached its timebox limit or inactivity timeout.
   *         - User has signed in on another device with single session per user enabled.
   *         - Check the [User Sessions](/docs/guides/auth/sessions) docs for more information.
   *     - Use this to clean up any local storage your application has associated with the user.
   *   - `TOKEN_REFRESHED`
   *     - Emitted each time a new access and refresh token are fetched for the signed in user.
   *     - It's best practice and highly recommended to extract the access token (JWT) and store it in memory for further use in your application.
   *       - Avoid frequent calls to `supabase.auth.getSession()` for the same purpose.
   *     - There is a background process that keeps track of when the session should be refreshed so you will always receive valid tokens by listening to this event.
   *     - The frequency of this event is related to the JWT expiry limit configured on your project.
   *   - `USER_UPDATED`
   *     - Emitted each time the `supabase.auth.updateUser()` method finishes successfully. Listen to it to update your application's UI based on new profile information.
   *   - `PASSWORD_RECOVERY`
   *     - Emitted instead of the `SIGNED_IN` event when the user lands on a page that includes a password recovery link in the URL.
   *     - Use it to show a UI to the user where they can [reset their password](/docs/guides/auth/passwords#resetting-a-users-password-forgot-password).
   *
   * @example Listen to auth changes
   * ```js
   * const { data } = supabase.auth.onAuthStateChange((event, session) => {
   *   console.log(event, session)
   *
   *   if (event === 'INITIAL_SESSION') {
   *     // handle initial session
   *   } else if (event === 'SIGNED_IN') {
   *     // handle sign in event
   *   } else if (event === 'SIGNED_OUT') {
   *     // handle sign out event
   *   } else if (event === 'PASSWORD_RECOVERY') {
   *     // handle password recovery event
   *   } else if (event === 'TOKEN_REFRESHED') {
   *     // handle token refreshed event
   *   } else if (event === 'USER_UPDATED') {
   *     // handle user updated event
   *   }
   * })
   *
   * // call unsubscribe to remove the callback
   * data.subscription.unsubscribe()
   * ```
   *
   * @exampleDescription Listen to sign out
   * Make sure you clear out any local data, such as local and session storage, after the client library has detected the user's sign out.
   *
   * @example Listen to sign out
   * ```js
   * supabase.auth.onAuthStateChange((event, session) => {
   *   if (event === 'SIGNED_OUT') {
   *     console.log('SIGNED_OUT', session)
   *
   *     // clear local and session storage
   *     [
   *       window.localStorage,
   *       window.sessionStorage,
   *     ].forEach((storage) => {
   *       Object.entries(storage)
   *         .forEach(([key]) => {
   *           storage.removeItem(key)
   *         })
   *     })
   *   }
   * })
   * ```
   *
   * @exampleDescription Store OAuth provider tokens on sign in
   * When using [OAuth (social sign-in)](/docs/guides/auth/social-sign-in) you sometimes wish to get access to the provider's access token and refresh token, in order to call provider APIs in the name of the user.
   *
   * For example, if you are using [Sign in with Google](/docs/guides/auth/social-sign-in/auth-google) you may want to use the provider token to call Google APIs on behalf of the user. Supabase Auth does not keep track of the provider access and refresh token, but does return them for you once, immediately after sign in. You can use the `onAuthStateChange` method to listen for the presence of the provider tokens and store them in local storage. You can further send them to your server's APIs for use on the backend.
   *
   * Finally, make sure you remove them from local storage on the `SIGNED_OUT` event. If the OAuth provider supports token revocation, make sure you call those APIs either from the frontend or schedule them to be called on the backend.
   *
   * @example Store OAuth provider tokens on sign in
   * ```js
   * // Register this immediately after calling createClient!
   * // Because signInWithOAuth causes a redirect, you need to fetch the
   * // provider tokens from the callback.
   * supabase.auth.onAuthStateChange((event, session) => {
   *   if (session && session.provider_token) {
   *     window.localStorage.setItem('oauth_provider_token', session.provider_token)
   *   }
   *
   *   if (session && session.provider_refresh_token) {
   *     window.localStorage.setItem('oauth_provider_refresh_token', session.provider_refresh_token)
   *   }
   *
   *   if (event === 'SIGNED_OUT') {
   *     window.localStorage.removeItem('oauth_provider_token')
   *     window.localStorage.removeItem('oauth_provider_refresh_token')
   *   }
   * })
   * ```
   *
   * @exampleDescription Use React Context for the User's session
   * Instead of relying on `supabase.auth.getSession()` within your React components, you can use a [React Context](https://react.dev/reference/react/createContext) to store the latest session information from the `onAuthStateChange` callback and access it that way.
   *
   * @example Use React Context for the User's session
   * ```js
   * const SessionContext = React.createContext(null)
   *
   * function main() {
   *   const [session, setSession] = React.useState(null)
   *
   *   React.useEffect(() => {
   *     const {data: { subscription }} = supabase.auth.onAuthStateChange(
   *       (event, session) => {
   *         if (event === 'SIGNED_OUT') {
   *           setSession(null)
   *         } else if (session) {
   *           setSession(session)
   *         }
   *       })
   *
   *     return () => {
   *       subscription.unsubscribe()
   *     }
   *   }, [])
   *
   *   return (
   *     <SessionContext.Provider value={session}>
   *       <App />
   *     </SessionContext.Provider>
   *   )
   * }
   * ```
   *
   * @example Listen to password recovery events
   * ```js
   * supabase.auth.onAuthStateChange((event, session) => {
   *   if (event === 'PASSWORD_RECOVERY') {
   *     console.log('PASSWORD_RECOVERY', session)
   *     // show screen to update user's password
   *     showPasswordResetScreen(true)
   *   }
   * })
   * ```
   *
   * @example Listen to sign in
   * ```js
   * supabase.auth.onAuthStateChange((event, session) => {
   *   if (event === 'SIGNED_IN') console.log('SIGNED_IN', session)
   * })
   * ```
   *
   * @example Listen to token refresh
   * ```js
   * supabase.auth.onAuthStateChange((event, session) => {
   *   if (event === 'TOKEN_REFRESHED') console.log('TOKEN_REFRESHED', session)
   * })
   * ```
   *
   * @example Listen to user updates
   * ```js
   * supabase.auth.onAuthStateChange((event, session) => {
   *   if (event === 'USER_UPDATED') console.log('USER_UPDATED', session)
   * })
   * ```
   */
  onAuthStateChange(callback) {
    const id = generateCallbackId();
    const subscription = {
      id,
      callback,
      unsubscribe: () => {
        this._debug("#unsubscribe()", "state change callback with id removed", id);
        this.stateChangeEmitters.delete(id);
      }
    };
    this._debug("#onAuthStateChange()", "registered callback with id", id);
    this.stateChangeEmitters.set(id, subscription);
    (async () => {
      await this.initializePromise;
      if (this.lock != null) {
        await this._acquireLock(this.lockAcquireTimeout, async () => {
          this._emitInitialSession(id);
        });
      } else {
        await this._emitInitialSession(id);
      }
    })();
    return { data: { subscription } };
  }
  async _emitInitialSession(id) {
    return await this._useSession(async (result) => {
      var _a2, _b2;
      try {
        const { data: { session }, error } = result;
        if (error)
          throw error;
        await ((_a2 = this.stateChangeEmitters.get(id)) === null || _a2 === void 0 ? void 0 : _a2.callback("INITIAL_SESSION", session));
        this._debug("INITIAL_SESSION", "callback id", id, "session", session);
      } catch (err2) {
        await ((_b2 = this.stateChangeEmitters.get(id)) === null || _b2 === void 0 ? void 0 : _b2.callback("INITIAL_SESSION", null));
        this._debug("INITIAL_SESSION", "callback id", id, "error", err2);
        if (isAuthRefreshDiscardedError(err2)) {
          return;
        }
        if (isAuthSessionMissingError(err2) || isAuthRetryableFetchError(err2) || isAuthApiError(err2) && (err2.code === "refresh_token_not_found" || err2.code === "refresh_token_already_used" || err2.code === "session_expired")) {
          console.warn(err2);
        } else {
          console.error(err2);
        }
      }
    });
  }
  /**
   * Sends a password reset request to an email address. This method supports the PKCE flow.
   *
   * @param email The email address of the user.
   * @param options.redirectTo The URL to send the user to after they click the password reset link.
   * @param options.captchaToken Verification token received when the user completes the captcha on the site.
   *
   * @category Auth
   *
   * @remarks
   * - The password reset flow consist of 2 broad steps: (i) Allow the user to login via the password reset link; (ii) Update the user's password.
   * - The `resetPasswordForEmail()` only sends a password reset link to the user's email.
   * To update the user's password, see [`updateUser()`](/docs/reference/javascript/auth-updateuser).
   * - A `PASSWORD_RECOVERY` event will be emitted when the password recovery link is clicked.
   * You can use [`onAuthStateChange()`](/docs/reference/javascript/auth-onauthstatechange) to listen and invoke a callback function on these events.
   * - When the user clicks the reset link in the email they are redirected back to your application.
   * You can configure the URL that the user is redirected to with the `redirectTo` parameter.
   * See [redirect URLs and wildcards](/docs/guides/auth/redirect-urls#use-wildcards-in-redirect-urls) to add additional redirect URLs to your project.
   * - After the user has been redirected successfully, prompt them for a new password and call `updateUser()`:
   * ```js
   * const { data, error } = await supabase.auth.updateUser({
   *   password: new_password
   * })
   * ```
   *
   * @example Reset password
   * ```js
   * const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
   *   redirectTo: 'https://example.com/update-password',
   * })
   * ```
   *
   * @exampleResponse Reset password
   * ```json
   * {
   *   data: {}
   *   error: null
   * }
   * ```
   *
   * @example Reset password (React)
   * ```js
   * /**
   *  * Step 1: Send the user an email to get a password reset token.
   *  * This email contains a link which sends the user back to your application.
   *  *\/
   * const { data, error } = await supabase.auth
   *   .resetPasswordForEmail('user@email.com')
   *
   * /**
   *  * Step 2: Once the user is redirected back to your application,
   *  * ask the user to reset their password.
   *  *\/
   *  useEffect(() => {
   *    supabase.auth.onAuthStateChange(async (event, session) => {
   *      if (event == "PASSWORD_RECOVERY") {
   *        const newPassword = prompt("What would you like your new password to be?");
   *        const { data, error } = await supabase.auth
   *          .updateUser({ password: newPassword })
   *
   *        if (data) alert("Password updated successfully!")
   *        if (error) alert("There was an error updating your password.")
   *      }
   *    })
   *  }, [])
   * ```
   */
  async resetPasswordForEmail(email, options2 = {}) {
    let codeChallenge = null;
    let codeChallengeMethod = null;
    let flowId = null;
    if (this.flowType === "pkce") {
      ;
      [codeChallenge, codeChallengeMethod, flowId] = await this._getCodeChallengeAndMethod(
        true
        // isPasswordRecovery
      );
    }
    try {
      return await _request(this.fetch, "POST", `${this.url}/recover`, {
        body: {
          email,
          code_challenge: codeChallenge,
          code_challenge_method: codeChallengeMethod,
          gotrue_meta_security: { captcha_token: options2.captchaToken }
        },
        headers: this.headers,
        redirectTo: this._maybeAppendFlowIdToRedirect(options2.redirectTo, flowId)
      });
    } catch (error) {
      await removePKCEVerifier(this.storage, this.storageKey, flowId);
      if (isAuthError(error)) {
        return this._returnResult({ data: null, error });
      }
      throw error;
    }
  }
  /**
   * Gets all the identities linked to a user.
   *
   * @category Auth
   *
   * @remarks
   * - The user needs to be signed in to call `getUserIdentities()`.
   *
   * @example Returns a list of identities linked to the user
   * ```js
   * const { data, error } = await supabase.auth.getUserIdentities()
   * ```
   *
   * @exampleResponse Returns a list of identities linked to the user
   * ```json
   * {
   *   "data": {
   *     "identities": [
   *       {
   *         "identity_id": "22222222-2222-2222-2222-222222222222",
   *         "id": "2024-01-01T00:00:00Z",
   *         "user_id": "2024-01-01T00:00:00Z",
   *         "identity_data": {
   *           "email": "example@email.com",
   *           "email_verified": false,
   *           "phone_verified": false,
   *           "sub": "11111111-1111-1111-1111-111111111111"
   *         },
   *         "provider": "email",
   *         "last_sign_in_at": "2024-01-01T00:00:00Z",
   *         "created_at": "2024-01-01T00:00:00Z",
   *         "updated_at": "2024-01-01T00:00:00Z",
   *         "email": "example@email.com"
   *       }
   *     ]
   *   },
   *   "error": null
   * }
   * ```
   */
  async getUserIdentities() {
    var _a2;
    try {
      const { data, error } = await this.getUser();
      if (error)
        throw error;
      return this._returnResult({ data: { identities: (_a2 = data.user.identities) !== null && _a2 !== void 0 ? _a2 : [] }, error: null });
    } catch (error) {
      if (isAuthError(error)) {
        return this._returnResult({ data: null, error });
      }
      throw error;
    }
  }
  /**  *
   * @category Auth
   *
   * @remarks
   * - The **Enable Manual Linking** option must be enabled from your [project's authentication settings](/dashboard/project/_/auth/providers).
   * - The user needs to be signed in to call `linkIdentity()`.
   * - If the candidate identity is already linked to the existing user or another user, `linkIdentity()` will fail.
   * - If `linkIdentity` is run in the browser, the user is automatically redirected to the returned URL. On the server, you should handle the redirect.
   *
   * @example Link an identity to a user
   * ```js
   * const { data, error } = await supabase.auth.linkIdentity({
   *   provider: 'github'
   * })
   * ```
   *
   * @exampleResponse Link an identity to a user
   * ```json
   * {
   *   data: {
   *     provider: 'github',
   *     url: <PROVIDER_URL_TO_REDIRECT_TO>,
   *     flowId: <PKCE_FLOW_ID_OR_NULL>
   *   },
   *   error: null
   * }
   * ```
   */
  async linkIdentity(credentials) {
    if ("token" in credentials) {
      return this.linkIdentityIdToken(credentials);
    }
    return this.linkIdentityOAuth(credentials);
  }
  async linkIdentityOAuth(credentials) {
    var _a2;
    let flowId = null;
    try {
      const { data, error } = await this._useSession(async (result) => {
        var _a3, _b2, _c, _d, _f;
        const { data: data2, error: error2 } = result;
        if (error2)
          throw error2;
        const { url, flowId: urlFlowId } = await this._getUrlForProvider(`${this.url}/user/identities/authorize`, credentials.provider, {
          redirectTo: (_a3 = credentials.options) === null || _a3 === void 0 ? void 0 : _a3.redirectTo,
          scopes: (_b2 = credentials.options) === null || _b2 === void 0 ? void 0 : _b2.scopes,
          queryParams: (_c = credentials.options) === null || _c === void 0 ? void 0 : _c.queryParams,
          skipBrowserRedirect: true
        });
        flowId = urlFlowId;
        return await _request(this.fetch, "GET", url, {
          headers: this.headers,
          jwt: (_f = (_d = data2.session) === null || _d === void 0 ? void 0 : _d.access_token) !== null && _f !== void 0 ? _f : void 0
        });
      });
      if (error)
        throw error;
      if (isBrowser() && !((_a2 = credentials.options) === null || _a2 === void 0 ? void 0 : _a2.skipBrowserRedirect)) {
        window.location.assign(data === null || data === void 0 ? void 0 : data.url);
      }
      return this._returnResult({
        data: { provider: credentials.provider, url: data === null || data === void 0 ? void 0 : data.url, flowId },
        error: null
      });
    } catch (error) {
      if (isAuthError(error)) {
        return this._returnResult({
          data: { provider: credentials.provider, url: null, flowId },
          error
        });
      }
      throw error;
    }
  }
  async linkIdentityIdToken(credentials) {
    return await this._useSession(async (result) => {
      var _a2;
      try {
        const { error: sessionError, data: { session } } = result;
        if (sessionError)
          throw sessionError;
        const { options: options2, provider, token, access_token, nonce } = credentials;
        const res = await _request(this.fetch, "POST", `${this.url}/token?grant_type=id_token`, {
          headers: this.headers,
          jwt: (_a2 = session === null || session === void 0 ? void 0 : session.access_token) !== null && _a2 !== void 0 ? _a2 : void 0,
          body: {
            provider,
            id_token: token,
            access_token,
            nonce,
            link_identity: true,
            gotrue_meta_security: { captcha_token: options2 === null || options2 === void 0 ? void 0 : options2.captchaToken }
          },
          xform: _sessionResponse
        });
        const { data, error } = res;
        if (error) {
          return this._returnResult({ data: { user: null, session: null }, error });
        } else if (!data || !data.session || !data.user) {
          return this._returnResult({
            data: { user: null, session: null },
            error: new AuthInvalidTokenResponseError()
          });
        }
        if (data.session) {
          await this._saveSession(data.session);
          await this._notifyAllSubscribers("USER_UPDATED", data.session);
        }
        return this._returnResult({ data, error });
      } catch (error) {
        await removePKCEVerifier(this.storage, this.storageKey, null);
        if (isAuthError(error)) {
          return this._returnResult({ data: { user: null, session: null }, error });
        }
        throw error;
      }
    });
  }
  /**
   * Unlinks an identity from a user by deleting it. The user will no longer be able to sign in with that identity once it's unlinked.
   *
   * @category Auth
   *
   * @remarks
   * - The **Enable Manual Linking** option must be enabled from your [project's authentication settings](/dashboard/project/_/auth/providers).
   * - The user needs to be signed in to call `unlinkIdentity()`.
   * - The user must have at least 2 identities in order to unlink an identity.
   * - The identity to be unlinked must belong to the user.
   *
   * @example Unlink an identity
   * ```js
   * // retrieve all identities linked to a user
   * const identities = await supabase.auth.getUserIdentities()
   *
   * // find the google identity
   * const googleIdentity = identities.find(
   *   identity => identity.provider === 'google'
   * )
   *
   * // unlink the google identity
   * const { error } = await supabase.auth.unlinkIdentity(googleIdentity)
   * ```
   */
  async unlinkIdentity(identity) {
    try {
      return await this._useSession(async (result) => {
        var _a2, _b2;
        const { data, error } = result;
        if (error) {
          throw error;
        }
        return await _request(this.fetch, "DELETE", `${this.url}/user/identities/${identity.identity_id}`, {
          headers: this.headers,
          jwt: (_b2 = (_a2 = data.session) === null || _a2 === void 0 ? void 0 : _a2.access_token) !== null && _b2 !== void 0 ? _b2 : void 0
        });
      });
    } catch (error) {
      if (isAuthError(error)) {
        return this._returnResult({ data: null, error });
      }
      throw error;
    }
  }
  /**
   * Generates a new JWT.
   * @param refreshToken A valid refresh token that was returned on login.
   */
  async _refreshAccessToken(refreshToken) {
    const debugName = `#_refreshAccessToken()`;
    this._debug(debugName, "begin");
    try {
      const startedAt = Date.now();
      return await retryable(async (attempt) => {
        if (attempt > 0) {
          await sleep2(200 * Math.pow(2, attempt - 1));
        }
        this._debug(debugName, "refreshing attempt", attempt);
        return await _request(this.fetch, "POST", `${this.url}/token?grant_type=refresh_token`, {
          body: { refresh_token: refreshToken },
          headers: this.headers,
          xform: _sessionResponse
        });
      }, (attempt, error) => {
        const nextBackOffInterval = 200 * Math.pow(2, attempt);
        return error && isAuthRetryableFetchError(error) && // retryable only if the request can be sent before the backoff overflows the tick duration
        Date.now() + nextBackOffInterval - startedAt < AUTO_REFRESH_TICK_DURATION_MS;
      });
    } catch (error) {
      this._debug(debugName, "error", error);
      if (isAuthError(error)) {
        return this._returnResult({ data: { session: null, user: null }, error });
      }
      throw error;
    } finally {
      this._debug(debugName, "end");
    }
  }
  _isValidSession(maybeSession) {
    const isValidSession = typeof maybeSession === "object" && maybeSession !== null && "access_token" in maybeSession && "refresh_token" in maybeSession && "expires_at" in maybeSession;
    return isValidSession;
  }
  async _handleProviderSignIn(provider, options2) {
    const { url, flowId } = await this._getUrlForProvider(`${this.url}/authorize`, provider, {
      redirectTo: options2.redirectTo,
      scopes: options2.scopes,
      queryParams: options2.queryParams
    });
    this._debug("#_handleProviderSignIn()", "provider", provider, "options", options2, "url", url);
    if (isBrowser() && !options2.skipBrowserRedirect) {
      window.location.assign(url);
    }
    return { data: { provider, url, flowId }, error: null };
  }
  /**
   * Recovers the session from LocalStorage and refreshes the token
   * Note: this method is async to accommodate for AsyncStorage e.g. in React native.
   */
  async _recoverAndRefresh() {
    var _a2, _b2;
    const debugName = "#_recoverAndRefresh()";
    this._debug(debugName, "begin");
    try {
      const currentSession = await getItemAsync(this.storage, this.storageKey);
      if (currentSession && this.userStorage) {
        let maybeUser = await getItemAsync(this.userStorage, this.storageKey + "-user");
        if (!this.storage.isServer && Object.is(this.storage, this.userStorage) && !maybeUser) {
          maybeUser = { user: currentSession.user };
          await setItemAsync(this.userStorage, this.storageKey + "-user", maybeUser);
        }
        currentSession.user = (_a2 = maybeUser === null || maybeUser === void 0 ? void 0 : maybeUser.user) !== null && _a2 !== void 0 ? _a2 : userNotAvailableProxy();
      } else if (currentSession && !currentSession.user) {
        if (!currentSession.user) {
          const separateUser = await getItemAsync(this.storage, this.storageKey + "-user");
          if (separateUser && (separateUser === null || separateUser === void 0 ? void 0 : separateUser.user)) {
            currentSession.user = separateUser.user;
            await removeItemAsync(this.storage, this.storageKey + "-user");
            await setItemAsync(this.storage, this.storageKey, currentSession);
          } else {
            currentSession.user = userNotAvailableProxy();
          }
        }
      }
      this._debug(debugName, "session from storage", currentSession);
      if (!this._isValidSession(currentSession)) {
        this._debug(debugName, "session is not valid");
        if (currentSession !== null) {
          await this._removeSession();
        }
        return;
      }
      const expiresWithMargin = ((_b2 = currentSession.expires_at) !== null && _b2 !== void 0 ? _b2 : Infinity) * 1e3 - Date.now() < EXPIRY_MARGIN_MS;
      this._debug(debugName, `session has${expiresWithMargin ? "" : " not"} expired with margin of ${EXPIRY_MARGIN_MS}s`);
      if (expiresWithMargin) {
        if (this.autoRefreshToken && currentSession.refresh_token) {
          const { error } = await this._callRefreshToken(currentSession.refresh_token);
          if (error) {
            if (isAuthRefreshDiscardedError(error)) {
              this._debug(debugName, "refresh discarded by commit guard", error);
            } else {
              this._debug(debugName, "refresh failed", error);
            }
          }
        }
      } else if (currentSession.user && currentSession.user.__isUserNotAvailableProxy === true) {
        try {
          const { data, error: userError } = await this._getUser(currentSession.access_token);
          if (!userError && (data === null || data === void 0 ? void 0 : data.user)) {
            currentSession.user = data.user;
            await this._saveSession(currentSession);
            await this._notifyAllSubscribers("SIGNED_IN", currentSession);
          } else {
            this._debug(debugName, "could not get user data, skipping SIGNED_IN notification");
          }
        } catch (getUserError) {
          console.error("Error getting user data:", getUserError);
          this._debug(debugName, "error getting user data, skipping SIGNED_IN notification", getUserError);
        }
      } else {
        await this._notifyAllSubscribers("SIGNED_IN", currentSession);
      }
    } catch (err2) {
      this._debug(debugName, "error", err2);
      if (isAuthRetryableFetchError(err2)) {
        console.warn(err2);
      } else {
        console.error(err2);
      }
      return;
    } finally {
      this._debug(debugName, "end");
    }
  }
  async _callRefreshToken(refreshToken) {
    var _a2, _b2;
    if (!refreshToken) {
      throw new AuthSessionMissingError();
    }
    if (this.refreshingDeferred) {
      return this.refreshingDeferred.promise;
    }
    if (this.lastRefreshFailure && this.lastRefreshFailure.refreshToken === refreshToken && Date.now() < this.lastRefreshFailure.expiresAt) {
      this._debug("#_callRefreshToken()", "returning cached failure (cooldown active)");
      return this.lastRefreshFailure.result;
    }
    const debugName = `#_callRefreshToken()`;
    this._debug(debugName, "begin");
    try {
      this.refreshingDeferred = new Deferred();
      this.refreshingDeferred.promise.then(void 0, () => {
      });
      const storedAtStart = await getItemAsync(this.storage, this.storageKey);
      const { data, error } = await this._refreshAccessToken(refreshToken);
      if (error)
        throw error;
      if (!data.session)
        throw new AuthSessionMissingError();
      const storedAfter = await getItemAsync(this.storage, this.storageKey);
      const storageChangedUnderUs = storedAtStart !== null && (storedAfter === null || storedAfter.refresh_token !== storedAtStart.refresh_token);
      if (storageChangedUnderUs) {
        this._debug(debugName, "commit guard: storage changed since refresh started, discarding rotated tokens", {
          // Presence indicators only — never log refresh token fragments,
          // even partial. Logs may be forwarded to third-party services.
          startedWith: "present",
          nowHolds: storedAfter ? "replaced" : "cleared"
        });
        const discarded = {
          data: null,
          error: new AuthRefreshDiscardedError()
        };
        this.refreshingDeferred.resolve(discarded);
        return discarded;
      }
      const epochBeforeSave = this._sessionRemovalEpoch;
      await this._saveSession(data.session);
      if (this._sessionRemovalEpoch !== epochBeforeSave) {
        this._debug(debugName, "commit guard (post-save): _removeSession ran during _saveSession, undoing write");
        await removeItemAsync(this.storage, this.storageKey);
        if (this.userStorage) {
          await removeItemAsync(this.userStorage, this.storageKey + "-user");
        }
        const discarded = {
          data: null,
          error: new AuthRefreshDiscardedError()
        };
        this.refreshingDeferred.resolve(discarded);
        return discarded;
      }
      await this._notifyAllSubscribers("TOKEN_REFRESHED", data.session);
      const result = { data: data.session, error: null };
      this.lastRefreshFailure = null;
      this.refreshingDeferred.resolve(result);
      return result;
    } catch (error) {
      this._debug(debugName, "error", error);
      if (isAuthError(error)) {
        const result = { data: null, error };
        if (!isAuthRetryableFetchError(error)) {
          const storedNow = await getItemAsync(this.storage, this.storageKey);
          const accessTokenStillValid = !!((storedNow === null || storedNow === void 0 ? void 0 : storedNow.expires_at) && storedNow.expires_at * 1e3 > Date.now());
          if (accessTokenStillValid) {
            this._debug(debugName, "proactive refresh failed, access token still valid \u2014 preserving session");
          } else {
            await this._removeSession();
          }
        }
        this.lastRefreshFailure = {
          refreshToken,
          result,
          expiresAt: Date.now() + REFRESH_FAILURE_COOLDOWN_MS
        };
        (_a2 = this.refreshingDeferred) === null || _a2 === void 0 ? void 0 : _a2.resolve(result);
        return result;
      }
      (_b2 = this.refreshingDeferred) === null || _b2 === void 0 ? void 0 : _b2.reject(error);
      throw error;
    } finally {
      this.refreshingDeferred = null;
      this._debug(debugName, "end");
    }
  }
  async _notifyAllSubscribers(event, session, broadcast = true) {
    if (this._pendingInitNotifications !== null && broadcast) {
      this._pendingInitNotifications.push({ event, session, broadcast });
      return;
    }
    const debugName = `#_notifyAllSubscribers(${event})`;
    this._debug(debugName, "begin", session, `broadcast = ${broadcast}`);
    try {
      if (this.broadcastChannel && broadcast) {
        this.broadcastChannel.postMessage({ event, session });
      }
      const errors = [];
      const promises = Array.from(this.stateChangeEmitters.values()).map(async (x2) => {
        try {
          await x2.callback(event, session);
        } catch (e) {
          errors.push(e);
        }
      });
      await Promise.all(promises);
      if (errors.length > 0) {
        for (let i2 = 0; i2 < errors.length; i2 += 1) {
          console.error(errors[i2]);
        }
        throw errors[0];
      }
    } finally {
      this._debug(debugName, "end");
    }
  }
  /**
   * set currentSession and currentUser
   * process to _startAutoRefreshToken if possible
   */
  async _saveSession(session) {
    this._debug("#_saveSession()", session);
    this.suppressGetSessionWarning = true;
    const sessionToProcess = Object.assign({}, session);
    const userIsProxy = sessionToProcess.user && sessionToProcess.user.__isUserNotAvailableProxy === true;
    if (this.userStorage) {
      if (!userIsProxy && sessionToProcess.user) {
        await setItemAsync(this.userStorage, this.storageKey + "-user", {
          user: sessionToProcess.user
        });
      } else if (userIsProxy) {
      }
      const mainSessionData = Object.assign({}, sessionToProcess);
      delete mainSessionData.user;
      const clonedMainSessionData = deepClone(mainSessionData);
      await setItemAsync(this.storage, this.storageKey, clonedMainSessionData);
    } else {
      const clonedSession = deepClone(sessionToProcess);
      await setItemAsync(this.storage, this.storageKey, clonedSession);
    }
  }
  async _removeSession() {
    this._sessionRemovalEpoch += 1;
    this._debug("#_removeSession()");
    this.lastRefreshFailure = null;
    this.suppressGetSessionWarning = false;
    await removeItemAsync(this.storage, this.storageKey);
    await removeAllPKCEVerifiers(this.storage, this.storageKey);
    await removeItemAsync(this.storage, this.storageKey + "-user");
    if (this.userStorage) {
      await removeItemAsync(this.userStorage, this.storageKey + "-user");
    }
    await this._notifyAllSubscribers("SIGNED_OUT", null);
  }
  /**
   * Removes any registered visibilitychange callback.
   *
   * {@link GoTrueClient.startAutoRefresh}
   * {@link GoTrueClient.stopAutoRefresh}
   */
  _removeVisibilityChangedCallback() {
    this._debug("#_removeVisibilityChangedCallback()");
    const callback = this.visibilityChangedCallback;
    this.visibilityChangedCallback = null;
    try {
      if (callback && isBrowser() && (window === null || window === void 0 ? void 0 : window.removeEventListener)) {
        window.removeEventListener("visibilitychange", callback);
      }
    } catch (e) {
      console.error("removing visibilitychange callback failed", e);
    }
  }
  /**
   * This is the private implementation of {@link GoTrueClient.startAutoRefresh}. Use this
   * within the library.
   */
  async _startAutoRefresh() {
    await this._stopAutoRefresh();
    this._debug("#_startAutoRefresh()");
    const ticker = setInterval(() => this._autoRefreshTokenTick(), AUTO_REFRESH_TICK_DURATION_MS);
    this.autoRefreshTicker = ticker;
    if (ticker && typeof ticker === "object" && typeof ticker.unref === "function") {
      ticker.unref();
    } else if (typeof Deno !== "undefined" && typeof Deno.unrefTimer === "function") {
      Deno.unrefTimer(ticker);
    }
    const timeout = setTimeout(async () => {
      await this.initializePromise;
      await this._autoRefreshTokenTick();
    }, 0);
    this.autoRefreshTickTimeout = timeout;
    if (timeout && typeof timeout === "object" && typeof timeout.unref === "function") {
      timeout.unref();
    } else if (typeof Deno !== "undefined" && typeof Deno.unrefTimer === "function") {
      Deno.unrefTimer(timeout);
    }
  }
  /**
   * This is the private implementation of {@link GoTrueClient.stopAutoRefresh}. Use this
   * within the library.
   */
  async _stopAutoRefresh() {
    this._debug("#_stopAutoRefresh()");
    const ticker = this.autoRefreshTicker;
    this.autoRefreshTicker = null;
    if (ticker) {
      clearInterval(ticker);
    }
    const timeout = this.autoRefreshTickTimeout;
    this.autoRefreshTickTimeout = null;
    if (timeout) {
      clearTimeout(timeout);
    }
  }
  /**
   * Starts an auto-refresh process in the background. The session is checked
   * every few seconds. Close to the time of expiration a process is started to
   * refresh the session. If refreshing fails it will be retried for as long as
   * necessary.
   *
   * If you set the {@link GoTrueClientOptions#autoRefreshToken} you don't need
   * to call this function, it will be called for you.
   *
   * On browsers the refresh process works only when the tab/window is in the
   * foreground to conserve resources as well as prevent race conditions and
   * flooding auth with requests. If you call this method any managed
   * visibility change callback will be removed and you must manage visibility
   * changes on your own.
   *
   * On non-browser platforms the refresh process works *continuously* in the
   * background, which may not be desirable. You should hook into your
   * platform's foreground indication mechanism and call these methods
   * appropriately to conserve resources.
   *
   * {@link GoTrueClient.stopAutoRefresh}
   *
   * @category Auth
   *
   * @remarks
   * - Only useful in non-browser environments such as React Native or Electron.
   * - The Supabase Auth library automatically starts and stops proactively refreshing the session when a tab is focused or not.
   * - On non-browser platforms, such as mobile or desktop apps built with web technologies, the library is not able to effectively determine whether the application is _focused_ or not.
   * - To give this hint to the application, you should be calling this method when the app is in focus and calling `supabase.auth.stopAutoRefresh()` when it's out of focus.
   *
   * @example Start and stop auto refresh in React Native
   * ```js
   * import { AppState } from 'react-native'
   *
   * // make sure you register this only once!
   * AppState.addEventListener('change', (state) => {
   *   if (state === 'active') {
   *     supabase.auth.startAutoRefresh()
   *   } else {
   *     supabase.auth.stopAutoRefresh()
   *   }
   * })
   * ```
   */
  async startAutoRefresh() {
    this._removeVisibilityChangedCallback();
    await this._startAutoRefresh();
  }
  /**
   * Stops an active auto refresh process running in the background (if any).
   *
   * If you call this method any managed visibility change callback will be
   * removed and you must manage visibility changes on your own.
   *
   * See {@link GoTrueClient.startAutoRefresh} for more details.
   *
   * @category Auth
   *
   * @remarks
   * - Only useful in non-browser environments such as React Native or Electron.
   * - The Supabase Auth library automatically starts and stops proactively refreshing the session when a tab is focused or not.
   * - On non-browser platforms, such as mobile or desktop apps built with web technologies, the library is not able to effectively determine whether the application is _focused_ or not.
   * - When your application goes in the background or out of focus, call this method to stop the proactive refreshing of the session.
   *
   * @example Start and stop auto refresh in React Native
   * ```js
   * import { AppState } from 'react-native'
   *
   * // make sure you register this only once!
   * AppState.addEventListener('change', (state) => {
   *   if (state === 'active') {
   *     supabase.auth.startAutoRefresh()
   *   } else {
   *     supabase.auth.stopAutoRefresh()
   *   }
   * })
   * ```
   */
  async stopAutoRefresh() {
    this._removeVisibilityChangedCallback();
    await this._stopAutoRefresh();
  }
  /**
   * Tears down the client's background work: stops the auto-refresh interval,
   * removes the `visibilitychange` listener, closes the cross-tab
   * `BroadcastChannel`, and clears registered `onAuthStateChange` subscribers.
   *
   * Call this from cleanup hooks when the client is being replaced before
   * its JS realm is destroyed. React Strict Mode and HMR are the common
   * cases. Any in-flight `fetch` calls continue to completion and may still
   * write to storage; dispose doesn't abort them or erase storage.
   *
   * Lifecycle caveat: because in-flight refreshes are not aborted, a
   * disposed instance can still persist a rotated session to storage after
   * `dispose()` returns. A subsequent `createClient` against the same
   * `storageKey` will pick up that session on its next read. If you need
   * strict isolation between client lifecycles, await any pending auth
   * operation before calling `dispose()` (or change the `storageKey` for
   * the replacement client).
   *
   * Safe to call repeatedly.
   *
   * @category Auth
   *
   * @example Cleanup on React unmount
   * ```ts
   * useEffect(() => {
   *   const client = createClient(...)
   *   return () => { client.auth.dispose() }
   * }, [])
   * ```
   */
  async dispose() {
    var _a2;
    this._removeVisibilityChangedCallback();
    await this._stopAutoRefresh();
    (_a2 = this.broadcastChannel) === null || _a2 === void 0 ? void 0 : _a2.close();
    this.broadcastChannel = null;
    this.stateChangeEmitters.clear();
  }
  /**
   * Runs the auto refresh token tick.
   */
  async _autoRefreshTokenTick() {
    this._debug("#_autoRefreshTokenTick()", "begin");
    if (this.lock != null) {
      try {
        await this._acquireLock(0, async () => {
          try {
            const now = Date.now();
            try {
              return await this._useSession(async (result) => {
                const { data: { session } } = result;
                if (!session || !session.refresh_token || !session.expires_at) {
                  this._debug("#_autoRefreshTokenTick()", "no session");
                  return;
                }
                const expiresInTicks = Math.floor((session.expires_at * 1e3 - now) / AUTO_REFRESH_TICK_DURATION_MS);
                this._debug("#_autoRefreshTokenTick()", `access token expires in ${expiresInTicks} ticks, a tick lasts ${AUTO_REFRESH_TICK_DURATION_MS}ms, refresh threshold is ${AUTO_REFRESH_TICK_THRESHOLD} ticks`);
                if (expiresInTicks <= AUTO_REFRESH_TICK_THRESHOLD) {
                  await this._callRefreshToken(session.refresh_token);
                }
              });
            } catch (e) {
              console.error("Auto refresh tick failed with error. This is likely a transient error.", e);
            }
          } finally {
            this._debug("#_autoRefreshTokenTick()", "end");
          }
        });
      } catch (e) {
        if (e instanceof LockAcquireTimeoutError) {
          this._debug("auto refresh token tick lock not available");
        } else {
          throw e;
        }
      }
      return;
    }
    if (this.refreshingDeferred !== null) {
      this._debug("#_autoRefreshTokenTick()", "refresh already in flight, skipping");
      return;
    }
    try {
      const now = Date.now();
      try {
        await this._useSession(async (result) => {
          const { data: { session } } = result;
          if (!session || !session.refresh_token || !session.expires_at) {
            this._debug("#_autoRefreshTokenTick()", "no session");
            return;
          }
          const expiresInTicks = Math.floor((session.expires_at * 1e3 - now) / AUTO_REFRESH_TICK_DURATION_MS);
          this._debug("#_autoRefreshTokenTick()", `access token expires in ${expiresInTicks} ticks, a tick lasts ${AUTO_REFRESH_TICK_DURATION_MS}ms, refresh threshold is ${AUTO_REFRESH_TICK_THRESHOLD} ticks`);
          if (expiresInTicks <= AUTO_REFRESH_TICK_THRESHOLD) {
            await this._callRefreshToken(session.refresh_token);
          }
        });
      } catch (e) {
        console.error("Auto refresh tick failed with error. This is likely a transient error.", e);
      }
    } finally {
      this._debug("#_autoRefreshTokenTick()", "end");
    }
  }
  /**
   * Registers callbacks on the browser / platform, which in-turn run
   * algorithms when the browser window/tab are in foreground. On non-browser
   * platforms it assumes always foreground.
   */
  async _handleVisibilityChange() {
    this._debug("#_handleVisibilityChange()");
    if (!isBrowser() || !(window === null || window === void 0 ? void 0 : window.addEventListener)) {
      if (this.autoRefreshToken) {
        this.startAutoRefresh();
      }
      return false;
    }
    try {
      this.visibilityChangedCallback = async () => {
        try {
          await this._onVisibilityChanged(false);
        } catch (error) {
          this._debug("#visibilityChangedCallback", "error", error);
        }
      };
      window === null || window === void 0 ? void 0 : window.addEventListener("visibilitychange", this.visibilityChangedCallback);
      await this._onVisibilityChanged(true);
    } catch (error) {
      console.error("_handleVisibilityChange", error);
    }
  }
  /**
   * Callback registered with `window.addEventListener('visibilitychange')`.
   */
  async _onVisibilityChanged(calledFromInitialize) {
    const methodName = `#_onVisibilityChanged(${calledFromInitialize})`;
    this._debug(methodName, "visibilityState", document.visibilityState);
    if (document.visibilityState === "visible") {
      if (this.autoRefreshToken) {
        this._startAutoRefresh();
      }
      if (!calledFromInitialize) {
        await this.initializePromise;
        if (this.lock != null) {
          await this._acquireLock(this.lockAcquireTimeout, async () => {
            if (document.visibilityState !== "visible") {
              this._debug(methodName, "acquired the lock to recover the session, but the browser visibilityState is no longer visible, aborting");
              return;
            }
            await this._recoverAndRefresh();
          });
        } else {
          if (document.visibilityState !== "visible") {
            this._debug(methodName, "visibilityState is no longer visible, skipping recovery");
            return;
          }
          await this._recoverAndRefresh();
        }
      }
    } else if (document.visibilityState === "hidden") {
      if (this.autoRefreshToken) {
        this._stopAutoRefresh();
      }
    }
  }
  /**
   * Generates the relevant login URL for a third-party provider.
   * @param options.redirectTo A URL or mobile address to send the user to after they are confirmed.
   * @param options.scopes A space-separated list of scopes granted to the OAuth application.
   * @param options.queryParams An object of key-value pairs containing query parameters granted to the OAuth application.
   */
  async _getUrlForProvider(url, provider, options2) {
    let redirectTo = options2 === null || options2 === void 0 ? void 0 : options2.redirectTo;
    let codeChallenge = null;
    let codeChallengeMethod = null;
    let flowId = null;
    if (this.flowType === "pkce") {
      ;
      [codeChallenge, codeChallengeMethod, flowId] = await this._getCodeChallengeAndMethod();
      redirectTo = this._maybeAppendFlowIdToRedirect(redirectTo, flowId);
    }
    const urlParams = [`provider=${encodeURIComponent(provider)}`];
    if (redirectTo) {
      urlParams.push(`redirect_to=${encodeURIComponent(redirectTo)}`);
    }
    if (options2 === null || options2 === void 0 ? void 0 : options2.scopes) {
      urlParams.push(`scopes=${encodeURIComponent(options2.scopes)}`);
    }
    if (codeChallenge != null && codeChallengeMethod != null) {
      const flowParams = new URLSearchParams({
        code_challenge: `${encodeURIComponent(codeChallenge)}`,
        code_challenge_method: `${encodeURIComponent(codeChallengeMethod)}`
      });
      urlParams.push(flowParams.toString());
    }
    if (options2 === null || options2 === void 0 ? void 0 : options2.queryParams) {
      const query = new URLSearchParams(options2.queryParams);
      urlParams.push(query.toString());
    }
    if (options2 === null || options2 === void 0 ? void 0 : options2.skipBrowserRedirect) {
      urlParams.push(`skip_http_redirect=${options2.skipBrowserRedirect}`);
    }
    return { url: `${url}?${urlParams.join("&")}`, flowId };
  }
  /**
   * Appends the reserved flow id parameter to a redirect URL so the callback
   * can be matched to the verifier stored for its flow. Opt-in via
   * `experimental.appendPkceFlowIdToRedirects`: redirect URLs are validated
   * against the project's allow list including the query string, so an extra
   * parameter can stop exact (non-wildcard) entries from matching.
   */
  _maybeAppendFlowIdToRedirect(redirectTo, flowId) {
    if (!redirectTo || !flowId || !this.experimental.appendPkceFlowIdToRedirects) {
      return redirectTo !== null && redirectTo !== void 0 ? redirectTo : void 0;
    }
    return appendFlowIdToRedirectTo(redirectTo, flowId);
  }
  /**
   * Generates and stores a PKCE challenge/verifier pair for a new flow,
   * logging any pending verifier the bounded slot ring evicts.
   */
  async _getCodeChallengeAndMethod(isPasswordRecovery = false) {
    return getCodeChallengeAndMethod(this.storage, this.storageKey, isPasswordRecovery, (evictedFlowId) => this._debug("#_getCodeChallengeAndMethod()", "evicted oldest pending PKCE verifier slot", evictedFlowId));
  }
  async _unenroll(params) {
    try {
      return await this._useSession(async (result) => {
        var _a2;
        const { data: sessionData, error: sessionError } = result;
        if (sessionError) {
          return this._returnResult({ data: null, error: sessionError });
        }
        return await _request(this.fetch, "DELETE", `${this.url}/factors/${params.factorId}`, {
          headers: this.headers,
          jwt: (_a2 = sessionData === null || sessionData === void 0 ? void 0 : sessionData.session) === null || _a2 === void 0 ? void 0 : _a2.access_token
        });
      });
    } catch (error) {
      if (isAuthError(error)) {
        return this._returnResult({ data: null, error });
      }
      throw error;
    }
  }
  async _enroll(params) {
    try {
      return await this._useSession(async (result) => {
        var _a2, _b2;
        const { data: sessionData, error: sessionError } = result;
        if (sessionError) {
          return this._returnResult({ data: null, error: sessionError });
        }
        const body = Object.assign({ friendly_name: params.friendlyName, factor_type: params.factorType }, params.factorType === "phone" ? { phone: params.phone } : params.factorType === "totp" ? { issuer: params.issuer } : {});
        const { data, error } = await _request(this.fetch, "POST", `${this.url}/factors`, {
          body,
          headers: this.headers,
          jwt: (_a2 = sessionData === null || sessionData === void 0 ? void 0 : sessionData.session) === null || _a2 === void 0 ? void 0 : _a2.access_token
        });
        if (error) {
          return this._returnResult({ data: null, error });
        }
        if (params.factorType === "totp" && data.type === "totp" && ((_b2 = data === null || data === void 0 ? void 0 : data.totp) === null || _b2 === void 0 ? void 0 : _b2.qr_code)) {
          data.totp.qr_code = `data:image/svg+xml;utf-8,${data.totp.qr_code}`;
        }
        return this._returnResult({ data, error: null });
      });
    } catch (error) {
      if (isAuthError(error)) {
        return this._returnResult({ data: null, error });
      }
      throw error;
    }
  }
  async _verify(params) {
    const run = async () => {
      try {
        return await this._useSession(async (result) => {
          var _a2;
          const { data: sessionData, error: sessionError } = result;
          if (sessionError) {
            return this._returnResult({ data: null, error: sessionError });
          }
          const body = Object.assign({ challenge_id: params.challengeId }, "webauthn" in params ? {
            webauthn: Object.assign(Object.assign({}, params.webauthn), { credential_response: params.webauthn.type === "create" ? serializeCredentialCreationResponse(params.webauthn.credential_response) : serializeCredentialRequestResponse(params.webauthn.credential_response) })
          } : { code: params.code });
          const { data, error } = await _request(this.fetch, "POST", `${this.url}/factors/${params.factorId}/verify`, {
            body,
            headers: this.headers,
            jwt: (_a2 = sessionData === null || sessionData === void 0 ? void 0 : sessionData.session) === null || _a2 === void 0 ? void 0 : _a2.access_token
          });
          if (error) {
            return this._returnResult({ data: null, error });
          }
          await this._saveSession(Object.assign({ expires_at: Math.round(Date.now() / 1e3) + data.expires_in }, data));
          await this._notifyAllSubscribers("MFA_CHALLENGE_VERIFIED", data);
          return this._returnResult({ data, error });
        });
      } catch (error) {
        if (isAuthError(error)) {
          return this._returnResult({ data: null, error });
        }
        throw error;
      }
    };
    if (this.lock != null) {
      return this._acquireLock(this.lockAcquireTimeout, run);
    }
    return run();
  }
  async _challenge(params) {
    const run = async () => {
      try {
        return await this._useSession(async (result) => {
          var _a2;
          const { data: sessionData, error: sessionError } = result;
          if (sessionError) {
            return this._returnResult({ data: null, error: sessionError });
          }
          const response = await _request(this.fetch, "POST", `${this.url}/factors/${params.factorId}/challenge`, {
            body: params,
            headers: this.headers,
            jwt: (_a2 = sessionData === null || sessionData === void 0 ? void 0 : sessionData.session) === null || _a2 === void 0 ? void 0 : _a2.access_token
          });
          if (response.error) {
            return response;
          }
          const { data } = response;
          if (data.type !== "webauthn") {
            return { data, error: null };
          }
          switch (data.webauthn.type) {
            case "create":
              return {
                data: Object.assign(Object.assign({}, data), { webauthn: Object.assign(Object.assign({}, data.webauthn), { credential_options: Object.assign(Object.assign({}, data.webauthn.credential_options), { publicKey: deserializeCredentialCreationOptions(data.webauthn.credential_options.publicKey) }) }) }),
                error: null
              };
            case "request":
              return {
                data: Object.assign(Object.assign({}, data), { webauthn: Object.assign(Object.assign({}, data.webauthn), { credential_options: Object.assign(Object.assign({}, data.webauthn.credential_options), { publicKey: deserializeCredentialRequestOptions(data.webauthn.credential_options.publicKey) }) }) }),
                error: null
              };
          }
        });
      } catch (error) {
        if (isAuthError(error)) {
          return this._returnResult({ data: null, error });
        }
        throw error;
      }
    };
    if (this.lock != null) {
      return this._acquireLock(this.lockAcquireTimeout, run);
    }
    return run();
  }
  /**
   * {@link GoTrueMFAApi#challengeAndVerify}
   */
  async _challengeAndVerify(params) {
    const { data: challengeData, error: challengeError } = await this._challenge({
      factorId: params.factorId
    });
    if (challengeError) {
      return this._returnResult({ data: null, error: challengeError });
    }
    return await this._verify({
      factorId: params.factorId,
      challengeId: challengeData.id,
      code: params.code
    });
  }
  /**
   * {@link GoTrueMFAApi#listFactors}
   */
  async _listFactors() {
    var _a2;
    const { data: { user }, error: userError } = await this.getUser();
    if (userError) {
      return { data: null, error: userError };
    }
    const data = {
      all: [],
      phone: [],
      totp: [],
      webauthn: [],
      recovery_code: []
    };
    for (const factor of (_a2 = user === null || user === void 0 ? void 0 : user.factors) !== null && _a2 !== void 0 ? _a2 : []) {
      data.all.push(factor);
      if (factor.status === "verified" && factor.factor_type in data && Array.isArray(data[factor.factor_type])) {
        ;
        data[factor.factor_type].push(factor);
      }
    }
    return {
      data,
      error: null
    };
  }
  /**
   * {@link GoTrueMFAApi#getAuthenticatorAssuranceLevel}
   */
  async _getAuthenticatorAssuranceLevel(jwt) {
    var _a2, _b2, _c, _d;
    if (jwt) {
      try {
        const { payload: payload2 } = decodeJWT(jwt);
        let currentLevel2 = null;
        if (payload2.aal) {
          currentLevel2 = payload2.aal;
        }
        let nextLevel2 = currentLevel2;
        const { data: { user }, error: userError } = await this.getUser(jwt);
        if (userError) {
          return this._returnResult({ data: null, error: userError });
        }
        const verifiedFactors2 = (_b2 = (_a2 = user === null || user === void 0 ? void 0 : user.factors) === null || _a2 === void 0 ? void 0 : _a2.filter((factor) => factor.status === "verified")) !== null && _b2 !== void 0 ? _b2 : [];
        if (verifiedFactors2.length > 0) {
          nextLevel2 = "aal2";
        }
        const currentAuthenticationMethods2 = payload2.amr || [];
        return { data: { currentLevel: currentLevel2, nextLevel: nextLevel2, currentAuthenticationMethods: currentAuthenticationMethods2 }, error: null };
      } catch (error) {
        if (isAuthError(error)) {
          return this._returnResult({ data: null, error });
        }
        throw error;
      }
    }
    const { data: { session }, error: sessionError } = await this.getSession();
    if (sessionError) {
      return this._returnResult({ data: null, error: sessionError });
    }
    if (!session) {
      return {
        data: { currentLevel: null, nextLevel: null, currentAuthenticationMethods: [] },
        error: null
      };
    }
    const { payload } = decodeJWT(session.access_token);
    let currentLevel = null;
    if (payload.aal) {
      currentLevel = payload.aal;
    }
    let nextLevel = currentLevel;
    const verifiedFactors = (_d = (_c = session.user.factors) === null || _c === void 0 ? void 0 : _c.filter((factor) => factor.status === "verified")) !== null && _d !== void 0 ? _d : [];
    if (verifiedFactors.length > 0) {
      nextLevel = "aal2";
    }
    const currentAuthenticationMethods = payload.amr || [];
    return { data: { currentLevel, nextLevel, currentAuthenticationMethods }, error: null };
  }
  /**
   * {@link AuthMFARecoveryCodesApi#getStatus}
   */
  async _getRecoveryCodesStatus() {
    assertRecoveryCodesExperimentalEnabled(this.experimental);
    try {
      return await this._useSession(async (result) => {
        var _a2;
        const { data: sessionData, error: sessionError } = result;
        if (sessionError) {
          return this._returnResult({ data: null, error: sessionError });
        }
        const { data, error } = await _request(this.fetch, "GET", `${this.url}/factors/recovery-codes`, {
          headers: this.headers,
          jwt: (_a2 = sessionData === null || sessionData === void 0 ? void 0 : sessionData.session) === null || _a2 === void 0 ? void 0 : _a2.access_token
        });
        if (error) {
          return this._returnResult({ data: null, error });
        }
        return this._returnResult({ data, error: null });
      });
    } catch (error) {
      if (isAuthError(error)) {
        return this._returnResult({ data: null, error });
      }
      throw error;
    }
  }
  /**
   * {@link AuthMFARecoveryCodesApi#generate}
   */
  async _generateRecoveryCodes(params) {
    assertRecoveryCodesExperimentalEnabled(this.experimental);
    try {
      return await this._useSession(async (result) => {
        var _a2;
        const { data: sessionData, error: sessionError } = result;
        if (sessionError) {
          return this._returnResult({ data: null, error: sessionError });
        }
        const { data, error } = await _request(this.fetch, "POST", `${this.url}/factors/recovery-codes`, {
          // The body is optional server-side; only send one when a name was given.
          body: (params === null || params === void 0 ? void 0 : params.friendlyName) ? { friendly_name: params.friendlyName } : void 0,
          headers: this.headers,
          jwt: (_a2 = sessionData === null || sessionData === void 0 ? void 0 : sessionData.session) === null || _a2 === void 0 ? void 0 : _a2.access_token
        });
        if (error) {
          return this._returnResult({ data: null, error });
        }
        return this._returnResult({ data, error: null });
      });
    } catch (error) {
      if (isAuthError(error)) {
        return this._returnResult({ data: null, error });
      }
      throw error;
    }
  }
  /**
   * {@link AuthMFARecoveryCodesApi#verify}
   */
  async _verifyRecoveryCode(params) {
    assertRecoveryCodesExperimentalEnabled(this.experimental);
    const run = async () => {
      try {
        return await this._useSession(async (result) => {
          var _a2;
          const { data: sessionData, error: sessionError } = result;
          if (sessionError) {
            return this._returnResult({ data: null, error: sessionError });
          }
          const { data, error } = await _request(this.fetch, "POST", `${this.url}/factors/recovery-codes/verify`, {
            body: { code: params.code },
            headers: this.headers,
            jwt: (_a2 = sessionData === null || sessionData === void 0 ? void 0 : sessionData.session) === null || _a2 === void 0 ? void 0 : _a2.access_token
          });
          if (error) {
            return this._returnResult({ data: null, error });
          }
          const session = Object.assign({ expires_at: expiresAt(data.expires_in) }, data);
          await this._saveSession(session);
          await this._notifyAllSubscribers("MFA_CHALLENGE_VERIFIED", session);
          return this._returnResult({ data, error: null });
        });
      } catch (error) {
        if (isAuthError(error)) {
          return this._returnResult({ data: null, error });
        }
        throw error;
      }
    };
    if (this.lock != null) {
      return this._acquireLock(this.lockAcquireTimeout, run);
    }
    return run();
  }
  /**
   * {@link AuthMFARecoveryCodesApi#regenerate}
   */
  async _regenerateRecoveryCodes() {
    assertRecoveryCodesExperimentalEnabled(this.experimental);
    try {
      return await this._useSession(async (result) => {
        var _a2;
        const { data: sessionData, error: sessionError } = result;
        if (sessionError) {
          return this._returnResult({ data: null, error: sessionError });
        }
        const { data, error } = await _request(this.fetch, "POST", `${this.url}/factors/recovery-codes/regenerate`, {
          headers: this.headers,
          jwt: (_a2 = sessionData === null || sessionData === void 0 ? void 0 : sessionData.session) === null || _a2 === void 0 ? void 0 : _a2.access_token
        });
        if (error) {
          return this._returnResult({ data: null, error });
        }
        return this._returnResult({ data, error: null });
      });
    } catch (error) {
      if (isAuthError(error)) {
        return this._returnResult({ data: null, error });
      }
      throw error;
    }
  }
  /**
   * {@link AuthMFARecoveryCodesApi#unenroll}
   */
  async _unenrollRecoveryCodes() {
    assertRecoveryCodesExperimentalEnabled(this.experimental);
    try {
      return await this._useSession(async (result) => {
        var _a2;
        const { data: sessionData, error: sessionError } = result;
        if (sessionError) {
          return this._returnResult({ data: null, error: sessionError });
        }
        const { data, error } = await _request(this.fetch, "DELETE", `${this.url}/factors/recovery-codes`, {
          headers: this.headers,
          jwt: (_a2 = sessionData === null || sessionData === void 0 ? void 0 : sessionData.session) === null || _a2 === void 0 ? void 0 : _a2.access_token
        });
        if (error) {
          return this._returnResult({ data: null, error });
        }
        return this._returnResult({ data, error: null });
      });
    } catch (error) {
      if (isAuthError(error)) {
        return this._returnResult({ data: null, error });
      }
      throw error;
    }
  }
  /**
   * Retrieves details about an OAuth authorization request.
   * Only relevant when the OAuth 2.1 server is enabled in Supabase Auth.
   *
   * Returns authorization details including client info, scopes, and user information.
   * If the response includes only a redirect_url field, it means consent was already given - the caller
   * should handle the redirect manually if needed.
   */
  async _getAuthorizationDetails(authorizationId) {
    try {
      return await this._useSession(async (result) => {
        const { data: { session }, error: sessionError } = result;
        if (sessionError) {
          return this._returnResult({ data: null, error: sessionError });
        }
        if (!session) {
          return this._returnResult({ data: null, error: new AuthSessionMissingError() });
        }
        return await _request(this.fetch, "GET", `${this.url}/oauth/authorizations/${authorizationId}`, {
          headers: this.headers,
          jwt: session.access_token,
          xform: (data) => ({ data, error: null })
        });
      });
    } catch (error) {
      if (isAuthError(error)) {
        return this._returnResult({ data: null, error });
      }
      throw error;
    }
  }
  /**
   * Approves an OAuth authorization request.
   * Only relevant when the OAuth 2.1 server is enabled in Supabase Auth.
   */
  async _approveAuthorization(authorizationId, options2) {
    try {
      return await this._useSession(async (result) => {
        const { data: { session }, error: sessionError } = result;
        if (sessionError) {
          return this._returnResult({ data: null, error: sessionError });
        }
        if (!session) {
          return this._returnResult({ data: null, error: new AuthSessionMissingError() });
        }
        const response = await _request(this.fetch, "POST", `${this.url}/oauth/authorizations/${authorizationId}/consent`, {
          headers: this.headers,
          jwt: session.access_token,
          body: { action: "approve" },
          xform: (data) => ({ data, error: null })
        });
        if (response.data && response.data.redirect_url) {
          if (isBrowser() && !(options2 === null || options2 === void 0 ? void 0 : options2.skipBrowserRedirect)) {
            window.location.assign(response.data.redirect_url);
          }
        }
        return response;
      });
    } catch (error) {
      if (isAuthError(error)) {
        return this._returnResult({ data: null, error });
      }
      throw error;
    }
  }
  /**
   * Denies an OAuth authorization request.
   * Only relevant when the OAuth 2.1 server is enabled in Supabase Auth.
   */
  async _denyAuthorization(authorizationId, options2) {
    try {
      return await this._useSession(async (result) => {
        const { data: { session }, error: sessionError } = result;
        if (sessionError) {
          return this._returnResult({ data: null, error: sessionError });
        }
        if (!session) {
          return this._returnResult({ data: null, error: new AuthSessionMissingError() });
        }
        const response = await _request(this.fetch, "POST", `${this.url}/oauth/authorizations/${authorizationId}/consent`, {
          headers: this.headers,
          jwt: session.access_token,
          body: { action: "deny" },
          xform: (data) => ({ data, error: null })
        });
        if (response.data && response.data.redirect_url) {
          if (isBrowser() && !(options2 === null || options2 === void 0 ? void 0 : options2.skipBrowserRedirect)) {
            window.location.assign(response.data.redirect_url);
          }
        }
        return response;
      });
    } catch (error) {
      if (isAuthError(error)) {
        return this._returnResult({ data: null, error });
      }
      throw error;
    }
  }
  /**
   * Lists all OAuth grants that the authenticated user has authorized.
   * Only relevant when the OAuth 2.1 server is enabled in Supabase Auth.
   */
  async _listOAuthGrants() {
    try {
      return await this._useSession(async (result) => {
        const { data: { session }, error: sessionError } = result;
        if (sessionError) {
          return this._returnResult({ data: null, error: sessionError });
        }
        if (!session) {
          return this._returnResult({ data: null, error: new AuthSessionMissingError() });
        }
        return await _request(this.fetch, "GET", `${this.url}/user/oauth/grants`, {
          headers: this.headers,
          jwt: session.access_token,
          xform: (data) => ({ data, error: null })
        });
      });
    } catch (error) {
      if (isAuthError(error)) {
        return this._returnResult({ data: null, error });
      }
      throw error;
    }
  }
  /**
   * Revokes a user's OAuth grant for a specific client.
   * Only relevant when the OAuth 2.1 server is enabled in Supabase Auth.
   */
  async _revokeOAuthGrant(options2) {
    try {
      return await this._useSession(async (result) => {
        const { data: { session }, error: sessionError } = result;
        if (sessionError) {
          return this._returnResult({ data: null, error: sessionError });
        }
        if (!session) {
          return this._returnResult({ data: null, error: new AuthSessionMissingError() });
        }
        await _request(this.fetch, "DELETE", `${this.url}/user/oauth/grants`, {
          headers: this.headers,
          jwt: session.access_token,
          query: { client_id: options2.clientId },
          noResolveJson: true
        });
        return { data: {}, error: null };
      });
    } catch (error) {
      if (isAuthError(error)) {
        return this._returnResult({ data: null, error });
      }
      throw error;
    }
  }
  async fetchJwk(kid, jwks = { keys: [] }) {
    let jwk = jwks.keys.find((key) => key.kid === kid);
    if (jwk) {
      return jwk;
    }
    const now = Date.now();
    jwk = this.jwks.keys.find((key) => key.kid === kid);
    if (jwk && this.jwks_cached_at + JWKS_TTL > now) {
      return jwk;
    }
    const { data, error } = await _request(this.fetch, "GET", `${this.url}/.well-known/jwks.json`, {
      headers: this.headers
    });
    if (error) {
      throw error;
    }
    if (!data.keys || data.keys.length === 0) {
      return null;
    }
    this.jwks = data;
    this.jwks_cached_at = now;
    jwk = data.keys.find((key) => key.kid === kid);
    if (!jwk) {
      return null;
    }
    return jwk;
  }
  /**
   * Extracts the JWT claims present in the access token by first verifying the
   * JWT against the server's JSON Web Key Set endpoint
   * `/.well-known/jwks.json` which is often cached, resulting in significantly
   * faster responses. Prefer this method over {@link GoTrueClient.getUser} which always
   * sends a request to the Auth server for each JWT.
   *
   * If the project is not using an asymmetric JWT signing key (like ECC or
   * RSA) it always sends a request to the Auth server (similar to
   * {@link GoTrueClient.getUser}) to verify the JWT.
   *
   * @param jwt An optional specific JWT you wish to verify, not the one you
   *            can obtain from {@link GoTrueClient.getSession}.
   * @param options Various additional options that allow you to customize the
   *                behavior of this method.
   *
   * @category Auth
   *
   * @remarks
   * - Parses the user's [access token](/docs/guides/auth/sessions#access-token-jwt-claims) as a [JSON Web Token (JWT)](/docs/guides/auth/jwts) and returns its components if valid and not expired.
   * - If your project is using asymmetric JWT signing keys, then the verification is done locally usually without a network request using the [WebCrypto API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API).
   * - A network request is sent to your project's JWT signing key discovery endpoint `https://project-id.supabase.co/auth/v1/.well-known/jwks.json`, which is cached locally. If your environment is ephemeral, such as a Lambda function that is destroyed after every request, a network request will be sent for each new invocation. Supabase provides a network-edge cache providing fast responses for these situations.
   * - If the user's access token is about to expire when calling this function, the user's session will first be refreshed before validating the JWT.
   * - If your project is using a symmetric secret to sign the JWT, it always sends a request similar to `getUser()` to validate the JWT at the server before returning the decoded token. This is also used if the WebCrypto API is not available in the environment. Make sure you polyfill it in such situations.
   * - The returned claims can be customized per project using the [Custom Access Token Hook](/docs/guides/auth/auth-hooks/custom-access-token-hook).
   *
   * @example Get JWT claims, header and signature
   * ```js
   * const { data, error } = await supabase.auth.getClaims()
   * ```
   *
   * @exampleResponse Get JWT claims, header and signature
   * ```json
   * {
   *   "data": {
   *     "claims": {
   *       "aal": "aal1",
   *       "amr": [{
   *         "method": "email",
   *         "timestamp": 1715766000
   *       }],
   *       "app_metadata": {},
   *       "aud": "authenticated",
   *       "email": "example@email.com",
   *       "exp": 1715769600,
   *       "iat": 1715766000,
   *       "is_anonymous": false,
   *       "iss": "https://project-id.supabase.co/auth/v1",
   *       "phone": "+13334445555",
   *       "role": "authenticated",
   *       "session_id": "11111111-1111-1111-1111-111111111111",
   *       "sub": "11111111-1111-1111-1111-111111111111",
   *       "user_metadata": {}
   *     },
   *     "header": {
   *       "alg": "RS256",
   *       "typ": "JWT",
   *       "kid": "11111111-1111-1111-1111-111111111111"
   *     },
   *     "signature": [/** Uint8Array *\/],
   *   },
   *   "error": null
   * }
   * ```
   */
  async getClaims(jwt, options2 = {}) {
    try {
      let token = jwt;
      if (!token) {
        const { data, error } = await this.getSession();
        if (error || !data.session) {
          return this._returnResult({ data: null, error });
        }
        token = data.session.access_token;
      }
      const { header, payload, signature, raw: { header: rawHeader, payload: rawPayload } } = decodeJWT(token);
      if (!(options2 === null || options2 === void 0 ? void 0 : options2.allowExpired)) {
        try {
          validateExp(payload.exp);
        } catch (e) {
          throw new AuthInvalidJwtError(e instanceof Error ? e.message : "JWT validation failed");
        }
      }
      const signingKey = !header.alg || header.alg.startsWith("HS") || !header.kid || !("crypto" in globalThis && "subtle" in globalThis.crypto) ? null : await this.fetchJwk(header.kid, (options2 === null || options2 === void 0 ? void 0 : options2.keys) ? { keys: options2.keys } : options2 === null || options2 === void 0 ? void 0 : options2.jwks);
      if (!signingKey) {
        const { error } = await this.getUser(token);
        if (error) {
          throw error;
        }
        return {
          data: {
            claims: payload,
            header,
            signature
          },
          error: null
        };
      }
      const algorithm = getAlgorithm(header.alg);
      const publicKey = await crypto.subtle.importKey("jwk", signingKey, algorithm, true, [
        "verify"
      ]);
      const isValid = await crypto.subtle.verify(algorithm, publicKey, signature, stringToUint8Array(`${rawHeader}.${rawPayload}`));
      if (!isValid) {
        throw new AuthInvalidJwtError("Invalid JWT signature");
      }
      return {
        data: {
          claims: payload,
          header,
          signature
        },
        error: null
      };
    } catch (error) {
      if (isAuthError(error)) {
        return this._returnResult({ data: null, error });
      }
      throw error;
    }
  }
  // --- Passkey Methods ---
  /**
   * Sign in with a passkey. Handles the full WebAuthn ceremony:
   * 1. Fetches authentication challenge from server
   * 2. Prompts user via navigator.credentials.get()
   * 3. Verifies credential with server and creates session
   *
   * Pass `options.mediation: 'conditional'` to use WebAuthn Conditional UI
   * (passkey autofill) instead of the modal picker; the value is forwarded to
   * `navigator.credentials.get()` unchanged.
   *
   * The challenge fetched in step 1 expires after the server's
   * GOTRUE_WEBAUTHN_CHALLENGE_EXPIRY_DURATION (5 minutes by default). With
   * `mediation: 'conditional'` the autofill prompt can stay pending for longer
   * than that: the browser ceremony then still succeeds, but verification fails
   * with `error_code: "webauthn_challenge_expired"`. Recover by calling
   * `signInWithPasskey()` again. It fetches a fresh challenge and, unless you
   * passed your own `options.signal`, cancels the pending ceremony first, so
   * the browser never sees two concurrent WebAuthn requests; the earlier call
   * resolves with a `WebAuthnError` whose code is `ERROR_CEREMONY_ABORTED`. If
   * you pass your own `signal`, abort it before retrying.
   *
   * @category Auth
   *
   * @example Sign in with Conditional UI (passkey autofill)
   * ```js
   * // <input autocomplete="username webauthn" /> somewhere on the page
   * const { data, error } = await supabase.auth.signInWithPasskey({
   *   options: {
   *     mediation: 'conditional'
   *   }
   * });
   * ```
   */
  async signInWithPasskey(credentials) {
    var _a2, _b2, _c, _d;
    try {
      if (!browserSupportsWebAuthn()) {
        return this._returnResult({
          data: null,
          error: new AuthUnknownError("Browser does not support WebAuthn", null)
        });
      }
      const { data: options2, error: optionsError } = await this._startPasskeyAuthentication({
        options: { captchaToken: (_a2 = credentials === null || credentials === void 0 ? void 0 : credentials.options) === null || _a2 === void 0 ? void 0 : _a2.captchaToken }
      });
      if (optionsError || !options2) {
        return this._returnResult({ data: null, error: optionsError });
      }
      const publicKeyOptions = deserializeCredentialRequestOptions(options2.options);
      const signal = (_c = (_b2 = credentials === null || credentials === void 0 ? void 0 : credentials.options) === null || _b2 === void 0 ? void 0 : _b2.signal) !== null && _c !== void 0 ? _c : webAuthnAbortService.createNewAbortSignal();
      const { data: credential, error: credentialError } = await getCredential({
        publicKey: publicKeyOptions,
        signal,
        mediation: (_d = credentials === null || credentials === void 0 ? void 0 : credentials.options) === null || _d === void 0 ? void 0 : _d.mediation
      });
      if (credentialError || !credential) {
        return this._returnResult({
          data: null,
          error: credentialError !== null && credentialError !== void 0 ? credentialError : new AuthUnknownError("WebAuthn ceremony failed", null)
        });
      }
      const serialized = serializeCredentialRequestResponse(credential);
      return this._verifyPasskeyAuthentication({
        challengeId: options2.challenge_id,
        credential: serialized
      });
    } catch (error) {
      if (isAuthError(error)) {
        return this._returnResult({ data: null, error });
      }
      throw error;
    }
  }
  /**
   * Register a passkey for the current authenticated user. Handles the full WebAuthn ceremony:
   * 1. Fetches registration challenge from server
   * 2. Prompts user via navigator.credentials.create()
   * 3. Verifies credential with server
   *
   * Requires an active session.
   *
   * @category Auth
   */
  async registerPasskey(credentials) {
    var _a2, _b2;
    try {
      if (!browserSupportsWebAuthn()) {
        return this._returnResult({
          data: null,
          error: new AuthUnknownError("Browser does not support WebAuthn", null)
        });
      }
      const { data: options2, error: optionsError } = await this._startPasskeyRegistration();
      if (optionsError || !options2) {
        return this._returnResult({ data: null, error: optionsError });
      }
      const publicKeyOptions = deserializeCredentialCreationOptions(options2.options);
      const signal = (_b2 = (_a2 = credentials === null || credentials === void 0 ? void 0 : credentials.options) === null || _a2 === void 0 ? void 0 : _a2.signal) !== null && _b2 !== void 0 ? _b2 : webAuthnAbortService.createNewAbortSignal();
      const { data: credential, error: credentialError } = await createCredential({
        publicKey: publicKeyOptions,
        signal
      });
      if (credentialError || !credential) {
        return this._returnResult({
          data: null,
          error: credentialError !== null && credentialError !== void 0 ? credentialError : new AuthUnknownError("WebAuthn ceremony failed", null)
        });
      }
      const serialized = serializeCredentialCreationResponse(credential);
      return this._verifyPasskeyRegistration({
        challengeId: options2.challenge_id,
        credential: serialized
      });
    } catch (error) {
      if (isAuthError(error)) {
        return this._returnResult({ data: null, error });
      }
      throw error;
    }
  }
  /**
   * Start passkey registration for the current authenticated user.
   * Returns WebAuthn credential creation options to pass to navigator.credentials.create().
   */
  async _startPasskeyRegistration() {
    try {
      return await this._useSession(async (result) => {
        const { data: { session }, error: sessionError } = result;
        if (sessionError) {
          return this._returnResult({ data: null, error: sessionError });
        }
        if (!session) {
          return this._returnResult({ data: null, error: new AuthSessionMissingError() });
        }
        const { data, error } = await _request(this.fetch, "POST", `${this.url}/passkeys/registration/options`, {
          headers: this.headers,
          jwt: session.access_token,
          body: {}
        });
        if (error) {
          return this._returnResult({ data: null, error });
        }
        return this._returnResult({ data, error: null });
      });
    } catch (error) {
      if (isAuthError(error)) {
        return this._returnResult({ data: null, error });
      }
      throw error;
    }
  }
  /**
   * Verify passkey registration with the credential response.
   * The credentialResponse should be the serialized output of navigator.credentials.create().
   */
  async _verifyPasskeyRegistration(params) {
    try {
      return await this._useSession(async (result) => {
        const { data: { session }, error: sessionError } = result;
        if (sessionError) {
          return this._returnResult({ data: null, error: sessionError });
        }
        if (!session) {
          return this._returnResult({ data: null, error: new AuthSessionMissingError() });
        }
        const { data, error } = await _request(this.fetch, "POST", `${this.url}/passkeys/registration/verify`, {
          headers: this.headers,
          jwt: session.access_token,
          body: {
            challenge_id: params.challengeId,
            credential: params.credential
          }
        });
        if (error) {
          return this._returnResult({ data: null, error });
        }
        return this._returnResult({ data, error: null });
      });
    } catch (error) {
      if (isAuthError(error)) {
        return this._returnResult({ data: null, error });
      }
      throw error;
    }
  }
  /**
   * Start passkey authentication.
   * Returns WebAuthn credential request options to pass to navigator.credentials.get().
   */
  async _startPasskeyAuthentication(params) {
    var _a2;
    try {
      const { data, error } = await _request(this.fetch, "POST", `${this.url}/passkeys/authentication/options`, {
        headers: this.headers,
        body: {
          gotrue_meta_security: { captcha_token: (_a2 = params === null || params === void 0 ? void 0 : params.options) === null || _a2 === void 0 ? void 0 : _a2.captchaToken }
        }
      });
      if (error) {
        return this._returnResult({ data: null, error });
      }
      return this._returnResult({ data, error: null });
    } catch (error) {
      if (isAuthError(error)) {
        return this._returnResult({ data: null, error });
      }
      throw error;
    }
  }
  /**
   * Verify passkey authentication and create a session.
   * The credential should be the serialized output of navigator.credentials.get().
   */
  async _verifyPasskeyAuthentication(params) {
    try {
      const { data, error } = await _request(this.fetch, "POST", `${this.url}/passkeys/authentication/verify`, {
        headers: this.headers,
        body: {
          challenge_id: params.challengeId,
          credential: params.credential
        },
        xform: _sessionResponse
      });
      if (error) {
        return this._returnResult({ data: null, error });
      }
      if (data.session) {
        await this._saveSession(data.session);
        await this._notifyAllSubscribers("SIGNED_IN", data.session);
      }
      return this._returnResult({ data, error: null });
    } catch (error) {
      if (isAuthError(error)) {
        return this._returnResult({ data: null, error });
      }
      throw error;
    }
  }
  /**
   * List all passkeys for the current user.
   */
  async _listPasskeys() {
    try {
      return await this._useSession(async (result) => {
        const { data: { session }, error: sessionError } = result;
        if (sessionError) {
          return this._returnResult({ data: null, error: sessionError });
        }
        if (!session) {
          return this._returnResult({ data: null, error: new AuthSessionMissingError() });
        }
        const { data, error } = await _request(this.fetch, "GET", `${this.url}/passkeys`, {
          headers: this.headers,
          jwt: session.access_token,
          xform: (data2) => ({ data: data2, error: null })
        });
        if (error) {
          return this._returnResult({ data: null, error });
        }
        return this._returnResult({ data, error: null });
      });
    } catch (error) {
      if (isAuthError(error)) {
        return this._returnResult({ data: null, error });
      }
      throw error;
    }
  }
  /**
   * Update a passkey.
   */
  async _updatePasskey(params) {
    try {
      return await this._useSession(async (result) => {
        const { data: { session }, error: sessionError } = result;
        if (sessionError) {
          return this._returnResult({ data: null, error: sessionError });
        }
        if (!session) {
          return this._returnResult({ data: null, error: new AuthSessionMissingError() });
        }
        const { data, error } = await _request(this.fetch, "PATCH", `${this.url}/passkeys/${params.passkeyId}`, {
          headers: this.headers,
          jwt: session.access_token,
          body: { friendly_name: params.friendlyName }
        });
        if (error) {
          return this._returnResult({ data: null, error });
        }
        return this._returnResult({ data, error: null });
      });
    } catch (error) {
      if (isAuthError(error)) {
        return this._returnResult({ data: null, error });
      }
      throw error;
    }
  }
  /**
   * Delete a passkey.
   */
  async _deletePasskey(params) {
    try {
      return await this._useSession(async (result) => {
        const { data: { session }, error: sessionError } = result;
        if (sessionError) {
          return this._returnResult({ data: null, error: sessionError });
        }
        if (!session) {
          return this._returnResult({ data: null, error: new AuthSessionMissingError() });
        }
        const { error } = await _request(this.fetch, "DELETE", `${this.url}/passkeys/${params.passkeyId}`, {
          headers: this.headers,
          jwt: session.access_token,
          noResolveJson: true
        });
        if (error) {
          return this._returnResult({ data: null, error });
        }
        return this._returnResult({ data: null, error: null });
      });
    } catch (error) {
      if (isAuthError(error)) {
        return this._returnResult({ data: null, error });
      }
      throw error;
    }
  }
};
GoTrueClient.nextInstanceID = {};
var GoTrueClient_default = GoTrueClient;

// node_modules/@supabase/auth-js/dist/module/AuthClient.js
var AuthClient = GoTrueClient_default;
var AuthClient_default = AuthClient;

// node_modules/@supabase/supabase-js/dist/index.mjs
var version4 = "2.119.2";
function _typeof3(o) {
  "@babel/helpers - typeof";
  return _typeof3 = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(o$1) {
    return typeof o$1;
  } : function(o$1) {
    return o$1 && "function" == typeof Symbol && o$1.constructor === Symbol && o$1 !== Symbol.prototype ? "symbol" : typeof o$1;
  }, _typeof3(o);
}
function toPrimitive3(t, r) {
  if ("object" != _typeof3(t) || !t) return t;
  var e = t[Symbol.toPrimitive];
  if (void 0 !== e) {
    var i2 = e.call(t, r || "default");
    if ("object" != _typeof3(i2)) return i2;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return ("string" === r ? String : Number)(t);
}
function toPropertyKey3(t) {
  var i2 = toPrimitive3(t, "string");
  return "symbol" == _typeof3(i2) ? i2 : i2 + "";
}
function _defineProperty3(e, r, t) {
  return (r = toPropertyKey3(r)) in e ? Object.defineProperty(e, r, {
    value: t,
    enumerable: true,
    configurable: true,
    writable: true
  }) : e[r] = t, e;
}
function ownKeys3(e, r) {
  var t = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var o = Object.getOwnPropertySymbols(e);
    r && (o = o.filter(function(r$1) {
      return Object.getOwnPropertyDescriptor(e, r$1).enumerable;
    })), t.push.apply(t, o);
  }
  return t;
}
function _objectSpread23(e) {
  for (var r = 1; r < arguments.length; r++) {
    var t = null != arguments[r] ? arguments[r] : {};
    r % 2 ? ownKeys3(Object(t), true).forEach(function(r$1) {
      _defineProperty3(e, r$1, t[r$1]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys3(Object(t)).forEach(function(r$1) {
      Object.defineProperty(e, r$1, Object.getOwnPropertyDescriptor(t, r$1));
    });
  }
  return e;
}
function asString(value) {
  return typeof value === "string" && value.length > 0 ? value : void 0;
}
function detectDenoPlatform(globals) {
  if (typeof globals.EdgeRuntime === "object" && globals.EdgeRuntime !== null) return {
    platform: "edge-runtime",
    platformVersion: asString(globals.SUPABASE_VERSION)
  };
  if (typeof globals.Netlify !== "undefined") return { platform: "netlify-edge" };
  return {};
}
function detectElectronFromUserAgent(userAgent) {
  var _userAgent$match;
  const electronVersion = userAgent === null || userAgent === void 0 || (_userAgent$match = userAgent.match(/\bElectron\/([\w.-]+)/)) === null || _userAgent$match === void 0 ? void 0 : _userAgent$match[1];
  return electronVersion ? {
    framework: "electron",
    frameworkVersion: electronVersion
  } : {};
}
function detectClientEnvironment(globals = globalThis) {
  var _globals$navigator, _globals$navigator2, _globals$process, _asString, _globals$process2;
  const userAgent = asString((_globals$navigator = globals.navigator) === null || _globals$navigator === void 0 ? void 0 : _globals$navigator.userAgent);
  if (userAgent === "Cloudflare-Workers") return { platform: "cloudflare-workers" };
  if (typeof globals.Deno !== "undefined") {
    var _globals$Deno$version;
    return _objectSpread23(_objectSpread23({}, detectDenoPlatform(globals)), {}, {
      runtime: "deno",
      runtimeVersion: asString((_globals$Deno$version = globals.Deno.version) === null || _globals$Deno$version === void 0 ? void 0 : _globals$Deno$version.deno)
    });
  }
  if (typeof globals.Bun !== "undefined") return {
    runtime: "bun",
    runtimeVersion: asString(globals.Bun.version)
  };
  if (typeof globals.EdgeRuntime === "string") return { platform: "vercel-edge-runtime" };
  if (((_globals$navigator2 = globals.navigator) === null || _globals$navigator2 === void 0 ? void 0 : _globals$navigator2.product) === "ReactNative") return { framework: "react-native" };
  if (typeof globals.document !== "undefined" || typeof globals.WorkerGlobalScope !== "undefined") return _objectSpread23({ platform: "browser" }, detectElectronFromUserAgent(userAgent));
  const processVersions = (_globals$process = globals.process) === null || _globals$process === void 0 ? void 0 : _globals$process["versions"];
  const electronVersion = asString(processVersions === null || processVersions === void 0 ? void 0 : processVersions["electron"]);
  return _objectSpread23({
    runtime: "node",
    runtimeVersion: (_asString = asString((_globals$process2 = globals.process) === null || _globals$process2 === void 0 ? void 0 : _globals$process2["version"])) === null || _asString === void 0 ? void 0 : _asString.replace(/^v/, "")
  }, electronVersion ? {
    framework: "electron",
    frameworkVersion: electronVersion
  } : {});
}
function formatClientEnvironment(environment) {
  return [
    ["platform", environment.platform],
    ["platform-version", environment.platformVersion],
    ["runtime", environment.runtime],
    ["runtime-version", environment.runtimeVersion],
    ["framework", environment.framework],
    ["framework-version", environment.frameworkVersion]
  ].filter(([, value]) => value).map(([key, value]) => `${key}=${value}`);
}
var DEFAULT_HEADERS3 = { "X-Client-Info": [`supabase-js/${version4}`, ...formatClientEnvironment(detectClientEnvironment())].join("; ") };
var DEFAULT_GLOBAL_OPTIONS = { headers: DEFAULT_HEADERS3 };
var DEFAULT_DB_OPTIONS = { schema: "public" };
var DEFAULT_AUTH_OPTIONS = {
  autoRefreshToken: true,
  persistSession: true,
  detectSessionInUrl: true,
  flowType: "implicit"
};
var DEFAULT_REALTIME_OPTIONS = {};
var DEFAULT_TRACE_PROPAGATION_OPTIONS = {
  enabled: false,
  respectSamplingDecision: true
};
function parseTraceParent(traceparent) {
  if (!traceparent || typeof traceparent !== "string") return null;
  const parts = traceparent.split("-");
  if (parts.length !== 4) return null;
  const [version$1, traceId, parentId, traceFlags] = parts;
  if (version$1.length !== 2 || traceId.length !== 32 || parentId.length !== 16 || traceFlags.length !== 2) return null;
  const hexRegex = /^[0-9a-f]+$/i;
  if (!hexRegex.test(version$1) || !hexRegex.test(traceId) || !hexRegex.test(parentId) || !hexRegex.test(traceFlags)) return null;
  if (traceId === "00000000000000000000000000000000" || parentId === "0000000000000000") return null;
  return {
    version: version$1,
    traceId,
    parentId,
    traceFlags,
    isSampled: (parseInt(traceFlags, 16) & 1) === 1
  };
}
function shouldPropagateToTarget(targetUrl, targets) {
  if (!targetUrl || !targets || targets.length === 0) return false;
  let url;
  if (targetUrl instanceof URL) url = targetUrl;
  else try {
    url = new URL(targetUrl);
  } catch (error) {
    return false;
  }
  for (const target of targets) try {
    if (typeof target === "string") {
      if (matchStringTarget(url.hostname, target)) return true;
    } else if (target instanceof RegExp) {
      if (target.test(url.hostname)) return true;
    } else if (typeof target === "function") {
      if (target(url)) return true;
    }
  } catch (error) {
    continue;
  }
  return false;
}
function matchStringTarget(hostname, target) {
  if (target === hostname) return true;
  if (target.startsWith("*.")) {
    const domain = target.slice(2);
    if (hostname.endsWith(domain)) {
      if (hostname === domain || hostname.endsWith("." + domain)) return true;
    }
  }
  return false;
}
function getDefaultPropagationTargets(supabaseUrl) {
  const targets = [];
  try {
    const url = new URL(supabaseUrl);
    targets.push(url.hostname);
  } catch (error) {
  }
  targets.push("*.supabase.co", "*.supabase.in");
  targets.push("localhost", "127.0.0.1", "[::1]");
  return targets;
}
var resolveFetch4 = (customFetch) => {
  if (customFetch) return (...args) => customFetch(...args);
  return (...args) => fetch(...args);
};
var resolveHeadersConstructor = () => {
  return Headers;
};
var isNewApiKey = (key) => key.startsWith("sb_publishable_") || key.startsWith("sb_secret_");
var TEMP_KEY_PREFIX = "sb_temp_";
var warnedKeySubtypes = /* @__PURE__ */ new Set();
var checkApiKeyFormat = (key) => {
  var _key$match$, _key$match;
  if (!key.startsWith("sb_") || isNewApiKey(key) || key.startsWith(TEMP_KEY_PREFIX)) return;
  const subtype = (_key$match$ = (_key$match = key.match(/^sb_[a-zA-Z0-9]+_/)) === null || _key$match === void 0 ? void 0 : _key$match[0]) !== null && _key$match$ !== void 0 ? _key$match$ : "unknown";
  if (warnedKeySubtypes.has(subtype)) return;
  warnedKeySubtypes.add(subtype);
  console.warn("@supabase/supabase-js: Unrecognized Supabase API key format. The client will proceed and send this key as-is; if you see authentication errors you may need to upgrade @supabase/supabase-js to a version that recognizes this key type.");
};
var fetchWithAuth = (supabaseKey, supabaseUrl, getAccessToken, customFetch, tracePropagationOptions, options2) => {
  const fetch$1 = resolveFetch4(customFetch);
  const HeadersConstructor = resolveHeadersConstructor();
  const traceEnabled = (tracePropagationOptions === null || tracePropagationOptions === void 0 ? void 0 : tracePropagationOptions.enabled) === true;
  const respectSampling = (tracePropagationOptions === null || tracePropagationOptions === void 0 ? void 0 : tracePropagationOptions.respectSamplingDecision) !== false;
  const traceTargets = traceEnabled ? getDefaultPropagationTargets(supabaseUrl) : null;
  const allowKeyAsBearer = !((options2 === null || options2 === void 0 ? void 0 : options2.omitApiKeyAsBearer) && isNewApiKey(supabaseKey));
  return async (input2, init) => {
    const realToken = await getAccessToken();
    let headers = new HeadersConstructor(init === null || init === void 0 ? void 0 : init.headers);
    if (!headers.has("apikey")) headers.set("apikey", supabaseKey);
    if (!headers.has("Authorization")) {
      const bearer = realToken !== null && realToken !== void 0 ? realToken : allowKeyAsBearer ? supabaseKey : null;
      if (bearer) headers.set("Authorization", `Bearer ${bearer}`);
    }
    if (traceTargets) {
      const traceHeaders = getTraceHeaders(input2, traceTargets, respectSampling);
      if (traceHeaders) {
        if (traceHeaders.traceparent && !headers.has("traceparent")) headers.set("traceparent", traceHeaders.traceparent);
        if (traceHeaders.tracestate && !headers.has("tracestate")) headers.set("tracestate", traceHeaders.tracestate);
        if (traceHeaders.baggage && !headers.has("baggage")) headers.set("baggage", traceHeaders.baggage);
      }
    }
    return fetch$1(input2, _objectSpread23(_objectSpread23({}, init), {}, { headers }));
  };
};
var warnedMissingTracingRuntime = false;
var warnedNonW3CPropagator = false;
function getTraceHeaders(input2, targets, respectSampling) {
  const extractTraceContext = getTraceContextExtractor();
  if (!extractTraceContext) {
    if (!warnedMissingTracingRuntime) {
      warnedMissingTracingRuntime = true;
      console.warn("@supabase/supabase-js: tracePropagation is enabled but the tracing runtime is not loaded, so trace headers will not be attached. Add `import '@supabase/supabase-js/tracing'` at your application entry point (requires the OpenTelemetry API package to be installed). The CDN/UMD build does not support trace propagation.");
    }
    return null;
  }
  if (!shouldPropagateToTarget(typeof input2 === "string" ? input2 : input2 instanceof URL ? input2 : input2.url, targets)) return null;
  const traceContext = extractTraceContext();
  if (!traceContext || !traceContext.traceparent) {
    var _traceContext$carrier;
    if ((traceContext === null || traceContext === void 0 || (_traceContext$carrier = traceContext.carrierKeys) === null || _traceContext$carrier === void 0 ? void 0 : _traceContext$carrier.length) && !warnedNonW3CPropagator) {
      warnedNonW3CPropagator = true;
      const sentryHint = traceContext.carrierKeys.includes("sentry-trace") ? " Sentry detected: set `propagateTraceparent: true` in Sentry.init() to emit it." : " Configure your tracing SDK to emit W3C trace context on outgoing requests.";
      console.warn(`@supabase/supabase-js: tracePropagation is enabled and a tracing SDK is active, but its propagator wrote [${traceContext.carrierKeys.join(", ")}] and no W3C traceparent header, so trace headers will not be attached.` + sentryHint);
    }
    return null;
  }
  if (respectSampling) {
    const parsed = parseTraceParent(traceContext.traceparent);
    if (parsed && !parsed.isSampled) return { traceparent: traceContext.traceparent };
  }
  return traceContext;
}
function normalizeTracePropagation(value) {
  return typeof value === "boolean" ? { enabled: value } : value;
}
function ensureTrailingSlash(url) {
  return url.endsWith("/") ? url : url + "/";
}
var warnedTopLevelSchema = false;
function checkTopLevelSchemaOption(options2) {
  if (warnedTopLevelSchema) return;
  if (typeof options2 !== "object" || options2 === null || !("schema" in options2) || options2.schema === void 0) return;
  warnedTopLevelSchema = true;
  console.warn(`@supabase/supabase-js: The "schema" option must be nested under "db", e.g. createClient(url, key, { db: { schema: 'myschema' } }). A top-level "schema" is ignored and queries go to the default schema.`);
}
function applySettingDefaults(options2, defaults) {
  var _DEFAULT_GLOBAL_OPTIO, _globalOptions$header, _ref, _tracePropagationOpti, _ref2, _tracePropagationOpti2;
  const { db: dbOptions, auth: authOptions, realtime: realtimeOptions, global: globalOptions } = options2;
  const { db: DEFAULT_DB_OPTIONS$1, auth: DEFAULT_AUTH_OPTIONS$1, realtime: DEFAULT_REALTIME_OPTIONS$1, global: DEFAULT_GLOBAL_OPTIONS$1 } = defaults;
  const tracePropagationOptions = normalizeTracePropagation(options2.tracePropagation);
  const DEFAULT_TRACE_PROPAGATION_OPTIONS$1 = normalizeTracePropagation(defaults.tracePropagation);
  const result = {
    db: _objectSpread23(_objectSpread23({}, DEFAULT_DB_OPTIONS$1), dbOptions),
    auth: _objectSpread23(_objectSpread23({}, DEFAULT_AUTH_OPTIONS$1), authOptions),
    realtime: _objectSpread23(_objectSpread23({}, DEFAULT_REALTIME_OPTIONS$1), realtimeOptions),
    storage: {},
    global: _objectSpread23(_objectSpread23(_objectSpread23({}, DEFAULT_GLOBAL_OPTIONS$1), globalOptions), {}, { headers: _objectSpread23(_objectSpread23({}, (_DEFAULT_GLOBAL_OPTIO = DEFAULT_GLOBAL_OPTIONS$1 === null || DEFAULT_GLOBAL_OPTIONS$1 === void 0 ? void 0 : DEFAULT_GLOBAL_OPTIONS$1.headers) !== null && _DEFAULT_GLOBAL_OPTIO !== void 0 ? _DEFAULT_GLOBAL_OPTIO : {}), (_globalOptions$header = globalOptions === null || globalOptions === void 0 ? void 0 : globalOptions.headers) !== null && _globalOptions$header !== void 0 ? _globalOptions$header : {}) }),
    tracePropagation: {
      enabled: (_ref = (_tracePropagationOpti = tracePropagationOptions === null || tracePropagationOptions === void 0 ? void 0 : tracePropagationOptions.enabled) !== null && _tracePropagationOpti !== void 0 ? _tracePropagationOpti : DEFAULT_TRACE_PROPAGATION_OPTIONS$1 === null || DEFAULT_TRACE_PROPAGATION_OPTIONS$1 === void 0 ? void 0 : DEFAULT_TRACE_PROPAGATION_OPTIONS$1.enabled) !== null && _ref !== void 0 ? _ref : false,
      respectSamplingDecision: (_ref2 = (_tracePropagationOpti2 = tracePropagationOptions === null || tracePropagationOptions === void 0 ? void 0 : tracePropagationOptions.respectSamplingDecision) !== null && _tracePropagationOpti2 !== void 0 ? _tracePropagationOpti2 : DEFAULT_TRACE_PROPAGATION_OPTIONS$1 === null || DEFAULT_TRACE_PROPAGATION_OPTIONS$1 === void 0 ? void 0 : DEFAULT_TRACE_PROPAGATION_OPTIONS$1.respectSamplingDecision) !== null && _ref2 !== void 0 ? _ref2 : true
    },
    accessToken: async () => ""
  };
  if (options2.accessToken) result.accessToken = options2.accessToken;
  else delete result.accessToken;
  return result;
}
function validateSupabaseUrl(supabaseUrl) {
  const trimmedUrl = supabaseUrl === null || supabaseUrl === void 0 ? void 0 : supabaseUrl.trim();
  if (!trimmedUrl) throw new Error("supabaseUrl is required.");
  if (!trimmedUrl.match(/^https?:\/\//i)) throw new Error("Invalid supabaseUrl: Must be a valid HTTP or HTTPS URL.");
  try {
    return new URL(ensureTrailingSlash(trimmedUrl));
  } catch (_unused) {
    throw Error("Invalid supabaseUrl: Provided URL is malformed.");
  }
}
var SupabaseAuthClient = class extends AuthClient_default {
  constructor(options2) {
    super(options2);
  }
};
var SupabaseClient = class {
  /**
  * Create a new client for use in the browser.
  *
  * @category Initializing
  *
  * @param supabaseUrl The unique Supabase URL which is supplied when you create a new project in your project dashboard.
  * @param supabaseKey The unique Supabase Key which is supplied when you create a new project in your project dashboard.
  * @param options Optional configuration for the client:
  * - `db.schema` — You can switch in between schemas. The schema needs to be on the list of exposed schemas inside Supabase.
  * - `auth.autoRefreshToken` — Set to `true` if you want to automatically refresh the token before expiring.
  * - `auth.persistSession` — Set to `true` if you want to automatically save the user session into local storage.
  * - `auth.detectSessionInUrl` — Set to `true` if you want to automatically detect OAuth grants in the URL and sign in the user.
  * - `realtime` — Options passed along to the realtime-js constructor.
  * - `storage` — Options passed along to the storage-js constructor.
  * - `global.fetch` — A custom fetch implementation.
  * - `global.headers` — Any additional headers to send with each network request.
  *
  * @example Creating a client
  * ```js
  * import { createClient } from '@supabase/supabase-js'
  *
  * // Create a single supabase client for interacting with your database
  * const supabase = createClient('https://xyzcompany.supabase.co', 'your-publishable-key')
  * ```
  *
  * @example With a custom domain
  * ```js
  * import { createClient } from '@supabase/supabase-js'
  *
  * // Use a custom domain as the supabase URL
  * const supabase = createClient('https://my-custom-domain.com', 'your-publishable-key')
  * ```
  *
  * @example With additional parameters
  * ```js
  * import { createClient } from '@supabase/supabase-js'
  *
  * const options = {
  *   db: {
  *     schema: 'public',
  *   },
  *   auth: {
  *     autoRefreshToken: true,
  *     persistSession: true,
  *     detectSessionInUrl: true
  *   },
  *   global: {
  *     headers: { 'x-my-custom-header': 'my-app-name' },
  *   },
  * }
  * const supabase = createClient("https://xyzcompany.supabase.co", "your-publishable-key", options)
  * ```
  *
  * @exampleDescription With custom schemas
  * By default the API server points to the `public` schema. You can enable other database schemas within the Dashboard.
  * Go to [Settings > API > Exposed schemas](/dashboard/project/_/settings/api) and add the schema which you want to expose to the API.
  *
  * Note: each client connection can only access a single schema, so the code above can access the `other_schema` schema but cannot access the `public` schema.
  *
  * @example With custom schemas
  * ```js
  * import { createClient } from '@supabase/supabase-js'
  *
  * const supabase = createClient('https://xyzcompany.supabase.co', 'your-publishable-key', {
  *   // Provide a custom schema. Defaults to "public".
  *   db: { schema: 'other_schema' }
  * })
  * ```
  *
  * @exampleDescription Custom fetch implementation
  * `supabase-js` uses the runtime's global `fetch` to make HTTP requests,
  * but an alternative `fetch` implementation can be provided as an option.
  * This is useful in environments where the global `fetch` is unavailable or where you want to customize request behavior.
  *
  * @example Custom fetch implementation
  * ```js
  * import { createClient } from '@supabase/supabase-js'
  *
  * const supabase = createClient('https://xyzcompany.supabase.co', 'your-publishable-key', {
  *   global: { fetch: fetch.bind(globalThis) }
  * })
  * ```
  *
  * @exampleDescription React Native options with AsyncStorage
  * For React Native we recommend using `AsyncStorage` as the storage implementation for Supabase Auth.
  *
  * @example React Native options with AsyncStorage
  * ```js
  * import 'react-native-url-polyfill/auto'
  * import { createClient } from '@supabase/supabase-js'
  * import AsyncStorage from "@react-native-async-storage/async-storage";
  *
  * const supabase = createClient("https://xyzcompany.supabase.co", "your-publishable-key", {
  *   auth: {
  *     storage: AsyncStorage,
  *     autoRefreshToken: true,
  *     persistSession: true,
  *     detectSessionInUrl: false,
  *   },
  * });
  * ```
  *
  * @exampleDescription React Native options with Expo SecureStore
  * If you wish to encrypt the user's session information, you can use `aes-js` and store the encryption key in Expo SecureStore.
  * The `aes-js` library, a reputable JavaScript-only implementation of the AES encryption algorithm in CTR mode.
  * A new 256-bit encryption key is generated using the `react-native-get-random-values` library.
  * This key is stored inside Expo's SecureStore, while the value is encrypted and placed inside AsyncStorage.
  *
  * Please make sure that:
  * - You keep the `expo-secure-store`, `aes-js` and `react-native-get-random-values` libraries up-to-date.
  * - Choose the correct [`SecureStoreOptions`](https://docs.expo.dev/versions/latest/sdk/securestore/#securestoreoptions) for your app's needs.
  *   E.g. [`SecureStore.WHEN_UNLOCKED`](https://docs.expo.dev/versions/latest/sdk/securestore/#securestorewhen_unlocked) regulates when the data can be accessed.
  * - Carefully consider optimizations or other modifications to the above example, as those can lead to introducing subtle security vulnerabilities.
  *
  * @example React Native options with Expo SecureStore
  * ```ts
  * import 'react-native-url-polyfill/auto'
  * import { createClient } from '@supabase/supabase-js'
  * import AsyncStorage from '@react-native-async-storage/async-storage';
  * import * as SecureStore from 'expo-secure-store';
  * import * as aesjs from 'aes-js';
  * import 'react-native-get-random-values';
  *
  * // As Expo's SecureStore does not support values larger than 2048
  * // bytes, an AES-256 key is generated and stored in SecureStore, while
  * // it is used to encrypt/decrypt values stored in AsyncStorage.
  * class LargeSecureStore {
  *   private async _encrypt(key: string, value: string) {
  *     const encryptionKey = crypto.getRandomValues(new Uint8Array(256 / 8));
  *
  *     const cipher = new aesjs.ModeOfOperation.ctr(encryptionKey, new aesjs.Counter(1));
  *     const encryptedBytes = cipher.encrypt(aesjs.utils.utf8.toBytes(value));
  *
  *     await SecureStore.setItemAsync(key, aesjs.utils.hex.fromBytes(encryptionKey));
  *
  *     return aesjs.utils.hex.fromBytes(encryptedBytes);
  *   }
  *
  *   private async _decrypt(key: string, value: string) {
  *     const encryptionKeyHex = await SecureStore.getItemAsync(key);
  *     if (!encryptionKeyHex) {
  *       return encryptionKeyHex;
  *     }
  *
  *     const cipher = new aesjs.ModeOfOperation.ctr(aesjs.utils.hex.toBytes(encryptionKeyHex), new aesjs.Counter(1));
  *     const decryptedBytes = cipher.decrypt(aesjs.utils.hex.toBytes(value));
  *
  *     return aesjs.utils.utf8.fromBytes(decryptedBytes);
  *   }
  *
  *   async getItem(key: string) {
  *     const encrypted = await AsyncStorage.getItem(key);
  *     if (!encrypted) { return encrypted; }
  *
  *     return await this._decrypt(key, encrypted);
  *   }
  *
  *   async removeItem(key: string) {
  *     await AsyncStorage.removeItem(key);
  *     await SecureStore.deleteItemAsync(key);
  *   }
  *
  *   async setItem(key: string, value: string) {
  *     const encrypted = await this._encrypt(key, value);
  *
  *     await AsyncStorage.setItem(key, encrypted);
  *   }
  * }
  *
  * const supabase = createClient("https://xyzcompany.supabase.co", "your-publishable-key", {
  *   auth: {
  *     storage: new LargeSecureStore(),
  *     autoRefreshToken: true,
  *     persistSession: true,
  *     detectSessionInUrl: false,
  *   },
  * });
  * ```
  *
  * @example With a database query
  * ```ts
  * import { createClient } from '@supabase/supabase-js'
  *
  * const supabase = createClient('https://xyzcompany.supabase.co', 'your-publishable-key')
  *
  * const { data } = await supabase.from('profiles').select('*')
  * ```
  *
  * @exampleDescription With OpenTelemetry tracing
  * Opt in to W3C trace context propagation so the `trace_id` from your
  * client-side spans is attached to Supabase requests and appears in API
  * Gateway and Edge Function logs. Requires `@opentelemetry/api` to be
  * installed in your application and the tracing runtime to be loaded via
  * `import '@supabase/supabase-js/tracing'`. See [Tracing with the JS SDK](https://supabase.com/docs/guides/telemetry/client-side-tracing).
  *
  * @example With OpenTelemetry tracing
  * ```ts
  * import '@supabase/supabase-js/tracing'
  * import { createClient } from '@supabase/supabase-js'
  * import { trace } from '@opentelemetry/api'
  *
  * const supabase = createClient('https://xyzcompany.supabase.co', 'your-publishable-key', {
  *   tracePropagation: true,
  * })
  *
  * const tracer = trace.getTracer('my-app')
  *
  * await tracer.startActiveSpan('fetch-users', async (span) => {
  *   // Outgoing request carries the active trace context.
  *   const { data, error } = await supabase.from('users').select('*')
  *   span.end()
  * })
  * ```
  */
  constructor(supabaseUrl, supabaseKey, options2) {
    var _settings$auth$storag, _settings$global$head;
    this.supabaseUrl = supabaseUrl;
    this.supabaseKey = supabaseKey;
    const baseUrl = validateSupabaseUrl(supabaseUrl);
    if (!supabaseKey) throw new Error("supabaseKey is required.");
    checkApiKeyFormat(supabaseKey);
    checkTopLevelSchemaOption(options2);
    this.realtimeUrl = new URL("realtime/v1", baseUrl);
    this.realtimeUrl.protocol = this.realtimeUrl.protocol.replace("http", "ws");
    this.authUrl = new URL("auth/v1", baseUrl);
    this.storageUrl = new URL("storage/v1", baseUrl);
    this.functionsUrl = new URL("functions/v1", baseUrl);
    const defaultStorageKey = `sb-${baseUrl.hostname.split(".")[0]}-auth-token`;
    const DEFAULTS = {
      db: DEFAULT_DB_OPTIONS,
      realtime: DEFAULT_REALTIME_OPTIONS,
      auth: _objectSpread23(_objectSpread23({}, DEFAULT_AUTH_OPTIONS), {}, { storageKey: defaultStorageKey }),
      global: DEFAULT_GLOBAL_OPTIONS,
      tracePropagation: DEFAULT_TRACE_PROPAGATION_OPTIONS
    };
    const settings = applySettingDefaults(options2 !== null && options2 !== void 0 ? options2 : {}, DEFAULTS);
    this.settings = settings;
    this.storageKey = (_settings$auth$storag = settings.auth.storageKey) !== null && _settings$auth$storag !== void 0 ? _settings$auth$storag : "";
    this.headers = (_settings$global$head = settings.global.headers) !== null && _settings$global$head !== void 0 ? _settings$global$head : {};
    if (!settings.accessToken) {
      var _settings$auth;
      this.auth = this._initSupabaseAuthClient((_settings$auth = settings.auth) !== null && _settings$auth !== void 0 ? _settings$auth : {}, this.headers, settings.global.fetch);
    } else {
      this.accessToken = settings.accessToken;
      this.auth = new Proxy({}, { get: (_, prop) => {
        throw new Error(`@supabase/supabase-js: Supabase Client is configured with the accessToken option, accessing supabase.auth.${String(prop)} is not possible`);
      } });
    }
    this.fetch = fetchWithAuth(supabaseKey, supabaseUrl, this._getSessionToken.bind(this), settings.global.fetch, settings.tracePropagation);
    this.functionsFetch = fetchWithAuth(supabaseKey, supabaseUrl, this._getSessionToken.bind(this), settings.global.fetch, settings.tracePropagation, { omitApiKeyAsBearer: true });
    this.realtime = this._initRealtimeClient(_objectSpread23({
      headers: this.headers,
      accessToken: this._getAccessToken.bind(this),
      fetch: this.fetch
    }, settings.realtime));
    if (this.accessToken) Promise.resolve(this.accessToken()).then((token) => this.realtime.setAuth(token)).catch((e) => console.warn("Failed to set initial Realtime auth token:", e));
    this.rest = new PostgrestClient(new URL("rest/v1", baseUrl).href, {
      headers: this.headers,
      schema: settings.db.schema,
      fetch: resolveFetch4(settings.global.fetch),
      wrapFetch: (fetch$1) => fetchWithAuth(supabaseKey, supabaseUrl, this._getSessionToken.bind(this), fetch$1, settings.tracePropagation),
      timeout: settings.db.timeout,
      urlLengthLimit: settings.db.urlLengthLimit,
      retry: settings.db.retry
    });
    this.storage = new StorageClient(this.storageUrl.href, this.headers, this.fetch, options2 === null || options2 === void 0 ? void 0 : options2.storage);
    if (!settings.accessToken) this._listenForAuthEvents();
  }
  /**
  * Supabase Functions allows you to deploy and invoke edge functions.
  */
  get functions() {
    return new FunctionsClient(this.functionsUrl.href, {
      headers: this.headers,
      customFetch: this.functionsFetch
    });
  }
  /**
  * Perform a query on a table or a view.
  *
  * A per-request `fetch` is wrapped the same way as the client-level fetch: the
  * `apikey`, `Authorization` and trace headers are added before it is called.
  * The same applies to clients returned by `.schema()`.
  *
  * @param relation - The table or view name to query
  * @param options - Per-request options that override client-level defaults
  *
  * @example Per-request fetch options
  * ```ts
  * const { data } = await supabase
  *   .from('countries', {
  *     fetch: (input, init) => fetch(input, { ...init, cache: 'force-cache' }),
  *   })
  *   .select('*')
  * ```
  */
  from(relation, options2) {
    return this.rest.from(relation, options2);
  }
  /**
  * Select a schema to query or perform an function (rpc) call.
  *
  * The schema needs to be on the list of exposed schemas inside Supabase.
  *
  * @param schema - The schema to query
  */
  schema(schema) {
    return this.rest.schema(schema);
  }
  /**
  * Fetch the OpenAPI description PostgREST publishes for this client's schema.
  *
  * The document lists only the tables, views and functions the caller's role
  * holds privileges on. The request carries the same `apikey` and
  * `Authorization` headers as every other query, so the description is scoped
  * to the signed-in user. Call `.schema()` first to describe a schema other
  * than the client default.
  *
  * @example
  * ```ts
  * const { data, error } = await supabase.getOpenApiSpec()
  * ```
  */
  getOpenApiSpec() {
    return this.rest.getOpenApiSpec();
  }
  /**
  * Perform a function call.
  *
  * @param fn - The function name to call
  * @param args - The arguments to pass to the function call
  * @param options - Named parameters
  * @param options.head - When set to `true`, `data` will not be returned.
  * Useful if you only need the count.
  * @param options.get - When set to `true`, the function will be called with
  * read-only access mode.
  * @param options.count - Count algorithm to use to count rows returned by the
  * function. Only applicable for [set-returning
  * functions](https://www.postgresql.org/docs/current/functions-srf.html).
  *
  * `"exact"`: Exact but slow count algorithm. Performs a `COUNT(*)` under the
  * hood.
  *
  * `"planned"`: Approximated but fast count algorithm. Uses the Postgres
  * statistics under the hood.
  *
  * `"estimated"`: Uses exact count for low numbers and planned count for high
  * numbers.
  */
  rpc(fn, args = {}, options2 = {
    head: false,
    get: false,
    count: void 0
  }) {
    return this.rest.rpc(fn, args, options2);
  }
  /**
  * Creates a Realtime channel with Broadcast, Presence, and Postgres Changes.
  *
  * @param {string} name - The name of the Realtime channel.
  * @param {Object} opts - The options to pass to the Realtime channel.
  *
  * @category Realtime
  */
  channel(name, opts = { config: {} }) {
    return this.realtime.channel(name, opts);
  }
  /**
  * Returns all Realtime channels.
  *
  * @category Realtime
  *
  * @example Get all channels
  * ```js
  * const channels = supabase.getChannels()
  * ```
  */
  getChannels() {
    return this.realtime.getChannels();
  }
  /**
  * Unsubscribes and removes Realtime channel from Realtime client.
  *
  * @param {RealtimeChannel} channel - The name of the Realtime channel.
  *
  *
  * @category Realtime
  *
  * @remarks
  * - Removing a channel is a great way to maintain the performance of your project's Realtime service as well as your database if you're listening to Postgres changes. Supabase will automatically handle cleanup 30 seconds after a client is disconnected, but unused channels may cause degradation as more clients are simultaneously subscribed.
  *
  * @example Removes a channel
  * ```js
  * supabase.removeChannel(myChannel)
  * ```
  */
  removeChannel(channel) {
    return this.realtime.removeChannel(channel);
  }
  /**
  * Unsubscribes and removes all Realtime channels from Realtime client.
  *
  * @category Realtime
  *
  * @remarks
  * - Removing channels is a great way to maintain the performance of your project's Realtime service as well as your database if you're listening to Postgres changes. Supabase will automatically handle cleanup 30 seconds after a client is disconnected, but unused channels may cause degradation as more clients are simultaneously subscribed.
  *
  * @example Remove all channels
  * ```js
  * supabase.removeAllChannels()
  * ```
  */
  removeAllChannels() {
    return this.realtime.removeAllChannels();
  }
  /**
  * The raw session token — the custom `accessToken` result or the signed-in user's JWT —
  * or `null` when there is no session. Unlike {@link _getAccessToken} it does not fall back
  * to `supabaseKey`, so callers can distinguish "no session" from "has session".
  */
  async _getSessionToken() {
    var _this = this;
    var _data$session$access_, _data$session;
    if (_this.accessToken) return await _this.accessToken();
    const { data } = await _this.auth.getSession();
    return (_data$session$access_ = (_data$session = data.session) === null || _data$session === void 0 ? void 0 : _data$session.access_token) !== null && _data$session$access_ !== void 0 ? _data$session$access_ : null;
  }
  async _getAccessToken() {
    var _this2 = this;
    var _await$this$_getSessi;
    return (_await$this$_getSessi = await _this2._getSessionToken()) !== null && _await$this$_getSessi !== void 0 ? _await$this$_getSessi : _this2.supabaseKey;
  }
  _initSupabaseAuthClient({ autoRefreshToken, persistSession, detectSessionInUrl, storage, userStorage, storageKey, flowType, lock, debug, throwOnError, experimental, lockAcquireTimeout, skipAutoInitialize }, headers, fetch$1) {
    const authHeaders = {
      Authorization: `Bearer ${this.supabaseKey}`,
      apikey: `${this.supabaseKey}`
    };
    return new SupabaseAuthClient({
      url: this.authUrl.href,
      headers: _objectSpread23(_objectSpread23({}, authHeaders), headers),
      storageKey,
      autoRefreshToken,
      persistSession,
      detectSessionInUrl,
      storage,
      userStorage,
      flowType,
      lock,
      debug,
      throwOnError,
      experimental,
      fetch: fetch$1,
      lockAcquireTimeout,
      skipAutoInitialize,
      hasCustomAuthorizationHeader: Object.keys(this.headers).some((key) => key.toLowerCase() === "authorization")
    });
  }
  _initRealtimeClient(options2) {
    return new RealtimeClient(this.realtimeUrl.href, _objectSpread23(_objectSpread23({}, options2), {}, { params: _objectSpread23(_objectSpread23({}, { apikey: this.supabaseKey }), options2 === null || options2 === void 0 ? void 0 : options2.params) }));
  }
  _listenForAuthEvents() {
    return this.auth.onAuthStateChange((event, session) => {
      this._handleTokenChanged(event, "CLIENT", session === null || session === void 0 ? void 0 : session.access_token);
    });
  }
  _handleTokenChanged(event, source, token) {
    if ((event === "TOKEN_REFRESHED" || event === "SIGNED_IN" || event === "INITIAL_SESSION") && this.changedAccessToken !== token) {
      this.changedAccessToken = token;
      this.realtime.setAuth(token);
    } else if (event === "SIGNED_OUT") {
      this.realtime.setAuth();
      if (source == "STORAGE") this.auth.signOut();
      this.changedAccessToken = void 0;
    }
  }
};
var createClient = (supabaseUrl, supabaseKey, options2) => {
  return new SupabaseClient(supabaseUrl, supabaseKey, options2);
};
function shouldShowDeprecationWarning() {
  if (typeof window !== "undefined" || globalThis["Deno"] !== void 0) return false;
  const _process = globalThis["process"];
  if (!_process) return false;
  const processVersion = _process["version"];
  if (processVersion === void 0 || processVersion === null) return false;
  const versionMatch = processVersion.match(/^v(\d+)\./);
  if (!versionMatch) return false;
  return parseInt(versionMatch[1], 10) <= 20;
}
if (shouldShowDeprecationWarning()) console.warn("\u26A0\uFE0F  Node.js 20 and below are deprecated and will no longer be supported in future versions of @supabase/supabase-js. Please upgrade to Node.js 22 or later. For more information, visit: https://github.com/orgs/supabase/discussions/45715");

// public/connection.js
var config = define_PUBLIC_CONFIG_default;
var client = createClient(config.fixture ? location.origin : config.url, config.key, {
  auth: { detectSessionInUrl: true, persistSession: true, autoRefreshToken: true, flowType: "implicit" }
});
var auth = client.auth;
var receiptStorage = client.storage.from("gs-finance-receipts");
var redirect = () => new URL(location.pathname, location.origin).href;
async function rpc(name, args = {}) {
  const { data, error } = await client.rpc(name, args);
  if (error) {
    const failure = new Error(error.message || "\uC5F0\uACB0\uC744 \uD655\uC778\uD574 \uC8FC\uC138\uC694.");
    failure.code = error.code;
    throw failure;
  }
  return data;
}
var recovery = false;
function showAuth(mode = "login", notice = "") {
  const v = document.getElementById("authView");
  document.getElementById("boot").hidden = true;
  v.hidden = false;
  document.getElementById("workspace").hidden = true;
  recovery = mode === "change";
  const titles = { login: "\uD300\uC6D0 \uB85C\uADF8\uC778", signup: "\uD300\uC6D0 \uAC00\uC785", reset: "\uBE44\uBC00\uBC88\uD638 \uC7AC\uC124\uC815", change: "\uC0C8 \uBE44\uBC00\uBC88\uD638 \uC124\uC815", pending: "\uD300\uC6D0 \uC2B9\uC778 \uB300\uAE30" };
  const info = { login: "\uD65C\uC131\uD654\uB41C \uD300\uC6D0 \uACC4\uC815\uC73C\uB85C \uC811\uC18D\uD558\uC138\uC694.", signup: "\uAC00\uC785 \uD655\uC778 \uC774\uBA54\uC77C\uC744 \uC5F4\uC5B4 \uC8FC\uC138\uC694. \uD300 \uAD00\uB9AC\uC790\uAC00 \uC2B9\uC778\uD558\uBA74 \uC811\uC18D\uD560 \uC218 \uC788\uC5B4\uC694.", reset: "\uAC00\uC785\uD55C \uC8FC\uC18C\uB85C \uC7AC\uC124\uC815 \uB9C1\uD06C\uB97C \uBCF4\uB0C5\uB2C8\uB2E4.", change: "\uC0C8 \uBE44\uBC00\uBC88\uD638\uB97C \uC785\uB825\uD574 \uC8FC\uC138\uC694.", pending: "\uD300 \uAD00\uB9AC\uC790\uC5D0\uAC8C \uACC4\uC815 \uC2B9\uC778 \uC5EC\uBD80\uB97C \uD655\uC778\uD574 \uC8FC\uC138\uC694." };
  const email = '<label>\uC774\uBA54\uC77C<input name="email" type="email" required maxlength="254" autocomplete="email"></label>';
  const password = '<label>\uBE44\uBC00\uBC88\uD638<input name="password" type="password" required minlength="12" maxlength="128" autocomplete="' + (mode === "login" ? "current-password" : "new-password") + '"></label>';
  const primaryLabel = { login: "\uB85C\uADF8\uC778", signup: "\uAC00\uC785 \uC774\uBA54\uC77C \uBCF4\uB0B4\uAE30", reset: "\uC7AC\uC124\uC815 \uC774\uBA54\uC77C \uBCF4\uB0B4\uAE30", change: "\uBE44\uBC00\uBC88\uD638 \uC800\uC7A5" };
  v.innerHTML = '<div class="auth-card panel"><span class="logo-mark auth-logo" role="img" aria-label="Gentle Six"></span><h1>' + titles[mode] + '</h1><p class="meta">' + info[mode] + "</p>" + (mode === "pending" ? '<div class="row"><button type="button" data-auth="retry">\uC2B9\uC778 \uB2E4\uC2DC \uD655\uC778</button><button type="button" data-auth="logout">\uB85C\uADF8\uC544\uC6C3</button></div>' : '<form id="authForm">' + (mode === "change" ? "" : email) + (mode === "reset" ? "" : password) + (mode === "signup" || mode === "change" ? '<p class="meta">12\uC790 \uC774\uC0C1 \uC785\uB825\uD574 \uC8FC\uC138\uC694.</p>' : "") + '<button class="primary">' + primaryLabel[mode] + '</button></form><div class="row auth-links">' + (mode === "login" ? '<button class="small ghost" data-auth="signup">\uC774\uBA54\uC77C\uB85C \uAC00\uC785</button><button class="small ghost" data-auth="reset">\uBE44\uBC00\uBC88\uD638 \uC7AC\uC124\uC815</button>' : '<button class="small ghost" data-auth="login">\uB85C\uADF8\uC778 \uD654\uBA74</button>') + "</div>") + (config.fixture && mode === "login" ? '<div class="row"><button data-demo="owner">\uB85C\uCEEC \uC18C\uC720\uC790</button><button data-demo="member">\uB85C\uCEEC \uD300\uC6D0</button><button data-demo="viewer">\uB85C\uCEEC \uB2E4\uB978 \uD300\uC6D0</button><button data-demo="outsider">\uB85C\uCEEC \uBBF8\uC2B9\uC778</button></div>' : "") + '<p id="authNotice" role="status" class="meta"></p></div>';
  document.getElementById("authNotice").textContent = notice;
  v.onclick = async (event) => {
    const control = event.target.closest("button");
    if (config.fixture && control?.dataset.demo) {
      const result = await fetch("/auth/v1/fixture", { method: "POST", body: JSON.stringify({ role: control.dataset.demo }) });
      await auth.setSession(await result.json());
      return;
    }
    const next = control?.dataset.auth;
    if (!next) return;
    if (next === "retry") return location.reload();
    if (next === "logout" || recovery && next === "login") await auth.signOut({ scope: "local" });
    showAuth(next === "logout" ? "login" : next);
  };
  const form = document.getElementById("authForm");
  if (form) form.onsubmit = async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    const btn = form.querySelector("button");
    const noticeEl = document.getElementById("authNotice");
    btn.disabled = true;
    try {
      const emailAddress = data.email?.trim().toLowerCase();
      const passwordValue = data.password;
      const result = mode === "login" ? await auth.signInWithPassword({ email: emailAddress, password: passwordValue }) : mode === "signup" ? await auth.signUp({ email: emailAddress, password: passwordValue, options: { emailRedirectTo: redirect() } }) : mode === "reset" ? await auth.resetPasswordForEmail(emailAddress, { redirectTo: redirect() }) : await auth.updateUser({ password: passwordValue });
      if (result.error) throw result.error;
      if (mode === "change") {
        await auth.signOut({ scope: "local" });
        showAuth("login", "\uBE44\uBC00\uBC88\uD638\uB97C \uBCC0\uACBD\uD588\uC5B4\uC694. \uB2E4\uC2DC \uB85C\uADF8\uC778\uD574 \uC8FC\uC138\uC694.");
      } else if (mode === "signup" && !result.data?.session) {
        noticeEl.textContent = "\uC774\uBA54\uC77C\uC5D0\uC11C \uAC00\uC785 \uD655\uC778 \uB9C1\uD06C\uB97C \uC5F4\uC5B4 \uC8FC\uC138\uC694.";
      } else if (mode === "reset") {
        noticeEl.textContent = "\uAC00\uC785\uD55C \uC8FC\uC18C\uC758 \uBA54\uC77C\uD568\uC5D0\uC11C \uC7AC\uC124\uC815 \uB9C1\uD06C\uB97C \uD655\uC778\uD574 \uC8FC\uC138\uC694.";
      }
    } catch (error) {
      noticeEl.textContent = error.message || "\uC785\uB825\uACFC \uC5F0\uACB0 \uC0C1\uD0DC\uB97C \uD655\uC778\uD55C \uB4A4 \uB2E4\uC2DC \uC2DC\uB3C4\uD574 \uC8FC\uC138\uC694.";
    } finally {
      btn.disabled = false;
    }
  };
}
var recovering = () => recovery;

// public/scrum-model.mjs
var phases = { morning: "\uC624\uC804 \uC2A4\uD06C\uB7FC", evening: "\uC624\uD6C4 \uC2A4\uD06C\uB7FC" };
var outcomes = { unrated: "\uBBF8\uD3C9\uAC00", met: "\uB2EC\uC131", partial: "\uBD80\uBD84 \uB2EC\uC131", missed: "\uBBF8\uB2EC\uC131" };
var statusLabels = { draft: "\uC791\uC131 \uC911", submitted: "\uC791\uC131 \uC644\uB8CC" };
var countsFor = (rows, phase) => rows.filter((row) => row.phase === phase && row.status === "submitted").length;
function rosterFor(people, rows) {
  const members = new Set(rows.map((row) => row.member_id));
  return people.filter((person) => person.active || members.has(person.id));
}
function mergeResults(goals, results) {
  const saved = new Map(results.map((result) => [result.goalId, result]));
  const current = goals.map((goal) => saved.get(goal.id) || { goalId: goal.id, text: goal.text, taskId: goal.taskId, outcome: "unrated", note: "" });
  const ids = new Set(goals.map((goal) => goal.id));
  return [...current, ...results.filter((result) => !ids.has(result.goalId)).map((result) => ({ ...result, removed: true }))];
}
function importGoals(goals, previous, makeId) {
  const seen = new Set(goals.map((goal) => goal.origin));
  return previous.content.next.filter((goal) => !seen.has(previous.id + ":" + goal.id)).map((goal) => ({
    ...goal,
    id: makeId(),
    origin: previous.id + ":" + goal.id,
    checklist: goal.checklist.map((item) => ({ ...item, done: false }))
  }));
}
function monthGrid(month) {
  const first = month + "-01";
  if (!isDate(first)) return [];
  const before = ((/* @__PURE__ */ new Date(first + "T12:00:00Z")).getUTCDay() + 6) % 7;
  return Array.from({ length: 42 }, (_, i2) => shift(first, i2 - before));
}
function shiftMonth(month, delta) {
  const [year, m] = month.split("-").map(Number);
  return new Date(Date.UTC(year, m - 1 + delta, 1, 12)).toISOString().slice(0, 7);
}

// public/scrum.js
var phaseIcon = {
  morning: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="10" cy="10" r="3.4"/><path d="M10 1v3m0 12v3M1 10h3m12 0h3M3.5 3.5l2 2m9 9 2 2m0-13-2 2m-9 9-2 2"/></svg>',
  evening: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden="true"><path d="M17.6 12.6A8 8 0 0 1 7.4 2.4a8 8 0 1 0 10.2 10.2Z"/></svg>'
};
var nextText = { morning: "\uC624\uB298\uC758 \uD559\uC2B5 \uBAA9\uD45C\uB97C \uC791\uC131\uD558\uACE0 \uD300\uC6D0\uB4E4\uACFC \uACF5\uC720\uD569\uB2C8\uB2E4.", evening: "\uC624\uB298 \uB2EC\uC131\uD55C \uBAA9\uD45C, \uB2EC\uC131\uD558\uC9C0 \uBABB\uD55C \uBAA9\uD45C\uC640 \uC774\uC720\uB97C \uC791\uC131\uD558\uBA70 \uC624\uB298 \uD558\uB8E8\uB97C \uB3CC\uC544\uBCF4\uACE0 \uB0B4\uC77C\uC758 \uBAA9\uD45C\uB3C4 \uD568\uAED8 \uC791\uC131\uD574\uBD05\uB2C8\uB2E4." };
var topicLabels = { agenda: "\uB17C\uC758\uD560 \uB0B4\uC6A9", issue: "\uACF5\uC720\uD560 \uC774\uC288" };
var statusTone = { draft: "wait", submitted: "good" };
var outcomeTone = { met: "good", partial: "wait", missed: "late", unrated: "draft" };
var blankGoal = () => ({ id: crypto.randomUUID(), text: "", schedule: "", taskId: "", checklist: [] });
function initScrum(ui) {
  const { esc: esc2, button: button2, badge: badge2, field: field2, input: input2, area: area2, select: select2, modal: modal2, rpc: rpc2, empty: empty2, panel: panel2, getState, today: today2, render: render2, nameOf: nameOf2, timeOf: timeOf2 } = ui;
  let selected = "", month = "", page = "day", phase = "all", filters = {}, guidance = false;
  const expanded = /* @__PURE__ */ new Set();
  const state2 = () => getState();
  const data = () => state2().scrumData;
  const teams = () => state2().data.people;
  const tasks = () => state2().project?.tasks || [];
  const day = () => selected || today2();
  const monthOf = () => month || day().slice(0, 7);
  const dayRows = (date = day()) => data()?.records.filter((record) => record.day === date) || [];
  const dayShared = (date = day()) => data()?.shared.filter((record) => record.day === date) || [];
  const getRecord = (member, kind) => dayRows().find((row) => row.member_id === member && row.phase === kind);
  const dateText = (value) => value.replaceAll("-", ".");
  const span = (current) => esc2(current.slice(0, 5));
  const timeRange = (kind) => span(data().settings[kind + "_start"]) + " ~ " + span(data().settings[kind + "_end"]);
  const action = (label, mode, value = "", style = "small") => button2(label, `data-scrum="${mode}" data-scrum-id="${esc2(value)}"`, style);
  const isMember = (id) => state2().data.viewer.manager || state2().data.viewer.id === id;
  const partNames = (person) => [.../* @__PURE__ */ new Set([...person.development || [], ...person.operations || []])];
  const roleText = (person) => partNames(person).join(" \xB7 ") || person.position || "\uD30C\uD2B8 \uBBF8\uC9C0\uC815";
  const allTaskRefs = () => state2().data.taskRefs;
  const taskTitle = (id) => allTaskRefs().find((item) => item.id === id)?.title || "\uBCF4\uAD00\uB410\uAC70\uB098 \uC870\uD68C\uD560 \uC218 \uC5C6\uB294 \uD0DC\uC2A4\uD06C";
  const taskLink = (id) => id ? button2(taskTitle(id), `data-view-source="${esc2(id)}"`, "small ghost") : "";
  const relatedMeetings = (id) => (state2().project?.records || []).filter((item) => item.kind === "\uD68C\uC758\uB85D" && item.meeting?.sharedIds.includes(id));
  const countLabel = (rows, kind, roster) => `${countsFor(rows, kind)} / ${roster.length}`;
  function overview() {
    if (!data()) return "";
    const rows = dayRows(today2());
    const roster = rosterFor(teams(), rows);
    const shared2 = dayShared(today2());
    return `<section class="panel scrum-overview" aria-label="\uC624\uB298\uC758 \uC2A4\uD06C\uB7FC"><div class="section-title"><h2>\uC624\uB298\uC758 \uC2A4\uD06C\uB7FC</h2>${button2("\uB370\uC77C\uB9AC \uC2A4\uD06C\uB7FC \uBC14\uB85C\uAC00\uAE30", 'data-go="daily" data-scrum-today="true"')}</div>
      <div class="scrum-summary-line"><span>${dateText(today2())} \xB7 KST</span>
      <span>${phaseIcon.morning} \uC624\uC804 <strong>${countLabel(rows, "morning", roster)}</strong></span>
      <span>${phaseIcon.evening} \uC624\uD6C4 <strong>${countLabel(rows, "evening", roster)}</strong></span>
      <span>\uB17C\uC758 \uC608\uC815 <strong>${shared2.filter((item) => item.kind === "agenda" && !item.resolved).length}\uAC74</strong></span>
      <span>\uACF5\uC720 \uC774\uC288 <strong>${shared2.filter((item) => item.kind === "issue").length}\uAC74</strong></span></div></section>`;
  }
  function goalView(goals) {
    return goals?.length ? `<ol class="scrum-goal-list">${goals.map((goal) => `<li><strong>${esc2(goal.text)}</strong>
      ${goal.schedule ? `<span class="meta">\uC608\uC0C1 \uC77C\uC815 \xB7 ${esc2(goal.schedule)}</span>` : ""}${taskLink(goal.taskId)}
      ${goal.checklist?.length ? `<ul>${goal.checklist.map((item) => `<li>${item.done ? "\u2713" : "\u25A1"} ${esc2(item.text)}</li>`).join("")}</ul>` : ""}</li>`).join("")}</ol>` : empty2("\uB4F1\uB85D\uB41C \uBAA9\uD45C\uAC00 \uC5C6\uC5B4\uC694.");
  }
  function entry(person, kind, record = getRecord(person.id, kind), searchResult = false) {
    const current = record?.content || {};
    const key = record?.id || `${day()}|${person.id}|${kind}`;
    const summary2 = kind === "morning" ? (current.goals || []).slice(0, 2).map((goal) => goal.text).join(" \xB7 ") : current.results?.length ? `\uD3C9\uAC00 ${current.results.filter((result) => result.outcome !== "unrated").length}\uAC74 \xB7 \uB2E4\uC74C \uBAA9\uD45C ${(current.next || []).length}\uAC74` : current.additional || "";
    const resultDetail = (current.results || []).map((result) => `<li>${badge2(outcomes[result.outcome], outcomeTone[result.outcome])}
      <strong>${esc2(result.text)}</strong>${result.note ? `<p class="task-note">${esc2(result.note)}</p>` : ""}${taskLink(result.taskId)}</li>`).join("");
    const identity = record?.profile || person;
    const detail = kind === "morning" ? goalView(current.goals) : `<h4>\uC624\uC804 \uBAA9\uD45C \uD3C9\uAC00</h4>${resultDetail ? `<ul class="scrum-goal-list">${resultDetail}</ul>` : empty2("\uD3C9\uAC00\uD560 \uC624\uC804 \uBAA9\uD45C\uAC00 \uC5C6\uC5B4\uC694.")}
       ${current.additional ? `<h4>\uCD94\uAC00 \uC218\uD589 \uC5C5\uBB34</h4><p class="task-note">${esc2(current.additional)}</p>` : ""}
       ${current.issues ? `<h4>\uACF5\uC720\uD560 \uC774\uC288</h4><p class="task-note">${esc2(current.issues)}</p>` : ""}<h4>\uB0B4\uC77C\uC758 \uBAA9\uD45C</h4>${goalView(current.next)}`;
    const actions = searchResult ? action("\uB0A0\uC9DC \uC5F4\uAE30", "day", record.day) : isMember(person.id) && (record || person.active) ? action(record ? "\uC218\uC815" : "\uC791\uC131\uD558\uAE30", "edit", person.id + "|" + kind, person.id === state2().data.viewer.id ? "small primary" : "small") : "";
    return `<article class="item scrum-card" ${person.id === state2().data.viewer.id ? "data-scrum-mine" : ""}>
      <header><div><h3>${esc2(identity.name)}</h3><p class="meta">${esc2(roleText(identity))}${searchResult ? " \xB7 " + dateText(record.day) + " \xB7 " + phases[kind] : ""}</p></div>
      ${badge2(statusLabels[record?.status] || "\uBBF8\uC791\uC131", statusTone[record?.status] || "draft")}</header>
      <p class="scrum-preview">${esc2(summary2) || "\uACF5\uC720\uB41C \uBAA9\uD45C\uAC00 \uC5C6\uC5B4\uC694."}</p>
      ${record ? `<details data-scrum-expand="${esc2(key)}" ${expanded.has(key) ? "open" : ""}><summary>\uC0C1\uC138 \uAE30\uB85D</summary>${detail}
        <footer class="meta">\uC791\uC131 ${esc2(timeOf2(record.created_at))} \xB7 \uC218\uC815 ${esc2(nameOf2(record.updated_by))} ${esc2(timeOf2(record.updated_at))}</footer></details>` : ""}
      <div class="row scrum-card-actions">${actions}${record && (state2().data.viewer.manager || record.created_by === state2().data.viewer.id) ? action("\uC774\uB825", "history", "daily|" + record.id, "small ghost") : ""}</div></article>`;
  }
  function phasePanel(kind, rows, roster) {
    return `<section class="panel scrum-phase" id="scrum-${kind}"><div class="section-title"><h2>${phaseIcon[kind]}${phases[kind]}</h2>
      ${action("\uB0B4 \uCE74\uB4DC", "mine", kind, "small ghost")}</div><p class="meta">${timeRange(kind)} KST \xB7 ${nextText[kind]}</p>
      <div class="scrum-team-grid">${roster.map((person) => entry(person, kind, rows.find((row) => row.member_id === person.id && row.phase === kind))).join("")}</div></section>`;
  }
  function sharedPanel(kind) {
    const list = dayShared().filter((item) => item.kind === kind);
    return panel2(topicLabels[kind], list.map((item) => `<article class="item scrum-shared"><div class="row"><strong>${esc2(item.title)}</strong>
      ${badge2(item.resolved ? kind === "agenda" ? "\uB17C\uC758 \uC644\uB8CC" : "\uD574\uACB0" : kind === "agenda" ? "\uB17C\uC758 \uC608\uC815" : "\uACF5\uC720 \uC911", item.resolved ? "good" : "wait")}</div>
      <p class="meta">${esc2(nameOf2(item.created_by))} \xB7 ${esc2(timeOf2(item.created_at))}</p>
      ${item.note ? `<p class="task-note">${esc2(item.note)}</p>` : ""}<div class="row">
      ${item.url ? `<a href="${esc2(item.url)}" target="_blank" rel="noopener noreferrer">\uCC38\uACE0 \uB9C1\uD06C</a>` : ""}${taskLink(item.task_id)}
      ${relatedMeetings(item.id).map((meeting) => button2(meeting.title, `data-view-source="${esc2(meeting.id)}"`, "small ghost")).join("")}
      </div><div class="row scrum-card-actions">${button2("\uD68C\uC758\uB85D\uC5D0 \uC5F0\uACB0", `data-meeting-shared="${esc2(item.id)}"`, "small ghost")}
      ${isMember(item.created_by) ? action("\uC218\uC815", "shared", item.id) + action("\uBCF4\uAD00", "archive", item.id, "small ghost") : ""}</div></article>`).join("") || empty2("\uB4F1\uB85D\uB41C \uD56D\uBAA9\uC774 \uC5C6\uC5B4\uC694."), action("\uFF0B \uCD94\uAC00", "shared", kind));
  }
  function recordsPage() {
    const shown = monthOf();
    const calendar = monthGrid(shown);
    const filter2 = (key, label, choices2) => `<label>${label}${select2(key, choices2, filters[key] || "", "\uC804\uCCB4")}</label>`;
    const attrs = 'type="date"';
    const options2 = (values) => Object.entries(values).map(([id, name]) => ({ id, name }));
    const parts = [.../* @__PURE__ */ new Set([...teams().flatMap(partNames), ...data().records.flatMap((row) => partNames(row.profile))])].sort((a, b) => a.localeCompare(b, "ko"));
    const q = (filters.q || "").trim().toLocaleLowerCase();
    const rows = data().records.filter((record) => (!filters.from || record.day >= filters.from) && (!filters.to || record.day <= filters.to) && (!filters.member || record.member_id === filters.member) && (!filters.part || partNames(record.profile).includes(filters.part)) && (!filters.phase || record.phase === filters.phase) && (!filters.status || record.status === filters.status) && (!filters.outcome || record.content.results?.some((item) => item.outcome === filters.outcome)) && (!filters.task || [...record.content.goals || [], ...record.content.next || [], ...record.content.results || []].some((item) => item.taskId === filters.task)) && (!q || JSON.stringify(record.content).toLocaleLowerCase().includes(q)));
    return `<div class="scrum-record-layout"><section class="panel scrum-calendar"><div class="section-title"><h2>${esc2(shown.replace("-", "."))} \uCE98\uB9B0\uB354</h2>
      <div class="row">${action("\uC774\uC804 \uB2EC", "month", "-1")}${action("\uB2E4\uC74C \uB2EC", "month", "1")}${action("\uC624\uB298", "monthToday")}</div></div>
      <div class="scrum-month">${["\uC6D4", "\uD654", "\uC218", "\uBAA9", "\uAE08", "\uD1A0", "\uC77C"].map((label) => `<span class="meta">${label}</span>`).join("")}
      ${calendar.map((date) => {
      const items = dayRows(date);
      const roster = rosterFor(teams(), items);
      const status = (kind) => items.some((row) => row.phase === kind) ? `<small class="${countsFor(items, kind) === roster.length ? "scrum-all-done" : ""}">${kind === "morning" ? "\uC624\uC804" : "\uC624\uD6C4"} ${countLabel(items, kind, roster)}</small>` : "";
      return `<button type="button" class="${date.startsWith(shown) ? "" : "outside-month"}" data-scrum="day" data-scrum-id="${date}" aria-pressed="${date === day()}"
          ${date === today2() ? 'aria-current="date"' : ""}><strong>${Number(date.slice(-2))}</strong>${status("morning")}${status("evening")}</button>`;
    }).join("")}</div></section>
      <section class="panel"><div class="section-title"><h2>\uB204\uC801 \uC2A4\uD06C\uB7FC \uAE30\uB85D</h2><span class="meta">${rows.length}\uAC74</span></div>
      <form id="scrumSearch" class="scrum-filter">
        ${field2("\uC2DC\uC791\uC77C", input2("from", filters.from, attrs))}${field2("\uC885\uB8CC\uC77C", input2("to", filters.to, attrs))}
        ${filter2("member", "\uD300\uC6D0", teams())}${filter2("part", "\uD30C\uD2B8", parts)}
        ${filter2("phase", "\uC624\uC804\xB7\uC624\uD6C4", options2(phases))}${filter2("status", "\uC791\uC131 \uC0C1\uD0DC", options2(statusLabels))}
        ${filter2("outcome", "\uBAA9\uD45C \uB2EC\uC131", options2(outcomes))}${filter2("task", "\uAD00\uB828 \uD0DC\uC2A4\uD06C", allTaskRefs().map((task2) => ({ id: task2.id, name: task2.title })))}
        ${field2("\uD0A4\uC6CC\uB4DC", input2("q", filters.q, 'type="search" placeholder="\uBAA9\uD45C\xB7\uD68C\uACE0\xB7\uC774\uC288"'))}
        <div class="row"><button class="small primary">\uAC80\uC0C9</button>${action("\uCD08\uAE30\uD654", "clear")}</div></form>
      ${rows.length ? `<div class="scrum-team-grid scrum-result-grid">${rows.map((record) => entry(teams().find((person) => person.id === record.member_id) || record.profile, record.phase, record, true)).join("")}</div>` : empty2("\uC870\uAC74\uC5D0 \uB9DE\uB294 \uC791\uC131 \uAE30\uB85D\uC774 \uC5C6\uC5B4\uC694.")}</section></div>`;
  }
  function view(legacy) {
    const header = `<section class="hero"><div class="section-code">DAILY SCRUM</div><h1>\uB370\uC77C\uB9AC \uC2A4\uD06C\uB7FC</h1>
      <p>\uB9E4\uC77C\uC758 \uBAA9\uD45C\uC640 \uC9C4\uD589 \uC0C1\uD669\uC744 \uAE30\uB85D\uD569\uB2C8\uB2E4.</p><div class="toolbar scrum-nav">
        <label>\uC2A4\uD06C\uB7FC \uB0A0\uC9DC (KST) <input id="scrumDate" type="date" value="${day()}"></label>
        ${action("\uC804\uB0A0", "shift", "-1")}${action("\uB2E4\uC74C \uB0A0", "shift", "1")}${action("\uC624\uB298 \uC774\uB3D9", "day", today2())}
        <span class="flex"></span>${action("\uC77C\uBCC4 \uC2A4\uD06C\uB7FC", "tab", "day", page === "day" ? "small primary" : "small")}
        ${action("\uCE98\uB9B0\uB354\xB7\uAE30\uB85D \uAC80\uC0C9", "tab", "records", page === "records" ? "small primary" : "small")}
        ${action("\uAE30\uC874 \uC2A4\uD06C\uB7FC", "tab", "legacy", page === "legacy" ? "small primary" : "small")}</div></section>`;
    if (page === "legacy") return header + legacy();
    if (!data()) return header + empty2(state2().scrumError || "\uB370\uC77C\uB9AC \uC2A4\uD06C\uB7FC\uC744 \uBD88\uB7EC\uC624\uB294 \uC911\uC774\uC5D0\uC694.");
    if (page === "records") return header + recordsPage();
    const rows = dayRows();
    const roster = rosterFor(teams(), rows);
    const personFilter = state2().filters.scrumPerson;
    const visible = personFilter ? roster.filter((person) => person.id === personFilter) : roster;
    return header + `<details class="panel scrum-guidance" id="scrumGuidance" ${guidance ? "open" : ""}><summary>\uC2A4\uD06C\uB7FC \uC6B4\uC601 \uC548\uB0B4</summary>
      <p class="task-note">${esc2(data().settings.guidance)}</p>${state2().data.viewer.manager ? action("\uC6B4\uC601 \uC548\uB0B4\xB7\uC2DC\uAC04 \uC218\uC815", "settings") : ""}</details>
      <div class="scrum-metrics">${Object.keys(phases).map((kind) => `<article class="panel"><div>${phaseIcon[kind]} <strong>${phases[kind]}</strong></div>
      <span class="meta">${timeRange(kind)} KST</span><strong>${countLabel(rows, kind, roster)} \uC791\uC131 \uC644\uB8CC</strong>
      ${roster.length ? `<progress max="${roster.length}" value="${countsFor(rows, kind)}" aria-label="${phases[kind]} \uC791\uC131 \uC644\uB8CC"></progress>` : ""}</article>`).join("")}</div>
      <div class="grid scrum-shared-grid">${sharedPanel("agenda")}${sharedPanel("issue")}</div>
      <div class="toolbar scrum-phase-toolbar">${[["all", "\uC624\uC804\xB7\uC624\uD6C4 \uBAA8\uB450"], ...Object.entries(phases)].map(([id, title]) => action(title, "phase", id, phase === id ? "small primary" : "small")).join("")}
      <span class="flex"></span>${action("\uC0C1\uC138 \uBAA8\uB450 \uD3BC\uCE58\uAE30", "expand", "yes", "small ghost")}${action("\uC0C1\uC138 \uBAA8\uB450 \uC811\uAE30", "expand", "no", "small ghost")}</div>
      ${personFilter ? empty2(nameOf2(personFilter) + "\uC758 \uC2A4\uD06C\uB7FC") + action("\uBAA8\uB4E0 \uD300\uC6D0 \uBCF4\uAE30", "clearPerson") : ""}
      ${Object.keys(phases).filter((kind) => phase === "all" || kind === phase).map((kind) => phasePanel(kind, rows, visible)).join("")}`;
  }
  function taskChoices(member, retained) {
    const picked = tasks().filter((item) => item.person === member || item.coowners?.includes(member)).map((item) => {
      const part = state2().data.parts.find((p) => p.id === item.part)?.name || "\uD30C\uD2B8 \uBBF8\uC9C0\uC815";
      const milestone = state2().project.milestones.find((m) => m.id === item.milestoneId);
      return { id: item.id, name: [item.title, part, item.status, item.due || "\uAE30\uD55C \uBBF8\uC815", milestone ? milestone.round_no + "\uCC28 \xB7 " + milestone.title : "\uB9C8\uC77C\uC2A4\uD1A4 \uBBF8\uC9C0\uC815"].join(" \xB7 ") };
    });
    if (retained && !picked.some((item) => item.id === retained)) picked.push({ id: retained, name: taskTitle(retained) + " \xB7 \uAE30\uC874 \uC5F0\uACB0" });
    return picked;
  }
  function goalEditor(container, member, goals) {
    const draw = () => {
      container.innerHTML = goals.map((goal, index) => `<article class="item scrum-edit-goal" data-goal-index="${index}">
      <div class="row"><strong>\uBAA9\uD45C ${index + 1}</strong><span class="flex"></span>
        ${index ? button2("\uC704\uB85C", 'data-goal-operation="up"', "small ghost") : ""}${index < goals.length - 1 ? button2("\uC544\uB798\uB85C", 'data-goal-operation="down"', "small ghost") : ""}
        ${button2("\uBAA9\uD45C \uC0AD\uC81C", 'data-goal-operation="remove"', "small ghost")}</div>
      ${field2("\uBAA9\uD45C \uB0B4\uC6A9", input2("goalText", goal.text, 'maxlength="400" required'))}
      ${field2("\uC608\uC0C1 \uC77C\uC815", input2("goalSchedule", goal.schedule, 'maxlength="400"'))}
      ${field2("\uAD00\uB828 \uD0DC\uC2A4\uD06C", select2("goalTask", taskChoices(member, goal.taskId), goal.taskId, "\uC5F0\uACB0 \uC5C6\uC74C"))}
      <div class="goal-checks">${goal.checklist.map((item, i2) => `<div class="goal-check" data-check-index="${i2}">
        <input aria-label="\uCCB4\uD06C\uB9AC\uC2A4\uD2B8 \uC644\uB8CC" type="checkbox" name="goalCheckDone" ${item.done ? "checked" : ""}>
        ${input2("goalCheckText", item.text, 'aria-label="\uCCB4\uD06C\uB9AC\uC2A4\uD2B8 \uB0B4\uC6A9" maxlength="240" required')}
        ${button2("\uC0AD\uC81C", 'data-goal-operation="remove-check"', "small ghost")}</div>`).join("")}
        ${goal.checklist.length < 20 ? button2("\uFF0B \uCCB4\uD06C\uB9AC\uC2A4\uD2B8", 'data-goal-operation="add-check"', "small ghost") : ""}</div></article>`).join("") + (goals.length < 30 ? button2("\uFF0B \uBAA9\uD45C \uCD94\uAC00", 'data-goal-operation="add"') : "");
    };
    function sync() {
      for (const row of container.querySelectorAll("[data-goal-index]")) {
        const goal = goals[Number(row.dataset.goalIndex)];
        const get2 = (name) => row.querySelector(`[name="${name}"]`);
        goal.text = get2("goalText").value.trim();
        goal.schedule = get2("goalSchedule").value.trim();
        goal.taskId = get2("goalTask").value;
        goal.checklist = Array.from(row.querySelectorAll(".goal-check"), (node) => ({
          text: node.querySelector("[name=goalCheckText]").value.trim(),
          done: node.querySelector("[name=goalCheckDone]").checked
        }));
      }
      return goals;
    }
    container.onclick = (event) => {
      const pressed = event.target.closest("[data-goal-operation]");
      if (!pressed) return;
      sync();
      const operation = pressed.dataset.goalOperation;
      const index = Number(pressed.closest("[data-goal-index]")?.dataset.goalIndex);
      if (operation === "add") goals.push(blankGoal());
      if (operation === "remove") goals.splice(index, 1);
      if (operation === "up" || operation === "down") {
        const other = index + (operation === "up" ? -1 : 1);
        [goals[index], goals[other]] = [goals[other], goals[index]];
      }
      if (operation === "add-check") goals[index].checklist.push({ text: "", done: false });
      if (operation === "remove-check") goals[index].checklist.splice(Number(pressed.closest("[data-check-index]").dataset.checkIndex), 1);
      draw();
      if (operation === "add") container.querySelector("[data-goal-index]:last-of-type [name=goalText]")?.focus();
    };
    draw();
    return { sync, draw };
  }
  function edit2(value) {
    const [member, kind] = value.split("|");
    if (!isMember(member)) return;
    const onDay = day();
    const prior = getRecord(member, kind);
    const current = prior?.content || {};
    const morning = getRecord(member, "morning");
    const morningMode = kind === "morning";
    const goals = structuredClone((morningMode ? current.goals : current.next) || []);
    const results = mergeResults(morning?.content.goals || [], current.results || []);
    const past = data().records.filter((row) => row.member_id === member && row.phase === "evening" && row.day < onDay && row.content.next.length);
    const imports = morningMode && past.length ? `<div class="wide scrum-import row">${field2("\uC774\uC804 \uC624\uD6C4 \uAE30\uB85D", select2(
      "previousDay",
      past.map((row) => ({ id: row.id, name: dateText(row.day) + " \uC624\uD6C4" })),
      past[0].id
    ))}${button2("\uB0B4\uC77C \uBAA9\uD45C \uAC00\uC838\uC624\uAE30", 'id="scrumImport"')}</div>` : "";
    const evaluation = morningMode ? "" : `<section class="wide scrum-evaluation"><h3>\uC624\uC804 \uBAA9\uD45C \uD3C9\uAC00</h3>
      ${results.length ? results.map((result, i2) => `<article class="item"><strong>${esc2(result.text)}</strong>
        ${result.removed ? '<span class="meta"> \xB7 \uC774\uC804 \uC624\uC804 \uBAA9\uD45C</span>' : ""}${result.taskId ? `<span class="scrum-readonly-task">${esc2(taskTitle(result.taskId))}</span>` : ""}
        ${field2("\uB2EC\uC131 \uC0C1\uD0DC", select2("result" + i2, Object.entries(outcomes).map(([id, name]) => ({ id, name })), result.outcome))}
        ${field2("\uC9C4\uD589 \uB0B4\uC6A9 \uBC0F \uC774\uC720", area2("resultNote" + i2, result.note, 1200))}</article>`).join("") : empty2("\uC624\uC804 \uBAA9\uD45C\uAC00 \uC5C6\uC5B4\uB3C4 \uC624\uD6C4 \uAE30\uB85D\uC744 \uC791\uC131\uD560 \uC218 \uC788\uC5B4\uC694.")}</section>` + field2("\uCD94\uAC00 \uC218\uD589 \uC5C5\uBB34", area2("additional", current.additional, 4e3), true) + field2("\uACF5\uC720\uD560 \uC774\uC288", area2("issues", current.issues, 4e3), true);
    let editor;
    modal2(
      phases[kind] + " \uC791\uC131",
      `<p class="meta wide">${esc2(nameOf2(member))} \xB7 ${dateText(onDay)} KST \xB7 ${timeRange(kind)}</p>` + imports + evaluation + `<section class="wide scrum-edit-goals"><h3>${morningMode ? "\uC624\uB298\uC758 \uBAA9\uD45C" : "\uB0B4\uC77C\uC758 \uBAA9\uD45C"}</h3><div id="scrumGoals"></div></section>
       <p class="wide meta" id="scrumImportNote" role="status"></p><div class="wide"><button type="submit" name="intent" value="draft" class="small">\uC784\uC2DC \uC800\uC7A5</button></div>`,
      async (values) => {
        const clean = editor.sync();
        const content = morningMode ? { goals: clean } : {
          next: clean,
          additional: values.additional,
          issues: values.issues,
          results: results.map((result, i2) => ({ goalId: result.goalId, outcome: values["result" + i2], note: values["resultNote" + i2] }))
        };
        await rpc2("gs_daily_scrum_save", { input: {
          day: onDay,
          phase: kind,
          member_id: member,
          version: prior?.version || 0,
          status: values.intent === "draft" ? "draft" : "submitted",
          content
        } });
        return {};
      },
      "\uC791\uC131 \uC644\uB8CC"
    );
    editor = goalEditor(document.getElementById("scrumGoals"), member, goals);
    const importButton = document.getElementById("scrumImport");
    if (importButton) importButton.onclick = () => {
      editor.sync();
      const chosen = past.find((row) => row.id === document.querySelector("[name=previousDay]").value);
      const additions = importGoals(goals, chosen, () => crypto.randomUUID()).slice(0, 30 - goals.length);
      goals.push(...additions);
      editor.draw();
      document.getElementById("scrumImportNote").textContent = additions.length ? additions.length + "\uAC1C \uBAA9\uD45C\uB97C \uAC00\uC838\uC654\uC5B4\uC694. \uC218\uC815 \uD6C4 \uC800\uC7A5\uD574 \uC8FC\uC138\uC694." : "\uC774\uBBF8 \uAC00\uC838\uC654\uAC70\uB098 \uB354 \uCD94\uAC00\uD560 \uC218 \uC788\uB294 \uBAA9\uD45C\uAC00 \uC5C6\uC5B4\uC694.";
    };
  }
  function shared(value) {
    const prior = data().shared.find((item) => item.id === value);
    const kind = prior?.kind || value;
    const onDay = day();
    const id = prior?.id || crypto.randomUUID();
    const choices2 = allTaskRefs().map((task2) => ({ id: task2.id, name: task2.title }));
    if (prior?.task_id && !choices2.some((task2) => task2.id === prior.task_id)) choices2.push({ id: prior.task_id, name: taskTitle(prior.task_id) });
    modal2(
      topicLabels[kind],
      field2("\uC81C\uBAA9", input2("title", prior?.title, 'maxlength="160" required'), true) + field2("\uB0B4\uC6A9", area2("note", prior?.note, 4e3), true) + field2("\uCC38\uACE0 \uB9C1\uD06C", input2("url", prior?.url, 'type="url" maxlength="1000"'), true) + field2("\uAD00\uB828 \uD0DC\uC2A4\uD06C", select2("task_id", choices2, prior?.task_id, "\uC5C6\uC74C"), true) + field2(kind === "agenda" ? "\uB17C\uC758 \uC644\uB8CC" : "\uC774\uC288 \uD574\uACB0", select2("resolved", [{ id: "false", name: "\uC544\uC9C1 \uC9C4\uD589 \uC911" }, { id: "true", name: "\uC644\uB8CC" }], String(prior?.resolved || false))),
      (values) => rpc2("gs_scrum_shared_save", { input: { ...values, id, version: prior?.version || 0, day: onDay, kind, action: "save" } })
    );
  }
  function settings() {
    const cfg = data().settings;
    modal2(
      "\uC2A4\uD06C\uB7FC \uC6B4\uC601 \uC124\uC815",
      field2("\uC6B4\uC601 \uC548\uB0B4", area2("guidance", cfg.guidance, 4e3), true) + [["morning_start", "\uC624\uC804 \uC2DC\uC791"], ["morning_end", "\uC624\uC804 \uC885\uB8CC"], ["evening_start", "\uC624\uD6C4 \uC2DC\uC791"], ["evening_end", "\uC624\uD6C4 \uC885\uB8CC"]].map(([key, label]) => field2(label, input2(key, cfg[key].slice(0, 5), 'type="time" required'))).join(""),
      (values) => rpc2("gs_scrum_settings_save", { input: { ...values, version: cfg.version } })
    );
  }
  async function history2(value) {
    const [record_topic, record_entity] = value.split("|");
    const entries = await rpc2("gs_scrum_history", { record_topic, record_entity });
    modal2("\uC2A4\uD06C\uB7FC \uBCC0\uACBD \uC774\uB825", `<div class="wide history-content">${entries.map((item) => `<details class="item"><summary>${esc2(nameOf2(item.actor))} \xB7 ${esc2(timeOf2(item.changed_at))} \xB7 v${item.version}</summary>
      <h4>\uBCC0\uACBD \uC804</h4><pre>${esc2(JSON.stringify(item.before?.content || item.before, null, 2) || "")}</pre>
      <h4>\uBCC0\uACBD \uD6C4</h4><pre>${esc2(JSON.stringify(item.after?.content || item.after, null, 2))}</pre></details>`).join("") || empty2("\uAE30\uB85D\uB41C \uBCC0\uACBD\uC774 \uC5C6\uC5B4\uC694.")}</div>`);
  }
  function archivePanel() {
    const rows = data()?.archived || [];
    if (!rows.length) return "";
    return panel2("\uC2A4\uD06C\uB7FC \uC548\uAC74\xB7\uC774\uC288", rows.map((item) => `<article class="item row"><strong>${esc2(item.title)}</strong>
      <span class="meta">${dateText(item.day)} \xB7 ${esc2(nameOf2(item.created_by))}</span><span class="flex"></span>
      ${action("\uBCF5\uC6D0", "restore", item.id)}${action("\uC774\uB825", "history", "shared|" + item.id, "small ghost")}</article>`).join(""));
  }
  function act(mode, value) {
    if (mode === "day" && isDate(value)) {
      selected = value === today2() ? "" : value;
      month = value.slice(0, 7);
      page = "day";
      return render2();
    }
    if (mode === "shift") {
      selected = shift(day(), Number(value));
      return render2();
    }
    if (mode === "tab") {
      page = value;
      if (page === "records") month = day().slice(0, 7);
      return render2();
    }
    if (mode === "month") {
      month = shiftMonth(monthOf(), Number(value));
      return render2();
    }
    if (mode === "monthToday") {
      month = today2().slice(0, 7);
      selected = "";
      return render2();
    }
    if (mode === "phase") {
      phase = value;
      return render2();
    }
    if (mode === "clearPerson") {
      delete state2().filters.scrumPerson;
      return render2();
    }
    if (mode === "clear") {
      filters = {};
      return render2();
    }
    if (mode === "expand") {
      document.querySelectorAll("#view [data-scrum-expand]").forEach((detail) => {
        detail.open = value === "yes";
      });
      return;
    }
    if (mode === "mine") {
      document.querySelector("#scrum-" + value + " [data-scrum-mine] button")?.focus();
      return;
    }
    if (mode === "edit") return edit2(value);
    if (mode === "shared") return shared(value);
    if (mode === "settings") return settings();
    if (mode === "history") return history2(value);
    if (mode === "archive" || mode === "restore") {
      const item = (mode === "archive" ? data().shared : data().archived).find((row) => row.id === value);
      if (!item) return;
      modal2(
        mode === "archive" ? "\uACF5\uC720 \uD56D\uBAA9 \uBCF4\uAD00" : "\uACF5\uC720 \uD56D\uBAA9 \uBCF5\uC6D0",
        `<p class="wide">${esc2(item.title)} \xB7 ${esc2(item.day)}</p>`,
        () => rpc2("gs_scrum_shared_save", { input: { id: item.id, version: item.version, action: mode } }),
        mode === "archive" ? "\uBCF4\uAD00" : "\uBCF5\uC6D0"
      );
    }
  }
  function track(event) {
    const target = event.target;
    if (target.id === "scrumGuidance") guidance = target.open;
    if (target.dataset?.scrumExpand) {
      if (target.open) expanded.add(target.dataset.scrumExpand);
      else expanded.delete(target.dataset.scrumExpand);
    }
  }
  function search(form) {
    const next = Object.fromEntries(new FormData(form));
    if (next.from && next.to && next.from > next.to) {
      modal2("\uC870\uD68C \uB0A0\uC9DC \uD655\uC778", empty2("\uC885\uB8CC\uC77C\uC744 \uC2DC\uC791\uC77C \uC774\uD6C4\uB85C \uC120\uD0DD\uD574 \uC8FC\uC138\uC694."));
      return;
    }
    filters = next;
    render2();
  }
  function reset() {
    selected = "";
    month = "";
    page = "day";
    phase = "all";
    filters = {};
    guidance = false;
    expanded.clear();
  }
  return { view, overview, act, track, search, reset, archivePanel };
}

// public/project-model.mjs
var validTask = (item) => item.kind === "\uD0DC\uC2A4\uD06C" && !item.deletedAt && item.status !== "\uCDE8\uC18C";
var taskType = (item) => item.workType || (item.category && item.category !== "\uAC1C\uBC1C" ? "\uC6B4\uC601" : "\uAC1C\uBC1C");
function deadline(due, current, status) {
  if (status === "\uC644\uB8CC" || status === "\uCDE8\uC18C") return { label: status, tone: status === "\uC644\uB8CC" ? "good" : "draft", days: null };
  if (!isDate(due)) return { label: "\uAE30\uD55C \uBBF8\uC815", tone: "draft", days: null };
  const days = (Date.parse(due) - Date.parse(current)) / 864e5;
  if (days < 0) return { label: `D+${-days} \xB7 \uAE30\uD55C \uCD08\uACFC`, tone: "late", days };
  if (days === 0) return { label: "D-DAY", tone: "late", days };
  if (days <= 3) return { label: `D-${days} \xB7 \uB9C8\uAC10 \uC784\uBC15`, tone: "wait", days };
  return { label: `D-${days}`, tone: "", days };
}
function progress(items) {
  const tasks = items.filter(validTask);
  const done = tasks.filter((item) => item.status === "\uC644\uB8CC").length;
  return { total: tasks.length, done, percent: tasks.length ? Math.round(100 * done / tasks.length) : null };
}
function nextMilestone(milestones, current) {
  const pending = milestones.filter((item) => item.outcome === "pending").sort((a, b) => a.due_on.localeCompare(b.due_on) || a.round_no - b.round_no);
  return pending.find((item) => item.due_on >= current) || pending[0];
}
function scopedTasks(scope, projectTasks, weeklyTasks) {
  if (scope === "week") return weeklyTasks;
  if (scope === "unassigned") return projectTasks.filter((item) => !item.week);
  if (scope === "unfinished") return projectTasks.filter((item) => validTask(item) && item.status !== "\uC644\uB8CC");
  return projectTasks;
}
function matchesDeadline(item, filter2, current) {
  if (!validTask(item) || item.status === "\uC644\uB8CC") return false;
  const { days } = deadline(item.due, current, item.status);
  if (filter2 === "unset") return days === null;
  if (days === null) return false;
  return filter2 === "overdue" ? days < 0 : days >= 0 && days <= 3;
}
function recordDate(item) {
  if (isDate(item.date)) return item.date;
  if (item.createdAt) {
    const timestamp = Date.parse(item.createdAt);
    if (Number.isFinite(timestamp)) return seoulDate(timestamp);
  }
  return item.week || "";
}

// public/meetings.js
var types = { regular: "\uC815\uAE30", planning: "\uAE30\uD68D", technical: "\uAE30\uC220", urgent: "\uAE34\uAE09", other: "\uAE30\uD0C0" };
var typeOptions = Object.entries(types).map(([id, name]) => ({ id, name }));
var sections = [["agenda", "\uB17C\uC758 \uC548\uAC74"], ["decisions", "\uACB0\uC815 \uC0AC\uD56D"], ["pending", "\uBBF8\uACB0 \uC0AC\uD56D"], ["followup", "\uD6C4\uC18D \uC5C5\uBB34"]];
function initMeetings(ui) {
  const {
    esc: esc2,
    button: button2,
    badge: badge2,
    field: field2,
    input: input2,
    area: area2,
    select: select2,
    multiple: multiple2,
    modal: modal2,
    rpc: rpc2,
    empty: empty2,
    panel: panel2,
    getState,
    today: today2,
    canEdit: canEdit2,
    itemList: itemList2,
    nameOf: nameOf2,
    milestoneOptions,
    priorities: priorities2,
    lookupRecord: lookupRecord2,
    hero: hero2,
    filter: filter2,
    textFilter: textFilter2,
    searchControls: searchControls2
  } = ui;
  const state2 = () => getState();
  const active = () => state2().project?.records.filter((item) => item.kind === "\uD68C\uC758\uB85D") || [];
  const archiveIds = () => state2().project?.archived || [];
  const scrumItems = () => [...state2().scrumData?.shared || [], ...state2().scrumData?.archived || []];
  const taskName = (id) => state2().data.taskRefs.find((task2) => task2.id === id)?.title || archiveIds().find((task2) => task2.id === id)?.title || "\uC774\uC804 \uC5F0\uACB0 \uD0DC\uC2A4\uD06C";
  const sharedName = (id) => scrumItems().find((row) => row.id === id)?.title || "\uBCF4\uAD00\uB41C \uC2A4\uD06C\uB7FC \uD56D\uBAA9";
  const followups = (id) => (state2().project?.tasks || []).filter((task2) => task2.source === id);
  const linkButton = (id, label, readOnly) => readOnly ? badge2(label) : button2(label, `data-view-source="${esc2(id)}"`, "small ghost");
  const dateInput = 'type="date"';
  function details(item, readOnly) {
    const meeting = item.meeting;
    const linked = followups(item.id).filter((task2) => !item.relatedTasks?.includes(task2.id));
    return (meeting ? `<div class="meeting-details">
      <p class="meta">${badge2(types[meeting.type])} ${esc2(recordDate(item))} ${esc2(meeting.time)} KST
      ${meeting.attendees.length ? " \xB7 \uCC38\uC11D " + esc2(meeting.attendees.map(nameOf2).join(", ")) : ""}</p>
      ${meeting.agenda ? `<h4>\uB17C\uC758 \uC548\uAC74</h4><p class="task-note">${esc2(meeting.agenda)}</p>` : ""}
      ${item.note ? `<h4>\uB17C\uC758 \uB0B4\uC6A9</h4><p class="task-note">${esc2(item.note)}</p>` : ""}
      ${sections.slice(1).map(([key, label]) => meeting[key] ? `<h4>${label}</h4><p class="task-note">${esc2(meeting[key])}</p>` : "").join("")}
      ${meeting.sharedIds.length ? `<p class="meta">\uC2A4\uD06C\uB7FC \uC5F0\uACB0 \xB7 ${meeting.sharedIds.map((id) => esc2(sharedName(id))).join(" \xB7 ")}</p>` : ""}</div>` : item.note ? `<p class="task-note">${esc2(item.note)}</p>` : "") + (linked.length ? `<div class="row"><span class="meta">\uC0DD\uC131\uD55C \uD6C4\uC18D \uC5C5\uBB34</span>${linked.map((task2) => linkButton(task2.id, task2.title, readOnly)).join("")}</div>` : "");
  }
  function edit2(item = {}, fromShared) {
    const data = state2().data;
    const profile = item.meeting || {};
    const ids = [.../* @__PURE__ */ new Set([...profile.sharedIds || [], ...fromShared ? [fromShared.id] : []])];
    const choices2 = scrumItems().filter((row) => !row.deleted_at || ids.includes(row.id)).map((row) => ({ id: row.id, name: `${row.day} \xB7 ${row.kind === "issue" ? "\uACF5\uC720 \uC774\uC288" : "\uB17C\uC758 \uC548\uAC74"} \xB7 ${row.title}` }));
    const taskOptions = [.../* @__PURE__ */ new Set([...data.taskRefs.map((task2) => task2.id), ...item.relatedTasks || []])].map((id) => ({ id, name: taskName(id) }));
    modal2(
      item.id ? "\uD68C\uC758\uB85D \uC218\uC815" : "\uD68C\uC758\uB85D \uCD94\uAC00",
      field2("\uD68C\uC758 \uC81C\uBAA9 *", input2("title", item.title, 'required maxlength="160"'), true) + field2("\uD68C\uC758 \uC720\uD615", select2("type", typeOptions, profile.type || "regular")) + field2("\uD68C\uC758 \uB0A0\uC9DC (KST) *", input2("date", item.date || item.week || fromShared?.day || today2(), dateInput + " required")) + field2("\uD68C\uC758 \uC2DC\uAC04 (KST) *", input2("time", profile.time, 'type="time" required')) + field2("\uCC38\uC11D\uC790 \xB7 \uC120\uD0DD", multiple2("attendees", data.people, profile.attendees || [])) + field2("\uB17C\uC758 \uC548\uAC74", area2("agenda", profile.agenda || fromShared?.title, 4e3), true) + field2("\uB17C\uC758 \uB0B4\uC6A9", area2("note", item.note, 12e3), true) + sections.slice(1).map(([key, label]) => field2(label, area2(key, profile[key], 4e3), true)).join("") + `<details class="wide record-options" ${fromShared ? "open" : ""}><summary>\uD0DC\uC2A4\uD06C\xB7\uC2A4\uD06C\uB7FC\xB7\uCC38\uACE0 \uC790\uB8CC \uC5F0\uACB0</summary><div class="record-options-grid">
        ${field2("\uAE30\uC874 \uD0DC\uC2A4\uD06C", multiple2("relatedTasks", taskOptions, item.relatedTasks))}
        ${field2("\uC2A4\uD06C\uB7FC \uC548\uAC74 \uBC0F \uC774\uC288", multiple2("sharedIds", choices2, ids))}
        <p class="meta wide">\uC5EC\uB7EC \uD56D\uBAA9\uC740 Ctrl \uB610\uB294 \u2318 \uD0A4\uB85C \uC120\uD0DD\uD560 \uC218 \uC788\uC5B4\uC694.</p>
        ${field2("\uCC38\uACE0 \uC790\uB8CC \uB9C1\uD06C", input2("link", item.link, 'type="url" maxlength="1000"'), true)}
        ${field2("\uCC38\uACE0 \uC790\uB8CC \uBA54\uBAA8", input2("evidence", item.evidence, 'maxlength="500"'), true)}
      </div></details>` + (item.id ? `<div class="wide">${button2("\uBCF4\uAD00\uD568\uC73C\uB85C \uC774\uB3D9", 'id="meetingArchive"', "small ghost")}</div>` : ""),
      (values, form) => rpc2("gs_save_record", { input: {
        ...item,
        kind: "\uD68C\uC758\uB85D",
        version: item.version || 0,
        category: item.category || "\uD68C\uC758 \uC900\uBE44",
        workType: item.workType || "\uC6B4\uC601",
        priority: item.priority || "\uBBF8\uC9C0\uC815",
        status: item.status || "\uBBF8\uD655\uC815",
        week: monday(values.date),
        title: values.title,
        date: values.date,
        note: values.note,
        link: values.link,
        evidence: values.evidence,
        relatedTasks: form.getAll("relatedTasks"),
        meeting: {
          type: values.type,
          time: values.time,
          agenda: values.agenda,
          decisions: values.decisions,
          pending: values.pending,
          followup: values.followup,
          attendees: form.getAll("attendees"),
          sharedIds: form.getAll("sharedIds")
        }
      } })
    );
    const archive2 = document.getElementById("meetingArchive");
    if (archive2) archive2.onclick = () => modal2(
      "\uD68C\uC758\uB85D \uBCF4\uAD00",
      `<p class="wide">${esc2(item.title)}\uC744(\uB97C) \uBCF4\uAD00\uD568\uC73C\uB85C \uC62E\uAE38\uAE4C\uC694?</p>`,
      () => rpc2("gs_archive_record", { record_id: item.id, expected: item.version, restore: false }),
      "\uBCF4\uAD00"
    );
  }
  function followup(id) {
    const meeting = lookupRecord2(id);
    if (!meeting || !canEdit2(meeting)) return;
    const day = recordDate(meeting) || today2();
    modal2(
      "\uD68C\uC758\uB85D\uC5D0\uC11C \uD6C4\uC18D \uD0DC\uC2A4\uD06C \uB9CC\uB4E4\uAE30",
      `<p class="meta wide">\uC6D0\uBCF8 \uD68C\uC758\uB85D \xB7 ${esc2(meeting.title)}</p>` + field2("\uD0DC\uC2A4\uD06C \uC81C\uBAA9 *", input2("title", "", 'required maxlength="160"'), true) + field2("\uB0B4\uC6A9", area2("note", meeting.meeting?.followup, 12e3), true) + field2("\uB2F4\uB2F9\uC790", select2("person", state2().data.people, "", "\uBBF8\uC9C0\uC815")) + field2("\uD30C\uD2B8", select2("part", state2().data.parts, "", "\uBBF8\uC9C0\uC815")) + field2("\uC8FC\uAC04 \uBC30\uC815", input2("week", monday(day), dateInput)) + field2("\uB9C8\uAC10\uC77C", input2("due", "", dateInput)) + field2("\uC6B0\uC120\uC21C\uC704", select2("priority", priorities2, "\uBBF8\uC9C0\uC815")) + field2("\uBAA9\uD45C \uB9C8\uC77C\uC2A4\uD1A4", select2("milestoneId", milestoneOptions(), "", "\uBBF8\uC9C0\uC815")) + field2("\uC5C5\uBB34 \uC720\uD615", select2("workType", ["\uAC1C\uBC1C", "\uC6B4\uC601"], "\uC6B4\uC601")),
      (values) => rpc2("gs_meeting_task_create", { input: { meeting_id: id, task: {
        ...values,
        week: values.week ? monday(values.week) : null,
        category: values.workType === "\uC6B4\uC601" ? "\uAE30\uD0C0 \uC6B4\uC601" : "\uAC1C\uBC1C",
        status: "\uBBF8\uD655\uC815"
      } } }),
      "\uD0DC\uC2A4\uD06C \uB9CC\uB4E4\uAE30"
    );
  }
  function linkShared(id) {
    const shared = scrumItems().find((row) => row.id === id);
    if (!shared) return;
    const meetings = active().filter(canEdit2);
    modal2(
      "\uC2A4\uD06C\uB7FC \uC548\uAC74\xB7\uC774\uC288 \uC5F0\uACB0",
      `<p class="wide">${esc2(shared.title)}</p><div class="wide">${button2("\uC0C8 \uD68C\uC758\uB85D\uC5D0 \uAC00\uC838\uC624\uAE30", 'id="meetingFromScrum"', "small primary")}</div>` + (meetings.length ? field2("\uAE30\uC874 \uD68C\uC758\uB85D", select2("existing", meetings.map((item) => ({ id: item.id, name: item.title })), "", "\uC120\uD0DD").replace("<select ", "<select required "), true) : ""),
      meetings.length ? (values) => {
        edit2(meetings.find((item) => item.id === values.existing), shared);
        return null;
      } : void 0,
      "\uD68C\uC758\uB85D \uC5F4\uAE30"
    );
    document.getElementById("meetingFromScrum").onclick = () => edit2({}, shared);
  }
  function view(current) {
    const f = state2().filters;
    const scope = f.scope || "all";
    const sort = f.sort || "newest";
    const q = (f.q || "").toLocaleLowerCase();
    const allowed = (item) => {
      const day = recordDate(item);
      return (!f.author || item.createdBy === f.author) && (!f.attendee || item.meeting?.attendees.includes(f.attendee)) && (!f.meetingType || (f.meetingType === "legacy" ? !item.meeting : item.meeting?.type === f.meetingType)) && (scope !== "period" || (!f.from || day && day >= f.from) && (!f.to || day && day <= f.to)) && (!q || [item.title, item.note, item.evidence, ...sections.map(([key]) => item.meeting?.[key])].filter(Boolean).join(" ").toLocaleLowerCase().includes(q));
    };
    const rows = (scope === "week" ? current.filter((item) => item.kind === "\uD68C\uC758\uB85D") : active()).filter(allowed);
    const evidence = (scope === "week" ? current : state2().project?.records || []).filter((item) => item.kind === "\uD0DC\uC2A4\uD06C \uAE30\uB85D" && allowed(item));
    return hero2("\uD68C\uC758\uB85D", "\uB17C\uC758 \uB0B4\uC6A9\uACFC \uACB0\uC815 \uC0AC\uD56D\uC744 \uB204\uC801\uD558\uACE0 \uD6C4\uC18D \uC5C5\uBB34\uB97C \uC5F0\uACB0\uD569\uB2C8\uB2E4.", false, "PROJECT MEETINGS") + `<form id="filterForm" class="toolbar record-query">
      ${filter2("scope", "\uD68C\uC758\uB85D \uC870\uD68C \uBC94\uC704", [{ id: "all", name: "\uC804\uCCB4 \uAE30\uAC04" }, { id: "week", name: "\uC120\uD0DD \uC8FC\uAC04" }, { id: "period", name: "\uAE30\uAC04 \uC9C0\uC815" }], scope)}
      ${scope === "period" ? textFilter2("from", "\uC2DC\uC791\uC77C") + textFilter2("to", "\uC885\uB8CC\uC77C") : ""}
      ${filter2("meetingType", "\uC804\uCCB4 \uD68C\uC758 \uC720\uD615", [...typeOptions, { id: "legacy", name: "\uAE30\uC874 \uD68C\uC758\uB85D" }])}
      ${filter2("author", "\uC804\uCCB4 \uC791\uC131\uC790", state2().data.people)}${filter2("attendee", "\uC804\uCCB4 \uCC38\uC11D\uC790", state2().data.people)}
      ${filter2("sort", "\uC815\uB82C", [{ id: "newest", name: "\uCD5C\uC2E0\uC21C" }, { id: "oldest", name: "\uC624\uB798\uB41C\uC21C" }], sort)}
      ${searchControls2("\uC81C\uBAA9\xB7\uBCF8\uBB38 \uAC80\uC0C9")}</form>` + (scope !== "week" && state2().projectError ? empty2(state2().projectError) : "") + (scope === "period" && f.from && f.to && f.from > f.to ? empty2("\uC885\uB8CC\uC77C\uC744 \uC2DC\uC791\uC77C \uC774\uD6C4\uB85C \uC120\uD0DD\uD574 \uC8FC\uC138\uC694.") : panel2("\uB204\uC801 \uD68C\uC758\uB85D", itemList2(rows, "\uC870\uAC74\uC5D0 \uB9DE\uB294 \uD68C\uC758\uB85D\uC774 \uC5C6\uC5B4\uC694.", sort)) + panel2("\uD0DC\uC2A4\uD06C \uAE30\uB85D", itemList2(evidence, "\uC870\uD68C\uD560 \uD0DC\uC2A4\uD06C \uAE30\uB85D\uC774 \uC5C6\uC5B4\uC694.", sort), button2("\uFF0B \uD0DC\uC2A4\uD06C \uAE30\uB85D \uCD94\uAC00", 'data-add="\uD0DC\uC2A4\uD06C \uAE30\uB85D"')));
  }
  return { view, details, edit: edit2, followup, linkShared };
}

// node_modules/fflate/esm/browser.js
var u8 = Uint8Array;
var u16 = Uint16Array;
var i32 = Int32Array;
var fleb = new u8([
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  1,
  1,
  1,
  1,
  2,
  2,
  2,
  2,
  3,
  3,
  3,
  3,
  4,
  4,
  4,
  4,
  5,
  5,
  5,
  5,
  0,
  /* unused */
  0,
  0,
  /* impossible */
  0
]);
var fdeb = new u8([
  0,
  0,
  0,
  0,
  1,
  1,
  2,
  2,
  3,
  3,
  4,
  4,
  5,
  5,
  6,
  6,
  7,
  7,
  8,
  8,
  9,
  9,
  10,
  10,
  11,
  11,
  12,
  12,
  13,
  13,
  /* unused */
  0,
  0
]);
var clim = new u8([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
var freb = function(eb, start) {
  var b = new u16(31);
  for (var i2 = 0; i2 < 31; ++i2) {
    b[i2] = start += 1 << eb[i2 - 1];
  }
  var r = new i32(b[30]);
  for (var i2 = 1; i2 < 30; ++i2) {
    for (var j = b[i2]; j < b[i2 + 1]; ++j) {
      r[j] = j - b[i2] << 5 | i2;
    }
  }
  return { b, r };
};
var _a = freb(fleb, 2);
var fl = _a.b;
var revfl = _a.r;
fl[28] = 258, revfl[258] = 28;
var _b = freb(fdeb, 0);
var fd = _b.b;
var revfd = _b.r;
var rev = new u16(32768);
for (i = 0; i < 32768; ++i) {
  x = (i & 43690) >> 1 | (i & 21845) << 1;
  x = (x & 52428) >> 2 | (x & 13107) << 2;
  x = (x & 61680) >> 4 | (x & 3855) << 4;
  rev[i] = ((x & 65280) >> 8 | (x & 255) << 8) >> 1;
}
var x;
var i;
var flt = new u8(288);
for (i = 0; i < 144; ++i)
  flt[i] = 8;
var i;
for (i = 144; i < 256; ++i)
  flt[i] = 9;
var i;
for (i = 256; i < 280; ++i)
  flt[i] = 7;
var i;
for (i = 280; i < 288; ++i)
  flt[i] = 8;
var i;
var fdt = new u8(32);
for (i = 0; i < 32; ++i)
  fdt[i] = 5;
var i;
var slc = function(v, s, e) {
  if (s == null || s < 0)
    s = 0;
  if (e == null || e > v.length)
    e = v.length;
  return new u8(v.subarray(s, e));
};
var ec = [
  "unexpected EOF",
  "invalid block type",
  "invalid length/literal",
  "invalid distance",
  "stream finished",
  "no stream handler",
  ,
  // determined by compression function
  "no callback",
  "invalid UTF-8 data",
  "extra field too long",
  "date not in range 1980-2099",
  "filename too long",
  "stream finishing",
  "invalid zip data"
  // determined by unknown compression method
];
var err = function(ind, msg, nt) {
  var e = new Error(msg || ec[ind]);
  e.code = ind;
  if (Error.captureStackTrace)
    Error.captureStackTrace(e, err);
  if (!nt)
    throw e;
  return e;
};
var et = /* @__PURE__ */ new u8(0);
var crct = /* @__PURE__ */ (function() {
  var t = new Int32Array(256);
  for (var i2 = 0; i2 < 256; ++i2) {
    var c = i2, k = 9;
    while (--k)
      c = (c & 1 && -306674912) ^ c >>> 1;
    t[i2] = c;
  }
  return t;
})();
var crc = function() {
  var c = -1;
  return {
    p: function(d) {
      var cr = c;
      for (var i2 = 0; i2 < d.length; ++i2)
        cr = crct[cr & 255 ^ d[i2]] ^ cr >>> 8;
      c = cr;
    },
    d: function() {
      return ~c;
    }
  };
};
var mrg = function(a, b) {
  var o = {};
  for (var k in a)
    o[k] = a[k];
  for (var k in b)
    o[k] = b[k];
  return o;
};
var wbytes = function(d, b, v) {
  for (; v; ++b)
    d[b] = v, v >>>= 8;
};
var te = typeof TextEncoder != "undefined" && /* @__PURE__ */ new TextEncoder();
var td = typeof TextDecoder != "undefined" && /* @__PURE__ */ new TextDecoder();
var tds = 0;
try {
  td.decode(et, { stream: true });
  tds = 1;
} catch (e) {
}
function strToU8(str, latin1) {
  if (latin1) {
    var ar_1 = new u8(str.length);
    for (var i2 = 0; i2 < str.length; ++i2)
      ar_1[i2] = str.charCodeAt(i2);
    return ar_1;
  }
  if (te)
    return te.encode(str);
  var l = str.length;
  var ar = new u8(str.length + (str.length >> 1));
  var ai = 0;
  var w = function(v) {
    ar[ai++] = v;
  };
  for (var i2 = 0; i2 < l; ++i2) {
    if (ai + 5 > ar.length) {
      var n = new u8(ai + 8 + (l - i2 << 1));
      n.set(ar);
      ar = n;
    }
    var c = str.charCodeAt(i2);
    if (c < 128 || latin1)
      w(c);
    else if (c < 2048)
      w(192 | c >> 6), w(128 | c & 63);
    else if (c > 55295 && c < 57344)
      c = 65536 + (c & 1023 << 10) | str.charCodeAt(++i2) & 1023, w(240 | c >> 18), w(128 | c >> 12 & 63), w(128 | c >> 6 & 63), w(128 | c & 63);
    else
      w(224 | c >> 12), w(128 | c >> 6 & 63), w(128 | c & 63);
  }
  return slc(ar, 0, ai);
}
var exfl = function(ex) {
  var le = 0;
  if (ex) {
    for (var k in ex) {
      var l = ex[k].length;
      if (l > 65535)
        err(9);
      le += l + 4;
    }
  }
  return le;
};
var wzh = function(d, b, f, fn, u, c, ce, co) {
  var fl2 = fn.length, ex = f.extra, col = co && co.length;
  var exl = exfl(ex);
  wbytes(d, b, ce != null ? 33639248 : 67324752), b += 4;
  if (ce != null)
    d[b++] = 20, d[b++] = f.os;
  d[b] = 20, b += 2;
  d[b++] = f.flag << 1 | (c < 0 && 8), d[b++] = u && 8;
  d[b++] = f.compression & 255, d[b++] = f.compression >> 8;
  var dt = new Date(f.mtime == null ? Date.now() : f.mtime), y = dt.getFullYear() - 1980;
  if (y < 0 || y > 119)
    err(10);
  wbytes(d, b, y << 25 | dt.getMonth() + 1 << 21 | dt.getDate() << 16 | dt.getHours() << 11 | dt.getMinutes() << 5 | dt.getSeconds() >> 1), b += 4;
  if (c != -1) {
    wbytes(d, b, f.crc);
    wbytes(d, b + 4, c < 0 ? -c - 2 : c);
    wbytes(d, b + 8, f.size);
  }
  wbytes(d, b + 12, fl2);
  wbytes(d, b + 14, exl), b += 16;
  if (ce != null) {
    wbytes(d, b, col);
    wbytes(d, b + 6, f.attrs);
    wbytes(d, b + 10, ce), b += 14;
  }
  d.set(fn, b);
  b += fl2;
  if (exl) {
    for (var k in ex) {
      var exf = ex[k], l = exf.length;
      wbytes(d, b, +k);
      wbytes(d, b + 2, l);
      d.set(exf, b + 4), b += 4 + l;
    }
  }
  if (col)
    d.set(co, b), b += col;
  return b;
};
var wzf = function(o, b, c, d, e) {
  wbytes(o, b, 101010256);
  wbytes(o, b + 8, c);
  wbytes(o, b + 10, c);
  wbytes(o, b + 12, d);
  wbytes(o, b + 16, e);
};
var ZipPassThrough = /* @__PURE__ */ (function() {
  function ZipPassThrough2(filename) {
    this.filename = filename;
    this.c = crc();
    this.size = 0;
    this.compression = 0;
  }
  ZipPassThrough2.prototype.process = function(chunk, final) {
    this.ondata(null, chunk, final);
  };
  ZipPassThrough2.prototype.push = function(chunk, final) {
    if (!this.ondata)
      err(5);
    this.c.p(chunk);
    this.size += chunk.length;
    if (final)
      this.crc = this.c.d();
    this.process(chunk, final || false);
  };
  return ZipPassThrough2;
})();
var Zip = /* @__PURE__ */ (function() {
  function Zip2(cb) {
    this.ondata = cb;
    this.u = [];
    this.d = 1;
  }
  Zip2.prototype.add = function(file) {
    var _this = this;
    if (!this.ondata)
      err(5);
    if (this.d & 2)
      this.ondata(err(4 + (this.d & 1) * 8, 0, 1), null, false);
    else {
      var f = strToU8(file.filename), fl_1 = f.length;
      var com = file.comment, o = com && strToU8(com);
      var u = fl_1 != file.filename.length || o && com.length != o.length;
      var hl_1 = fl_1 + exfl(file.extra) + 30;
      if (fl_1 > 65535)
        this.ondata(err(11, 0, 1), null, false);
      var header = new u8(hl_1);
      wzh(header, 0, file, f, u, -1);
      var chks_1 = [header];
      var pAll_1 = function() {
        for (var _i = 0, chks_2 = chks_1; _i < chks_2.length; _i++) {
          var chk = chks_2[_i];
          _this.ondata(null, chk, false);
        }
        chks_1 = [];
      };
      var tr_1 = this.d;
      this.d = 0;
      var ind_1 = this.u.length;
      var uf_1 = mrg(file, {
        f,
        u,
        o,
        t: function() {
          if (file.terminate)
            file.terminate();
        },
        r: function() {
          pAll_1();
          if (tr_1) {
            var nxt = _this.u[ind_1 + 1];
            if (nxt)
              nxt.r();
            else
              _this.d = 1;
          }
          tr_1 = 1;
        }
      });
      var cl_1 = 0;
      file.ondata = function(err2, dat, final) {
        if (err2) {
          _this.ondata(err2, dat, final);
          _this.terminate();
        } else {
          cl_1 += dat.length;
          chks_1.push(dat);
          if (final) {
            var dd = new u8(16);
            wbytes(dd, 0, 134695760);
            wbytes(dd, 4, file.crc);
            wbytes(dd, 8, cl_1);
            wbytes(dd, 12, file.size);
            chks_1.push(dd);
            uf_1.c = cl_1, uf_1.b = hl_1 + cl_1 + 16, uf_1.crc = file.crc, uf_1.size = file.size;
            if (tr_1)
              uf_1.r();
            tr_1 = 1;
          } else if (tr_1)
            pAll_1();
        }
      };
      this.u.push(uf_1);
    }
  };
  Zip2.prototype.end = function() {
    var _this = this;
    if (this.d & 2) {
      this.ondata(err(4 + (this.d & 1) * 8, 0, 1), null, true);
      return;
    }
    if (this.d)
      this.e();
    else
      this.u.push({
        r: function() {
          if (!(_this.d & 1))
            return;
          _this.u.splice(-1, 1);
          _this.e();
        },
        t: function() {
        }
      });
    this.d = 3;
  };
  Zip2.prototype.e = function() {
    var bt = 0, l = 0, tl = 0;
    for (var _i = 0, _a2 = this.u; _i < _a2.length; _i++) {
      var f = _a2[_i];
      tl += 46 + f.f.length + exfl(f.extra) + (f.o ? f.o.length : 0);
    }
    var out = new u8(tl + 22);
    for (var _b2 = 0, _c = this.u; _b2 < _c.length; _b2++) {
      var f = _c[_b2];
      wzh(out, bt, f, f.f, f.u, -f.c - 2, l, f.o);
      bt += 46 + f.f.length + exfl(f.extra) + (f.o ? f.o.length : 0), l += f.b;
    }
    wzf(out, bt, this.u.length, tl, l);
    this.ondata(null, out, true);
    this.d = 2;
  };
  Zip2.prototype.terminate = function() {
    for (var _i = 0, _a2 = this.u; _i < _a2.length; _i++) {
      var f = _a2[_i];
      f.t();
    }
    this.d = 2;
  };
  return Zip2;
})();

// public/finance-model.mjs
var financeStatus = {
  pending: "\uC2B9\uC778 \uB300\uAE30",
  on_hold: "\uBCF4\uB958",
  approved: "\uC2B9\uC778 \uC644\uB8CC",
  rejected: "\uBC18\uB824",
  purchased: "\uAD6C\uB9E4 \uC644\uB8CC",
  awaiting: "\uC99D\uBE59 \uC81C\uCD9C \uB300\uAE30",
  review: "\uC99D\uBE59 \uAC80\uC218 \uC911",
  revise: "\uC99D\uBE59 \uBCF4\uC644 \uC694\uCCAD",
  settled: "\uC815\uC0B0 \uC644\uB8CC",
  cancelled: "\uC2E0\uCCAD \uCDE8\uC18C",
  refunded: "\uD658\uBD88 \uCC98\uB9AC"
};
var financeCategories = { asset: "\uC5D0\uC14B", ai: "AI \uC11C\uBE44\uC2A4", software: "\uC18C\uD504\uD2B8\uC6E8\uC5B4", course: "\uAC15\uC758", other: "\uAE30\uD0C0" };
function purchaseAmounts(purchase) {
  if (purchase.retired_kind === "deleted") return { spent: 0, reserved: 0, pending: 0, settled: 0, unsettled: 0 };
  const waiting = ["pending", "on_hold"].includes(purchase.status);
  const live = !waiting && (!["cancelled", "rejected"].includes(purchase.status) || purchase.actual != null);
  const spent = live ? (purchase.actual ?? 0) - purchase.refund : 0;
  const reserved = purchase.status === "approved" && purchase.actual == null ? purchase.estimate : 0;
  const pending = waiting ? purchase.estimate : 0;
  const settled = purchase.settled_at ? spent : 0;
  return { spent, reserved, pending, settled, unsettled: spent - settled };
}
function summarizeFinance(purchases, total) {
  const totals = { spent: 0, reserved: 0, pending: 0, settled: 0, unsettled: 0 };
  for (const purchase of purchases) {
    const amounts = purchaseAmounts(purchase);
    for (const key of Object.keys(totals)) totals[key] += amounts[key];
  }
  return { ...totals, available: total - totals.spent - totals.reserved, rate: total > 0 ? totals.spent / total * 100 : 0 };
}
var budgetCategories = {
  game_assets: "\uAC8C\uC784 \uC5D0\uC14B",
  production_tools: "AI \uBC0F \uC81C\uC791 \uB3C4\uAD6C",
  learning: "\uAE30\uC220 \uD559\uC2B5 \uC790\uB8CC",
  testing_operations: "\uD14C\uC2A4\uD2B8 \uBC0F \uC6B4\uC601",
  reserve: "\uC608\uBE44\uBE44"
};
function summarizeFunding(purchases, pool) {
  const totals = summarizeFinance(purchases, pool.total);
  const paid = pool.rounds.reduce((sum, round) => sum + (round.status === "paid" ? round.amount : 0), 0);
  return {
    ...totals,
    planned: pool.total,
    paid,
    unpaid: pool.total - paid,
    available: paid - totals.spent - totals.reserved,
    projectRemaining: totals.available
  };
}

// public/finance.js
var tabs = {
  overview: "Overview",
  requests: "Expense Requests",
  receipts: "Receipts",
  assets: "Assets",
  subscriptions: "Subscriptions",
  settlement: "Settlement"
};
var teamFund = "\uD300 \uACF5\uC6A9 \uC608\uC0B0";
var roundStatus = { scheduled: "\uC9C0\uAE09 \uC608\uC815", paid: "\uC9C0\uAE09 \uC644\uB8CC" };
var subscriptionState = { active: "\uC774\uC6A9 \uC911", paused: "\uC77C\uC2DC \uC911\uC9C0", ended: "\uC774\uC6A9 \uC885\uB8CC" };
var reviewable = /* @__PURE__ */ new Set(["pending", "on_hold"]);
var plannedStatus = (status) => reviewable.has(status) || status === "approved";
var expenseCategories = { ...financeCategories, reserve: "\uC608\uBE44\uBE44" };
var statusTone2 = {
  pending: "draft",
  on_hold: "wait",
  approved: "active",
  purchased: "active",
  awaiting: "wait",
  review: "active",
  revise: "late",
  settled: "good",
  rejected: "late",
  refunded: "wait"
};
var purchaseActions = {
  pending: [["approve", "\uC2B9\uC778"], ["hold", "\uBCF4\uB958"], ["reject", "\uBC18\uB824"], ["cancel", "\uC2E0\uCCAD \uCDE8\uC18C"]],
  on_hold: [["approve", "\uC2B9\uC778"], ["reject", "\uBC18\uB824"], ["cancel", "\uC2E0\uCCAD \uCDE8\uC18C"]],
  approved: [["purchase", "\uAD6C\uB9E4 \uC644\uB8CC \uB4F1\uB85D"], ["cancel", "\uC2E0\uCCAD \uCDE8\uC18C"]],
  purchased: [["await", "\uC99D\uBE59 \uB300\uAE30\uB85C \uC774\uB3D9"], ["submit", "\uC99D\uBE59 \uC81C\uCD9C"], ["refund", "\uD658\uBD88 \uB4F1\uB85D"]],
  awaiting: [["submit", "\uC99D\uBE59 \uC81C\uCD9C"], ["refund", "\uD658\uBD88 \uB4F1\uB85D"]],
  review: [["revise", "\uBCF4\uC644 \uC694\uCCAD"], ["settle", "\uC815\uC0B0 \uC644\uB8CC"], ["refund", "\uD658\uBD88 \uB4F1\uB85D"]],
  revise: [["submit", "\uBCF4\uC644 \uC790\uB8CC \uC7AC\uC81C\uCD9C"], ["refund", "\uD658\uBD88 \uB4F1\uB85D"]],
  settled: [["refund", "\uD658\uBD88 \uB4F1\uB85D"]],
  refunded: [["refund", "\uCD94\uAC00 \uD658\uBD88 \uB4F1\uB85D"]]
};
var managedActions = /* @__PURE__ */ new Set(["approve", "hold", "reject", "revise", "settle", "refund"]);
var number = new Intl.NumberFormat("ko-KR");
var money = (value) => value == null ? "\u2014" : number.format(value) + "\uC6D0";
var choices = (dictionary) => Object.entries(dictionary).map(([id, name]) => ({ id, name }));
var canUpload = (purchase, manager) => !purchase.retired_kind && (["purchased", "awaiting", "revise"].includes(purchase.status) || manager && ["review", "settled"].includes(purchase.status));
var recordActions = {
  delete: "\uB17C\uB9AC \uC0AD\uC81C",
  archive: "\uBCF4\uAD00",
  restore: "\uBCF5\uC6D0",
  purge: "\uC601\uAD6C \uC0AD\uC81C",
  undo_approval: "\uC2B9\uC778 \uCDE8\uC18C",
  undo_settlement: "\uC815\uC0B0 \uCDE8\uC18C",
  correct_payment: "\uACB0\uC81C \uC815\uC815"
};
var auditLabels = { ...recordActions, receipt_remove: "\uC99D\uBE59 \uC0AD\uC81C", receipt_reopen: "\uC99D\uBE59 \uC7AC\uAC80\uC218" };
var receiptFormats = "PNG, JPG, JPEG, PDF \xB7 \uD30C\uC77C\uB2F9 10 MiB \xB7 \uAD6C\uB9E4 \uAC74\uB2F9 \uCD5C\uB300 30\uAC1C";
var filenamePart = (value) => String(value || "").replace(/[<>:"/\\|?*\x00-\x1f]/gu, "_").trim().slice(0, 70) || "\uBBF8\uAE30\uB85D";
var shortDate = (value) => value ? seoulDate(value) : "";
function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 3e4);
}
async function fileData(receipt) {
  const { data, error } = await receiptStorage.download(receipt.storage_path);
  if (error) throw new Error("\uC99D\uBE59 \uB2E4\uC6B4\uB85C\uB4DC\uC5D0 \uC2E4\uD328\uD588\uC5B4\uC694. \uAD8C\uD55C\uACFC \uC5F0\uACB0\uC744 \uD655\uC778\uD574 \uC8FC\uC138\uC694.");
  return data;
}
async function makeZip(entries, name) {
  const chunks = [];
  const zip = new Zip((error, data) => {
    if (error) throw error;
    chunks.push(data);
  });
  for (const [path, body] of entries) {
    const entry = new ZipPassThrough(path);
    zip.add(entry);
    const content = typeof body === "function" ? await body() : body;
    if (content instanceof Blob) {
      for await (const bytes of content.stream()) entry.push(bytes);
      entry.push(new Uint8Array(), true);
    } else {
      entry.push(strToU8(content), true);
    }
  }
  zip.end();
  download(new Blob(chunks, { type: "application/zip" }), name);
}
function initFinance(ui) {
  const { rpc: rpc2, esc: esc2, button: button2, badge: badge2, panel: panel2, empty: empty2, field: field2, input: input2, select: select2, area: area2, check: check2, modal: modal2, getWorkspace, today: today2, render: render2 } = ui;
  let data = null, activeTab = "overview", criteria = {}, error = "", request = 0;
  const selectedExpenses = /* @__PURE__ */ new Map();
  const financeButton = (label, action, id = "", style = "small") => button2(label, `data-finance="${action}" data-fid="${esc2(id)}"`, style);
  const name = (id) => getWorkspace()?.people.find((person) => person.id === id)?.name || "\uBBF8\uC9C0\uC815";
  const part = (id) => getWorkspace()?.parts.find((entry) => entry.id === id)?.name || "\uBBF8\uC9C0\uC815";
  const productLink = (url) => url && /^https?:\/\//i.test(url) ? `<a href="${esc2(url)}" target="_blank" rel="noopener noreferrer">\uAD6C\uB9E4 \uB9C1\uD06C</a>` : "\u2014";
  const member = () => getWorkspace()?.viewer.id;
  const participants = () => getWorkspace().people.filter((person) => person.active);
  const simpleInput = (key, value, attrs) => input2(key, value, attrs);
  const wonInput = (key, value = "", min = 1) => simpleInput(key, value, `type="number" min="${min}" max="1000000000" step="1" required`);
  const dateInput = (key, value = "", required = false) => simpleInput(key, value, `type="date" ${required ? "required" : ""}`);
  const status = (p) => badge2(financeStatus[p.status], statusTone2[p.status]) + (p.retired_kind === "archived" ? badge2("\uBCF4\uAD00") : "");
  const own = (p) => data.manager || [p.applicant, p.purchaser].includes(member());
  const managesRequest = (p) => data.manager || p.applicant === member();
  const budgetName = (p) => budgetCategories[p.budget_category];
  const purchaseFor = (id) => data.retired?.find((p) => p.id === id) || data.purchases.find((p) => p.id === id);
  const receiptsFor = (id) => data.receipts.filter((r) => r.purchase_id === id);
  const rowTable = (head2, rows) => rows.length ? `<div class="table-wrap"><table class="finance-items"><thead><tr>${head2.map((cell) => `<th scope="col">${esc2(cell)}</th>`).join("")}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : empty2("\uD45C\uC2DC\uD560 \uB0B4\uC5ED\uC774 \uC5C6\uC5B4\uC694.");
  const moneyText = (value) => `<span class="money">${esc2(money(value))}</span>`;
  const purchaseName = (p) => `<strong>${esc2(p.title)}</strong><span class="meta">${esc2([p.vendor, financeCategories[p.category]].filter(Boolean).join(" \xB7 "))}</span>`;
  const detailsButton = (p) => financeButton("\uC0C1\uC138", "detail", p.id, "small ghost");
  const commonRows = (items) => items.map((p) => [
    purchaseName(p),
    esc2(name(p.purchaser)),
    moneyText(p.estimate),
    moneyText(p.actual != null ? purchaseAmounts(p).spent : null),
    status(p),
    detailsButton(p)
  ]);
  const requestTable = (items) => rowTable(["\uAD6C\uB9E4 \uD56D\uBAA9", "\uAD6C\uB9E4 \uB2F4\uB2F9", "\uC608\uC0C1 \uACB0\uC81C", "\uC2E4\uC81C \uC9C0\uCD9C", "\uC0C1\uD0DC", "\uAE30\uB85D"], commonRows(items));
  function stats() {
    const t = summarizeFunding(data.purchases, data.pool);
    const cards = [
      ["planned", "\uCD1D \uC9C0\uC6D0 \uC608\uC815\uC561", t.planned],
      ["paid", "\uB204\uC801 \uC9C0\uAE09\uC561", t.paid],
      ["unpaid", "\uBBF8\uC9C0\uAE09 \uC608\uC815\uC561", t.unpaid],
      ["available", "\uD604\uC7AC \uAC00\uC6A9 \uC608\uC0B0", t.available],
      ["spent", "\uC2E4\uC81C \uC9C0\uCD9C\uC561", t.spent],
      ["reserved", "\uC2B9\uC778\uB41C \uAD6C\uB9E4 \uC608\uC815\uC561", t.reserved],
      ["pending", "\uC2B9\uC778 \uB300\uAE30 \uC2E0\uCCAD\uC561", t.pending],
      ["projectRemaining", "\uC804\uCCB4 \uD504\uB85C\uC81D\uD2B8 \uC794\uC5EC \uC608\uC0B0", t.projectRemaining]
    ];
    return `<div class="stats finance-stats">${cards.map(([key, label, value]) => `<div class="stat" data-balance="${key}">
      <span class="stat-label">${label}</span><strong>${moneyText(value)}</strong></div>`).join("")}</div>`;
  }
  function overview() {
    const { allocations, rounds, total } = data.pool;
    const rows = Object.entries(budgetCategories).map(([id, label]) => {
      const allocation = allocations[id];
      const used = summarizeFinance(data.purchases.filter((p) => p.budget_category === id), allocation);
      return [esc2(label), moneyText(allocation), moneyText(used.spent), moneyText(used.reserved), moneyText(used.available)];
    });
    const unallocated = total - Object.values(allocations).reduce((sum, amount) => sum + amount, 0);
    const unscheduled = total - rounds.reduce((sum, round) => sum + round.amount, 0);
    let cumulativePaid = 0;
    const received = [...rounds].filter((round) => round.status === "paid").sort((a, b) => a.received_on.localeCompare(b.received_on) || a.round_no - b.round_no);
    const paidTo = new Map(received.map((round) => [round.id, cumulativePaid += round.amount]));
    const roundRows = rounds.map((round) => [
      esc2(round.round_no + "\uCC28"),
      esc2(round.scheduled_on || "\uBBF8\uC815"),
      esc2(round.received_on || "\u2014"),
      moneyText(round.amount),
      moneyText(paidTo.get(round.id)),
      badge2(roundStatus[round.status], round.status === "paid" ? "good" : "wait"),
      ...data.manager ? [financeButton("\uC218\uC815", "round-edit", round.id)] : []
    ]);
    const through = shift(today2(), data.settings.reminder_days);
    const reminders = data.subscriptions.filter((s) => s.state === "active").flatMap((s) => [["\uB2E4\uC74C \uACB0\uC81C", s.next_date], ["\uC885\uB8CC", s.end_date]].filter(([, date]) => date && date <= through).map(([label, date]) => [esc2(s.title), esc2(label), esc2(date), date < today2() ? "\uD655\uC778 \uD544\uC694" : "\uC608\uC815"]));
    return panel2(
      "\uC9C0\uC6D0\uAE08 \uC9C0\uAE09 \uD68C\uCC28",
      rowTable(["\uD68C\uCC28", "\uC608\uC815\uC77C", "\uC2E4\uC81C \uC9C0\uAE09\uC77C", "\uC9C0\uAE09\uC561", "\uB204\uC801 \uC9C0\uAE09\uC561", "\uC0C1\uD0DC", ...data.manager ? ["\uAD00\uB9AC"] : []], roundRows) + `<p class="meta">\uB9C8\uC9C0\uB9C9 \uC9C0\uAE09 \uD68C\uCC28\uAE4C\uC9C0 \uD569\uC0B0\uD55C \uD604\uC7AC \uAC00\uC6A9\uC561 ${moneyText(summarizeFunding(data.purchases, data.pool).available)} \xB7 \uBBF8\uC0AC\uC6A9\uC561\uC740 \uB2E4\uC74C \uD68C\uCC28\uB85C \uC774\uC6D4\uB429\uB2C8\uB2E4.${unscheduled ? ` \xB7 \uD68C\uCC28 \uBBF8\uD3B8\uC131 ${moneyText(unscheduled)}` : ""}</p>`,
      data.manager ? financeButton("\uFF0B \uC9C0\uAE09 \uD68C\uCC28 \uCD94\uAC00", "round-new") : ""
    ) + panel2(
      "\uD504\uB85C\uC81D\uD2B8 \uCE74\uD14C\uACE0\uB9AC\uBCC4 \uC608\uC0B0",
      rowTable(["\uC608\uC0B0 \uCE74\uD14C\uACE0\uB9AC", "\uBC30\uC815\uC561", "\uC2E4\uC81C \uC9C0\uCD9C", "\uC2B9\uC778\uB41C \uAD6C\uB9E4 \uC608\uC815", "\uBC30\uC815 \uC794\uC5EC"], rows) + `<p class="meta">\uBBF8\uBC30\uC815 ${moneyText(unallocated)} \xB7 \uBC30\uC815 \uC794\uC5EC\uB294 \uD504\uB85C\uC81D\uD2B8 \uC804\uCCB4 \uBC30\uC815\uC561\uC5D0\uC11C \uC2E4\uC81C \uC9C0\uCD9C\uACFC \uBBF8\uC9D1\uD589 \uC2B9\uC778\uC561\uC744 \uCC28\uAC10\uD55C \uAE08\uC561\uC785\uB2C8\uB2E4.</p>
        ${data.settings.policy ? `<div class="item"><strong>\uD300 \uC815\uC0B0 \uAE30\uC900</strong><p>${esc2(data.settings.policy)}</p></div>` : ""}`,
      data.manager ? financeButton("\uC608\uC0B0 \uBC30\uC815\xB7\uC815\uC0B0 \uC124\uC815", "budget") + (data.admin ? financeButton("\uD68C\uACC4 \uAD8C\uD55C", "role") : "") : ""
    ) + panel2("\uB2E4\uAC00\uC624\uB294 \uAD6C\uB3C5 \uC77C\uC815", rowTable(["\uC11C\uBE44\uC2A4", "\uC77C\uC815", "\uB0A0\uC9DC", "\uD655\uC778"], reminders)) + panel2("\uCC98\uB9AC \uB300\uAE30", requestTable(data.purchases.filter((p) => !p.retired_kind && ["pending", "on_hold", "awaiting", "review", "revise", "purchased"].includes(p.status)).slice(0, 8))) + panel2("\uCD5C\uADFC \uAD6C\uB9E4 \uAE30\uB85D", requestTable(data.purchases.filter((p) => !p.retired_kind).slice(0, 8)));
  }
  function filterForm(items) {
    const filterSelect = (key, label, catalog) => field2(label, select2(key, catalog, criteria[key], "\uC804\uCCB4"));
    return `<form id="financeFilter" class="toolbar">${field2("\uAC80\uC0C9", simpleInput("q", criteria.q, 'type="search" placeholder="\uC774\uB984\xB7\uAD6C\uB9E4\uCC98"'))}
      ${items.includes("member") ? filterSelect("member", "\uD300\uC6D0", getWorkspace().people) : ""}
      ${items.includes("applicant") ? filterSelect("applicant", "\uC2E0\uCCAD\uC790", getWorkspace().people) : ""}
      ${items.includes("purchaser") ? filterSelect("purchaser", "\uAD6C\uB9E4\uC790", getWorkspace().people) : ""}
      ${items.includes("category") ? filterSelect("category", "\uAD6C\uB9E4 \uBD84\uB958", choices(financeCategories)) : ""}
      ${items.includes("budget") ? filterSelect("budget_category", "\uC608\uC0B0 \uCE74\uD14C\uACE0\uB9AC", choices(budgetCategories)) : ""}
      ${items.includes("month") ? field2("\uC6D4 (\uAD6C\uB9E4\uC77C\xB7\uC2E0\uCCAD\uC77C)", simpleInput("month", criteria.month, 'type="month"')) : ""}
      ${items.includes("expenseStatus") ? field2("\uC2B9\uC778 \uC0C1\uD0DC", select2("status", [
      { id: "planning", name: "\uAD6C\uB9E4 \uC608\uC815 \uC804\uCCB4" },
      { id: "all", name: "\uC804\uCCB4 \uC0C1\uD0DC" },
      ...choices(financeStatus)
    ], criteria.status || "planning")) : ""}
      ${items.includes("status") ? filterSelect("status", "\uC0C1\uD0DC", choices(financeStatus)) : ""}
      ${items.includes("settlement") ? filterSelect("settlement", "\uC815\uC0B0 \uC0C1\uD0DC", [{ id: "unsettled", name: "\uBBF8\uC815\uC0B0" }, { id: "settled", name: "\uC815\uC0B0 \uC644\uB8CC" }]) : ""}
      ${items.includes("period") ? field2("\uC2DC\uC791\uC77C", dateInput("from", criteria.from)) + field2("\uC885\uB8CC\uC77C", dateInput("to", criteria.to)) : ""}
      <button class="small">\uAC80\uC0C9</button>${financeButton("\uCD08\uAE30\uD654", "clear", "", "small ghost")}</form>`;
  }
  function filtered() {
    const query = (criteria.q || "").toLocaleLowerCase();
    return data.purchases.filter((p) => {
      const date = p.purchased_on || shortDate(p.created_at);
      const amounts = purchaseAmounts(p);
      return (activeTab === "settlement" || !p.retired_kind) && (!query || [p.title, p.vendor, p.purpose, p.license].some((value) => value?.toLocaleLowerCase().includes(query))) && (!criteria.member || [p.applicant, p.purchaser, p.assignee].includes(criteria.member)) && (!criteria.category || p.category === criteria.category) && (!criteria.status || criteria.status === "all" || (criteria.status === "planning" ? plannedStatus(p.status) : p.status === criteria.status)) && (!criteria.applicant || p.applicant === criteria.applicant) && (!criteria.purchaser || p.purchaser === criteria.purchaser) && (!criteria.budget_category || p.budget_category === criteria.budget_category) && (!criteria.month || date.slice(0, 7) === criteria.month) && (!criteria.from || date >= criteria.from) && (!criteria.to || date <= criteria.to) && (!criteria.settlement || (criteria.settlement === "settled" ? Boolean(p.settled_at) : amounts.unsettled > 0 && !p.settled_at));
    });
  }
  function updateBulkButton() {
    const control = document.getElementById("bulkExpenseApproval");
    if (!control) return;
    control.disabled = !selectedExpenses.size;
    control.textContent = selectedExpenses.size ? "\uC120\uD0DD " + selectedExpenses.size + "\uAC74 \uC2B9\uC778" : "\uC120\uD0DD \uC2B9\uC778";
  }
  document.addEventListener("change", (event) => {
    const picker = event.target.closest("input[data-expense-select]");
    if (!picker || !data?.manager) return;
    const id = picker.dataset.expenseSelect;
    if (picker.checked) selectedExpenses.set(id, Number(picker.dataset.version));
    else selectedExpenses.delete(id);
    updateBulkButton();
  });
  function requests() {
    const items = filtered().filter((p) => criteria.status || plannedStatus(p.status));
    const counted = items.filter((p) => !["rejected", "cancelled"].includes(p.status));
    const total = counted.reduce((sum, p) => sum + p.estimate, 0);
    const approved = counted.reduce((sum, p) => sum + (p.approved_at ? p.estimate : 0), 0);
    const rows = items.map((p) => [
      ...data.manager ? [reviewable.has(p.status) ? `<input type="checkbox" data-expense-select="${esc2(p.id)}" data-version="${p.version}"
        aria-label="${esc2(p.title)} \uC2B9\uC778 \uC120\uD0DD" ${selectedExpenses.has(p.id) ? "checked" : ""}>` : "\u2014"] : [],
      `<strong>${esc2(p.title)}</strong><span class="meta">${esc2(shortDate(p.created_at))}</span>`,
      `${esc2(name(p.applicant))}<span class="meta">${esc2(part(p.part_id))}</span>`,
      esc2(p.budget_category === "reserve" ? "\uC608\uBE44\uBE44" : financeCategories[p.category]),
      moneyText(p.estimate),
      productLink(p.url),
      `<span class="expense-purpose">${esc2(p.purpose)}</span>`,
      status(p),
      detailsButton(p) + (managesRequest(p) && reviewable.has(p.status) ? financeButton("\uC218\uC815", "edit-request", p.id) : "")
    ]);
    const count = selectedExpenses.size;
    const approval = data.manager ? button2(
      count ? "\uC120\uD0DD " + count + "\uAC74 \uC2B9\uC778" : "\uC120\uD0DD \uC2B9\uC778",
      `id="bulkExpenseApproval" data-finance="bulk" ${count ? "" : "disabled"}`,
      "small primary"
    ) : "";
    const table = rowTable([...data.manager ? ["\uC120\uD0DD"] : [], "\uC5D0\uC14B / \uC11C\uBE44\uC2A4", "\uC2E0\uCCAD\uC790\xB7\uD30C\uD2B8", "\uCE74\uD14C\uACE0\uB9AC", "\uC608\uC0C1 \uBE44\uC6A9", "\uAD6C\uB9E4 \uB9C1\uD06C", "\uC0AC\uC6A9 \uBAA9\uC801", "\uC2B9\uC778 \uC0C1\uD0DC", "\uAD00\uB9AC"], rows);
    return filterForm(["applicant", "category", "budget", "expenseStatus", "month"]) + panel2(
      "\uD300 \uAD6C\uB9E4 \uC608\uC815 \uBAA9\uB85D",
      `<div class="expense-sums"><div><span>\uC2E0\uCCAD \uAE08\uC561 \uD569\uACC4</span><strong>${moneyText(total)}</strong></div>
        <div><span>\uC2B9\uC778 \uAE08\uC561 \uD569\uACC4</span><strong>${moneyText(approved)}</strong></div></div>
        <div class="expense-table${data.manager ? " with-selection" : ""}">${table}</div>`,
      approval + financeButton("\uAD6C\uB9E4 \uC644\uB8CC \uAC74 \uC0AC\uD6C4 \uB4F1\uB85D", "retrospective")
    );
  }
  function receipts() {
    const items = filtered().filter((p) => p.approved_at && p.actual != null && (own(p) || receiptsFor(p.id).length));
    return filterForm(["status"]) + panel2("\uAD6C\uB9E4 \uAC74\uBCC4 \uC601\uC218\uC99D \uBC0F \uC99D\uBE59", rowTable(
      ["\uAD6C\uB9E4 \uD56D\uBAA9", "\uC2E4\uC81C \uC9C0\uCD9C", "\uC0C1\uD0DC", "\uC5F4\uB78C \uAC00\uB2A5\uD55C \uC99D\uBE59", "\uC791\uC5C5"],
      items.map((p) => [
        purchaseName(p),
        moneyText(p.actual - p.refund),
        status(p),
        esc2(receiptsFor(p.id).length + "\uAC1C"),
        detailsButton(p) + (own(p) && canUpload(p, data.manager) ? financeButton("\uC99D\uBE59 \uCD94\uAC00", "upload", p.id) : "")
      ])
    ));
  }
  function assets() {
    const items = filtered().filter((p) => p.category === "asset" && p.actual != null && p.approved_at);
    return filterForm([]) + panel2("\uC5D0\uC14B \uAD6C\uB9E4 \uB300\uC7A5", rowTable(
      ["\uC5D0\uC14B", "\uAD6C\uB9E4\uC77C\xB7\uAE08\uC561", "\uAD6C\uB9E4\xB7\uC0AC\uC6A9 \uB2F4\uB2F9", "\uD65C\uC6A9 \uD30C\uD2B8", "\uB77C\uC774\uC120\uC2A4", "\uD504\uB85C\uC81D\uD2B8 \uC801\uC6A9", "\uC5F0\uACB0"],
      items.map((p) => [
        purchaseName(p),
        esc2(p.purchased_on) + "<br>" + moneyText(p.actual - p.refund),
        esc2(name(p.purchaser)) + " \xB7 " + esc2(name(p.assignee)),
        esc2(part(p.part_id)),
        esc2(p.license || "\uBBF8\uAE30\uB85D"),
        p.applied ? "\uC801\uC6A9 \uC644\uB8CC" : "\uBBF8\uC801\uC6A9",
        detailsButton(p) + (data.manager ? financeButton("\uB300\uC7A5 \uC218\uC815", "asset", p.id) : "")
      ])
    ));
  }
  function subscriptions() {
    const subList = data.subscriptions.map((s) => {
      const cycles = data.purchases.filter((p) => p.subscription_id === s.id).sort((a, b) => b.subscription_cycle.localeCompare(a.subscription_cycle));
      const seed = purchaseFor(s.id);
      return panel2(
        s.title,
        `<p class="meta">${esc2(s.plan)} \xB7 ${esc2(subscriptionState[s.state])} \xB7 ${moneyText(s.amount)}</p>
        <p>${esc2(s.purpose)}</p><p class="meta">\uC774\uC6A9 ${esc2(name(s.assignee))} \xB7 \uACB0\uC81C ${esc2(name(s.purchaser))}
        \xB7 ${esc2(s.start_date)} ~ ${esc2(s.end_date || "\uBBF8\uC815")} \xB7 \uB2E4\uC74C \uACB0\uC81C ${esc2(s.next_date || "\uBBF8\uC815")} \xB7 \uC790\uB3D9 \uAC31\uC2E0 ${s.auto_renew ? "\uC0AC\uC6A9" : "\uBBF8\uC0AC\uC6A9"}</p>
        ${s.notes ? `<div class="item"><p>${esc2(s.notes)}</p></div>` : ""}
        ${rowTable(["\uACB0\uC81C \uD68C\uCC28", "\uAD6C\uB9E4 \uD56D\uBAA9", "\uC2E4\uC81C \uC9C0\uCD9C", "\uC0C1\uD0DC", "\uC99D\uBE59"], cycles.map((p) => [
          esc2(p.subscription_cycle),
          purchaseName(p),
          moneyText(purchaseAmounts(p).spent),
          status(p),
          detailsButton(p)
        ]))}`,
        (data.manager ? financeButton("\uAD6C\uB3C5 \uC218\uC815", "subscription", s.id) : "") + (s.state === "active" && (data.manager || [s.purchaser, s.assignee].includes(member())) && seed ? financeButton("\uACB0\uC81C \uD68C\uCC28 \uC2E0\uCCAD", "cycle", s.id) : "")
      );
    });
    const single = data.purchases.filter((p) => p.category === "ai" && !p.subscription_id);
    return subList.join("") + panel2("\uC77C\uD68C\uC131 AI \uAD6C\uB9E4", rowTable(
      ["\uAD6C\uB9E4 \uD56D\uBAA9", "\uC2E4\uC81C \uC9C0\uCD9C", "\uC0C1\uD0DC", "\uC791\uC5C5"],
      single.map((p) => [purchaseName(p), moneyText(purchaseAmounts(p).spent), status(p), detailsButton(p) + (data.manager && p.approved_at && !["cancelled", "rejected", "refunded"].includes(p.status) ? financeButton("\uAD6C\uB3C5\uC73C\uB85C \uAD00\uB9AC", "subscription-new", p.id) : "")])
    ));
  }
  function settlement() {
    const items = filtered();
    const sum = summarizeFinance(items, data.pool.total);
    const buyers = Array.from(new Set(items.map((p) => p.purchaser)));
    const rows = buyers.map((id) => {
      const total = summarizeFinance(items.filter((p) => p.purchaser === id), data.pool.total);
      return [esc2(name(id)), moneyText(total.spent), moneyText(total.settled), moneyText(total.unsettled)];
    });
    const controls = data.manager ? `<div class="row">${financeButton("CSV \uB2E4\uC6B4\uB85C\uB4DC", "csv")}${financeButton("\uC99D\uBE59 ZIP \uB2E4\uC6B4\uB85C\uB4DC", "zip")}${financeButton("\uC815\uC0B0 \uC694\uC57D \uC778\uC1C4\xB7PDF", "print")}</div>` : "";
    return filterForm(["purchaser", "category", "budget", "settlement", "month", "period"]) + panel2("\uAD6C\uB9E4\uC790\uBCC4 \uC9C0\uCD9C\xB7\uC815\uC0B0", rowTable(["\uAD6C\uB9E4\uC790", "\uC2E4\uC81C \uC9C0\uCD9C", "\uC815\uC0B0 \uC644\uB8CC", "\uBBF8\uC815\uC0B0"], rows)) + panel2("\uC815\uC0B0 \uB0B4\uC5ED", `<p class="meta">${items.length}\uAC74 \xB7 \uC2E4\uC81C \uC9C0\uCD9C ${moneyText(sum.spent)} \xB7 \uC815\uC0B0 \uC644\uB8CC ${moneyText(sum.settled)} \xB7 \uBBF8\uC815\uC0B0 ${moneyText(sum.unsettled)}</p>` + rowTable(["\uAD6C\uB9E4 \uD56D\uBAA9", "\uAD6C\uB9E4\uC77C", "\uAD6C\uB9E4\uC790", "\uC608\uC0B0 \uCE74\uD14C\uACE0\uB9AC", "\uC2E4\uC81C \uC9C0\uCD9C", "\uC815\uC0B0 \uC0C1\uD0DC", "\uC99D\uBE59"], items.map((p) => [
      purchaseName(p),
      esc2(p.purchased_on || "\u2014"),
      esc2(name(p.purchaser)),
      esc2(budgetName(p)),
      moneyText(p.actual != null ? purchaseAmounts(p).spent : null),
      status(p),
      detailsButton(p)
    ])), controls);
  }
  function view() {
    if (!data) return panel2("\uC608\uC0B0\xB7\uD68C\uACC4 \uAD00\uB9AC", empty2(error || "\uD68C\uACC4 \uAE30\uB85D\uC744 \uBD88\uB7EC\uC624\uB294 \uC911\uC774\uC5D0\uC694."), error ? financeButton("\uB2E4\uC2DC \uC2DC\uB3C4", "refresh") : "");
    const views = { overview, requests, receipts, assets, subscriptions, settlement, retired };
    return `<section class="hero"><div class="section-code">FINANCE / BUDGET CONTROL</div><h1>\uC608\uC0B0\xB7\uD68C\uACC4 \uAD00\uB9AC</h1><p>${teamFund} \xB7 \uAD6C\uB9E4 \uC2E0\uCCAD\uBD80\uD130 \uC99D\uBE59 \uC81C\uCD9C\uACFC \uC815\uC0B0\uAE4C\uC9C0 \uAD00\uB9AC\uD569\uB2C8\uB2E4.</p></section>
      ${stats()}<p class="meta finance-balance-note">\uD604\uC7AC \uAC00\uC6A9 \uC608\uC0B0\uC740 \uB204\uC801 \uC9C0\uAE09\uC561\uC5D0\uC11C, \uC804\uCCB4 \uD504\uB85C\uC81D\uD2B8 \uC794\uC5EC \uC608\uC0B0\uC740 \uCD1D \uC9C0\uC6D0 \uC608\uC815\uC561\uC5D0\uC11C \uC2E4\uC81C \uC9C0\uCD9C\uACFC \uBBF8\uC9D1\uD589 \uC2B9\uC778\uC561\uC744 \uBE80 \uAE08\uC561\uC785\uB2C8\uB2E4. \uC2B9\uC778 \uB300\uAE30 \uC2E0\uCCAD\uC561\uC5D0\uB294 \uBCF4\uB958 \uAC74\uC774 \uD3EC\uD568\uB429\uB2C8\uB2E4.</p><nav class="finance-tabs" aria-label="\uD68C\uACC4 \uBA54\uB274">${Object.entries(data.manager && data.retired ? { ...tabs, retired: "\uC0AD\uC81C\xB7\uBCF4\uAD00" } : tabs).map(([id, label]) => button2(label, `data-finance="tab" data-fid="${id}" aria-pressed="${id === activeTab}"`)).join("")}</nav>${views[activeTab]()}`;
  }
  async function load(force = false) {
    const id = ++request;
    try {
      const next = await rpc2("gs_finance_snapshot");
      if (id !== request) return;
      if (!next?.pool) throw Error("\uD300 \uACF5\uC6A9 \uC608\uC0B0\uC744 \uD45C\uC2DC\uD558\uB824\uBA74 \uC9C0\uC6D0\uAE08 \uD68C\uCC28 \uB9C8\uC774\uADF8\uB808\uC774\uC158\uC744 \uBA3C\uC800 \uC801\uC6A9\uD574 \uC8FC\uC138\uC694.");
      if (force || JSON.stringify(next) !== JSON.stringify(data)) {
        data = next;
        error = "";
        render2();
      }
    } catch (failure) {
      if (id !== request) return;
      if (force || !data) {
        error = failure.message;
        render2();
      }
    }
  }
  function reset() {
    request++;
    data = null;
    criteria = {};
    activeTab = "overview";
    error = "";
    selectedExpenses.clear();
  }
  const submit = (name2, values) => rpc2(name2, { input: values });
  function expenseRequest(p) {
    const viewer = getWorkspace().people.find((person) => person.id === member());
    const parts = getWorkspace().parts;
    const normalize = (value) => value.trim().toLocaleLowerCase();
    const matches = (labels2) => {
      const names = new Set((labels2 || []).map(normalize));
      return parts.filter((entry) => names.has(normalize(entry.name)));
    };
    const development = matches(viewer?.development);
    const suggested = development.length ? development : matches(viewer?.operations);
    const options2 = [...suggested, ...parts.filter((entry) => !suggested.includes(entry))];
    const selectedPart = p ? p.part_id : suggested.length === 1 ? suggested[0].id : "";
    const category = p?.budget_category === "reserve" ? "reserve" : p?.category || "asset";
    const id = p?.id || crypto.randomUUID();
    modal2(
      p ? "\uC9C0\uCD9C \uC2E0\uCCAD \uC218\uC815" : "\uC9C0\uCD9C \uC0AC\uC804 \uACF5\uC720 \uBC0F \uC2B9\uC778 \uC2E0\uCCAD",
      `<p class="meta wide">\uC2E0\uCCAD\uC790 ${esc2(p ? name(p.applicant) : name(member()))} \xB7 \uC2E0\uCCAD\uC77C ${esc2(p ? shortDate(p.created_at) : today2())}</p>` + field2("\uC5D0\uC14B / \uC11C\uBE44\uC2A4\uBA85 *", input2("title", p?.title, 'required maxlength="240"'), true) + field2("\uB2F4\uB2F9 \uD30C\uD2B8", select2("part_id", options2, selectedPart, "\uBBF8\uC9C0\uC815")) + field2("\uCE74\uD14C\uACE0\uB9AC", select2("category", choices(p?.subscription_id ? { ai: financeCategories.ai } : expenseCategories), p?.subscription_id ? "ai" : category)) + field2("\uC608\uC0C1 \uBE44\uC6A9 (\uC6D0) *", wonInput("estimate", p?.estimate)) + field2("\uAD6C\uB9E4 \uB9C1\uD06C", input2("url", p?.url, 'type="url" maxlength="1500" placeholder="https://"')) + field2("\uC0AC\uC6A9 \uBAA9\uC801 *", area2("purpose", p?.purpose, 4e3).replace("<textarea ", "<textarea required "), true) + field2("\uC790\uC720 \uBA54\uBAA8", area2("notes", p?.notes, 4e3), true),
      async (values) => {
        const chosen = values.category;
        const payload = {
          ...values,
          id,
          category: chosen === "reserve" ? category === "reserve" && p ? p.category : "other" : chosen,
          budget_category: chosen === "reserve" ? "reserve" : chosen === category || p?.subscription_id ? p?.budget_category : void 0
        };
        const record = await submit(
          p ? "gs_finance_transition" : "gs_finance_create",
          p ? { ...payload, version: p.version, action: "edit_request" } : payload
        );
        selectedExpenses.delete(id);
        if (!p) {
          activeTab = "requests";
          criteria = {};
          selectedExpenses.clear();
        }
        return record;
      }
    );
  }
  function bulkApproval() {
    const entries = [...selectedExpenses].map(([id, version5]) => ({ id, version: version5, purchase: purchaseFor(id) }));
    if (!entries.length) return;
    if (entries.length > 50) throw Error("\uD55C \uBC88\uC5D0 \uCD5C\uB300 50\uAC74\uC744 \uC120\uD0DD\uD560 \uC218 \uC788\uC5B4\uC694.");
    if (entries.some((entry) => !entry.purchase || !reviewable.has(entry.purchase.status) || entry.purchase.version !== entry.version)) {
      selectedExpenses.clear();
      render2();
      throw Error("\uC120\uD0DD\uD55C \uC2E0\uCCAD\uC774 \uBCC0\uACBD\uB410\uC5B4\uC694. \uCD5C\uC2E0 \uBAA9\uB85D\uC5D0\uC11C \uB2E4\uC2DC \uC120\uD0DD\uD574 \uC8FC\uC138\uC694.");
    }
    const amount = entries.reduce((sum, entry) => sum + (entry.purchase.actual ?? entry.purchase.estimate), 0);
    const available = summarizeFunding(data.purchases, data.pool).available;
    modal2(
      "\uC9C0\uCD9C \uC2E0\uCCAD \uC77C\uAD04 \uC2B9\uC778",
      `<div class="wide"><p>${entries.length}\uAC74 \xB7 ${moneyText(amount)}</p><ul class="expense-review-list">
        ${entries.map(({ purchase: p }) => `<li>${esc2(p.title)} \xB7 ${moneyText(p.actual ?? p.estimate)}</li>`).join("")}</ul></div>` + (amount > available ? `<p class="error wide">\uD604\uC7AC \uAC00\uC6A9 \uC608\uC0B0 ${moneyText(available)}\uC744 \uCD08\uACFC\uD569\uB2C8\uB2E4. \uB204\uC801 \uC9C0\uAE09\uC561\uACFC \uC2B9\uC778 \uB0B4\uC5ED\uC744 \uD655\uC778\uD574 \uC8FC\uC138\uC694.</p>` : "") + field2("\uACF5\uD1B5 \uC758\uACAC (\uC120\uD0DD)", area2("reason", "", 2e3), true),
      async (values) => {
        const saved = await submit("gs_finance_bulk_approve", { reason: values.reason, requests: entries.map(({ id, version: version5 }) => ({ id, version: version5 })) });
        selectedExpenses.clear();
        return saved;
      },
      "\uC77C\uAD04 \uC2B9\uC778"
    );
  }
  function createRequest(subscription) {
    if (!data) return;
    const source = subscription ? purchaseFor(subscription.id) : null;
    const p = source ? { ...source, purchaser: subscription.purchaser, assignee: subscription.assignee, estimate: subscription.amount, purpose: subscription.purpose } : null;
    const token = crypto.randomUUID();
    modal2(
      subscription ? "\uACB0\uC81C \uD68C\uCC28 \uC2E0\uCCAD" : "\uAD6C\uB9E4 \uC644\uB8CC \uAC74 \uC0AC\uD6C4 \uB4F1\uB85D",
      `<p class="meta wide">\uC2E0\uCCAD\uC790 ${esc2(name(member()))} \xB7 \uC694\uCCAD\uC77C ${esc2(today2())} \xB7 ${teamFund} \xB7 * \uD544\uC218</p>` + field2("\uAD6C\uB9E4 \uD56D\uBAA9 *", simpleInput("title", p?.title, 'required maxlength="240"'), true) + field2("\uAD6C\uB9E4 \uBD84\uB958 *", select2("category", choices(financeCategories), p?.category || "asset")) + field2("\uAD6C\uB9E4\uCC98 *", simpleInput("vendor", p?.vendor, 'required maxlength="160"')) + field2("\uC0C1\uD488 \uB9C1\uD06C", simpleInput("url", p?.url, 'type="url" maxlength="1500" placeholder="https://"'), true) + field2("\uC608\uC0C1 \uACB0\uC81C \uAE08\uC561 (\uC6D0) *", wonInput("estimate", p?.estimate)) + field2("\uC678\uD654 \uD1B5\uD654 \uCF54\uB4DC", simpleInput("foreign_currency", "", 'pattern="[A-Za-z]{3}" maxlength="3" placeholder="USD"')) + field2("\uC678\uD654 \uACB0\uC81C \uAE08\uC561", simpleInput("foreign_amount", "", 'type="number" min="0.0001" max="999999999999.9999" step="0.0001"')) + field2("\uC0AC\uC6A9 \uB2F4\uB2F9\uC790 *", select2("assignee", participants(), p?.assignee || member())) + field2("\uAD6C\uB9E4 \uB2F4\uB2F9\uC790 *", select2("purchaser", participants(), p?.purchaser || member())) + field2("\uC608\uC0B0 \uCE74\uD14C\uACE0\uB9AC", select2("budget_category", choices(budgetCategories), p?.budget_category, "\uAD6C\uB9E4 \uBD84\uB958\uC5D0 \uB530\uB77C \uC790\uB3D9 \uBC30\uC815")) + field2("\uD65C\uC6A9 \uD30C\uD2B8", select2("part_id", getWorkspace().parts, p?.part_id, "\uBBF8\uC9C0\uC815")) + (subscription ? field2("\uAD6C\uB3C5 \uACB0\uC81C \uD68C\uCC28\uC77C *", dateInput("subscription_cycle", subscription.next_date || today2(), true)) : "") + field2("\uC0AC\uC6A9 \uBAA9\uC801 *", area2("purpose", p?.purpose, 4e3).replace("<textarea ", "<textarea required "), true) + field2("\uB77C\uC774\uC120\uC2A4 \uBC0F \uD300 \uC0AC\uC6A9 \uBC94\uC704", area2("license", p?.license, 4e3), true) + field2("\uBE44\uACE0", area2("notes", "", 4e3), true) + field2("\uAD6C\uB9E4 \uC644\uB8CC \uAC74 \uC0AC\uD6C4 \uC2E0\uCCAD", check2("retrospective", !subscription), true) + `<div id="retroFields" class="wide fields" hidden>${field2("\uC2E4\uC81C \uACB0\uC81C \uAE08\uC561 (\uC6D0) *", wonInput("actual"))}${field2("\uC2E4\uC81C \uAD6C\uB9E4\uC77C *", dateInput("purchased_on", today2(), true))}</div>`,
      async (values) => {
        const retro2 = values.retrospective === "on";
        return submit("gs_finance_create", {
          ...values,
          id: token,
          retrospective: retro2,
          subscription_id: subscription?.id,
          ...subscription ? { category: "ai" } : {}
        });
      }
    );
    const retro = document.querySelector("[name=retrospective]");
    const fields = document.getElementById("retroFields");
    const sync = () => {
      fields.hidden = !retro.checked;
      fields.querySelectorAll("input").forEach((el) => el.disabled = !retro.checked);
    };
    retro.onchange = sync;
    if (!subscription) retro.closest("label").hidden = true;
    sync();
    if (subscription) document.querySelector("[name=category]").disabled = true;
  }
  function receiptFilename(p, r) {
    const extension = { "image/png": ".png", "image/jpeg": ".jpg", "application/pdf": ".pdf" }[r.mime];
    return [p.purchased_on || "\uAD6C\uB9E4\uC77C\uBBF8\uAE30\uB85D", filenamePart(name(p.purchaser)), filenamePart(p.title), r.id].join("_") + extension;
  }
  function detail(p) {
    const available = receiptsFor(p.id);
    const active = !p.retired_kind;
    const actions = active && own(p) ? (purchaseActions[p.status] || []).filter(([action]) => (!managedActions.has(action) || data.manager) && !(p.actual != null && ["cancel", "reject"].includes(action))).map(([action, label]) => financeButton(label, "transition:" + action, p.id)) : [];
    const dataRows = [
      ["\uC0C1\uD0DC", status(p)],
      ["\uAD6C\uB9E4\uCC98", esc2(p.vendor || "\u2014")],
      ["\uC0C1\uD488 \uB9C1\uD06C", productLink(p.url)],
      ["\uC2E0\uCCAD", esc2(name(p.applicant)) + " \xB7 " + esc2(shortDate(p.created_at))],
      ["\uB2F4\uB2F9 \uD30C\uD2B8", esc2(part(p.part_id))],
      ["\uC2E4\uC81C \uAD6C\uB9E4\uC790", esc2(name(p.purchaser))],
      ["\uC0AC\uC6A9 \uB2F4\uB2F9", esc2(name(p.assignee))],
      ["\uC608\uC0B0 \uAD6C\uBD84", teamFund],
      ["\uC608\uC0B0 \uCE74\uD14C\uACE0\uB9AC", esc2(budgetName(p))],
      ["\uC608\uC0C1 \uAE08\uC561", moneyText(p.estimate)],
      ["\uC678\uD654 \uACB0\uC81C", p.foreign_currency ? esc2(p.foreign_currency) + " " + esc2(p.foreign_amount) : "\u2014"],
      ["\uC2E4\uC81C \uACB0\uC81C \uAE08\uC561", moneyText(p.actual)],
      ["\uC608\uC0C1 \uB300\uBE44 \uCC28\uC561", moneyText(p.actual == null ? null : p.actual - p.estimate)],
      ["\uD658\uBD88\uC561", moneyText(p.refund)],
      ["\uC2E4\uC81C \uAD6C\uB9E4\uC77C", esc2(p.purchased_on || "\u2014")],
      ["\uC0AC\uC6A9 \uBAA9\uC801", esc2(p.purpose)],
      ["\uB77C\uC774\uC120\uC2A4", esc2(p.license || "\u2014")],
      ["\uBE44\uACE0", esc2(p.notes || "\u2014")],
      ["\uCC98\uB9AC \uC0AC\uC720", esc2(p.reason || "\u2014")],
      ["\uC2B9\uC778", p.approved_at ? esc2(name(p.approved_by)) + " \xB7 " + esc2(new Date(p.approved_at).toLocaleString("ko-KR", { timeZone: "Asia/Seoul" })) : "\u2014"],
      ["\uC99D\uBE59 \uC81C\uCD9C", p.submitted_at ? esc2(name(p.submitted_by)) + " \xB7 " + esc2(shortDate(p.submitted_at)) : "\u2014"],
      ["\uC815\uC0B0", esc2(p.settled_at ? shortDate(p.settled_at) : "\u2014")]
    ];
    modal2(p.title, `<dl class="finance-detail wide">${dataRows.map(([label, value]) => `<dt>${label}</dt><dd>${value}</dd>`).join("")}</dl>
      <div class="wide"><h3>\uC99D\uBE59 \uC790\uB8CC</h3>${available.map((r) => `<div class="item"><strong>${esc2(r.filename)}</strong><p class="meta">
        ${esc2(name(r.uploaded_by))} \xB7 ${esc2(shortDate(r.committed_at))}</p>
        <div class="row">${financeButton(r.mime === "application/pdf" ? "PDF \uC5F4\uAE30" : "\uBBF8\uB9AC\uBCF4\uAE30", "preview", r.id)}${financeButton("\uB2E4\uC6B4\uB85C\uB4DC", "file", r.id)}
        ${canEditReceipt(p, r) ? financeButton("\uAD50\uCCB4", "replace", r.id) + financeButton("\uC99D\uBE59 \uC0AD\uC81C", "remove-receipt", r.id, "small finance-danger") : ""}</div></div>`).join("") || empty2("\uC5F4\uB78C\uD560 \uC218 \uC788\uB294 \uC99D\uBE59\uC774 \uC5C6\uC5B4\uC694.")}
      </div><div class="row wide">${own(p) && canUpload(p, data.manager) ? financeButton("\uC99D\uBE59 \uCD94\uAC00", "upload", p.id) : ""}
      ${available.length ? financeButton("\uC774 \uAD6C\uB9E4 \uAC74 \uC99D\uBE59 ZIP", "purchasezip", p.id) : ""}
      ${active && managesRequest(p) && reviewable.has(p.status) ? financeButton("\uC2E0\uCCAD \uC218\uC815", "edit-request", p.id) : ""}
      ${active && managesRequest(p) && p.status === "approved" ? financeButton("\uAD6C\uB9E4 \uB2F4\uB2F9 \uC9C0\uC815", "assign-buyer", p.id) : ""}
      ${actions.join("")}${active && data.manager ? financeButton("\uC608\uC0B0 \uBD84\uB958 \uC218\uC815", "classify", p.id) : ""}
      ${own(p) ? financeButton("\uCC98\uB9AC \uC774\uB825", "history", p.id) : ""}</div>${data.manager && data.retired ? recordControls(p) : ""}`);
  }
  function canEditReceipt(p, r) {
    return canUpload(p, data.manager) && (data.manager || [r.uploaded_by, p.purchaser].includes(member()));
  }
  function retired() {
    const rows = (data.retired || []).map((p) => [
      purchaseName(p),
      badge2(p.retired_kind === "deleted" ? "\uB17C\uB9AC \uC0AD\uC81C" : "\uBCF4\uAD00"),
      status(p),
      moneyText(p.estimate),
      moneyText(p.actual),
      esc2(name(p.retired_by)) + " \xB7 " + esc2(shortDate(p.retired_at)),
      esc2(p.retirement_reason),
      detailsButton(p)
    ]);
    return panel2(
      "\uC0AD\uC81C\xB7\uBCF4\uAD00 \uAE30\uB85D",
      '<p class="meta">\uACB0\uC81C\uAC00 \uAE30\uB85D\uB41C \uBCF4\uAD00 \uAC74\uC740 \uC608\uC0B0 \uC9D1\uACC4\uC640 \uC815\uC0B0 \uB0B4\uBCF4\uB0B4\uAE30\uC5D0 \uACC4\uC18D \uD3EC\uD568\uB3FC\uC694.</p>' + rowTable(["\uAD6C\uB9E4 \uD56D\uBAA9", "\uAD00\uB9AC \uC0C1\uD0DC", "\uCC98\uB9AC \uC0C1\uD0DC", "\uC2E0\uCCAD\uC561", "\uACB0\uC81C\uC561", "\uCC98\uB9AC\uC790\xB7\uC77C\uC790", "\uC0AC\uC720", "\uC791\uC5C5"], rows),
      financeButton("\uC601\uAD6C \uC0AD\uC81C \uC774\uB825", "purge-log")
    );
  }
  function recordControls(p) {
    const commands = [];
    if (p.retired_kind) {
      commands.push("restore");
      if (p.purge_eligible) commands.push("purge");
    } else {
      if (p.actual == null && ["pending", "on_hold", "rejected", "cancelled"].includes(p.status)) commands.push("delete");
      if (["rejected", "cancelled", "settled", "refunded"].includes(p.status)) commands.push("archive");
      if (p.status === "approved" && p.actual == null && p.id !== p.subscription_id) commands.push("undo_approval");
      if (p.status === "settled") commands.push("undo_settlement");
      if (p.actual != null && p.status !== "refunded") commands.push("correct_payment");
    }
    if (!commands.length) return "";
    return `<div class="wide finance-management"><h3>\uD68C\uACC4 \uAE30\uB85D \uAD00\uB9AC</h3>
      ${p.retired_kind ? `<p class="meta">${esc2(p.retirement_reason)} \xB7 ${esc2(name(p.retired_by))} \xB7 ${esc2(shortDate(p.retired_at))}</p>` : ""}
      <div class="row">${commands.map((key) => financeButton(
      recordActions[key],
      "manage:" + key,
      p.id,
      ["delete", "purge", "undo_approval", "undo_settlement"].includes(key) ? "small finance-danger" : "small"
    )).join("")}</div></div>`;
  }
  function manageRecord(p, action) {
    const descriptions = {
      delete: purchaseAmounts(p).pending ? "\uC2B9\uC778 \uB300\uAE30 \uC9D1\uACC4\uC5D0\uC11C \uC2E0\uCCAD\uC561\uC774 \uBE60\uC9D1\uB2C8\uB2E4. \uAC00\uC6A9 \uC608\uC0B0\uC740 \uADF8\uB300\uB85C\uC785\uB2C8\uB2E4." : "\uD604\uC7AC \uC608\uC0B0 \uC9D1\uACC4\uC5D0 \uBCC0\uD654\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4.",
      archive: "\uBCF4\uAD00 \uD6C4\uC5D0\uB3C4 \uACB0\uC81C \uB0B4\uC5ED\uACFC \uC99D\uBE59 \uC5F0\uACB0\uC740 \uC720\uC9C0\uB418\uACE0 \uC2E4\uC81C \uC9C0\uCD9C\uC774 \uC608\uC0B0\uACFC \uC815\uC0B0\uC5D0 \uBC18\uC601\uB429\uB2C8\uB2E4.",
      restore: p.retired_kind === "deleted" && reviewable.has(p.status) ? "\uC2B9\uC778 \uB300\uAE30 \uC9D1\uACC4\uC5D0 \uC2E0\uCCAD\uC561\uC774 \uB2E4\uC2DC \uBC18\uC601\uB429\uB2C8\uB2E4." : "\uAE30\uBCF8 \uBAA9\uB85D\uC5D0 \uB2E4\uC2DC \uD45C\uC2DC\uB429\uB2C8\uB2E4.",
      purge: "\uAE30\uB85D\uC744 \uBCF5\uC6D0\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4. \uAE30\uC874 \uCC98\uB9AC \uC774\uB825\uACFC \uC601\uAD6C \uC0AD\uC81C \uC0AC\uC720\uB294 \uBCF4\uC874\uB429\uB2C8\uB2E4.",
      undo_approval: "\uC2B9\uC778 \uC608\uC815\uC561\uC5D0\uC11C \uC81C\uC678\uB418\uACE0 \uAC19\uC740 \uAE08\uC561\uC774 \uD604\uC7AC \uAC00\uC6A9 \uC608\uC0B0\uC5D0 \uB3CC\uC544\uAC11\uB2C8\uB2E4.",
      undo_settlement: "\uC2E4\uC81C \uC9C0\uCD9C\uACFC \uC608\uC0B0 \uC794\uC561\uC740 \uADF8\uB300\uB85C\uC774\uBA70 \uC815\uC0B0 \uC644\uB8CC\uC561\uC774 \uBBF8\uC815\uC0B0\uC561\uC73C\uB85C \uC774\uB3D9\uD569\uB2C8\uB2E4.",
      correct_payment: "\uC815\uC815 \uCC28\uC561\uC774 \uC2E4\uC81C \uC9C0\uCD9C\uACFC \uAC00\uC6A9 \uC608\uC0B0\uC5D0 \uBC18\uC601\uB429\uB2C8\uB2E4. \uC815\uC0B0 \uC644\uB8CC \uAC74\uC740 \uC7AC\uAC80\uC218\uB85C \uB3CC\uC544\uAC11\uB2C8\uB2E4."
    };
    const form = `<dl class="finance-detail wide"><dt>\uAE30\uB85D\uBA85</dt><dd>${esc2(p.title)}</dd>
      <dt>\uD604\uC7AC \uCC98\uB9AC \uC0C1\uD0DC</dt><dd>${status(p)}</dd><dt>\uC2E0\uCCAD \uAE08\uC561</dt><dd>${moneyText(p.estimate)}</dd>
      <dt>\uC2E4\uC81C \uC9C0\uCD9C</dt><dd>${moneyText(p.actual == null ? null : p.actual - p.refund)}</dd>
      <dt>\uC608\uC0B0 \uC601\uD5A5</dt><dd>${esc2(descriptions[action])}</dd></dl>` + (action === "correct_payment" ? field2("\uC815\uC815 \uACB0\uC81C\uC561 (\uC6D0) *", wonInput("actual", p.actual, p.refund + 1)) + field2("\uC2E4\uC81C \uAD6C\uB9E4\uC77C *", dateInput("purchased_on", p.purchased_on, true)) : "") + field2("\uCC98\uB9AC \uC0AC\uC720 *", area2("reason", "", 2e3).replace("<textarea ", "<textarea required "), true) + (action === "purge" ? field2("\uC601\uAD6C \uC0AD\uC81C \uC720\uD615 *", select2(
      "basis",
      [{ id: "test", name: "\uD14C\uC2A4\uD2B8" }, { id: "misentry", name: "\uC624\uB4F1\uB85D" }],
      "",
      "\uC720\uD615 \uC120\uD0DD"
    ).replace("<select ", "<select required "), true) + field2("\uD655\uC778 \uBB38\uAD6C \xB7 \uC601\uAD6C \uC0AD\uC81C *", input2("confirm", "", 'required pattern="\uC601\uAD6C \uC0AD\uC81C" autocomplete="off"'), true) : "");
    modal2(
      recordActions[action],
      form,
      (values) => submit("gs_finance_manage", { ...values, action, id: p.id, version: p.version }),
      action === "delete" ? "\uC0AD\uC81C \uD655\uC778" : recordActions[action]
    );
  }
  function removeReceipt(p, receipt) {
    modal2(
      "\uC99D\uBE59 \uC0AD\uC81C",
      `<p class="wide">${esc2(receipt.filename)} \xB7 ${esc2(p.title)}</p>
      <p class="meta wide">\uD65C\uC131 \uC99D\uBE59\uC5D0\uC11C \uC81C\uC678\uB418\uBA70 \uC6D0\uBCF8\uC740 \uAC10\uC0AC \uBC0F \uBC31\uC5C5\uC5D0 \uBCF4\uC874\uB3FC\uC694. \uC815\uC0B0 \uC644\uB8CC \uAC74\uC740 \uB2E4\uC2DC \uAC80\uC218\uD569\uB2C8\uB2E4.</p>` + field2("\uC0AD\uC81C \uC0AC\uC720 *", area2("reason", "", 2e3).replace("<textarea ", "<textarea required "), true),
      (values) => submit("gs_finance_receipt", { ...values, action: "remove", id: receipt.id, purchase_id: p.id }),
      "\uC99D\uBE59 \uC0AD\uC81C \uD655\uC778"
    );
  }
  function transition(p, action) {
    const label = purchaseActions[p.status].find(([key]) => key === action)[1];
    let form = `<p class="wide">${esc2(p.title)} \xB7 ${esc2(financeStatus[p.status])}</p>`;
    if (action === "purchase") {
      form += field2("\uC2E4\uC81C \uACB0\uC81C \uAE08\uC561 (\uC6D0) *", wonInput("actual", p.actual ?? p.estimate)) + field2("\uC2E4\uC81C \uAD6C\uB9E4\uC77C *", dateInput("purchased_on", p.purchased_on || today2(), true));
    }
    if (action === "purchase" && managesRequest(p)) {
      form += field2("\uC2E4\uC81C \uAD6C\uB9E4\uC790 *", select2("purchaser", participants(), p.purchaser || "", "\uD65C\uC131 \uD300\uC6D0 \uC120\uD0DD").replace("<select ", "<select required "), true);
    }
    if (["approve", "hold"].includes(action)) form += field2("\uC758\uACAC (\uC120\uD0DD)", area2("reason", "", 2e3), true);
    if (action === "refund") form += field2("\uB204\uC801 \uD658\uBD88 \uAE08\uC561 (\uC6D0) *", wonInput("actual", p.refund || ""), true);
    if (["reject", "revise", "refund"].includes(action)) {
      form += field2("\uCC98\uB9AC \uC0AC\uC720 *", area2("reason", "", 2e3).replace("<textarea ", "<textarea required "), true);
    }
    if (action === "approve") {
      const available = summarizeFunding(data.purchases, data.pool).available;
      const category = data.purchases.filter((row) => row.budget_category === p.budget_category);
      const budget = summarizeFinance(category, data.pool.allocations[p.budget_category]).available;
      const amount = p.actual ?? p.estimate;
      if (amount > available) form += `<p class="error wide">\uD604\uC7AC \uAC00\uC6A9 \uC608\uC0B0 ${moneyText(available)}\uC744 \uCD08\uACFC\uD569\uB2C8\uB2E4. \uB204\uC801 \uC9C0\uAE09\uC561\uACFC \uC2B9\uC778 \uB0B4\uC5ED\uC744 \uD655\uC778\uD574 \uC8FC\uC138\uC694.</p>`;
      if (amount > budget) form += `<p class="error wide">${esc2(budgetName(p))} \uBC30\uC815 \uC794\uC5EC ${moneyText(budget)}\uC744 \uCD08\uACFC\uD569\uB2C8\uB2E4.</p>`;
    }
    modal2(label, form, (values) => submit("gs_finance_transition", { ...values, id: p.id, version: p.version, action }));
  }
  function assignBuyer(p) {
    modal2(
      "\uAD6C\uB9E4 \uB2F4\uB2F9 \uC9C0\uC815",
      `<p class="wide">${esc2(p.title)}</p>` + field2("\uC2E4\uC81C \uAD6C\uB9E4\uC790 *", select2("purchaser", participants(), p.purchaser || "", "\uD65C\uC131 \uD300\uC6D0 \uC120\uD0DD").replace("<select ", "<select required "), true),
      (values) => submit("gs_finance_transition", { ...values, id: p.id, version: p.version, action: "assign_buyer" })
    );
  }
  function upload(p, replaces) {
    const tokens = /* @__PURE__ */ new WeakMap();
    modal2(
      replaces ? "\uC99D\uBE59 \uAD50\uCCB4" : "\uC99D\uBE59 \uCD94\uAC00",
      `<p class="wide">${esc2(p.title)} \xB7 ${receiptFormats}</p>` + field2("\uC99D\uBE59 \uD30C\uC77C *", `<input type="file" name="documents" required accept=".png,.jpg,.jpeg,.pdf" ${replaces ? "" : "multiple"}>`, true) + `<p class="meta wide">${p.status === "settled" ? "\uC815\uC0B0 \uC644\uB8CC \uAC74\uC758 \uC99D\uBE59\uC744 \uBCC0\uACBD\uD558\uBA74 \uC7AC\uAC80\uC218\uB85C \uB3CC\uC544\uAC11\uB2C8\uB2E4." : p.status === "review" ? "\uBCC0\uACBD \uC0AC\uD56D\uC740 \uAC80\uC218 \uC911\uC778 \uAE30\uB85D\uC5D0 \uBC18\uC601\uB429\uB2C8\uB2E4." : "\uCCA8\uBD80 \uD6C4 \u2018\uC99D\uBE59 \uC81C\uCD9C\u2019\uC744 \uC120\uD0DD\uD558\uBA74 \uAC80\uC218\uAC00 \uC2DC\uC791\uB3FC\uC694."}</p>`,
      async (_values, form) => {
        const files = form.getAll("documents");
        for (const file of files) {
          if (!file.size || file.size > 10485760) throw Error("10 MiB \uC774\uD558\uC758 \uD30C\uC77C\uC744 \uCCA8\uBD80\uD574 \uC8FC\uC138\uC694.");
          if (!["image/png", "image/jpeg", "application/pdf"].includes(file.type)) throw Error("PNG, JPG, JPEG, PDF \uD30C\uC77C\uC744 \uC120\uD0DD\uD574 \uC8FC\uC138\uC694.");
          const header = new Uint8Array(await file.slice(0, 8).arrayBuffer());
          const signature = { "image/png": [137, 80, 78, 71, 13, 10, 26, 10], "image/jpeg": [255, 216, 255], "application/pdf": [37, 80, 68, 70, 45] }[file.type];
          if (!signature.every((byte, index) => header[index] === byte)) throw Error("\uD30C\uC77C \uB0B4\uC6A9\uACFC \uD655\uC7A5\uC790\uAC00 \uC77C\uCE58\uD558\uB294\uC9C0 \uD655\uC778\uD574 \uC8FC\uC138\uC694.");
        }
        for (const file of files) {
          const current2 = document.querySelector("[name=documents]");
          let prior = tokens.get(current2);
          if (!prior) {
            prior = /* @__PURE__ */ new Map();
            tokens.set(current2, prior);
          }
          const key = [file.name, file.size, file.lastModified].join(":");
          const id = prior.get(key) || crypto.randomUUID();
          prior.set(key, id);
          const record = await submit("gs_finance_receipt", { action: "reserve", id, purchase_id: p.id, filename: file.name, mime: file.type, replaces });
          if (record.committed_at) continue;
          const result = await receiptStorage.upload(record.storage_path, file, { contentType: file.type, upsert: false });
          try {
            await submit("gs_finance_receipt", { action: "commit", id, purchase_id: p.id });
          } catch (failure) {
            if (result.error) throw Error("\uC99D\uBE59 \uC5C5\uB85C\uB4DC\uC5D0 \uC2E4\uD328\uD588\uC5B4\uC694. " + result.error.message);
            throw failure;
          }
        }
        return {};
      }
    );
    const current = document.querySelector("[name=documents]");
    current.onchange = () => tokens.delete(current);
  }
  function editAsset(p) {
    modal2(
      "\uC5D0\uC14B \uB300\uC7A5 \uC218\uC815",
      field2("\uD65C\uC6A9 \uD30C\uD2B8", select2("part_id", getWorkspace().parts, p.part_id, "\uBBF8\uC9C0\uC815")) + field2("\uD504\uB85C\uC81D\uD2B8\uC5D0 \uC801\uC6A9 \uC644\uB8CC", check2("applied", p.applied)) + field2("\uB77C\uC774\uC120\uC2A4 \uBC0F \uC0AC\uC6A9 \uBC94\uC704", area2("license", p.license, 4e3), true),
      (values) => submit("gs_finance_transition", { ...values, id: p.id, version: p.version, action: "asset", applied: values.applied === "on" })
    );
  }
  function editSubscription(entry, purchase) {
    const seed = entry || purchase;
    modal2(
      entry ? "\uAD6C\uB3C5 \uC218\uC815" : "\uAD6C\uB3C5 \uC124\uC815",
      `<p class="wide">${esc2(seed.title)}</p>` + (!entry && !purchase?.purchaser ? field2("\uACB0\uC81C \uB2F4\uB2F9 \uD300\uC6D0 *", select2("purchaser", participants(), "", "\uD65C\uC131 \uD300\uC6D0 \uC120\uD0DD").replace("<select ", "<select required "), true) : "") + field2("\uAD6C\uB3C5 \uD50C\uB79C *", simpleInput("plan", entry?.plan, 'required maxlength="120"')) + field2("\uD68C\uCC28\uBCC4 \uACB0\uC81C \uAE08\uC561 (\uC6D0) *", wonInput("amount", entry?.amount || purchase?.actual || purchase?.estimate)) + field2("\uC774\uC6A9 \uC2DC\uC791\uC77C *", dateInput("start_date", entry?.start_date || purchase?.purchased_on || today2(), true)) + field2("\uC774\uC6A9 \uC885\uB8CC\uC77C", dateInput("end_date", entry?.end_date)) + field2("\uB2E4\uC74C \uACB0\uC81C\uC77C", dateInput("next_date", entry?.next_date)) + field2("\uAD6C\uB3C5 \uC0C1\uD0DC", select2("state", choices(subscriptionState), entry?.state || "active")) + field2("\uC790\uB3D9 \uAC31\uC2E0", check2("auto_renew", entry?.auto_renew)) + field2("\uD504\uB85C\uC81D\uD2B8 \uC0AC\uC6A9 \uBC0F \uB77C\uC774\uC120\uC2A4 \uBA54\uBAA8", area2("notes", entry?.notes || purchase?.license, 4e3), true),
      (values) => submit("gs_finance_subscription", { ...values, id: entry?.id, version: entry?.version, purchase_id: purchase?.id, auto_renew: values.auto_renew === "on" })
    );
  }
  function editBudget() {
    const config2 = data.settings;
    const entries = Object.entries(budgetCategories);
    modal2(
      "\uC608\uC0B0 \uBC30\uC815\xB7\uC815\uC0B0 \uC124\uC815",
      `<p class="meta wide">\uCD1D \uC9C0\uC6D0 \uC608\uC815\uC561 ${moneyText(data.pool.total)} \xB7 \uBC30\uC815\uC561 \uD569\uACC4\uB294 \uCD1D \uC9C0\uC6D0 \uC608\uC815\uC561 \uC774\uD558\uC5EC\uC57C \uD569\uB2C8\uB2E4.</p>` + field2("\uCD1D \uC9C0\uC6D0 \uC608\uC815\uC561 (\uC6D0)", wonInput("total", data.pool.total, 0), true) + entries.map(([id, label]) => field2(label + " (\uC6D0)", wonInput(id, data.pool.allocations[id], 0))).join("") + field2("\uAD6C\uB3C5 \uC77C\uC815 \uD45C\uC2DC \uAE30\uAC04 (\uC77C)", simpleInput("reminder_days", config2.reminder_days, 'type="number" min="1" max="90" required')) + field2("\uC9C0\uC6D0 \uC815\uCC45 \uBC0F \uC815\uC0B0 \uAE30\uC900", area2("policy", config2.policy, 4e3), true),
      (values) => submit("gs_finance_save_allocations", {
        version: config2.version,
        total: values.total,
        policy: values.policy,
        reminder_days: values.reminder_days,
        allocations: Object.fromEntries(entries.map(([id]) => [id, values[id]]))
      })
    );
  }
  function editRound(round) {
    const token = round?.id || crypto.randomUUID();
    const taken = new Set(data.pool.rounds.map((entry) => entry.round_no));
    const next = Array.from({ length: 99 }, (_, index) => index + 1).find((no) => !taken.has(no));
    modal2(
      round ? "\uC9C0\uAE09 \uD68C\uCC28 \uC218\uC815" : "\uC9C0\uAE09 \uD68C\uCC28 \uCD94\uAC00",
      field2("\uD68C\uCC28 *", simpleInput("round_no", round?.round_no ?? next, 'type="number" min="1" max="99" step="1" required')) + field2("\uC9C0\uAE09\uC561 (\uC6D0) *", simpleInput("amount", round?.amount, `type="number" min="1" max="${data.pool.total}" step="1" required`)) + field2("\uC608\uC815\uC77C", dateInput("scheduled_on", round?.scheduled_on)) + field2("\uC9C0\uAE09 \uC0C1\uD0DC *", select2("status", choices(roundStatus), round?.status || "scheduled")) + field2("\uC2E4\uC81C \uC9C0\uAE09\uC77C", simpleInput("received_on", round?.received_on, `type="date" max="${today2()}"`), true),
      (values) => submit("gs_finance_save_round", { ...values, id: token, version: round?.version || 0 })
    );
    const form = document.getElementById("editorForm");
    const statusField = form.elements.status;
    const receivedDate = form.elements.received_on;
    const sync = () => {
      const paid = statusField.value === "paid";
      receivedDate.disabled = !paid;
      receivedDate.required = paid;
    };
    statusField.onchange = sync;
    sync();
  }
  function classifyPurchase(p) {
    modal2(
      "\uC608\uC0B0 \uBD84\uB958 \uC218\uC815",
      `<p class="wide">${esc2(p.title)}</p>` + field2("\uC608\uC0B0 \uCE74\uD14C\uACE0\uB9AC", select2("budget_category", choices(budgetCategories), p.budget_category), true),
      (values) => submit("gs_finance_classify_purchase", { ...values, id: p.id, version: p.version })
    );
  }
  function editRole() {
    const config2 = data.settings;
    modal2(
      "\uD68C\uACC4 \uB2F4\uB2F9\uC790 \uC9C0\uC815",
      field2("\uD65C\uC131 \uD300\uC6D0", select2("member_id", participants(), member())) + field2("\uD68C\uACC4 \uAD8C\uD55C \uBD80\uC5EC", check2("enabled", data.managers.includes(member()))) + `<p class="meta wide">\uC18C\uC720\uC790\uC640 \uACF5\uB3D9 \uAD00\uB9AC\uC790\uB294 \uD68C\uACC4 \uAD00\uB9AC \uAD8C\uD55C\uC744 \uD568\uAED8 \uAC16\uC2B5\uB2C8\uB2E4.</p>`,
      (values) => submit("gs_finance_config", { ...values, version: config2.version, action: "role", enabled: values.enabled === "on" })
    );
    const picker = document.querySelector("[name=member_id]");
    picker.onchange = () => document.querySelector("[name=enabled]").checked = data.managers.includes(picker.value);
  }
  function csv(items) {
    const encode = (value) => {
      const raw = String(value ?? "");
      const text = /^[\s\uFEFF]*[=+@-]/u.test(raw) && typeof value !== "number" ? "'" + raw : raw;
      return '"' + text.replaceAll('"', '""') + '"';
    };
    const rows = [
      [
        "\uC2E0\uCCAD\uC77C",
        "\uAD6C\uB9E4\uC77C",
        "\uAD6C\uB9E4 \uD56D\uBAA9",
        "\uAD6C\uB9E4\uCC98",
        "\uAD6C\uB9E4 \uBD84\uB958",
        "\uC9C0\uC6D0\uAE08 \uAD6C\uBD84",
        "\uC608\uC0B0 \uCE74\uD14C\uACE0\uB9AC",
        "\uC2E0\uCCAD\uC790",
        "\uAD6C\uB9E4\uC790",
        "\uC0AC\uC6A9 \uB2F4\uB2F9",
        "\uC608\uC0C1 \uACB0\uC81C\uC561",
        "\uC2E4\uC81C \uACB0\uC81C\uC561",
        "\uC2E4\uC81C \uC9C0\uCD9C",
        "\uD658\uBD88\uC561",
        "\uC815\uC0B0\uC561",
        "\uBBF8\uC815\uC0B0\uC561",
        "\uC0C1\uD0DC",
        "\uC815\uC0B0\uC77C",
        "\uAD6C\uB3C5 \uD68C\uCC28",
        "\uCC98\uB9AC \uC0AC\uC720",
        "\uC0C1\uD488 \uB9C1\uD06C"
      ],
      ...items.map((p) => {
        const a = purchaseAmounts(p);
        return [
          shortDate(p.created_at),
          p.purchased_on,
          p.title,
          p.vendor,
          financeCategories[p.category],
          teamFund,
          budgetName(p),
          name(p.applicant),
          name(p.purchaser),
          name(p.assignee),
          p.estimate,
          p.actual,
          a.spent,
          p.refund,
          a.settled,
          a.unsettled,
          financeStatus[p.status],
          shortDate(p.settled_at),
          p.subscription_cycle,
          p.reason,
          p.url
        ];
      })
    ];
    return "\uFEFF" + rows.map((row) => row.map(encode).join(",")).join("\r\n");
  }
  async function exportReceipts(items, zipName) {
    const lookup = new Map(items.map((p) => [p.id, p]));
    const entries = data.receipts.filter((r) => lookup.has(r.purchase_id)).map((r) => [receiptFilename(lookup.get(r.purchase_id), r), () => fileData(r)]);
    if (!entries.length) throw Error("\uB2E4\uC6B4\uB85C\uB4DC\uD560 \uC218 \uC788\uB294 \uC99D\uBE59\uC774 \uC5C6\uC5B4\uC694.");
    await makeZip(entries, zipName);
  }
  async function backup() {
    const payload = await rpc2("gs_export");
    const entries = [["workspace.json", JSON.stringify(payload, null, 2)]];
    for (const receipt of payload.finance?.receipts || []) entries.push(["receipts/" + receipt.storage_path, () => fileData(receipt)]);
    await makeZip(entries, "gentle-six-backup-" + today2() + ".zip");
  }
  function print(items) {
    const container = document.createElement("section");
    container.id = "settlementPrint";
    container.className = "print-only";
    const summary2 = summarizeFinance(items, data.pool.total);
    container.innerHTML = `<img src="/brand/g6.png" alt="Gentle Six"><h1>\uC815\uC0B0 \uC694\uC57D</h1>
      <p>\uCD9C\uB825\uC77C ${esc2(today2())} \xB7 ${items.length}\uAC74 \xB7 \uD569\uACC4 ${esc2(money(summary2.spent))}
      \xB7 \uC815\uC0B0 \uC644\uB8CC ${esc2(money(summary2.settled))} \xB7 \uBBF8\uC815\uC0B0 ${esc2(money(summary2.unsettled))}</p>
      ${rowTable(["\uAD6C\uB9E4 \uD56D\uBAA9", "\uAD6C\uB9E4\uC77C", "\uAD6C\uB9E4\uC790", "\uC2E4\uC81C \uC9C0\uCD9C", "\uC0C1\uD0DC"], items.map((p) => [
      esc2(p.title),
      esc2(p.purchased_on || "\u2014"),
      esc2(name(p.purchaser)),
      moneyText(purchaseAmounts(p).spent),
      esc2(financeStatus[p.status])
    ]))}`;
    document.body.append(container);
    document.body.classList.add("settlement-print");
    try {
      window.print();
    } finally {
      container.remove();
      document.body.classList.remove("settlement-print");
    }
  }
  async function openReceipt(receipt) {
    if (receipt.mime === "application/pdf") {
      const tab = window.open("about:blank", "_blank");
      if (!tab) throw Error("\uBE0C\uB77C\uC6B0\uC800\uC758 \uD31D\uC5C5 \uCC28\uB2E8\uC744 \uD574\uC81C\uD55C \uD6C4 \uB2E4\uC2DC \uC2DC\uB3C4\uD574 \uC8FC\uC138\uC694.");
      tab.opener = null;
      try {
        const url = URL.createObjectURL(new Blob([await fileData(receipt)], { type: "application/pdf" }));
        tab.location.replace(url);
        setTimeout(() => URL.revokeObjectURL(url), 3e5);
      } catch (failure) {
        tab.close();
        throw failure;
      }
    } else {
      const url = URL.createObjectURL(new Blob([await fileData(receipt)], { type: receipt.mime }));
      modal2(receipt.filename, `<img class="receipt-preview wide" src="${esc2(url)}" alt="\uC601\uC218\uC99D \uBBF8\uB9AC\uBCF4\uAE30">`);
      document.getElementById("editor").addEventListener("close", () => URL.revokeObjectURL(url), { once: true });
    }
  }
  async function act(action, id, target) {
    if (action === "refresh") return load(true);
    if (!data) return;
    if (action === "tab" || action === "clear") {
      if (action === "tab") activeTab = id === "retired" && !data.manager ? "overview" : id;
      criteria = {};
      selectedExpenses.clear();
      render2();
      return;
    }
    const p = purchaseFor(id);
    const receipt = data.receipts.find((r) => r.id === id);
    const subscription = data.subscriptions.find((s) => s.id === id);
    const editor = document.getElementById("editor");
    if (editor.open) editor.close();
    if (action === "new") return expenseRequest();
    if (action === "edit-request" && p) return expenseRequest(p);
    if (action === "retrospective") return createRequest();
    if (action === "assign-buyer" && p) return assignBuyer(p);
    if (action === "bulk") return bulkApproval();
    if (action === "detail" && p) return detail(p);
    if (action.startsWith("manage:") && p && data.manager) return manageRecord(p, action.split(":")[1]);
    if (action === "remove-receipt" && receipt) {
      const parent = purchaseFor(receipt.purchase_id);
      if (canEditReceipt(parent, receipt)) return removeReceipt(parent, receipt);
    }
    if (action === "purge-log" && data.manager) {
      const history2 = await rpc2("gs_finance_purge_log");
      return modal2("\uC601\uAD6C \uC0AD\uC81C \uC774\uB825", '<div class="wide">' + rowTable(
        ["\uAE30\uB85D ID", "\uCC98\uB9AC\uC790", "\uCC98\uB9AC\uC77C", "\uC720\uD615", "\uC0AC\uC720"],
        history2.map((event) => [esc2(event.former_purchase_id), esc2(name(event.actor)), esc2(shortDate(event.occurred_at)), event.detail.basis === "test" ? "\uD14C\uC2A4\uD2B8" : "\uC624\uB4F1\uB85D", esc2(event.detail.reason)])
      ) + "</div>");
    }
    if (action.startsWith("transition:") && p) return transition(p, action.split(":")[1]);
    if (action === "upload" && p) return upload(p);
    if (action === "replace" && receipt) return upload(purchaseFor(receipt.purchase_id), receipt.id);
    if (action === "preview" && receipt) return openReceipt(receipt);
    if (action === "file" && receipt) return download(await fileData(receipt), receiptFilename(purchaseFor(receipt.purchase_id), receipt));
    if (action === "asset" && p) return editAsset(p);
    if (action === "subscription-new" && p) return editSubscription(null, p);
    if (action === "subscription" && subscription) return editSubscription(subscription);
    if (action === "cycle" && subscription) return createRequest(subscription);
    if (action === "budget") return editBudget();
    if (action === "round-new") return editRound();
    if (action === "round-edit") {
      const round = data.pool.rounds.find((entry) => entry.id === id);
      if (round) return editRound(round);
    }
    if (action === "classify" && p) return classifyPurchase(p);
    if (action === "role") return editRole();
    if (action === "history" && p) {
      const history2 = await rpc2("gs_finance_history", { purchase: p.id });
      return modal2("\uCC98\uB9AC \uC774\uB825 \xB7 " + p.title, '<div class="wide">' + rowTable(["\uC791\uC5C5", "\uCC98\uB9AC\uC790", "\uCC98\uB9AC \uC2DC\uAC01", "\uACB0\uACFC"], history2.map((event) => [
        esc2({
          ...auditLabels,
          create: "\uC2E0\uCCAD",
          edit_request: "\uC2E0\uCCAD \uC218\uC815",
          assign_buyer: "\uAD6C\uB9E4 \uB2F4\uB2F9 \uC9C0\uC815",
          approve: "\uC2B9\uC778",
          hold: "\uBCF4\uB958",
          reject: "\uBC18\uB824",
          cancel: "\uCDE8\uC18C",
          purchase: "\uAD6C\uB9E4 \uC644\uB8CC",
          await: "\uC99D\uBE59 \uB300\uAE30",
          submit: "\uC99D\uBE59 \uC81C\uCD9C",
          revise: "\uBCF4\uC644 \uC694\uCCAD",
          settle: "\uC815\uC0B0",
          refund: "\uD658\uBD88",
          asset: "\uC5D0\uC14B \uC815\uBCF4 \uC218\uC815",
          receipt: "\uD30C\uC77C \uCCA8\uBD80",
          subscription: "\uAD6C\uB3C5 \uC124\uC815",
          budget_category: "\uC608\uC0B0 \uBD84\uB958 \uC218\uC815"
        }[event.action] || event.action),
        esc2(name(event.actor)),
        esc2(new Date(event.occurred_at).toLocaleString("ko-KR", { timeZone: "Asia/Seoul" })),
        esc2(event.action === "budget_category" ? budgetCategories[event.detail.to] : event.detail.reason || event.detail.to?.reason || financeStatus[event.detail.to?.status] || "\u2014")
      ])) + "</div>");
    }
    if (action === "csv") return download(new Blob([csv(filtered())], { type: "text/csv;charset=utf-8" }), "gentle-six-settlement-" + today2() + ".csv");
    if (action === "print") return print(filtered());
    if (action === "zip" || action === "purchasezip" && p) {
      target.disabled = true;
      try {
        await exportReceipts(p ? [p] : filtered(), "gentle-six-receipts-" + today2() + ".zip");
      } finally {
        target.disabled = false;
      }
    }
  }
  function applyFilters(form) {
    const values = Object.fromEntries(new FormData(form));
    if (values.from && values.to && values.from > values.to) throw Error("\uC885\uB8CC\uC77C\uC740 \uC2DC\uC791\uC77C\uACFC \uAC19\uAC70\uB098 \uC774\uD6C4\uB85C \uC120\uD0DD\uD574 \uC8FC\uC138\uC694.");
    if (values.month && !/^\d{4}-(0[1-9]|1[0-2])$/.test(values.month)) throw Error("\uC870\uD68C\uD560 \uC6D4\uC744 YYYY-MM\uC73C\uB85C \uC785\uB825\uD574 \uC8FC\uC138\uC694.");
    criteria = values;
    selectedExpenses.clear();
    render2();
  }
  return { view, load, reset, act, backup, applyFilters, ready: () => Boolean(data), toolbar: () => financeButton("\uFF0B \uC9C0\uCD9C \uC0AC\uC804 \uC2E0\uCCAD", "new", "", "primary") };
}

// public/project.js
var outcomes2 = { pending: "\uC9C4\uD589 \uC911", met: "\uBAA9\uD45C \uB2EC\uC131", not_met: "\uBAA9\uD45C \uBBF8\uB2EC\uC131" };
var outcomeTones = { pending: "active", met: "good", not_met: "late" };
function initProject(ui) {
  const { esc: esc2, badge: badge2, button: button2, empty: empty2, itemList: itemList2, modal: modal2, input: input2, area: area2, select: select2, field: field2, rpc: rpc2, today: today2, getState } = ui;
  const drawer = document.getElementById("roadmap");
  const drawerBody = document.getElementById("roadmapBody");
  let selected = "", lastView = "";
  const data = () => getState().project;
  const milestoneOptions = () => (data()?.milestones || []).map((m) => ({ id: m.id, name: `${m.round_no}\uCC28 \uB9C8\uAC10 \xB7 ${m.title}` }));
  const taskName = (id) => milestoneOptions().find((m) => m.id === id)?.name;
  const dueBadge = (due, status) => {
    const { label, tone } = deadline(due, today2(), status);
    return badge2(label, tone);
  };
  const percentText = ({ total, done, percent }) => total ? `${percent}% \xB7 ${done}/${total}\uAC74` : "\uC5C5\uBB34 \uBBF8\uB4F1\uB85D";
  const percentBar = ({ total, done }, label) => total ? `<progress max="${total}" value="${done}" aria-label="${esc2(label)}"></progress>` : "";
  const openButton = (label, id = "open") => button2(label, `data-roadmap="${esc2(id)}" aria-haspopup="dialog"`);
  const dateTime = (value) => value ? `<time datetime="${esc2(value)}">${esc2(value.replaceAll("-", "."))}</time>` : "\u2014";
  const scopeTasks = (m, tasks = data()?.tasks || []) => tasks.filter((task2) => task2.milestoneId === m.id);
  const milestoneDue = (m) => m.outcome === "pending" ? dueBadge(m.due_on) : badge2(outcomes2[m.outcome], outcomeTones[m.outcome]);
  function timeline(milestones, isDrawer = false) {
    return `<ol class="milestone-timeline">${milestones.map((m) => {
      const attrs = isDrawer ? `data-milestone-select="${esc2(m.id)}" aria-pressed="${m.id === selected}"` : `data-roadmap="${esc2(m.id)}" aria-haspopup="dialog"`;
      return `<li><button type="button" ${attrs}>
        <span class="milestone-round">${m.round_no}\uCC28 \xB7 ${dateTime(m.due_on)}</span>
        <strong>${esc2(m.title)}</strong>
        <span class="meta">${esc2(percentText(progress(scopeTasks(m))))}</span>
        ${badge2(outcomes2[m.outcome], outcomeTones[m.outcome])}
      </button></li>`;
    }).join("")}</ol>`;
  }
  function summary2() {
    const project = data();
    if (!project) return `<section class="panel project-progress"><h2>\uD504\uB85C\uC81D\uD2B8 \uC9C4\uD589\uB3C4</h2>
      ${empty2(getState().projectError || "\uD504\uB85C\uC81D\uD2B8 \uD604\uD669\uC744 \uBD88\uB7EC\uC624\uB294 \uC911\uC774\uC5D0\uC694.")}</section>`;
    const { milestones, tasks } = project;
    const total = progress(tasks);
    const unassigned = tasks.filter((item) => validTask(item) && !item.milestoneId).length;
    const next = nextMilestone(milestones, today2());
    const final = milestones.at(-1);
    const deadlineSummary = (label, m) => `<div><span class="meta">${label}</span><strong>${m ? esc2(m.title) : "\uB0A8\uC740 \uC77C\uC815 \uC5C6\uC74C"}</strong>
      ${m ? milestoneDue(m) : ""}</div>`;
    return `<section class="panel project-progress" aria-label="\uD504\uB85C\uC81D\uD2B8 \uC804\uCCB4 \uC9C4\uD589\uB3C4">
      <header class="section-title"><h2>\uD504\uB85C\uC81D\uD2B8 \uC9C4\uD589\uB3C4</h2>${openButton("\uC0C1\uC138 \uB85C\uB4DC\uB9F5 \uC5F4\uAE30")}</header>
      <div class="project-measures">
        <div><span class="meta">\uC804\uCCB4 \uB4F1\uB85D \uC5C5\uBB34 \uC644\uB8CC\uC728</span><strong id="projectProgressValue">${esc2(percentText(total))}</strong>
          ${percentBar(total, "\uC804\uCCB4 \uB4F1\uB85D \uC5C5\uBB34 \uC644\uB8CC\uC728")}
          <span class="meta">${["\uAC1C\uBC1C", "\uC6B4\uC601"].map((type) => type + " " + percentText(progress(tasks.filter((task2) => taskType(task2) === type)))).join(" \xB7 ")}</span>
          <button type="button" class="small ghost" data-milestone-board="unassigned">\uB9C8\uC77C\uC2A4\uD1A4 \uBBF8\uC9C0\uC815 ${unassigned}\uAC74</button>
        </div>
        ${deadlineSummary("\uB2E4\uC74C \uB9C8\uC77C\uC2A4\uD1A4", next)}${deadlineSummary("\uCD5C\uC885 \uB9C8\uAC10", final)}
      </div>
      ${timeline(milestones)}
    </section>`;
  }
  function renderDrawer() {
    if (!drawer.open) return;
    const project = data();
    const state2 = getState();
    const signature = JSON.stringify([selected, today2(), state2.projectError, project, state2.data?.parts]);
    if (signature === lastView) return;
    lastView = signature;
    if (!project) {
      drawerBody.innerHTML = empty2(state2.projectError || "\uB85C\uB4DC\uB9F5\uC744 \uBD88\uB7EC\uC624\uB294 \uC911\uC774\uC5D0\uC694.");
      return;
    }
    const { milestones, tasks, milestoneHistory } = project;
    const chosen = milestones.find((m) => m.id === selected) || nextMilestone(milestones, today2()) || milestones[0];
    selected = chosen?.id || "";
    const manager = state2.data.viewer.manager;
    const related = chosen ? scopeTasks(chosen) : [];
    const linked = related.filter(validTask);
    const next = nextMilestone(milestones, today2());
    const groupName2 = (entry) => state2.data.parts.find((part) => part.id === entry)?.name || "\uD30C\uD2B8 \uBBF8\uC9C0\uC815";
    const byPart = [...new Set(linked.map((item) => item.part || ""))].map((part) => `<li><span>${esc2(groupName2(part))}</span><strong>${esc2(percentText(progress(linked.filter((entry) => (entry.part || "") === part))))}</strong></li>`);
    const overdue = linked.filter((item) => matchesDeadline(item, "overdue", today2())).length;
    const lateNote = `<p class="meta">\uBBF8\uC644\uB8CC ${linked.filter((task2) => task2.status !== "\uC644\uB8CC").length}\uAC74 \xB7 \uAE30\uD55C \uCD08\uACFC ${overdue}\uAC74</p>`;
    const audit = manager && chosen ? milestoneHistory.filter((h) => h.milestone_id === chosen.id) : [];
    const auditView = audit.length ? `<details class="milestone-audit"><summary>\uC77C\uC815 \uBCC0\uACBD \uC774\uB825 (${audit.length})</summary><ol>${audit.map((h) => {
      const actor = state2.data.people.find((person) => person.id === h.actor)?.name || h.actor;
      const stamp = new Date(h.happened_at).toLocaleString("ko-KR", { timeZone: "Asia/Seoul" });
      return `<li><span class="meta">${esc2(actor)} \xB7 ${esc2(stamp)}</span>
        <div>${h.before ? esc2(h.before.title) + " \xB7 " + dateTime(h.before.due_on) + " \xB7 " + esc2(outcomes2[h.before.outcome]) + " \u2192 " : ""}
        ${esc2(h.after.title)} \xB7 ${dateTime(h.after.due_on)} \xB7 ${esc2(outcomes2[h.after.outcome])}
        ${h.after.completed_on ? " \xB7 \uC644\uB8CC " + dateTime(h.after.completed_on) : ""}</div>
        ${h.before?.goal !== h.after.goal ? `<p class="meta">\uC0C1\uC138 \uBAA9\uD45C ${h.before?.goal ? esc2(h.before.goal) + " \u2192 " : ""}${esc2(h.after.goal) || "\uBBF8\uB4F1\uB85D"}</p>` : ""}
      </li>`;
    }).join("")}</ol></details>` : "";
    const final = milestones.at(-1);
    const count = (m) => m ? milestoneDue(m) : badge2("\uB0A8\uC740 \uC77C\uC815 \uC5C6\uC74C");
    const restoreTab = drawerBody.querySelector("[data-milestone-select]:focus");
    drawerBody.innerHTML = `<div class="roadmap-dates"><div><span class="meta">\uB2E4\uC74C \uB9C8\uAC10</span> ${next ? esc2(next.title) : ""} ${count(next)}</div>
      <div><span class="meta">\uCD5C\uC885 \uB9C8\uAC10</span> ${final ? esc2(final.title) : ""} ${count(final)}</div></div>
      ${timeline(milestones, true)}
      ${manager ? `<div class="row">${button2("\uB9C8\uC77C\uC2A4\uD1A4 \uB4F1\uB85D", 'data-milestone-edit="new"')}</div>` : ""}
      ${chosen ? `<section class="roadmap-detail"><div class="section-title">
        <div><p class="meta">${chosen.round_no}\uCC28 \uB9C8\uAC10 \xB7 ${dateTime(chosen.due_on)}</p><h3>${esc2(chosen.title)}</h3></div>
        ${manager ? button2("\uC77C\uC815 \uC218\uC815\xB7\uC644\uB8CC \uCC98\uB9AC", `data-milestone-edit="${esc2(chosen.id)}"`) : ""}</div>
        ${chosen.goal ? `<p class="task-note">${esc2(chosen.goal)}</p>` : ""}
        <div class="counts">${badge2(outcomes2[chosen.outcome], outcomeTones[chosen.outcome])}
        ${badge2("\uC5C5\uBB34 \uC644\uB8CC\uC728 " + percentText(progress(linked)))}${chosen.completed_on ? badge2("\uC2E4\uC81C \uC644\uB8CC " + chosen.completed_on) : ""}</div>
        ${lateNote}
        <h4>\uD30C\uD2B8\uBCC4 \uC5C5\uBB34 \uC644\uB8CC\uC728</h4>${byPart.length ? `<ul class="roadmap-parts">${byPart.join("")}</ul>` : empty2("\uC5C5\uBB34 \uBBF8\uB4F1\uB85D")}
        <h4>\uAD00\uB828 \uD0DC\uC2A4\uD06C <span class="meta">${related.length}\uAC74</span></h4>
        ${related.length ? [
      ["\uAE30\uD55C \uCD08\uACFC", (task2) => matchesDeadline(task2, "overdue", today2())],
      ["\uC9C4\uD589 \uC911", (task2) => !matchesDeadline(task2, "overdue", today2()) && task2.status === "\uC9C4\uD589 \uC911"],
      ["\uBBF8\uC644\uB8CC", (task2) => validTask(task2) && !matchesDeadline(task2, "overdue", today2()) && !["\uC9C4\uD589 \uC911", "\uC644\uB8CC"].includes(task2.status)],
      ["\uC644\uB8CC", (task2) => task2.status === "\uC644\uB8CC"],
      ["\uCDE8\uC18C", (task2) => task2.status === "\uCDE8\uC18C"]
    ].map(([title, include]) => {
      const items = related.filter(include);
      return items.length ? `<div class="roadmap-task-group"><h5>${title} \xB7 ${items.length}\uAC74</h5>${itemList2(items, "\uC5C5\uBB34 \uBBF8\uB4F1\uB85D", "due")}</div>` : "";
    }).join("") : empty2("\uC774 \uB9C8\uC77C\uC2A4\uD1A4\uC5D0 \uC9C0\uC815\uB41C \uC5C5\uBB34\uAC00 \uC5C6\uC5B4\uC694.")}
        ${auditView}
      </section>` : empty2("\uB9C8\uC77C\uC2A4\uD1A4\uC744 \uB4F1\uB85D\uD574 \uC8FC\uC138\uC694.")}`;
    if (restoreTab) drawerBody.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
  }
  function show(id) {
    if (id !== "open") selected = id;
    if (!drawer.open) {
      lastView = "";
      drawer.showModal();
    }
    renderDrawer();
  }
  function edit2(id) {
    if (!getState().data.viewer.manager) return;
    const current = data()?.milestones.find((m) => m.id === id);
    if (id !== "new" && !current) return;
    modal2(
      current ? "\uB9C8\uC77C\uC2A4\uD1A4 \uC218\uC815" : "\uB9C8\uC77C\uC2A4\uD1A4 \uB4F1\uB85D",
      field2("\uCC28\uC218 *", input2("round_no", current?.round_no, 'type="number" min="1" max="99" required' + (current ? " readonly" : ""))) + field2("\uC81C\uBAA9 *", input2("title", current?.title, 'maxlength="160" required')) + field2("\uB9C8\uAC10\uC77C *", input2("due_on", current?.due_on, 'type="date" required')) + field2("\uC2E4\uC81C \uC644\uB8CC\uC77C", input2("completed_on", current?.completed_on, `type="date" max="${today2()}"`)) + field2("\uBAA9\uD45C \uB2EC\uC131 \uC5EC\uBD80", select2("outcome", Object.entries(outcomes2).map(([id2, name]) => ({ id: id2, name })), current?.outcome || "pending")) + field2("\uC0C1\uC138 \uBAA9\uD45C", area2("goal", current?.goal, 4e3), true) + '<p class="meta wide">\uBAA9\uD45C \uB2EC\uC131 \uCC98\uB9AC\uB294 \uB4F1\uB85D \uC5C5\uBB34 \uC644\uB8CC\uC728\uACFC \uBCC4\uB3C4\uB85C \uAD00\uB9AC\uD574\uC694.</p>',
      async (values) => {
        const saved = await rpc2("gs_milestone_save", { input: { ...values, id: current?.id, version: current?.version || 0 } });
        selected = saved.id;
        return saved;
      }
    );
  }
  function reset() {
    if (drawer.open) drawer.close();
    selected = "";
    lastView = "";
    drawerBody.replaceChildren();
  }
  document.getElementById("closeRoadmap").addEventListener("click", () => drawer.close());
  return { summary: summary2, show, edit: edit2, renderDrawer, reset, milestoneOptions, taskName, dueBadge };
}

// public/workspace-tools.js
function workInWeek(items, week) {
  return items.filter((item) => item.kind === task && item.week === week && !item.deletedAt);
}
function parseBatch(value) {
  const normalized = value.trim().replace(/\r\n?/g, "\n");
  if (!normalized) return [];
  const separator = /^---[ \t]*$/m;
  const chunks = separator.test(normalized) ? normalized.split(separator) : normalized.split("\n");
  return chunks.filter((chunk) => chunk.trim()).map((chunk) => {
    const [title, ...notes] = chunk.trim().split("\n");
    return { title: title.trim(), note: notes.join("\n").trim() };
  });
}
function initWorkspaceTools(ui) {
  const { rpc: rpc2, esc: esc2, button: button2, field: field2, input: input2, select: select2, area: area2, modal: modal2, getState, today: today2, canEdit: canEdit2, render: render2 } = ui;
  let queue = [], queueError = "";
  const data = () => getState().data;
  const addBatchButton = () => button2("\uC77C\uAD04 \uB4F1\uB85D", 'id="batchCreate"') + button2("\uD0DC\uC2A4\uD06C \uC77C\uAD04 \uC218\uC815", 'id="batchUpdate"');
  const signupButton = (id) => `data-signup="${esc2(id)}"`;
  function signupView() {
    const pending = queue.filter((q) => q.status === "pending").length;
    const rows = queue.map((q) => `<tr><td>${esc2(q.email)}</td><td>${q.confirmed ? "\uC774\uBA54\uC77C \uC778\uC99D \uC644\uB8CC" : "\uC774\uBA54\uC77C \uC778\uC99D \uB300\uAE30"}</td>
      <td>${{ active: "\uD65C\uC131", pending: "\uC2B9\uC778 \uB300\uAE30", rejected: "\uBC18\uB824" }[q.status]}</td><td>${q.status === "active" ? "" : button2(q.status === "rejected" ? "\uB2E4\uC2DC \uC5F4\uAE30" : "\uCC98\uB9AC", signupButton(q.id))}</td></tr>`).join("");
    return ui.panel("\uAC00\uC785 \uC2B9\uC778 \xB7 \uB300\uAE30 " + pending + "\uAC74", queueError ? `<p class="meta">${esc2(queueError)}</p>` : rows ? `<div class="table-wrap"><table><thead><tr><th>\uAC00\uC785 \uC774\uBA54\uC77C</th><th>\uC774\uBA54\uC77C \uC778\uC99D</th><th>\uC0C1\uD0DC</th><th>\uCC98\uB9AC</th></tr></thead><tbody>${rows}</tbody></table></div>` : ui.empty("\uD655\uC778\uD560 \uAC00\uC785 \uC694\uCCAD\uC774 \uC5C6\uC5B4\uC694."));
  }
  let syncId = 0;
  async function loadQueue() {
    const id = ++syncId;
    try {
      const next = await rpc2("gs_signup_queue");
      if (id !== syncId) return;
      if (JSON.stringify(next) !== JSON.stringify(queue) || queueError) {
        queue = next;
        queueError = "";
        render2();
      }
    } catch (error) {
      if (id === syncId && queueError !== error.message) {
        queueError = error.message;
        render2();
      }
    }
  }
  function reset() {
    syncId++;
    queue = [];
    queueError = "";
  }
  function decide(id) {
    const request = queue.find((entry) => entry.id === id);
    if (!request) return;
    const slots = data().people.filter((p) => p.access_role === "member" && !p.active && (!p.email || p.email === request.email.toLowerCase()));
    const decisions = [
      ...request.confirmed && slots.length ? [{ id: "approve", name: "\uD300\uC6D0 \uC790\uB9AC \uC5F0\uACB0 \uBC0F \uC2B9\uC778" }] : [],
      ...request.status === "pending" ? [{ id: "reject", name: "\uBC18\uB824" }] : []
    ];
    modal2(
      "\uAC00\uC785 \uC694\uCCAD \uCC98\uB9AC",
      `<p class="wide">${esc2(request.email)} \xB7 ${request.confirmed ? "\uC774\uBA54\uC77C \uC778\uC99D \uC644\uB8CC" : "\uC774\uBA54\uC77C \uC778\uC99D \uB300\uAE30"}</p>` + (!slots.length ? '<p class="meta wide">\uC5F0\uACB0 \uAC00\uB2A5\uD55C \uD300\uC6D0 \uC790\uB9AC\uAC00 \uC5C6\uC5B4\uC694. \uD300\uC6D0 \uC124\uC815\uC744 \uD655\uC778\uD574 \uC8FC\uC138\uC694.</p>' : "") + (decisions.length ? field2("\uCC98\uB9AC", select2("decision", decisions, decisions[0].id), true) + (slots.length ? field2("\uD300\uC6D0 \uC790\uB9AC", select2("slot", slots, "", "\uC120\uD0DD"), true) : "") : ""),
      decisions.length ? (values) => {
        const slot = slots.find((entry) => entry.id === values.slot);
        if (values.decision === "approve" && !slot) throw Error("\uD300\uC6D0 \uC790\uB9AC\uB97C \uC120\uD0DD\uD574 \uC8FC\uC138\uC694.");
        return rpc2("gs_signup_decide", { input: { user_id: id, decision: values.decision, slot: slot?.id, version: slot?.version } });
      } : null
    );
  }
  function batchCreate() {
    const { week, filters, screen } = getState();
    const { parts, people, items } = data();
    const milestoneOptions = ui.milestoneOptions();
    const defaultWeek = filters.scope === "unassigned" ? "" : week;
    const known = [...items, ...getState().project?.tasks || []];
    const team = screen === "people";
    function initial(values = {}) {
      modal2(
        "\uD0DC\uC2A4\uD06C \uC77C\uAD04 \uB4F1\uB85D",
        field2("\uAE30\uC900 \uC8FC (\uBE44\uC6B0\uBA74 \uBBF8\uBC30\uC815)", input2("week", values.week ?? defaultWeek, 'type="date"')) + (milestoneOptions.length ? field2("\uACF5\uD1B5 \uBAA9\uD45C \uB9C8\uC77C\uC2A4\uD1A4", select2("milestoneId", milestoneOptions, values.milestoneId, "\uBBF8\uC9C0\uC815")) : "") + field2("\uACF5\uD1B5 \uC5C5\uBB34 \uC720\uD615", select2("workType", ["\uAC1C\uBC1C", "\uC6B4\uC601"], values.workType || "\uAC1C\uBC1C")) + field2("\uACF5\uD1B5 \uB2F4\uB2F9 \uD30C\uD2B8", select2("part", parts, values.part ?? (team ? filters.cross : filters.group), "\uBBF8\uC9C0\uC815")) + field2("\uACF5\uD1B5 \uB2F4\uB2F9 \uD300\uC6D0", select2("person", people, values.person ?? (team ? filters.group : filters.cross), "\uBBF8\uC9C0\uC815")) + field2("\uACF5\uD1B5 \uC5C5\uBB34 \uBD84\uB958", select2("category", ui.categories, values.category || "\uAC1C\uBC1C")) + field2("\uACF5\uD1B5 \uC6B0\uC120\uC21C\uC704", select2("priority", ui.priorities, values.priority || "\uBBF8\uC9C0\uC815")) + '<p class="meta wide">\uD55C \uC904\uC5D0 \uC81C\uBAA9 \uD558\uB098\uC529 \uC801\uC5B4 \uC8FC\uC138\uC694. \uC124\uBA85\uB3C4 \uD568\uAED8 \uB123\uC744 \uB54C\uB294 \uC81C\uBAA9 \uB2E4\uC74C \uC904\uBD80\uD130 \uC801\uACE0, \uD0DC\uC2A4\uD06C \uC0AC\uC774\uC5D0 ---\uB97C \uD55C \uC904\uC5D0 \uB2E8\uB3C5\uC73C\uB85C \uB123\uC5B4 \uC8FC\uC138\uC694.</p>' + field2("\uC81C\uBAA9 \uBC0F \uC5C5\uBB34 \uC124\uBA85 *", area2("bulk", values.bulk, 65e3).replace("<textarea ", "<textarea required "), true),
        (draft) => {
          const entries = parseBatch(draft.bulk);
          if (!entries.length || entries.length > 50) throw Error("\uD0DC\uC2A4\uD06C\uB97C 1~50\uAC1C \uC785\uB825\uD574 \uC8FC\uC138\uC694.");
          if (entries.some((e) => e.title.length > 160 || e.note.length > 12e3)) throw Error("\uC81C\uBAA9 160\uC790, \uC124\uBA85 12,000\uC790\uAE4C\uC9C0 \uC785\uB825\uD560 \uC218 \uC788\uC5B4\uC694.");
          preview(draft, entries);
          return null;
        },
        "\uBBF8\uB9AC\uBCF4\uAE30"
      );
    }
    function preview(draft, entries) {
      const token = crypto.randomUUID();
      const chosenWeek = draft.week ? monday(draft.week) : null;
      const existing = new Set(workInWeek(known, chosenWeek).filter((p) => (p.part || "") === (draft.part || "") && (p.person || "") === (draft.person || "")).map((p) => p.title.trim().toLocaleLowerCase()));
      modal2(
        "\uC77C\uAD04 \uB4F1\uB85D \uBBF8\uB9AC\uBCF4\uAE30",
        `<p class="meta wide">${entries.length}\uAC74 \xB7 \uAE30\uC900 \uC8FC ${esc2(chosenWeek || "\uBBF8\uBC30\uC815")} \xB7 \uAC01 \uC81C\uBAA9\uACFC \uC124\uBA85\uC744 \uC218\uC815\uD560 \uC218 \uC788\uC5B4\uC694.</p>` + entries.map((entry, i2) => field2(i2 + 1 + "\uBC88\uC9F8 \uC81C\uBAA9 *", input2("title" + i2, entry.title, 'required maxlength="160"'), true) + field2("\uC5C5\uBB34 \uC124\uBA85", area2("note" + i2, entry.note, 12e3), true)).join("") + `<div class="wide">${button2("\uC785\uB825\uC73C\uB85C \uB3CC\uC544\uAC00\uAE30", 'id="batchBack"')}</div>`,
        async (values) => {
          const seen = new Set(existing);
          const rows = entries.map((_, i2) => {
            const title = values["title" + i2].trim();
            const key = title.toLocaleLowerCase();
            if (!title || seen.has(key)) throw Error(i2 + 1 + "\uBC88\uC9F8 \uC81C\uBAA9\uC744 \uD655\uC778\uD574 \uC8FC\uC138\uC694. \uAC19\uC740 \uC8FC\xB7\uD30C\uD2B8\xB7\uB2F4\uB2F9\uC790\uC5D0 \uC911\uBCF5\uB418\uB294 \uD0DC\uC2A4\uD06C\uAC00 \uC788\uC5B4\uC694.");
            seen.add(key);
            return {
              title,
              note: values["note" + i2],
              week: chosenWeek,
              date: !chosenWeek || monday(today2()) === chosenWeek ? today2() : chosenWeek,
              part: draft.part,
              person: draft.person,
              workType: draft.workType,
              category: draft.category,
              priority: draft.priority,
              milestoneId: draft.milestoneId,
              status: "\uBBF8\uD655\uC815"
            };
          });
          await rpc2("gs_task_batch", { input: { action: "create", request_id: token, entries: rows } });
          return { week: chosenWeek };
        }
      );
      document.getElementById("batchBack").onclick = () => {
        const form = document.getElementById("editorForm");
        const current = entries.map((_, i2) => [form.elements["title" + i2].value, form.elements["note" + i2].value].filter(Boolean).join("\n"));
        initial({ ...draft, bulk: current.join("\n---\n") });
      };
    }
    initial();
  }
  function batchUpdate() {
    const { week, filters, project } = getState();
    const scope = filters.scope || "project";
    const entries = scopedTasks(scope, project?.tasks || [], workInWeek(data().items, week)).filter(canEdit2).sort((a, b) => a.title.localeCompare(b.title, "ko"));
    if (!entries.length) return modal2("\uD0DC\uC2A4\uD06C \uC77C\uAD04 \uC218\uC815", '<p class="wide">\uC774 \uC8FC\uC5D0 \uC218\uC815\uD560 \uC218 \uC788\uB294 \uD0DC\uC2A4\uD06C\uAC00 \uC5C6\uC5B4\uC694.</p>');
    const key = crypto.randomUUID();
    modal2(
      "\uD0DC\uC2A4\uD06C \uD0DC\uC2A4\uD06C \uC77C\uAD04 \uC218\uC815",
      `<p class="meta wide">\uD604\uC7AC \uC870\uD68C \uBC94\uC704\uC5D0\uC11C \uC218\uC815\uD560 \uC218 \uC788\uB294 \uD0DC\uC2A4\uD06C\uB97C \uCD5C\uB300 50\uAC74 \uC120\uD0DD\uD574 \uC8FC\uC138\uC694.</p><fieldset class="wide task-picks"><legend>\uBCC0\uACBD\uD560 \uD0DC\uC2A4\uD06C</legend>${entries.map((e) => `<label><input name="tasks" type="checkbox" value="${esc2(e.id)}"><span>${esc2(e.title)} \xB7 ${esc2(e.status)} \xB7 ${esc2(e.week || "\uC8FC\uCC28 \uBBF8\uBC30\uC815")}</span></label>`).join("")}</fieldset>` + field2("\uC0C8 \uC0C1\uD0DC", select2("status", ui.statuses, "", "\uD604\uC7AC \uC0C1\uD0DC \uC720\uC9C0")) + field2("\uC0C8 \uB2F4\uB2F9\uC790", select2("person", [{ id: "-", name: "\uB2F4\uB2F9 \uC5C6\uC74C" }, ...data().people], "", "\uD604\uC7AC \uB2F4\uB2F9 \uC720\uC9C0")) + (project ? field2("\uC0C8 \uBAA9\uD45C \uB9C8\uC77C\uC2A4\uD1A4", select2(
        "milestoneId",
        [{ id: "-", name: "\uB9C8\uC77C\uC2A4\uD1A4 \uBBF8\uC9C0\uC815" }, ...ui.milestoneOptions()],
        "",
        "\uD604\uC7AC \uB9C8\uC77C\uC2A4\uD1A4 \uC720\uC9C0"
      )) : "") + field2("\uADFC\uAC70 \uBA54\uBAA8 (\uD655\uC815\xB7\uC644\uB8CC\uC5D0 \uD544\uC694\uD560 \uC218 \uC788\uC5B4\uC694)", input2("evidence", "", 'maxlength="500"'), true),
      async (values, form) => {
        const selected = form.getAll("tasks");
        if (!selected.length || selected.length > 50) throw Error("\uD0DC\uC2A4\uD06C\uB97C 1~50\uAC1C \uC120\uD0DD\uD574 \uC8FC\uC138\uC694.");
        if (!values.status && !values.person && !values.milestoneId) throw Error("\uBCC0\uACBD\uD560 \uC0C1\uD0DC, \uB2F4\uB2F9\uC790 \uB610\uB294 \uB9C8\uC77C\uC2A4\uD1A4\uC744 \uC120\uD0DD\uD574 \uC8FC\uC138\uC694.");
        const rows = selected.map((id) => ({
          id,
          version: entries.find((entry) => entry.id === id).version,
          status: values.status,
          person: values.person === "-" ? "" : values.person || void 0,
          evidence: values.evidence,
          milestoneId: values.milestoneId === "-" ? "" : values.milestoneId || void 0
        }));
        await rpc2("gs_task_batch", { input: { action: "update", request_id: key, entries: rows } });
        return {};
      }
    );
  }
  return { addBatchButton, batchCreate, batchUpdate, decide, signupView, loadQueue, reset };
}

// public/app.js
var $ = (id) => document.getElementById(id);
var esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
var today = () => seoulDate();
var dateLabel = (value) => value?.replaceAll("-", ".");
var range = (week) => `${dateLabel(week)} \u2013 ${dateLabel(shift(week, 6)).slice(5)}`;
var find = (items, id) => items.find((item) => id === item.id);
var groupName = (items, id, fallback = "\uBBF8\uC9C0\uC815") => find(items, id)?.name || fallback;
var screens = [
  ["summary", "\uC8FC\uAC04 \uD604\uD669", "\uC8FC\uAC04 \uC6B4\uC601"],
  ["parts", "\uD30C\uD2B8\uBCC4 \uBCF4\uB4DC"],
  ["people", "\uD300\uC6D0\uBCC4 \uC5C5\uBB34"],
  ["issues", "\uBBF8\uD574\uACB0 \uC774\uC288"],
  ["collab", "\uD611\uC5C5 \uD655\uC778"],
  ["priorities", priorityKind],
  ["compare", "\uC9C0\uB09C\uC8FC \uBE44\uAD50"],
  ["finance", "\uC608\uC0B0\xB7\uD68C\uACC4 \uAD00\uB9AC", "\uD68C\uACC4"],
  ["daily", "\uB370\uC77C\uB9AC \uC2A4\uD06C\uB7FC", "\uAE30\uB85D \uBC0F \uC124\uC815"],
  ["sources", "\uD68C\uC758\uB85D"],
  ["archive", "\uBCF4\uAD00\uD568"],
  ["settings", "\uD300\xB7\uD30C\uD2B8 \uC124\uC815"]
];
var navGroups = { "\uC8FC\uAC04 \uC6B4\uC601": "01 / OPERATIONS", "\uD68C\uACC4": "02 / FINANCE", "\uAE30\uB85D \uBC0F \uC124\uC815": "03 / WORKSPACE" };
var iconPaths = {
  summary: "M3 3h5v5H3z M12 3h5v5h-5z M3 12h5v5H3z M12 12h5v5h-5z",
  parts: "M3 4h14v12H3z M8 4v12 M8 9h9",
  people: "M7 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z M2 17v-2.5a5 5 0 0 1 10 0V17 M14 4a2.5 2.5 0 0 1 0 5 M15 11a4 4 0 0 1 3 4v2",
  issues: "m10 2 8 8-8 8-8-8z M10 6v5 m0 3v.1",
  collab: "M2 10h5m6 0h5M4 8l-2 2 2 2m12-4 2 2-2 2 M7 7h6v6H7z",
  priorities: "M3 5l1.5 1.5L7 4m2 2h8M3 10l1.5 1.5L7 9m2 2h8M3 15l1.5 1.5L7 14m2 2h8",
  compare: "M3 7h14l-3-3 M17 13H3l3 3",
  finance: "M3 4h14v12H3z M7 12V9m3 3V7m3 5V8",
  daily: "M3 14h14M4 17h12 M6 12a4 4 0 0 1 8 0M10 3v3 M3 7l2 2m12-2-2 2",
  sources: "M5 3h8l2 2v12H5z M8 8h4m-4 3h4m-4 3h4",
  archive: "M3 3h14v4H3z M4.5 7v10h11V7 M8 10h4",
  settings: "M4 5h12M4 10h12M4 15h12 M8 3v4m4 1v4m-4 1v4",
  duplicate: "M7 7h10v10H7z M4 13H3V3h10v1",
  history: "M3 9a7 7 0 1 1 1.5 5.5M3 5v4h4m3-3v4l2.5 2",
  edit: "M4 13.5 13.5 4 16 6.5 6.5 16 3 17z M11.5 6l2.5 2.5",
  done: "m4 10 4 4 8-8",
  progress: "M10 3a7 7 0 1 0 7 7 M10 6v4l3 2",
  late: "M10 3 2.5 16h15z M10 8v3 m0 2.5v.1"
};
var icon = (name) => `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${iconPaths[name]}"/></svg>`;
var screenKinds = { summary: "\uC8FC\uAC04 \uC694\uC57D", issues: "\uBBF8\uD574\uACB0 \uC774\uC288", collab: "\uD611\uC5C5 \uD655\uC778", priorities: priorityKind, sources: "\uD68C\uC758\uB85D" };
var state = {
  week: monday(today()),
  screen: "summary",
  data: null,
  project: null,
  projectError: "",
  scrumData: null,
  scrumError: "",
  renderedDate: "",
  loading: false,
  needsRender: false,
  filters: {},
  request: 0
};
var taskStatuses = [...statuses, "\uCDE8\uC18C"];
var expandedTasks = /* @__PURE__ */ new Set();
var taskScopes = [
  { id: "project", name: "\uD504\uB85C\uC81D\uD2B8 \uC804\uCCB4" },
  { id: "week", name: "\uC120\uD0DD \uC8FC\uAC04" },
  { id: "unfinished", name: "\uC804\uCCB4 \uBBF8\uC644\uB8CC" },
  { id: "unassigned", name: "\uC8FC\uCC28 \uBBF8\uBC30\uC815 \uC5C5\uBB34" }
];
var taskSorts = [
  { id: "due", name: "\uB9C8\uAC10\uC77C \uC784\uBC15\uC21C" },
  { id: "priority", name: "\uC6B0\uC120\uC21C\uC704\uC21C" },
  { id: "created", name: "\uCD5C\uADFC \uB4F1\uB85D\uC21C" },
  { id: "updated", name: "\uCD5C\uADFC \uC218\uC815\uC21C" }
];
var badgeStyles = { "\uC644\uB8CC": "good", "\uD655\uC815": "good", "\uC9C4\uD589 \uC911": "active", "\uC9C0\uC5F0": "late", "\uBCF4\uB958": "wait", "\uBBF8\uD655\uC815": "draft", "\uCDE8\uC18C": "draft" };
var button = (label, attrs = "", style = "small", iconName = "") => `<button type="button" class="${style}${iconName ? " icon-button" : ""}" ${attrs}>${iconName ? icon(iconName) : ""}${esc(label)}</button>`;
var add = (kind, attrs = "", name = "\uCD94\uAC00") => button(`\uFF0B ${name}`, `data-add="${esc(kind)}" ${attrs}`);
var open = (screen, name = "\uC804\uCCB4 \uBCF4\uAE30") => button(name, `data-go="${screen}"`, "small ghost");
var badge = (text, tone = "") => `<span class="chip ${tone}">${esc(text)}</span>`;
var empty = (text) => `<p class="empty">${esc(text)}</p>`;
var panelActions = (controls) => controls ? `<div class="panel-actions">${controls}</div>` : "";
var panel = (title, body, controls = "") => `<section class="panel">
  <div class="section-title"><h2>${esc(title)}</h2>${panelActions(controls)}</div>${body}</section>`;
function weekMap() {
  const dates = Array.from({ length: 7 }, (_, day) => shift(state.week, day));
  const current = today();
  const labels2 = ["\uC6D4", "\uD654", "\uC218", "\uBAA9", "\uAE08", "\uD1A0", "\uC77C"];
  return `<div class="week-map" aria-label="\uC120\uD0DD\uD55C \uC8FC\uC758 \uD55C\uAD6D \uC2DC\uAC04 \uB2EC\uB825">
    <div class="week-map-heading"><span>WEEK TIMELINE</span><span>KST</span></div>
    <svg class="week-map-drawing" viewBox="0 0 420 84" preserveAspectRatio="none" fill="none" aria-hidden="true">
      <path class="map-outline" d="M.5 10V.5H420V10 M.5 73v10.5H420V73 M18 24h76l22-15h70m41 0h68l24 15h83 M17 64h91l16 12h53m70 0h49l16-12h90"/>
      <path class="map-secondary" d="M30 42v-9h52l22 9h260l26-10m-360 10v11h62l22-11m196 0 22 11h58"/>
      <path class="map-main" d="M8 42H412 M8 32v20m404-20v20"/>
    </svg>
    <ol class="week-days">${dates.map((date, day) => `<li ${date === current ? 'aria-current="date"' : ""}><span>${labels2[day]}</span><i aria-hidden="true"></i><time datetime="${date}">${date.slice(8)}</time></li>`).join("")}</ol>
  </div>`;
}
function hero(title, desc, large = false, period = range(state.week)) {
  if (large) return `<section class="hero large"><div class="weekly-brief">
    <div class="section-code">WEEKLY OPERATIONS</div><h1>${esc(title)}</h1><p>${esc(desc)}</p>
    <p class="week-range">${range(state.week)}</p>
  </div>${weekMap()}</section>`;
  const code = state.screen === "people" ? '<div class="section-code">TEAM TASKS</div>' : "";
  return `<section class="hero">${code}<p class="kicker">${esc(period)}</p><h1>${esc(title)}</h1><p>${esc(desc)}</p></section>`;
}
var grid = (...panels) => `<div class="grid">${panels.join("")}</div>`;
var byKind = (items, kind) => items.filter((item) => item.kind === kind);
var outstanding = (items) => items.filter((item) => !["\uD655\uC815", "\uC644\uB8CC"].includes(item.status));
var previousWeek = () => shift(state.week, -7);
var taskCount = (items, status) => items.filter((x2) => x2.status === status).length;
var isManager = () => state.data?.viewer?.manager;
var nameOf = (id) => groupName(state.data.people, id, "\uBBF8\uAE30\uB85D");
var timeOf = (value) => value ? new Date(value).toLocaleString("ko-KR", { timeZone: "Asia/Seoul" }) : "\uBBF8\uAE30\uB85D";
var typeOf = taskType;
var lookupRecord = (id) => find(state.data.items, id) || find(state.project?.tasks || [], id) || find(state.project?.records || [], id);
var unclosed = (item) => !["\uD655\uC815", "\uC644\uB8CC", "\uCDE8\uC18C"].includes(item.status);
var assigned = (item, id) => item.person === id || item.coowners?.includes(id);
var canEdit = (item) => isManager() || item.createdBy === state.data.viewer.id || item.kind === task && assigned(item, state.data.viewer.id);
var roleName = { owner: "\uC18C\uC720\uC790", admin: "\uACF5\uB3D9 \uAD00\uB9AC\uC790", member: "\uD300\uC6D0" };
var scrum = {
  "\uC624\uC804 \uC2A4\uD06C\uB7FC": { goal: "\uAE08\uC77C \uC791\uC5C5 \uBAA9\uD45C", planned: "\uC608\uC815 \uC5C5\uBB34", schedule: "\uC608\uC0C1 \uC77C\uC815", coordination: "\uD611\uC5C5 \uBC0F \uD655\uC778 \uD544\uC694 \uC0AC\uD56D" },
  "\uC800\uB141 \uC2A4\uD06C\uB7FC": { done: "\uAE08\uC77C \uC644\uB8CC \uC5C5\uBB34", ongoing: "\uC9C4\uD589 \uC911\uC778 \uC5C5\uBB34", delayReason: "\uBBF8\uC644\uB8CC \uBC0F \uC9C0\uC5F0 \uC0AC\uC720", incidents: "\uBC1C\uC0DD\uD55C \uC774\uC288", nextPlan: "\uB2E4\uC74C \uC791\uC5C5 \uACC4\uD68D" }
};
async function api(path, body) {
  if (path.startsWith("/api/workspace")) return rpc("gs_snapshot", { week_start: path.split("week=")[1] });
  if (path === "/api/records") return rpc("gs_save_record", { input: body });
  if (path.startsWith("/api/records/")) return rpc("gs_record", { record_id: decodeURIComponent(path.split("/").at(-1)) });
  if (path === "/api/directory") return rpc("gs_save_directory", { input: body });
}
function updateToday() {
  const date = today();
  const label = $("todayDate");
  if (label.dateTime === date) return;
  label.dateTime = date;
  label.textContent = dateLabel(date);
}
function updateMenu() {
  $("nav").innerHTML = screens.map(([id, title, group]) => {
    const heading = group ? `<div class="nav-title" aria-label="${group}">${navGroups[group]}</div>` : "";
    return heading + `<a class="nav-link" data-go="${id}" href="#${id}" ${state.screen === id ? 'aria-current="page"' : ""}>
      <span class="nav-icon" aria-hidden="true">${icon(id)}</span>${title}</a>`;
  }).join("");
  $("crumb").textContent = screens.find(([id]) => id === state.screen)[1];
  if ($("week").value !== state.week) $("week").value = state.week;
  const end = shift(state.week, 6);
  const offset = state.week.slice(0, 4) === end.slice(0, 4) ? 5 : 0;
  const period = `${dateLabel(state.week).slice(offset)} ~ ${dateLabel(end).slice(offset)}`;
  if ($("weekRange").textContent !== period) $("weekRange").textContent = period;
  updateToday();
  const financeScreen = state.screen === "finance";
  $("new").hidden = financeScreen || state.screen === "daily";
  $("financeAction").hidden = !financeScreen || !finance.ready() || state.loading;
  $("financeAction").innerHTML = $("financeAction").hidden ? "" : finance.toolbar();
  $("weekPicker").hidden = financeScreen;
  $("new").disabled = !state.data || state.loading;
  $("new").textContent = state.screen === "summary" ? "\uFF0B \uD0DC\uC2A4\uD06C \uCD94\uAC00" : state.screen === "sources" ? "\uFF0B \uD68C\uC758\uB85D \uCD94\uAC00" : "\uFF0B \uAE30\uB85D \uCD94\uAC00";
}
var usesScrum = () => ["summary", "daily", "sources", "archive"].includes(state.screen);
async function refresh(showLoading = false, forceRender = false) {
  const request = ++state.request;
  if (showLoading) {
    state.loading = true;
    $("view").setAttribute("aria-busy", "true");
    $("view").innerHTML = '<div class="loading">\uACF5\uC720 \uAE30\uB85D\uC744 \uBD88\uB7EC\uC624\uB294 \uC911\uC774\uC5D0\uC694.</div>';
    updateMenu();
  }
  try {
    const [data, portfolio, scrumSnapshot] = await Promise.all([
      api(`/api/workspace?week=${state.week}`),
      rpc("gs_project_snapshot").then((data2) => ({ data: data2 })).catch((error) => ({ error })),
      usesScrum() ? rpc("gs_scrum_snapshot").then((data2) => ({ data: data2 })).catch((error) => ({ error })) : null
    ]);
    if (request !== state.request) return;
    const workspaceChanged = JSON.stringify(data) !== JSON.stringify(state.data);
    const projectError = portfolio.error ? portfolio.error.code === "PGRST202" ? "\uB9C8\uC774\uADF8\uB808\uC774\uC158 008 \uC801\uC6A9 \uD6C4 \uD504\uB85C\uC81D\uD2B8 \uC804\uCCB4 \uAE30\uB85D\uC744 \uC870\uD68C\uD560 \uC218 \uC788\uC5B4\uC694." : portfolio.error.message : "";
    const projectChanged = !portfolio.error && JSON.stringify(portfolio.data) !== JSON.stringify(state.project) || projectError !== state.projectError;
    if (portfolio.data) state.project = portfolio.data;
    state.projectError = projectError;
    let scrumChanged = false;
    if (scrumSnapshot) {
      const error = scrumSnapshot.error?.code === "PGRST202" ? "\uB9C8\uC774\uADF8\uB808\uC774\uC158 009 \uC801\uC6A9 \uD6C4 \uB370\uC77C\uB9AC \uC2A4\uD06C\uB7FC\uC744 \uC0AC\uC6A9\uD560 \uC218 \uC788\uC5B4\uC694." : scrumSnapshot.error?.message || "";
      scrumChanged = error !== state.scrumError || scrumSnapshot.data && JSON.stringify(scrumSnapshot.data) !== JSON.stringify(state.scrumData);
      if (scrumSnapshot.data) state.scrumData = scrumSnapshot.data;
      state.scrumError = error;
    }
    state.data = data;
    state.loading = false;
    const drafting = $("editor").open || document.activeElement?.closest("#view input,#view textarea,#view select");
    state.needsRender ||= workspaceChanged || projectChanged || scrumChanged || state.renderedDate !== today();
    if (showLoading || forceRender || state.needsRender && !drafting) render();
    $("boot").hidden = true;
    $("authView").hidden = true;
    $("workspace").hidden = false;
    if (showLoading || forceRender || !drafting) {
      if (state.screen === "finance") await finance.load(showLoading || forceRender);
      if (state.screen === "settings" && isManager()) await workspaceTools.loadQueue();
    }
  } catch (error) {
    if (request !== state.request) return;
    state.loading = false;
    if (error.code === "42501") {
      state.data = null;
      resetProjectSession();
      finance.reset();
      workspaceTools.reset();
      if ($("editor").open) $("editor").close();
      showAuth("pending");
      return;
    }
    if (showLoading) {
      $("boot").hidden = true;
      $("authView").hidden = true;
      $("workspace").hidden = false;
      state.data = null;
      updateMenu();
      $("view").innerHTML = panel("\uAE30\uB85D\uC744 \uBD88\uB7EC\uC624\uC9C0 \uBABB\uD588\uC5B4\uC694", empty(error.message), button("\uB2E4\uC2DC \uC2DC\uB3C4", 'id="retry"'));
    } else {
      $("notice").textContent = error.message;
    }
  } finally {
    if (request === state.request) $("view").setAttribute("aria-busy", "false");
  }
}
function chooseWeek(week) {
  if (!isDate(week)) return;
  const next = monday(week);
  if (next === state.week) {
    $("week").value = next;
    return;
  }
  state.week = next;
  refresh(true);
}
function itemCard(item, readOnly = false) {
  const { parts, people, refs, taskRefs } = state.data;
  const ref = find(refs, item.source);
  const summary2 = [groupName(parts, item.part, "\uD30C\uD2B8 \uBBF8\uC9C0\uC815"), groupName(people, item.person, "\uB2F4\uB2F9 \uBBF8\uC9C0\uC815")];
  if (item.coowners?.length) summary2.push("\uACF5\uB3D9 \uB2F4\uB2F9 " + item.coowners.map(nameOf).join(", "));
  for (const [label, key] of [["\uC2DC\uC791", "start"], ["\uAE30\uD55C", "due"], ["\uAE30\uB85D", "date"]]) if (item[key]) summary2.push(label + " " + dateLabel(item[key]));
  const link = /^https?:\/\//i.test(item.link || "") ? `<a href="${esc(item.link)}" target="_blank" rel="noopener noreferrer">\uC790\uB8CC \uB9C1\uD06C</a>` : "";
  const openRef = (id, title) => readOnly ? esc(title) : button(title, `data-view-source="${esc(id)}"`, "small ghost");
  const evidence = [
    ref ? openRef(ref.id, ref.kind + " \xB7 " + ref.title) : "",
    link,
    item.evidence ? esc(item.evidence) : "",
    ...(item.relatedTasks || []).filter((id) => id !== item.linkedTaskId).map((id) => openRef(id, find(taskRefs, id)?.title || "\uC5F0\uACB0 \uD0DC\uC2A4\uD06C"))
  ].filter(Boolean);
  const collab = [...(item.collabPeople || []).map(nameOf), ...(item.collabParts || []).map((id) => groupName(parts, id))].join(", ");
  const details = Object.entries(scrum[item.kind] || {}).filter(([key]) => item[key]).map(([key, label]) => `<dt>${label}</dt><dd>${esc(item[key])}</dd>`).join("");
  if (item.linkedTaskId) evidence.push(item.linkedTaskArchived ? esc("\uC5F0\uACB0 \uD0DC\uC2A4\uD06C \xB7 \uBCF4\uAD00\uB428") : openRef(item.linkedTaskId, "\uC5F0\uACB0 \uD0DC\uC2A4\uD06C \xB7 " + item.linkedTaskTitle));
  if (item.sourceSummaryId) evidence.push(item.sourceSummaryArchived ? esc("\uC6D0\uBCF8 \uC8FC\uAC04 \uC694\uC57D \xB7 \uBCF4\uAD00\uB428") : openRef(item.sourceSummaryId, "\uC6D0\uBCF8 \uC8FC\uAC04 \uC694\uC57D \xB7 " + item.sourceSummaryTitle));
  const actions = readOnly ? "" : (item.kind === task ? button("\uBCF5\uC81C", `data-duplicate="${esc(item.id)}"`, "small ghost", "duplicate") : "") + (item.kind === "\uC8FC\uAC04 \uC694\uC57D" && !item.linkedTaskId && canEdit(item) ? button("\uD0DC\uC2A4\uD06C \uB9CC\uB4E4\uAE30\xB7\uC5F0\uACB0", `data-link-summary="${esc(item.id)}"`, "small ghost", "duplicate") : "") + (item.kind === "\uD68C\uC758\uB85D" && canEdit(item) ? button("\uD6C4\uC18D \uD0DC\uC2A4\uD06C", `data-meeting-followup="${esc(item.id)}"`, "small ghost", "duplicate") : "") + button("\uC774\uB825", `data-history="${esc(item.id)}" aria-label="${esc(item.title)} \uC774\uB825"`, "small ghost", "history") + (canEdit(item) ? button("\uC218\uC815", `data-edit="${esc(item.id)}" aria-label="${esc(item.title)} \uC218\uC815"`, "small", "edit") : "");
  const isTask = item.kind === task;
  const milestone = isTask && projectUI.taskName(item.milestoneId);
  const markers = badge(item.status, badgeStyles[item.status]) + badge(item.priority) + (isTask ? badge(typeOf(item)) : "");
  const schedule = isTask ? `<div class="task-deadlines">
    ${!["\uC644\uB8CC", "\uCDE8\uC18C"].includes(item.status) ? projectUI.dueBadge(item.due, item.status) : ""}
    ${badge(milestone || "\uB9C8\uC77C\uC2A4\uD1A4 \uBBF8\uC9C0\uC815")}
    ${!item.week ? badge("\uC8FC\uCC28 \uBBF8\uBC30\uC815") : ""}</div>` : "";
  const body = `${item.kind === "\uD68C\uC758\uB85D" ? meetingUI.details(item, readOnly) : item.note ? `<p class="task-note">${esc(item.note)}</p>` : ""}${details ? `<dl class="scrum-entry">${details}</dl>` : ""}
    ${collab ? `<div class="meta">\uD611\uC5C5 \xB7 ${esc(collab)}</div>` : ""}${evidence.length ? `<div class="row meta">${evidence.join(" ")}</div>` : ""}`;
  const content = isTask && !readOnly && body.trim() ? `<details class="task-details" data-task-details-id="${esc(item.id)}" ${expandedTasks.has(item.id) ? "open" : ""}><summary>\uC5C5\uBB34 \uC0C1\uC138</summary>${body}</details>` : body;
  const audit = (label, id, date) => `<span><b>${label}</b> ${esc(nameOf(id))} \xB7 ${esc(timeOf(date))}</span>`;
  return `<article class="item task-record">
    <div class="item-heading"><div><strong class="item-title">${esc(item.title)}</strong><div class="item-markers">${markers}</div></div>
      ${actions ? `<div class="item-actions">${actions}</div>` : ""}</div>
    <div class="meta task-meta">${summary2.map(esc).join(" \xB7 ")}</div>
    ${schedule}${content}
    <footer class="task-audit">${audit("\uC791\uC131", item.createdBy, item.createdAt)}${audit("\uC218\uC815", item.updatedBy, item.updatedAt)}</footer>
  </article>`;
}
function itemList(items, message = "\uB4F1\uB85D\uB41C \uAE30\uB85D\uC774 \uC5C6\uC5B4\uC694.", sort = "priority") {
  if (!items.length) return empty(message);
  const rank = (priority) => priority === "\uBBF8\uC9C0\uC815" || !priorities.includes(priority) ? priorities.length : priorities.indexOf(priority);
  const key = {
    due: (a, b) => (a.due || "9999-12-31").localeCompare(b.due || "9999-12-31"),
    priority: (a, b) => rank(a.priority) - rank(b.priority),
    created: (a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""),
    updated: (a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""),
    newest: (a, b) => recordDate(b).localeCompare(recordDate(a)) || (b.createdAt || "").localeCompare(a.createdAt || ""),
    oldest: (a, b) => recordDate(a).localeCompare(recordDate(b)) || (a.createdAt || "").localeCompare(b.createdAt || "")
  }[sort];
  return [...items].sort((a, b) => key(a, b) || a.title.localeCompare(b.title, "ko")).map((item) => itemCard(item)).join("");
}
function summary(items, old) {
  const tasks = workInWeek(items, state.week).filter(validTask);
  const oldTasks = workInWeek(old, previousWeek()).filter(validTask);
  const issues = byKind(items, "\uBBF8\uD574\uACB0 \uC774\uC288").filter((x2) => !["\uC644\uB8CC", "\uCDE8\uC18C"].includes(x2.status));
  const oldIssues = byKind(old, "\uBBF8\uD574\uACB0 \uC774\uC288").filter((x2) => !["\uC644\uB8CC", "\uCDE8\uC18C"].includes(x2.status));
  const stats = [
    ["\uC644\uB8CC \uD0DC\uC2A4\uD06C", "\uC644\uB8CC", "done", "good"],
    ["\uC9C4\uD589 \uC911 \uD0DC\uC2A4\uD06C", "\uC9C4\uD589 \uC911", "progress", "active"],
    ["\uC9C0\uC5F0 \uD0DC\uC2A4\uD06C", "\uC9C0\uC5F0", "late", "late"],
    ["\uBBF8\uD574\uACB0 \uC774\uC288", "issues", "issues", "wait"]
  ].map(([label, key, iconName, tone]) => {
    const isIssue = key === "issues";
    const count = isIssue ? issues.length : taskCount(tasks, key);
    const delta = count - (isIssue ? oldIssues.length : taskCount(oldTasks, key));
    return `<button type="button" class="stat" ${isIssue ? 'data-weekly-issues="true"' : `data-stat="${key}"`}><span class="stat-label">${label}</span><strong>${count}</strong><span class="stat-icon ${tone}" aria-hidden="true">${icon(iconName)}</span><small>${old.length ? `\uC9C0\uB09C\uC8FC \uB300\uBE44 ${delta > 0 ? "+" : ""}${delta}\uAC74` : "\uC9C0\uB09C\uC8FC \uAE30\uB85D \uC5C6\uC74C"}</small></button>`;
  }).join("");
  const parts = state.data.parts.map(({ id, name }) => `<button type="button" class="small" data-part="${esc(id)}"><strong>${esc(name)}</strong><span>${tasks.filter((x2) => x2.part === id).length}\uAC74</span></button>`).join("");
  return hero("\uC774\uBC88 \uC8FC \uC6B4\uC601 \uD604\uD669", "\uD68C\uC758\uC5D0\uC11C \uD655\uC778\uD560 \uC791\uC5C5, \uACB0\uC815\uACFC \uB2E4\uC74C \uC8FC \uC6B0\uC120\uC21C\uC704\uB97C \uD55C\uACF3\uC5D0 \uBAA8\uC558\uC2B5\uB2C8\uB2E4.", true) + projectUI.summary() + scrumUI.overview() + `<div class="stats">${stats}</div><p class="meta stat-caption">\uC120\uD0DD\uD55C \uC8FC\uC758 \uAC1C\uBC1C\xB7\uC6B4\uC601 \uD0DC\uC2A4\uD06C\uB9CC \uC9D1\uACC4\uD574\uC694.</p>` + grid(
    panel("\uC774\uBC88 \uC8FC \uC694\uC57D", '<p class="meta">\uC8FC\uC694 \uBAA9\uD45C\xB7\uACF5\uC9C0\xB7\uD68C\uC758 \uACB0\uC815 \uC0AC\uD56D\uC744 \uACF5\uC720\uD574\uC694. \uC2E4\uD589\uC774 \uD544\uC694\uD55C \uD56D\uBAA9\uC740 \uD0DC\uC2A4\uD06C\uB85C \uC5F0\uACB0\uD560 \uC218 \uC788\uC5B4\uC694.</p>' + itemList(byKind(items, "\uC8FC\uAC04 \uC694\uC57D"), "\uC694\uC57D\uC744 \uCD94\uAC00\uD574 \uD68C\uC758\uC5D0\uC11C \uACF5\uC720\uD560 \uB0B4\uC6A9\uC744 \uC815\uB9AC\uD574 \uC8FC\uC138\uC694."), add("\uC8FC\uAC04 \uC694\uC57D", "", "\uC694\uC57D \uCD94\uAC00")),
    panel("\uD30C\uD2B8\uBCC4 \uD604\uD669", `<div class="part-list">${parts}</div>`, open("parts", "\uD30C\uD2B8 \uBCF4\uB4DC")),
    panel("\uC8FC\uC694 \uACB0\uC815 \uC0AC\uD56D", itemList(byKind(items, "\uC8FC\uC694 \uACB0\uC815")), add("\uC8FC\uC694 \uACB0\uC815")),
    panel("\uBBF8\uD574\uACB0 \uC774\uC288", itemList(issues), open("issues")),
    panel("\uD611\uC5C5 \uD655\uC778 \uD544\uC694", itemList(outstanding(byKind(items, "\uD611\uC5C5 \uD655\uC778"))), open("collab")),
    panel(priorityKind, itemList(byKind(items, priorityKind)), open("priorities")),
    panel("\uD300\uC6D0\uBCC4 \uD604\uD669", `<div class="part-list">${state.data.people.map(({ id, name }) => `<button type="button" class="small" data-person-filter="${esc(id)}"><strong>${esc(name)}</strong><span>${tasks.filter((x2) => assigned(x2, id)).length}\uAC74</span></button>`).join("")}</div>`, open("people", "\uD300\uC6D0\uBCC4 \uC5C5\uBB34"))
  );
}
function options(items, selected, placeholder) {
  const rows = items.map((value) => typeof value === "string" ? { id: value, name: value } : value);
  return (placeholder ? `<option value="">${esc(placeholder)}</option>` : "") + rows.map(({ id, name }) => `<option value="${esc(id)}" ${id === selected ? "selected" : ""}>${esc(name)}</option>`).join("");
}
var filter = (key, label, items, defaultValue) => `<select aria-label="${label}" data-filter="${key}">${options(
  items,
  state.filters[key] || defaultValue,
  defaultValue ? "" : label
)}</select>`;
var textFilter = (key, label) => `<label>${label}<input type="date" data-filter="${key}" value="${esc(state.filters[key])}"></label>`;
var searchControls = (placeholder) => `<input type="search" id="search" aria-label="${placeholder}" placeholder="${placeholder}" value="${esc(state.filters.q)}"><button class="small">\uAC80\uC0C9</button>${button("\uCD08\uAE30\uD654", 'id="resetFilters"', "small ghost")}`;
var taskBoardScope = () => state.filters.scope || "project";
function boards(items, isPart) {
  const key = isPart ? "part" : "person";
  const groups = isPart ? state.data.parts : state.data.people;
  const f = state.filters;
  const query = (f.q || "").toLocaleLowerCase();
  const scope = taskBoardScope();
  const sort = f.sort || "due";
  const todayDate = today();
  const filtered = scopedTasks(scope, state.project?.tasks || [], workInWeek(items, state.week)).filter((item) => (!f.group || (isPart ? (item.part || "-") === f.group : f.group === "-" ? !item.person && !item.coowners?.length : assigned(item, f.group))) && (!f.cross || (isPart ? f.cross === "-" ? !item.person && !item.coowners?.length : assigned(item, f.cross) : (item.part || "-") === f.cross)) && (!f.workType || typeOf(item) === f.workType) && (!f.status || item.status === f.status) && (!f.priority || item.priority === f.priority) && (!f.category || item.category === f.category) && (!f.milestone || (item.milestoneId || "unassigned") === f.milestone) && (!f.deadline || matchesDeadline(item, f.deadline, todayDate)) && (!query || [item.title, item.note, item.evidence].filter(Boolean).join(" ").toLocaleLowerCase().includes(query)));
  const unassigned = { id: "-", name: isPart ? "\uD30C\uD2B8 \uBBF8\uC9C0\uC815" : "\uB2F4\uB2F9 \uBBF8\uC9C0\uC815" };
  const visible = [...groups, unassigned].filter((group) => !f.group || f.group === group.id);
  const toolbar = `<form id="filterForm" class="toolbar board-filters">
    ${filter("scope", "\uC5C5\uBB34 \uC870\uD68C \uBC94\uC704", taskScopes, scope)}
    ${filter("group", isPart ? "\uC804\uCCB4 \uD30C\uD2B8" : "\uC804\uCCB4 \uD300\uC6D0", [...groups, unassigned])}
    ${filter("cross", isPart ? "\uC804\uCCB4 \uB2F4\uB2F9\uC790" : "\uC804\uCCB4 \uD30C\uD2B8", [...isPart ? state.data.people : state.data.parts, { id: "-", name: "\uBBF8\uC9C0\uC815" }])}
    ${filter("workType", "\uAC1C\uBC1C\xB7\uC6B4\uC601 \uC804\uCCB4", ["\uAC1C\uBC1C", "\uC6B4\uC601"])}${filter("status", "\uC804\uCCB4 \uC0C1\uD0DC", taskStatuses)}
    ${filter("priority", "\uC804\uCCB4 \uC6B0\uC120\uC21C\uC704", priorities)}${filter("category", "\uC804\uCCB4 \uC5C5\uBB34 \uC720\uD615", categories)}
    ${filter("milestone", "\uC804\uCCB4 \uB9C8\uC77C\uC2A4\uD1A4", [{ id: "unassigned", name: "\uB9C8\uC77C\uC2A4\uD1A4 \uBBF8\uC9C0\uC815" }, ...projectUI.milestoneOptions()])}
    ${filter("deadline", "\uC804\uCCB4 \uB9C8\uAC10", [{ id: "soon", name: "\uB9C8\uAC10 \uC784\uBC15" }, { id: "overdue", name: "\uAE30\uD55C \uCD08\uACFC" }, { id: "unset", name: "\uB9C8\uAC10\uC77C \uBBF8\uC815" }])}
    ${filter("sort", "\uC815\uB82C", taskSorts, sort)}${searchControls("\uD0DC\uC2A4\uD06C \uAC80\uC0C9")}
  </form>`;
  const panels = visible.map(({ id, name, position: role }) => {
    const inGroup = (item) => isPart ? (item.part || "-") === id : id === "-" ? !item.person && !item.coowners?.length : assigned(item, id);
    const records = filtered.filter(inGroup);
    const counts = ["\uC644\uB8CC", "\uC9C4\uD589 \uC911", "\uC9C0\uC5F0"].map((value) => badge(`${value} ${taskCount(records, value)}`, badgeStyles[value])).join("");
    const completion = progress((state.project?.tasks || []).filter(inGroup));
    const percent = completion.total ? `\uD504\uB85C\uC81D\uD2B8 \uC5C5\uBB34 \uC644\uB8CC\uC728 ${completion.percent}% \xB7 ${completion.done}/${completion.total}\uAC74` : "\uD504\uB85C\uC81D\uD2B8 \uC5C5\uBB34 \uBBF8\uB4F1\uB85D";
    const controls = (!isPart && id !== "-" ? button("\uC2A4\uD06C\uB7FC", `data-person-scrum="${esc(id)}"`, "small ghost", "sources") : "") + add(task, `data-${key}="${id === "-" ? "" : esc(id)}"`, "\uD0DC\uC2A4\uD06C \uCD94\uAC00");
    const list = isPart ? itemList(records, "\uC870\uAC74\uC5D0 \uB9DE\uB294 \uD0DC\uC2A4\uD06C\uAC00 \uC5C6\uC5B4\uC694.", sort) : ["\uAC1C\uBC1C", "\uC6B4\uC601"].filter((type) => !f.workType || type === f.workType).map((type) => `<section class="board-group"><h3>${type} \uC5C5\uBB34</h3>${itemList(records.filter((item) => typeOf(item) === type), "\uC870\uAC74\uC5D0 \uB9DE\uB294 \uD0DC\uC2A4\uD06C\uAC00 \uC5C6\uC5B4\uC694.", sort)}</section>`).join("");
    return `<section class="panel board-card"><header class="board-heading">
      <div class="section-title"><div class="board-identity"><span class="board-icon">${icon(isPart ? "parts" : "people")}</span>
        <div><h2>${esc(name)}</h2>${role ? `<p class="meta board-role">${esc(role)}</p>` : ""}</div></div>${panelActions(controls)}</div>
      <div class="counts">${counts}${badge(percent)}</div></header><div class="board-list">${list}</div></section>`;
  });
  if (!isPart && !groups.length) panels.unshift(panel("\uD300\uC6D0 \uB4F1\uB85D", empty("\uD300\uC6D0\uC744 \uCD94\uAC00\uD558\uBA74 \uB2F4\uB2F9 \uC5C5\uBB34\uB97C \uC0AC\uB78C\uBCC4\uB85C \uBAA8\uC544 \uBCFC \uC218 \uC788\uC5B4\uC694."), open("settings", "\uD300\uC6D0 \uC124\uC815")));
  const caption = scope === "week" ? range(state.week) : taskScopes.find((entry) => entry.id === scope).name;
  return hero(isPart ? "\uD30C\uD2B8\uBCC4 \uBCF4\uB4DC" : "\uD300\uC6D0\uBCC4 \uB2F4\uB2F9 \uC5C5\uBB34", "\uC870\uD68C \uBC94\uC704\uC640 \uB9C8\uC77C\uC2A4\uD1A4\uC744 \uC120\uD0DD\uD574 \uAC1C\uBC1C\xB7\uC6B4\uC601 \uD0DC\uC2A4\uD06C\uB97C \uD655\uC778\uD569\uB2C8\uB2E4.", false, caption) + toolbar + (scope !== "week" && !state.project ? empty(state.projectError || "\uD504\uB85C\uC81D\uD2B8 \uC5C5\uBB34\uB97C \uBD88\uB7EC\uC624\uB294 \uC911\uC774\uC5D0\uC694.") : "") + `<div class="row task-batch-actions">${workspaceTools.addBatchButton()}
      ${button("\uC0C1\uC138 \uBAA8\uB450 \uD3BC\uCE58\uAE30", 'data-expand-tasks="open"', "small ghost")}${button("\uC0C1\uC138 \uBAA8\uB450 \uC811\uAE30", 'data-expand-tasks="close"', "small ghost")}</div>` + grid(...panels);
}
function compare(current, previous) {
  const oldBySeries = new Map(previous.map((item) => [item.series, item]));
  const newBySeries = new Map(current.map((item) => [item.series, item]));
  const fields = ["title", "kind", "status", "priority", "part", "person", "category", "workType", "start", "due", "note", "evidence", "link", "source", "coowners", "collabPeople", "collabParts", "relatedTasks", "milestoneId"];
  const comparisonLabels = { ...labels, workType: "\uAC1C\uBC1C\xB7\uC6B4\uC601 \uC720\uD615", start: "\uC2DC\uC791\uC77C", coowners: "\uACF5\uB3D9 \uB2F4\uB2F9", collabPeople: "\uD611\uC5C5 \uD300\uC6D0", collabParts: "\uD611\uC5C5 \uD30C\uD2B8", relatedTasks: "\uC5F0\uACB0 \uD0DC\uC2A4\uD06C", milestoneId: "\uBAA9\uD45C \uB9C8\uC77C\uC2A4\uD1A4" };
  const value = (key, val) => Array.isArray(val) ? val.map((id) => key === "collabParts" ? groupName(state.data.parts, id) : key === "relatedTasks" ? find(state.data.taskRefs, id)?.title || "\uC5F0\uACB0 \uD0DC\uC2A4\uD06C" : nameOf(id)).join(", ") || "\uC5C6\uC74C" : key === "milestoneId" ? projectUI.taskName(val) || "\uBBF8\uC9C0\uC815" : key === "part" ? groupName(state.data.parts, val) : key === "person" ? groupName(state.data.people, val) : key === "source" ? find(state.data.refs, val)?.title || "\uC5C6\uC74C" : val || "\uC5C6\uC74C";
  const changed = current.flatMap((item) => {
    const old = oldBySeries.get(item.series);
    if (!old) return [];
    const keys = fields.filter((key) => JSON.stringify(old[key] || "") !== JSON.stringify(item[key] || ""));
    if (!keys.length) return [];
    return [`<article class="item"><div class="row"><strong>${esc(item.title)}</strong><span class="flex"></span>${canEdit(item) ? button("\uC218\uC815", `data-edit="${esc(item.id)}"`, "small ghost") : ""}</div>${keys.map((key) => `<p><span class="meta">${comparisonLabels[key]}</span> ${esc(value(key, old[key]))} \u2192 ${esc(value(key, item[key]))}</p>`).join("")}</article>`];
  });
  const priorOnly = previous.filter((item) => !newBySeries.has(item.series));
  const deltas = state.data.parts.map((part) => {
    const counts = (list) => byKind(list, task).filter((x2) => x2.part === part.id);
    const format = (status) => `${taskCount(counts(previous), status)} \u2192 ${taskCount(counts(current), status)}`;
    return `<tr><th scope="row">${esc(part.name)}</th>${["\uC644\uB8CC", "\uC9C4\uD589 \uC911", "\uC9C0\uC5F0"].map((status) => `<td>${format(status)}</td>`).join("")}</tr>`;
  }).join("");
  return hero("\uC9C0\uB09C\uC8FC \uBE44\uAD50", `${range(previousWeek())}\uC640 \uBE44\uAD50\uD569\uB2C8\uB2E4. \uC774\uC5B4\uC628 \uAE30\uB85D\uC758 \uC0C1\uD0DC\uC640 \uC6B0\uC120\uC21C\uC704 \uBCC0\uACBD\uC744 \uD655\uC778\uD560 \uC218 \uC788\uC5B4\uC694.`) + panel("\uD30C\uD2B8\uBCC4 \uC791\uC5C5 \uAC74\uC218", `<div class="table-wrap"><table><thead><tr><th scope="col">\uD30C\uD2B8</th><th scope="col">\uC644\uB8CC</th><th scope="col">\uC9C4\uD589 \uC911</th><th scope="col">\uC9C0\uC5F0</th></tr></thead><tbody>${deltas}</tbody></table></div>`) + `<div class="compare-grid">${grid(
    panel("\uC774\uC5B4\uC628 \uAE30\uB85D\uC758 \uBCC0\uACBD", changed.join("") || empty("\uC774\uC5B4\uC628 \uAE30\uB85D\uC5D0\uC11C \uBCC0\uACBD\uB41C \uD56D\uBAA9\uC774 \uC5C6\uC5B4\uC694.")),
    panel("\uC774\uBC88 \uC8FC \uC2E0\uADDC \uAE30\uB85D", itemList(current.filter((item) => !oldBySeries.has(item.series)))),
    panel("\uC774\uBC88 \uC8FC\uB85C \uC774\uC5B4\uC624\uC9C0 \uC54A\uC740 \uAE30\uB85D", priorOnly.length ? priorOnly.map((item) => `<div class="item row"><strong>${esc(item.title)}</strong>${badge(item.status, badgeStyles[item.status])}<span class="flex"></span>${canEdit(item) ? button("\uC774\uBC88 \uC8FC\uC5D0 \uC774\uC5B4\uC624\uAE30", `data-carry="${esc(item.id)}"`) : ""}</div>`).join("") : empty("\uC774\uC5B4\uC62C \uC9C0\uB09C\uC8FC \uAE30\uB85D\uC774 \uC5C6\uC5B4\uC694.")),
    panel("\uC9C0\uB09C\uC8FC \uAE30\uB85D", itemList(previous), button("\uC9C0\uB09C\uC8FC \uC5F4\uAE30", `data-week="${previousWeek()}"`))
  )}</div>`;
}
function directory() {
  const manage = (kind, title, label) => panel(title, state.data[kind].map((entry) => {
    const team = kind === "people";
    const detail = team ? [entry.position, entry.operations?.length ? "\uC6B4\uC601 \xB7 " + entry.operations.join(", ") : "", entry.development?.length ? "\uAC1C\uBC1C \xB7 " + entry.development.join(", ") : "", entry.email || (isManager() ? "\uC774\uBA54\uC77C \uBBF8\uB4F1\uB85D" : ""), roleName[entry.access_role], entry.active ? "\uD65C\uC131" : "\uBBF8\uD65C\uC131"].filter(Boolean).join(" / ") : "";
    const allowed = isManager() && (!team || state.data.viewer.role === "owner" || entry.access_role === "member");
    return `<div class="item row"><strong>${esc(entry.name)}</strong><span class="meta">${esc(detail)}</span><span class="flex"></span>${allowed ? button("\uC218\uC815", `data-directory="${kind}" data-id="${esc(entry.id)}" aria-label="${esc(entry.name)} \uC218\uC815"`, "small ghost") : ""}</div>`;
  }).join("") || empty("\uB4F1\uB85D\uB41C \uD56D\uBAA9\uC774 \uC5C6\uC5B4\uC694."), isManager() ? button(`\uFF0B ${label} \uCD94\uAC00`, `data-directory="${kind}"`) : "");
  const settings = isManager() ? panel("\uD504\uB85C\uC81D\uD2B8 \uC124\uC815 \uBC0F \uBC31\uC5C5", empty("\uC8FC\uC694 \uACB0\uC815 \uD655\uC815 \uAD8C\uD55C\uC744 \uC124\uC815\uD558\uACE0 \uC804\uCCB4 \uAE30\uB85D\uC744 JSON\uC73C\uB85C \uB0B4\uB824\uBC1B\uC544\uC694."), `<div class="row">${button("\uD504\uB85C\uC81D\uD2B8 \uC124\uC815", 'id="projectSettings"')}${button("\uC804\uCCB4 JSON \uBC31\uC5C5", 'id="backup"')}${button("\uC99D\uBE59 \uD3EC\uD568 ZIP \uBC31\uC5C5", 'id="backupZip"')}</div>`) : "";
  return hero("\uD300\xB7\uD30C\uD2B8 \uC124\uC815", "\uC9C1\uCC45, \uC6B4\uC601 \uC5ED\uD560, \uAC1C\uBC1C \uB2F4\uB2F9\uACFC \uACC4\uC815 \uAD8C\uD55C\uC744 \uD655\uC778\uD569\uB2C8\uB2E4.") + grid(manage("people", "\uD300\uC6D0\uACFC \uC5ED\uD560", "\uD300\uC6D0"), manage("parts", "\uC5C5\uBB34 \uD30C\uD2B8", "\uD30C\uD2B8")) + (isManager() ? '<div class="signups">' + workspaceTools.signupView() + "</div>" : "") + settings;
}
function archive() {
  const records = state.project?.archived || state.data.archived;
  return hero("\uBCF4\uAD00\uD568", "\uC804\uCCB4 \uAE30\uAC04\uC5D0 \uBCF4\uAD00\uB41C \uAE30\uB85D\uC744 \uC870\uD68C\uD558\uACE0 \uBCF5\uAD6C\uD569\uB2C8\uB2E4.", false, "\uC804\uCCB4 \uB204\uC801 \uAE30\uB85D") + panel("\uBCF4\uAD00\uB41C \uAE30\uB85D", (state.projectError ? empty(state.projectError) : "") + (records.length ? records.map((item) => `<div class="item row"><strong>${esc(item.title)}</strong><span class="meta">${esc(item.kind)} \xB7
        ${esc(dateLabel(item.week) || "\uC8FC\uCC28 \uBBF8\uBC30\uC815")} \xB7 ${esc(timeOf(item.deletedAt))}</span><span class="flex"></span>
        ${button("\uBCF5\uAD6C", `data-restore="${esc(item.id)}"`)}</div>`).join("") : empty("\uBCF4\uAD00\uB41C \uAE30\uB85D\uC774 \uC5C6\uC5B4\uC694."))) + scrumUI.archivePanel();
}
function legacyScrum(current) {
  const f = state.filters;
  const kinds2 = Object.keys(scrum);
  const scope = f.scope || "all";
  const sort = f.sort || "newest";
  const query = (f.q || "").toLocaleLowerCase();
  const records = scope === "week" ? current : state.project?.records || [];
  const shown = records.filter((item) => {
    const date = recordDate(item);
    const matchesText = !query || [item.title, item.note, item.evidence, ...Object.keys(scrum[item.kind] || {}).map((key) => item[key])].filter(Boolean).join(" ").toLocaleLowerCase().includes(query);
    return (!f.scrumPerson || item.person === f.scrumPerson) && (!f.author || item.createdBy === f.author) && (scope !== "period" || (!f.from || date && date >= f.from) && (!f.to || date && date <= f.to)) && matchesText;
  });
  const filters = `<form id="filterForm" class="toolbar record-query">
    ${filter("scope", "\uAE30\uB85D \uC870\uD68C \uBC94\uC704", [{ id: "all", name: "\uC804\uCCB4 \uAE30\uAC04" }, { id: "week", name: "\uC120\uD0DD \uC8FC\uAC04" }, { id: "period", name: "\uAE30\uAC04 \uC9C0\uC815" }], scope)}
    ${scope === "period" ? textFilter("from", "\uC2DC\uC791\uC77C") + textFilter("to", "\uC885\uB8CC\uC77C") : ""}
    ${filter("recordKind", "\uC804\uCCB4 \uAE30\uB85D \uC720\uD615", kinds2)}${filter("author", "\uC804\uCCB4 \uC791\uC131\uC790", state.data.people)}
    ${filter("scrumPerson", "\uC804\uCCB4 \uB2F4\uB2F9 \uD300\uC6D0", state.data.people)}
    ${filter("sort", "\uAE30\uB85D \uC815\uB82C", [{ id: "newest", name: "\uCD5C\uC2E0\uC21C" }, { id: "oldest", name: "\uC624\uB798\uB41C\uC21C" }], sort)}
    ${searchControls("\uC81C\uBAA9\xB7\uBCF8\uBB38 \uAC80\uC0C9")}</form>`;
  const dateError = scope === "period" && f.from && f.to && f.from > f.to;
  return filters + (scope !== "week" && state.projectError ? empty(state.projectError) : "") + (dateError ? empty("\uC885\uB8CC\uC77C\uC744 \uC2DC\uC791\uC77C\uACFC \uAC19\uAC70\uB098 \uC774\uD6C4\uB85C \uC120\uD0DD\uD574 \uC8FC\uC138\uC694.") : grid(...kinds2.filter((kind) => !f.recordKind || kind === f.recordKind).map((kind) => panel(
    kind,
    itemList(byKind(shown, kind), "\uC870\uD68C \uC870\uAC74\uC5D0 \uB9DE\uB294 \uAE30\uB85D\uC774 \uC5C6\uC5B4\uC694.", sort)
  ))));
}
function kindsView(current, screen) {
  const kind = screenKinds[screen];
  const cumulative = ["issues", "collab"].includes(screen);
  const scope = cumulative ? state.filters.scope || "all" : "week";
  const all = byKind(scope === "all" ? state.project?.records || [] : current, kind);
  const views = {
    issues: ["\uBBF8\uD574\uACB0 \uC774\uC288", "\uC9C0\uC5F0 \uC6D0\uC778\uACFC \uB2E4\uC74C \uC870\uCE58, \uB2F4\uB2F9 \uD300\uC6D0\uC744 \uC815\uB9AC\uD569\uB2C8\uB2E4.", all.filter((x2) => !["\uC644\uB8CC", "\uCDE8\uC18C"].includes(x2.status)), "\uD574\uACB0\uB41C \uC774\uC288"],
    collab: ["\uD611\uC5C5 \uD655\uC778 \uD544\uC694", "\uB2E4\uB978 \uD30C\uD2B8\uC758 \uD655\uC778\uC774 \uD544\uC694\uD55C \uD56D\uBAA9\uACFC \uD569\uC758\uB41C \uB0B4\uC6A9\uC744 \uAE30\uB85D\uD569\uB2C8\uB2E4.", all.filter(unclosed), "\uD655\uC778\uB41C \uD56D\uBAA9"],
    priorities: [priorityKind, `\uB300\uC0C1 \uC8FC\uAC04 ${range(shift(state.week, 7))}`, all, ""]
  };
  const [title, desc, pending, closedTitle] = views[screen];
  const closed = all.filter((x2) => !pending.includes(x2));
  const selector = cumulative ? `<form class="toolbar">${filter(
    "scope",
    "\uAE30\uB85D \uC870\uD68C \uBC94\uC704",
    [{ id: "all", name: screen === "issues" ? "\uC804\uCCB4 \uBBF8\uD574\uACB0" : "\uC804\uCCB4 \uAE30\uAC04" }, { id: "week", name: "\uC120\uD0DD \uC8FC\uAC04" }],
    scope
  )}</form>` : "";
  return hero(title, desc, false, scope === "all" ? "\uD504\uB85C\uC81D\uD2B8 \uC804\uCCB4" : range(state.week)) + selector + (scope === "all" && state.projectError ? empty(state.projectError) : "") + panel(title, itemList(pending), add(kind)) + (closedTitle && closed.length && (screen !== "issues" || scope === "week") ? panel(closedTitle, itemList(closed)) : "");
}
function render() {
  updateMenu();
  if (!state.data || state.loading) return;
  const current = state.data.items.filter((x2) => x2.week === state.week);
  const old = state.data.items.filter((x2) => x2.week === previousWeek());
  const views = {
    summary: () => summary(current, old),
    parts: () => boards(current, true),
    people: () => boards(current, false),
    compare: () => compare(current, old),
    settings: directory,
    archive,
    finance: finance.view,
    daily: () => scrumUI.view(() => legacyScrum(current)),
    sources: () => meetingUI.view(current)
  };
  $("projectTitle").textContent = state.data.settings.title;
  $("projectBrand").textContent = state.data.settings.brand;
  document.title = state.data.settings.title + " | Studio Workspace";
  $("viewer").textContent = state.data.viewer.name + " \xB7 " + roleName[state.data.viewer.role];
  const scroll = window.scrollY;
  $("view").innerHTML = views[state.screen]?.() ?? kindsView(current, state.screen);
  if (state.screen === "daily") window.scrollTo(0, scroll);
  state.renderedDate = today();
  state.needsRender = false;
  projectUI.renderDrawer();
}
var field = (title, control, wide = false) => `<label class="${wide ? "wide" : ""}">${esc(title)}${control}</label>`;
var input = (key, value, attrs = "") => `<input name="${esc(key)}" value="${esc(value)}" ${attrs}>`;
var select = (key, list, value, placeholder) => `<select name="${key}">${options(list, value, placeholder)}</select>`;
var submitEditor;
var saving = false;
function modal(title, fields, action, submitLabel = "\uC800\uC7A5") {
  delete $("editor").dataset.design;
  $("modalTitle").textContent = title;
  $("fields").innerHTML = fields;
  $("editorError").hidden = true;
  $("editor").querySelector(".dialog-actions").hidden = !action;
  submitEditor = action;
  $("save").textContent = submitLabel;
  $("save").classList.toggle("finance-danger", ["\uC0AD\uC81C \uD655\uC778", "\uC601\uAD6C \uC0AD\uC81C", "\uC99D\uBE59 \uC0AD\uC81C \uD655\uC778"].includes(submitLabel));
  if (!$("editor").open) $("editor").showModal();
  $("fields").querySelector("input,select")?.focus();
}
var check = (key, active, disabled = false) => `<input type="checkbox" name="${key}" ${active ? "checked" : ""} ${disabled ? "disabled" : ""}>`;
var multiple = (key, entries, values = []) => `<select name="${key}" multiple>${entries.map((x2) => `<option value="${esc(x2.id)}" ${values.includes(x2.id) ? "selected" : ""}>${esc(x2.name)}</option>`).join("")}</select>`;
var area = (key, value, max = 2e3) => `<textarea name="${key}" maxlength="${max}">${esc(value)}</textarea>`;
var multiKeys = ["coowners", "collabPeople", "collabParts", "relatedTasks"];
var listNames = (value) => (value || "").split(/[,\n]/).map((x2) => x2.trim()).filter(Boolean);
function edit(item = {}, mode = "new", origin) {
  const boardPart = state.screen === "parts" ? state.filters.group : state.screen === "people" ? state.filters.cross : "";
  const boardPerson = state.screen === "people" ? state.filters.group : state.screen === "parts" ? state.filters.cross : "";
  const kind = item.kind || screenKinds[state.screen] || task;
  const isScrum = Boolean(scrum[kind]);
  const defaultDate = monday(today()) === state.week ? today() : state.week;
  const x2 = { ...{ kind, week: state.week, date: defaultDate, status: "\uBBF8\uD655\uC815", priority: "\uBBF8\uC9C0\uC815", part: boardPart === "-" ? "" : boardPart, person: boardPerson === "-" ? "" : boardPerson, category: "\uAC1C\uBC1C", workType: "\uAC1C\uBC1C" }, ...item };
  if (mode === "new" && kind === task && state.filters.scope === "unassigned") x2.week = null;
  if (!item.workType && item.category && item.category !== "\uAC1C\uBC1C") x2.workType = "\uC6B4\uC601";
  if (mode === "new" && x2.part === "p7") {
    x2.category = "\uAE30\uD0C0 \uC6B4\uC601";
    x2.workType = "\uC6B4\uC601";
  }
  if (mode === "carry") Object.assign(x2, { week: state.week, date: defaultDate, status: "\uBBF8\uD655\uC815", evidence: "", link: "", source: "" });
  if (mode === "duplicate") Object.assign(x2, {
    week: state.week,
    date: defaultDate,
    status: "\uBBF8\uD655\uC815",
    title: [...x2.title].slice(0, 153).join("") + " (\uBCF5\uC0AC\uBCF8)",
    start: "",
    due: "",
    evidence: "",
    link: "",
    source: ""
  });
  if (isScrum && (!x2.person || !isManager())) x2.person = state.data.viewer.id;
  const refs = state.data.refs.filter((r) => r.id !== x2.id).map((r) => ({ id: r.id, name: `${dateLabel(r.week)} \xB7 ${r.kind} \xB7 ${r.title}` }));
  const taskRefs = state.data.taskRefs.filter((r) => r.id !== x2.id).map((r) => ({ id: r.id, name: `${dateLabel(r.week) || "\uC8FC\uCC28 \uBBF8\uBC30\uC815"} \xB7 ${r.title}` }));
  if (origin) {
    x2.kind = task;
    x2.week = origin.week;
    x2.status = origin.status === "\uC9C4\uD589 \uC911" ? "\uC9C4\uD589 \uC911" : "\uBBF8\uD655\uC815";
    x2.source = "";
    x2.relatedTasks = [];
  }
  const lockedKind = Boolean(origin || x2.linkedTaskId || x2.sourceSummaryId);
  const kindNames = {
    "\uC8FC\uAC04 \uC694\uC57D": "\uC774\uBC88 \uC8FC \uC694\uC57D \xB7 \uBAA9\uD45C\xB7\uACF5\uC9C0\xB7\uACB0\uC815 \uC0AC\uD56D",
    "\uD0DC\uC2A4\uD06C": "\uD0DC\uC2A4\uD06C \xB7 \uC2E4\uC81C \uAC1C\uBC1C\xB7\uC6B4\uC601 \uC5C5\uBB34",
    "\uC624\uC804 \uC2A4\uD06C\uB7FC": "\uC624\uC804 \uC2A4\uD06C\uB7FC \xB7 \uAC1C\uC778 \uC5C5\uBB34 \uACF5\uC720",
    "\uC800\uB141 \uC2A4\uD06C\uB7FC": "\uC800\uB141 \uC2A4\uD06C\uB7FC \xB7 \uAC1C\uC778 \uC5C5\uBB34 \uACF5\uC720"
  };
  const kindOptions = kinds.filter((id) => id !== "\uD68C\uC758\uB85D" && (!scrum[id] || mode === "edit" && id === x2.kind)).map((id) => ({ id, name: kindNames[id] || id }));
  const canArchive = mode === "edit" && (isManager() || x2.createdBy === state.data.viewer.id);
  modal(
    origin ? "\uC8FC\uAC04 \uC694\uC57D\uC5D0\uC11C \uD0DC\uC2A4\uD06C \uB9CC\uB4E4\uAE30" : mode === "edit" ? "\uAE30\uB85D \uC218\uC815" : mode === "carry" ? "\uC774\uBC88 \uC8FC\uC5D0 \uC774\uC5B4\uC624\uAE30" : mode === "duplicate" ? "\uD0DC\uC2A4\uD06C \uBCF5\uC81C" : kind + " \uCD94\uAC00",
    (mode === "carry" ? '<p class="meta wide">\uC9C0\uB09C\uC8FC \uAE30\uB85D\uACFC \uC5F0\uACB0\uB429\uB2C8\uB2E4. \uC774\uBC88 \uC8FC\uC758 \uC0C1\uD0DC\uC640 \uADFC\uAC70\uB97C \uC785\uB825\uD574 \uC8FC\uC138\uC694.</p>' : "") + (origin ? `<p class="meta wide">\uC6D0\uBCF8 \uC694\uC57D \xB7 ${esc(origin.title)}<br>\uC81C\uBAA9, \uB0B4\uC6A9, \uB2F4\uB2F9\uC790\uC640 \uC77C\uC815\uC744 \uAC00\uC838\uC654\uC5B4\uC694. \uC800\uC7A5\uD558\uBA74 \uC6D0\uBCF8\uC5D0 \uD0DC\uC2A4\uD06C\uAC00 \uC5F0\uACB0\uB429\uB2C8\uB2E4.</p>` : "") + field("\uC81C\uBAA9 *", input("title", x2.title, 'required maxlength="160"'), true) + field("\uAE30\uB85D \uC720\uD615", select("kind", kindOptions, x2.kind).replace("<select ", lockedKind ? "<select disabled " : "<select ")) + field("\uAE30\uC900 \uC8FC (\uC6D4\uC694\uC77C)", input("week", x2.week, `type="date" ${origin || mode === "carry" ? "readonly" : ""}`)) + `<div class="wide"><p class="meta" id="recordKindHint"></p></div>` + field("\uC0C1\uD0DC", select("status", taskStatuses, x2.status)) + `<div id="taskMilestoneField">${state.project ? field("\uBAA9\uD45C \uB9C8\uC77C\uC2A4\uD1A4", select("milestoneId", projectUI.milestoneOptions(), x2.milestoneId, "\uBBF8\uC9C0\uC815")) : ""}</div>` + field("\uC5C5\uBB34 \uC720\uD615", select("workType", ["\uAC1C\uBC1C", "\uC6B4\uC601"], x2.workType)) + field("\uB2F4\uB2F9 \uD30C\uD2B8 \xB7 \uC120\uD0DD", select("part", state.data.parts, x2.part, "\uBBF8\uC9C0\uC815")) + field("\uB2F4\uB2F9 \uD300\uC6D0 \xB7 \uC120\uD0DD", select("person", state.data.people, x2.person, "\uBBF8\uC9C0\uC815")) + field("\uC2DC\uC791\uC77C \xB7 \uC120\uD0DD", input("start", x2.start, 'type="date"')) + field("\uBAA9\uD45C \uC644\uB8CC\uC77C \xB7 \uC120\uD0DD", input("due", x2.due, 'type="date"')) + '<div class="wide" id="scrumFields"></div>' + field("\uB0B4\uC6A9 \uBC0F \uB2E4\uC74C \uC870\uCE58 \xB7 \uC120\uD0DD", area("note", x2.note, 12e3), true) + `<details class="wide record-options"><summary>\uC0C1\uC138 \uC124\uC815 \xB7 \uC6B0\uC120\uC21C\uC704, \uD611\uC5C5 \uBC0F \uADFC\uAC70</summary><div class="record-options-grid">
      ${field("\uC6B0\uC120\uC21C\uC704", select("priority", priorities, x2.priority))}
      ${field("\uC5C5\uBB34 \uBD84\uB958", select("category", categories, x2.category))}
      ${field("\uAE30\uB85D\uC77C", input("date", x2.date, 'type="date"'))}
      ${field("\uADFC\uAC70 \uAE30\uB85D", select("source", refs, x2.source, "\uD68C\uC758\uB85D\xB7\uC2A4\uD06C\uB7FC\xB7\uD0DC\uC2A4\uD06C \uAE30\uB85D"))}
      ${field("\uACF5\uB3D9 \uB2F4\uB2F9\uC790", multiple("coowners", state.data.people, x2.coowners))}
      ${field("\uD611\uC5C5 \uD544\uC694 \uD300\uC6D0", multiple("collabPeople", state.data.people, x2.collabPeople))}
      ${field("\uD611\uC5C5 \uD544\uC694 \uD30C\uD2B8", multiple("collabParts", state.data.parts, x2.collabParts))}
      ${origin ? "" : field("\uC5F0\uACB0 \uD0DC\uC2A4\uD06C", multiple("relatedTasks", taskRefs, x2.relatedTasks))}
      <p class="meta wide">\uC5EC\uB7EC \uD56D\uBAA9\uC740 Ctrl \uB610\uB294 \u2318 \uD0A4\uB85C \uC120\uD0DD\uD560 \uC218 \uC788\uC5B4\uC694.</p>
      ${field("\uADFC\uAC70 \uBA54\uBAA8", input("evidence", x2.evidence, 'maxlength="500"'), true)}
      ${field("\uAD00\uB828 \uC790\uB8CC \uB9C1\uD06C", input("link", x2.link, 'type="url" maxlength="1000" placeholder="https://"'), true)}
    </div></details>` + (canArchive ? '<div class="wide">' + button("\uBCF4\uAD00\uD568\uC73C\uB85C \uC774\uB3D9", 'id="archiveRecord"') + "</div>" : ""),
    async (values) => {
      values.week = values.week ? monday(values.week) : null;
      if (lockedKind) values.kind = x2.kind;
      if (needsEvidence(values) && !values.source && !values.link && !values.evidence) {
        $("fields").querySelector(".record-options").open = true;
        $("fields").querySelector("[name=evidence]").focus();
        throw Error("\uD655\uC815 \uB610\uB294 \uC644\uB8CC\uC758 \uADFC\uAC70\uB97C \uAE30\uB85D\uD574 \uC8FC\uC138\uC694.");
      }
      if (origin) return rpc("gs_link_weekly_task", { input: { summary_id: origin.id, version: origin.version, task: values } });
      return api("/api/records", { ...values, id: mode === "edit" ? x2.id : void 0, version: mode === "edit" ? x2.version : 0, carryFrom: mode === "carry" ? x2.id : void 0 });
    }
  );
  if (kind === task) $("editor").dataset.design = "task";
  const kindInput = $("fields").querySelector("[name=kind]");
  const personInput = $("fields").querySelector("[name=person]");
  const weekInput = $("fields").querySelector("[name=week]");
  const statusInput = $("fields").querySelector("[name=status]");
  const milestoneField = $("taskMilestoneField");
  function updateScrum() {
    const holder = $("scrumFields");
    const saved = Object.fromEntries([...holder.querySelectorAll("[name]")].map((el) => [el.name, el.value]));
    Object.assign(x2, saved);
    const fields = scrum[kindInput.value] || {};
    const isTask = kindInput.value === task;
    weekInput.required = !isTask || Boolean(origin) || mode === "carry";
    milestoneField.hidden = !isTask || !state.project;
    const milestoneInput = milestoneField.querySelector("select");
    if (milestoneInput) milestoneInput.disabled = !isTask;
    const cancelStatus = Array.from(statusInput.options).find((option) => option.value === "\uCDE8\uC18C");
    cancelStatus.hidden = cancelStatus.disabled = !isTask;
    if (!isTask && statusInput.value === "\uCDE8\uC18C") statusInput.value = "\uBBF8\uD655\uC815";
    $("recordKindHint").textContent = {
      "\uC8FC\uAC04 \uC694\uC57D": "\uBAA9\uD45C, \uACF5\uC9C0\uC640 \uD68C\uC758 \uACB0\uC815 \uC0AC\uD56D\uC744 \uACF5\uC720\uD574\uC694.",
      "\uD0DC\uC2A4\uD06C": weekInput.required ? "\uAC1C\uBC1C\xB7\uC6B4\uC601 \uD0DC\uC2A4\uD06C\uAC00 \uC120\uD0DD \uC8FC\uAC04\uC5D0 \uC9D1\uACC4\uB3FC\uC694." : "\uAE30\uC900 \uC8FC\uB97C \uBE44\uC6B0\uBA74 \uC8FC\uCC28 \uBBF8\uBC30\uC815 \uC5C5\uBB34\uB85C \uC800\uC7A5\uB3FC\uC694.",
      "\uC624\uC804 \uC2A4\uD06C\uB7FC": "\uD300\uC6D0\uBCC4 \uC624\uB298\uC758 \uBAA9\uD45C\uC640 \uC608\uC815 \uC5C5\uBB34\uB97C \uACF5\uC720\uD574\uC694.",
      "\uC800\uB141 \uC2A4\uD06C\uB7FC": "\uD300\uC6D0\uBCC4 \uC644\uB8CC \uC5C5\uBB34\uC640 \uB0A8\uC740 \uC774\uC288\uB97C \uACF5\uC720\uD574\uC694."
    }[kindInput.value] || "";
    if (scrum[kindInput.value]) {
      $("fields").querySelector(".record-options").open = true;
      if (!isManager() || !personInput.value) personInput.value = state.data.viewer.id;
    }
    holder.innerHTML = Object.entries(fields).map(([key, label]) => field(label, area(key, x2[key]), true)).join("");
  }
  kindInput.onchange = updateScrum;
  updateScrum();
  if (canArchive) $("archiveRecord").onclick = async () => {
    if (!window.confirm("\uC774 \uAE30\uB85D\uC744 \uBCF4\uAD00\uD568\uC73C\uB85C \uC62E\uAE38\uAE4C\uC694? \uB098\uC911\uC5D0 \uBCF5\uAD6C\uD560 \uC218 \uC788\uC5B4\uC694.")) return;
    try {
      await rpc("gs_archive_record", { record_id: x2.id, expected: x2.version, restore: false });
      $("editor").close();
      await refresh(false, true);
    } catch (error) {
      showEditorError(error.message);
    }
  };
}
function linkSummary(summary2) {
  const existing = state.data.taskRefs.filter((r) => r.week === summary2.week);
  const previous = (summary2.relatedTasks || []).find((id) => existing.some((r) => r.id === id));
  modal(
    "\uC8FC\uAC04 \uC694\uC57D \xB7 \uD0DC\uC2A4\uD06C \uB9CC\uB4E4\uAE30\xB7\uC5F0\uACB0",
    `<p class="wide"><strong>${esc(summary2.title)}</strong></p>
     <p class="meta wide">\uC694\uC57D \uD55C \uAC74\uC5D0 \uD0DC\uC2A4\uD06C \uD558\uB098\uB97C \uC5F0\uACB0\uD569\uB2C8\uB2E4. \uC694\uC57D\uC740 \uC6D0\uB798 \uC704\uCE58\uC5D0 \uBCF4\uC874\uB3FC\uC694.</p>
     <div class="row wide">${previous ? "" : button("\uC0C8 \uD0DC\uC2A4\uD06C \uB9CC\uB4E4\uAE30", 'id="createFromSummary"', "small primary")}</div>` + (existing.length ? field("\uAC19\uC740 \uC8FC\uC758 \uAE30\uC874 \uD0DC\uC2A4\uD06C", select(
      "task_id",
      existing.map((r) => ({ id: r.id, name: r.title })),
      previous,
      "\uD0DC\uC2A4\uD06C \uC120\uD0DD"
    ).replace("<select ", "<select required "), true) : ""),
    existing.length ? (values) => rpc("gs_link_weekly_task", { input: { summary_id: summary2.id, version: summary2.version, task_id: values.task_id } }) : void 0,
    "\uAE30\uC874 \uD0DC\uC2A4\uD06C \uC5F0\uACB0"
  );
  const create = $("createFromSummary");
  if (create) create.onclick = () => edit({ ...summary2, id: void 0, kind: task }, "from-summary", summary2);
}
function editDirectory(kind, id) {
  const entry = find(state.data[kind], id);
  const person = kind === "people", owner = entry?.access_role === "owner";
  const accessEditable = state.data.viewer.role === "owner" && !owner;
  modal(
    (person ? "\uD300\uC6D0" : "\uD30C\uD2B8") + (entry ? " \uC218\uC815" : " \uCD94\uAC00"),
    field("\uC774\uB984 \uB610\uB294 \uD65C\uB3D9\uBA85", input("name", entry?.name, 'required maxlength="80"'), true) + (person ? field("\uACC4\uC815 \uC774\uBA54\uC77C", input("email", entry?.email, `type="email" maxlength="254" ${owner ? "readonly" : ""}`), true) + field("\uD300 \uB0B4 \uC9C1\uCC45", input("position", entry?.position, 'maxlength="100"')) + field("\uACC4\uC815 \uD65C\uC131\uD654", check("active", entry?.active, owner)) + field("\uD300 \uC6B4\uC601 \uC5ED\uD560", area("operations", entry?.operations?.join(", ")), true) + field("\uAC1C\uBC1C \uB2F4\uB2F9 \uD30C\uD2B8", area("development", entry?.development?.join(", ")), true) + (accessEditable ? field("\uC0AC\uC774\uD2B8 \uAD8C\uD55C", select("access_role", [{ id: "member", name: "\uC77C\uBC18 \uD300\uC6D0" }, { id: "admin", name: "\uACF5\uB3D9 \uAD00\uB9AC\uC790" }], entry?.access_role || "member")) : "") + '<p class="meta wide">\uC5ED\uD560\uC744 \uC5EC\uB7EC \uAC1C \uC9C0\uC815\uD558\uB824\uBA74 \uC27C\uD45C\uB098 \uC904\uBC14\uAFC8\uC73C\uB85C \uAD6C\uBD84\uD574 \uC8FC\uC138\uC694. \uC774\uBA54\uC77C\uC740 \uD300\uC6D0\uC774 \uC778\uC99D\uD55C \uC8FC\uC18C\uC640 \uC77C\uCE58\uD574\uC57C \uD574\uC694.</p>' : ""),
    (values) => api("/api/directory", {
      ...values,
      kind,
      id: entry?.id,
      version: entry?.version || 0,
      ...person ? {
        operations: listNames(values.operations),
        development: listNames(values.development),
        active: owner || values.active === "on",
        access_role: owner ? "owner" : values.access_role || "member"
      } : {}
    })
  );
}
function editSettings() {
  const settings = state.data.settings;
  modal(
    "\uD504\uB85C\uC81D\uD2B8 \uC124\uC815",
    field("\uD504\uB85C\uC81D\uD2B8 \uC774\uB984", input("title", settings.title, 'required maxlength="80"'), true) + field("\uD300 \uC774\uB984", input("brand", settings.brand, 'required maxlength="60"'), true) + field("\uC77C\uBC18 \uD300\uC6D0\uC758 \uC8FC\uC694 \uACB0\uC815 \uD655\uC815 \uD5C8\uC6A9", check("members_confirm_decisions", settings.members_confirm_decisions), true),
    (values) => rpc("gs_save_settings", { input: { ...values, members_confirm_decisions: values.members_confirm_decisions === "on" } })
  );
}
function showEditorError(message) {
  $("editorError").textContent = message;
  $("editorError").hidden = false;
  $("editorError").scrollIntoView({ block: "nearest" });
}
async function exportBackup() {
  const data = await rpc("gs_export");
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "gentle-six-backup-" + today() + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1e3);
}
function readHash() {
  const id = location.hash.slice(1);
  if (screens.some(([screen]) => screen === id)) return id;
  return "summary";
}
function go(screen, filters = {}) {
  state.screen = screen;
  state.filters = filters;
  if (location.hash !== `#${screen}`) history.pushState(null, "", `#${screen}`);
  render();
  loadCurrentExtras();
  document.querySelector("[aria-current=page]")?.scrollIntoView({ block: "nearest", inline: "nearest" });
  window.scrollTo(0, 0);
}
function loadCurrentExtras() {
  if (!state.data) return;
  if (state.screen === "finance") finance.load();
  if (usesScrum() && !state.scrumData && !state.scrumError) refresh();
  if (state.screen === "settings" && isManager()) workspaceTools.loadQueue();
}
window.addEventListener("popstate", () => {
  state.screen = readHash();
  state.filters = {};
  render();
  loadCurrentExtras();
});
document.addEventListener("click", async (event) => {
  const button2 = event.target.closest("button, a");
  if (!button2) return;
  const d = button2.dataset;
  if (d.go) {
    event.preventDefault();
    go(d.go);
    if (d.scrumToday) scrumUI.act("day", today());
    return;
  }
  if (button2.id === "prevWeek") chooseWeek(previousWeek());
  if (button2.id === "nextWeek") chooseWeek(shift(state.week, 7));
  if (button2.id === "retry" || button2.id === "sync") refresh(true);
  if (button2.id === "signOut") {
    await auth.signOut({ scope: "local" });
    return;
  }
  if (!state.data || state.loading) return;
  if (d.scrum) {
    if (saving) return;
    try {
      await scrumUI.act(d.scrum, d.scrumId);
    } catch (error) {
      modal("\uC2A4\uD06C\uB7FC\uC744 \uC5F4\uC9C0 \uBABB\uD588\uC5B4\uC694", `<p class="wide">${esc(error.message)}</p>`);
    }
    return;
  }
  if (d.meetingShared) return meetingUI.linkShared(d.meetingShared);
  if (d.meetingFollowup) return meetingUI.followup(d.meetingFollowup);
  if (d.roadmap || d.milestoneSelect) {
    projectUI.show(d.roadmap || d.milestoneSelect);
    return;
  }
  if (d.milestoneEdit) {
    projectUI.edit(d.milestoneEdit);
    return;
  }
  if (d.milestoneBoard) {
    go("parts", { milestone: d.milestoneBoard });
    return;
  }
  if (d.expandTasks) {
    $("view").querySelectorAll("[data-task-details-id]").forEach((details) => setTaskDetails(details, d.expandTasks === "open"));
    return;
  }
  if (d.finance) {
    if (saving) return;
    try {
      await finance.act(d.finance, d.fid, button2);
    } catch (error) {
      modal("\uD68C\uACC4 \uC791\uC5C5\uC744 \uCC98\uB9AC\uD558\uC9C0 \uBABB\uD588\uC5B4\uC694", `<p class="wide">${esc(error.message)}</p>`);
    }
    return;
  }
  if (button2.id === "batchCreate") return workspaceTools.batchCreate();
  if (button2.id === "batchUpdate") return workspaceTools.batchUpdate();
  if (d.signup && isManager()) return workspaceTools.decide(d.signup);
  if (button2.id === "backupZip" && isManager()) {
    button2.disabled = true;
    try {
      await finance.backup();
    } catch (error) {
      modal("\uBC31\uC5C5 \uC624\uB958", `<p class="wide">${esc(error.message)}</p>`);
    } finally {
      button2.disabled = false;
    }
    return;
  }
  if (d.linkSummary) {
    const item = lookupRecord(d.linkSummary);
    if (item && canEdit(item)) linkSummary(item);
    return;
  }
  if (d.duplicate) {
    const item = lookupRecord(d.duplicate);
    if (item) edit({ ...item, id: void 0, kind: task, sourceSummaryId: void 0 }, "duplicate");
    return;
  }
  if (d.stat) go("parts", { scope: "week", status: d.stat });
  if (d.weeklyIssues) go("issues", { scope: "week" });
  if (d.part && !d.add) go("parts", { scope: "week", group: d.part });
  if (d.personFilter) go("people", { scope: "week", group: d.personFilter });
  if (d.personScrum) go("daily", { scrumPerson: d.personScrum });
  if (button2.id === "projectSettings" && isManager()) editSettings();
  if (button2.id === "backup" && isManager()) {
    try {
      await exportBackup();
    } catch (error) {
      modal("\uBC31\uC5C5 \uC624\uB958", `<p class="wide">${esc(error.message)}</p>`);
    }
  }
  if (d.restore) {
    const item = find(state.project?.archived || state.data.archived, d.restore);
    if (item) try {
      await rpc("gs_archive_record", { record_id: item.id, expected: item.version, restore: true });
      await refresh();
    } catch (error) {
      modal("\uBCF5\uAD6C \uC624\uB958", `<p class="wide">${esc(error.message)}</p>`);
    }
  }
  if (d.week) chooseWeek(d.week);
  if (d.add) edit({ kind: d.add, ...d.part !== void 0 ? { part: d.part } : {}, ...d.person !== void 0 ? { person: d.person } : {} });
  if (d.directory) editDirectory(d.directory, d.id);
  if (d.edit || d.carry) {
    const item = lookupRecord(d.edit || d.carry);
    if (item && canEdit(item)) {
      if (d.edit && item.kind === "\uD68C\uC758\uB85D") meetingUI.edit(item);
      else edit(item, d.edit ? "edit" : "carry");
    }
  }
  if (d.viewSource || d.history) {
    try {
      let historyRow = function(entry) {
        const old = entry.before_payload;
        return `<div class="item"><strong>${esc(label[entry.action])}</strong><div class="meta">${esc(nameOf(entry.actor))} \xB7 ${esc(timeOf(entry.happened_at))}</div>${old ? `<details><summary>\uC774\uC804 \uB0B4\uC6A9</summary><p>${esc([old.title, old.status, old.priority, old.note].filter(Boolean).join(" \xB7 "))}</p><pre>${esc(JSON.stringify(old, null, 2))}</pre></details>` : ""}</div>`;
      };
      const ref = await api("/api/records/" + encodeURIComponent(d.viewSource || d.history));
      const label = { create: "\uCD94\uAC00", edit: "\uC218\uC815", carry: "\uC774\uC6D4", delete: "\uBCF4\uAD00", restore: "\uBCF5\uAD6C", link: "\uD0DC\uC2A4\uD06C \uC5F0\uACB0" };
      if (!$("editor").open) modal(d.history ? "\uBCC0\uACBD \uC774\uB825 \xB7 " + ref.title : ref.title, `<div class="wide ${d.history ? "history-content" : ""}">${d.history ? ref.history.map(historyRow).join("") || empty("\uC774\uC804 \uBCC0\uACBD \uC774\uB825\uC774 \uC5C6\uC5B4\uC694.") : itemCard(ref, true)}</div>`);
    } catch (error) {
      if (!$("editor").open) modal("\uAE30\uB85D\uC744 \uC5F4\uC9C0 \uBABB\uD588\uC5B4\uC694", `<p class="wide">${esc(error.message)}</p>`);
    }
  }
  if (button2.id === "new") {
    if (state.screen === "sources") meetingUI.edit();
    else edit(state.screen === "summary" ? { kind: task } : {});
  }
  if (button2.id === "resetFilters") {
    state.filters = {};
    render();
  }
});
function setTaskDetails(details, open2) {
  const id = details.dataset.taskDetailsId;
  if (open2) expandedTasks.add(id);
  else expandedTasks.delete(id);
  for (const node of document.querySelectorAll(`[data-task-details-id="${CSS.escape(id)}"]`)) {
    if (node.open !== open2) node.open = open2;
  }
}
document.addEventListener("toggle", (event) => {
  scrumUI.track(event);
  if (event.target.dataset?.taskDetailsId) setTaskDetails(event.target, event.target.open);
}, true);
document.addEventListener("change", (event) => {
  if (event.target.id === "week") chooseWeek(event.target.value);
  if (event.target.id === "scrumDate") scrumUI.act("day", event.target.value);
  const key = event.target.dataset.filter;
  if (key) {
    state.filters.q = $("search")?.value.trim() ?? state.filters.q;
    state.filters[key] = event.target.value;
    render();
    document.querySelector(`[data-filter="${key}"]`)?.focus();
  }
});
document.addEventListener("submit", (event) => {
  if (event.target.id === "financeFilter") {
    event.preventDefault();
    try {
      finance.applyFilters(event.target);
    } catch (error) {
      modal("\uAE30\uAC04\uC744 \uD655\uC778\uD574 \uC8FC\uC138\uC694", `<p class="wide">${esc(error.message)}</p>`);
    }
    return;
  }
  if (event.target.id === "scrumSearch") {
    event.preventDefault();
    scrumUI.search(event.target);
    return;
  }
  if (event.target.id !== "filterForm") return;
  event.preventDefault();
  state.filters.q = $("search").value.trim();
  render();
  $("search")?.focus();
});
function close() {
  if (!saving) $("editor").close();
}
$("cancel").onclick = close;
$("closeEditor").onclick = close;
$("editor").addEventListener("cancel", (event) => {
  if (saving) event.preventDefault();
});
$("editorForm").onsubmit = async (event) => {
  event.preventDefault();
  if (saving || !submitEditor) return;
  saving = true;
  $("save").disabled = $("cancel").disabled = $("closeEditor").disabled = true;
  $("editorError").hidden = true;
  try {
    const form = new FormData(event.target, event.submitter);
    const values = Object.fromEntries([...form].filter(([, value]) => typeof value === "string").map(([key, value]) => [key, value.trim()]));
    for (const key of multiKeys) values[key] = form.getAll(key);
    const data = await submitEditor(values, form);
    if (data === null) return;
    $("editor").close();
    $("notice").textContent = "\uAE30\uB85D\uC744 \uC800\uC7A5\uD588\uC5B4\uC694.";
    if (data?.week && data.week !== state.week && !$("roadmap").open && (!["parts", "people", "sources", "daily", "issues", "collab"].includes(state.screen) || state.filters.scope === "week")) chooseWeek(data.week);
    else await refresh(false, true);
  } catch (error) {
    showEditorError(error.message);
  } finally {
    saving = false;
    $("save").disabled = $("cancel").disabled = $("closeEditor").disabled = false;
  }
};
var finance = initFinance({ rpc, esc, button, badge, panel, empty, field, input, select, area, check, modal, getWorkspace: () => state.data, today, render });
var projectUI = initProject({ rpc, esc, badge, button, field, input, select, area, modal, getState: () => state, today, empty, itemList });
var scrumUI = initScrum({ rpc, esc, button, badge, field, input, area, select, modal, empty, panel, getState: () => state, today, render, nameOf, timeOf });
var meetingUI = initMeetings({
  rpc,
  esc,
  button,
  badge,
  field,
  input,
  area,
  select,
  multiple,
  modal,
  empty,
  panel,
  getState: () => state,
  today,
  canEdit,
  itemList,
  nameOf,
  milestoneOptions: projectUI.milestoneOptions,
  priorities,
  lookupRecord,
  hero,
  filter,
  textFilter,
  searchControls
});
var workspaceTools = initWorkspaceTools({
  rpc,
  esc,
  button,
  field,
  input,
  select,
  area,
  modal,
  getState: () => state,
  today,
  canEdit,
  render,
  panel,
  empty,
  categories,
  priorities,
  statuses: taskStatuses,
  milestoneOptions: projectUI.milestoneOptions
});
function resetProjectSession() {
  state.project = null;
  state.projectError = "";
  expandedTasks.clear();
  projectUI.reset();
  state.scrumData = null;
  state.scrumError = "";
  scrumUI.reset();
}
$("pickWeek").addEventListener("click", () => {
  const input2 = $("week");
  try {
    if (typeof input2.showPicker === "function") {
      input2.showPicker();
      return;
    }
  } catch {
  }
  input2.classList.add("week-input-open");
  input2.focus();
});
$("week").addEventListener("blur", (event) => event.target.classList.remove("week-input-open"));
$("editor").addEventListener("close", () => {
  if (!saving && state.data && !$("editor").open) render();
});
var safeToSync = () => !document.hidden && !$("editor").open && !state.loading && state.data && !document.activeElement?.closest("#view input,#view textarea,#view select");
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) updateToday();
  if (safeToSync()) refresh();
});
state.screen = readHash();
var signedIn = null;
auth.onAuthStateChange((event, session) => {
  setTimeout(() => {
    if (event === "PASSWORD_RECOVERY") {
      signedIn = null;
      showAuth("change");
      return;
    }
    if (!session) {
      signedIn = null;
      state.data = null;
      state.request++;
      state.loading = false;
      resetProjectSession();
      finance.reset();
      workspaceTools.reset();
      if ($("editor").open) $("editor").close();
      showAuth();
      return;
    }
    if (!recovering() && signedIn !== session.user.id) {
      signedIn = session.user.id;
      state.data = null;
      resetProjectSession();
      finance.reset();
      workspaceTools.reset();
      refresh(true);
    }
  }, 0);
});
setInterval(() => {
  if (signedIn && !document.hidden) updateToday();
  if (signedIn && safeToSync()) refresh();
}, 2e4);
