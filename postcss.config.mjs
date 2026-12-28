// The Arabic build reads right to left: rtlcss mirrors every left/right in the stylesheets, so they are
// written once, for left to right. Mark what must not turn with /*rtl:ignore*/ (or /*rtl:begin:ignore*/
// to /*rtl:end:ignore*/): maps, floor plans, the building, the logo.
const plugins = process.env.NEXT_PUBLIC_LOCALE === 'ar' ? { rtlcss: {} } : {}

export default { plugins }
