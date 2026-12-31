function replace_with_obj(match) {
  return '{/*' + match.slice(3, -3).replace(/[^\n]/g, ' ') + '*/}'
}

function replace_with_comments(match) {
  return '/*' + match.slice(2, -2).replace(/[^\n]/g, ' ') + '*/'
}

function replace_templates(text) {
  // {# comments #} is replaced with a /* ... */
  // {% anything %} is replaced with a /* ... */
  // {% raw xxx %} is replaced with a {/* ... */} -- this is typically assigned to a variable
  // {{ anything }} is replaced with a {/* ... */} -- this is typically assigned to a variable
  return text
    .replace(/{#[\s\S]*?#}/g, replace_with_comments)
    .replace(/{%\s*raw\s[\s\S]*?%}/g, replace_with_obj)
    .replace(/{%[\s\S]*?%}/g, replace_with_comments)
    .replace(/{{[\s\S]*?}}/g, replace_with_obj)
}

module.exports = function (text) {
  // Remove disabled regions before protecting ordinary block comments.
  text = text.replace(/\/\*\s*eslint-disable\s*\*\/[\s\S]*?(\/\*\s*eslint-enable\s*\*\/|$)/g, '')

  if (text.indexOf('/*') < 0) return replace_templates(text)

  // Skip quoted delimiters and line comments while locating JS block comments.
  // Template replacements inside a block would introduce a premature */.
  var tokens = /\/\/[^\r\n]*|"(?:\\[\s\S]|[^"\\\r\n])*"|'(?:\\[\s\S]|[^'\\\r\n])*'|`(?:\\[\s\S]|[^`\\])*`|(\/\*[\s\S]*?\*\/)/g
  var result = ''
  var start = 0
  var match
  while ((match = tokens.exec(text))) {
    if (!match[1]) continue
    result += replace_templates(text.slice(start, match.index)) + match[1]
    start = tokens.lastIndex
  }
  return result + replace_templates(text.slice(start))
}
