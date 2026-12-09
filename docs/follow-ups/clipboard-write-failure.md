# 클립보드 쓰기 실패 미처리

`components/converter.tsx`의 `copyMarkdown`과 긴 본문 경로의 `navigator.clipboard.writeText`가 실패(권한 거부 등)해도 성공 안내가 뜬다. try/catch로 감싸 실패 메시지를 보여 주면 된다. 코드 리뷰(low)에서 nit으로 지적됨.
