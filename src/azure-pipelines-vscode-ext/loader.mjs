import * as path from "path"

// The .NET legacy JS interop tags builtin prototypes via plain assignments, e.g. `Object.prototype[Symbol.for("wasm type")] = 0`.
// Plain assignments create enumerable properties on every object, which breaks other extensions sharing the extension host.
// Rewrite them into non-enumerable property definitions, see https://github.com/ChristopherHX/runner.server/issues/660
const prototypeTagPattern = /\b(Object|Array|ArrayBuffer|DataView|Function|Uint8Array)\.prototype\[([A-Za-z_$][\w$]*)\]\s*=\s*(\d+)/g;

export function makePrototypeTagsNonEnumerable(source) {
  return source.replace(prototypeTagPattern, (_, type, key, value) => `Object.defineProperty(${type}.prototype,${key},{value:${value},writable:true,configurable:true,enumerable:false})`);
}

export default function (source) {
  return `
    import { basePaths, myimport } from ${JSON.stringify(path.resolve(process.cwd(), "config.js"))};
    ${makePrototypeTagsNonEnumerable(source).replace(/import\.meta\.url/g, "basePaths.basedir").replace(/import\(([^\)"']+)\)/g, "myimport($1)").replace(/import\("module"\)/g, "myimport(\"module\")")}`;
}
