/// <reference types="astro/client" />
interface ImportMetaEnv {
  /** "1" in preview builds: non-approved claims and copy gaps render with a dashed marker instead of being dropped. */
  readonly PUBLIC_SHOW_PROPOSED?: string;
  /** "1" in preview builds: design-sample placeholder photos may render. Production fails if one is referenced. */
  readonly PUBLIC_ALLOW_PLACEHOLDERS?: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
