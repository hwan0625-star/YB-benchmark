# YB-benchmark

로컬 LLM(Ollama)과 Cloud LLM을 같은 질문으로 비교하는 팀 프로젝트입니다.

팀 보드: https://hwan0625-star.github.io/YB-benchmark/

## 폴더
| 위치 | 내용 |
|---|---|
| `docs/experiment-plan.md` | Use Case, 필수 통과 조건, 우선순위 |
| `docs/model-comparison.md` | 후보 모델 2종 비교 |
| `docs/final-selection-report.md` | 최종 선정 결과 |
| `src/01_ollama_chat.py` | 로컬 모델 호출·성능 측정 |
| `src/02_cloud_chat.py` | Cloud 모델 호출 |
| `docs/meetings/` | 회의록 템플릿과 작성 예시 |
| `docs/HOWTO-add-content.md` | 사이트에 내용 추가하는 법 (1장) |
| `docs/site-audit-2026-12-14.md` | 사이트 점검 기록 |
| `data/questions.json` | 평가 질문 |
| `results/` | 실험 기록과 채점 결과 |

## 회의록
- 매일 15분 안에 끝냅니다. "막힌 것"과 "결정한 것"은 꼭 씁니다.
- 할 일에는 이름과 날짜를 같이 씁니다.
- 템플릿: `docs/meetings/회의록_템플릿.md`
- 이 저장소는 공개이므로 실명이 들어간 회의록은 팀 노션에 작성합니다.

## 주의
공개 저장소입니다. API 키, `.env`, 개인정보는 올리지 않습니다.

## 커밋 규칙
`작업타입: 작업내용` (예: `add: 평가 질문 추가`)

| 타입 | 작업내용 |
|---|---|
| update | 해당 파일에 새 기능 추가 |
| add | 새 파일 생성, 초기 세팅 |
| bugfix | 버그 수정 |
| refactor | 코드 리팩토링 |
| fix | 코드 수정 |
| move | 파일 옮김·정리 |
| del | 기능·파일 삭제 |
| test | 테스트 코드 작성 |
| style | CSS |
| gitfix | .gitignore 수정 |
| script | 패키지 설치·설정 변경 |
