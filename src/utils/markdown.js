// 답변의 Markdown 을 HTML 로 바꾼다. 답변은 LLM 이 만든 글이라 원문의 HTML 은 해석하지 않는다.
import MarkdownIt from 'markdown-it'

// html: false 라서 원문의 태그는 글자로 보인다. 그림은 외부 주소를 불러오므로 끈다.
const markdown = new MarkdownIt({ html: false, breaks: true, linkify: false }).disable('image')

// 답변 속 링크는 새 탭에서 열고, 연 쪽 화면 정보를 넘기지 않는다.
markdown.renderer.rules.link_open = (tokens, index, options, env, self) => {
  tokens[index].attrSet('target', '_blank')
  tokens[index].attrSet('rel', 'noopener noreferrer')
  return self.renderToken(tokens, index, options)
}

/** Markdown 글을 v-html 에 넣을 수 있는 HTML 로 바꾼다. 값이 없으면 빈 문자열. */
// 답변 본문을 그릴 때(TradeAnswer) 쓴다.
export function renderMarkdown(text) {
  return markdown.render(text ?? '')
}
