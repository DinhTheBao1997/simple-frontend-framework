// Thêm đường dẫn file js mới vào đây. Không cần restart server.
// Thứ tự trong danh sách = thứ tự load <script>. build.bat cũng dùng danh sách này (bỏ qua src/main.ts).
module.exports = [
  'src/common/patterns/SffEventEmitter.ts',
  'src/core/types/tags.index.ts',

  'src/common/utils/SffUtilities.ts',
  'src/common/utils/SffObjectUtils.ts',
  'src/common/utils/SffDOMUtils.ts',
  'src/common/utils/SffStringUtils.ts',

  'src/core/initialization/AlpineBridge.ts',
  'src/core/initialization/SffInitializationUtils.ts',
  'src/core/initialization/SffComponentFactory.ts',
  'src/core/initialization/SffTemplateRenderer.ts',
  'src/core/initialization/SffInitializationService.ts',

  'src/common/form/SffInputComponent.ts',
  'src/main.ts',
];
