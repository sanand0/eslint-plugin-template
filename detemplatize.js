function replace_with_obj(match) {
  return '{/*' + match.slice(3, -3).replace(/[^\n]/g, ' ') + '*/}'
}

function replace_with_comments(match) {
  return '/*' + match.slice(2, -2).replace(/[^\n]/g, ' ') + '*/'
}

module.exports = function (text) {
  // /* eslint-disable */anything/* eslint-enable */ is removed
  // Match both comment forms together so the outer comment hides any tags inside it.
  // {% anything %} is replaced with a /* ... */
  // {% raw xxx %} is replaced with a {/* ... */} -- this is typically assigned to a variable
  // {{ anything }} is replaced with a {/* ... */} -- this is typically assigned to a variable
  return text
    .replace(/\/\*\s*eslint-disable\s*\*\/[\s\S]*?(\/\*\s*eslint-enable\s*\*\/|$)/g, '')
    .replace(/{#[\s\S]*?#}|{%\s*comment\s*%}[\s\S]*?{%\s*endcomment\s*%}/g, replace_with_comments)
    .replace(/{%\s*raw\s[\s\S]*?%}/g, replace_with_obj)
    .replace(/{%[\s\S]*?%}/g, replace_with_comments)
    .replace(/{{[\s\S]*?}}/g, replace_with_obj)
}
