// Thêm đường dẫn file js mới vào đây. Không cần restart server.
module.exports = [
  'src/common/patterns/EventEmitter.ts',
  'src/core/types/tags.index.ts',

  'src/common/utils/SffUtilities.ts',
  'src/common/utils/SffObjectUtils.ts',
  'src/common/utils/SffDOMUtils.ts',
  'src/common/utils/SffStringUtils.ts',

  'src/core/initialization/AlpineBridge.ts',
  'src/core/initialization/InitializationUtils.ts',
  'src/core/initialization/ComponentFactory.ts',
  'src/core/initialization/TemplateRenderer.ts',
  'src/core/initialization/InitializationService.ts',

  'src/common/form/SffInputComponent.ts',
  'src/main.ts',
];
