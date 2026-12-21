/**
 * Общие правила ограничения синтаксиса.
 *
 * Вынесены в отдельный модуль, чтобы плагины, которые расширяют список
 * (например, `vue.js`), дополняли его, а не заменяли целиком.
 */
export const NO_RESTRICTED_SYNTAX = [
  {
    message:
      "Не используйте префикс 'handle' для обработчиков событий. Переименуйте метод, заменив 'handle' на 'on' (например, 'onClick' вместо 'handleClick').",
    selector: 'Identifier[name=/^handle[A-Z]/]',
  },
  {
    message:
      "Используйте методы массивов (.forEach, .map и т.д.) вместо цикла 'for'.",
    selector: 'ForStatement',
  },
  {
    message:
      "Используйте методы объектов (.keys, .values и т.д.) вместо цикла 'for...in'.",
    selector: 'ForInStatement',
  },
  {
    message:
      "Используйте методы массивов(.forEach, .map и т.д.) вместо цикла 'for...of'.",
    selector: 'ForOfStatement',
  },
  {
    message:
      'При вызове useRoute() переменная должна называться строго "$route" (const $route = useRoute()).',
    selector:
      'VariableDeclarator[init.callee.name="useRoute"][id.name!="$route"]',
  },
  {
    message:
      'При вызове useRouter() переменная должна называться строго "$router" (const $router = useRouter()).',
    selector:
      'VariableDeclarator[init.callee.name="useRouter"][id.name!="$router"]',
  },
  {
    message:
      'Не используйте двойное приведение через unknown. Опишите тип или используйте type guard.',
    selector:
      "TSAsExpression[expression.type='TSAsExpression'][expression.typeAnnotation.type='TSUnknownKeyword']",
  },
];
