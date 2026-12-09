# URL → Markdown 변환과 LLM 전달

## Decisions

- 본문 추출은 `defuddle` 라이브러리(`defuddle/node` + jsdom)를 서버(`/api/convert` Route Handler)에서 직접 실행합니다. 호스팅 API(`defuddle.md/<url>`)는 쓰지 않습니다.
- 브라우저에서 임의의 사이트를 직접 가져오지 않고, 서버가 페이지를 가져와 변환합니다.
- ChatGPT·Claude로 열 때는 `프롬프트 + 빈 줄 + 본문`을 주소(`chatgpt.com/?q=`, `claude.ai/new?q=`)에 담습니다. 인코딩 후 8,000자를 넘으면 같은 내용을 클립보드에 복사하고 사이트만 연 뒤 붙여넣기를 안내합니다.
- 복사하기와 .md 다운로드는 본문만 내보내고 프롬프트를 붙이지 않습니다.
- 직접 입력 프롬프트는 저장하지 않습니다. 변환 결과도 서버나 브라우저에 저장하지 않습니다.
- 렌더링하는 Markdown은 원문의 raw HTML을 실행하지 않습니다.
- 서버 가져오기의 보안 하드닝(내부망 차단, 요청 제한)은 하지 않고 `http`/`https` 형식만 검사합니다. `AGENTS.md`의 검증·리뷰 예산에 따른 학습용 범위입니다.

## Boundaries

- 8,000자는 가정한 값이고 외부 서비스 동작에 의존합니다. 실제 ChatGPT·Claude 입력창이 채워지는지는 자동 검증하지 못했습니다.
- 자바스크립트로 본문을 그리는 페이지나 로그인·유료 벽 뒤의 글은 추출에 실패할 수 있고, 오류 상태로 처리합니다.

## Why

브라우저에서 임의 사이트를 직접 가져오면 CORS에 막힙니다. 호스팅 defuddle API는 요청 수 제한과 유료 블록이 있어 제외했습니다. 긴 글을 자르면 요약·번역 결과가 틀어지고, 항상 복사만 하면 "바로 넘기기"가 약해져서 주소 담기와 클립보드 대체를 절충으로 택했습니다.

## Reconsider when

- ChatGPT나 Claude가 `?q=` 미리 채우기 형식을 바꾸거나 주소 길이 한도가 확인되어 8,000자 가정이 어긋날 때
- 서버 가져오기를 공개 배포로 운영하게 되어 내부망 접근 차단이나 요청 제한이 필요해질 때

## Evidence worth preserving

- `defuddle@0.19.13`은 Node 26, jsdom 31, Next 16.4.5(Turbopack) 개발 서버에서 `https://stephango.com/saw`의 제목, 저자, 본문 Markdown을 추출했습니다. 반환값에 `title`, `author`, `site`, `published`, `content`가 들어 있습니다. `author`와 `site`가 같은 값일 수 있습니다.
