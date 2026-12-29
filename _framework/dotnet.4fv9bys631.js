//! Licensed to the .NET Foundation under one or more agreements.
//! The .NET Foundation licenses this file to you under the MIT license.

const e=()=>(async()=>{try{return new WebAssembly.Module(Uint8Array.from(atob("AGFzbQEAAAABBAFgAAADAgEAChABDgACaR9AAQMAAAsACxoL"),e=>e.codePointAt(0))),!0}catch(e){return!1}})(),o=async()=>WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,15,1,13,0,65,1,253,15,65,2,253,15,253,128,2,11])),t=async()=>WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11])),n=Symbol.for("wasm promise_control");function r(e,o){let t=null;const r=new Promise(function(n,r){t={isDone:!1,promise:null,resolve:o=>{t.isDone||(t.isDone=!0,n(o),e&&e())},reject:e=>{t.isDone||(t.isDone=!0,r(e),o&&o())}}});t.promise=r;const s=r;return s[n]=t,{promise:s,promise_control:t}}function s(e){return e[n]}function i(e){e&&function(e){return void 0!==e[n]}(e)||We(!1,"Promise is not controllable")}const a="__mono_message__",l=["debug","log","trace","warn","info","error"],c="MONO_WASM: ";let d,u,f,m,g,p;function h(e){m=e}function b(e){if(ke.diagnosticTracing){const o="function"==typeof e?e():e;console.debug(c+o)}}function w(e,...o){console.info(c+e,...o)}function y(e,...o){console.info(e,...o)}function v(e,...o){console.warn(c+e,...o)}function _(e,...o){if(o&&o.length>0&&o[0]&&"object"==typeof o[0]){if(o[0].silent)return;if(o[0].toString)return void console.error(c+e,o[0].toString())}console.error(c+e,...o)}function A(e,o,t){return function(...n){try{let r=n[0];if(void 0===r)r="undefined";else if(null===r)r="null";else if("function"==typeof r)r=r.toString();else if("string"!=typeof r)try{r=JSON.stringify(r)}catch(e){r=r.toString()}o(t?JSON.stringify({method:e,payload:r,arguments:n.slice(1)}):[e+r,...n.slice(1)])}catch(e){f.error(`proxyConsole failed: ${e}`)}}}function x(e,o,t){u=o,m=e,f={...o};const n=`${t}/console`.replace("https://","wss://").replace("http://","ws://");d=new WebSocket(n),d.addEventListener("error",R),d.addEventListener("close",j),function(){for(const e of l)u[e]=A(`console.${e}`,E,!0)}()}function T(e){let o=30;const t=()=>{d?0==d.bufferedAmount||0==o?(e&&y(e),function(){for(const e of l)u[e]=A(`console.${e}`,f.log,!1)}(),d.removeEventListener("error",R),d.removeEventListener("close",j),d.close(1e3,e),d=void 0):(o--,globalThis.setTimeout(t,100)):e&&f&&f.log(e)};t()}function E(e){d&&d.readyState===WebSocket.OPEN?d.send(e):f.log(e)}function R(e){f.error(`[${m}] proxy console websocket error: ${e}`,e)}function j(e){f.debug(`[${m}] proxy console websocket closed: ${e}`,e)}function D(){ke.preferredIcuAsset=C(ke.config);let e="invariant"==ke.config.globalizationMode;if(!e)if(ke.preferredIcuAsset)ke.diagnosticTracing&&b("ICU data archive(s) available, disabling invariant mode");else{if("custom"===ke.config.globalizationMode||"all"===ke.config.globalizationMode||"sharded"===ke.config.globalizationMode){const e="invariant globalization mode is inactive and no ICU data archives are available";throw _(`ERROR: ${e}`),new Error(e)}ke.diagnosticTracing&&b("ICU data archive(s) not available, using invariant globalization mode"),e=!0,ke.preferredIcuAsset=null}const o="DOTNET_SYSTEM_GLOBALIZATION_INVARIANT",t=ke.config.environmentVariables;if(void 0===t[o]&&e&&(t[o]="1"),void 0===t.TZ)try{const e=Intl.DateTimeFormat().resolvedOptions().timeZone||null;e&&(t.TZ=e)}catch(e){w("failed to detect timezone, will fallback to UTC")}}function C(e){var o;if((null===(o=e.resources)||void 0===o?void 0:o.icu)&&"invariant"!=e.globalizationMode){const o=e.applicationCulture||(Me?globalThis.navigator&&globalThis.navigator.languages&&globalThis.navigator.languages[0]:Intl.DateTimeFormat().resolvedOptions().locale);e.applicationCulture||(e.applicationCulture=o);const t=e.resources.icu;let n=null;if("custom"===e.globalizationMode){if(t.length>=1)return t[0].name}else o&&"all"!==e.globalizationMode?"sharded"===e.globalizationMode&&(n=function(e){const o=e.split("-")[0];return"en"===o||["fr","fr-FR","it","it-IT","de","de-DE","es","es-ES"].includes(e)?"icudt_EFIGS.dat":["zh","ko","ja"].includes(o)?"icudt_CJK.dat":"icudt_no_CJK.dat"}(o)):n="icudt.dat";if(n)for(let e=0;e<t.length;e++){const o=t[e];if(o.virtualPath===n)return o.name}}return e.globalizationMode="invariant",null}(new Date).valueOf();const M=class{constructor(e){this.url=e}toString(){return this.url}};async function S(e){if(Se&&"function"!=typeof globalThis.atob){const e="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";globalThis.atob=o=>{const t=String(o).replace(/=+$/,"");let n="";for(let o=0,r=0,s=0;s<t.length;s++){const i=e.indexOf(t.charAt(s));-1!==i&&(r=o%4?64*r+i:i,o++%4&&(n+=String.fromCharCode(255&r>>(-2*o&6))))}return n}}if(Re){const e=await import(/*! webpackIgnore: true */"process"),o=14;if(e.versions.node.split(".")[0]<o)throw new Error(`NodeJS at '${e.execPath}' has too low version '${e.versions.node}', please use at least ${o}.`)}const o=/*! webpackIgnore: true */import.meta.url,t=o.indexOf("?");var n;if(t>0&&(ke.modulesUniqueQuery=o.substring(t)),ke.scriptUrl=o.replace(/\\/g,"/").replace(/[?#].*/,""),ke.scriptDirectory=(n=ke.scriptUrl).slice(0,n.lastIndexOf("/"))+"/",ke.locateFile=e=>"URL"in globalThis&&globalThis.URL!==M?new URL(e,ke.scriptDirectory).toString():I(e)?e:ke.scriptDirectory+e,ke.fetch_like=U,ke.out=console.log,ke.err=console.error,ke.onDownloadResourceProgress=e.onDownloadResourceProgress,Me&&globalThis.navigator){const e=globalThis.navigator,o=e.userAgentData&&e.userAgentData.brands;o&&o.length>0?ke.isChromium=o.some(e=>"Google Chrome"===e.brand||"Microsoft Edge"===e.brand||"Chromium"===e.brand):e.userAgent&&(ke.isChromium=e.userAgent.includes("Chrome"),ke.isFirefox=e.userAgent.includes("Firefox"))}void 0===globalThis.URL&&(globalThis.URL=M)}async function U(e,o){try{const t="function"==typeof globalThis.fetch;if(Re){const n=e.startsWith("file://");if(!n&&t)return globalThis.fetch(e,o||{credentials:"same-origin"});g||(p=await import(/*! webpackIgnore: true */"url"),g=await import(/*! webpackIgnore: true */"fs")),n&&(e=p.fileURLToPath(e));const r=await g.promises.readFile(e);return{ok:!0,headers:{length:0,get:()=>null},url:e,arrayBuffer:()=>r,json:()=>JSON.parse(r),text:()=>{throw new Error("NotImplementedException")}}}if(t)return globalThis.fetch(e,o||{credentials:"same-origin"});if("function"==typeof read)return{ok:!0,url:e,headers:{length:0,get:()=>null},arrayBuffer:()=>new Uint8Array(read(e,"binary")),json:()=>JSON.parse(read(e,"utf8")),text:()=>read(e,"utf8")}}catch(o){return{ok:!1,url:e,status:500,headers:{length:0,get:()=>null},statusText:"ERR28: "+o,arrayBuffer:()=>{throw o},json:()=>{throw o},text:()=>{throw o}}}throw new Error("No fetch implementation available")}const P=/^[a-zA-Z][a-zA-Z\d+\-.]*?:\/\//,k=/[a-zA-Z]:[\\/]/;function I(e){return Re||Se?e.startsWith("/")||e.startsWith("\\")||-1!==e.indexOf("///")||k.test(e):P.test(e)}let O,$=0;const L=[],N=[],z=new Map,F={"js-module-runtime":!0,"js-module-dotnet":!0,"js-module-native":!0,"js-module-diagnostics":!0},W={...F,"js-module-library-initializer":!0},V={...F,dotnetwasm:!0,heap:!0,manifest:!0},B={...W,manifest:!0},J={...W,dotnetwasm:!0},H={dotnetwasm:!0,symbols:!0},Q={...W,dotnetwasm:!0,symbols:!0},q={symbols:!0};function G(e){return!("icu"==e.behavior&&e.name!=ke.preferredIcuAsset)}function Z(e,o,t){null!=o||(o=[]),We(1==o.length,`Expect to have one ${t} asset in resources`);const n=o[0];return n.behavior=t,K(n),e.push(n),n}function K(e){V[e.behavior]&&z.set(e.behavior,e)}function X(e){We(V[e],`Unknown single asset behavior ${e}`);const o=z.get(e);if(o&&!o.resolvedUrl)if(o.resolvedUrl=ke.locateFile(o.name),F[o.behavior]){const e=me(o);e?("string"!=typeof e&&We(!1,"loadBootResource response for 'dotnetjs' type should be a URL string"),o.resolvedUrl=e):o.resolvedUrl=le(o.resolvedUrl,o.behavior)}else if("dotnetwasm"!==o.behavior)throw new Error(`Unknown single asset behavior ${e}`);return o}function Y(e){const o=X(e);return We(o,`Single asset for ${e} not found`),o}let ee=!1;async function oe(){if(!ee){ee=!0,ke.diagnosticTracing&&b("mono_download_assets");try{const e=[],o=[],t=(e,o)=>{!Q[e.behavior]&&G(e)&&ke.expected_instantiated_assets_count++,!J[e.behavior]&&G(e)&&(ke.expected_downloaded_assets_count++,o.push(se(e)))};for(const o of L)t(o,e);for(const e of N)t(e,o);ke.allDownloadsQueued.promise_control.resolve(),Promise.all([...e,...o]).then(()=>{ke.allDownloadsFinished.promise_control.resolve()}).catch(e=>{throw ke.err("Error in mono_download_assets: "+e),Xe(1,e),e}),await ke.runtimeModuleLoaded.promise;const n=async e=>{const o=await e;if(H[o.behavior])return"symbols"===o.behavior&&(await Pe.instantiate_symbols_asset(o),ge(o)),void++ke.actual_downloaded_assets_count;if(o.buffer){if(!Q[o.behavior]){o.buffer&&"object"==typeof o.buffer||We(!1,"asset buffer must be array-like or buffer-like or promise of these"),"string"!=typeof o.resolvedUrl&&We(!1,"resolvedUrl must be string");const e=o.resolvedUrl,t=await o.buffer,n=new Uint8Array(t);ge(o),await Pe.beforeOnRuntimeInitialized.promise,await Pe.afterInstantiateWasm.promise,Pe.instantiate_asset(o,e,n)}}else o.isOptional||We(!1,"Expected asset to have the downloaded buffer"),!J[o.behavior]&&G(o)&&ke.expected_downloaded_assets_count--,!Q[o.behavior]&&G(o)&&ke.expected_instantiated_assets_count--},r=[],s=[];for(const o of e)r.push(n(o));for(const e of o)s.push(n(e));Promise.all(r).then(()=>{Ce||Pe.coreAssetsInMemory.promise_control.resolve()}).catch(e=>{throw ke.err("Error in mono_download_assets: "+e),Xe(1,e),e}),Promise.all(s).then(async()=>{Ce||(await Pe.coreAssetsInMemory.promise,Pe.allAssetsInMemory.promise_control.resolve())}).catch(e=>{throw ke.err("Error in mono_download_assets: "+e),Xe(1,e),e})}catch(e){throw ke.err("Error in mono_download_assets: "+e),e}}}let te=!1;function ne(){if(te)return;te=!0;const e=ke.config,o=[];if(e.assets)for(const o of e.assets)"object"!=typeof o&&We(!1,`asset must be object, it was ${typeof o} : ${o}`),"string"!=typeof o.behavior&&We(!1,"asset behavior must be known string"),"string"!=typeof o.name&&We(!1,"asset name must be string"),o.resolvedUrl&&"string"!=typeof o.resolvedUrl&&We(!1,"asset resolvedUrl could be string"),o.hash&&"string"!=typeof o.hash&&We(!1,"asset resolvedUrl could be string"),o.pendingDownload&&"object"!=typeof o.pendingDownload&&We(!1,"asset pendingDownload could be object"),o.isCore?L.push(o):N.push(o),K(o);else if(e.resources){const t=e.resources;t.wasmNative||We(!1,"resources.wasmNative must be defined"),t.jsModuleNative||We(!1,"resources.jsModuleNative must be defined"),t.jsModuleRuntime||We(!1,"resources.jsModuleRuntime must be defined"),Z(N,t.wasmNative,"dotnetwasm"),Z(o,t.jsModuleNative,"js-module-native"),Z(o,t.jsModuleRuntime,"js-module-runtime"),t.jsModuleDiagnostics&&Z(o,t.jsModuleDiagnostics,"js-module-diagnostics");const n=(e,o,t)=>{const n=e;n.behavior=o,t?(n.isCore=!0,L.push(n)):N.push(n)};if(t.coreAssembly)for(let e=0;e<t.coreAssembly.length;e++)n(t.coreAssembly[e],"assembly",!0);if(t.assembly)for(let e=0;e<t.assembly.length;e++)n(t.assembly[e],"assembly",!t.coreAssembly);if(0!=e.debugLevel&&ke.isDebuggingSupported()){if(t.corePdb)for(let e=0;e<t.corePdb.length;e++)n(t.corePdb[e],"pdb",!0);if(t.pdb)for(let e=0;e<t.pdb.length;e++)n(t.pdb[e],"pdb",!t.corePdb)}if(e.loadAllSatelliteResources&&t.satelliteResources)for(const e in t.satelliteResources)for(let o=0;o<t.satelliteResources[e].length;o++){const r=t.satelliteResources[e][o];r.culture=e,n(r,"resource",!t.coreAssembly)}if(t.coreVfs)for(let e=0;e<t.coreVfs.length;e++)n(t.coreVfs[e],"vfs",!0);if(t.vfs)for(let e=0;e<t.vfs.length;e++)n(t.vfs[e],"vfs",!t.coreVfs);const r=C(e);if(r&&t.icu)for(let e=0;e<t.icu.length;e++){const o=t.icu[e];o.name===r&&n(o,"icu",!1)}if(t.wasmSymbols)for(let e=0;e<t.wasmSymbols.length;e++)n(t.wasmSymbols[e],"symbols",!1)}if(e.appsettings)for(let o=0;o<e.appsettings.length;o++){const t=e.appsettings[o],n=pe(t);"appsettings.json"!==n&&n!==`appsettings.${e.applicationEnvironment}.json`||N.push({name:t,behavior:"vfs",cache:"no-cache",useCredentials:!0})}e.assets=[...L,...N,...o]}async function re(e){const o=await se(e);return await o.pendingDownloadInternal.response,o.buffer}async function se(e){try{return await ie(e)}catch(o){if(!ke.enableDownloadRetry)throw o;if(Se||Re)throw o;if(e.pendingDownload&&e.pendingDownloadInternal==e.pendingDownload)throw o;if(e.resolvedUrl&&-1!=e.resolvedUrl.indexOf("file://"))throw o;const t="force-cache"===e.cache;if(o&&404==o.status&&!t)throw o;t&&(e.cache="reload"),e.pendingDownloadInternal=void 0,await ke.allDownloadsQueued.promise;try{return ke.diagnosticTracing&&b(`Retrying download '${e.name}'`),await ie(e)}catch(o){if(t&&o instanceof Error&&"status"in o&&404===o.status)throw o;return e.pendingDownloadInternal=void 0,await new Promise(e=>globalThis.setTimeout(e,100)),ke.diagnosticTracing&&b(`Retrying download (2) '${e.name}' after delay`),await ie(e)}}}async function ie(e){for(;O;)await O.promise;try{++$,$==ke.maxParallelDownloads&&(ke.diagnosticTracing&&b("Throttling further parallel downloads"),O=r());const o=await async function(e){if(e.pendingDownload&&(e.pendingDownloadInternal=e.pendingDownload),e.pendingDownloadInternal&&e.pendingDownloadInternal.response)return e.pendingDownloadInternal.response;if(e.buffer){const o=await e.buffer;return e.resolvedUrl||(e.resolvedUrl="undefined://"+e.name),e.pendingDownloadInternal={url:e.resolvedUrl,name:e.name,response:Promise.resolve({ok:!0,arrayBuffer:()=>o,json:()=>JSON.parse(new TextDecoder("utf-8").decode(o)),text:()=>new TextDecoder("utf-8").decode(o),headers:{get:()=>{}}})},e.pendingDownloadInternal.response}const o=e.loadRemote&&ke.config.remoteSources?ke.config.remoteSources:[""];let t;for(let n of o){n=n.trim(),"./"===n&&(n="");const o=ae(e,n);e.name===o?ke.diagnosticTracing&&b(`Attempting to download '${o}'`):ke.diagnosticTracing&&b(`Attempting to download '${o}' for ${e.name}`);try{e.resolvedUrl=o;const n=ue(e);if(e.pendingDownloadInternal=n,t=await n.response,!t||!t.ok)continue;return t}catch(e){t||(t={ok:!1,url:o,status:0,statusText:""+e});continue}}const n=e.isOptional||e.name.match(/\.pdb$/)&&ke.config.ignorePdbLoadErrors;if(t||We(!1,`Response undefined ${e.name}`),!n){const o=new Error(`download '${t.url}' for ${e.name} failed ${t.status} ${t.statusText}`);throw o.status=t.status,o}w(`optional download '${t.url}' for ${e.name} failed ${t.status} ${t.statusText}`)}(e);if(!o)return e;const t=("force-cache"===e.cache||"reload"===e.cache)&&"vfs"!==e.behavior&&"symbols"!==e.behavior;if(t&&"0"===o.headers.get("Content-Length"))throw new Error(`Failed to load resource '${e.name}': empty response`);if(H[e.behavior])return e;const n=await o.arrayBuffer();if(t&&0===n.byteLength)throw new Error(`Failed to load resource '${e.name}': empty response`);return e.buffer=n,++ke.actual_downloaded_assets_count,e}finally{if(--$,O&&$==ke.maxParallelDownloads-1){ke.diagnosticTracing&&b("Resuming more parallel downloads");const e=O;O=void 0,e.promise_control.resolve()}}}function ae(e,o){let t;return null==o&&We(!1,`sourcePrefix must be provided for ${e.name}`),e.resolvedUrl?t=e.resolvedUrl:(t=""===o?"assembly"===e.behavior||"pdb"===e.behavior?e.name:"resource"===e.behavior&&e.culture&&""!==e.culture?`${e.culture}/${e.name}`:e.name:o+e.name,t=le(ke.locateFile(t),e.behavior)),t&&"string"==typeof t||We(!1,"attemptUrl need to be path or url string"),t}function le(e,o){return ke.modulesUniqueQuery&&B[o]&&(e+=ke.modulesUniqueQuery),e}const ce=new Set,de=new Set;function ue(e){try{e.resolvedUrl||We(!1,"Request's resolvedUrl must be set");const o=function(e){let o=e.resolvedUrl;if(ke.loadBootResource){const t=me(e);if(t instanceof Promise)return t;"string"==typeof t&&(o=t)}const t={};return e.cache?t.cache=e.cache:ke.config.disableNoCacheFetch||(t.cache="no-cache"),e.useCredentials?t.credentials="include":!ke.config.disableIntegrityCheck&&e.hash&&(t.integrity=e.hash),ke.fetch_like(o,t)}(e),t={name:e.name,url:e.resolvedUrl,response:o};return de.add(e.name),t.response=t.response.then(o=>{var t;return ce.has(e.name)||("assembly"==e.behavior&&ke.loadedAssemblies.push(e.name),null===(t=ke.onDownloadResourceProgress)||void 0===t||t.call(ke,ce.size+1,de.size),ce.add(e.name)),o}),t}catch(o){const t={ok:!1,url:e.resolvedUrl,status:500,statusText:"ERR29: "+o,arrayBuffer:()=>{throw o},json:()=>{throw o}};return{name:e.name,url:e.resolvedUrl,response:Promise.resolve(t)}}}const fe={resource:"assembly",assembly:"assembly",pdb:"pdb",icu:"globalization",vfs:"configuration",manifest:"manifest",dotnetwasm:"dotnetwasm","js-module-dotnet":"dotnetjs","js-module-native":"dotnetjs","js-module-runtime":"dotnetjs"};function me(e){var o;if(ke.loadBootResource){const t=null!==(o=e.hash)&&void 0!==o?o:"",n=e.resolvedUrl,r=fe[e.behavior];if(r){const o=ke.loadBootResource(r,e.name,n,t,e.behavior);return"string"==typeof o?function(e){return"string"!=typeof e&&We(!1,"url must be a string"),!I(e)&&0!==e.indexOf("./")&&0!==e.indexOf("../")&&globalThis.URL&&globalThis.document&&globalThis.document.baseURI&&(e=new URL(e,globalThis.document.baseURI).toString()),e}(o):o}}}function ge(e){e.pendingDownloadInternal=null,e.pendingDownload=null,e.buffer=null,e.moduleExports=null}function pe(e){let o=e.lastIndexOf("/");return o>=0&&o++,e.substring(o)}async function he(e){e&&await Promise.all((null!=e?e:[]).map(e=>async function(e){try{const o=e.name;if(!e.moduleExports){const t=le(ke.locateFile(o),"js-module-library-initializer");ke.diagnosticTracing&&b(`Attempting to import '${t}' for ${e}`),e.moduleExports=await import(/*! webpackIgnore: true */t)}ke.libraryInitializers.push({scriptName:o,exports:e.moduleExports})}catch(o){v(`Failed to import library initializer '${e}': ${o}`)}}(e)))}async function be(e,o){if(!ke.libraryInitializers)return;const t=[];for(let n=0;n<ke.libraryInitializers.length;n++){const r=ke.libraryInitializers[n];r.exports[e]&&t.push(we(r.scriptName,e,()=>r.exports[e](...o)))}await Promise.all(t)}async function we(e,o,t){try{await t()}catch(t){throw v(`Failed to invoke '${o}' on library initializer '${e}': ${t}`),Xe(1,t),t}}function ye(e,o){if(e===o)return e;const t={...o};return void 0!==t.assets&&t.assets!==e.assets&&(t.assets=[...e.assets||[],...t.assets||[]]),void 0!==t.resources&&(t.resources=_e(e.resources||{assembly:[],jsModuleNative:[],jsModuleRuntime:[],wasmNative:[]},t.resources)),void 0!==t.environmentVariables&&(t.environmentVariables={...e.environmentVariables||{},...t.environmentVariables||{}}),void 0!==t.runtimeOptions&&t.runtimeOptions!==e.runtimeOptions&&(t.runtimeOptions=[...e.runtimeOptions||[],...t.runtimeOptions||[]]),Object.assign(e,t)}function ve(e,o){if(e===o)return e;const t={...o};return t.config&&(e.config||(e.config={}),t.config=ye(e.config,t.config)),Object.assign(e,t)}function _e(e,o){if(e===o)return e;const t={...o};return void 0!==t.coreAssembly&&(t.coreAssembly=[...e.coreAssembly||[],...t.coreAssembly||[]]),void 0!==t.assembly&&(t.assembly=[...e.assembly||[],...t.assembly||[]]),void 0!==t.lazyAssembly&&(t.lazyAssembly=[...e.lazyAssembly||[],...t.lazyAssembly||[]]),void 0!==t.corePdb&&(t.corePdb=[...e.corePdb||[],...t.corePdb||[]]),void 0!==t.pdb&&(t.pdb=[...e.pdb||[],...t.pdb||[]]),void 0!==t.jsModuleNative&&(t.jsModuleNative=[...e.jsModuleNative||[],...t.jsModuleNative||[]]),void 0!==t.jsModuleDiagnostics&&(t.jsModuleDiagnostics=[...e.jsModuleDiagnostics||[],...t.jsModuleDiagnostics||[]]),void 0!==t.jsModuleRuntime&&(t.jsModuleRuntime=[...e.jsModuleRuntime||[],...t.jsModuleRuntime||[]]),void 0!==t.wasmSymbols&&(t.wasmSymbols=[...e.wasmSymbols||[],...t.wasmSymbols||[]]),void 0!==t.wasmNative&&(t.wasmNative=[...e.wasmNative||[],...t.wasmNative||[]]),void 0!==t.icu&&(t.icu=[...e.icu||[],...t.icu||[]]),void 0!==t.satelliteResources&&(t.satelliteResources=function(e,o){if(e===o)return e;for(const t in o)e[t]=[...e[t]||[],...o[t]||[]];return e}(e.satelliteResources||{},t.satelliteResources||{})),void 0!==t.modulesAfterConfigLoaded&&(t.modulesAfterConfigLoaded=[...e.modulesAfterConfigLoaded||[],...t.modulesAfterConfigLoaded||[]]),void 0!==t.modulesAfterRuntimeReady&&(t.modulesAfterRuntimeReady=[...e.modulesAfterRuntimeReady||[],...t.modulesAfterRuntimeReady||[]]),void 0!==t.extensions&&(t.extensions={...e.extensions||{},...t.extensions||{}}),void 0!==t.vfs&&(t.vfs=[...e.vfs||[],...t.vfs||[]]),Object.assign(e,t)}function Ae(){const e=ke.config;if(e.environmentVariables=e.environmentVariables||{},e.runtimeOptions=e.runtimeOptions||[],e.resources=e.resources||{assembly:[],jsModuleNative:[],jsModuleRuntime:[],wasmNative:[],vfs:[],satelliteResources:{}},e.assets){ke.diagnosticTracing&&b("config.assets is deprecated, use config.resources instead");for(const o of e.assets){const t={};switch(o.behavior){case"assembly":t.assembly=[o];break;case"pdb":t.pdb=[o];break;case"resource":t.satelliteResources={},t.satelliteResources[o.culture]=[o];break;case"icu":t.icu=[o];break;case"symbols":t.wasmSymbols=[o];break;case"vfs":t.vfs=[o];break;case"dotnetwasm":t.wasmNative=[o];break;case"js-module-runtime":t.jsModuleRuntime=[o];break;case"js-module-native":t.jsModuleNative=[o];break;case"js-module-diagnostics":t.jsModuleDiagnostics=[o];break;case"js-module-dotnet":break;default:throw new Error(`Unexpected behavior ${o.behavior} of asset ${o.name}`)}_e(e.resources,t)}}e.debugLevel,void 0===e.virtualWorkingDirectory&&(e.virtualWorkingDirectory=Ue),e.applicationEnvironment||(e.applicationEnvironment="Production"),e.applicationCulture&&(e.environmentVariables.LANG=`${e.applicationCulture}.UTF-8`),Pe.diagnosticTracing=ke.diagnosticTracing=!!e.diagnosticTracing,Pe.waitForDebugger=e.waitForDebugger,ke.maxParallelDownloads=e.maxParallelDownloads||ke.maxParallelDownloads,ke.enableDownloadRetry=void 0!==e.enableDownloadRetry?e.enableDownloadRetry:ke.enableDownloadRetry}let xe=!1;async function Te(e){var o;if(xe)await ke.afterConfigLoaded.promise;else try{if(xe=!0,Ae(),await he(null===(o=ke.config.resources)||void 0===o?void 0:o.modulesAfterConfigLoaded),await be("onRuntimeConfigLoaded",[ke.config]),e.onConfigLoaded)try{await e.onConfigLoaded(ke.config,Oe),Ae()}catch(e){throw _("onConfigLoaded() failed",e),e}Ae(),ke.afterConfigLoaded.promise_control.resolve(ke.config)}catch(o){const t=`Failed to initialize config ${o} ${null==o?void 0:o.stack}`;throw ke.config=e.config=Object.assign(ke.config,{message:t,error:o,isError:!0}),Xe(1,new Error(t)),o}}function Ee(){return!!globalThis.navigator&&(ke.isChromium||ke.isFirefox)}"function"==typeof importScripts&&(globalThis.dotnetSidecar=!0);const Re="object"==typeof process&&"object"==typeof process.versions&&"string"==typeof process.versions.node,je="function"==typeof importScripts,De=je&&"undefined"!=typeof dotnetSidecar,Ce=je&&!De,Me="object"==typeof window||je&&!Re,Se=!Me&&!Re,Ue="/";let Pe={},ke={},Ie={},Oe={},$e={},Le=!1;const Ne={},ze={config:Ne},Fe={mono:{},binding:{},internal:$e,module:ze,loaderHelpers:ke,runtimeHelpers:Pe,diagnosticHelpers:Ie,api:Oe};function We(e,o){if(e)return;const t="Assert failed: "+("function"==typeof o?o():o),n=new Error(t);_(t,n),Pe.nativeAbort(n)}function Ve(){return void 0!==ke.exitCode}function Be(){return Pe.runtimeReady&&!Ve()}function Je(){Ve()&&We(!1,`.NET runtime already exited with ${ke.exitCode} ${ke.exitReason}. You can use dotnet.runMain() which doesn't exit the runtime.`),Pe.runtimeReady||We(!1,".NET runtime didn't start yet. Please call dotnet.create() first.")}function He(){Me&&(globalThis.addEventListener("unhandledrejection",eo),globalThis.addEventListener("error",oo))}let Qe,qe;function Ge(){Qe=ze.onAbort,qe=ze.onExit,ze.onAbort=Ke,ze.onExit=Ze}function Ze(e){qe&&qe(e),Xe(e,ke.exitReason)}function Ke(e){Qe&&Qe(e||ke.exitReason),Xe(1,e||ke.exitReason)}function Xe(e,o){var t;const n=o&&"object"==typeof o;e=n&&"number"==typeof o.status?o.status:void 0===e?-1:e;const r=n&&"string"==typeof o.message?o.message:""+o;(o=n?o:Pe.ExitStatus?function(e,o){const t=new Pe.ExitStatus(e);return t.message=o,t.toString=()=>o,t}(e,r):new Error("Exit with code "+e+" "+r)).status=e,o.message||(o.message=r);const s=""+(o.stack||(new Error).stack);try{Object.defineProperty(o,"stack",{get:()=>s})}catch(e){}const i=!!o.silent;if(o.silent=!0,Ve())ke.diagnosticTracing&&b("mono_exit called after exit");else{try{ze.onAbort==Ke&&(ze.onAbort=Qe),ze.onExit==Ze&&(ze.onExit=qe),Me&&(globalThis.removeEventListener("unhandledrejection",eo),globalThis.removeEventListener("error",oo)),Pe.runtimeReady?(Pe.jiterpreter_dump_stats&&Pe.jiterpreter_dump_stats(!1),0===e&&(null===(t=ke.config)||void 0===t?void 0:t.interopCleanupOnExit)&&Pe.forceDisposeProxies(!0,!0)):(ke.diagnosticTracing&&b(`abort_startup, reason: ${o}`),function(e){ke.allDownloadsQueued.promise_control.reject(e),ke.allDownloadsFinished.promise_control.reject(e),ke.afterConfigLoaded.promise_control.reject(e),ke.wasmCompilePromise.promise_control.reject(e),ke.runtimeModuleLoaded.promise_control.reject(e),Pe.dotnetReady&&(Pe.dotnetReady.promise_control.reject(e),Pe.afterInstantiateWasm.promise_control.reject(e),Pe.afterPreRun.promise_control.reject(e),Pe.beforeOnRuntimeInitialized.promise_control.reject(e),Pe.afterOnRuntimeInitialized.promise_control.reject(e),Pe.afterPostRun.promise_control.reject(e))}(o))}catch(e){v("mono_exit A failed",e)}try{i||(function(e,o){if(0!==e&&o){const e=Pe.ExitStatus&&o instanceof Pe.ExitStatus?b:_;"string"==typeof o?e(o):(void 0===o.stack&&(o.stack=(new Error).stack+""),o.message?e(Pe.stringify_as_error_with_stack?Pe.stringify_as_error_with_stack(o.message+"\n"+o.stack):o.message+"\n"+o.stack):e(JSON.stringify(o)))}!Ce&&ke.config&&(ke.config.logExitCode?ke.config.forwardConsole?T("WASM EXIT "+e):y("WASM EXIT "+e):ke.config.forwardConsole&&T())}(e,o),function(e){if(Me&&!Ce&&ke.config&&ke.config.appendElementOnExit&&document){const o=document.createElement("label");o.id="tests_done",0!==e&&(o.style.background="red"),o.innerHTML=""+e,document.body.appendChild(o)}}(e))}catch(e){v("mono_exit B failed",e)}ke.exitCode=e,ke.exitReason||(ke.exitReason=o),!Ce&&Pe.runtimeReady&&ze.runtimeKeepalivePop()}if(ke.config&&ke.config.asyncFlushOnExit&&0===e)throw(async()=>{try{await async function(){if(Re)try{const e=await import(/*! webpackIgnore: true */"process"),o=e=>new Promise((o,t)=>{e.on("error",t),e.end("","utf8",o)}),t=o(e.stderr),n=o(e.stdout);let r;const s=new Promise(e=>{r=setTimeout(()=>e("timeout"),1e3)});await Promise.race([Promise.all([n,t]),s]),clearTimeout(r)}catch(e){_(`flushing std* streams failed: ${e}`)}}()}finally{Ye(e,o)}})(),o;Ye(e,o)}function Ye(e,o){if(Pe.runtimeReady&&Pe.nativeExit)try{Pe.nativeExit(e)}catch(e){!Pe.ExitStatus||e instanceof Pe.ExitStatus||v("set_exit_code_and_quit_now failed: "+e.toString())}if(0!==e||!Me)throw Re?process.exit(e):Pe.quit&&Pe.quit(e,o),o}function eo(e){to(e,e.reason,"rejection")}function oo(e){to(e,e.error,"error")}function to(e,o,t){e.preventDefault();try{o||(o=new Error("Unhandled "+t)),void 0===o.stack&&(o.stack=(new Error).stack),o.stack=o.stack+"",o.silent||(_("Unhandled error:",o),Xe(1,o))}catch(e){}}!function(n){if(Le)throw new Error("Loader module already loaded");Le=!0,Pe=n.runtimeHelpers,ke=n.loaderHelpers,Ie=n.diagnosticHelpers,Oe=n.api,$e=n.internal,Object.assign(Oe,{INTERNAL:$e,invokeLibraryInitializers:be}),Object.assign(n.module,{config:ye(Ne,{environmentVariables:{}})});const a={mono_wasm_bindings_is_ready:!1,config:n.module.config,diagnosticTracing:!1,nativeAbort:e=>{throw e||new Error("abort")},nativeExit:e=>{throw new Error("exit:"+e)}},l={gitHash:"d203efbcc95e6e682202de9bfe890a1bfd20a3f9",config:n.module.config,diagnosticTracing:!1,maxParallelDownloads:16,enableDownloadRetry:!0,_loaded_files:[],loadedFiles:[],loadedAssemblies:[],libraryInitializers:[],workerNextNumber:1,actual_downloaded_assets_count:0,actual_instantiated_assets_count:0,expected_downloaded_assets_count:0,expected_instantiated_assets_count:0,afterConfigLoaded:r(),allDownloadsQueued:r(),allDownloadsFinished:r(),wasmCompilePromise:r(),runtimeModuleLoaded:r(),loadingWorkers:r(),is_exited:Ve,is_runtime_running:Be,assert_runtime_running:Je,mono_exit:Xe,createPromiseController:r,getPromiseController:s,assertIsControllablePromise:i,mono_download_assets:oe,resolve_single_asset_path:Y,setup_proxy_console:x,set_thread_prefix:h,installUnhandledErrorHandler:He,retrieve_asset_download:re,invokeLibraryInitializers:be,isDebuggingSupported:Ee,exceptionsFinal:e,simd:t,relaxedSimd:o};Object.assign(Pe,a),Object.assign(ke,l)}(Fe);let no,ro,so,io=!1,ao=!1;async function lo(e){if(!ao){if(ao=!0,Me&&ke.config.forwardConsole&&void 0!==globalThis.WebSocket&&x("main",globalThis.console,globalThis.location.origin),ze||We(!1,"Null moduleConfig"),ke.config||We(!1,"Null moduleConfig.config"),"function"==typeof e){const o=e(Fe.api);if(o.ready)throw new Error("Module.ready couldn't be redefined.");Object.assign(ze,o),ve(ze,o)}else{if("object"!=typeof e)throw new Error("Can't use moduleFactory callback of createDotnetRuntime function.");ve(ze,e)}await S(ze)}}async function co(e){return await lo(e),ke.config.exitOnUnhandledError&&He(),Ge(),async function(){var e;await Te(ze),ne();const o=uo();(async function(){try{const e=Y("dotnetwasm");await se(e),e&&e.pendingDownloadInternal&&e.pendingDownloadInternal.response||We(!1,"Can't load dotnet.native.wasm");const o=await e.pendingDownloadInternal.response,t=o.headers&&o.headers.get?o.headers.get("Content-Type"):void 0;let n;if("function"==typeof WebAssembly.compileStreaming&&"application/wasm"===t)n=await WebAssembly.compileStreaming(o);else{Me&&"application/wasm"!==t&&v('WebAssembly resource does not have the expected content type "application/wasm", so falling back to slower ArrayBuffer instantiation.');const e=await o.arrayBuffer();ke.diagnosticTracing&&b("instantiate_wasm_module buffered"),n=Se?await Promise.resolve(new WebAssembly.Module(e)):await WebAssembly.compile(e)}e.pendingDownloadInternal=null,e.pendingDownload=null,e.buffer=null,e.moduleExports=null,ke.wasmCompilePromise.promise_control.resolve(n)}catch(e){ke.wasmCompilePromise.promise_control.reject(e)}})(),setTimeout(async()=>{try{D(),await oe()}catch(e){Xe(1,e)}},0);const t=await Promise.all(o);return await fo(t),await Pe.dotnetReady.promise,await he(null===(e=ke.config.resources)||void 0===e?void 0:e.modulesAfterRuntimeReady),await be("onRuntimeReady",[Fe.api]),Oe}()}function uo(){const e=Y("js-module-runtime"),o=Y("js-module-native");if(no&&ro)return[no,ro,so];"object"==typeof e.moduleExports?no=e.moduleExports:(ke.diagnosticTracing&&b(`Attempting to import '${e.resolvedUrl}' for ${e.name}`),no=import(/*! webpackIgnore: true */e.resolvedUrl)),"object"==typeof o.moduleExports?ro=o.moduleExports:(ke.diagnosticTracing&&b(`Attempting to import '${o.resolvedUrl}' for ${o.name}`),ro=import(/*! webpackIgnore: true */o.resolvedUrl));const t=X("js-module-diagnostics");return t&&("object"==typeof t.moduleExports?so=t.moduleExports:(ke.diagnosticTracing&&b(`Attempting to import '${t.resolvedUrl}' for ${t.name}`),so=import(/*! webpackIgnore: true */t.resolvedUrl))),[no,ro,so]}async function fo(e){const{initializeExports:o,initializeReplacements:t,configureRuntimeStartup:n,configureEmscriptenStartup:r,configureWorkerStartup:s,setRuntimeGlobals:i,passEmscriptenInternals:a}=e[0],{default:l}=e[1],c=e[2];i(Fe),o(Fe),c&&c.setRuntimeGlobals(Fe),await n(ze),ke.runtimeModuleLoaded.promise_control.resolve(),l(()=>(Object.assign(ze,{__dotnet_runtime:{initializeReplacements:t,configureEmscriptenStartup:r,configureWorkerStartup:s,passEmscriptenInternals:a}}),ze)).catch(e=>{if(e.message&&e.message.toLowerCase().includes("out of memory"))throw new Error(".NET runtime has failed to start, because too much memory was requested. Please decrease the memory by adjusting EmccMaximumHeapSize.");throw e})}Ce&&async function(){(function(){const e=new MessageChannel,o=e.port1,t=e.port2;o.addEventListener("message",e=>{!function(e){const o=JSON.parse(e.config),t=JSON.parse(e.monoThreadInfo);ze.config=o,ze.wasmModule=e.wasmModule,ze.wasmMemory=e.wasmMemory,ze.handlers=e.handlers,io?ke.diagnosticTracing&&b("mono config already received"):(ye(ke.config,o),Pe.monoThreadInfo=t,Ae(),ke.diagnosticTracing&&b("mono config received"),io=!0,ke.afterConfigLoaded.promise_control.resolve(ke.config),Me&&o.forwardConsole&&void 0!==globalThis.WebSocket&&ke.setup_proxy_console("worker-idle",console,globalThis.location.origin))}(e.data),o.close(),t.close()},{once:!0}),o.start(),self.postMessage({[a]:{monoCmd:"preload",port:t}},[t])})(),await ke.afterConfigLoaded.promise,function(){const e=ke.config;e.assets||We(!1,"config.assets must be defined");for(const o of e.assets)K(o),q[o.behavior]&&N.push(o)}();const e=uo(),o=await Promise.all(e);return globalThis.name="em-pthread",await fo(o),ke.config.exitOnUnhandledError&&He(),Ge(),Me&&ke.config.forwardConsole&&void 0!==globalThis.WebSocket&&x("main",globalThis.console,globalThis.location.origin),await S(ze),await oe(),self.dispatchEvent(new MessageEvent("message",{data:{cmd:1,handlers:ze.handlers,wasmMemory:ze.wasmMemory,wasmModule:ze.wasmModule}})),ze}().catch(e=>Xe(1,e));const mo=new class{withModuleConfig(e){try{return ve(ze,e),this}catch(e){throw Xe(1,e),e}}withInterpreterPgo(e,o){try{return ye(Ne,{interpreterPgo:e,interpreterPgoSaveDelay:o}),Ne.runtimeOptions?Ne.runtimeOptions.push("--interp-pgo-recording"):Ne.runtimeOptions=["--interp-pgo-recording"],this}catch(e){throw Xe(1,e),e}}withConfig(e){try{return ye(Ne,e),this}catch(e){throw Xe(1,e),e}}withConfigSrc(e){return this}withVirtualWorkingDirectory(e){try{return e&&"string"==typeof e||We(!1,"must be directory path"),ye(Ne,{virtualWorkingDirectory:e}),this}catch(e){throw Xe(1,e),e}}withEnvironmentVariable(e,o){try{const t={};return t[e]=o,ye(Ne,{environmentVariables:t}),this}catch(e){throw Xe(1,e),e}}withEnvironmentVariables(e){try{return e&&"object"==typeof e||We(!1,"must be dictionary object"),ye(Ne,{environmentVariables:e}),this}catch(e){throw Xe(1,e),e}}withDiagnosticTracing(e){try{return"boolean"!=typeof e&&We(!1,"must be boolean"),ye(Ne,{diagnosticTracing:e}),this}catch(e){throw Xe(1,e),e}}withDebugging(e){try{return null!=e&&"number"==typeof e||We(!1,"must be number"),ye(Ne,{debugLevel:e}),this}catch(e){throw Xe(1,e),e}}withApplicationArguments(...e){try{return e&&Array.isArray(e)||We(!1,"must be array of strings"),ye(Ne,{applicationArguments:e}),this}catch(e){throw Xe(1,e),e}}withRuntimeOptions(e){try{return e&&Array.isArray(e)||We(!1,"must be array of strings"),Ne.runtimeOptions?Ne.runtimeOptions.push(...e):Ne.runtimeOptions=e,this}catch(e){throw Xe(1,e),e}}withMainAssembly(e){try{return ye(Ne,{mainAssemblyName:e}),this}catch(e){throw Xe(1,e),e}}withApplicationArgumentsFromQuery(){try{if(!globalThis.window)throw new Error("Missing window to the query parameters from");if(void 0===globalThis.URLSearchParams)throw new Error("URLSearchParams is supported");const e=new URLSearchParams(globalThis.window.location.search).getAll("arg");return this.withApplicationArguments(...e)}catch(e){throw Xe(1,e),e}}withApplicationEnvironment(e){try{return ye(Ne,{applicationEnvironment:e}),this}catch(e){throw Xe(1,e),e}}withApplicationCulture(e){try{return ye(Ne,{applicationCulture:e}),this}catch(e){throw Xe(1,e),e}}withResourceLoader(e){try{return ke.loadBootResource=e,this}catch(e){throw Xe(1,e),e}}async download(){try{await async function(){lo(ze),await Te(ze),ne(),D(),oe(),await ke.allDownloadsFinished.promise}()}catch(e){throw Xe(1,e),e}}async create(){try{return this.instance||(this.instance=await async function(){return await co(ze),Fe.api}()),this.instance}catch(e){throw Xe(1,e),e}}run(){return this.runMainAndExit()}async runMainAndExit(){try{return ze.config||We(!1,"Null moduleConfig.config"),this.instance||await this.create(),this.instance.runMainAndExit()}catch(e){throw Xe(1,e),e}}async runMain(){try{return ze.config||We(!1,"Null moduleConfig.config"),this.instance||await this.create(),this.instance.runMain()}catch(e){throw Xe(1,e),e}}},go=Xe,po=co;Se||"function"==typeof globalThis.URL||We(!1,"This browser/engine doesn't support URL API. Please use a modern version."),"function"!=typeof globalThis.BigInt64Array&&We(!1,"This browser/engine doesn't support BigInt64Array API. Please use a modern version. See also https://learn.microsoft.com/aspnet/core/blazor/supported-platforms"),globalThis.performance&&"function"==typeof globalThis.performance.now||We(!1,"This browser/engine doesn't support performance.now. Please use a modern version."),Se||globalThis.crypto&&"object"==typeof globalThis.crypto.subtle||We(!1,"This engine doesn't support crypto.subtle. Please use a modern version."),Se||globalThis.crypto&&"function"==typeof globalThis.crypto.getRandomValues||We(!1,"This engine doesn't support crypto.getRandomValues. Please use a modern version."),Re&&"function"!=typeof process.exit&&We(!1,"This engine doesn't support process.exit. Please use a modern version."),mo.withConfig(/*json-start*/{
  "mainAssemblyName": "LetterLoom.Web",
  "resources": {
    "hash": "sha256-eO4MkqiqBREIHeIfSCg5vGn49x8Lo0ujy/bokpX4ga8=",
    "jsModuleNative": [
      {
        "name": "dotnet.native.816pn5h37b.js"
      }
    ],
    "jsModuleRuntime": [
      {
        "name": "dotnet.runtime.er77secmon.js"
      }
    ],
    "wasmNative": [
      {
        "name": "dotnet.native.qdg56jaw05.wasm",
        "hash": "sha256-0ot1omVhjrnrqWY3wAYV5gOWp7cgOdDM+GCT/7D5fAg=",
        "cache": "force-cache"
      }
    ],
    "icu": [
      {
        "virtualPath": "icudt.dat",
        "name": "icudt.g3en5r9teb.dat",
        "hash": "sha256-5BfhzgOGQRjWj996AOsK8ZD97vgGxXD5Ucoy9h+kBH8=",
        "cache": "force-cache"
      }
    ],
    "coreAssembly": [
      {
        "payloadSize": 44112,
        "virtualPath": "System.Runtime.InteropServices.JavaScript.wasm",
        "name": "System.Runtime.InteropServices.JavaScript.vyyy9pol73.wasm",
        "hash": "sha256-h1Jht/9TRzAoUOdZn6oiNl9IR+Lu8L4TnTOWKVS0OcY=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 2209872,
        "virtualPath": "System.Private.CoreLib.wasm",
        "name": "System.Private.CoreLib.u81a2frw4e.wasm",
        "hash": "sha256-zrKUh/Su190ncyRQnZC8GX/4PKZ1U6c3jQ1PwVgsH/E=",
        "cache": "force-cache"
      }
    ],
    "assembly": [
      {
        "payloadSize": 8784,
        "virtualPath": "Microsoft.AspNetCore.Authorization.wasm",
        "name": "Microsoft.AspNetCore.Authorization.re6ix8pfv3.wasm",
        "hash": "sha256-8yEJir36eEN8a+NEuUCDyXCD/x+GYFNzheOvuaMzXBI=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 294480,
        "virtualPath": "Microsoft.AspNetCore.Components.wasm",
        "name": "Microsoft.AspNetCore.Components.41yeddpeos.wasm",
        "hash": "sha256-yDTq8fmRbHAf+e7O9Vc4WuY9lDNAFoJ/SqnluRxcGpM=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 29264,
        "virtualPath": "Microsoft.AspNetCore.Components.Forms.wasm",
        "name": "Microsoft.AspNetCore.Components.Forms.35swakm40u.wasm",
        "hash": "sha256-d9AIWlLgjFdT0mLMG63OVJ9exz8y9Ahy0UHlw06NXbM=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 104016,
        "virtualPath": "Microsoft.AspNetCore.Components.Web.wasm",
        "name": "Microsoft.AspNetCore.Components.Web.n0fd0yrssf.wasm",
        "hash": "sha256-RwWxL8ukeVABVPt5JWX0RLnfUwENguqCgeMPI4uXAlQ=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 142416,
        "virtualPath": "Microsoft.AspNetCore.Components.WebAssembly.wasm",
        "name": "Microsoft.AspNetCore.Components.WebAssembly.jjiat1ifl7.wasm",
        "hash": "sha256-ocIAa5Ft5yTTg0dVrt/xWJmIWk9krWyxeRr0cVObV0c=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 13392,
        "virtualPath": "Microsoft.Extensions.Configuration.wasm",
        "name": "Microsoft.Extensions.Configuration.h11cz9kuyz.wasm",
        "hash": "sha256-RReglLxC6lYkJQ3DlqsdvIEs0OBvT/rPEXz856gIoqY=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 12880,
        "virtualPath": "Microsoft.Extensions.Configuration.EnvironmentVariables.wasm",
        "name": "Microsoft.Extensions.Configuration.EnvironmentVariables.obxiquv2iw.wasm",
        "hash": "sha256-NHsYe/UyRxJHUcfGpSJszZLDLVbZLX/4QAAfi1ywmoI=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 9808,
        "virtualPath": "Microsoft.Extensions.Configuration.Json.wasm",
        "name": "Microsoft.Extensions.Configuration.Json.h7jhko27n1.wasm",
        "hash": "sha256-g7A2k3C8pgv0rH1YV7020pvd7ETctKIW0T6LlSjmPiE=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 54864,
        "virtualPath": "Microsoft.Extensions.DependencyInjection.wasm",
        "name": "Microsoft.Extensions.DependencyInjection.8zu2vxauhg.wasm",
        "hash": "sha256-rDOh5kQqe0LQ72vRqfUehHddhILTfBnUDGV1Qe0TwxM=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 14928,
        "virtualPath": "Microsoft.Extensions.Diagnostics.wasm",
        "name": "Microsoft.Extensions.Diagnostics.5wjwn8dnqb.wasm",
        "hash": "sha256-S6zEDv7RYyeQKLxyf4e0MLuvCCrlH0znS7OdHg5dQLg=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 21584,
        "virtualPath": "Microsoft.Extensions.Localization.wasm",
        "name": "Microsoft.Extensions.Localization.bc0uv462us.wasm",
        "hash": "sha256-O0xvV85pGn5/V0Za6iIqm4BXsIQlW2dihlWNVt9b1YM=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 7248,
        "virtualPath": "Microsoft.Extensions.Localization.Abstractions.wasm",
        "name": "Microsoft.Extensions.Localization.Abstractions.4seqeajxdd.wasm",
        "hash": "sha256-VHMpsUUayRd1l27aTf2ELfWL1cel4zjaQFnqiJIkDV0=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 17488,
        "virtualPath": "Microsoft.Extensions.Logging.wasm",
        "name": "Microsoft.Extensions.Logging.xjram1wz68.wasm",
        "hash": "sha256-Axz/VN2hLdSu7x+zxOke7fO41fgQm3z95BfDiTiDYo0=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 47184,
        "virtualPath": "Microsoft.JSInterop.wasm",
        "name": "Microsoft.JSInterop.sdbqk87tbu.wasm",
        "hash": "sha256-4N9diDkixve9/fmN812bPc1qMAZt5qACeKWnoAa1LP8=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 11856,
        "virtualPath": "Microsoft.JSInterop.WebAssembly.wasm",
        "name": "Microsoft.JSInterop.WebAssembly.svhgp7nalm.wasm",
        "hash": "sha256-iOOcOkw+Ap05oWqQzyrzyGyUHs8TTAr8I5P/nItoF5Q=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 7248,
        "virtualPath": "Microsoft.Extensions.Configuration.Abstractions.wasm",
        "name": "Microsoft.Extensions.Configuration.Abstractions.efqpq1ll73.wasm",
        "hash": "sha256-CuBh84EaFfY+ACW5wk95c7Jdh4uK9B+J8bRr/Bp1W1w=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 26704,
        "virtualPath": "Microsoft.Extensions.DependencyInjection.Abstractions.wasm",
        "name": "Microsoft.Extensions.DependencyInjection.Abstractions.t2m22grmb2.wasm",
        "hash": "sha256-RY6ikUb0A9A8ncbNSGNNRZh8uomVHIuTMAWG4+FjXuQ=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 8272,
        "virtualPath": "Microsoft.Extensions.Diagnostics.Abstractions.wasm",
        "name": "Microsoft.Extensions.Diagnostics.Abstractions.ynojphq9gf.wasm",
        "hash": "sha256-noDH3V6fbKZJe4jRA+a/Q2r1DsNI+7EidGOBWf+/FBg=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 5200,
        "virtualPath": "Microsoft.Extensions.Hosting.Abstractions.wasm",
        "name": "Microsoft.Extensions.Hosting.Abstractions.f6dwizjluz.wasm",
        "hash": "sha256-tzgcC4bqfOw+S7DO8Ly5eLYIoJyU5XUjA93ddAzZ23A=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 28240,
        "virtualPath": "Microsoft.Extensions.Logging.Abstractions.wasm",
        "name": "Microsoft.Extensions.Logging.Abstractions.r59z0000mz.wasm",
        "hash": "sha256-HxmbZwdNNJB7iaqNqZY8I7DvYSKIWBHoNALNrbSaSnU=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 27216,
        "virtualPath": "Microsoft.Extensions.Options.wasm",
        "name": "Microsoft.Extensions.Options.p1pt8ri1ah.wasm",
        "hash": "sha256-8yeT6n3gSUjr0pXFsCYxCkzC6NpsYkSIxzpLyYoSMhk=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 11344,
        "virtualPath": "Microsoft.Extensions.Primitives.wasm",
        "name": "Microsoft.Extensions.Primitives.71x20mnpk2.wasm",
        "hash": "sha256-RSSJV8/UlCCMETwrJrHbr04AwJc6cC5PNJ5V2prIQ1k=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 5712,
        "virtualPath": "System.Collections.Concurrent.wasm",
        "name": "System.Collections.Concurrent.sivglba9e6.wasm",
        "hash": "sha256-bNsXjUb0Z5P6D3POrYvJaAduRSyz9t3LhI9r8Lwj1s0=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 55376,
        "virtualPath": "System.Collections.Immutable.wasm",
        "name": "System.Collections.Immutable.xs4sjtn1j4.wasm",
        "hash": "sha256-UT77J4Ady/Q6BfTgvI327yFi3E8rfcoe3xs19bYY7N8=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 5200,
        "virtualPath": "System.Collections.NonGeneric.wasm",
        "name": "System.Collections.NonGeneric.vi5mxaqo6n.wasm",
        "hash": "sha256-iXGYRayKLRe3OJTt569ydPAeTM+YYS1btForTvXx+XU=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 13392,
        "virtualPath": "System.Collections.Specialized.wasm",
        "name": "System.Collections.Specialized.77ub7faah4.wasm",
        "hash": "sha256-o5AxDP/IpDFC2kL27tT7NnUA2DQ3ztibCo7KREh8tc4=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 27216,
        "virtualPath": "System.Collections.wasm",
        "name": "System.Collections.ajob02dqvu.wasm",
        "hash": "sha256-ChclR+E1+dzSCHUh7Q2MANxxbcWz6eR4HG4072APUYk=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 27216,
        "virtualPath": "System.ComponentModel.Annotations.wasm",
        "name": "System.ComponentModel.Annotations.y2u9mejqo1.wasm",
        "hash": "sha256-in48sYuDsJZQ7nGx6opDhT3Gu+SmR2zhL4QHn4TTne8=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 8784,
        "virtualPath": "System.ComponentModel.Primitives.wasm",
        "name": "System.ComponentModel.Primitives.e7pauzhuhj.wasm",
        "hash": "sha256-5ofaIDay35LHIGnM+67jA/miQ99GmoIFp1Wyy+m9EqY=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 101968,
        "virtualPath": "System.ComponentModel.TypeConverter.wasm",
        "name": "System.ComponentModel.TypeConverter.tsheuy19gc.wasm",
        "hash": "sha256-nUeUCNITCiM9J3078+TZ0J5tJ/rIFaYQvZlslsT4xxY=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 4688,
        "virtualPath": "System.ComponentModel.wasm",
        "name": "System.ComponentModel.61eo8296i1.wasm",
        "hash": "sha256-9kKpdbA3/SalWYkkw5jubd10tyP7rjk7BXpnZlpE5XM=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 13904,
        "virtualPath": "System.Console.wasm",
        "name": "System.Console.t3xjqutd6o.wasm",
        "hash": "sha256-py9030j9ajjYiEt1EfpSZQlfXgGaHbv2dnwAvOZPANo=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 154704,
        "virtualPath": "System.Diagnostics.DiagnosticSource.wasm",
        "name": "System.Diagnostics.DiagnosticSource.uwq7fv9x2r.wasm",
        "hash": "sha256-AmF0X7XPVzXzL3qpErZCDZrYvxY8wTeMWbb4mmC3Ges=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 6736,
        "virtualPath": "System.IO.Pipelines.wasm",
        "name": "System.IO.Pipelines.490y3jikhs.wasm",
        "hash": "sha256-OJuzZVp+IgC30n+W3gF78PpcAov0gvmP5NvHA/xAPTk=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 357968,
        "virtualPath": "System.Linq.Expressions.wasm",
        "name": "System.Linq.Expressions.ze9sjj3fa4.wasm",
        "hash": "sha256-qy2SsNME8SYj4A+kShML7eiKs0rwxAfq0Vi57+fLoEk=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 43088,
        "virtualPath": "System.Linq.wasm",
        "name": "System.Linq.nkwlumep8n.wasm",
        "hash": "sha256-2VGqpX0zvdr02xKoiiz3RhA2mYzzL/bCGV1v9ZH4C2k=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 14928,
        "virtualPath": "System.Memory.wasm",
        "name": "System.Memory.ip5mzhgcaj.wasm",
        "hash": "sha256-Zq0Hv6bWYgxyYYA2UaCZjRV8lXBBOWaPG1iD64M1V5Y=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 21072,
        "virtualPath": "System.Net.Http.Json.wasm",
        "name": "System.Net.Http.Json.rlvxglrlw0.wasm",
        "hash": "sha256-P5KT5s1+vnkRq40XFSHucGFthGXq+7OlJQRQ/sWXnqY=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 171600,
        "virtualPath": "System.Net.Http.wasm",
        "name": "System.Net.Http.tkdboc1gnm.wasm",
        "hash": "sha256-ffHgGq19MgAZI5E3A6PcSg1qAwDabzqiI4If4yOiE/0=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 7760,
        "virtualPath": "System.Net.Primitives.wasm",
        "name": "System.Net.Primitives.k68o1totoc.wasm",
        "hash": "sha256-lMvx/jYvg06+kn6H3Osffl+kIIHZbTSiI3gvj4dV2FU=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 5712,
        "virtualPath": "System.ObjectModel.wasm",
        "name": "System.ObjectModel.5ae49ahvcq.wasm",
        "hash": "sha256-TQLCUraBPnQH1tgkUzq3V59xtoRgmTO3+v0xT/pnBlU=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 65616,
        "virtualPath": "System.Private.Uri.wasm",
        "name": "System.Private.Uri.t1aozj7zbg.wasm",
        "hash": "sha256-H1gcDKr81/fP1DNanqpq1lbo1AAmyYYkBjf8KX62/T4=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 5200,
        "virtualPath": "System.Runtime.Serialization.Primitives.wasm",
        "name": "System.Runtime.Serialization.Primitives.1cqhr5wdn5.wasm",
        "hash": "sha256-b/FTCZakITKwghlXiTXFwRNDKL/mMumLy1jYMqS6Ci4=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 8784,
        "virtualPath": "System.Runtime.wasm",
        "name": "System.Runtime.99hjkcft10.wasm",
        "hash": "sha256-HVJOclegDPNc3olR+zUqoQNkeRvLHCf296jiN1pGiug=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 21072,
        "virtualPath": "System.Security.Cryptography.wasm",
        "name": "System.Security.Cryptography.sjdptj152i.wasm",
        "hash": "sha256-2MkTDve1wS8LgttznvWx/vI5OcGkmWEPvP50O0uZJKg=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 30800,
        "virtualPath": "System.Text.Encodings.Web.wasm",
        "name": "System.Text.Encodings.Web.w489lrby81.wasm",
        "hash": "sha256-cEL2wTWkKx4l87W/Q7/hpAkXEjDVWCfoB7LfZSWNhqY=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 466000,
        "virtualPath": "System.Text.Json.wasm",
        "name": "System.Text.Json.qdeha3ay4r.wasm",
        "hash": "sha256-8kZoRG+XGhPMe7NN05toK+vBoxgTF9rfSQ0HABJ3tvI=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 15952,
        "virtualPath": "System.Text.RegularExpressions.wasm",
        "name": "System.Text.RegularExpressions.dppz8ywdj7.wasm",
        "hash": "sha256-H4MV0Adp5RyDy526ZHF5uKJatL3S5pAXbGK9TjSX1Gs=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 10320,
        "virtualPath": "System.Web.HttpUtility.wasm",
        "name": "System.Web.HttpUtility.8ndy3heo60.wasm",
        "hash": "sha256-bN82LBMPnx73YW0El+QTlKaVz1cooL4E7Ln98By3af8=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 4688,
        "virtualPath": "System.wasm",
        "name": "System.39daekcuv4.wasm",
        "hash": "sha256-acAtsL5QPwyqiXCwBuouC6GznfXzdKlfi7qBwOaZJyA=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 23632,
        "virtualPath": "LocalizationCatalog.wasm",
        "name": "LocalizationCatalog.6t0dbn4983.wasm",
        "hash": "sha256-ppPXDuV6SHiVYflyjtt94ZkHdjLDQk15gC3hXaoKomo=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 520784,
        "virtualPath": "RclShared.wasm",
        "name": "RclShared.jnee0xhcgn.wasm",
        "hash": "sha256-UYrvyzCegDub4cLC2VYifB6SLmtQK+Lf9/eW2trWvHw=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 221776,
        "virtualPath": "LetterLoom.Web.wasm",
        "name": "LetterLoom.Web.4ijncqow8h.wasm",
        "hash": "sha256-fHZW8foGTXZAo82x5ZytHuxt/YS6qPAHm2GtZqcMzI8=",
        "cache": "force-cache"
      }
    ],
    "satelliteResources": {
      "af": [
        {
          "payloadSize": 328272,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.jv974ckt2d.wasm",
          "hash": "sha256-QR5EPHLYimjnquSFwKYQTokAnF0P7lRpSh6nGSuSVL0=",
          "cache": "force-cache"
        }
      ],
      "am": [
        {
          "payloadSize": 394320,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.35u55tqins.wasm",
          "hash": "sha256-1wDo8pw0FrA8n7cOAd+y1sRHPBNI2bxtR+QBKr6Q6sM=",
          "cache": "force-cache"
        }
      ],
      "ar": [
        {
          "payloadSize": 383056,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.clg4e9e0c5.wasm",
          "hash": "sha256-AJ8stNKDmGJk710AU+LRAhZVdCik9ynJ2X+Ii/3nnic=",
          "cache": "force-cache"
        }
      ],
      "az": [
        {
          "payloadSize": 340560,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.39owy21531.wasm",
          "hash": "sha256-OcN+g76cxa+jXNoiG4plJhaBlS5Vg0kr1UmMqO+oPnw=",
          "cache": "force-cache"
        }
      ],
      "be": [
        {
          "payloadSize": 407120,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.nk5bps0i3l.wasm",
          "hash": "sha256-Cea1nAWwRd2Gq5tU578/0G36zLpgviAOCfzqfoox0TU=",
          "cache": "force-cache"
        }
      ],
      "bg": [
        {
          "payloadSize": 414288,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.ptivbj6uj7.wasm",
          "hash": "sha256-85eQWgGucFymJ6S1v/DEBU2JPb+SNlwr6DqDzopmojA=",
          "cache": "force-cache"
        }
      ],
      "bn": [
        {
          "payloadSize": 477264,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.1lhpkymm3c.wasm",
          "hash": "sha256-u547uPEZZWq1OfSLZxNUtUwzApoabPMc4oS3vZV01uo=",
          "cache": "force-cache"
        }
      ],
      "bs": [
        {
          "payloadSize": 329808,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.75llpw5tqf.wasm",
          "hash": "sha256-tdg85+vO/YywgBzQLYzReHn+8JukZb5Y8m85kq+MA60=",
          "cache": "force-cache"
        }
      ],
      "ca": [
        {
          "payloadSize": 339536,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.szs9zyoyei.wasm",
          "hash": "sha256-CMaFsnE3gq9/+ezd6r0JosZMGLlIdLSH3XodjZdmxpc=",
          "cache": "force-cache"
        }
      ],
      "cs": [
        {
          "payloadSize": 334416,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.h4j6ws3jbf.wasm",
          "hash": "sha256-r1laC/tMjZOlstd5uYvvf013dfKNFPNYdAtD7dfbmdw=",
          "cache": "force-cache"
        }
      ],
      "da": [
        {
          "payloadSize": 326224,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.sw5g0eyc7d.wasm",
          "hash": "sha256-7JkGVCexEEgNUni46Qpcae/RgqDXEZVcPBSqatbeXVM=",
          "cache": "force-cache"
        }
      ],
      "de": [
        {
          "payloadSize": 339024,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.4wa0ec6d3b.wasm",
          "hash": "sha256-JFV5BowxlhI7NIYaBKgl75F2HR5HyxAuUB1xWZ1Ov1c=",
          "cache": "force-cache"
        }
      ],
      "el": [
        {
          "payloadSize": 433232,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.aol01tgyxg.wasm",
          "hash": "sha256-Rt2KlqXBdsSBJDo0ZaU6S57b/4w4Q6rCXBLrF156W98=",
          "cache": "force-cache"
        }
      ],
      "en": [
        {
          "payloadSize": 319568,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.wcb93ihyp7.wasm",
          "hash": "sha256-QGMj1qfJRwigd9F8DCpwR/6L2DgR6bBqS5BoOjWS1po=",
          "cache": "force-cache"
        }
      ],
      "es": [
        {
          "payloadSize": 336464,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.s9swlc9f6x.wasm",
          "hash": "sha256-4HMHIuqM35reVIFGM1/JPn7L4/zDsfpfowFJqjUBe54=",
          "cache": "force-cache"
        }
      ],
      "et": [
        {
          "payloadSize": 326224,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.ped72hd789.wasm",
          "hash": "sha256-ofVQKW810OVkodAj8GimhjN0BJcss/SC4wmlqXTknxA=",
          "cache": "force-cache"
        }
      ],
      "eu": [
        {
          "payloadSize": 336464,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.cwnsv0bf0z.wasm",
          "hash": "sha256-BKm5i1YucjesLyKRQG1pS7RqHMq0AoXe8WsDCGWWxhY=",
          "cache": "force-cache"
        }
      ],
      "fa": [
        {
          "payloadSize": 396880,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.dwypozsvtk.wasm",
          "hash": "sha256-E3+1NPmsQdvarEUNtIS+Q+fFjxRXtvHc2QtcKpTTxIU=",
          "cache": "force-cache"
        }
      ],
      "fi": [
        {
          "payloadSize": 333904,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.dls3kx2fi9.wasm",
          "hash": "sha256-f7TTV7Tn4r6bW2CYmtjYcrjl2AESCq6kvo2yI/8r5GY=",
          "cache": "force-cache"
        }
      ],
      "fr": [
        {
          "payloadSize": 346192,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.nm3mtyatq1.wasm",
          "hash": "sha256-IV9Nr4wItBGunK7c2Xcj2j62NGL24AKtyrrPElXU1Nw=",
          "cache": "force-cache"
        }
      ],
      "ga": [
        {
          "payloadSize": 349776,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.4neguuxhnt.wasm",
          "hash": "sha256-IBQ652A1/UB2dkZ5RAQmi2weoN2FojECA3e56zhPr98=",
          "cache": "force-cache"
        }
      ],
      "gl": [
        {
          "payloadSize": 334416,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.jsqmmf11cb.wasm",
          "hash": "sha256-3QzXiz0tZ72wY0uk2lEte1BfIPMyeL2gApw0UkoE7Jw=",
          "cache": "force-cache"
        }
      ],
      "gu": [
        {
          "payloadSize": 457296,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.3u3o8tnl2c.wasm",
          "hash": "sha256-a3X67fh0+zQaUko1MusJhXvtOuvKKc6Eu9T407nabFw=",
          "cache": "force-cache"
        }
      ],
      "he": [
        {
          "payloadSize": 365648,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.zb0tozsow8.wasm",
          "hash": "sha256-ERWk+9c+WyOmu2CwsCrPr78WYNgeTVAPxQo5HkITC8s=",
          "cache": "force-cache"
        }
      ],
      "hi": [
        {
          "payloadSize": 467536,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.iusbqaxia3.wasm",
          "hash": "sha256-Nker4B6yZp2j591hWO4Gg3NgYbLcodxINs/9cCsHw6g=",
          "cache": "force-cache"
        }
      ],
      "hr": [
        {
          "payloadSize": 332880,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.6qjnwv932b.wasm",
          "hash": "sha256-YvBQDFAPdzu6SaNm1D3U9RHKd4xoDYHSu2mCO+Xn9/g=",
          "cache": "force-cache"
        }
      ],
      "hu": [
        {
          "payloadSize": 344656,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.816qvcaowq.wasm",
          "hash": "sha256-9I+OyONOJ1SoysiTQLLAdbNVLTkqGJVxLTDkXNBuPxM=",
          "cache": "force-cache"
        }
      ],
      "hy": [
        {
          "payloadSize": 425552,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.e5qi5r9pfi.wasm",
          "hash": "sha256-4pV/+o2VskhmSDCzG78Z4Cns4FUeE5ZstNsgmbLG6XA=",
          "cache": "force-cache"
        }
      ],
      "id": [
        {
          "payloadSize": 328272,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.bfxbj0nr6i.wasm",
          "hash": "sha256-CV9XCfGTarOG0NWzz6THUIxB/ZjFrG+CKkBfCEwSozI=",
          "cache": "force-cache"
        }
      ],
      "is": [
        {
          "payloadSize": 334928,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.a8gwgdz8g1.wasm",
          "hash": "sha256-1lHfDiVi5sTL1bQO1GGQW7PGMF5pxJZFTWJqMJ8Dtcc=",
          "cache": "force-cache"
        }
      ],
      "it": [
        {
          "payloadSize": 334416,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.dz670km3fo.wasm",
          "hash": "sha256-5/BQYrBtX1zHQqdSyj5krDt8bWRq9xnDAWMx1tvt4dQ=",
          "cache": "force-cache"
        }
      ],
      "ja": [
        {
          "payloadSize": 367696,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.jkknkcoaps.wasm",
          "hash": "sha256-4wtiaf8VSZl4GahcfS/teNHgoUtIau6bUdlMINoy6mw=",
          "cache": "force-cache"
        }
      ],
      "ka": [
        {
          "payloadSize": 498768,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.uon7j6e2zv.wasm",
          "hash": "sha256-rp6aYhKfIldjKdjAs9DGK3au8jssefNfH1IxFFY3VNg=",
          "cache": "force-cache"
        }
      ],
      "kk": [
        {
          "payloadSize": 408144,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.uw8ulvqas6.wasm",
          "hash": "sha256-Ykbssn1IH1rWFBOLl2N6S7C9IZHU/lOfKSfD4WKsoLw=",
          "cache": "force-cache"
        }
      ],
      "km": [
        {
          "payloadSize": 484432,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.8y3ibtiqi7.wasm",
          "hash": "sha256-gAObtblCmVhI3uRdEQjJ/4/hb4vaQddiL1+PvVXXR8s=",
          "cache": "force-cache"
        }
      ],
      "kn": [
        {
          "payloadSize": 498768,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.u3qiq9pd2v.wasm",
          "hash": "sha256-Vr2oPBivzRPCeWPJTSgDrpBwongBK/Iv/CHPzNlaRAY=",
          "cache": "force-cache"
        }
      ],
      "ko": [
        {
          "payloadSize": 347728,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.wt2sfsdom6.wasm",
          "hash": "sha256-rNPJ/WRPsnOyKXqO7U7O2naFXWXu5dI4/4s8TGPK3vQ=",
          "cache": "force-cache"
        }
      ],
      "lb": [
        {
          "payloadSize": 336464,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.miz9cx1non.wasm",
          "hash": "sha256-8mM7s3rYkQaZp9MrkRdzJlGyaHJEAijGO5xuw+97gCA=",
          "cache": "force-cache"
        }
      ],
      "lo": [
        {
          "payloadSize": 458320,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.aepsd8i1lt.wasm",
          "hash": "sha256-khxtRsW6MVMV1Qt0b3xWpMLonm0YeP8Kuo+91l02+0k=",
          "cache": "force-cache"
        }
      ],
      "lt": [
        {
          "payloadSize": 336976,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.jt9klq7gvo.wasm",
          "hash": "sha256-SUT2jlD2RZC9iJZSI0hOLavQ7UYSdhqw6BUWKLkmtnw=",
          "cache": "force-cache"
        }
      ],
      "lv": [
        {
          "payloadSize": 334928,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.f67hutavuv.wasm",
          "hash": "sha256-ae/T8AQ9VWnxGbuvEUJs0vrH7XSUFCaT/XIZ4KiNIm4=",
          "cache": "force-cache"
        }
      ],
      "mk": [
        {
          "payloadSize": 415824,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.2dbda49xms.wasm",
          "hash": "sha256-xiRIu+5Asyg1pOdFeUskbGOBqCYTWsF56jjmQJZckuw=",
          "cache": "force-cache"
        }
      ],
      "ml": [
        {
          "payloadSize": 519760,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.4gxbz57rse.wasm",
          "hash": "sha256-7Brz2jgZ6ESl6CDg4iA2V9WESHvPcxJGnxPS4CtK/nY=",
          "cache": "force-cache"
        }
      ],
      "mn": [
        {
          "payloadSize": 399440,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.jsfkyu9dte.wasm",
          "hash": "sha256-DQnFzpjMhkHxVXSuxWVbHw3RUZmPraoFUkDwdXIu3Bs=",
          "cache": "force-cache"
        }
      ],
      "mr": [
        {
          "payloadSize": 464464,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.8spqh8nfkc.wasm",
          "hash": "sha256-CAYAJJTkTQAYdMPSIzCrqyDcAQcvsdnvzOhsjPO/hCk=",
          "cache": "force-cache"
        }
      ],
      "ms": [
        {
          "payloadSize": 330832,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.tiwkrhsuqy.wasm",
          "hash": "sha256-W/8kIPbEUDGpXUo2QCxvieB2loW/we+mRXvWZvhJspc=",
          "cache": "force-cache"
        }
      ],
      "mt": [
        {
          "payloadSize": 338000,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.ei30quci8o.wasm",
          "hash": "sha256-xuP2nxS3yGYF5tMxWxY3ss2H4XlQ9IIhlnoO1f7RbYI=",
          "cache": "force-cache"
        }
      ],
      "my": [
        {
          "payloadSize": 537680,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.crvm11kd24.wasm",
          "hash": "sha256-uPAi6CGdMGe2vfYhschCFSxTACx/kAWRWdUp7byN4as=",
          "cache": "force-cache"
        }
      ],
      "nb": [
        {
          "payloadSize": 326736,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.mbcxnyk55i.wasm",
          "hash": "sha256-XoQ/v18rVN/FQ1KdQ+sYo+hLfP4jdSAJJfSkBHGJ6YE=",
          "cache": "force-cache"
        }
      ],
      "ne": [
        {
          "payloadSize": 467536,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.f9xwcfn5hq.wasm",
          "hash": "sha256-Y0jFwkahrhs+35rCCXRjw12s2ylKNWJbutYs2wX0kLE=",
          "cache": "force-cache"
        }
      ],
      "nl": [
        {
          "payloadSize": 333904,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.kpc7hphusc.wasm",
          "hash": "sha256-GIHa6GHL0gwRBFjBlHsRwfHNuvz44rgNt9qXbpnHJBA=",
          "cache": "force-cache"
        }
      ],
      "pa": [
        {
          "payloadSize": 465488,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.oe76k4hhz1.wasm",
          "hash": "sha256-ACHnPuczH1L8OxrIRJJ0lYHqAPChFwZtzFBHGd7m6po=",
          "cache": "force-cache"
        }
      ],
      "pl": [
        {
          "payloadSize": 332368,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.3mle40tti7.wasm",
          "hash": "sha256-6/jQRFmrA0tPGyzc5yOhMeWA8IXnVIDDRPIqv7a3u60=",
          "cache": "force-cache"
        }
      ],
      "pt": [
        {
          "payloadSize": 338000,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.29rzwgbk6l.wasm",
          "hash": "sha256-toTk4AFbifUluTuKnyj8rZeaQQW7M2fMUmWmM21CJcQ=",
          "cache": "force-cache"
        }
      ],
      "pt-BR": [
        {
          "payloadSize": 334416,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.2a9azejzp4.wasm",
          "hash": "sha256-hsfYVaZCbBq7wkN0GVoj+FzhknKE3hiqiCLHkmOopHU=",
          "cache": "force-cache"
        }
      ],
      "ro": [
        {
          "payloadSize": 338512,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.9guzdx1yqc.wasm",
          "hash": "sha256-6WXTWfnTMipZjJurEPe8L66F5Jdp4wx1yCaYKhseyoU=",
          "cache": "force-cache"
        }
      ],
      "ru": [
        {
          "payloadSize": 413264,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.i7zad303ae.wasm",
          "hash": "sha256-vqmxfx/6ttoPU0VK7uwOTHWIW488gMt/WOEcgLPyfhM=",
          "cache": "force-cache"
        }
      ],
      "si": [
        {
          "payloadSize": 467024,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.hfczjia0rm.wasm",
          "hash": "sha256-rUSpBWHMx5g/5LF7FxdngOl5dt4BeOu6dJWQ5yloy9k=",
          "cache": "force-cache"
        }
      ],
      "sk": [
        {
          "payloadSize": 335440,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.8wvwcrlvwh.wasm",
          "hash": "sha256-iK67EEUqFEjzoG3LebFiqbeAIU7a2afT8GBy6EDxyOc=",
          "cache": "force-cache"
        }
      ],
      "sl": [
        {
          "payloadSize": 330320,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.joxbknapt4.wasm",
          "hash": "sha256-vVBKFs46SbWhtEXXnwaHtrsTTaJ5qi2elRsS9hqt5yo=",
          "cache": "force-cache"
        }
      ],
      "sq": [
        {
          "payloadSize": 337488,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.8mdkpa28td.wasm",
          "hash": "sha256-8MJaC4SQNNEiwbZsUPNekSLynwaIleInyvKLHwL2VXI=",
          "cache": "force-cache"
        }
      ],
      "sr": [
        {
          "payloadSize": 403536,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.cqvcpmkfvt.wasm",
          "hash": "sha256-pPy5FMguzc5ah1KqqosgBE9cjXPw8sJuf9RmoA6CX50=",
          "cache": "force-cache"
        }
      ],
      "sv": [
        {
          "payloadSize": 329296,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.8t8xikqma8.wasm",
          "hash": "sha256-3OzUrGT6hi1SNEx+S5miNCZXNZ4UAiLFfQMxPyzcE6c=",
          "cache": "force-cache"
        }
      ],
      "sw": [
        {
          "payloadSize": 332880,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.pvf2zt3dcu.wasm",
          "hash": "sha256-GzyeYNqMAf21RqePTvV7aobvcsFtkX6tw3IYC4UvFRQ=",
          "cache": "force-cache"
        }
      ],
      "ta": [
        {
          "payloadSize": 538704,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.56frb94m6u.wasm",
          "hash": "sha256-cwuvFy2AdL7J9iuaUfLVYbKW/kLrg4JYTnwAjBzLLqI=",
          "cache": "force-cache"
        }
      ],
      "te": [
        {
          "payloadSize": 497232,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.rexl3gashg.wasm",
          "hash": "sha256-Y1/90wRxgD97Fvk12RfaR0PCvE5wuSnnWErZt0ejh+I=",
          "cache": "force-cache"
        }
      ],
      "th": [
        {
          "payloadSize": 469072,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.a7wlbubnpf.wasm",
          "hash": "sha256-RimrWxcVhBB7unBo2GAJXxnxAHGuqdYCUl1Zr29tf5E=",
          "cache": "force-cache"
        }
      ],
      "tl": [
        {
          "payloadSize": 341584,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.lvwwaqqnjt.wasm",
          "hash": "sha256-ccBS6/TUO6FnSC60HUJeOMeE1le3afbsqM4PiWRRqRw=",
          "cache": "force-cache"
        }
      ],
      "tr": [
        {
          "payloadSize": 336976,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.2j7wbkkqg6.wasm",
          "hash": "sha256-HmnNDsEnU8Yytj4Vlla+zu8kWEDUIu+rCkD88WjhN/4=",
          "cache": "force-cache"
        }
      ],
      "uk": [
        {
          "payloadSize": 409168,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.7z9d11qywv.wasm",
          "hash": "sha256-PSdqrrijpRnoJzDnro5eliNupVl21gklfQP7qXIF/RI=",
          "cache": "force-cache"
        }
      ],
      "ur": [
        {
          "payloadSize": 394320,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.10htg1y8q4.wasm",
          "hash": "sha256-rzDKhNDV/AqnmYC5XDGrsc+bvlQVI/3GSIYnQ3mvVVg=",
          "cache": "force-cache"
        }
      ],
      "uz": [
        {
          "payloadSize": 336464,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.95yj44onyt.wasm",
          "hash": "sha256-nYc20n1o7YF57Lg0faXJ+7xNf5aPM0icoqQnPnv1Azg=",
          "cache": "force-cache"
        }
      ],
      "vi": [
        {
          "payloadSize": 353872,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.oejjp10lii.wasm",
          "hash": "sha256-AIYOdkWBFJloALqASL53jnjMQIy0hXx3VO0rX8A7/qU=",
          "cache": "force-cache"
        }
      ],
      "zh": [
        {
          "payloadSize": 321104,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.58gquvpbfb.wasm",
          "hash": "sha256-pd59BM9TSdgRYtTF3V2ZHMF104gJ3DeyACxakfDgINM=",
          "cache": "force-cache"
        }
      ],
      "zh-Hant": [
        {
          "payloadSize": 318032,
          "virtualPath": "RclShared.resources.wasm",
          "name": "RclShared.resources.2to4xwf3cl.wasm",
          "hash": "sha256-arhdPbAzJkWOAEhnFaVuKegFb12V5YXH7MeFf0eU4A4=",
          "cache": "force-cache"
        }
      ]
    }
  },
  "debugLevel": 0,
  "appsettings": [
    "../appsettings.Development.json",
    "../appsettings.json"
  ],
  "globalizationMode": "all",
  "extensions": {
    "blazor": {}
  },
  "runtimeConfig": {
    "runtimeOptions": {
      "configProperties": {
        "Microsoft.AspNetCore.Components.Routing.RegexConstraintSupport": false,
        "Microsoft.Extensions.DependencyInjection.VerifyOpenGenericServiceTrimmability": true,
        "System.ComponentModel.DefaultValueAttribute.IsSupported": false,
        "System.ComponentModel.Design.IDesignerHost.IsSupported": false,
        "System.ComponentModel.TypeConverter.EnableUnsafeBinaryFormatterInDesigntimeLicenseContextSerialization": false,
        "System.ComponentModel.TypeDescriptor.IsComObjectDescriptorSupported": false,
        "System.Data.DataSet.XmlSerializationIsSupported": false,
        "System.Diagnostics.Debugger.IsSupported": false,
        "System.Diagnostics.Metrics.Meter.IsSupported": true,
        "System.Diagnostics.Tracing.EventSource.IsSupported": true,
        "System.GC.Server": true,
        "System.Globalization.Invariant": false,
        "System.TimeZoneInfo.Invariant": false,
        "System.Linq.Enumerable.IsSizeOptimized": true,
        "System.Net.Http.EnableActivityPropagation": true,
        "System.Net.Http.WasmEnableStreamingResponse": true,
        "System.Net.SocketsHttpHandler.Http3Support": false,
        "System.Reflection.Metadata.MetadataUpdater.IsSupported": false,
        "System.Resources.ResourceManager.AllowCustomResourceTypes": false,
        "System.Resources.UseSystemResourceKeys": true,
        "System.Runtime.CompilerServices.RuntimeFeature.IsDynamicCodeSupported": true,
        "System.Runtime.InteropServices.BuiltInComInterop.IsSupported": false,
        "System.Runtime.InteropServices.EnableConsumingManagedCodeFromNativeHosting": false,
        "System.Runtime.InteropServices.EnableCppCLIHostActivation": false,
        "System.Runtime.InteropServices.Marshalling.EnableGeneratedComInterfaceComImportInterop": false,
        "System.Runtime.Serialization.EnableUnsafeBinaryFormatterSerialization": false,
        "System.StartupHookProvider.IsSupported": false,
        "System.Text.Encoding.EnableUnsafeUTF7Encoding": false,
        "System.Text.Json.JsonSerializer.IsReflectionEnabledByDefault": true,
        "System.Threading.Thread.EnableAutoreleasePool": false,
        "Microsoft.AspNetCore.Components.Endpoints.NavigationManager.DisableThrowNavigationException": false,
        "System.Diagnostics.StackTrace.IsLineNumberSupported": false,
        "System.Runtime.CompilerServices.RuntimeFeature.IsMultithreadingSupported": false
      }
    }
  }
}/*json-end*/);export{po as default,mo as dotnet,go as exit};
