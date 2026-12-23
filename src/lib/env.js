// Reads an optional setting. A value still holding a .env.example placeholder ("<...>") counts as unset,
// so pasting the example file without filling it in leaves the feature off instead of failing.
export function optionalEnv(name) {
  const value = process.env[name]?.trim() ?? "";
  return value.startsWith("<") ? "" : value;
}
