(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // node_modules/@capacitor/core/dist/index.js
  var ExceptionCode, CapacitorException, getPlatformId, createCapacitor, initCapacitorGlobal, Capacitor, registerPlugin, WebPlugin, encode, decode, CapacitorCookiesPluginWeb, CapacitorCookies, readBlobAsBase64, normalizeHttpHeaders, buildUrlParams, buildRequestInit, CapacitorHttpPluginWeb, CapacitorHttp, SystemBarsStyle, SystemBarType, SystemBarsPluginWeb, SystemBars;
  var init_dist = __esm({
    "node_modules/@capacitor/core/dist/index.js"() {
      (function(ExceptionCode2) {
        ExceptionCode2["Unimplemented"] = "UNIMPLEMENTED";
        ExceptionCode2["Unavailable"] = "UNAVAILABLE";
      })(ExceptionCode || (ExceptionCode = {}));
      CapacitorException = class extends Error {
        constructor(message, code, data) {
          super(message);
          this.message = message;
          this.code = code;
          this.data = data;
        }
      };
      getPlatformId = (win) => {
        var _a, _b;
        if (win === null || win === void 0 ? void 0 : win.androidBridge) {
          return "android";
        } else if ((_b = (_a = win === null || win === void 0 ? void 0 : win.webkit) === null || _a === void 0 ? void 0 : _a.messageHandlers) === null || _b === void 0 ? void 0 : _b.bridge) {
          return "ios";
        } else {
          return "web";
        }
      };
      createCapacitor = (win) => {
        const capCustomPlatform = win.CapacitorCustomPlatform || null;
        const cap = win.Capacitor || {};
        const Plugins = cap.Plugins = cap.Plugins || {};
        const getPlatform = () => {
          return capCustomPlatform !== null ? capCustomPlatform.name : getPlatformId(win);
        };
        const isNativePlatform = () => getPlatform() !== "web";
        const isPluginAvailable = (pluginName) => {
          const plugin = registeredPlugins.get(pluginName);
          if (plugin === null || plugin === void 0 ? void 0 : plugin.platforms.has(getPlatform())) {
            return true;
          }
          if (getPluginHeader(pluginName)) {
            return true;
          }
          return false;
        };
        const getPluginHeader = (pluginName) => {
          var _a;
          return (_a = cap.PluginHeaders) === null || _a === void 0 ? void 0 : _a.find((h2) => h2.name === pluginName);
        };
        const handleError = (err) => win.console.error(err);
        const registeredPlugins = /* @__PURE__ */ new Map();
        const registerPlugin2 = (pluginName, jsImplementations = {}) => {
          const registeredPlugin = registeredPlugins.get(pluginName);
          if (registeredPlugin) {
            console.warn(`Capacitor plugin "${pluginName}" already registered. Cannot register plugins twice.`);
            return registeredPlugin.proxy;
          }
          const platform = getPlatform();
          const pluginHeader = getPluginHeader(pluginName);
          let jsImplementation;
          const loadPluginImplementation = async () => {
            if (!jsImplementation && platform in jsImplementations) {
              jsImplementation = typeof jsImplementations[platform] === "function" ? jsImplementation = await jsImplementations[platform]() : jsImplementation = jsImplementations[platform];
            } else if (capCustomPlatform !== null && !jsImplementation && "web" in jsImplementations) {
              jsImplementation = typeof jsImplementations["web"] === "function" ? jsImplementation = await jsImplementations["web"]() : jsImplementation = jsImplementations["web"];
            }
            return jsImplementation;
          };
          const createPluginMethod = (impl, prop) => {
            var _a, _b;
            if (pluginHeader) {
              const methodHeader = pluginHeader === null || pluginHeader === void 0 ? void 0 : pluginHeader.methods.find((m) => prop === m.name);
              if (methodHeader) {
                if (methodHeader.rtype === "promise") {
                  return (options) => cap.nativePromise(pluginName, prop.toString(), options);
                } else {
                  return (options, callback) => cap.nativeCallback(pluginName, prop.toString(), options, callback);
                }
              } else if (impl) {
                return (_a = impl[prop]) === null || _a === void 0 ? void 0 : _a.bind(impl);
              }
            } else if (impl) {
              return (_b = impl[prop]) === null || _b === void 0 ? void 0 : _b.bind(impl);
            } else {
              throw new CapacitorException(`"${pluginName}" plugin is not implemented on ${platform}`, ExceptionCode.Unimplemented);
            }
          };
          const createPluginMethodWrapper = (prop) => {
            let remove;
            const wrapper = (...args) => {
              const p = loadPluginImplementation().then((impl) => {
                const fn = createPluginMethod(impl, prop);
                if (fn) {
                  const p2 = fn(...args);
                  remove = p2 === null || p2 === void 0 ? void 0 : p2.remove;
                  return p2;
                } else {
                  throw new CapacitorException(`"${pluginName}.${prop}()" is not implemented on ${platform}`, ExceptionCode.Unimplemented);
                }
              });
              if (prop === "addListener") {
                p.remove = async () => remove();
              }
              return p;
            };
            wrapper.toString = () => `${prop.toString()}() { [capacitor code] }`;
            Object.defineProperty(wrapper, "name", {
              value: prop,
              writable: false,
              configurable: false
            });
            return wrapper;
          };
          const addListener = createPluginMethodWrapper("addListener");
          const removeListener = createPluginMethodWrapper("removeListener");
          const addListenerNative = (eventName, callback) => {
            const call = addListener({ eventName }, callback).then((callbackId) => callbackId);
            const remove = async () => {
              const callbackId = await call;
              await removeListener({
                eventName,
                callbackId
              });
            };
            const p = new Promise((resolve2) => call.then(() => resolve2({ remove })));
            p.remove = async () => {
              console.warn(`Using addListener() without 'await' is deprecated.`);
              await remove();
            };
            return p;
          };
          const proxy = new Proxy({}, {
            get(_, prop) {
              switch (prop) {
                // https://github.com/facebook/react/issues/20030
                case "$$typeof":
                  return void 0;
                case "toJSON":
                  return () => ({});
                case "addListener":
                  return pluginHeader ? addListenerNative : addListener;
                case "removeListener":
                  return removeListener;
                default:
                  return createPluginMethodWrapper(prop);
              }
            }
          });
          Plugins[pluginName] = proxy;
          registeredPlugins.set(pluginName, {
            name: pluginName,
            proxy,
            platforms: /* @__PURE__ */ new Set([...Object.keys(jsImplementations), ...pluginHeader ? [platform] : []])
          });
          return proxy;
        };
        if (!cap.convertFileSrc) {
          cap.convertFileSrc = (filePath) => filePath;
        }
        cap.getPlatform = getPlatform;
        cap.handleError = handleError;
        cap.isNativePlatform = isNativePlatform;
        cap.isPluginAvailable = isPluginAvailable;
        cap.registerPlugin = registerPlugin2;
        cap.Exception = CapacitorException;
        cap.DEBUG = !!cap.DEBUG;
        cap.isLoggingEnabled = !!cap.isLoggingEnabled;
        return cap;
      };
      initCapacitorGlobal = (win) => win.Capacitor = createCapacitor(win);
      Capacitor = /* @__PURE__ */ initCapacitorGlobal(typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : {});
      registerPlugin = Capacitor.registerPlugin;
      WebPlugin = class {
        constructor() {
          this.listeners = {};
          this.retainedEventArguments = {};
          this.windowListeners = {};
        }
        addListener(eventName, listenerFunc) {
          let firstListener = false;
          const listeners = this.listeners[eventName];
          if (!listeners) {
            this.listeners[eventName] = [];
            firstListener = true;
          }
          this.listeners[eventName].push(listenerFunc);
          const windowListener = this.windowListeners[eventName];
          if (windowListener && !windowListener.registered) {
            this.addWindowListener(windowListener);
          }
          if (firstListener) {
            this.sendRetainedArgumentsForEvent(eventName);
          }
          const remove = async () => this.removeListener(eventName, listenerFunc);
          const p = Promise.resolve({ remove });
          return p;
        }
        async removeAllListeners() {
          this.listeners = {};
          for (const listener in this.windowListeners) {
            this.removeWindowListener(this.windowListeners[listener]);
          }
          this.windowListeners = {};
        }
        notifyListeners(eventName, data, retainUntilConsumed) {
          const listeners = this.listeners[eventName];
          if (!listeners) {
            if (retainUntilConsumed) {
              let args = this.retainedEventArguments[eventName];
              if (!args) {
                args = [];
              }
              args.push(data);
              this.retainedEventArguments[eventName] = args;
            }
            return;
          }
          listeners.forEach((listener) => listener(data));
        }
        hasListeners(eventName) {
          var _a;
          return !!((_a = this.listeners[eventName]) === null || _a === void 0 ? void 0 : _a.length);
        }
        registerWindowListener(windowEventName, pluginEventName) {
          this.windowListeners[pluginEventName] = {
            registered: false,
            windowEventName,
            pluginEventName,
            handler: (event) => {
              this.notifyListeners(pluginEventName, event);
            }
          };
        }
        unimplemented(msg = "not implemented") {
          return new Capacitor.Exception(msg, ExceptionCode.Unimplemented);
        }
        unavailable(msg = "not available") {
          return new Capacitor.Exception(msg, ExceptionCode.Unavailable);
        }
        async removeListener(eventName, listenerFunc) {
          const listeners = this.listeners[eventName];
          if (!listeners) {
            return;
          }
          const index = listeners.indexOf(listenerFunc);
          if (index !== -1) {
            this.listeners[eventName].splice(index, 1);
          }
          if (!this.listeners[eventName].length) {
            this.removeWindowListener(this.windowListeners[eventName]);
          }
        }
        addWindowListener(handle) {
          window.addEventListener(handle.windowEventName, handle.handler);
          handle.registered = true;
        }
        removeWindowListener(handle) {
          if (!handle) {
            return;
          }
          window.removeEventListener(handle.windowEventName, handle.handler);
          handle.registered = false;
        }
        sendRetainedArgumentsForEvent(eventName) {
          const args = this.retainedEventArguments[eventName];
          if (!args) {
            return;
          }
          delete this.retainedEventArguments[eventName];
          args.forEach((arg) => {
            this.notifyListeners(eventName, arg);
          });
        }
      };
      encode = (str) => encodeURIComponent(str).replace(/%(2[346B]|5E|60|7C)/g, decodeURIComponent).replace(/[()]/g, escape);
      decode = (str) => str.replace(/(%[\dA-F]{2})+/gi, decodeURIComponent);
      CapacitorCookiesPluginWeb = class extends WebPlugin {
        async getCookies() {
          const cookies = document.cookie;
          const cookieMap = {};
          cookies.split(";").forEach((cookie) => {
            if (cookie.length <= 0)
              return;
            let [key, value] = cookie.replace(/=/, "CAP_COOKIE").split("CAP_COOKIE");
            key = decode(key).trim();
            value = decode(value).trim();
            cookieMap[key] = value;
          });
          return cookieMap;
        }
        async setCookie(options) {
          try {
            const encodedKey = encode(options.key);
            const encodedValue = encode(options.value);
            const expires = options.expires ? `; expires=${options.expires.replace("expires=", "")}` : "";
            const path = (options.path || "/").replace("path=", "");
            const domain = options.url != null && options.url.length > 0 ? `domain=${options.url}` : "";
            document.cookie = `${encodedKey}=${encodedValue || ""}${expires}; path=${path}; ${domain};`;
          } catch (error) {
            return Promise.reject(error);
          }
        }
        async deleteCookie(options) {
          try {
            document.cookie = `${options.key}=; Max-Age=0`;
          } catch (error) {
            return Promise.reject(error);
          }
        }
        async clearCookies() {
          try {
            const cookies = document.cookie.split(";") || [];
            for (const cookie of cookies) {
              document.cookie = cookie.replace(/^ +/, "").replace(/=.*/, `=;expires=${(/* @__PURE__ */ new Date()).toUTCString()};path=/`);
            }
          } catch (error) {
            return Promise.reject(error);
          }
        }
        async clearAllCookies() {
          try {
            await this.clearCookies();
          } catch (error) {
            return Promise.reject(error);
          }
        }
      };
      CapacitorCookies = registerPlugin("CapacitorCookies", {
        web: () => new CapacitorCookiesPluginWeb()
      });
      readBlobAsBase64 = async (blob) => new Promise((resolve2, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const base64String = reader.result;
          resolve2(base64String.indexOf(",") >= 0 ? base64String.split(",")[1] : base64String);
        };
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(blob);
      });
      normalizeHttpHeaders = (headers = {}) => {
        const originalKeys = Object.keys(headers);
        const loweredKeys = Object.keys(headers).map((k) => k.toLocaleLowerCase());
        const normalized = loweredKeys.reduce((acc, key, index) => {
          acc[key] = headers[originalKeys[index]];
          return acc;
        }, {});
        return normalized;
      };
      buildUrlParams = (params, shouldEncode = true) => {
        if (!params)
          return null;
        const output = Object.entries(params).reduce((accumulator, entry) => {
          const [key, value] = entry;
          let encodedValue;
          let item;
          if (Array.isArray(value)) {
            item = "";
            value.forEach((str) => {
              encodedValue = shouldEncode ? encodeURIComponent(str) : str;
              item += `${key}=${encodedValue}&`;
            });
            item.slice(0, -1);
          } else {
            encodedValue = shouldEncode ? encodeURIComponent(value) : value;
            item = `${key}=${encodedValue}`;
          }
          return `${accumulator}&${item}`;
        }, "");
        return output.substr(1);
      };
      buildRequestInit = (options, extra = {}) => {
        const output = Object.assign({ method: options.method || "GET", headers: options.headers }, extra);
        const headers = normalizeHttpHeaders(options.headers);
        const type = headers["content-type"] || "";
        if (typeof options.data === "string") {
          output.body = options.data;
        } else if (type.includes("application/x-www-form-urlencoded")) {
          const params = new URLSearchParams();
          for (const [key, value] of Object.entries(options.data || {})) {
            params.set(key, value);
          }
          output.body = params.toString();
        } else if (type.includes("multipart/form-data") || options.data instanceof FormData) {
          const form = new FormData();
          if (options.data instanceof FormData) {
            options.data.forEach((value, key) => {
              form.append(key, value);
            });
          } else {
            for (const key of Object.keys(options.data)) {
              form.append(key, options.data[key]);
            }
          }
          output.body = form;
          const headers2 = new Headers(output.headers);
          headers2.delete("content-type");
          output.headers = headers2;
        } else if (type.includes("application/json") || typeof options.data === "object") {
          output.body = JSON.stringify(options.data);
        }
        return output;
      };
      CapacitorHttpPluginWeb = class extends WebPlugin {
        /**
         * Perform an Http request given a set of options
         * @param options Options to build the HTTP request
         */
        async request(options) {
          const requestInit = buildRequestInit(options, options.webFetchExtra);
          const urlParams = buildUrlParams(options.params, options.shouldEncodeUrlParams);
          const url = urlParams ? `${options.url}?${urlParams}` : options.url;
          const response = await fetch(url, requestInit);
          const contentType = response.headers.get("content-type") || "";
          let { responseType = "text" } = response.ok ? options : {};
          if (contentType.includes("application/json")) {
            responseType = "json";
          }
          let data;
          let blob;
          switch (responseType) {
            case "arraybuffer":
            case "blob":
              blob = await response.blob();
              data = await readBlobAsBase64(blob);
              break;
            case "json":
              data = await response.json();
              break;
            case "document":
            case "text":
            default:
              data = await response.text();
          }
          const headers = {};
          response.headers.forEach((value, key) => {
            headers[key] = value;
          });
          return {
            data,
            headers,
            status: response.status,
            url: response.url
          };
        }
        /**
         * Perform an Http GET request given a set of options
         * @param options Options to build the HTTP request
         */
        async get(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "GET" }));
        }
        /**
         * Perform an Http POST request given a set of options
         * @param options Options to build the HTTP request
         */
        async post(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "POST" }));
        }
        /**
         * Perform an Http PUT request given a set of options
         * @param options Options to build the HTTP request
         */
        async put(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "PUT" }));
        }
        /**
         * Perform an Http PATCH request given a set of options
         * @param options Options to build the HTTP request
         */
        async patch(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "PATCH" }));
        }
        /**
         * Perform an Http DELETE request given a set of options
         * @param options Options to build the HTTP request
         */
        async delete(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "DELETE" }));
        }
      };
      CapacitorHttp = registerPlugin("CapacitorHttp", {
        web: () => new CapacitorHttpPluginWeb()
      });
      (function(SystemBarsStyle2) {
        SystemBarsStyle2["Dark"] = "DARK";
        SystemBarsStyle2["Light"] = "LIGHT";
        SystemBarsStyle2["Default"] = "DEFAULT";
      })(SystemBarsStyle || (SystemBarsStyle = {}));
      (function(SystemBarType2) {
        SystemBarType2["StatusBar"] = "StatusBar";
        SystemBarType2["NavigationBar"] = "NavigationBar";
      })(SystemBarType || (SystemBarType = {}));
      SystemBarsPluginWeb = class extends WebPlugin {
        async setStyle() {
          this.unavailable("not available for web");
        }
        async setAnimation() {
          this.unavailable("not available for web");
        }
        async show() {
          this.unavailable("not available for web");
        }
        async hide() {
          this.unavailable("not available for web");
        }
      };
      SystemBars = registerPlugin("SystemBars", {
        web: () => new SystemBarsPluginWeb()
      });
    }
  });

  // node_modules/@capacitor/filesystem/dist/esm/definitions.js
  var Directory, Encoding;
  var init_definitions = __esm({
    "node_modules/@capacitor/filesystem/dist/esm/definitions.js"() {
      (function(Directory2) {
        Directory2["Documents"] = "DOCUMENTS";
        Directory2["Data"] = "DATA";
        Directory2["Library"] = "LIBRARY";
        Directory2["Cache"] = "CACHE";
        Directory2["External"] = "EXTERNAL";
        Directory2["ExternalStorage"] = "EXTERNAL_STORAGE";
        Directory2["ExternalCache"] = "EXTERNAL_CACHE";
        Directory2["LibraryNoCloud"] = "LIBRARY_NO_CLOUD";
        Directory2["Temporary"] = "TEMPORARY";
      })(Directory || (Directory = {}));
      (function(Encoding2) {
        Encoding2["UTF8"] = "utf8";
        Encoding2["ASCII"] = "ascii";
        Encoding2["UTF16"] = "utf16";
      })(Encoding || (Encoding = {}));
    }
  });

  // node_modules/@capacitor/filesystem/dist/esm/web.js
  var web_exports = {};
  __export(web_exports, {
    FilesystemWeb: () => FilesystemWeb
  });
  function resolve(path) {
    const posix = path.split("/").filter((item) => item !== ".");
    const newPosix = [];
    posix.forEach((item) => {
      if (item === ".." && newPosix.length > 0 && newPosix[newPosix.length - 1] !== "..") {
        newPosix.pop();
      } else {
        newPosix.push(item);
      }
    });
    return newPosix.join("/");
  }
  function isPathParent(parent, children) {
    parent = resolve(parent);
    children = resolve(children);
    const pathsA = parent.split("/");
    const pathsB = children.split("/");
    return parent !== children && pathsA.every((value, index) => value === pathsB[index]);
  }
  var FilesystemWeb;
  var init_web = __esm({
    "node_modules/@capacitor/filesystem/dist/esm/web.js"() {
      init_dist();
      init_definitions();
      FilesystemWeb = class _FilesystemWeb extends WebPlugin {
        constructor() {
          super(...arguments);
          this.DB_VERSION = 1;
          this.DB_NAME = "Disc";
          this._writeCmds = ["add", "put", "delete"];
          this.downloadFile = async (options) => {
            var _a, _b;
            const requestInit = buildRequestInit(options, options.webFetchExtra);
            const response = await fetch(options.url, requestInit);
            let blob;
            if (!options.progress)
              blob = await response.blob();
            else if (!(response === null || response === void 0 ? void 0 : response.body))
              blob = new Blob();
            else {
              const reader = response.body.getReader();
              let bytes = 0;
              const chunks = [];
              const contentType = response.headers.get("content-type");
              const contentLength = parseInt(response.headers.get("content-length") || "0", 10);
              while (true) {
                const { done, value } = await reader.read();
                if (done)
                  break;
                chunks.push(value);
                bytes += (value === null || value === void 0 ? void 0 : value.length) || 0;
                const status = {
                  url: options.url,
                  bytes,
                  contentLength
                };
                this.notifyListeners("progress", status);
              }
              const allChunks = new Uint8Array(bytes);
              let position = 0;
              for (const chunk of chunks) {
                if (typeof chunk === "undefined")
                  continue;
                allChunks.set(chunk, position);
                position += chunk.length;
              }
              blob = new Blob([allChunks.buffer], { type: contentType || void 0 });
            }
            const result = await this.writeFile({
              path: options.path,
              directory: (_a = options.directory) !== null && _a !== void 0 ? _a : void 0,
              recursive: (_b = options.recursive) !== null && _b !== void 0 ? _b : false,
              data: blob
            });
            return { path: result.uri, blob };
          };
        }
        readFileInChunks(_options, _callback) {
          throw this.unavailable("Method not implemented.");
        }
        async initDb() {
          if (this._db !== void 0) {
            return this._db;
          }
          if (!("indexedDB" in window)) {
            throw this.unavailable("This browser doesn't support IndexedDB");
          }
          return new Promise((resolve2, reject) => {
            const request = indexedDB.open(this.DB_NAME, this.DB_VERSION);
            request.onupgradeneeded = _FilesystemWeb.doUpgrade;
            request.onsuccess = () => {
              this._db = request.result;
              resolve2(request.result);
            };
            request.onerror = () => reject(request.error);
            request.onblocked = () => {
              console.warn("db blocked");
            };
          });
        }
        static doUpgrade(event) {
          const eventTarget = event.target;
          const db = eventTarget.result;
          switch (event.oldVersion) {
            case 0:
            case 1:
            default: {
              if (db.objectStoreNames.contains("FileStorage")) {
                db.deleteObjectStore("FileStorage");
              }
              const store = db.createObjectStore("FileStorage", { keyPath: "path" });
              store.createIndex("by_folder", "folder");
            }
          }
        }
        async dbRequest(cmd, args) {
          const readFlag = this._writeCmds.indexOf(cmd) !== -1 ? "readwrite" : "readonly";
          return this.initDb().then((conn) => {
            return new Promise((resolve2, reject) => {
              const tx2 = conn.transaction(["FileStorage"], readFlag);
              const store = tx2.objectStore("FileStorage");
              const req = store[cmd](...args);
              req.onsuccess = () => resolve2(req.result);
              req.onerror = () => reject(req.error);
            });
          });
        }
        async dbIndexRequest(indexName, cmd, args) {
          const readFlag = this._writeCmds.indexOf(cmd) !== -1 ? "readwrite" : "readonly";
          return this.initDb().then((conn) => {
            return new Promise((resolve2, reject) => {
              const tx2 = conn.transaction(["FileStorage"], readFlag);
              const store = tx2.objectStore("FileStorage");
              const index = store.index(indexName);
              const req = index[cmd](...args);
              req.onsuccess = () => resolve2(req.result);
              req.onerror = () => reject(req.error);
            });
          });
        }
        getPath(directory, uriPath) {
          const cleanedUriPath = uriPath !== void 0 ? uriPath.replace(/^[/]+|[/]+$/g, "") : "";
          let fsPath = "";
          if (directory !== void 0)
            fsPath += "/" + directory;
          if (uriPath !== "")
            fsPath += "/" + cleanedUriPath;
          return fsPath;
        }
        async clear() {
          const conn = await this.initDb();
          const tx2 = conn.transaction(["FileStorage"], "readwrite");
          const store = tx2.objectStore("FileStorage");
          store.clear();
        }
        /**
         * Read a file from disk
         * @param options options for the file read
         * @return a promise that resolves with the read file data result
         */
        async readFile(options) {
          const path = this.getPath(options.directory, options.path);
          const entry = await this.dbRequest("get", [path]);
          if (entry === void 0)
            throw Error("File does not exist.");
          return { data: entry.content ? entry.content : "" };
        }
        /**
         * Write a file to disk in the specified location on device
         * @param options options for the file write
         * @return a promise that resolves with the file write result
         */
        async writeFile(options) {
          const path = this.getPath(options.directory, options.path);
          let data = options.data;
          const encoding = options.encoding;
          const doRecursive = options.recursive;
          const occupiedEntry = await this.dbRequest("get", [path]);
          if (occupiedEntry && occupiedEntry.type === "directory")
            throw Error("The supplied path is a directory.");
          const parentPath = path.substr(0, path.lastIndexOf("/"));
          const parentEntry = await this.dbRequest("get", [parentPath]);
          if (parentEntry === void 0) {
            const subDirIndex = parentPath.indexOf("/", 1);
            if (subDirIndex !== -1) {
              const parentArgPath = parentPath.substr(subDirIndex);
              await this.mkdir({
                path: parentArgPath,
                directory: options.directory,
                recursive: doRecursive
              });
            }
          }
          if (!encoding && !(data instanceof Blob)) {
            data = data.indexOf(",") >= 0 ? data.split(",")[1] : data;
            if (!this.isBase64String(data))
              throw Error("The supplied data is not valid base64 content.");
          }
          const now = Date.now();
          const pathObj = {
            path,
            folder: parentPath,
            type: "file",
            size: data instanceof Blob ? data.size : data.length,
            ctime: now,
            mtime: now,
            content: data
          };
          await this.dbRequest("put", [pathObj]);
          return {
            uri: pathObj.path
          };
        }
        /**
         * Append to a file on disk in the specified location on device
         * @param options options for the file append
         * @return a promise that resolves with the file write result
         */
        async appendFile(options) {
          const path = this.getPath(options.directory, options.path);
          let data = options.data;
          const encoding = options.encoding;
          const parentPath = path.substr(0, path.lastIndexOf("/"));
          const now = Date.now();
          let ctime = now;
          const occupiedEntry = await this.dbRequest("get", [path]);
          if (occupiedEntry && occupiedEntry.type === "directory")
            throw Error("The supplied path is a directory.");
          const parentEntry = await this.dbRequest("get", [parentPath]);
          if (parentEntry === void 0) {
            const subDirIndex = parentPath.indexOf("/", 1);
            if (subDirIndex !== -1) {
              const parentArgPath = parentPath.substr(subDirIndex);
              await this.mkdir({
                path: parentArgPath,
                directory: options.directory,
                recursive: true
              });
            }
          }
          if (!encoding && !this.isBase64String(data))
            throw Error("The supplied data is not valid base64 content.");
          if (occupiedEntry !== void 0) {
            if (occupiedEntry.content instanceof Blob) {
              throw Error("The occupied entry contains a Blob object which cannot be appended to.");
            }
            if (occupiedEntry.content !== void 0 && !encoding) {
              data = btoa(atob(occupiedEntry.content) + atob(data));
            } else {
              data = occupiedEntry.content + data;
            }
            ctime = occupiedEntry.ctime;
          }
          const pathObj = {
            path,
            folder: parentPath,
            type: "file",
            size: data.length,
            ctime,
            mtime: now,
            content: data
          };
          await this.dbRequest("put", [pathObj]);
        }
        /**
         * Delete a file from disk
         * @param options options for the file delete
         * @return a promise that resolves with the deleted file data result
         */
        async deleteFile(options) {
          const path = this.getPath(options.directory, options.path);
          const entry = await this.dbRequest("get", [path]);
          if (entry === void 0)
            throw Error("File does not exist.");
          const entries = await this.dbIndexRequest("by_folder", "getAllKeys", [IDBKeyRange.only(path)]);
          if (entries.length !== 0)
            throw Error("Folder is not empty.");
          await this.dbRequest("delete", [path]);
        }
        /**
         * Create a directory.
         * @param options options for the mkdir
         * @return a promise that resolves with the mkdir result
         */
        async mkdir(options) {
          const path = this.getPath(options.directory, options.path);
          const doRecursive = options.recursive;
          const parentPath = path.substr(0, path.lastIndexOf("/"));
          const depth = (path.match(/\//g) || []).length;
          const parentEntry = await this.dbRequest("get", [parentPath]);
          const occupiedEntry = await this.dbRequest("get", [path]);
          if (depth === 1)
            throw Error("Cannot create Root directory");
          if (occupiedEntry !== void 0)
            throw Error("Current directory does already exist.");
          if (!doRecursive && depth !== 2 && parentEntry === void 0)
            throw Error("Parent directory must exist");
          if (doRecursive && depth !== 2 && parentEntry === void 0) {
            const parentArgPath = parentPath.substr(parentPath.indexOf("/", 1));
            await this.mkdir({
              path: parentArgPath,
              directory: options.directory,
              recursive: doRecursive
            });
          }
          const now = Date.now();
          const pathObj = {
            path,
            folder: parentPath,
            type: "directory",
            size: 0,
            ctime: now,
            mtime: now
          };
          await this.dbRequest("put", [pathObj]);
        }
        /**
         * Remove a directory
         * @param options the options for the directory remove
         */
        async rmdir(options) {
          const { path, directory, recursive } = options;
          const fullPath = this.getPath(directory, path);
          const entry = await this.dbRequest("get", [fullPath]);
          if (entry === void 0)
            throw Error("Folder does not exist.");
          if (entry.type !== "directory")
            throw Error("Requested path is not a directory");
          const readDirResult = await this.readdir({ path, directory });
          if (readDirResult.files.length !== 0 && !recursive)
            throw Error("Folder is not empty");
          for (const entry2 of readDirResult.files) {
            const entryPath = `${path}/${entry2.name}`;
            const entryObj = await this.stat({ path: entryPath, directory });
            if (entryObj.type === "file") {
              await this.deleteFile({ path: entryPath, directory });
            } else {
              await this.rmdir({ path: entryPath, directory, recursive });
            }
          }
          await this.dbRequest("delete", [fullPath]);
        }
        /**
         * Return a list of files from the directory (not recursive)
         * @param options the options for the readdir operation
         * @return a promise that resolves with the readdir directory listing result
         */
        async readdir(options) {
          const path = this.getPath(options.directory, options.path);
          const entry = await this.dbRequest("get", [path]);
          if (options.path !== "" && entry === void 0)
            throw Error("Folder does not exist.");
          const entries = await this.dbIndexRequest("by_folder", "getAllKeys", [IDBKeyRange.only(path)]);
          const files = await Promise.all(entries.map(async (e) => {
            let subEntry = await this.dbRequest("get", [e]);
            if (subEntry === void 0) {
              subEntry = await this.dbRequest("get", [e + "/"]);
            }
            return {
              name: e.substring(path.length + 1),
              type: subEntry.type,
              size: subEntry.size,
              ctime: subEntry.ctime,
              mtime: subEntry.mtime,
              uri: subEntry.path
            };
          }));
          return { files };
        }
        /**
         * Return full File URI for a path and directory
         * @param options the options for the stat operation
         * @return a promise that resolves with the file stat result
         */
        async getUri(options) {
          const path = this.getPath(options.directory, options.path);
          let entry = await this.dbRequest("get", [path]);
          if (entry === void 0) {
            entry = await this.dbRequest("get", [path + "/"]);
          }
          return {
            uri: (entry === null || entry === void 0 ? void 0 : entry.path) || path
          };
        }
        /**
         * Return data about a file
         * @param options the options for the stat operation
         * @return a promise that resolves with the file stat result
         */
        async stat(options) {
          const path = this.getPath(options.directory, options.path);
          let entry = await this.dbRequest("get", [path]);
          if (entry === void 0) {
            entry = await this.dbRequest("get", [path + "/"]);
          }
          if (entry === void 0)
            throw Error("Entry does not exist.");
          return {
            name: entry.path.substring(path.length + 1),
            type: entry.type,
            size: entry.size,
            ctime: entry.ctime,
            mtime: entry.mtime,
            uri: entry.path
          };
        }
        /**
         * Rename a file or directory
         * @param options the options for the rename operation
         * @return a promise that resolves with the rename result
         */
        async rename(options) {
          await this._copy(options, true);
          return;
        }
        /**
         * Copy a file or directory
         * @param options the options for the copy operation
         * @return a promise that resolves with the copy result
         */
        async copy(options) {
          return this._copy(options, false);
        }
        async requestPermissions() {
          return { publicStorage: "granted" };
        }
        async checkPermissions() {
          return { publicStorage: "granted" };
        }
        /**
         * Function that can perform a copy or a rename
         * @param options the options for the rename operation
         * @param doRename whether to perform a rename or copy operation
         * @return a promise that resolves with the result
         */
        async _copy(options, doRename = false) {
          let { toDirectory } = options;
          const { to, from, directory: fromDirectory } = options;
          if (!to || !from) {
            throw Error("Both to and from must be provided");
          }
          if (!toDirectory) {
            toDirectory = fromDirectory;
          }
          const fromPath = this.getPath(fromDirectory, from);
          const toPath = this.getPath(toDirectory, to);
          if (fromPath === toPath) {
            return {
              uri: toPath
            };
          }
          if (isPathParent(fromPath, toPath)) {
            throw Error("To path cannot contain the from path");
          }
          let toObj;
          try {
            toObj = await this.stat({
              path: to,
              directory: toDirectory
            });
          } catch (e) {
            const toPathComponents = to.split("/");
            toPathComponents.pop();
            const toPath2 = toPathComponents.join("/");
            if (toPathComponents.length > 0) {
              const toParentDirectory = await this.stat({
                path: toPath2,
                directory: toDirectory
              });
              if (toParentDirectory.type !== "directory") {
                throw new Error("Parent directory of the to path is a file");
              }
            }
          }
          if (toObj && toObj.type === "directory") {
            throw new Error("Cannot overwrite a directory with a file");
          }
          const fromObj = await this.stat({
            path: from,
            directory: fromDirectory
          });
          const updateTime = async (path, ctime2, mtime) => {
            const fullPath = this.getPath(toDirectory, path);
            const entry = await this.dbRequest("get", [fullPath]);
            entry.ctime = ctime2;
            entry.mtime = mtime;
            await this.dbRequest("put", [entry]);
          };
          const ctime = fromObj.ctime ? fromObj.ctime : Date.now();
          switch (fromObj.type) {
            // The "from" object is a file
            case "file": {
              const file = await this.readFile({
                path: from,
                directory: fromDirectory
              });
              if (doRename) {
                await this.deleteFile({
                  path: from,
                  directory: fromDirectory
                });
              }
              let encoding;
              if (!(file.data instanceof Blob) && !this.isBase64String(file.data)) {
                encoding = Encoding.UTF8;
              }
              const writeResult = await this.writeFile({
                path: to,
                directory: toDirectory,
                data: file.data,
                encoding
              });
              if (doRename) {
                await updateTime(to, ctime, fromObj.mtime);
              }
              return writeResult;
            }
            case "directory": {
              if (toObj) {
                throw Error("Cannot move a directory over an existing object");
              }
              try {
                await this.mkdir({
                  path: to,
                  directory: toDirectory,
                  recursive: false
                });
                if (doRename) {
                  await updateTime(to, ctime, fromObj.mtime);
                }
              } catch (e) {
              }
              const contents = (await this.readdir({
                path: from,
                directory: fromDirectory
              })).files;
              for (const filename of contents) {
                await this._copy({
                  from: `${from}/${filename.name}`,
                  to: `${to}/${filename.name}`,
                  directory: fromDirectory,
                  toDirectory
                }, doRename);
              }
              if (doRename) {
                await this.rmdir({
                  path: from,
                  directory: fromDirectory
                });
              }
            }
          }
          return {
            uri: toPath
          };
        }
        isBase64String(str) {
          try {
            return btoa(atob(str)) == str;
          } catch (err) {
            return false;
          }
        }
      };
      FilesystemWeb._debug = true;
    }
  });

  // node_modules/@capacitor/share/dist/esm/web.js
  var web_exports2 = {};
  __export(web_exports2, {
    ShareWeb: () => ShareWeb
  });
  var ShareWeb;
  var init_web2 = __esm({
    "node_modules/@capacitor/share/dist/esm/web.js"() {
      init_dist();
      ShareWeb = class extends WebPlugin {
        async canShare() {
          if (typeof navigator === "undefined" || !navigator.share) {
            return { value: false };
          } else {
            return { value: true };
          }
        }
        async share(options) {
          if (typeof navigator === "undefined" || !navigator.share) {
            throw this.unavailable("Share API not available in this browser");
          }
          await navigator.share({
            title: options.title,
            text: options.text,
            url: options.url
          });
          return {};
        }
      };
    }
  });

  // node_modules/@capacitor/local-notifications/dist/esm/definitions.js
  var Weekday;
  var init_definitions2 = __esm({
    "node_modules/@capacitor/local-notifications/dist/esm/definitions.js"() {
      (function(Weekday2) {
        Weekday2[Weekday2["Sunday"] = 1] = "Sunday";
        Weekday2[Weekday2["Monday"] = 2] = "Monday";
        Weekday2[Weekday2["Tuesday"] = 3] = "Tuesday";
        Weekday2[Weekday2["Wednesday"] = 4] = "Wednesday";
        Weekday2[Weekday2["Thursday"] = 5] = "Thursday";
        Weekday2[Weekday2["Friday"] = 6] = "Friday";
        Weekday2[Weekday2["Saturday"] = 7] = "Saturday";
      })(Weekday || (Weekday = {}));
    }
  });

  // node_modules/@capacitor/local-notifications/dist/esm/web.js
  var web_exports3 = {};
  __export(web_exports3, {
    LocalNotificationsWeb: () => LocalNotificationsWeb
  });
  var LocalNotificationsWeb;
  var init_web3 = __esm({
    "node_modules/@capacitor/local-notifications/dist/esm/web.js"() {
      init_dist();
      LocalNotificationsWeb = class extends WebPlugin {
        constructor() {
          super(...arguments);
          this.pending = [];
          this.deliveredNotifications = [];
          this.hasNotificationSupport = () => {
            if (!("Notification" in window) || !Notification.requestPermission) {
              return false;
            }
            if (Notification.permission !== "granted") {
              try {
                new Notification("");
              } catch (e) {
                if (e instanceof Error && e.name === "TypeError") {
                  return false;
                }
              }
            }
            return true;
          };
        }
        async getDeliveredNotifications() {
          const deliveredSchemas = [];
          for (const notification of this.deliveredNotifications) {
            const deliveredSchema = {
              title: notification.title,
              id: parseInt(notification.tag),
              body: notification.body
            };
            deliveredSchemas.push(deliveredSchema);
          }
          return {
            notifications: deliveredSchemas
          };
        }
        async removeDeliveredNotifications(delivered) {
          for (const toRemove of delivered.notifications) {
            const found = this.deliveredNotifications.find((n) => n.tag === String(toRemove.id));
            found === null || found === void 0 ? void 0 : found.close();
            this.deliveredNotifications = this.deliveredNotifications.filter(() => !found);
          }
        }
        async removeDeliveredNotificationsById(options) {
          for (const id of options.ids) {
            const found = this.deliveredNotifications.find((n) => n.tag === String(id));
            found === null || found === void 0 ? void 0 : found.close();
            this.deliveredNotifications = this.deliveredNotifications.filter((n) => n !== found);
          }
        }
        async removeAllDeliveredNotifications() {
          for (const notification of this.deliveredNotifications) {
            notification.close();
          }
          this.deliveredNotifications = [];
        }
        async getByIds(options) {
          const ids = options.ids.map((id) => String(id));
          const scheduled = this.pending.filter((n) => ids.includes(String(n.id)));
          const delivered = this.deliveredNotifications.filter((n) => ids.includes(n.tag)).map((n) => this.deliveredToSchema(n));
          return { notifications: [...scheduled, ...delivered] };
        }
        async getAll(options) {
          const scheduled = [...this.pending];
          const delivered = this.deliveredNotifications.map((n) => this.deliveredToSchema(n));
          if ((options === null || options === void 0 ? void 0 : options.state) === "SCHEDULED") {
            return { notifications: scheduled };
          }
          if ((options === null || options === void 0 ? void 0 : options.state) === "TRIGGERED") {
            return { notifications: delivered };
          }
          return { notifications: [...scheduled, ...delivered] };
        }
        deliveredToSchema(notification) {
          return {
            title: notification.title,
            id: parseInt(notification.tag),
            body: notification.body
          };
        }
        async createChannel() {
          throw this.unimplemented("Not implemented on web.");
        }
        async deleteChannel() {
          throw this.unimplemented("Not implemented on web.");
        }
        async listChannels() {
          throw this.unimplemented("Not implemented on web.");
        }
        async schedule(options) {
          if (!this.hasNotificationSupport()) {
            throw this.unavailable("Notifications not supported in this browser.");
          }
          for (const notification of options.notifications) {
            this.sendNotification(notification);
          }
          return {
            notifications: options.notifications.map((notification) => ({
              id: notification.id
            }))
          };
        }
        async update(options) {
          if (!this.hasNotificationSupport()) {
            throw this.unavailable("Notifications not supported in this browser.");
          }
          const updated = [];
          for (const notification of options.notifications) {
            const index = this.pending.findIndex((n) => n.id === notification.id);
            if (index === -1) {
              continue;
            }
            this.pending.splice(index, 1);
            this.sendNotification(notification);
            updated.push(notification);
          }
          return {
            notifications: updated.map((notification) => ({ id: notification.id }))
          };
        }
        async getPending() {
          return {
            notifications: this.pending
          };
        }
        async cancelAll() {
          this.pending = [];
        }
        async registerActionTypes() {
          throw this.unimplemented("Not implemented on web.");
        }
        async cancel(pending) {
          this.pending = this.pending.filter((notification) => !pending.notifications.find((n) => n.id === notification.id));
        }
        async areEnabled() {
          const { display } = await this.checkPermissions();
          return {
            value: display === "granted"
          };
        }
        async changeExactNotificationSetting() {
          throw this.unimplemented("Not implemented on web.");
        }
        async checkExactNotificationSetting() {
          throw this.unimplemented("Not implemented on web.");
        }
        async requestPermissions() {
          if (!this.hasNotificationSupport()) {
            throw this.unavailable("Notifications not supported in this browser.");
          }
          const display = this.transformNotificationPermission(await Notification.requestPermission());
          return { display };
        }
        async checkPermissions() {
          if (!this.hasNotificationSupport()) {
            throw this.unavailable("Notifications not supported in this browser.");
          }
          const display = this.transformNotificationPermission(Notification.permission);
          return { display };
        }
        transformNotificationPermission(permission) {
          switch (permission) {
            case "granted":
              return "granted";
            case "denied":
              return "denied";
            default:
              return "prompt";
          }
        }
        sendPending() {
          var _a;
          const toRemove = [];
          const now = (/* @__PURE__ */ new Date()).getTime();
          for (const notification of this.pending) {
            if (((_a = notification.schedule) === null || _a === void 0 ? void 0 : _a.at) && notification.schedule.at.getTime() <= now) {
              this.buildNotification(notification);
              toRemove.push(notification);
            }
          }
          this.pending = this.pending.filter((notification) => !toRemove.find((n) => n === notification));
        }
        sendNotification(notification) {
          var _a;
          if ((_a = notification.schedule) === null || _a === void 0 ? void 0 : _a.at) {
            const diff = notification.schedule.at.getTime() - (/* @__PURE__ */ new Date()).getTime();
            this.pending.push(notification);
            setTimeout(() => {
              this.sendPending();
            }, diff);
            return;
          }
          this.buildNotification(notification);
        }
        buildNotification(notification) {
          const localNotification = new Notification(notification.title, {
            body: notification.body,
            tag: String(notification.id)
          });
          localNotification.addEventListener("click", this.onClick.bind(this, notification), false);
          localNotification.addEventListener("show", this.onShow.bind(this, notification), false);
          localNotification.addEventListener("close", () => {
            this.deliveredNotifications = this.deliveredNotifications.filter(() => !this);
          }, false);
          this.deliveredNotifications.push(localNotification);
          return localNotification;
        }
        onClick(notification) {
          const data = {
            actionId: "tap",
            notification
          };
          this.notifyListeners("localNotificationActionPerformed", data);
        }
        onShow(notification) {
          this.notifyListeners("localNotificationReceived", notification);
        }
      };
    }
  });

  // node_modules/@capacitor/local-notifications/dist/esm/index.js
  var esm_exports = {};
  __export(esm_exports, {
    LocalNotifications: () => LocalNotifications,
    Weekday: () => Weekday
  });
  var LocalNotifications;
  var init_esm = __esm({
    "node_modules/@capacitor/local-notifications/dist/esm/index.js"() {
      init_dist();
      init_definitions2();
      LocalNotifications = registerPlugin("LocalNotifications", {
        web: () => Promise.resolve().then(() => (init_web3(), web_exports3)).then((m) => new m.LocalNotificationsWeb())
      });
    }
  });

  // src/js/core.js
  var HUMORES = [
    { id: "rad", nome: "\xD3timo", cor: "#1fb89a", nota: 5 },
    { id: "good", nome: "Bom", cor: "#7ac943", nota: 4 },
    { id: "meh", nome: "M\xE9dio", cor: "#4a9be8", nota: 3 },
    { id: "bad", nome: "Ruim", cor: "#f5a623", nota: 2 },
    { id: "awful", nome: "P\xE9ssimo", cor: "#e8453c", nota: 1 }
  ];
  function estadoInicial() {
    return {
      schema: "diario.v1",
      humores: structuredClone(HUMORES),
      grupos: [
        { id: "g_sono", nome: "Sono", atividades: [{ id: "a_sono_bom", nome: "sono bom", icone: "\u{1F634}" }, { id: "a_sono_ruim", nome: "sono ruim", icone: "\u{1F971}" }] },
        { id: "g_saude", nome: "Sa\xFAde", atividades: [{ id: "a_treino", nome: "academia", icone: "\u{1F3CB}\uFE0F" }, { id: "a_cardio", nome: "cardio", icone: "\u{1F3C3}" }, { id: "a_agua", nome: "bebi \xE1gua", icone: "\u{1F4A7}" }] },
        { id: "g_social", nome: "Social", atividades: [{ id: "a_familia", nome: "fam\xEDlia", icone: "\u{1F46A}" }, { id: "a_amigos", nome: "amigos", icone: "\u{1F9D1}\u200D\u{1F91D}\u200D\u{1F9D1}" }, { id: "a_sozinho", nome: "sozinho", icone: "\u{1F9CD}" }] },
        { id: "g_trabalho", nome: "Trabalho", atividades: [{ id: "a_trabalho", nome: "trabalho", icone: "\u{1F4BC}" }, { id: "a_estudo", nome: "estudo", icone: "\u{1F4DA}" }] }
      ],
      escalas: [{ id: "s_energia", nome: "Energia", min: 1, max: 10 }],
      entradas: [],
      dias: [],
      // dias importantes {id, nome, data, anual}
      metas: [],
      // {id, atividade, periodo:'dia'|'semana', vezes}
      eventos: [],
      // linha do tempo de outros apps (WorkoutPro etc.), ver integracoes.md
      modelos: [{ id: "m1", nome: "Gratid\xE3o", texto: "Hoje sou grato por:\n1. \n2. \n3. " }, { id: "m2", nome: "Reflex\xE3o da noite", texto: "O que aconteceu hoje:\nComo me senti:\nO que aprendi:" }],
      config: { lembrete: null }
    };
  }
  var uid = (p = "x") => p + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
  var pad = (n) => String(n).padStart(2, "0");
  var hoje = (d = /* @__PURE__ */ new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  var agora = (d = /* @__PURE__ */ new Date()) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  var DIAS = ["domingo", "segunda", "ter\xE7a", "quarta", "quinta", "sexta", "s\xE1bado"];
  var diaSemana = (data) => (/* @__PURE__ */ new Date(data + "T12:00:00")).getDay();
  var notaDe = (est2, id) => est2.humores.find((h2) => h2.id === id)?.nota ?? 3;
  var ordenar = (es) => [...es].sort((a, b) => (b.data + b.hora).localeCompare(a.data + a.hora));
  var chave = (e) => e.data + " " + e.hora;
  function salvarEntrada(est2, e) {
    const i = est2.entradas.findIndex((x) => x.id === e.id || chave(x) === chave(e));
    if (i >= 0) est2.entradas[i] = { ...est2.entradas[i], ...e, id: est2.entradas[i].id };
    else est2.entradas.push({ id: uid("e"), favorito: false, atividades: [], escalas: {}, nota: "", ...e });
  }
  function nomeAtividade(est2, id) {
    for (const g of est2.grupos) {
      const a = g.atividades.find((x) => x.id === id);
      if (a) return a.nome;
    }
    return id;
  }
  var grupoDe = (est2, id) => est2.grupos.find((g) => g.atividades.some((a) => a.id === id));
  function mediaPorDiaSemana(est2, entradas = est2.entradas) {
    const s2 = Array(7).fill(0), n = Array(7).fill(0);
    for (const e of entradas) {
      const d = diaSemana(e.data);
      s2[d] += notaDe(est2, e.humor);
      n[d]++;
    }
    return s2.map((v, i) => n[i] ? v / n[i] : null);
  }
  function contagemAtividades(entradas) {
    const m = /* @__PURE__ */ new Map();
    for (const e of entradas) for (const a of e.atividades) m.set(a, (m.get(a) || 0) + 1);
    return [...m].sort((a, b) => b[1] - a[1]);
  }
  function contagemGrupos(est2, entradas) {
    const m = /* @__PURE__ */ new Map();
    for (const e of entradas) for (const a of e.atividades) {
      const g = grupoDe(est2, a);
      if (g) m.set(g.id, (m.get(g.id) || 0) + 1);
    }
    return [...m].sort((a, b) => b[1] - a[1]);
  }
  function juntos(entradas, { humor, atividade }) {
    const alvo = entradas.filter((e) => humor ? e.humor === humor : e.atividades.includes(atividade));
    const m = /* @__PURE__ */ new Map();
    for (const e of alvo) for (const a of e.atividades) if (a !== atividade) m.set(a, (m.get(a) || 0) + 1);
    return { total: alvo.length, lista: [...m].sort((a, b) => b[1] - a[1]) };
  }
  function sequencias(entradas, ref = hoje()) {
    const dias = [...new Set(entradas.map((e) => e.data))].sort();
    let maior = 0, atual = 0, ant = null;
    for (const d of dias) {
      atual = ant && Math.round((new Date(d) - new Date(ant)) / 864e5) === 1 ? atual + 1 : 1;
      maior = Math.max(maior, atual);
      ant = d;
    }
    const ontem = hoje(new Date((/* @__PURE__ */ new Date(ref + "T12:00:00")).getTime() - 864e5));
    const viva = ant === ref || ant === ontem;
    return { atual: viva ? atual : 0, maior };
  }
  function serieDoMes(est2, ym) {
    var _a;
    const por = {};
    for (const e of est2.entradas) if (e.data.startsWith(ym)) (por[_a = +e.data.slice(8)] || (por[_a] = [])).push(notaDe(est2, e.humor));
    return Object.entries(por).map(([d, v]) => [+d, v.reduce((a, b) => a + b, 0) / v.length]);
  }
  function mediaEscala(entradas, escalaId) {
    const v = entradas.map((e) => e.escalas?.[escalaId]).filter((x) => typeof x === "number");
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
  }
  function contagemHumores(entradas) {
    const m = {};
    for (const e of entradas) m[e.humor] = (m[e.humor] || 0) + 1;
    return m;
  }
  var slug = (s2) => s2.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
  var q = (s2) => JSON.stringify(String(s2));
  function entradaParaMarkdown(est2, e) {
    var _a;
    const por = {};
    for (const id of e.atividades) {
      const g = grupoDe(est2, id);
      (por[_a = g ? slug(g.nome) : "outras"] || (por[_a] = [])).push(nomeAtividade(est2, id));
    }
    const L = ["---", `data: ${e.data}`, `hora: ${q(e.hora)}`, `dia_semana: ${DIAS[diaSemana(e.data)]}`, `humor: ${e.humor}`, `humor_nota: ${notaDe(est2, e.humor)}`];
    for (const s2 of est2.escalas) if (typeof e.escalas?.[s2.id] === "number") L.push(`${slug(s2.nome)}: ${e.escalas[s2.id]}`);
    for (const [k, v] of Object.entries(por)) L.push(`${k}: [${v.map(q).join(", ")}]`);
    if (e.fotos?.length) L.push(`fotos: [${e.fotos.map((f2) => q("midia/" + f2)).join(", ")}]`);
    if (e.audios?.length) L.push(`audios: [${e.audios.map((f2) => q("midia/" + f2)).join(", ")}]`);
    L.push(`tags_originais: [${e.atividades.map((id) => q(nomeAtividade(est2, id))).join(", ")}]`, `favorito: ${!!e.favorito}`, "fonte: diario_app", "---");
    if (e.nota?.trim()) L.push("## Relato (ditado, original sem edi\xE7\xE3o)", e.nota);
    return L.join("\n") + "\n";
  }
  var nomeArquivo = (e) => `${e.data}_${e.hora.replace(":", "")}.md`;
  var csvCel = (s2) => `"${String(s2 ?? "").replace(/"/g, '""')}"`;
  function paraCSV(est2) {
    const L = ["full_date,date,weekday,time,mood,activities,scales,note_title,note"];
    for (const e of ordenar(est2.entradas)) {
      const esc = est2.escalas.filter((s2) => typeof e.escalas?.[s2.id] === "number").map((s2) => `${s2.nome}: ${e.escalas[s2.id]}/${s2.max} points`).join(" | ");
      L.push([e.data, e.data, DIAS[diaSemana(e.data)], e.hora, e.humor, e.atividades.map((a) => nomeAtividade(est2, a)).join(" | "), esc, "", e.nota].map(csvCel).join(","));
    }
    return L.join("\n") + "\n";
  }
  function parseCSV(txt) {
    const rows = [];
    let r = [], c = "", asp = false;
    for (let i = 0; i < txt.length; i++) {
      const ch = txt[i];
      if (asp) {
        if (ch === '"') {
          if (txt[i + 1] === '"') {
            c += '"';
            i++;
          } else asp = false;
        } else c += ch;
      } else if (ch === '"') asp = true;
      else if (ch === ",") {
        r.push(c);
        c = "";
      } else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && txt[i + 1] === "\n") i++;
        r.push(c);
        c = "";
        rows.push(r);
        r = [];
      } else c += ch;
    }
    if (c || r.length) {
      r.push(c);
      rows.push(r);
    }
    return rows.filter((x) => x.length > 1 || x[0]);
  }
  function dataISO(s2) {
    s2 = s2.trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(s2)) return s2.slice(0, 10);
    const m = s2.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    return m ? `${m[3]}-${pad(+m[1])}-${pad(+m[2])}` : null;
  }
  function importarCSV(est2, txt) {
    const rows = parseCSV(txt.replace(/^﻿/, ""));
    const cab = rows.shift().map((x) => x.trim().toLowerCase());
    const col = (n) => cab.indexOf(n);
    let novas = 0, total = 0;
    const ids = new Map(est2.grupos.flatMap((g) => g.atividades.map((a) => [a.nome.toLowerCase(), a.id])));
    let imp = est2.grupos.find((g) => g.nome === "Importadas");
    for (const r of rows) {
      const data = dataISO(r[col("full_date")] ?? "");
      const hora = (r[col("time")] || "").trim();
      const humor = (r[col("mood")] || "").trim().toLowerCase();
      if (!data || !hora || !est2.humores.some((h2) => h2.id === humor)) continue;
      const atividades = [];
      for (const nome of (r[col("activities")] || "").split("|").map((x) => x.trim()).filter(Boolean)) {
        let id = ids.get(nome.toLowerCase());
        if (!id) {
          imp || (imp = (est2.grupos.push({ id: "g_imp", nome: "Importadas", atividades: [] }), est2.grupos.at(-1)));
          id = uid("a");
          imp.atividades.push({ id, nome, icone: "\u2022" });
          ids.set(nome.toLowerCase(), id);
        }
        atividades.push(id);
      }
      const escalas = {};
      for (const m of (r[col("scales")] || "").matchAll(/([^:|]+):\s*(\d+)/g)) {
        const s2 = est2.escalas.find((x) => /energ/i.test(m[1]) ? /energ/i.test(x.nome) : x.nome.toLowerCase() === m[1].trim().toLowerCase());
        if (s2) escalas[s2.id] = +m[2];
      }
      const antes = est2.entradas.length;
      salvarEntrada(est2, { data, hora: hora.padStart(5, "0"), humor, atividades, escalas, nota: r[col("note")] || "" });
      total++;
      if (est2.entradas.length > antes) novas++;
    }
    return { lidas: total, novas };
  }
  function importarJSON(est2, obj, modo) {
    if (obj?.schema !== "diario.v1") throw new Error("Arquivo n\xE3o \xE9 um backup do Di\xE1rio (schema diario.v1).");
    if (modo === "substituir") return structuredClone(obj);
    const ja = new Set(est2.entradas.map(chave));
    for (const g of obj.grupos) if (!est2.grupos.some((x) => x.id === g.id)) est2.grupos.push(g);
    for (const e of obj.entradas) if (!ja.has(chave(e))) est2.entradas.push(e);
    est2.dias || (est2.dias = []);
    const dd = new Set(est2.dias.map((x) => x.id));
    for (const x of obj.dias || []) if (!dd.has(x.id)) est2.dias.push(x);
    est2.metas || (est2.metas = []);
    const mt = new Set(est2.metas.map((x) => x.id));
    for (const m of obj.metas || []) if (!mt.has(m.id)) est2.metas.push(m);
    const ev = new Set(est2.eventos.map((x) => x.id));
    for (const e of obj.eventos || []) if (!ev.has(e.id)) est2.eventos.push(e);
    return est2;
  }
  function importarEventos(est2, obj) {
    if (obj?.schema !== "eventos.v1" || !Array.isArray(obj.eventos)) throw new Error("Arquivo n\xE3o \xE9 eventos.v1.");
    const ja = new Set(est2.eventos.map((e) => e.id));
    let n = 0;
    for (const e of obj.eventos) if (e.id && e.data && e.app && e.tipo && !ja.has(e.id)) {
      est2.eventos.push(e);
      n++;
    }
    return n;
  }

  // src/js/extra.js
  var nota = (est2, id) => est2.humores.find((h2) => h2.id === id)?.nota ?? 3;
  var media = (v) => v.reduce((a, b) => a + b, 0) / v.length;
  var addDias = (d, n) => hoje(new Date((/* @__PURE__ */ new Date(d + "T12:00:00")).getTime() + n * 864e5));
  var inicioSemana = (d) => addDias(d, -((diaSemana(d) + 6) % 7));
  var moverMes = (ym, n) => {
    const [y, m] = ym.split("-").map(Number);
    return hoje(new Date(y, m - 1 + n, 1)).slice(0, 7);
  };
  var ultimoDia = (ym) => {
    const [y, m] = ym.split("-").map(Number);
    return hoje(new Date(y, m, 0));
  };
  var mediasPorDia = (est2, es) => {
    var _a;
    const p = {};
    for (const e of es) (p[_a = e.data] || (p[_a] = [])).push(nota(est2, e.humor));
    return Object.fromEntries(Object.entries(p).map(([d, v]) => [d, media(v)]));
  };
  var diasDe = (est2, at) => new Set(est2.entradas.filter((e) => e.atividades.includes(at)).map((e) => e.data));
  var semanaCheia = (ds, ini, vezes) => {
    let c = 0;
    for (let i = 0; i < 7; i++) if (ds.has(addDias(ini, i))) c++;
    return c >= vezes;
  };
  function progressoMeta(est2, meta, ref = hoje()) {
    const ds = diasDe(est2, meta.atividade);
    if (meta.periodo === "dia") return { feito: +ds.has(ref), alvo: 1, ok: ds.has(ref) };
    const ini = inicioSemana(ref);
    let n = 0;
    for (let i = 0; i < 7; i++) if (ds.has(addDias(ini, i))) n++;
    return { feito: n, alvo: meta.vezes, ok: n >= meta.vezes };
  }
  function sequenciaMeta(est2, meta, ref = hoje()) {
    const ds = diasDe(est2, meta.atividade);
    let n = 0;
    if (meta.periodo === "dia") {
      let d = ds.has(ref) ? ref : addDias(ref, -1);
      while (ds.has(d)) {
        n++;
        d = addDias(d, -1);
      }
      return n;
    }
    let ini = inicioSemana(ref);
    if (!semanaCheia(ds, ini, meta.vezes)) ini = addDias(ini, -7);
    while (semanaCheia(ds, ini, meta.vezes)) {
      n++;
      ini = addDias(ini, -7);
    }
    return n;
  }
  var palavras = (est2) => est2.entradas.reduce((s2, e) => {
    const t = (e.nota || "").trim();
    return s2 + (t ? t.split(/\s+/).length : 0);
  }, 0);
  var CONQUISTAS = [
    { id: "seq", nome: "Const\xE2ncia", desc: "dias seguidos (recorde)", lim: [3, 7, 30], valor: (est2) => sequencias(est2.entradas).maior },
    { id: "tot", nome: "Registrador", desc: "entradas", lim: [10, 100, 500], valor: (est2) => est2.entradas.length },
    { id: "nota", nome: "Escritor", desc: "entradas com nota", lim: [10, 50, 200], valor: (est2) => est2.entradas.filter((e) => (e.nota || "").trim()).length },
    { id: "pal", nome: "Palavras", desc: "palavras escritas", lim: [500, 5e3, 2e4], valor: palavras },
    { id: "var", nome: "Variedade", desc: "atividades diferentes", lim: [10, 30, 60], valor: (est2) => new Set(est2.entradas.flatMap((e) => e.atividades)).size },
    { id: "foto", nome: "Fot\xF3grafo", desc: "fotos guardadas", lim: [5, 25, 100], valor: (est2) => est2.entradas.reduce((s2, e) => s2 + (e.fotos?.length || 0), 0) },
    { id: "bom", nome: "Dias bons", desc: "entradas boas ou \xF3timas", lim: [10, 50, 200], valor: (est2) => est2.entradas.filter((e) => nota(est2, e.humor) >= 4).length }
  ];
  var conquistas = (est2) => CONQUISTAS.map((c) => {
    const valor = c.valor(est2), nivel = c.lim.filter((l) => valor >= l).length;
    return { id: c.id, nome: c.nome, desc: c.desc, valor, nivel, proximo: c.lim[nivel] ?? null };
  });
  function periodo(tipo, ref, desl = 0) {
    if (tipo === "semana") {
      const ini = addDias(inicioSemana(ref), 7 * desl);
      return { ini, fim: addDias(ini, 6) };
    }
    const ym = moverMes(ref.slice(0, 7), desl);
    return { ini: ym + "-01", fim: ultimoDia(ym), ym };
  }
  function relatorio(est2, ini, fim) {
    const es = est2.entradas.filter((e) => e.data >= ini && e.data <= fim);
    const md = Object.entries(mediasPorDia(est2, es)).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    return { n: es.length, dias: md.length, media: es.length ? media(es.map((e) => nota(est2, e.humor))) : null, humores: contagemHumores(es), top: contagemAtividades(es).slice(0, 5), melhor: md[0]?.[0] ?? null, pior: md.length > 1 ? md.at(-1)[0] : null };
  }
  function anoStats(est2, ano) {
    const es = est2.entradas.filter((e) => e.data.startsWith(ano + "-"));
    const porMes = Array.from({ length: 12 }, (_, i) => {
      const m = es.filter((e) => +e.data.slice(5, 7) === i + 1);
      return m.length ? media(m.map((e) => nota(est2, e.humor))) : null;
    });
    const mapa = mediasPorDia(est2, es);
    let maiorBons = 0, at = 0, ant = null;
    for (const d of Object.keys(mapa).filter((x) => mapa[x] >= 4).sort()) {
      at = ant && addDias(ant, 1) === d ? at + 1 : 1;
      maiorBons = Math.max(maiorBons, at);
      ant = d;
    }
    return { n: es.length, atividades: es.reduce((s2, e) => s2 + e.atividades.length, 0), porMes, mapa, semana: mediaPorDiaSemana(est2, es), maiorBons, entradas: es };
  }
  var contagemMensal = (entradas, at) => {
    const r = Array(12).fill(0);
    for (const e of entradas) if (e.atividades.includes(at)) r[+e.data.slice(5, 7) - 1]++;
    return r;
  };
  function memorias(est2, ref = hoje()) {
    const out = [];
    for (const [n, rotulo] of [[1, "H\xE1 1 m\xEAs"], [3, "H\xE1 3 meses"], [6, "H\xE1 6 meses"], [12, "H\xE1 1 ano"]]) {
      const ym = moverMes(ref.slice(0, 7), -n), es = est2.entradas.filter((e) => e.data.startsWith(ym));
      if (!es.length) continue;
      const destaque = es.filter((e) => (e.nota || "").trim()).sort((a, b) => b.nota.length - a.nota.length)[0] || null;
      out.push({ rotulo, ym, n: es.length, dias: mediasPorDia(est2, es), top: contagemAtividades(es).slice(0, 3), destaque });
    }
    return out;
  }
  var nesteDia = (est2, ref = hoje()) => ordenar(est2.entradas.filter((e) => e.data.slice(5) === ref.slice(5) && e.data < ref));
  function filtrar(est2, entradas, f2) {
    const t = (f2.texto || "").trim().toLowerCase();
    return entradas.filter((e) => {
      if (f2.fav && !e.favorito) return false;
      if (f2.nota && !(e.nota || "").trim()) return false;
      if (f2.foto && !e.fotos?.length) return false;
      if (f2.audio && !e.audios?.length) return false;
      if (f2.humores?.length && !f2.humores.includes(e.humor)) return false;
      if (f2.atividades?.length && !f2.atividades.every((a) => e.atividades.includes(a))) return false;
      if (t && !(e.nota || "").toLowerCase().includes(t) && !e.atividades.some((a) => nomeAtividade(est2, a).toLowerCase().includes(t))) return false;
      return true;
    });
  }
  function diasImportantes(est2, ref = hoje()) {
    const dif = (a, b) => Math.round((/* @__PURE__ */ new Date(a + "T12:00:00") - /* @__PURE__ */ new Date(b + "T12:00:00")) / 864e5);
    return (est2.dias || []).map((d) => {
      let alvo = d.data, anos = null;
      if (d.anual) {
        const [y0, m, dd] = d.data.split("-").map(Number);
        const em = (y2) => {
          const dt = new Date(y2, m - 1, dd);
          return hoje(dt.getMonth() === m - 1 ? dt : new Date(y2, m, 0));
        };
        const y = +ref.slice(0, 4);
        alvo = em(y);
        if (alvo < ref) alvo = em(y + 1);
        anos = +alvo.slice(0, 4) - y0;
      }
      return { ...d, alvo, anos, dias: dif(alvo, ref) };
    }).sort((a, b) => (a.dias < 0) - (b.dias < 0) || Math.abs(a.dias) - Math.abs(b.dias));
  }
  function moverAtividade(est2, ativId, grupoId) {
    const de = est2.grupos.find((g) => g.atividades.some((a2) => a2.id === ativId)), para = est2.grupos.find((g) => g.id === grupoId);
    if (!de || !para || de === para) return false;
    const a = de.atividades.find((x) => x.id === ativId);
    de.atividades = de.atividades.filter((x) => x !== a);
    para.atividades.push(a);
    return true;
  }
  var hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  var novoSal = () => hex(crypto.getRandomValues(new Uint8Array(16)));
  var hashPin = async (pin, sal) => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(sal + ":" + pin)));
  async function criarPin(pin) {
    if (!/^\d{4,6}$/.test(pin)) throw new Error("O PIN precisa ter de 4 a 6 n\xFAmeros.");
    const sal = novoSal();
    return { sal, hash: await hashPin(pin, sal), len: pin.length };
  }
  async function conferirPin(cfg, pin) {
    return !!cfg && await hashPin(pin, cfg.sal) === cfg.hash;
  }

  // src/js/main.js
  init_dist();

  // node_modules/@capacitor/filesystem/dist/esm/index.js
  init_dist();

  // node_modules/@capacitor/synapse/dist/synapse.mjs
  function s(t) {
    t.CapacitorUtils.Synapse = new Proxy(
      {},
      {
        get(e, n) {
          return new Proxy({}, {
            get(w, o) {
              return (c, p, r) => {
                const i = t.Capacitor.Plugins[n];
                if (i === void 0) {
                  r(new Error(`Capacitor plugin ${n} not found`));
                  return;
                }
                if (typeof i[o] != "function") {
                  r(new Error(`Method ${o} not found in Capacitor plugin ${n}`));
                  return;
                }
                (async () => {
                  try {
                    const a = await i[o](c);
                    p(a);
                  } catch (a) {
                    r(a);
                  }
                })();
              };
            }
          });
        }
      }
    );
  }
  function u(t) {
    t.CapacitorUtils.Synapse = new Proxy(
      {},
      {
        get(e, n) {
          return t.cordova.plugins[n];
        }
      }
    );
  }
  function f(t = false) {
    typeof window > "u" || (window.CapacitorUtils = window.CapacitorUtils || {}, window.Capacitor !== void 0 && !t ? s(window) : window.cordova !== void 0 && u(window));
  }

  // node_modules/@capacitor/filesystem/dist/esm/index.js
  init_definitions();
  var Filesystem = registerPlugin("Filesystem", {
    web: () => Promise.resolve().then(() => (init_web(), web_exports)).then((m) => new m.FilesystemWeb())
  });
  f();

  // node_modules/@capacitor/share/dist/esm/index.js
  init_dist();
  var Share = registerPlugin("Share", {
    web: () => Promise.resolve().then(() => (init_web2(), web_exports2)).then((m) => new m.ShareWeb())
  });

  // src/js/main.js
  var idb = () => new Promise((ok, err) => {
    const r = indexedDB.open("diario", 2);
    r.onupgradeneeded = () => {
      const d = r.result;
      for (const n of ["kv", "midia"]) if (!d.objectStoreNames.contains(n)) d.createObjectStore(n);
    };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => err(r.error);
  });
  var tx = async (loja, modo, fn) => {
    const db = await idb();
    return new Promise((ok, err) => {
      const t = db.transaction(loja, modo), r = fn(t.objectStore(loja));
      t.oncomplete = () => ok(r?.result);
      t.onerror = () => err(t.error);
    });
  };
  var lerDB = () => tx("kv", "readonly", (o) => o.get("estado"));
  var gravarDB = (v) => tx("kv", "readwrite", (o) => o.put(v, "estado"));
  var midiaPut = (id, v) => tx("midia", "readwrite", (o) => o.put(v, id));
  var midiaGet = (id) => tx("midia", "readonly", (o) => o.get(id));
  var midiaDel = (id) => tx("midia", "readwrite", (o) => o.delete(id));
  var midiaChaves = () => tx("midia", "readonly", (o) => o.getAllKeys());
  var midiaUsada = () => new Set(est.entradas.flatMap((e) => [...e.fotos || [], ...e.audios || []]));
  var urls = /* @__PURE__ */ new Map();
  async function urlDe(id, thumb) {
    const k = id + (thumb ? ":t" : "");
    if (!urls.has(k)) {
      const m = await midiaGet(id);
      if (!m) return null;
      urls.set(k, URL.createObjectURL(thumb && m.thumb ? m.thumb : m.blob));
    }
    return urls.get(k);
  }
  async function reduzir(arq, max, q2) {
    const bmp = await createImageBitmap(arq), esc = Math.min(1, max / Math.max(bmp.width, bmp.height)), c = document.createElement("canvas");
    c.width = Math.round(bmp.width * esc);
    c.height = Math.round(bmp.height * esc);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    return new Promise((ok) => c.toBlob(ok, "image/jpeg", q2));
  }
  var base64 = (blob) => new Promise((ok) => {
    const f2 = new FileReader();
    f2.onload = () => ok(f2.result.split(",")[1]);
    f2.readAsDataURL(blob);
  });
  var est;
  var tela = "entradas";
  var mes = hoje().slice(0, 7);
  var busca = "";
  var soFav = false;
  var fNota = false;
  var fFoto = false;
  var fAudio = false;
  var fHum = [];
  var fAt = [];
  var painel = false;
  var app = document.getElementById("app");
  var salvar = () => gravarDB(est);
  var IC = {
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    pencil: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    esq: '<path d="m15 18-6-6 6-6"/>',
    dir: '<path d="m9 18 6-6-6-6"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    entradas: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    stats: '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
    cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
    alvo: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    filtro: '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
    cima: '<path d="m18 15-6-6-6 6"/>',
    baixo: '<path d="m6 9 6 6 6-6"/>',
    mais: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>'
  };
  var ic = (n, tam = 18, cheio = false) => {
    const w = document.createElement("span");
    w.className = "ic";
    w.innerHTML = `<svg viewBox="0 0 24 24" width="${tam}" height="${tam}" fill="${cheio ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
    return w;
  };
  var h = (tag, at = {}, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(at)) {
      if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (k === "style" && typeof v === "object") Object.assign(el.style, v);
      else if (v !== false && v != null) el.setAttribute(k, v === true ? "" : v);
    }
    for (const k of kids.flat(Infinity)) if (k != null && k !== false) el.append(k.nodeType ? k : document.createTextNode(k));
    return el;
  };
  var hum = (id) => est.humores.find((x) => x.id === id) || est.humores[2];
  var MESES = ["janeiro", "fevereiro", "mar\xE7o", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  var fmtData = (d) => {
    const [y, m, dd] = d.split("-");
    return `${DIAS[diaSemana(d)]}, ${+dd} de ${MESES[m - 1]}${y !== hoje().slice(0, 4) ? " de " + y : ""}`;
  };
  var fmtCurta = (d) => {
    const [y, m, dd] = d.split("-");
    return `${DIAS[diaSemana(d)].slice(0, 3)}, ${+dd} ${MESES[m - 1].slice(0, 3)}${y !== hoje().slice(0, 4) ? " " + y : ""}`;
  };
  var mover = (ym, n) => {
    const [y, m] = ym.split("-").map(Number);
    const d = new Date(y, m - 1 + n, 1);
    return hoje(d).slice(0, 7);
  };
  function rosto(id, tam = 40) {
    const x = hum(id), n = x.nota, y = [22, 24, 28, 31, 32][5 - n] ?? 28, c = [6, 4, 0, -4, -6][5 - n] ?? 0;
    const s2 = `<svg viewBox="0 0 48 48" width="${tam}" height="${tam}"><circle cx="24" cy="24" r="22" fill="${x.cor}"/><circle cx="17" cy="19" r="2.4" fill="#0b0f14"/><circle cx="31" cy="19" r="2.4" fill="#0b0f14"/><path d="M15 ${y} Q24 ${y + c * 2} 33 ${y}" stroke="#0b0f14" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
    const w = h("span", { class: "rosto" });
    w.innerHTML = s2;
    return w;
  }
  var aviso = (t) => {
    const a = h("div", { class: "toast" }, t);
    document.body.append(a);
    setTimeout(() => a.remove(), 2600);
  };
  async function entregar(nome, texto, mime) {
    if (Capacitor.isNativePlatform()) {
      const r = await Filesystem.writeFile({ path: nome, data: texto, directory: Directory.Cache, encoding: Encoding.UTF8 });
      await Share.share({ title: nome, url: r.uri });
    } else {
      const a = h("a", { href: URL.createObjectURL(new Blob([texto], { type: mime })), download: nome });
      document.body.append(a);
      a.click();
      a.remove();
    }
  }
  async function exportarPasta() {
    const arq = { "estado.json": JSON.stringify(est, null, 1), "entradas.csv": paraCSV(est), "LEIAME_IA.md": LEIAME };
    for (const e of est.entradas) arq["entradas/" + nomeArquivo(e)] = entradaParaMarkdown(est, e);
    const ids = [...midiaUsada()];
    if (!Capacitor.isNativePlatform()) {
      await entregar("estado.json", arq["estado.json"], "application/json");
      return "Baixei o estado.json (a pasta completa s\xF3 no celular).";
    }
    for (const [p, d] of Object.entries(arq)) await Filesystem.writeFile({ path: "DiarioIA/" + p, data: d, directory: Directory.Documents, encoding: Encoding.UTF8, recursive: true });
    for (const id of ids) {
      const m = await midiaGet(id);
      if (m) await Filesystem.writeFile({ path: "DiarioIA/midia/" + id, data: await base64(m.blob), directory: Directory.Documents, recursive: true });
    }
    return `Gravei ${est.entradas.length} entradas e ${ids.length} arquivos de m\xEDdia em Documentos/DiarioIA`;
  }
  var LEIAME = `# Di\xE1rio \u2014 pacote para IA

Gerado pelo app Di\xE1rio (100% local). Cole/aponte esta pasta para o Claude Code, Claude, Gemini ou outro.

- \`estado.json\` (schema diario.v1): fonte da verdade. humores, grupos, atividades (arquivadas t\xEAm arquivada: true), escalas, entradas, metas, dias importantes, eventos.
- \`midia/\`: fotos (.jpg) e notas de voz (.webm) citadas nas entradas (campos fotos e audios).
- \`entradas/AAAA-MM-DD_HHMM.md\`: uma entrada por arquivo, formato da se\xE7\xE3o 7.3 do plano. Chave \xFAnica = data+hora.
- \`entradas.csv\`: mesmo layout do CSV do Daylio (full_date,date,weekday,time,mood,activities,scales,note_title,note).
- Humor: rad=5, good=4, meh=3, bad=2, awful=1.

Regras: o campo "Relato" \xE9 o texto original do usu\xE1rio e NUNCA deve ser editado. Resumos e insights ficam em outras pastas.
Eventos de outros apps (WorkoutPro etc.) ficam em \`estado.json\` \u2192 \`eventos\` (contrato eventos.v1).
`;
  function pedirArquivo(aceita, aoLer) {
    const i = h("input", { type: "file", accept: aceita, style: { display: "none" }, onchange: async () => {
      const f2 = i.files[0];
      if (f2) {
        try {
          await aoLer(await f2.text());
        } catch (e) {
          aviso("Erro: " + e.message);
        }
      }
      i.remove();
    } });
    document.body.append(i);
    i.click();
  }
  function render() {
    app.replaceChildren(
      h("main", {}, ({ entradas: vEntradas, stats: vStats, cal: vCal, mais: vMais }[tela] || vMais)()),
      h("nav", {}, ...[["entradas", "Entradas"], ["stats", "Estat\xEDsticas"], ["novo", "Novo"], ["cal", "Calend\xE1rio"], ["mais", "Mais"]].map(([id, t]) => h("button", { class: (id === tela ? "on " : "") + (id === "novo" ? "fab" : ""), "aria-label": t, onclick: () => id === "novo" ? editar() : ir(id) }, ic(id === "novo" ? "plus" : id, id === "novo" ? 24 : 20), id === "novo" ? null : t)))
    );
  }
  var ir = (t) => {
    tela = t;
    render();
  };
  var topo = (titulo, ...dir) => h("header", {}, h("h1", {}, titulo), h("div", { class: "dir" }, ...dir));
  var seletorMes = () => h("div", { class: "mes" }, h("button", { class: "icone", "aria-label": "M\xEAs anterior", onclick: () => {
    mes = mover(mes, -1);
    render();
  } }, ic("esq")), h("b", {}, `${MESES[+mes.slice(5) - 1]} ${mes.slice(0, 4)}`), h("button", { class: "icone", "aria-label": "Pr\xF3ximo m\xEAs", onclick: () => {
    mes = mover(mes, 1);
    render();
  } }, ic("dir")));
  var doMes = () => est.entradas.filter((e) => e.data.startsWith(mes));
  function cartao(e) {
    const x = hum(e.humor);
    const acts = e.atividades.map((id) => h("span", { class: "chip", style: { background: x.cor + "33", color: x.cor } }, nomeAtividade(est, id)));
    const esc = est.escalas.filter((s2) => typeof e.escalas?.[s2.id] === "number").map((s2) => h("div", { class: "escala" }, `${s2.nome} ${e.escalas[s2.id]}`, h("i", { style: { width: e.escalas[s2.id] / s2.max * 100 + "%", background: x.cor } })));
    return h(
      "article",
      { class: "card", style: { borderLeftColor: x.cor } },
      h(
        "div",
        { class: "cab" },
        rosto(e.humor),
        h("div", {}, h("b", {}, fmtCurta(e.data)), h("small", {}, `${x.nome} \xB7 ${e.hora}`)),
        h("button", { class: "icone fav" + (e.favorito ? " on" : ""), "aria-label": "Favoritar", onclick: async () => {
          e.favorito = !e.favorito;
          await salvar();
          render();
        } }, ic("star", 18, e.favorito)),
        h("button", { class: "icone", "aria-label": "Editar", onclick: () => editar(e) }, ic("pencil"))
      ),
      acts.length ? h("div", { class: "chips" }, acts) : null,
      esc,
      e.nota ? h("p", { class: "nota" }, e.nota) : null,
      e.fotos?.length ? h("div", { class: "fotos" }, e.fotos.map((id, i) => foto(id, () => visor(e.fotos, i, e)))) : null,
      e.audios?.length ? e.audios.map((id) => audio(id)) : null
    );
  }
  var tog = (arr, v) => arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
  function painelFiltros() {
    return h(
      "section",
      { class: "como" },
      h("div", { class: "chips", style: { marginTop: 0 } }, h("button", { class: "chip" + (soFav ? " sel" : ""), onclick: () => {
        soFav = !soFav;
        render();
      } }, "Favoritas"), h("button", { class: "chip" + (fNota ? " sel" : ""), onclick: () => {
        fNota = !fNota;
        render();
      } }, "Com nota"), h("button", { class: "chip" + (fFoto ? " sel" : ""), onclick: () => {
        fFoto = !fFoto;
        render();
      } }, "Com foto"), h("button", { class: "chip" + (fAudio ? " sel" : ""), onclick: () => {
        fAudio = !fAudio;
        render();
      } }, "Com \xE1udio")),
      h("h3", {}, "Humor"),
      h("div", { class: "chips", style: { marginTop: 0 } }, est.humores.map((x) => h("button", { class: "chip" + (fHum.includes(x.id) ? " sel" : ""), style: { background: x.cor + "33", color: x.cor }, onclick: () => {
        fHum = tog(fHum, x.id);
        render();
      } }, x.nome))),
      h("h3", {}, "Atividades (todas as escolhidas ao mesmo tempo)"),
      h("select", { onchange: (ev) => {
        if (ev.target.value) {
          fAt = [.../* @__PURE__ */ new Set([...fAt, ev.target.value])];
          render();
        }
      } }, h("option", { value: "" }, "Adicionar atividade\u2026"), todasAtividades().map((a) => h("option", { value: a.id }, `${a.nome} (${a.grupo})`))),
      fAt.length ? h("div", { class: "chips", style: { marginTop: 0 } }, fAt.map((id) => h("button", { class: "chip sel", onclick: () => {
        fAt = fAt.filter((x) => x !== id);
        render();
      } }, nomeAtividade(est, id), ic("x", 12)))) : null,
      h("button", { class: "link", onclick: () => {
        soFav = fNota = fFoto = fAudio = false;
        fHum = [];
        fAt = [];
        busca = "";
        render();
      } }, "Limpar tudo")
    );
  }
  function diasBox() {
    const prox = diasImportantes(est).filter((d) => d.dias >= 0 && d.dias <= 7);
    if (!prox.length) return null;
    return h("section", { class: "como" }, h("b", {}, "Dias importantes"), prox.map((d) => h("div", { class: "linha" }, h("span", {}, d.nome), h("small", {}, textoDias(d)))));
  }
  function vEntradas() {
    const lista = filtrar(est, ordenar(est.entradas), { texto: busca, fav: soFav, nota: fNota, foto: fFoto, audio: fAudio, humores: fHum, atividades: fAt });
    const nFiltros = soFav + fNota + fFoto + fAudio + fHum.length + fAt.length;
    const ult = ordenar(est.entradas)[0];
    const dias = ult ? Math.round((new Date(hoje()) - new Date(ult.data)) / 864e5) : null;
    const caixa = h("input", { type: "search", placeholder: "Buscar em notas e atividades\u2026", value: busca, oninput: (ev) => {
      busca = ev.target.value;
      const p = ev.target.selectionStart;
      render();
      const n = document.querySelector("input[type=search]");
      n.focus();
      n.setSelectionRange(p, p);
    } });
    return h(
      "div",
      {},
      topo("Entradas", h("button", { class: nFiltros || painel ? "on" : "", onclick: () => {
        painel = !painel;
        render();
      } }, ic("filtro", 16), nFiltros ? `Filtros \xB7 ${nFiltros}` : "Filtros")),
      caixa,
      painel ? painelFiltros() : null,
      h("section", { class: "como" }, h("b", {}, "Como voc\xEA est\xE1?"), h("div", { class: "humores" }, est.humores.map((x) => h("button", { onclick: () => editar(null, x.id), "aria-label": x.nome }, rosto(x.id, 46))))),
      resumoMetas(),
      diasBox(),
      nesteDiaBox(),
      dias > 0 ? h("p", { class: "muted" }, `${dias} dia${dias > 1 ? "s" : ""} desde a \xFAltima entrada`) : null,
      lista.length ? h("p", { class: "muted" }, nFiltros || busca ? `${lista.length} de ${est.entradas.length} entradas` : null) : null,
      lista.length ? lista.map(cartao) : h("p", { class: "vazio" }, est.entradas.length ? "Nada encontrado." : "Nenhuma entrada ainda. Toque num rosto para come\xE7ar.")
    );
  }
  function foto(id, aoTocar) {
    const i = h("img", { class: "thumb", alt: "Foto", onclick: aoTocar });
    urlDe(id, true).then((u2) => u2 && (i.src = u2));
    return i;
  }
  function audio(id) {
    const a = h("audio", { controls: true, preload: "none", class: "audio" });
    urlDe(id).then((u2) => u2 && (a.src = u2));
    return a;
  }
  function addFoto(e, camera, redesenhar) {
    const i = h("input", { type: "file", accept: "image/*", ...camera ? { capture: "environment" } : { multiple: true }, style: { display: "none" } });
    i.addEventListener("change", async () => {
      try {
        for (const f2 of i.files) {
          const id = uid("f") + ".jpg";
          await midiaPut(id, { tipo: "foto", blob: await reduzir(f2, 1600, 0.85), thumb: await reduzir(f2, 320, 0.7), criada: Date.now() });
          e.fotos = [...e.fotos || [], id];
        }
      } catch (err) {
        aviso("N\xE3o consegui usar a foto: " + err.message);
      }
      i.remove();
      redesenhar();
    });
    document.body.append(i);
    i.click();
  }
  var gravando = null;
  async function gravar(e, redesenhar) {
    if (gravando) {
      gravando.stop();
      return;
    }
    try {
      const fluxo = await navigator.mediaDevices.getUserMedia({ audio: true }), mr = new MediaRecorder(fluxo), partes = [], ini = Date.now();
      mr.ondataavailable = (ev) => ev.data.size && partes.push(ev.data);
      mr.onstop = async () => {
        fluxo.getTracks().forEach((t) => t.stop());
        gravando = null;
        const tipo = (mr.mimeType || "audio/webm").split(";")[0], ext = { "audio/webm": "webm", "audio/ogg": "ogg", "audio/mp4": "m4a" }[tipo] || "webm";
        const id = uid("v") + "." + ext;
        await midiaPut(id, { tipo: "audio", blob: new Blob(partes, { type: tipo }), dur: Math.round((Date.now() - ini) / 1e3), criada: Date.now() });
        e.audios = [...e.audios || [], id];
        redesenhar();
      };
      mr.start();
      gravando = mr;
      redesenhar();
    } catch (err) {
      aviso("Microfone indispon\xEDvel: " + err.message);
    }
  }
  function visor(ids, i, entrada) {
    const v = h("div", { class: "visor" });
    document.body.append(v);
    const pintar = () => {
      const img = h("img", { alt: "Foto" });
      urlDe(ids[i]).then((u2) => u2 && (img.src = u2));
      v.replaceChildren(
        img,
        h(
          "div",
          { class: "vbar" },
          h("button", { class: "icone", "aria-label": "Anterior", disabled: i === 0, onclick: () => {
            i--;
            pintar();
          } }, ic("esq", 24)),
          h("small", {}, `${i + 1} / ${ids.length}`),
          h("button", { class: "icone", "aria-label": "Pr\xF3xima", disabled: i === ids.length - 1, onclick: () => {
            i++;
            pintar();
          } }, ic("dir", 24)),
          entrada ? h("button", { onclick: () => {
            v.remove();
            editar(entrada);
          } }, "Abrir entrada") : null
        ),
        h("button", { class: "icone vx", "aria-label": "Fechar", onclick: () => v.remove() }, ic("x", 24))
      );
    };
    pintar();
  }
  function telaGaleria() {
    sub("Galeria de fotos", () => {
      var _a;
      const itens = ordenar(est.entradas).flatMap((e) => (e.fotos || []).map((id) => ({ id, e })));
      if (!itens.length) return h("p", { class: "vazio" }, "Nenhuma foto ainda. Adicione fotos ao registrar uma entrada.");
      const meses = {};
      for (const it of itens) (meses[_a = it.e.data.slice(0, 7)] || (meses[_a] = [])).push(it);
      return Object.entries(meses).map(([ym, lst]) => h(
        "section",
        {},
        h("h3", {}, `${MESES[+ym.slice(5) - 1]} ${ym.slice(0, 4)} \xB7 ${lst.length}`),
        h("div", { class: "galeria" }, lst.map((it) => foto(it.id, () => visor(lst.map((x) => x.id), lst.indexOf(it), it.e))))
      ));
    });
  }
  async function backupMidia() {
    const ids = [...midiaUsada()];
    if (!ids.length) return aviso("N\xE3o h\xE1 fotos nem \xE1udios para guardar");
    const itens = {};
    for (const id of ids) {
      const m = await midiaGet(id);
      if (m) itens[id] = { tipo: m.tipo, mime: m.blob.type, dur: m.dur, dados: await base64(m.blob), thumb: m.thumb ? await base64(m.thumb) : null };
    }
    await entregar(`diario-midia-${hoje()}.json`, JSON.stringify({ schema: "diario.midia.v1", itens }), "application/json");
  }
  async function restaurarMidia(o) {
    const bl = async (b64, tipo) => new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))], { type: tipo });
    let n = 0;
    for (const [id, m] of Object.entries(o.itens || {})) {
      await midiaPut(id, { tipo: m.tipo, blob: await bl(m.dados, m.mime), thumb: m.thumb ? await bl(m.thumb, "image/jpeg") : void 0, dur: m.dur, criada: Date.now() });
      n++;
    }
    return n;
  }
  function editar(orig, humorIni, dataIni) {
    const e = orig ? structuredClone(orig) : { data: dataIni || hoje(), hora: agora(), humor: humorIni || null, atividades: [], escalas: {}, nota: "" };
    let etapa = humorIni || orig ? 2 : 1;
    const sheet = h("div", { class: "sheet" });
    document.body.append(sheet);
    const fechar = () => sheet.remove();
    const desenhar = () => {
      if (etapa === 1) {
        sheet.replaceChildren(
          topo("Como voc\xEA est\xE1?", h("button", { class: "icone", "aria-label": "Fechar", onclick: fechar }, ic("x"))),
          h("div", { class: "quando" }, h("input", { type: "date", value: e.data, onchange: (ev) => e.data = ev.target.value }), h("input", { type: "time", value: e.hora, onchange: (ev) => e.hora = ev.target.value })),
          h("div", { class: "humores grande" }, est.humores.map((x) => h("button", { class: e.humor === x.id ? "on" : "", onclick: () => {
            e.humor = x.id;
            desenhar();
          } }, rosto(x.id, 56), h("small", {}, x.nome)))),
          h("button", { class: "primario", disabled: !e.humor, onclick: () => {
            etapa = 2;
            desenhar();
          } }, "Continuar")
        );
        return;
      }
      const cor = hum(e.humor).cor;
      sheet.replaceChildren(
        topo("O que voc\xEA fez?", h("button", { onclick: () => {
          etapa = 1;
          desenhar();
        } }, rosto(e.humor, 28)), h("button", { class: "icone", "aria-label": "Fechar", onclick: fechar }, ic("x"))),
        h(
          "div",
          { class: "corpo" },
          gruposVis().map((g) => ativos(g).length ? h("section", {}, h("h3", {}, h("span", { class: "ponto", style: { background: g.cor || "var(--mut)" } }), g.nome), h("div", { class: "tiles" }, ativos(g).map((a) => h("button", { class: "tile" + (e.atividades.includes(a.id) ? " on" : ""), style: e.atividades.includes(a.id) ? { background: cor + "33", borderColor: cor } : {}, onclick: () => {
            e.atividades = e.atividades.includes(a.id) ? e.atividades.filter((x) => x !== a.id) : [...e.atividades, a.id];
            desenhar();
          } }, h("span", {}, a.icone), a.nome)))) : null),
          est.escalas.map((s2) => h(
            "section",
            {},
            h("h3", {}, `${s2.nome} (${s2.min}\u2013${s2.max})`),
            h("input", { type: "range", min: s2.min, max: s2.max, value: e.escalas[s2.id] ?? Math.round((s2.min + s2.max) / 2), oninput: (ev) => {
              e.escalas[s2.id] = +ev.target.value;
              ev.target.nextSibling.textContent = ev.target.value;
            } }),
            h("small", {}, e.escalas[s2.id] ?? "n\xE3o definido (mova o controle)"),
            e.escalas[s2.id] != null ? h("button", { class: "link", onclick: () => {
              delete e.escalas[s2.id];
              desenhar();
            } }, "limpar") : null
          )),
          h(
            "section",
            {},
            h("h3", {}, "Nota"),
            est.modelos.length ? h("div", { class: "chips" }, est.modelos.map((m) => h("button", { class: "chip", onclick: () => {
              e.nota = (e.nota ? e.nota + "\n\n" : "") + m.texto;
              desenhar();
            } }, "+ " + m.nome))) : null,
            h("textarea", { rows: 8, placeholder: "Escreva ou dite o que quiser\u2026", oninput: (ev) => e.nota = ev.target.value }, e.nota)
          ),
          h(
            "section",
            {},
            h("h3", {}, "Fotos"),
            e.fotos?.length ? h("div", { class: "fotos" }, e.fotos.map((id, i) => h("div", { class: "fx" }, foto(id, () => visor(e.fotos, i)), h("button", { class: "icone rm", "aria-label": "Remover foto", onclick: () => {
              e.fotos = e.fotos.filter((x) => x !== id);
              desenhar();
            } }, ic("x", 14))))) : null,
            h("div", { class: "dir", style: { marginTop: "8px" } }, h("button", { onclick: () => addFoto(e, true, desenhar) }, "Tirar foto"), h("button", { onclick: () => addFoto(e, false, desenhar) }, "Da galeria"))
          ),
          h(
            "section",
            {},
            h("h3", {}, "Nota de voz"),
            e.audios?.map((id) => h("div", { class: "fx audiox" }, audio(id), h("button", { class: "icone", "aria-label": "Remover \xE1udio", onclick: () => {
              e.audios = e.audios.filter((x) => x !== id);
              desenhar();
            } }, ic("x", 14)))),
            h("button", { class: gravando ? "perigo" : "", style: { marginTop: "8px" }, onclick: () => gravar(e, desenhar) }, gravando ? "Parar grava\xE7\xE3o" : "Gravar")
          )
        ),
        h(
          "div",
          { class: "rodape" },
          orig ? h("button", { class: "perigo", onclick: async () => {
            if (confirm("Apagar esta entrada? N\xE3o d\xE1 para desfazer.")) {
              est.entradas = est.entradas.filter((x) => x.id !== orig.id);
              await salvar();
              fechar();
              render();
            }
          } }, "Apagar") : null,
          orig ? h("button", { class: "icone", "aria-label": "Compartilhar", onclick: () => compartilhar(orig) }, ic("upload")) : null,
          h("button", { class: "primario", onclick: async () => {
            salvarEntrada(est, e);
            await salvar();
            fechar();
            render();
            aviso("Salvo");
          } }, "Salvar")
        )
      );
    };
    desenhar();
  }
  function barras(vals, rot, max = 5) {
    return h("div", { class: "barras" }, vals.map((v, i) => h("div", { class: "b" }, h("i", { style: { height: v ? v / max * 100 + "%" : "0", background: v ? est.humores.find((x) => x.nota === Math.round(v))?.cor : "transparent" } }), h("small", {}, rot[i]))));
  }
  function vStats() {
    const es = doMes(), m = sequencias(est.entradas);
    const dias = new Date(+mes.slice(0, 4), +mes.slice(5), 0).getDate();
    const ser = Object.fromEntries(serieDoMes(est, mes));
    const cont = contagemAtividades(es), grupos = contagemGrupos(est, es);
    const sel = { humor: est.humores[0].id };
    const juntosBox = h("div");
    const pintarJuntos = () => {
      const j = juntos(es, { humor: sel.humor });
      juntosBox.replaceChildren(h("small", { class: "muted" }, `${j.total} entradas com este humor`), j.lista.slice(0, 8).map(([id, n]) => h("div", { class: "linha" }, h("span", {}, nomeAtividade(est, id)), h("b", {}, n + "\xD7"))));
    };
    const ch = h("div", { class: "chips" }, est.humores.map((x) => h("button", { class: "chip", style: { background: x.cor + "33", color: x.cor }, onclick: () => {
      sel.humor = x.id;
      pintarJuntos();
    } }, x.nome)));
    pintarJuntos();
    const hc = contagemHumores(es), nome = (id) => nomeAtividade(est, id);
    return h(
      "div",
      {},
      topo("Estat\xEDsticas"),
      seletorMes(),
      h("button", { class: "item", onclick: telaAno }, h("b", {}, "Estat\xEDsticas do ano"), h("small", {}, "mapa do ano, meses e relat\xF3rio anual")),
      h("section", { class: "cx" }, h("h3", {}, "Sequ\xEAncia"), h("p", {}, h("b", {}, m.atual), " dias seguidos \xB7 maior sequ\xEAncia: ", h("b", {}, m.maior))),
      es.length < 3 ? h("p", { class: "vazio" }, "Poucos dados neste m\xEAs.") : null,
      h("section", { class: "cx" }, h("h3", {}, "Humor por dia"), barras(Array.from({ length: dias }, (_, i) => ser[i + 1] ?? null), Array.from({ length: dias }, (_, i) => (i + 1) % 5 === 1 ? i + 1 : ""))),
      h("section", { class: "cx" }, h("h3", {}, "Humor por dia da semana"), barras(mediaPorDiaSemana(est, es), DIAS.map((d) => d[0].toUpperCase()))),
      h("section", { class: "cx" }, h("h3", {}, "Contagem de humores"), h("div", { class: "chips" }, est.humores.map((x) => h("span", { class: "chip", style: { background: x.cor + "33", color: x.cor } }, `${x.nome} ${hc[x.id] || 0}`)))),
      h("section", { class: "cx" }, h("h3", {}, "Atividades"), cont.length ? cont.slice(0, 12).map(([id, n]) => h("div", { class: "linha" }, h("span", {}, nome(id)), h("b", {}, n))) : h("small", { class: "muted" }, "Sem atividades no m\xEAs.")),
      h("section", { class: "cx" }, h("h3", {}, "Grupos"), grupos.map(([id, n]) => h("div", { class: "linha" }, h("span", {}, est.grupos.find((g) => g.id === id).nome), h("b", {}, n)))),
      h("section", { class: "cx" }, h("h3", {}, "Muitas vezes juntos"), ch, juntosBox),
      ...est.escalas.map((s2) => {
        const v = mediaEscala(es, s2.id);
        return h("section", { class: "cx" }, h("h3", {}, `${s2.nome} \u2014 m\xE9dia do m\xEAs`), h("p", {}, v == null ? "Sem dados" : v.toFixed(1) + " / " + s2.max));
      })
    );
  }
  function vCal() {
    var _a;
    const [y, m] = mes.split("-").map(Number), ini = new Date(y, m - 1, 1).getDay(), dias = new Date(y, m, 0).getDate();
    const por = {};
    for (const e of doMes()) (por[_a = +e.data.slice(8)] || (por[_a] = [])).push(e);
    const cel = [];
    for (let i = 0; i < ini; i++) cel.push(h("div"));
    for (let d = 1; d <= dias; d++) {
      const lst = por[d];
      const data = `${mes}-${String(d).padStart(2, "0")}`;
      cel.push(h(
        "button",
        { class: "dia", onclick: () => lst ? (busca = "", ir("entradas")) : editar(null, null, data) },
        h("small", {}, d),
        lst ? rosto(ordenar(lst)[0].humor, 30) : ic("plus")
      ));
    }
    const hc = contagemHumores(doMes());
    return h(
      "div",
      {},
      topo("Calend\xE1rio"),
      seletorMes(),
      h("div", { class: "sem" }, DIAS.map((d) => h("small", {}, d[0].toUpperCase()))),
      h("div", { class: "grade" }, cel),
      h("div", { class: "chips" }, est.humores.map((x) => h("span", { class: "chip", style: { background: x.cor + "33", color: x.cor } }, `${x.nome} ${hc[x.id] || 0}`)))
    );
  }
  function vMais() {
    const item = (t, sub2, fn) => h("button", { class: "item", onclick: fn }, h("b", {}, t), sub2 ? h("small", {}, sub2) : null);
    return h(
      "div",
      {},
      topo("Mais"),
      item("Metas", est.metas.length ? `${est.metas.length} ativas` : "sequ\xEAncias e desafios", telaMetas),
      item("Conquistas", `${conquistas(est).reduce((s2, c) => s2 + c.nivel, 0)} estrelas`, telaConquistas),
      item("Relat\xF3rios", "semana e m\xEAs, com compara\xE7\xE3o", telaRelatorios),
      item("Galeria de fotos", `${est.entradas.reduce((n, e) => n + (e.fotos?.length || 0), 0)} fotos`, telaGaleria),
      item("Mem\xF3rias", "o que aconteceu antes", telaMemorias),
      item("Dias importantes", est.dias.length ? `${est.dias.length} marcados` : "contagem regressiva", telaDias),
      item("Estat\xEDsticas do ano", "mapa do ano e meses", telaAno),
      h("h4", {}, "Personalizar"),
      item("Editar atividades", `${est.grupos.length} grupos`, telaAtividades),
      item("Editar escalas", `${est.escalas.length} escalas`, telaEscalas),
      item("Editar humores", `${est.humores.length} humores`, telaHumores),
      item("Modelos de escrita", `${est.modelos.length}`, telaModelos),
      item("Bloqueio por PIN", est.config.pin ? "ligado" : "desligado", telaPin),
      item("Lembrete di\xE1rio", est.config.lembrete || "desligado", telaLembrete),
      h("h4", {}, "Dados (ficam s\xF3 no seu celular)"),
      item("Verificar atualiza\xE7\xE3o", "vers\xE3o " + (window.DIARIO_VERSAO || "?"), async () => {
        aviso("Verificando\u2026");
        const r = await window.DiarioVerificar();
        if (r === "pronta") {
          aviso("Atualiza\xE7\xE3o baixada. Reabrindo\u2026");
          setTimeout(() => location.reload(), 900);
        } else aviso(r);
      }),
      item("Exportar pasta para IA / Obsidian", "entradas .md + estado.json + CSV", async () => aviso(await exportarPasta().catch((x) => "Erro: " + x.message))),
      item("Backup completo (JSON)", "compartilhar arquivo", () => entregar(`diario-backup-${hoje()}.json`, JSON.stringify(est), "application/json")),
      item("Backup de fotos e \xE1udio", "arquivo separado (pode ser grande)", backupMidia),
      item("Exportar CSV", "mesmo layout do Daylio", () => entregar(`diario-${hoje()}.csv`, paraCSV(est), "text/csv")),
      item("Importar CSV do Daylio", "n\xE3o duplica (data+hora)", () => pedirArquivo(".csv,text/csv", async (t) => {
        const r = importarCSV(est, t);
        await salvar();
        render();
        aviso(`${r.lidas} lidas, ${r.novas} novas`);
      })),
      item("Restaurar backup (JSON)", "dados ou m\xEDdia; junta ou substitui", () => pedirArquivo(".json", async (t) => {
        const o = JSON.parse(t);
        if (o.schema === "diario.midia.v1") {
          const n = await restaurarMidia(o);
          return aviso(`${n} arquivos de m\xEDdia restaurados`);
        }
        est = importarJSON(est, o, confirm("Substituir TUDO pelo backup?\nOK = substituir \xB7 Cancelar = s\xF3 juntar") ? "substituir" : "juntar");
        await salvar();
        render();
        aviso("Restaurado");
      })),
      item("Importar eventos de outros apps", "WorkoutPro etc. (eventos.v1)", () => pedirArquivo(".json", async (t) => {
        const n = importarEventos(est, JSON.parse(t));
        await salvar();
        aviso(`${n} eventos novos`);
      })),
      h("p", { class: "muted" }, `${est.entradas.length} entradas \xB7 ${est.eventos.length} eventos \xB7 v${window.DIARIO_VERSAO || "?"}`)
    );
  }
  function sub(titulo, corpo, aoFechar) {
    const s2 = h("div", { class: "sheet" });
    document.body.append(s2);
    const fechar = () => {
      s2.remove();
      aoFechar ? aoFechar() : render();
    };
    const redo = () => s2.replaceChildren(topo(titulo, h("button", { onclick: fechar }, "Fechar")), h("div", { class: "corpo" }, corpo(redo, fechar)));
    redo();
    return fechar;
  }
  var pergunta = (t, v = "") => {
    const r = prompt(t, v);
    return r && r.trim() ? r.trim() : null;
  };
  var gruposVis = () => est.grupos.filter((g) => !g.arquivado);
  var ativos = (g) => g.atividades.filter((a) => !a.arquivada);
  var EMOJIS = ["\u{1F634}", "\u{1F971}", "\u{1F6CC}", "\u{1F3CB}\uFE0F", "\u{1F3C3}", "\u{1F6B6}", "\u{1F9D8}", "\u{1F6B4}", "\u26BD", "\u{1F4A7}", "\u{1F957}", "\u{1F34E}", "\u{1F354}", "\u{1F355}", "\u2615", "\u{1F37A}", "\u{1F48A}", "\u{1FA7A}", "\u{1F6BF}", "\u{1F4DA}", "\u270D\uFE0F", "\u{1F4BC}", "\u{1F4BB}", "\u{1F3AE}", "\u{1F3AC}", "\u{1F3B5}", "\u{1F4D6}", "\u{1F9F9}", "\u{1F373}", "\u{1F6D2}", "\u{1F697}", "\u2708\uFE0F", "\u{1F3D6}\uFE0F", "\u{1F327}\uFE0F", "\u2600\uFE0F", "\u2764\uFE0F", "\u{1F46A}", "\u{1F9D1}\u200D\u{1F91D}\u200D\u{1F9D1}", "\u{1F389}", "\u{1F9CD}", "\u{1F436}", "\u{1F64F}", "\u{1F9E0}", "\u{1F624}", "\u{1F622}", "\u{1F60A}", "\u{1F912}", "\u{1F4B0}", "\u{1F4DE}", "\u{1F3A8}", "\u{1F331}", "\u{1F9E9}"];
  function telaAtividades() {
    sub("Editar atividades", (redo) => [
      gruposVis().map((g, gi, vis) => h(
        "section",
        {},
        h(
          "div",
          { class: "linha" },
          h("h3", {}, h("span", { class: "ponto", style: { background: g.cor || "var(--mut)" } }), g.nome),
          h(
            "span",
            { class: "acoes" },
            h("button", { class: "icone", "aria-label": "Subir grupo", disabled: gi === 0, onclick: async () => {
              const i = est.grupos.indexOf(g), j = est.grupos.indexOf(vis[gi - 1]);
              [est.grupos[i], est.grupos[j]] = [est.grupos[j], est.grupos[i]];
              await salvar();
              redo();
            } }, ic("cima", 16)),
            h("button", { class: "icone", "aria-label": "Descer grupo", disabled: gi === vis.length - 1, onclick: async () => {
              const i = est.grupos.indexOf(g), j = est.grupos.indexOf(vis[gi + 1]);
              [est.grupos[i], est.grupos[j]] = [est.grupos[j], est.grupos[i]];
              await salvar();
              redo();
            } }, ic("baixo", 16)),
            h("button", { class: "link", onclick: () => editarGrupo(g, redo) }, "editar")
          )
        ),
        h(
          "div",
          { class: "tiles" },
          ativos(g).map((a) => h("button", { class: "tile", onclick: () => editarAtividade(g, a, redo) }, h("span", {}, a.icone), a.nome)),
          h("button", { class: "tile novo", onclick: () => editarAtividade(g, { nome: "", icone: "\u2022" }, redo, true) }, ic("plus"), "adicionar")
        )
      )),
      h("button", { class: "primario", onclick: async () => {
        const n = pergunta("Nome do novo grupo");
        if (n) {
          est.grupos.push({ id: uid("g"), nome: n, atividades: [] });
          await salvar();
          redo();
        }
      } }, "Novo grupo")
    ]);
  }
  function editarAtividade(g, a, aoFechar, novo = false) {
    const d = { nome: a.nome, icone: a.icone, grupo: g.id };
    sub(novo ? "Nova atividade" : "Editar atividade", (redo, fechar) => {
      const lista = ativos(g), idx = lista.indexOf(a);
      const mexer = (n) => async () => {
        const i = g.atividades.indexOf(a), j = g.atividades.indexOf(lista[idx + n]);
        [g.atividades[i], g.atividades[j]] = [g.atividades[j], g.atividades[i]];
        await salvar();
        redo();
      };
      return [
        h("input", { value: d.nome, placeholder: "Nome", oninput: (ev) => d.nome = ev.target.value }),
        h("h3", {}, "\xCDcone (escolha, ou digite/cole um emoji ou letra)"),
        h("input", { value: d.icone, maxlength: 6, "aria-label": "\xCDcone", oninput: (ev) => d.icone = ev.target.value }),
        h("div", { class: "emojis" }, EMOJIS.map((em) => h("button", { class: "icone" + (d.icone === em ? " on" : ""), onclick: () => {
          d.icone = em;
          redo();
        } }, em))),
        h("h3", {}, "Grupo"),
        h("select", { onchange: (ev) => d.grupo = ev.target.value }, gruposVis().map((x) => h("option", { value: x.id, selected: x.id === d.grupo }, x.nome))),
        novo ? null : h("div", { class: "linha" }, h("span", {}, "Ordem no grupo"), h("span", { class: "acoes" }, h("button", { class: "icone", "aria-label": "Subir", disabled: idx <= 0, onclick: mexer(-1) }, ic("cima", 16)), h("button", { class: "icone", "aria-label": "Descer", disabled: idx >= lista.length - 1, onclick: mexer(1) }, ic("baixo", 16)))),
        h(
          "div",
          { class: "rodape" },
          novo ? null : h("button", { class: "perigo", onclick: async () => {
            if (confirm(`Arquivar "${a.nome}"? Some das telas de registro, mas as entradas antigas mant\xEAm o nome. As metas dela s\xE3o apagadas.`)) {
              a.arquivada = true;
              est.metas = est.metas.filter((m) => m.atividade !== a.id);
              await salvar();
              fechar();
            }
          } }, "Arquivar"),
          h("button", { class: "primario", onclick: async () => {
            const nome = d.nome.trim();
            if (!nome) return aviso("D\xEA um nome");
            const icone = (d.icone || "").trim() || "\u2022";
            if (novo) est.grupos.find((x) => x.id === d.grupo).atividades.push({ id: uid("a"), nome, icone });
            else {
              a.nome = nome;
              a.icone = icone;
              if (d.grupo !== g.id) moverAtividade(est, a.id, d.grupo);
            }
            await salvar();
            fechar();
          } }, "Salvar")
        )
      ];
    }, aoFechar);
  }
  function editarGrupo(g, aoFechar) {
    const d = { nome: g.nome, cor: g.cor || "#868d95" };
    sub("Editar grupo", (redo, fechar) => [
      h("input", { value: d.nome, oninput: (ev) => d.nome = ev.target.value }),
      h("h3", {}, "Cor do grupo"),
      h("input", { type: "color", value: d.cor, oninput: (ev) => d.cor = ev.target.value }),
      h(
        "div",
        { class: "rodape" },
        h("button", { class: "perigo", onclick: async () => {
          if (confirm(`Arquivar o grupo "${g.nome}"? Some do registro, mas as entradas antigas mant\xEAm os nomes.`)) {
            g.arquivado = true;
            await salvar();
            fechar();
          }
        } }, "Arquivar"),
        h("button", { class: "primario", onclick: async () => {
          if (!d.nome.trim()) return aviso("D\xEA um nome");
          g.nome = d.nome.trim();
          g.cor = d.cor;
          await salvar();
          fechar();
        } }, "Salvar")
      )
    ], aoFechar);
  }
  function telaEscalas() {
    sub("Escalas", (redo) => {
      const nome = h("input", { placeholder: "Nome, ex.: Estresse" }), min = h("input", { type: "number", value: 1 }), max = h("input", { type: "number", value: 10 });
      const num = (s2, campo) => async (ev) => {
        const n = +ev.target.value, outro = campo === "min" ? s2.max : s2.min;
        if (!Number.isFinite(n) || (campo === "min" ? n >= outro : n <= outro)) {
          aviso("O m\xE1ximo precisa ser maior que o m\xEDnimo");
          return redo();
        }
        s2[campo] = n;
        await salvar();
      };
      return [
        est.escalas.length ? est.escalas.map((s2) => h(
          "section",
          { class: "cx" },
          h("div", { class: "linha" }, h("input", { value: s2.nome, onchange: async (ev) => {
            s2.nome = ev.target.value.trim() || s2.nome;
            await salvar();
          } }), h("button", { class: "link", onclick: async () => {
            if (confirm(`Apagar a escala "${s2.nome}"? Ela deixa de aparecer no registro e nas estat\xEDsticas.`)) {
              est.escalas = est.escalas.filter((x) => x !== s2);
              await salvar();
              redo();
            }
          } }, "apagar")),
          h("div", { class: "form2" }, h("label", { class: "rot" }, "De", h("input", { type: "number", value: s2.min, onchange: num(s2, "min") })), h("label", { class: "rot" }, "At\xE9", h("input", { type: "number", value: s2.max, onchange: num(s2, "max") })))
        )) : h("p", { class: "vazio" }, "Nenhuma escala."),
        h("h3", {}, "Nova escala"),
        h("div", { class: "chips", style: { marginTop: 0 } }, ["Estresse", "Dor", "Qualidade do sono", "Produtividade", "Ansiedade"].map((n) => h("button", { class: "chip", onclick: () => {
          nome.value = n;
        } }, n))),
        nome,
        h("div", { class: "form2" }, h("label", { class: "rot" }, "De", min), h("label", { class: "rot" }, "At\xE9", max)),
        h("button", { class: "primario", onclick: async () => {
          const n = nome.value.trim(), lo = +min.value, hi = +max.value;
          if (!n) return aviso("D\xEA um nome");
          if (!(hi > lo)) return aviso("O m\xE1ximo precisa ser maior que o m\xEDnimo");
          if (est.escalas.some((s2) => s2.nome.toLowerCase() === n.toLowerCase())) return aviso("J\xE1 existe uma escala com esse nome");
          est.escalas.push({ id: uid("s"), nome: n, min: lo, max: hi });
          await salvar();
          redo();
        } }, "Criar escala")
      ];
    });
  }
  var NOTA_TXT = { 5: "\xD3timo (5)", 4: "Bom (4)", 3: "M\xE9dio (3)", 2: "Ruim (2)", 1: "P\xE9ssimo (1)" };
  var HUMORES_BASE = ["rad", "good", "meh", "bad", "awful"];
  function telaHumores() {
    sub("Editar humores", (redo) => {
      const nome = h("input", { placeholder: "Nome, ex.: Animado" }), cor = h("input", { type: "color", value: "#a78bfa" });
      const nota2 = h("select", {}, [5, 4, 3, 2, 1].map((n) => h("option", { value: n }, NOTA_TXT[n])));
      return [
        est.humores.map((x) => h(
          "div",
          { class: "linha" },
          rosto(x.id, 36),
          h("input", { value: x.nome, onchange: async (ev) => {
            x.nome = ev.target.value.trim() || x.nome;
            await salvar();
          } }),
          h("input", { type: "color", value: x.cor, onchange: async (ev) => {
            x.cor = ev.target.value;
            await salvar();
            redo();
          } }),
          HUMORES_BASE.includes(x.id) ? null : h("button", { class: "link", onclick: async () => {
            const n = est.entradas.filter((e) => e.humor === x.id).length;
            if (n) return aviso(`H\xE1 ${n} entrada${n > 1 ? "s" : ""} com este humor`);
            est.humores = est.humores.filter((y) => y !== x);
            await salvar();
            redo();
          } }, "apagar")
        )),
        h("h3", {}, "Novo humor"),
        nome,
        h("label", { class: "rot" }, "Vale como (usado nas estat\xEDsticas)", nota2),
        h("label", { class: "rot" }, "Cor", cor),
        h("button", { class: "primario", onclick: async () => {
          const n = nome.value.trim();
          if (!n) return aviso("D\xEA um nome");
          est.humores.push({ id: uid("h"), nome: n, cor: cor.value, nota: +nota2.value });
          await salvar();
          redo();
        } }, "Adicionar humor")
      ];
    });
  }
  var textoDias = (d) => `${d.dias === 0 ? "hoje" : d.dias > 0 ? `em ${d.dias} dia${d.dias > 1 ? "s" : ""}` : `h\xE1 ${-d.dias} dia${d.dias < -1 ? "s" : ""}`}${d.anual && d.anos > 0 ? ` \xB7 ${d.anos} anos` : ""}`;
  function telaDias() {
    sub("Dias importantes", (redo) => {
      const nome = h("input", { placeholder: "Nome, ex.: Anivers\xE1rio" }), data = h("input", { type: "date", value: hoje() }), anual = h("input", { type: "checkbox", style: { width: "20px", minHeight: "20px" } });
      const lista = diasImportantes(est);
      return [
        lista.length ? lista.map((d) => h("section", { class: "cx" }, h("div", { class: "linha" }, h("b", {}, d.nome), h("button", { class: "link", onclick: async () => {
          if (confirm(`Apagar "${d.nome}"?`)) {
            est.dias = est.dias.filter((x) => x.id !== d.id);
            await salvar();
            redo();
          }
        } }, "apagar")), h("p", {}, textoDias(d)), h("small", {}, fmtDia(d.alvo) + (d.anual ? " \xB7 todo ano" : "")))) : h("p", { class: "vazio" }, "Nenhum dia importante ainda."),
        h("h3", {}, "Novo dia"),
        nome,
        data,
        h("label", { class: "rot linhachk" }, anual, "Repetir todo ano"),
        h("button", { class: "primario", onclick: async () => {
          const n = nome.value.trim();
          if (!n || !data.value) return aviso("Informe nome e data");
          est.dias.push({ id: uid("d"), nome: n, data: data.value, anual: anual.checked });
          await salvar();
          redo();
        } }, "Adicionar")
      ];
    });
  }
  async function compartilhar(e) {
    const txt = `${fmtData(e.data)}, ${e.hora} \xB7 ${hum(e.humor).nome}
${e.atividades.map((a) => nomeAtividade(est, a)).join(", ")}${e.nota ? "\n\n" + e.nota : ""}`;
    try {
      if (Capacitor.isNativePlatform()) await Share.share({ text: txt });
      else {
        await navigator.clipboard.writeText(txt);
        aviso("Copiado");
      }
    } catch (err) {
      if (!/cancel/i.test(err.message)) aviso("N\xE3o deu para compartilhar");
    }
  }
  function telaModelos() {
    sub("Modelos de escrita", (redo) => [
      est.modelos.map((m) => h("section", {}, h("div", { class: "linha" }, h("h3", {}, m.nome), h("button", { class: "link", onclick: async () => {
        est.modelos = est.modelos.filter((x) => x !== m);
        await salvar();
        redo();
      } }, "apagar")), h("textarea", { rows: 4, onchange: async (ev) => {
        m.texto = ev.target.value;
        await salvar();
      } }, m.texto))),
      h("button", { class: "primario", onclick: async () => {
        const n = pergunta("Nome do modelo");
        if (n) {
          est.modelos.push({ id: uid("m"), nome: n, texto: "" });
          await salvar();
          redo();
        }
      } }, "Novo modelo")
    ]);
  }
  async function telaLembrete() {
    const hora = prompt("Hora do lembrete di\xE1rio (HH:MM). Deixe vazio para desligar.", est.config.lembrete || "21:15");
    if (hora === null) return;
    est.config.lembrete = /^\d{1,2}:\d{2}$/.test(hora.trim()) ? hora.trim().padStart(5, "0") : null;
    await salvar();
    try {
      if (Capacitor.isNativePlatform()) {
        const { LocalNotifications: L } = await Promise.resolve().then(() => (init_esm(), esm_exports));
        await L.cancel({ notifications: [{ id: 1 }] });
        if (est.config.lembrete) {
          await L.requestPermissions();
          const [hh, mm] = est.config.lembrete.split(":").map(Number);
          await L.schedule({ notifications: [{ id: 1, title: "Di\xE1rio", body: "Como foi o seu dia?", schedule: { on: { hour: hh, minute: mm }, allowWhileIdle: true } }] });
        }
      }
    } catch (e) {
      aviso("Lembrete: " + e.message);
    }
    render();
  }
  var todasAtividades = () => est.grupos.filter((g) => !g.arquivado).flatMap((g) => g.atividades.filter((a) => !a.arquivada).map((a) => ({ ...a, grupo: g.nome })));
  var humPorNota = (n) => est.humores.find((x) => x.nota === Math.round(n)) || est.humores[2];
  var fmtDia = (d) => {
    const [, m, dd] = d.split("-");
    return `${+dd} ${MESES[m - 1].slice(0, 3)}`;
  };
  var prog = (feito, alvo, cor) => h("div", { class: "prog" }, h("i", { style: { width: Math.min(100, feito / alvo * 100) + "%", background: cor || "var(--ac)" } }));
  var txtMeta = (m) => {
    const p = progressoMeta(est, m), sq = sequenciaMeta(est, m);
    return { p, sq, t: m.periodo === "dia" ? `${p.ok ? "feito hoje" : "falta hoje"} \xB7 ${sq} ${sq === 1 ? "dia seguido" : "dias seguidos"}` : `${p.feito}/${p.alvo} nesta semana \xB7 ${sq} ${sq === 1 ? "semana seguida" : "semanas seguidas"}` };
  };
  function resumoMetas() {
    if (!est.metas.length) return null;
    return h("section", { class: "como" }, h("b", {}, "Metas"), est.metas.map((m) => {
      const { p, t } = txtMeta(m);
      return h("div", { class: "meta" }, h("div", { class: "linha" }, h("span", {}, nomeAtividade(est, m.atividade)), h("small", {}, t)), prog(p.feito, p.alvo, p.ok ? "#7ac943" : null));
    }));
  }
  function nesteDiaBox() {
    const nd = nesteDia(est);
    if (!nd.length) return null;
    return h("section", { class: "como" }, h("b", {}, "Neste dia"), nd.slice(0, 3).map((e) => h("p", { class: "nota", style: { marginTop: "8px" } }, `${e.data.slice(0, 4)} \xB7 ${hum(e.humor).nome}${e.nota ? " \xB7 " + e.nota.slice(0, 120) : ""}`)));
  }
  function telaMetas() {
    sub("Metas", (redo) => {
      const ats = todasAtividades();
      const at = h("select", {}, ats.map((a) => h("option", { value: a.id }, `${a.nome} (${a.grupo})`)));
      const per = h("select", {}, h("option", { value: "semana" }, "N vezes por semana"), h("option", { value: "dia" }, "Todo dia"));
      const vz = h("input", { type: "number", min: 1, max: 7, value: 3, "aria-label": "Vezes por semana" });
      return [
        est.metas.length ? est.metas.map((m) => {
          const { p, t } = txtMeta(m);
          return h("section", { class: "cx meta" }, h("div", { class: "linha" }, h("b", {}, nomeAtividade(est, m.atividade)), h("button", { class: "link", onclick: async () => {
            if (confirm("Apagar esta meta? O hist\xF3rico de atividades n\xE3o \xE9 afetado.")) {
              est.metas = est.metas.filter((x) => x.id !== m.id);
              await salvar();
              redo();
            }
          } }, "apagar")), prog(p.feito, p.alvo, p.ok ? "#7ac943" : null), h("small", {}, t));
        }) : h("p", { class: "vazio" }, "Nenhuma meta ainda. Uma meta acompanha uma atividade sua, como academia 5 vezes por semana."),
        h("h3", {}, "Nova meta"),
        ats.length ? h(
          "div",
          { class: "form" },
          at,
          per,
          h("label", { class: "rot" }, "Vezes por semana", vz),
          h("button", { class: "primario", onclick: async () => {
            est.metas.push({ id: uid("m"), atividade: at.value, periodo: per.value, vezes: per.value === "dia" ? 1 : Math.max(1, Math.min(7, +vz.value || 1)) });
            await salvar();
            redo();
          } }, "Criar meta")
        ) : h("p", { class: "vazio" }, "Crie atividades primeiro.")
      ];
    });
  }
  function telaConquistas() {
    sub("Conquistas", () => h("div", { class: "medalhas" }, conquistas(est).map((c) => h("div", { class: "medalha" + (c.nivel ? " on" : "") }, h("div", { class: "estrelas" }, [1, 2, 3].map((i) => h("span", { class: i <= c.nivel ? "est on" : "est" }, ic("star", 16, i <= c.nivel)))), h("b", {}, c.nome), h("small", {}, `${c.valor} ${c.desc}`), h("small", {}, c.proximo ? `pr\xF3xima: ${c.proximo}` : "completa")))));
  }
  var relTipo = "semana";
  var relDesl = 0;
  function telaRelatorios() {
    sub("Relat\xF3rios", (redo) => {
      const ref = hoje(), p = periodo(relTipo, ref, relDesl), a = periodo(relTipo, ref, relDesl - 1);
      const r = relatorio(est, p.ini, p.fim), ant = relatorio(est, a.ini, a.fim);
      const rot = relTipo === "mes" ? `${MESES[+p.ini.slice(5, 7) - 1]} ${p.ini.slice(0, 4)}` : `${fmtDia(p.ini)} \u2013 ${fmtDia(p.fim)}`;
      const delta = (x, y, un = "") => y == null || x == null ? "" : `${x - y >= 0 ? "+" : ""}${Math.round((x - y) * 10) / 10}${un} vs anterior`;
      const bloco = (t, v, d) => h("div", { class: "stat" }, h("small", {}, t), h("b", {}, v), h("small", {}, d));
      return [
        h("div", { class: "tabs" }, ["semana", "mes"].map((t) => h("button", { class: t === relTipo ? "on" : "", onclick: () => {
          relTipo = t;
          relDesl = 0;
          redo();
        } }, t === "semana" ? "Semana" : "M\xEAs"))),
        h("div", { class: "mes" }, h("button", { class: "icone", "aria-label": "Anterior", onclick: () => {
          relDesl--;
          redo();
        } }, ic("esq")), h("b", {}, rot), h("button", { class: "icone", "aria-label": "Pr\xF3ximo", disabled: relDesl >= 0, onclick: () => {
          relDesl++;
          redo();
        } }, ic("dir"))),
        !r.n ? h("p", { class: "vazio" }, "Sem entradas neste per\xEDodo.") : [
          h("div", { class: "stats3" }, bloco("Entradas", r.n, delta(r.n, ant.n)), bloco("Dias com registro", r.dias, delta(r.dias, ant.dias)), bloco("Humor m\xE9dio", r.media.toFixed(1), delta(r.media, ant.media))),
          h("section", { class: "cx" }, h("h3", {}, "Humores"), h("div", { class: "chips" }, est.humores.map((x) => h("span", { class: "chip", style: { background: x.cor + "33", color: x.cor } }, `${x.nome} ${r.humores[x.id] || 0}`)))),
          h("section", { class: "cx" }, h("h3", {}, "Mais frequentes"), r.top.length ? r.top.map(([id, n]) => h("div", { class: "linha" }, h("span", {}, nomeAtividade(est, id)), h("b", {}, n + "\xD7"))) : h("small", {}, "Sem atividades.")),
          h("section", { class: "cx" }, h("h3", {}, "Dias"), h("div", { class: "linha" }, h("span", {}, "Melhor dia"), h("b", {}, r.melhor ? fmtDia(r.melhor) : "\u2014")), r.pior ? h("div", { class: "linha" }, h("span", {}, "Dia mais dif\xEDcil"), h("b", {}, fmtDia(r.pior))) : null)
        ]
      ];
    });
  }
  function barrasSimples(vals, rot) {
    const max = Math.max(1, ...vals);
    return h("div", { class: "barras" }, vals.map((v, i) => h("div", { class: "b" }, h("small", {}, v || ""), h("i", { style: { height: v / max * 80 + "%", background: "var(--ac)" } }), h("small", {}, rot[i]))));
  }
  var anoSel = +hoje().slice(0, 4);
  var anoAt = null;
  function telaAno() {
    sub("Estat\xEDsticas do ano", (redo) => {
      const A = anoStats(est, String(anoSel)), ats = todasAtividades();
      anoAt || (anoAt = ats[0]?.id);
      const mapa = h("div", { class: "mapa" });
      for (let d = 1; d <= 31; d++) for (let m = 1; m <= 12; m++) {
        const ds = `${anoSel}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`, ok = new Date(anoSel, m - 1, d).getMonth() === m - 1, v = A.mapa[ds];
        mapa.append(h("i", { style: { background: !ok ? "transparent" : v != null ? humPorNota(v).cor : "var(--card2)" }, title: ds }));
      }
      const MS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
      const mensal = anoAt ? contagemMensal(A.entradas, anoAt) : Array(12).fill(0);
      return [
        h("div", { class: "mes" }, h("button", { class: "icone", "aria-label": "Ano anterior", onclick: () => {
          anoSel--;
          redo();
        } }, ic("esq")), h("b", {}, String(anoSel)), h("button", { class: "icone", "aria-label": "Pr\xF3ximo ano", disabled: anoSel >= +hoje().slice(0, 4), onclick: () => {
          anoSel++;
          redo();
        } }, ic("dir"))),
        !A.n ? h("p", { class: "vazio" }, "Sem entradas neste ano.") : [
          h("div", { class: "stats3" }, h("div", { class: "stat" }, h("small", {}, "Entradas"), h("b", {}, A.n)), h("div", { class: "stat" }, h("small", {}, "Atividades"), h("b", {}, A.atividades)), h("div", { class: "stat" }, h("small", {}, "Dias bons seguidos"), h("b", {}, A.maiorBons))),
          h("section", { class: "cx" }, h("h3", {}, "Humor m\xE9dio por m\xEAs"), barras(A.porMes, MS)),
          h("section", { class: "cx" }, h("h3", {}, "Mapa do ano"), h("div", { class: "mapaleg" }, MS.map((m) => h("small", {}, m))), mapa),
          h("section", { class: "cx" }, h("h3", {}, "Humor por dia da semana"), barras(A.semana, DIAS.map((d) => d[0].toUpperCase()))),
          h("section", { class: "cx" }, h("h3", {}, "Atividade por m\xEAs"), h("select", { onchange: (ev) => {
            anoAt = ev.target.value;
            redo();
          } }, ats.map((a) => h("option", { value: a.id, selected: a.id === anoAt }, a.nome))), barrasSimples(mensal, MS))
        ]
      ];
    });
  }
  function telaMemorias() {
    sub("Mem\xF3rias", () => {
      const ms = memorias(est), nd = nesteDia(est);
      if (!ms.length && !nd.length) return h("p", { class: "vazio" }, "As mem\xF3rias aparecem quando voc\xEA tiver entradas de meses anteriores.");
      return [
        nd.length ? [h("h3", {}, "Neste dia"), nd.slice(0, 5).map(cartao)] : null,
        ms.map((m) => {
          const [y, mo] = m.ym.split("-").map(Number), ini = new Date(y, mo - 1, 1).getDay(), dias = new Date(y, mo, 0).getDate(), cel = [];
          for (let i = 0; i < ini; i++) cel.push(h("i"));
          for (let d = 1; d <= dias; d++) {
            const v = m.dias[`${m.ym}-${String(d).padStart(2, "0")}`];
            cel.push(v != null ? rosto(humPorNota(v).id, 24) : h("small", {}, d));
          }
          return h(
            "section",
            { class: "cx memoria" },
            h("h3", {}, `${m.rotulo} \xB7 ${MESES[mo - 1]} ${y}`),
            h("div", { class: "mini" }, cel),
            h("small", {}, `${m.n} entradas${m.top.length ? " \xB7 " + m.top.map(([id]) => nomeAtividade(est, id)).join(", ") : ""}`),
            m.destaque ? h("p", { class: "nota" }, `\u201C${m.destaque.nota.slice(0, 160)}${m.destaque.nota.length > 160 ? "\u2026" : ""}\u201D`) : null
          );
        })
      ];
    });
  }
  var falhas = 0;
  var bloqueadoAte = 0;
  var saiuEm = 0;
  function travar() {
    const cfg = est?.config?.pin;
    if (!cfg || document.querySelector(".trava")) return;
    let dig = "";
    const t = h("div", { class: "trava" }), msg = h("p", { class: "muted" }, "Digite seu PIN"), pontos = h("div", { class: "pontos" });
    const pintar = () => pontos.replaceChildren(...Array.from({ length: cfg.len }, (_, i) => h("i", { class: i < dig.length ? "on" : "" })));
    const tecla = async (d) => {
      if (Date.now() < bloqueadoAte) return msg.textContent = `Aguarde ${Math.ceil((bloqueadoAte - Date.now()) / 1e3)} s`;
      if (d === "x") dig = dig.slice(0, -1);
      else if (dig.length < cfg.len) dig += d;
      pintar();
      if (dig.length < cfg.len) return;
      if (await conferirPin(cfg, dig)) {
        falhas = 0;
        t.remove();
        return;
      }
      dig = "";
      falhas++;
      pintar();
      msg.textContent = "PIN incorreto";
      if (falhas >= 5) {
        bloqueadoAte = Date.now() + 3e4;
        falhas = 0;
        msg.textContent = "Muitas tentativas. Aguarde 30 s";
      }
    };
    t.append(h("h1", {}, "Di\xE1rio"), msg, pontos, h("div", { class: "teclado" }, ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "x"].map((d) => d === "" ? h("i") : h("button", { "aria-label": d === "x" ? "Apagar" : d, onclick: () => tecla(d) }, d === "x" ? ic("esq", 20) : d))));
    pintar();
    document.body.append(t);
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) saiuEm = Date.now();
    else if (est?.config?.pin && Date.now() - saiuEm > 3e4) travar();
  });
  function telaPin() {
    sub("Bloqueio por PIN", (redo) => {
      const cfg = est.config.pin, campo = (ph) => h("input", { type: "password", inputmode: "numeric", maxlength: 6, placeholder: ph, autocomplete: "off" });
      const atual = campo("PIN atual"), novo = campo("Novo PIN (4 a 6 n\xFAmeros)"), conf = campo("Repita o novo PIN");
      return [
        h("p", { class: "muted" }, "O PIN trava a tela do app ao abrir e depois de 30 segundos fora dele. Ele protege contra quem pegar seu celular desbloqueado, mas n\xE3o criptografa os dados guardados."),
        cfg ? atual : null,
        novo,
        conf,
        h("button", { class: "primario", onclick: async () => {
          try {
            if (cfg && !await conferirPin(cfg, atual.value)) return aviso("PIN atual incorreto");
            if (novo.value !== conf.value) return aviso("Os dois PINs n\xE3o s\xE3o iguais");
            est.config.pin = await criarPin(novo.value);
            await salvar();
            aviso("PIN salvo");
            redo();
          } catch (err) {
            aviso(err.message);
          }
        } }, cfg ? "Trocar PIN" : "Ligar PIN"),
        cfg ? h("button", { class: "perigo", style: { marginTop: "12px", width: "100%" }, onclick: async () => {
          if (!await conferirPin(cfg, atual.value)) return aviso("Digite o PIN atual para remover");
          est.config.pin = null;
          await salvar();
          aviso("PIN removido");
          redo();
        } }, "Remover PIN") : null
      ];
    });
  }
  (async () => {
    est = await lerDB() || estadoInicial();
    if (!est.eventos) est.eventos = [];
    est.metas || (est.metas = []);
    est.dias || (est.dias = []);
    const usadas = midiaUsada();
    for (const k of await midiaChaves()) if (!usadas.has(k)) await midiaDel(k);
    render();
    travar();
    window.DiarioOk?.();
  })();
})();
/*! Bundled license information:

@capacitor/core/dist/index.js:
  (*! Capacitor: https://capacitorjs.com/ - MIT License *)
*/
