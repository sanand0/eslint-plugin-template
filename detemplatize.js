function replace_with_obj(match) {
  return '{/*' + match.slice(3, -3).replace(/[^\n]/g, ' ') + '*/}'
}

function replace_with_comments(match) {
  return '/*' + match.slice(2, -2).replace(/[^\n]/g, ' ') + '*/'
}

function replace_template_comments(text) {
  const open = /{#|{%\s*comment\s*%}/g
  // Inside a block, a new {# starts a separate comment, so its #} cannot close an earlier {#.
  const inside = /{#(?:(?!{#)[\s\S])*?#}|{%\s*endcomment\s*%}/g
  const lastInlineEnd = text.lastIndexOf('#}')
  let result = '', offset = 0, match
  let checkBlocks = true
  while ((match = open.exec(text))) {
    if (match[0] === '{#') {
      if (open.lastIndex > lastInlineEnd) continue
      open.lastIndex = text.indexOf('#}', open.lastIndex) + 2
    } else {
      if (!checkBlocks) continue
      inside.lastIndex = open.lastIndex
      let end
      do {
        end = inside.exec(text)
      } while (end && end[0].startsWith('{#'))
      if (!end) {
        // No more block terminators. Keep processing inline comments.
        checkBlocks = false
        continue
      }
      open.lastIndex = inside.lastIndex
    }
    result += text.slice(offset, match.index)
    offset = open.lastIndex
    result += replace_with_comments(text.slice(match.index, offset))
  }
  return result + text.slice(offset)
}

module.exports = function (text) {
  // /* eslint-disable */anything/* eslint-enable */ is removed
  text = text.replace(/\/\*\s*eslint-disable\s*\*\/[\s\S]*?(\/\*\s*eslint-enable\s*\*\/|$)/g, '')
  // {% anything %} is replaced with a /* ... */
  // {% raw xxx %} is replaced with a {/* ... */} -- this is typically assigned to a variable
  // {{ anything }} is replaced with a {/* ... */} -- this is typically assigned to a variable
  return replace_template_comments(text)
    .replace(/{%\s*raw\s[\s\S]*?%}/g, replace_with_obj)
    .replace(/{%[\s\S]*?%}/g, replace_with_comments)
    .replace(/{{[\s\S]*?}}/g, replace_with_obj)
}
